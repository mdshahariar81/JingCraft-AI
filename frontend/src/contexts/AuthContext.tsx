
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import {
  authApi,
  type AuthUser,
  type AuthStartResponse,
  type OtpPurpose,
  type ResendOtpResponse,
} from '../lib/api'

// Keep the authentication token under one consistent storage key.
const AUTH_TOKEN_KEY = 'jingcraft-auth-token'

// Context state and available authentication actions.
interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean

  // Initial authentication requests. These do not issue JWT tokens.
  login: (email: string, password: string) => Promise<AuthStartResponse>
  register: (
    name: string,
    email: string,
    password: string,
  ) => Promise<AuthStartResponse>

  // OTP verification methods. JWT is stored only after success.
  verifyLogin: (email: string, code: string) => Promise<void>
  verifyRegistration: (email: string, code: string) => Promise<void>

  // Request another OTP. Login resend requires the password.
  resendOtp: (
    email: string,
    purpose: OtpPurpose,
    password?: string,
  ) => Promise<ResendOtpResponse>

  // Change the password using the current authenticated session.
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<{ message: string }>

  updateProfile: (name: string) => Promise<{ user: AuthUser }>

  // Upload a profile photo and synchronize the authenticated user state.
  uploadAvatar: (file: File) => Promise<{ message: string; user: { id: number; avatarUrl: string } }>
  removeAvatar: () => Promise<{ message: string; user: { avatarUrl: null } }>

  // Permanently delete the current user's account after password verification.
  deleteAccount: (currentPassword: string) => Promise<{ message: string }>

  logout: () => void
}

// Create the context with no default authenticated user.
const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  /**
   * Establish an authenticated session after successful OTP verification.
   *
   * The backend returns a JWT and user profile only after OTP validation.
   * Never call this function directly from the initial login/register step.
   */
  const completeAuthentication = useCallback(
    (response: { token: string; user: AuthUser }) => {
      window.localStorage.setItem(AUTH_TOKEN_KEY, response.token)

      setToken(response.token)
      setUser(response.user)
    },
    [],
  )

  /**
   * Remove the local authentication session.
   * This does not delete the user's account or saved designs.
   */
  const logout = useCallback(() => {
    window.localStorage.removeItem(AUTH_TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  /**
   * Restore and validate an existing session on application startup.
   *
   * The saved token is verified against the backend through
   * GET /api/auth/me. An invalid or expired session is cleared.
   */
  useEffect(() => {
    let isActive = true

    async function restoreSession() {
      const savedToken = window.localStorage.getItem(AUTH_TOKEN_KEY)

      if (!savedToken) {
        if (isActive) setIsLoading(false)
        return
      }

      try {
        const response = await authApi.getCurrentUser(savedToken)

        if (!isActive) return

        setToken(savedToken)
        setUser(response.user)
      } catch {
        // The backend rejected the token, so clear the stale session.
        window.localStorage.removeItem(AUTH_TOKEN_KEY)

        if (isActive) {
          setToken(null)
          setUser(null)
        }
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    restoreSession()

    return () => {
      isActive = false
    }
  }, [])

  /**
   * Start the login process.
   *
   * The backend checks the password and sends an OTP.
   * No JWT token is stored at this stage.
   */
  const login = useCallback(
    async (email: string, password: string) => {
      return authApi.login(email, password)
    },
    [],
  )

  /**
   * Start the registration process.
   *
   * The backend creates an unverified account and sends an OTP.
   * No authenticated session is established at this stage.
   */
  const register = useCallback(
    async (name: string, email: string, password: string) => {
      return authApi.register(name, email, password)
    },
    [],
  )

  /**
   * Verify the login OTP and establish an authenticated session.
   */
  const verifyLogin = useCallback(
    async (email: string, code: string) => {
      const response = await authApi.verifyLogin(email, code)
      completeAuthentication(response)
    },
    [completeAuthentication],
  )

  /**
   * Verify the registration OTP and establish an authenticated session.
   */
  const verifyRegistration = useCallback(
    async (email: string, code: string) => {
      const response = await authApi.verifyRegistration(email, code)
      completeAuthentication(response)
    },
    [completeAuthentication],
  )

  /**
   * Request a replacement OTP.
   *
   * Login resend requires the password again according to
   * the current backend authentication contract.
   */
  const resendOtp = useCallback(
    async (
      email: string,
      purpose: OtpPurpose,
      password?: string,
    ) => {
      return authApi.resendOtp(email, purpose, password)
    },
    [],
  )

  /**
   * Change the authenticated user's password.
   *
   * The backend validates the current password and new password policy.
   * The returned message is passed to the Settings page for feedback.
   */
  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!token) {
        throw new Error('Your session has expired. Please log in again.')
      }

      return authApi.changePassword(token, currentPassword, newPassword)
    },
    [token],
  )

  /**
   * Update the authenticated user's profile.
   * Synchronize global user state with the backend response.
   */
  const updateProfile = useCallback(
    async (name: string) => {
      if (!token) {
        throw new Error('Your session has expired. Please log in again.')
      }

      const response = await authApi.updateProfile(token, name)
      setUser(response.user)
      return response
    },
    [token],
  )

  /**
   * Upload the current user's profile photo.
   * The backend validates the image and stores its filename.
   */
  const uploadAvatar = useCallback(
    async (file: File) => {
      if (!token) {
        throw new Error('Your session has expired. Please log in again.')
      }

      const response = await authApi.uploadAvatar(token, file)

      // Keep the global profile state synchronized after a successful upload.
      setUser((currentUser) =>
        currentUser
          ? { ...currentUser, avatarUrl: response.user.avatarUrl }
          : currentUser,
      )

      return response
    },
    [token],
  )

  /**
   * Remove the current user's profile photo.
   * The backend clears the database reference and deletes the stored image.
   */
  const removeAvatar = useCallback(
    async () => {
      if (!token) {
        throw new Error('Your session has expired. Please log in again.')
      }

      const response = await authApi.removeAvatar(token)

      // Synchronize the profile photo removal across the application.
      setUser((currentUser) =>
        currentUser
          ? { ...currentUser, avatarUrl: null }
          : currentUser,
      )

      return response
    },
    [token],
  )

  /**
   * Permanently delete the authenticated user's account.
   * The backend verifies the password and deletes all associated records.
   */
  const deleteAccount = useCallback(
    async (currentPassword: string) => {
      if (!token) {
        throw new Error('Your session has expired. Please log in again.')
      }

      return authApi.deleteAccount(token, currentPassword)
    },
    [token],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user && token),
      isLoading,
      login,
      register,
      verifyLogin,
      verifyRegistration,
      resendOtp,
      changePassword,
      updateProfile,
      uploadAvatar,
      removeAvatar,
      deleteAccount,
      logout,
    }),
    [
      user,
      token,
      isLoading,
      login,
      register,
      verifyLogin,
      verifyRegistration,
      resendOtp,
      changePassword,
      updateProfile,
      uploadAvatar,
      removeAvatar,
      deleteAccount,
      logout,
    ],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Access authentication state and actions from any child component.
 * Must be used inside AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }

  return context
}
