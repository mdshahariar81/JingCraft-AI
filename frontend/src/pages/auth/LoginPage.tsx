
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'

interface LoginLocationState {
  from?: {
    pathname?: string
  }
  passwordResetSuccess?: string
}

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = location.state as LoginLocationState | null

  const { login, verifyLogin, resendOtp } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [isOtpStep, setIsOtpStep] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)

  const [countdown, setCountdown] = useState(0)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState(
    locationState?.passwordResetSuccess ?? '',
  )

  // Preserve the destination that originally required authentication.
  const requestedPath = locationState?.from?.pathname

  const redirectPath =
    requestedPath?.startsWith('/') &&
    !requestedPath.startsWith('//') &&
    requestedPath !== '/login' &&
    requestedPath !== '/register'
      ? requestedPath
      : '/dashboard'

  // Handle the OTP resend countdown.
  useEffect(() => {
    if (countdown <= 0) return

    const timer = window.setInterval(() => {
      setCountdown((current) => Math.max(0, current - 1))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [countdown])

  // Step 1: Submit email and password to request a login OTP.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccessMessage('')
    setIsSubmitting(true)

    try {
      await login(email.trim(), password)

      // Move to OTP verification only after the backend accepts credentials.
      setIsOtpStep(true)
      setCountdown(60)
      setOtp('')
      setSuccessMessage('A verification code has been sent to your email.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // Step 2: Verify OTP and establish the authenticated session.
  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccessMessage('')
    setIsSubmitting(true)

    try {
      await verifyLogin(email.trim(), otp)
      navigate(redirectPath, { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Invalid verification code. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // Request a new login OTP.
  // The backend requires the password again for login OTP resending.
  const handleResendOtp = async () => {
    setError('')
    setSuccessMessage('')
    setIsResending(true)

    try {
      const response = await resendOtp(
        email.trim(),
        'login',
        password,
      )

      setCountdown(response.retryAfterSeconds)
      setOtp('')
      setSuccessMessage('A new verification code has been sent.')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to resend the verification code.',
      )
    } finally {
      setIsResending(false)
    }
  }

  // Return to the credentials step without losing the entered email.
  const handleBackToLogin = () => {
    setIsOtpStep(false)
    setOtp('')
    setError('')
    setSuccessMessage('')
    setCountdown(0)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="w-full"
    >
      {/* Heading */}
      <div className="mb-9">
        <div className="mb-5 inline-flex items-center gap-2 text-[#A17B49]">
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em]">
            Your Creative Space
          </span>
        </div>

        <AnimatePresence mode="wait">
          {!isOtpStep ? (
            <motion.div
              key="login-heading"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
            >
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#193C67] sm:text-[38px]">
                Welcome Back
              </h2>

              <p className="mt-3 max-w-[360px] text-sm leading-7 text-[#77746C]">
                Sign in to continue your journey through the art
                and heritage of Chinese ceramics.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="otp-heading"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
            >
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#193C67] sm:text-[38px]">
                Verify Your Email
              </h2>

              <p className="mt-3 max-w-[360px] text-sm leading-7 text-[#77746C]">
                Enter the six-digit verification code sent to your email.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Password recovery success feedback */}
      {!isOtpStep && successMessage && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {!isOtpStep ? (
          <motion.form
            key="login-form"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {/* Email Field */}
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-xs font-semibold tracking-wide text-[#344252]"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A18C6B]"
                />

                <input
                  id="login-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setError('')
                  }}
                  required
                  disabled={isSubmitting}
                  className="h-[54px] w-full rounded-lg border border-[#DCD5C8] bg-white px-4 pl-11 text-sm text-[#26384B] outline-none transition-all placeholder:text-[#A6A196] hover:border-[#B9A27B] focus:border-[#A17B49] focus:ring-4 focus:ring-[#A17B49]/10 disabled:opacity-60"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="login-password"
                className="mb-2 block text-xs font-semibold tracking-wide text-[#344252]"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#A18C6B]"
                />

                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setError('')
                  }}
                  required
                  disabled={isSubmitting}
                  className="h-[54px] w-full rounded-lg border border-[#DCD5C8] bg-white px-4 pl-11 pr-12 text-sm text-[#26384B] outline-none transition-all placeholder:text-[#A6A196] hover:border-[#B9A27B] focus:border-[#A17B49] focus:ring-4 focus:ring-[#A17B49]/10 disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  disabled={isSubmitting}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#928B7E] transition-colors hover:text-[#193C67]"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Password recovery navigation */}
            <div className="-mt-2 flex justify-end">
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-[#193C67] underline-offset-4 transition-colors hover:text-[#A17B49] hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  role="alert"
                  className="overflow-hidden"
                >
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isSubmitting || !email.trim() || !password}
              className="group flex h-[54px] w-full items-center justify-center gap-3 rounded-lg bg-[#193C67] px-5 text-sm font-semibold tracking-wide text-white shadow-md shadow-[#193C67]/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#244D7D] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {isSubmitting ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Signing In...
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </motion.form>
        ) : (
          <motion.form
            key="otp-form"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onSubmit={handleVerifyOtp}
            className="space-y-5"
          >
            {/* Email Information */}
            <div className="rounded-lg border border-[#DCD5C8] bg-[#F8F6F1] p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#193C67]/10 text-[#193C67]">
                  <Mail size={18} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-[#858074]">
                    Verification code sent to
                  </p>
                  <p className="truncate text-sm font-semibold text-[#193C67]">
                    {email}
                  </p>
                </div>
              </div>
            </div>

            {/* OTP Input */}
            <div>
              <label
                htmlFor="login-otp"
                className="mb-2 block text-xs font-semibold tracking-wide text-[#344252]"
              >
                Six-Digit Verification Code
              </label>

              <input
                id="login-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                placeholder="000000"
                value={otp}
                onChange={(event) => {
                  setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
                  setError('')
                }}
                required
                disabled={isSubmitting}
                className="h-[62px] w-full rounded-lg border border-[#DCD5C8] bg-white px-4 text-center font-mono text-2xl font-semibold tracking-[0.5em] text-[#193C67] outline-none transition-all placeholder:text-[#C7C0B4] focus:border-[#A17B49] focus:ring-4 focus:ring-[#A17B49]/10 disabled:opacity-60"
              />

              <p className="mt-2 text-xs text-[#858074]">
                The code expires after 5 minutes.
              </p>
            </div>

            {/* Success Message */}
            <AnimatePresence>
              {successMessage && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    <CheckCircle2 size={16} className="shrink-0" />
                    {successMessage}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  role="alert"
                  className="overflow-hidden"
                >
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Verify OTP Button */}
            <button
              type="submit"
              disabled={isSubmitting || otp.length !== 6}
              className="group flex h-[54px] w-full items-center justify-center gap-3 rounded-lg bg-[#193C67] px-5 text-sm font-semibold tracking-wide text-white shadow-md shadow-[#193C67]/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#244D7D] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {isSubmitting ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify & Continue
                  <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>

            {/* Resend OTP */}
            <div className="text-center">
              <p className="text-sm text-[#77746C]">
                Didn't receive the code?
              </p>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={countdown > 0 || isResending || isSubmitting}
                className="mt-2 text-sm font-semibold text-[#193C67] underline-offset-4 transition-colors hover:text-[#A17B49] hover:underline disabled:cursor-not-allowed disabled:text-[#A6A196] disabled:no-underline"
              >
                {isResending
                  ? 'Sending...'
                  : countdown > 0
                    ? `Resend code in ${countdown}s`
                    : 'Resend verification code'}
              </button>
            </div>

            {/* Back to Login */}
            <button
              type="button"
              onClick={handleBackToLogin}
              disabled={isSubmitting || isResending}
              className="flex w-full items-center justify-center gap-2 pt-2 text-sm text-[#77746C] transition-colors hover:text-[#193C67] disabled:opacity-50"
            >
              <ArrowLeft size={15} />
              Back to Sign In
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Create Account Link */}
      {!isOtpStep && (
        <div className="mt-7 text-center">
          <p className="text-sm text-[#77746C]">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#193C67] underline-offset-4 hover:text-[#A17B49] hover:underline"
            >
              Create Account
            </Link>
          </p>
        </div>
      )}

      {/* Security Footer */}
      <div className="mt-9 flex items-center justify-center gap-2 border-t border-[#DED8CB] pt-6">
        <ShieldCheck size={16} className="shrink-0 text-[#A17B49]" />
        <span className="text-[11px] text-[#858074]">
          Your account is protected by secure authentication.
        </span>
      </div>
    </motion.div>
  )
}

export default LoginPage
