import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import rateLimit, { ipKeyGenerator } from 'express-rate-limit'
import { query, withTransaction } from './db.js'
import fs from 'node:fs'
import path from 'node:path'
import upload, {
  validateAvatarSignature,
  handleAvatarUploadError,
} from './middleware/avatarUpload.js'
import { randomBytes, createHash } from 'node:crypto'
import { createAndSendOtp, verifyOtp } from './services/otpService.postgres.js'
import { validatePassword } from './utils/passwordValidator.js'
import {
  generateAssistantReply,
  generateAssistantReplyStream,
} from './services/geminiService.js'

if (!process.env.JWT_SECRET) {
  console.error('Missing JWT_SECRET in .env')
  process.exit(1)
}

// ---------- Database ----------
// PostgreSQL connection is managed by the shared pool in db.js.
// Database schema and migrations are managed through Supabase.

// ---------- App ----------
const app = express()
// Render runs behind a trusted reverse proxy.
app.set('trust proxy', 1)
app.use(cors({ origin: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',') }))
app.use(express.json({ limit: '100kb' }))

// ---------- Profile Avatar Static Serving ----------
// Serve only uploaded avatar images, not the entire uploads directory.
app.use(
  '/uploads/avatars',
  express.static(path.resolve('uploads/avatars'), {
    dotfiles: 'deny',
    index: false,
    maxAge: '1d',
  })
)


// ---------- Authentication Rate Limits ----------
// Protect the API by IP without penalizing users sharing a campus network.
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many authentication requests from this network. Please try again later.' },
})

// Apply OTP limits per normalized email address.
// Invalid or missing email values fall back to the visitor's IP.
const otpRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email = typeof req.body?.email === 'string'
      ? req.body.email.trim().toLowerCase()
      : ''

    return email ? `email:${email}` : `ip:${ipKeyGenerator(req.ip)}`
  },
  message: { error: 'Too many verification requests for this email. Please try again later.' },
})

const MOTIFS = ['dragon', 'floral', 'cloud', 'lotus', 'bamboo', 'peony']
const VESSELS = ['vase', 'teacup', 'plate', 'noodleBowl']
const PALETTES = ['cobalt', 'jade', 'rose', 'gold']
const FINISHES = ['gloss', 'satin', 'matte']

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })

async function requireAuth(req, res, next) {
  const h = req.headers.authorization || ''
  const token = h.startsWith('Bearer ') ? h.slice(7) : null

  if (!token) {
    return res.status(401).json({ error: 'Please log in first.' })
  }

  // Verify the JWT separately so database errors are not mistaken for
  // expired or invalid authentication tokens.
  let decoded

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    return res.status(401).json({
      error: 'Session expired. Please log in again.',
    })
  }

  try {
    // Confirm that the authenticated account still exists in PostgreSQL.
    const result = await query(
      'SELECT id FROM users WHERE id = $1',
      [decoded.id]
    )

    const existingUser = result.rows[0]

    if (!existingUser) {
      return res.status(401).json({
        error: 'This account no longer exists. Please log in again.',
      })
    }

    req.userId = existingUser.id
    return next()
  } catch (error) {
    console.error('Authentication database check failed:', error.message)
    return res.status(500).json({
      error: 'Unable to verify your session. Please try again.',
    })
  }
}

app.get('/api/health', (_req, res) => res.json({ ok: true }))

// ---------- Authentication & Email OTP ----------

// Convert OTP service errors into safe API responses.
function handleOtpError(res, error) {
  if (error.code === 'OTP_COOLDOWN') {
    return res.status(429).json({
      error: error.message,
      retryAfterSeconds: error.retryAfterSeconds,
    })
  }

  console.error('OTP operation failed:', error.message)
  console.error('OTP runtime diagnostics:', {
    cwd: process.cwd(),
    resendApiKeyLoaded: Boolean(process.env.RESEND_API_KEY),
    emailFromLoaded: Boolean(process.env.EMAIL_FROM),
    otpSecretLoaded: Boolean(process.env.OTP_SECRET),
  })
  return res.status(503).json({
    error: 'Unable to complete email verification. Please try again later.',
  })
}

// Registration: create an unverified account and send an email OTP.
app.post('/api/auth/register', authRateLimiter, otpRateLimiter, async (req, res) => {
  const { name, email, password } = req.body || {}

  // Enforce strong password requirements on the backend.
  const passwordErrors = validatePassword(password)

  if (passwordErrors.length > 0) {
    return res.status(400).json({
      error: 'Password does not meet security requirements.',
      details: passwordErrors,
    })
  }

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Name is required.' })
  }
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'Valid email required.' })
  }

  const normalizedEmail = email.trim().toLowerCase()

  try {
    // PostgreSQL uses $1-style parameters and RETURNING for inserted IDs.
    const existing = await query(
      'SELECT id FROM users WHERE email = $1',
      [normalizedEmail]
    )

    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Email already registered.' })
    }

    const result = await query(`
      INSERT INTO users (name, email, password_hash, email_verified)
      VALUES ($1, $2, $3, 0)
      RETURNING id
    `, [
      name.trim(),
      normalizedEmail,
      bcrypt.hashSync(password, 10),
    ])

    const userId = result.rows[0].id

    try {
      await createAndSendOtp(userId, normalizedEmail, 'registration')
    } catch (error) {
      return handleOtpError(res, error)
    }

    return res.status(202).json({
      message: 'Verification code sent to your email.',
      verificationRequired: true,
      email: normalizedEmail,
    })
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Email already registered.' })
    }

    console.error('Registration failed:', error)
    return res.status(500).json({ error: 'Registration failed.' })
  }
})

// Verify registration OTP and activate the account.
app.post('/api/auth/verify-registration', otpRateLimiter, async (req, res) => {
  const { email, code } = req.body || {}

  if (typeof email !== 'string' || typeof code !== 'string') {
    return res.status(400).json({ error: 'Email and verification code required.' })
  }

  const normalizedEmail = email.trim().toLowerCase()

  try {
    const result = await query(
      'SELECT id, name, email, email_verified FROM users WHERE email = $1',
      [normalizedEmail]
    )
    const user = result.rows[0]

    if (!user) {
      return res.status(400).json({ error: 'Invalid verification request.' })
    }
    if (user.email_verified) {
      return res.status(409).json({ error: 'Email is already verified. Please log in.' })
    }

    await verifyOtp(user.id, 'registration', code)

    await query(`
      UPDATE users
      SET email_verified = 1, email_verified_at = NOW()
      WHERE id = $1
    `, [user.id])

    return res.json({
      message: 'Email verified successfully.',
      token: signToken(user.id),
      user: { id: user.id, name: user.name, email: user.email },
    })
  } catch (error) {
    if (error.code === 'OTP_COOLDOWN') return handleOtpError(res, error)
    if (error.message?.includes('OTP')) {
      return res.status(400).json({ error: error.message })
    }

    console.error('Registration verification failed:', error.message)
    return res.status(500).json({ error: 'Unable to verify email. Please try again.' })
  }
})

// Login: verify password first, then send a fresh OTP.
app.post('/api/auth/login', authRateLimiter, otpRateLimiter, async (req, res) => {
  const { email, password } = req.body || {}

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password required.' })
  }

  const normalizedEmail = email.trim().toLowerCase()

  try {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [normalizedEmail]
    )
    const user = result.rows[0]

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Incorrect email or password.' })
    }

    if (!user.email_verified) {
      return res.status(403).json({
        error: 'Please verify your email before logging in.',
        verificationRequired: true,
      })
    }

    await createAndSendOtp(user.id, user.email, 'login')

    return res.status(202).json({
      message: 'Login verification code sent to your email.',
      verificationRequired: true,
      email: user.email,
    })
  } catch (error) {
    if (error.code === 'OTP_COOLDOWN') return handleOtpError(res, error)
    console.error('Login failed:', error.message)
    return res.status(500).json({ error: 'Login failed. Please try again.' })
  }
})

// Verify login OTP and issue the JWT only after successful verification.
app.post('/api/auth/verify-login', otpRateLimiter, async (req, res) => {
  const { email, code } = req.body || {}

  if (typeof email !== 'string' || typeof code !== 'string') {
    return res.status(400).json({ error: 'Email and verification code required.' })
  }

  const normalizedEmail = email.trim().toLowerCase()

  try {
    const result = await query(
      'SELECT id, name, email, email_verified, avatar_path FROM users WHERE email = $1',
      [normalizedEmail]
    )
    const user = result.rows[0]

    if (!user || !user.email_verified) {
      return res.status(401).json({ error: 'Invalid verification request.' })
    }

    await verifyOtp(user.id, 'login', code)

    return res.json({
      message: 'Login successful.',
      token: signToken(user.id),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatar_path
          ? `/uploads/avatars/${user.avatar_path}`
          : null,
      },
    })
  } catch (error) {
    if (error.message?.includes('OTP')) {
      return res.status(400).json({ error: error.message })
    }

    console.error('Login verification failed:', error.message)
    return res.status(500).json({ error: 'Unable to verify login. Please try again.' })
  }
})

// Resend registration OTP or login OTP.
// Login resend requires the password again to prevent unauthorized email spam.
app.post('/api/auth/resend-otp', authRateLimiter, otpRateLimiter, async (req, res) => {
  const { email, purpose, password } = req.body || {}

  if (typeof email !== 'string' || !['registration', 'login'].includes(purpose)) {
    return res.status(400).json({ error: 'Valid email and OTP purpose required.' })
  }

  const normalizedEmail = email.trim().toLowerCase()

  try {
    const result = await query(
      'SELECT * FROM users WHERE email = $1',
      [normalizedEmail]
    )
    const user = result.rows[0]

    if (!user) {
      return res.status(400).json({ error: 'Unable to process verification request.' })
    }

    if (purpose === 'registration' && user.email_verified) {
      return res.status(409).json({ error: 'Email is already verified. Please log in.' })
    }

    if (purpose === 'login') {
      if (typeof password !== 'string' || !bcrypt.compareSync(password, user.password_hash)) {
        return res.status(401).json({ error: 'Incorrect email or password.' })
      }
      if (!user.email_verified) {
        return res.status(403).json({ error: 'Please verify your email first.' })
      }
    }

    await createAndSendOtp(user.id, user.email, purpose)

    return res.json({
      message: 'A new verification code has been sent if the request is eligible.',
      expiresInSeconds: 300,
      retryAfterSeconds: 60,
    })
  } catch (error) {
    return handleOtpError(res, error)
  }
})

// ---------- Password Reset: Request Email OTP ----------
// Always return a generic response to avoid revealing whether an email exists.
app.post('/api/auth/forgot-password', authRateLimiter, otpRateLimiter, async (req, res) => {
  const { email } = req.body || {}

  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Please provide a valid email address.' })
  }

  const normalizedEmail = email.trim().toLowerCase()

  const genericResponse = {
    message: 'If an eligible account exists, a password reset code will be sent.',
    verificationRequired: true,
    email: normalizedEmail,
    expiresInSeconds: 300,
    retryAfterSeconds: 60,
  }

  try {
    const result = await query(
      'SELECT id, email, email_verified FROM users WHERE email = $1',
      [normalizedEmail]
    )
    const user = result.rows[0]

    // Do not disclose whether the account exists or is verified.
    if (!user || !user.email_verified) {
      return res.status(202).json(genericResponse)
    }

    await createAndSendOtp(user.id, user.email, 'password_reset')
    return res.status(202).json(genericResponse)
  } catch (error) {
    return handleOtpError(res, error)
  }
})

// ---------- Password Reset: Verify Email OTP ----------
// A successful OTP verification creates a short-lived, single-use reset token.
app.post('/api/auth/verify-password-reset', otpRateLimiter, async (req, res) => {
  const { email, code } = req.body || {}

  if (typeof email !== 'string' || typeof code !== 'string') {
    return res.status(400).json({ error: 'Email and verification code required.' })
  }

  const normalizedEmail = email.trim().toLowerCase()

  try {
    const result = await query(
      'SELECT id, email, email_verified FROM users WHERE email = $1',
      [normalizedEmail]
    )
    const user = result.rows[0]

    if (!user || !user.email_verified) {
      return res.status(400).json({ error: 'Invalid password reset request.' })
    }

    await verifyOtp(user.id, 'password_reset', code)

    const resetToken = randomBytes(32).toString('hex')
    const tokenHash = createHash('sha256').update(resetToken).digest('hex')

    // Invalidate older reset tokens and create the new token atomically.
    await withTransaction(async (client) => {
      await client.query(`
        UPDATE password_reset_tokens
        SET used_at = NOW()
        WHERE user_id = $1 AND used_at IS NULL
      `, [user.id])

      await client.query(`
        INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
        VALUES ($1, $2, NOW() + INTERVAL '10 minutes')
      `, [user.id, tokenHash])
    })

    return res.json({
      message: 'Email verified. You can now reset your password.',
      resetToken,
      expiresInSeconds: 600,
    })
  } catch (error) {
    return res.status(400).json({ error: error.message })
  }
})

// ---------- Password Reset: Set New Password ----------
// Only a valid, unexpired, single-use reset token can authorize this action.
app.post('/api/auth/reset-password', authRateLimiter, async (req, res) => {
  const { resetToken, newPassword } = req.body || {}

  if (typeof resetToken !== 'string' || !/^[a-f0-9]{64}$/i.test(resetToken)) {
    return res.status(400).json({ error: 'A valid password reset token is required.' })
  }

  const passwordErrors = validatePassword(newPassword)

  if (passwordErrors.length > 0) {
    return res.status(400).json({
      error: 'Password does not meet security requirements.',
      details: passwordErrors,
    })
  }

  const tokenHash = createHash('sha256').update(resetToken).digest('hex')
  const newPasswordHash = bcrypt.hashSync(newPassword, 10)

  try {
    // Lock the token row so concurrent requests cannot reuse the same token.
    const tokenRecord = await withTransaction(async (client) => {
      const tokenResult = await client.query(`
        SELECT id, user_id
        FROM password_reset_tokens
        WHERE token_hash = $1
          AND expires_at > NOW()
          AND used_at IS NULL
        FOR UPDATE
      `, [tokenHash])

      const record = tokenResult.rows[0]
      if (!record) return null

      await client.query(`
        UPDATE users
        SET password_hash = $1
        WHERE id = $2
      `, [newPasswordHash, record.user_id])

      await client.query(`
        UPDATE password_reset_tokens
        SET used_at = NOW()
        WHERE user_id = $1 AND used_at IS NULL
      `, [record.user_id])

      return record
    })

    if (!tokenRecord) {
      return res.status(400).json({
        error: 'Password reset token is invalid or expired. Request a new code.',
      })
    }

    return res.json({
      message: 'Password has been reset successfully. Please log in with your new password.',
    })
  } catch (error) {
    console.error('Password reset failed:', error.message)
    return res.status(500).json({ error: 'Unable to reset password. Please try again.' })
  }
})


// ---------- Change Password ----------
// Requires authentication and verifies the current password before updating it.
app.post('/api/auth/change-password', requireAuth, authRateLimiter, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {}

  if (typeof currentPassword !== 'string' || !currentPassword) {
    return res.status(400).json({ error: 'Current password is required.' })
  }

  const passwordErrors = validatePassword(newPassword)

  if (passwordErrors.length > 0) {
    return res.status(400).json({
      error: 'New password does not meet security requirements.',
      details: passwordErrors,
    })
  }

  try {
    const result = await withTransaction(async (client) => {
      // Lock the user's row to prevent concurrent password updates.
      const userResult = await client.query(
        'SELECT id, password_hash FROM users WHERE id = $1 FOR UPDATE',
        [req.userId]
      )

      const user = userResult.rows[0]

      if (!user) return { status: 'not_found' }

      if (bcrypt.compareSync(newPassword, user.password_hash)) {
        return { status: 'same_password' }
      }

      if (!bcrypt.compareSync(currentPassword, user.password_hash)) {
        return { status: 'incorrect_current_password' }
      }

      const newPasswordHash = bcrypt.hashSync(newPassword, 10)

      const updateResult = await client.query(`
        UPDATE users
        SET password_hash = $1
        WHERE id = $2
        RETURNING id
      `, [newPasswordHash, req.userId])

      if (updateResult.rowCount !== 1) {
        throw new Error('Expected exactly one user password update.')
      }

      return { status: 'success' }
    })

    if (result.status === 'not_found') {
      return res.status(404).json({ error: 'User not found.' })
    }

    if (result.status === 'same_password') {
      return res.status(400).json({
        error: 'New password must be different from your current password.',
      })
    }

    if (result.status === 'incorrect_current_password') {
      return res.status(401).json({ error: 'Current password is incorrect.' })
    }

    return res.json({
      message: 'Password changed successfully. Please log in again.',
    })
  } catch (error) {
    console.error('Change password failed:', error.message)
    return res.status(500).json({
      error: 'Unable to change password. Please try again.',
    })
  }
})


// ---------- Current User ----------
// Returns the authenticated user's public profile.
app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const result = await query(
      'SELECT id, name, email, avatar_path FROM users WHERE id = $1',
      [req.userId]
    )
    const user = result.rows[0]

    if (!user) {
      return res.status(404).json({ error: 'User not found.' })
    }

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatar_path
          ? `/uploads/avatars/${user.avatar_path}`
          : null,
      },
    })
  } catch (error) {
    console.error('Current user lookup failed:', error.message)
    return res.status(500).json({ error: 'Unable to load your profile. Please try again.' })
  }
})

// ---------- Update Current User Profile ----------
// Only the authenticated user can update their own display name.
// Email and password changes are intentionally excluded from this endpoint.
app.put('/api/auth/profile', requireAuth, async (req, res) => {
  const { name } = req.body || {}

  if (typeof name !== 'string') {
    return res.status(400).json({ error: 'Name is required.' })
  }

  const normalizedName = name.trim()

  if (normalizedName.length < 2 || normalizedName.length > 100) {
    return res.status(400).json({
      error: 'Name must be between 2 and 100 characters.',
    })
  }

  try {
    // Use the authenticated user ID from the verified JWT.
    const result = await query(`
      UPDATE users
      SET name = $1
      WHERE id = $2
      RETURNING id, name, email
    `, [normalizedName, req.userId])

    const updatedUser = result.rows[0]

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found.' })
    }

    return res.json({
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
      },
    })
  } catch (error) {
    console.error('Profile update failed:', error.message)
    return res.status(500).json({
      error: 'Unable to update profile. Please try again.',
    })
  }
})


// ---------- Delete Current User Account ----------
// Requires the current password before permanently deleting account data.
app.delete('/api/auth/account', requireAuth, authRateLimiter, async (req, res) => {
  const { currentPassword } = req.body || {}

  if (typeof currentPassword !== 'string' || !currentPassword) {
    return res.status(400).json({
      error: 'Current password is required to delete your account.',
    })
  }

  try {
    const result = await withTransaction(async (client) => {
      // Lock the account row while verifying the password and deleting the account.
      const userResult = await client.query(
        'SELECT id, password_hash FROM users WHERE id = $1 FOR UPDATE',
        [req.userId]
      )

      const user = userResult.rows[0]

      if (!user) return { status: 'not_found' }

      if (!bcrypt.compareSync(currentPassword, user.password_hash)) {
        return { status: 'incorrect_password' }
      }

      // Related records are removed through the configured ON DELETE CASCADE constraints.
      const deleteResult = await client.query(
        'DELETE FROM users WHERE id = $1 RETURNING id',
        [req.userId]
      )

      if (deleteResult.rowCount !== 1) {
        throw new Error('Account deletion did not affect exactly one user.')
      }

      return { status: 'success' }
    })

    if (result.status === 'not_found') {
      return res.status(401).json({
        error: 'This account no longer exists. Please log in again.',
      })
    }

    if (result.status === 'incorrect_password') {
      return res.status(401).json({
        error: 'Current password is incorrect.',
      })
    }

    return res.json({
      message: 'Your account and associated data have been permanently deleted.',
    })
  } catch (error) {
    console.error('Account deletion failed:', error.message)
    return res.status(500).json({
      error: 'Unable to delete your account. Please try again.',
    })
  }
})


// ---------- Designs ----------
const toDesign = (r) => ({
  id: String(r.id),
  name: r.name,
  motif: r.motif,
  vessel: r.vessel,
  palette: r.palette,
  finish: r.finish,
  prompt: r.prompt,
  createdAt: r.created_at,
})

// Retrieve designs belonging only to the authenticated user.
app.get('/api/designs', requireAuth, async (req, res) => {
  try {
    const result = await query(
      'SELECT * FROM designs WHERE user_id = $1 ORDER BY id DESC',
      [req.userId]
    )

    return res.json({ designs: result.rows.map(toDesign) })
  } catch (error) {
    console.error('Design retrieval failed:', error.message)
    return res.status(500).json({ error: 'Unable to load designs. Please try again.' })
  }
})

// Save a new design for the authenticated user.
app.post('/api/designs', requireAuth, async (req, res) => {
  const { name, motif, vessel = 'vase', palette, finish, prompt = '' } = req.body || {}

  if (!MOTIFS.includes(motif)) return res.status(400).json({ error: 'Invalid motif.' })
  if (!VESSELS.includes(vessel)) return res.status(400).json({ error: 'Invalid vessel.' })
  if (!PALETTES.includes(palette)) return res.status(400).json({ error: 'Invalid palette.' })
  if (!FINISHES.includes(finish)) return res.status(400).json({ error: 'Invalid finish.' })
  if (typeof prompt !== 'string' || prompt.length > 120) {
    return res.status(400).json({ error: 'Prompt max 120 characters.' })
  }

  const normalizedName =
    typeof name === 'string' && name.trim()
      ? name.trim().slice(0, 80)
      : 'Untitled Design'

  try {
    const result = await query(`
      INSERT INTO designs (user_id, name, motif, vessel, palette, finish, prompt)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [
      req.userId,
      normalizedName,
      motif,
      vessel,
      palette,
      finish,
      prompt.trim(),
    ])

    return res.status(201).json({ design: toDesign(result.rows[0]) })
  } catch (error) {
    console.error('Design creation failed:', error.message)
    return res.status(500).json({ error: 'Unable to save design. Please try again.' })
  }
})

// Delete a design only when it belongs to the authenticated user.
app.delete('/api/designs/:id', requireAuth, async (req, res) => {
  const designId = req.params.id

  if (!/^\d+$/.test(designId)) {
    return res.status(404).json({ error: 'Design not found.' })
  }

  try {
    const result = await query(
      'DELETE FROM designs WHERE id = $1 AND user_id = $2 RETURNING id',
      [designId, req.userId]
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Design not found.' })
    }

    return res.json({ ok: true })
  } catch (error) {
    console.error('Design deletion failed:', error.message)
    return res.status(500).json({ error: 'Unable to delete design. Please try again.' })
  }
})


// ---------- Gemini AI Chat API ----------
const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many AI requests. Please try again shortly.' },
})

// ---------- Gemini AI Streaming Chat API ----------
app.post('/api/ai/chat/stream', requireAuth, aiRateLimiter, async (req, res) => {
  const { message, history = [] } = req.body || {}

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Please enter a message.' })
  }

  if (message.length > 4000) {
    return res.status(400).json({ error: 'Message is too long.' })
  }

  if (!Array.isArray(history) || history.length > 20) {
    return res.status(400).json({ error: 'Invalid conversation history.' })
  }

  const validHistory = history.every((item) =>
    item &&
    ['user', 'assistant'].includes(item.role) &&
    typeof item.content === 'string' &&
    item.content.trim().length > 0 &&
    item.content.length <= 4000
  )

  if (!validHistory) {
    return res.status(400).json({
      error: 'Conversation history contains invalid messages.',
    })
  }

  // Preserve the existing Server-Sent Events response format.
  res.status(200)
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  res.flushHeaders()

  let clientDisconnected = false

  // Stop sending chunks when the frontend disconnects.
  res.on('close', () => {
    if (!res.writableEnded) {
      clientDisconnected = true
    }
  })

  try {
    const messages = [
      ...history,
      { role: 'user', content: message.trim() },
    ]

    // Generate the complete reply before sending anything.
    const reply = await generateAssistantReply(messages)

    if (clientDisconnected || res.destroyed) return

    // Split the completed reply safely without breaking Unicode characters.
    const characters = Array.from(String(reply || ''))
    const chunkSize = 48

    for (let i = 0; i < characters.length; i += chunkSize) {
      if (clientDisconnected || res.destroyed) return

      const chunk = characters.slice(i, i + chunkSize).join('')
      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`)

      // Small delay allows the frontend to display incremental updates.
      await new Promise((resolve) => setTimeout(resolve, 15))
    }

    if (!clientDisconnected && !res.destroyed) {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`)
      res.end()
    }
  } catch (error) {
    console.error('Gemini streaming request failed:', error.message)

    if (!clientDisconnected && !res.destroyed) {
      res.write(`data: ${JSON.stringify({
        error: 'The AI assistant is temporarily unavailable. Please try again.',
      })}\n\n`)
      res.end()
    }
  }
})

app.post('/api/ai/chat', requireAuth, aiRateLimiter, async (req, res) => {
  const { message, history = [] } = req.body || {}

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Please enter a message.' })
  }

  if (message.length > 4000) {
    return res.status(400).json({ error: 'Message is too long.' })
  }

  if (!Array.isArray(history) || history.length > 20) {
    return res.status(400).json({ error: 'Invalid conversation history.' })
  }

  const validHistory = history.every((item) =>
    item &&
    ['user', 'assistant'].includes(item.role) &&
    typeof item.content === 'string' &&
    item.content.trim().length > 0 &&
    item.content.length <= 4000
  )

  if (!validHistory) {
    return res.status(400).json({ error: 'Conversation history contains invalid messages.' })
  }

  try {
    const messages = [
      ...history,
      { role: 'user', content: message.trim() },
    ]

    const reply = await generateAssistantReply(messages)

    return res.json({ reply })
  } catch (error) {
    console.error('Gemini chat request failed:', error.message)

    return res.status(502).json({
      error: 'The AI assistant is temporarily unavailable. Please try again.',
    })
  }
})

// ---------- AI preview (keyword based, not real generative AI) ----------
const MOTIF_WORDS = {
  dragon: ['dragon', 'loong', '龙'],
  lotus: ['lotus', 'water lily', '莲'],
  bamboo: ['bamboo', 'panda', '竹'],
  peony: ['peony', 'royal', '牡丹'],
  cloud: ['cloud', 'sky', 'wind', '云'],
  floral: ['flower', 'floral', 'blossom', 'vine', '花'],
}
const PALETTE_WORDS = {
  jade: ['green', 'jade', 'celadon', 'nature'],
  rose: ['pink', 'rose', 'red', 'soft'],
  gold: ['gold', 'golden', 'yellow', 'antique'],
  cobalt: ['blue', 'cobalt', 'navy', 'imperial'],
}
const FINISH_WORDS = {
  matte: ['matte', 'modern', 'quiet', 'flat'],
  satin: ['satin', 'elegant'],
  gloss: ['gloss', 'shiny', 'glossy', 'polished'],
}
const pick = (text, table, fallback) => {
  for (const [key, words] of Object.entries(table)) if (words.some((w) => text.includes(w))) return key
  return fallback
}

app.post('/api/ai/preview', (req, res) => {
  const { prompt } = req.body || {}
  if (typeof prompt !== 'string' || !prompt.trim()) return res.status(400).json({ error: 'Enter a design idea first.' })
  if (prompt.length > 120) return res.status(400).json({ error: 'Prompt too long (max 120).' })
  const t = prompt.toLowerCase()
  res.json({
    suggestion: {
      motif: pick(t, MOTIF_WORDS, 'floral'),
      palette: pick(t, PALETTE_WORDS, 'cobalt'),
      finish: pick(t, FINISH_WORDS, 'gloss'),
      prompt: prompt.trim(),
    },
  })
})


// ---------- Upload Current User Avatar ----------
// Uploads an authenticated user's profile photo and stores its filename.
// Request: multipart/form-data with the field name "avatar".
const processAvatarUpload = (req, res, next) => {
  upload.single('avatar')(req, res, (error) => {
    if (error) {
      return handleAvatarUploadError(error, req, res, next)
    }

    next()
  })
}

app.post(
  '/api/auth/avatar',
  requireAuth,
  processAvatarUpload,
  validateAvatarSignature,
  async (req, res) => {
    let newAvatarPath = null

    try {
      const existingResult = await query(
        'SELECT id, avatar_path FROM users WHERE id = $1',
        [req.userId]
      )
      const existingUser = existingResult.rows[0]

      if (!existingUser) {
        if (req.file?.path) fs.unlinkSync(req.file.path)
        return res.status(404).json({ error: 'User not found.' })
      }

      newAvatarPath = req.file.path
      const newFilename = req.file.filename

      // Save the new avatar reference before removing the previous image.
      const updateResult = await query(
        'UPDATE users SET avatar_path = $1 WHERE id = $2 RETURNING id',
        [newFilename, req.userId]
      )

      if (updateResult.rowCount !== 1) {
        throw new Error('Avatar database update did not affect exactly one user.')
      }

      // Delete only the previous avatar inside the dedicated avatar directory.
      const oldFilename = existingUser.avatar_path

      if (
        oldFilename &&
        oldFilename !== newFilename &&
        path.basename(oldFilename) === oldFilename &&
        /\.(jpg|png|webp)$/i.test(oldFilename)
      ) {
        const oldAvatarPath = path.join(
          path.resolve('uploads/avatars'),
          oldFilename
        )

        if (fs.existsSync(oldAvatarPath)) {
          fs.unlinkSync(oldAvatarPath)
        }
      }

      return res.json({
        message: 'Profile photo updated successfully.',
        user: {
          id: existingUser.id,
          avatarUrl: `/uploads/avatars/${newFilename}`,
        },
      })
    } catch (error) {
      // Remove the newly uploaded image if the database update fails.
      if (newAvatarPath && fs.existsSync(newAvatarPath)) {
        try {
          fs.unlinkSync(newAvatarPath)
        } catch (cleanupError) {
          console.error('Avatar cleanup failed:', cleanupError.message)
        }
      }

      console.error('Avatar upload failed:', error.message)

      return res.status(500).json({
        error: 'Unable to update profile photo. Please try again.',
      })
    }
  }
)

// ---------- Remove Current User Avatar ----------
app.delete('/api/auth/avatar', requireAuth, async (req, res) => {
  try {
    const result = await query(
      'SELECT avatar_path FROM users WHERE id = $1',
      [req.userId]
    )
    const user = result.rows[0]

    if (!user) {
      return res.status(404).json({ error: 'User not found.' })
    }

    if (!user.avatar_path) {
      return res.json({
        message: 'No profile photo to remove.',
        user: { avatarUrl: null },
      })
    }

    const filename = user.avatar_path

    // Clear the database reference for the authenticated user.
    await query(
      'UPDATE users SET avatar_path = NULL WHERE id = $1',
      [req.userId]
    )

    // Delete only a valid image filename inside the avatar directory.
    if (
      path.basename(filename) === filename &&
      /\.(jpg|png|webp)$/i.test(filename)
    ) {
      const avatarPath = path.join(
        path.resolve('uploads/avatars'),
        filename
      )

      if (fs.existsSync(avatarPath)) {
        try {
          fs.unlinkSync(avatarPath)
        } catch (cleanupError) {
          console.error('Avatar file cleanup failed:', cleanupError.message)
        }
      }
    }

    return res.json({
      message: 'Profile photo removed successfully.',
      user: { avatarUrl: null },
    })
  } catch (error) {
    console.error('Avatar removal failed:', error.message)
    return res.status(500).json({
      error: 'Unable to remove profile photo. Please try again.',
    })
  }
})

app.use((_req, res) => res.status(404).json({ error: 'Not found.' }))
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Server error.' })
})

const port = process.env.PORT || 5000
app.listen(port, '0.0.0.0', () => console.log(`JingCraft API running on port ${port}`))