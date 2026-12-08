import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import rateLimit from 'express-rate-limit'
import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import upload, {
  validateAvatarSignature,
  handleAvatarUploadError,
} from './middleware/avatarUpload.js'
import { randomBytes, createHash } from 'node:crypto'
import { createAndSendOtp, verifyOtp } from './services/otpService.js'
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
fs.mkdirSync('data', { recursive: true })
const db = new DatabaseSync('data/jingcraft.db')
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS designs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  motif TEXT NOT NULL,
  vessel TEXT NOT NULL,
  palette TEXT NOT NULL,
  finish TEXT NOT NULL,
  prompt TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`)

// ---------- Profile Photo Schema Migration ----------
// Add the avatar path without changing existing user records.
const userColumns = db.prepare('PRAGMA table_info(users)').all();

if (!userColumns.some((column) => column.name === 'avatar_path')) {
  db.exec('ALTER TABLE users ADD COLUMN avatar_path TEXT');
}

// ---------- App ----------
const app = express()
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
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many authentication requests. Please try again later.' },
})

// Use a higher request limit only in local development.
// Production retains the stricter OTP rate limit.
const otpRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: process.env.NODE_ENV === 'production' ? 8 : 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many verification requests. Please try again later.' },
})


const MOTIFS = ['dragon', 'floral', 'cloud', 'lotus', 'bamboo', 'peony']
const VESSELS = ['vase', 'teacup', 'plate', 'noodleBowl']
const PALETTES = ['cobalt', 'jade', 'rose', 'gold']
const FINISHES = ['gloss', 'satin', 'matte']

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })

function requireAuth(req, res, next) {
  const h = req.headers.authorization || ''
  const token = h.startsWith('Bearer ') ? h.slice(7) : null

  if (!token) {
    return res.status(401).json({ error: 'Please log in first.' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Reject tokens whose account no longer exists in the database.
    // This also invalidates previously issued JWTs after account deletion.
    const existingUser = db.prepare(
      'SELECT id FROM users WHERE id = ?'
    ).get(decoded.id)

    if (!existingUser) {
      return res.status(401).json({
        error: 'This account no longer exists. Please log in again.',
      })
    }

    req.userId = existingUser.id
    next()
  } catch {
    return res.status(401).json({
      error: 'Session expired. Please log in again.',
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
  // Never rely only on frontend validation.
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
    if (db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail)) {
      return res.status(409).json({ error: 'Email already registered.' })
    }

    const info = db.prepare(`
      INSERT INTO users (name, email, password_hash, email_verified)
      VALUES (?, ?, ?, 0)
    `).run(
      name.trim(),
      normalizedEmail,
      bcrypt.hashSync(password, 10)
    )

    const userId = Number(info.lastInsertRowid)

    try {
      await createAndSendOtp(db, userId, normalizedEmail, 'registration')
    } catch (error) {
      return handleOtpError(res, error)
    }

    return res.status(202).json({
      message: 'Verification code sent to your email.',
      verificationRequired: true,
      email: normalizedEmail,
    })
  } catch (error) {
    console.error('Registration failed:', error)
    return res.status(500).json({ error: 'Registration failed.' })
  }
})

// Verify registration OTP and activate the account.
app.post('/api/auth/verify-registration', otpRateLimiter, (req, res) => {
  const { email, code } = req.body || {}

  if (typeof email !== 'string' || typeof code !== 'string') {
    return res.status(400).json({ error: 'Email and verification code required.' })
  }

  const normalizedEmail = email.trim().toLowerCase()
  const user = db.prepare('SELECT id, name, email, email_verified FROM users WHERE email = ?')
    .get(normalizedEmail)

  if (!user) {
    return res.status(400).json({ error: 'Invalid verification request.' })
  }
  if (user.email_verified) {
    return res.status(409).json({ error: 'Email is already verified. Please log in.' })
  }

  try {
    verifyOtp(db, user.id, 'registration', code)

    const verifiedAt = new Date().toISOString()
    db.prepare(`
      UPDATE users
      SET email_verified = 1, email_verified_at = ?
      WHERE id = ?
    `).run(verifiedAt, user.id)

    return res.json({
      message: 'Email verified successfully.',
      token: signToken(user.id),
      user: { id: user.id, name: user.name, email: user.email },
    })
  } catch (error) {
    return res.status(400).json({ error: error.message })
  }
})

// Login: verify password first, then send a fresh OTP.
app.post('/api/auth/login', authRateLimiter, otpRateLimiter, async (req, res) => {
  const { email, password } = req.body || {}

  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Email and password required.' })
  }

  const normalizedEmail = email.trim().toLowerCase()
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail)

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Incorrect email or password.' })
  }

  if (!user.email_verified) {
    return res.status(403).json({
      error: 'Please verify your email before logging in.',
      verificationRequired: true,
    })
  }

  try {
    await createAndSendOtp(db, user.id, user.email, 'login')

    return res.status(202).json({
      message: 'Login verification code sent to your email.',
      verificationRequired: true,
      email: user.email,
    })
  } catch (error) {
    return handleOtpError(res, error)
  }
})

// Verify login OTP and issue the JWT only after successful verification.
app.post('/api/auth/verify-login', otpRateLimiter, (req, res) => {
  const { email, code } = req.body || {}

  if (typeof email !== 'string' || typeof code !== 'string') {
    return res.status(400).json({ error: 'Email and verification code required.' })
  }

  const normalizedEmail = email.trim().toLowerCase()
  const user = db.prepare(
    'SELECT id, name, email, email_verified, avatar_path FROM users WHERE email = ?'
  ).get(normalizedEmail)

  if (!user || !user.email_verified) {
    return res.status(401).json({ error: 'Invalid verification request.' })
  }

  try {
    verifyOtp(db, user.id, 'login', code)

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
    return res.status(400).json({ error: error.message })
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
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail)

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

  try {
    await createAndSendOtp(db, user.id, user.email, purpose)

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

  const user = db.prepare(
    'SELECT id, email, email_verified FROM users WHERE email = ?'
  ).get(normalizedEmail)

  // Do not disclose whether the account exists or is verified.
  if (!user || !user.email_verified) {
    return res.status(202).json(genericResponse)
  }

  try {
    await createAndSendOtp(db, user.id, user.email, 'password_reset')
    return res.status(202).json(genericResponse)
  } catch (error) {
    return handleOtpError(res, error)
  }
})

// ---------- Password Reset: Verify Email OTP ----------
// A successful OTP verification creates a short-lived, single-use reset token.
app.post('/api/auth/verify-password-reset', otpRateLimiter, (req, res) => {
  const { email, code } = req.body || {}

  if (typeof email !== 'string' || typeof code !== 'string') {
    return res.status(400).json({ error: 'Email and verification code required.' })
  }

  const normalizedEmail = email.trim().toLowerCase()

  const user = db.prepare(
    'SELECT id, email, email_verified FROM users WHERE email = ?'
  ).get(normalizedEmail)

  if (!user || !user.email_verified) {
    return res.status(400).json({ error: 'Invalid password reset request.' })
  }

  try {
    verifyOtp(db, user.id, 'password_reset', code)

    const resetToken = randomBytes(32).toString('hex')
    const tokenHash = createHash('sha256').update(resetToken).digest('hex')
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()

    // Invalidate older unused reset tokens for this user.
    db.prepare(`
      UPDATE password_reset_tokens
      SET used_at = ?
      WHERE user_id = ? AND used_at IS NULL
    `).run(new Date().toISOString(), user.id)

    db.prepare(`
      INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
      VALUES (?, ?, ?)
    `).run(user.id, tokenHash, expiresAt)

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
app.post('/api/auth/reset-password', authRateLimiter, (req, res) => {
  const { resetToken, newPassword } = req.body || {}

  if (typeof resetToken !== 'string' || !/^[a-f0-9]{64}$/i.test(resetToken)) {
    return res.status(400).json({ error: 'A valid password reset token is required.' })
  }

  // Enforce the same strong password rules used during registration.
  const passwordErrors = validatePassword(newPassword)

  if (passwordErrors.length > 0) {
    return res.status(400).json({
      error: 'Password does not meet security requirements.',
      details: passwordErrors,
    })
  }

  const tokenHash = createHash('sha256').update(resetToken).digest('hex')
  const now = new Date().toISOString()

  // Verify token ownership, expiry, and single-use status.
  const tokenRecord = db.prepare(`
    SELECT id, user_id
    FROM password_reset_tokens
    WHERE token_hash = ?
      AND expires_at > ?
      AND used_at IS NULL
  `).get(tokenHash, now)

  if (!tokenRecord) {
    return res.status(400).json({
      error: 'Password reset token is invalid or expired. Request a new code.',
    })
  }

  // Update the password and consume all outstanding reset tokens atomically.
  // Update the password and consume reset tokens atomically.
  try {
    db.exec('BEGIN IMMEDIATE')

    db.prepare(`
      UPDATE users
      SET password_hash = ?
      WHERE id = ?
    `).run(bcrypt.hashSync(newPassword, 10), tokenRecord.user_id)

    db.prepare(`
      UPDATE password_reset_tokens
      SET used_at = ?
      WHERE user_id = ? AND used_at IS NULL
    `).run(now, tokenRecord.user_id)

    db.exec('COMMIT')

    return res.json({
      message: 'Password has been reset successfully. Please log in with your new password.',
    })
  } catch (error) {
    try {
      db.exec('ROLLBACK')
    } catch (rollbackError) {
      console.error('Password reset rollback failed:', rollbackError.message)
    }

    console.error('Password reset failed:', error.message)
    return res.status(500).json({ error: 'Unable to reset password. Please try again.' })
  }
})


// ---------- Change Password ----------
// Requires an authenticated user and verifies the current password
// before updating the stored password hash.
app.post('/api/auth/change-password', requireAuth, authRateLimiter, (req, res) => {
  const { currentPassword, newPassword } = req.body || {}

  if (typeof currentPassword !== 'string' || !currentPassword) {
    return res.status(400).json({ error: 'Current password is required.' })
  }

  // Apply the centralized password rules used by registration and password reset.
  const passwordErrors = validatePassword(newPassword)

  if (passwordErrors.length > 0) {
    return res.status(400).json({
      error: 'New password does not meet security requirements.',
      details: passwordErrors,
    })
  }

  const user = db.prepare(
    'SELECT id, password_hash FROM users WHERE id = ?'
  ).get(req.userId)

  if (!user) {
    return res.status(404).json({ error: 'User not found.' })
  }

  // Never allow the current password to be reused as the new password.
  if (bcrypt.compareSync(newPassword, user.password_hash)) {
    return res.status(400).json({
      error: 'New password must be different from your current password.',
    })
  }

  // Verify the current password before making any database changes.
  if (!bcrypt.compareSync(currentPassword, user.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' })
  }

  const newPasswordHash = bcrypt.hashSync(newPassword, 10)

  try {
    db.exec('BEGIN IMMEDIATE')

    const updateResult = db.prepare(`
      UPDATE users
      SET password_hash = ?
      WHERE id = ?
    `).run(newPasswordHash, req.userId)

    if (Number(updateResult.changes) !== 1) {
      throw new Error('Expected exactly one user password update.')
    }

    const updatedUser = db.prepare(
      'SELECT password_hash FROM users WHERE id = ?'
    ).get(req.userId)

    if (!updatedUser || !bcrypt.compareSync(newPassword, updatedUser.password_hash)) {
      throw new Error('Password update verification failed.')
    }

    db.exec('COMMIT')

    return res.json({
      message: 'Password changed successfully. Please log in again.',
    })
  } catch (error) {
    try {
      db.exec('ROLLBACK')
    } catch (rollbackError) {
      console.error('Change password rollback failed:', rollbackError.message)
    }

    console.error('Change password failed:', error.message)
    return res.status(500).json({
      error: 'Unable to change password. Please try again.',
    })
  }
})

// ---------- Current User ----------
app.get('/api/auth/me', requireAuth, (req, res) => {
  const user = db.prepare(
    'SELECT id, name, email, avatar_path FROM users WHERE id = ?'
  ).get(req.userId)

  if (!user) {
    return res.status(404).json({ error: 'User not found.' })
  }

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatar_path
        ? `/uploads/avatars/${user.avatar_path}`
        : null,
    },
  })
})

// ---------- Update Current User Profile ----------
// Only the authenticated user can update their own display name.
// Email and password changes are intentionally excluded from this endpoint.
app.put('/api/auth/profile', requireAuth, (req, res) => {
  const { name } = req.body || {}

  // Validate the supplied name before writing to the database.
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
    // Always use the authenticated user ID from the verified JWT.
    const existingUser = db.prepare(
      'SELECT id FROM users WHERE id = ?'
    ).get(req.userId)

    if (!existingUser) {
      return res.status(404).json({ error: 'User not found.' })
    }

    db.prepare(
      'UPDATE users SET name = ? WHERE id = ?'
    ).run(normalizedName, req.userId)

    // Return the updated public profile without exposing password_hash.
    const updatedUser = db.prepare(
      'SELECT id, name, email FROM users WHERE id = ?'
    ).get(req.userId)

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
app.delete('/api/auth/account', requireAuth, authRateLimiter, (req, res) => {
  const { currentPassword } = req.body || {}

  if (typeof currentPassword !== 'string' || !currentPassword) {
    return res.status(400).json({
      error: 'Current password is required to delete your account.',
    })
  }

  const user = db.prepare(
    'SELECT id, password_hash FROM users WHERE id = ?'
  ).get(req.userId)

  if (!user) {
    return res.status(401).json({
      error: 'This account no longer exists. Please log in again.',
    })
  }

  // Verify account ownership before performing any destructive operation.
  if (!bcrypt.compareSync(currentPassword, user.password_hash)) {
    return res.status(401).json({
      error: 'Current password is incorrect.',
    })
  }

  try {
    // Keep all deletion operations atomic. Any failure triggers a rollback.
    db.exec('BEGIN IMMEDIATE')

    // Explicitly remove related records rather than relying on foreign keys.
    db.prepare('DELETE FROM designs WHERE user_id = ?').run(req.userId)
    db.prepare('DELETE FROM email_otps WHERE user_id = ?').run(req.userId)
    db.prepare('DELETE FROM password_reset_tokens WHERE user_id = ?').run(req.userId)

    // Delete only the authenticated user's account.
    const result = db.prepare(
      'DELETE FROM users WHERE id = ?'
    ).run(req.userId)

    if (Number(result.changes) !== 1) {
      throw new Error('Account deletion did not affect exactly one user.')
    }

    db.exec('COMMIT')

    return res.json({
      message: 'Your account and associated data have been permanently deleted.',
    })
  } catch (error) {
    try {
      db.exec('ROLLBACK')
    } catch (rollbackError) {
      console.error('Account deletion rollback failed:', rollbackError.message)
    }

    console.error('Account deletion failed:', error.message)

    return res.status(500).json({
      error: 'Unable to delete your account. Please try again.',
    })
  }
})

// ---------- Designs ----------
const toDesign = (r) => ({
  id: String(r.id), name: r.name, motif: r.motif, vessel: r.vessel,
  palette: r.palette, finish: r.finish, prompt: r.prompt, createdAt: r.created_at,
})

app.get('/api/designs', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM designs WHERE user_id = ? ORDER BY id DESC').all(req.userId)
  res.json({ designs: rows.map(toDesign) })
})

app.post('/api/designs', requireAuth, (req, res) => {
  const { name, motif, vessel = 'vase', palette, finish, prompt = '' } = req.body || {}
  if (!MOTIFS.includes(motif)) return res.status(400).json({ error: 'Invalid motif.' })
  if (!VESSELS.includes(vessel)) return res.status(400).json({ error: 'Invalid vessel.' })
  if (!PALETTES.includes(palette)) return res.status(400).json({ error: 'Invalid palette.' })
  if (!FINISHES.includes(finish)) return res.status(400).json({ error: 'Invalid finish.' })
  if (typeof prompt !== 'string' || prompt.length > 120) return res.status(400).json({ error: 'Prompt max 120 characters.' })

  const n = typeof name === 'string' && name.trim() ? name.trim().slice(0, 80) : 'Untitled Design'
  const info = db.prepare('INSERT INTO designs (user_id, name, motif, vessel, palette, finish, prompt) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(req.userId, n, motif, vessel, palette, finish, prompt.trim())
  const row = db.prepare('SELECT * FROM designs WHERE id = ?').get(Number(info.lastInsertRowid))
  res.status(201).json({ design: toDesign(row) })
})

app.delete('/api/designs/:id', requireAuth, (req, res) => {
  const info = db.prepare('DELETE FROM designs WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.userId)
  if (info.changes === 0) return res.status(404).json({ error: 'Design not found.' })
  res.json({ ok: true })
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

  // Set SSE headers so the frontend can receive incremental text chunks.
  res.status(200)
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')
  res.flushHeaders()

  let clientDisconnected = false
  let streamIterator = null

  // Request iterator cleanup when the browser disconnects.
  res.on('close', () => {
    if (!res.writableEnded) {
      clientDisconnected = true

      if (streamIterator) {
        void streamIterator.return().catch((error) => {
          console.error('Gemini stream cleanup failed:', error.message)
        })
      }
    }
  })

  try {
    const messages = [
      ...history,
      { role: 'user', content: message.trim() },
    ]

    streamIterator = await generateAssistantReplyStream(messages)

    while (!clientDisconnected && !res.destroyed) {
      const { value: chunk, done } = await streamIterator.next()

      if (done) break
      if (clientDisconnected || res.destroyed) break

      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`)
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
  } finally {
    if (streamIterator) {
      await streamIterator.return().catch((error) => {
        console.error('Gemini stream cleanup failed:', error.message)
      })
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
  (req, res) => {
    let newAvatarPath = null

    try {
      const existingUser = db.prepare(
        'SELECT id, avatar_path FROM users WHERE id = ?'
      ).get(req.userId)

      if (!existingUser) {
        fs.unlinkSync(req.file.path)
        return res.status(404).json({ error: 'User not found.' })
      }

      newAvatarPath = req.file.path
      const newFilename = req.file.filename

      // Save the new avatar before removing the previous image.
      db.prepare(
        'UPDATE users SET avatar_path = ? WHERE id = ?'
      ).run(newFilename, req.userId)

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
app.delete('/api/auth/avatar', requireAuth, (req, res) => {
  try {
    const user = db.prepare(
      'SELECT avatar_path FROM users WHERE id = ?'
    ).get(req.userId)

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
    db.prepare(
      'UPDATE users SET avatar_path = NULL WHERE id = ?'
    ).run(req.userId)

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
app.listen(port, () => console.log(`JingCraft API running on http://localhost:${port}`))