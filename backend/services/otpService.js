import { randomInt, createHmac, timingSafeEqual } from 'node:crypto';
import { Resend } from 'resend';

// ---------- OTP Security Configuration ----------
const OTP_LENGTH = 6;
const OTP_EXPIRY_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

// Generate a cryptographically secure six-digit OTP.
function generateOtp() {
  return randomInt(0, 1_000_000).toString().padStart(OTP_LENGTH, '0');
}

// Hash OTP using a server-side secret.
// The user ID and purpose prevent cross-user or cross-purpose reuse.
function hashOtp(userId, purpose, code) {
  const secret = process.env.OTP_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('OTP_SECRET must contain at least 32 characters.');
  }

  return createHmac('sha256', secret)
    .update(`${userId}:${purpose}:${code}`)
    .digest('hex');
}

// Compare OTP hashes without ordinary string comparison.
function secureCompare(a, b) {
  const left = Buffer.from(a, 'hex');
  const right = Buffer.from(b, 'hex');

  return left.length === right.length && timingSafeEqual(left, right);
}

// ---------- Resend Email Service ----------
export async function sendOtpEmail(email, code, purpose) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    throw new Error('Resend configuration is incomplete.');
  }

  const resend = new Resend(apiKey);

  const subject = purpose === 'registration'
    ? 'Verify your JingCraft AI account'
    : purpose === 'password_reset'
      ? 'Reset your JingCraft AI password'
      : 'Your JingCraft AI login verification code';

  const heading = purpose === 'registration'
    ? 'Welcome to JingCraft AI'
    : purpose === 'password_reset'
      ? 'Password reset verification'
      : 'Login verification';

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
  `;

  const { data, error } = await resend.emails.send({
    from,
    to: [email],
    subject,
    html,
    text: `${heading}. Your verification code is ${code}. It expires in 5 minutes.`,
  });

  if (error) {
    throw new Error(`Email delivery failed: ${error.message}`);
  }

  return data;
}

// ---------- Create and Send OTP ----------
export async function createAndSendOtp(db, userId, email, purpose) {
  if (!['registration', 'login', 'password_reset'].includes(purpose)) {
    throw new Error('Invalid OTP purpose.');
  }

  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  // Enforce cooldown using the last OTP request for this user and purpose.
  const previous = db.prepare(`
    SELECT last_sent_at
    FROM email_otps
    WHERE user_id = ? AND purpose = ?
    ORDER BY id DESC
    LIMIT 1
  `).get(userId, purpose);

  if (previous) {
    const elapsed = now - new Date(previous.last_sent_at).getTime();

    if (elapsed < RESEND_COOLDOWN_MS) {
      const error = new Error('Please wait before requesting another code.');
      error.code = 'OTP_COOLDOWN';
      error.retryAfterSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
      throw error;
    }
  }

  // Invalidate any previously active OTP for this user and purpose.
  db.prepare(`
    UPDATE email_otps
    SET consumed_at = ?
    WHERE user_id = ? AND purpose = ? AND consumed_at IS NULL
  `).run(nowIso, userId, purpose);

  const code = generateOtp();
  const expiresAt = new Date(now + OTP_EXPIRY_MS).toISOString();
  const otpHash = hashOtp(userId, purpose, code);

  // Store only the OTP hash, never the original code.
  const result = db.prepare(`
    INSERT INTO email_otps
      (user_id, purpose, otp_hash, expires_at, attempts, last_sent_at)
    VALUES (?, ?, ?, ?, 0, ?)
  `).run(userId, purpose, otpHash, expiresAt, nowIso);

  try {
    await sendOtpEmail(email, code, purpose);
  } catch (error) {
    // Invalidate the OTP if email delivery fails.
    db.prepare(`
      UPDATE email_otps
      SET consumed_at = ?
      WHERE id = ?
    `).run(new Date().toISOString(), Number(result.lastInsertRowid));

    throw error;
  }

  return { expiresInSeconds: 300, retryAfterSeconds: 60 };
}

// ---------- Verify OTP ----------
export function verifyOtp(db, userId, purpose, submittedCode) {
  if (!['registration', 'login', 'password_reset'].includes(purpose)) {
    throw new Error('Invalid OTP purpose.');
  }

  if (typeof submittedCode !== 'string' || !/^\d{6}$/.test(submittedCode)) {
    throw new Error('Enter a valid six-digit verification code.');
  }

  const record = db.prepare(`
    SELECT *
    FROM email_otps
    WHERE user_id = ? AND purpose = ? AND consumed_at IS NULL
    ORDER BY id DESC
    LIMIT 1
  `).get(userId, purpose);

  if (!record) {
    throw new Error('No active verification code found. Request a new code.');
  }

  const now = new Date();

  if (now.getTime() >= new Date(record.expires_at).getTime()) {
    db.prepare('UPDATE email_otps SET consumed_at = ? WHERE id = ?')
      .run(now.toISOString(), record.id);

    throw new Error('Verification code expired. Request a new code.');
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    db.prepare('UPDATE email_otps SET consumed_at = ? WHERE id = ?')
      .run(now.toISOString(), record.id);

    throw new Error('Too many incorrect attempts. Request a new code.');
  }

  const submittedHash = hashOtp(userId, purpose, submittedCode);
  const isValid = secureCompare(record.otp_hash, submittedHash);

  if (!isValid) {
    const nextAttempts = record.attempts + 1;

    db.prepare(`
      UPDATE email_otps
      SET attempts = ?, consumed_at = ?
      WHERE id = ?
    `).run(
      nextAttempts,
      nextAttempts >= MAX_OTP_ATTEMPTS ? now.toISOString() : null,
      record.id
    );

    throw new Error(
      nextAttempts >= MAX_OTP_ATTEMPTS
        ? 'Too many incorrect attempts. Request a new code.'
        : `Incorrect verification code. ${MAX_OTP_ATTEMPTS - nextAttempts} attempts remaining.`
    );
  }

  // A successful OTP can only be used once.
  db.prepare('UPDATE email_otps SET consumed_at = ? WHERE id = ?')
    .run(now.toISOString(), record.id);

  return true;
}
