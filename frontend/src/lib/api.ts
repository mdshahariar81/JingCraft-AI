
/**
 * JingCraft AI - API Configuration
 *
 * Centralized API client for communicating with the JingCraft backend.
 * Handles API URLs, authentication, OTP verification, and API errors.
 */

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'

// Standard API error structure.
export interface ApiError {
  error: string
}

// Authenticated user information.
export interface AuthUser {
  id: number
  name: string
  email: string
}

// Registration and login initial response.
// No JWT token is issued before OTP verification.
export interface AuthStartResponse {
  message: string
  verificationRequired: true
  email: string
}

// Successful OTP verification response.
export interface AuthResponse {
  message: string
  token: string
  user: AuthUser
}

// OTP resend response.
export interface ResendOtpResponse {
  message: string
  expiresInSeconds: number
  retryAfterSeconds: number
}

// Generic response when requesting a password reset OTP.
export interface ForgotPasswordResponse {
  message: string
  verificationRequired: true
  email: string
  expiresInSeconds: number
  retryAfterSeconds: number
}

// Successful OTP verification returns a short-lived reset token.
export interface PasswordResetVerificationResponse {
  message: string
  resetToken: string
  expiresInSeconds: number
}

// Response after successfully updating the password.
export interface PasswordResetResponse {
  message: string
}

export type OtpPurpose = 'registration' | 'login'

// Generic API request options.
interface ApiRequestOptions extends RequestInit {
  token?: string
}

/**
 * Sends HTTP requests to the JingCraft backend.
 *
 * Adds authentication headers when a JWT token is provided.
 * Reads backend errors and returns typed JSON responses.
 */
export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { token, headers, ...requestOptions } = options

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...requestOptions,
    headers: {
      ...(requestOptions.body
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  })

  // Safely parse the JSON response.
  const data: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      typeof data === 'object' &&
      data !== null &&
      'error' in data &&
      typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}`

    throw new Error(message)
  }

  return data as T
}

/**
 * Authentication API methods.
 *
 * Registration:
 * POST /api/auth/register
 * POST /api/auth/verify-registration
 *
 * Login:
 * POST /api/auth/login
 * POST /api/auth/verify-login
 *
 * OTP:
 * POST /api/auth/resend-otp
 *
 * Profile:
 * GET /api/auth/me
 *
 * JWT is received only after successful OTP verification.
 */
export const authApi = {
  // Register account and request an email verification OTP.
  register(name: string, email: string, password: string) {
    return apiRequest<AuthStartResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    })
  },

  // Verify registration OTP and receive the JWT token.
  verifyRegistration(email: string, code: string) {
    return apiRequest<AuthResponse>('/api/auth/verify-registration', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    })
  },

  // Verify login credentials and request an OTP.
  login(email: string, password: string) {
    return apiRequest<AuthStartResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  },

  // Verify login OTP and receive the JWT token.
  verifyLogin(email: string, code: string) {
    return apiRequest<AuthResponse>('/api/auth/verify-login', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    })
  },

  // Request a new OTP.
  // Login resend requires the password again.
  resendOtp(
    email: string,
    purpose: OtpPurpose,
    password?: string,
  ) {
    return apiRequest<ResendOtpResponse>('/api/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({
        email,
        purpose,
        ...(password ? { password } : {}),
      }),
    })
  },

  // Retrieve the authenticated user's profile.
  getCurrentUser(token: string) {
    return apiRequest<{ user: AuthUser }>('/api/auth/me', {
      method: 'GET',
      token,
    })
  },

  // Update the authenticated user's profile name.
  // The backend returns the updated public user object.
  updateProfile(token: string, name: string) {
    return apiRequest<{ user: AuthUser }>('/api/auth/profile', {
      method: 'PUT',
      token,
      body: JSON.stringify({ name }),
    })
  },

  // Permanently delete the authenticated user's account.
  // The backend verifies the current password and removes associated data.
  deleteAccount(token: string, currentPassword: string) {
    return apiRequest<{ message: string }>('/api/auth/account', {
      method: 'DELETE',
      token,
      body: JSON.stringify({ currentPassword }),
    })
  },

  // Change the authenticated user's password.
  // The backend validates the current password and new password policy.
  changePassword(
    token: string,
    currentPassword: string,
    newPassword: string,
  ) {
    return apiRequest<{ message: string }>('/api/auth/change-password', {
      method: 'POST',
      token,
      body: JSON.stringify({ currentPassword, newPassword }),
    })
  },

  // Request a password reset OTP for an eligible email account.
  forgotPassword(email: string) {
    return apiRequest<ForgotPasswordResponse>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  },

  // Verify the password reset OTP and receive a temporary reset token.
  verifyPasswordReset(email: string, code: string) {
    return apiRequest<PasswordResetVerificationResponse>(
      '/api/auth/verify-password-reset',
      {
        method: 'POST',
        body: JSON.stringify({ email, code }),
      },
    )
  },

  // Set a new password using the temporary reset token.
  resetPassword(resetToken: string, newPassword: string) {
    return apiRequest<PasswordResetResponse>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ resetToken, newPassword }),
    })
  },
}
