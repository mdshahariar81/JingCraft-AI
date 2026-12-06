/**
 * Centralized password validation for JingCraft AI.
 *
 * Reused by registration, password reset, and password change APIs.
 * Never store or log the original password.
 */

export const PASSWORD_RULES = {
  minLength: 8,
  maxLength: 128,
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  number: /[0-9]/,
  specialCharacter: /[^A-Za-z0-9\s]/,
}

/**
 * Returns all password validation errors.
 * An empty array means the password satisfies every rule.
 */
export function validatePassword(password) {
  if (typeof password !== 'string') {
    return ['Password is required.']
  }

  const errors = []

  if (password.length < PASSWORD_RULES.minLength) {
    errors.push('Password must contain at least 8 characters.')
  }

  if (password.length > PASSWORD_RULES.maxLength) {
    errors.push('Password must not exceed 128 characters.')
  }

  if (!PASSWORD_RULES.uppercase.test(password)) {
    errors.push('Password must contain at least one uppercase letter (A-Z).')
  }

  if (!PASSWORD_RULES.lowercase.test(password)) {
    errors.push('Password must contain at least one lowercase letter (a-z).')
  }

  if (!PASSWORD_RULES.number.test(password)) {
    errors.push('Password must contain at least one number (0-9).')
  }

  if (!PASSWORD_RULES.specialCharacter.test(password)) {
    errors.push('Password must contain at least one special character.')
  }

  return errors
}
