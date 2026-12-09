import { randomInt, createHmac, timingSafeEqual } from 'node:crypto'
import { query, withTransaction } from '../db.js'

// ---------- OTP Security Configuration ----------
const OTP_LENGTH = 6
const OTP_EXPIRY_MS = 5 * 60 * 1000
const RESEND_COOLDOWN_MS = 60 * 1000
const MAX_OTP_ATTEMPTS = 5

function generateOtp() {
  return randomInt(0, 1_000_000).toString().padStart(OTP_LENGTH, '0')
}

function hashOtp(userId, purpose, code) {
  const secret = process.env.OTP_SECRET

  if (!secret || secret.length < 32) {
    throw new Error('OTP_SECRET must contain at least 32 characters.')
  }

  return createHmac('sha256', secret)
    .update(`${userId}:${purpose}:${code}`)
    .digest('hex')
}

function secureCompare(a, b) {
  const left = Buffer.from(a, 'hex')
  const right = Buffer.from(b, 'hex')

  return left.length === right.length && timingSafeEqual(left, right)
}

// ---------- Resend Email Service ----------
export async function sendOtpEmail(email, code, purpose) {
  const apiKey = process.env.BREVO_API_KEY
  const from = process.env.EMAIL_FROM

  if (!apiKey || !from) {
    throw new Error('Brevo configuration is incomplete.')
  }

  const subject = purpose === 'registration'
    ? 'Verify your JingCraft AI account'
    : purpose === 'password_reset'
      ? 'Reset your JingCraft AI password'
      : 'Your JingCraft AI login verification code'

  const heading = purpose === 'registration'
    ? 'Welcome to JingCraft AI'
    : purpose === 'password_reset'
      ? 'Password reset verification'
      : 'Login verification'

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:32px;color:#172033">
      <h2>${heading}</h2>
      <p>Your verification code is:</p>
      <div style="font-size:32px;font-weight:bold;letter-spacing:8px;padding:20px;background:#f4f1e9;text-align:center;border-radius:8px">
        ${code}
      </div>
      <p>This code expires in 5 minutes.</p>
      <p>If you did not request this code, you can ignore this email.</p>
      <p style="color:#777;font-size:12px">JingCraft AI Security</p>
    </div>
  `

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'api-key': apiKey,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender: {
        name: 'JingCraft AI',
        email: from,
      },
      to: [{ email }],
      subject,
      htmlContent: html,
      textContent: `${heading}. Your verification code is ${code}. It expires in 5 minutes.`,
    }),
  })

  const result = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      `Brevo email delivery failed: ${result.message || response.statusText}`
    )
  }

  return result
}

// ---------- Create and Send OTP ----------
export async function createAndSendOtp(userId, email, purpose) {
  if (!['registration', 'login', 'password_reset'].includes(purpose)) {
    throw new Error('Invalid OTP purpose.')
  }

  const now = new Date()
  const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MS)
  const code = generateOtp()
  const otpHash = hashOtp(userId, purpose, code)

  // Save the OTP and invalidate older codes in one transaction.
  const result = await withTransaction(async (client) => {
    const previous = await client.query(`
      SELECT last_sent_at
      FROM email_otps
      WHERE user_id = $1 AND purpose = $2
      ORDER BY id DESC
      LIMIT 1
      FOR UPDATE
    `, [userId, purpose])

    if (previous.rows.length > 0) {
      const elapsed = now.getTime() -
        new Date(previous.rows[0].last_sent_at).getTime()

      if (elapsed < RESEND_COOLDOWN_MS) {
        const error = new Error('Please wait before requesting another code.')
        error.code = 'OTP_COOLDOWN'
        error.retryAfterSeconds = Math.ceil(
          (RESEND_COOLDOWN_MS - elapsed) / 1000
        )
        throw error
      }
    }

    await client.query(`
      UPDATE email_otps
      SET consumed_at = $1
      WHERE user_id = $2
        AND purpose = $3
        AND consumed_at IS NULL
    `, [now, userId, purpose])

    const inserted = await client.query(`
      INSERT INTO email_otps
        (user_id, purpose, otp_hash, expires_at, attempts, last_sent_at)
      VALUES ($1, $2, $3, $4, 0, $5)
      RETURNING id
    `, [userId, purpose, otpHash, expiresAt, now])

    return inserted.rows[0].id
  })

  try {
    await sendOtpEmail(email, code, purpose)
  } catch (error) {
    // Invalidate the OTP if email delivery fails.
    await query(`
      UPDATE email_otps
      SET consumed_at = NOW()
      WHERE id = $1
    `, [result])

    throw error
  }

  return { expiresInSeconds: 300, retryAfterSeconds: 60 }
}

// ---------- Verify OTP ----------

// ---------- Verify OTP ----------
export async function verifyOtp(userId, purpose, submittedCode) {
  if (!['registration', 'login', 'password_reset'].includes(purpose)) {
    throw new Error('Invalid OTP purpose.')
  }

  if (typeof submittedCode !== 'string' || !/^\d{6}$/.test(submittedCode)) {
    throw new Error('Enter a valid six-digit verification code.')
  }

  const outcome = await withTransaction(async (client) => {
    const result = await client.query(`
      SELECT *
      FROM email_otps
      WHERE user_id = $1
        AND purpose = $2
        AND consumed_at IS NULL
      ORDER BY id DESC
      LIMIT 1
      FOR UPDATE
    `, [userId, purpose])

    const record = result.rows[0]

    if (!record) {
      return { error: 'No active verification code found. Request a new code.' }
    }

    const now = new Date()

    if (now >= new Date(record.expires_at)) {
      await client.query(
        'UPDATE email_otps SET consumed_at = $1 WHERE id = $2',
        [now, record.id]
      )
      return { error: 'Verification code expired. Request a new code.' }
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      await client.query(
        'UPDATE email_otps SET consumed_at = $1 WHERE id = $2',
        [now, record.id]
      )
      return { error: 'Too many incorrect attempts. Request a new code.' }
    }

    const submittedHash = hashOtp(userId, purpose, submittedCode)

    if (!secureCompare(record.otp_hash, submittedHash)) {
      const nextAttempts = record.attempts + 1

      await client.query(`
        UPDATE email_otps
        SET attempts = $1,
            consumed_at = $2
        WHERE id = $3
      `, [
        nextAttempts,
        nextAttempts >= MAX_OTP_ATTEMPTS ? now : null,
        record.id,
      ])

      return {
        error: nextAttempts >= MAX_OTP_ATTEMPTS
          ? 'Too many incorrect attempts. Request a new code.'
          : `Incorrect verification code. ${MAX_OTP_ATTEMPTS - nextAttempts} attempts remaining.`,
      }
    }

    await client.query(
      'UPDATE email_otps SET consumed_at = $1 WHERE id = $2',
      [now, record.id]
    )

    return { success: true }
  })

  // Throw only after the transaction commits, preserving failed-attempt updates.
  if (outcome.error) {
    throw new Error(outcome.error)
  }

  return true
}
