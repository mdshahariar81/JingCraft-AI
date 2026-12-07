import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react'
import { authApi } from '../../lib/api'
import { useTranslation } from 'react-i18next'

/**
 * Reset Password Page
 *
 * Receives a short-lived reset token through React Router navigation state.
 * The token is intentionally not stored in localStorage or exposed in the URL.
 *
 * Backend integration:
 * POST /api/auth/reset-password
 * Request: { resetToken, newPassword }
 *
 * The backend validates the token, expiry, single-use status, and password
 * policy. Frontend validation is only for user experience.
 */
function ResetPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()

  const resetTokenValue = (
    location.state as { resetToken?: string } | null
  )?.resetToken

  const resetToken =
    typeof resetTokenValue === 'string' && resetTokenValue.length > 0
      ? resetTokenValue
      : null

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Match the backend password policy.
  const passwordChecks = [
    { label: t('auth.register.passwordRules.length'), valid: password.length >= 8 },
    { label: t('auth.register.passwordRules.uppercase'), valid: /[A-Z]/.test(password) },
    { label: t('auth.register.passwordRules.lowercase'), valid: /[a-z]/.test(password) },
    { label: t('auth.register.passwordRules.number'), valid: /[0-9]/.test(password) },
    {
      label: t('auth.register.passwordRules.special'),
      valid: /[^A-Za-z0-9\\s]/.test(password),
    },
  ]

  const isPasswordValid =
    password.length >= 8 &&
    password.length <= 128 &&
    passwordChecks.every((check) => check.valid)

  // A page refresh clears navigation state, so the user must request
  // a fresh recovery code rather than reusing an expired or missing token.
  if (!resetToken) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full"
      >
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#193C67]/8 text-[#193C67]">
          <ShieldCheck size={24} />
        </div>

        <h1 className="font-serif text-3xl font-medium text-[#193C67]">
          {t('auth.reset.expiredTitle')}
        </h1>

        <p className="mt-3 text-sm leading-7 text-[#687586]">
          {t('auth.reset.expiredDescription')}
        </p>

        <Link
          to="/forgot-password"
          className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#193C67] text-sm font-semibold text-white transition hover:bg-[#244E7D]"
        >
          {t('auth.reset.requestNewCode')}
          <ArrowRight size={17} />
        </Link>
      </motion.div>
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    // Ensure the temporary recovery token is available before calling the API.
    if (!resetToken) {
      setError(t('auth.reset.invalidSession'))
      return
    }

    if (!isPasswordValid) {
      setError(t('auth.reset.requirementsError'))
      return
    }

    if (password !== confirmPassword) {
      setError(t('auth.reset.passwordMismatch'))
      return
    }

    setIsSubmitting(true)

    try {
      await authApi.resetPassword(resetToken, password)

      // Do not keep the reset token after a successful password change.
      navigate('/login', {
        replace: true,
        state: {
          passwordResetSuccess:
            t('auth.reset.success'),
        },
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('auth.reset.requestError'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="w-full"
    >
      {/* Page heading */}
      <div className="mb-8">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#193C67]/8 text-[#193C67]">
          <LockKeyhole size={23} strokeWidth={1.7} />
        </div>

        <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A17B49]">
          {t('auth.reset.eyebrow')}
        </span>

        <h1 className="font-serif text-3xl font-medium text-[#193C67] sm:text-4xl">
          {t('auth.reset.title')}
        </h1>

        <p className="mt-3 text-sm leading-7 text-[#687586]">
          {t('auth.reset.description')}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* New password */}
        <div>
          <label
            htmlFor="new-password"
            className="mb-2 block text-sm font-medium text-[#263B50]"
          >
            {t('auth.reset.newPassword')}
          </label>

          <div className="relative">
            <LockKeyhole
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8793A1]"
            />

            <input
              id="new-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              maxLength={128}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t('auth.reset.passwordPlaceholder')}
              className="h-12 w-full rounded-lg border border-[#E2DDD3] bg-white pl-11 pr-12 text-sm text-[#263B50] outline-none transition placeholder:text-[#A0A8B1] focus:border-[#A17B49] focus:ring-2 focus:ring-[#A17B49]/10"
            />

            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? t('auth.register.hidePassword') : t('auth.register.showPassword')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8793A1] transition hover:text-[#193C67]"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Password requirements */}
        <div className="rounded-lg border border-[#E7E1D5] bg-white/70 p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#526276]">
            {t('auth.reset.requirementsTitle')}
          </p>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {passwordChecks.map((check) => (
              <div
                key={check.label}
                className={`flex items-center gap-2 text-xs ${
                  check.valid ? 'text-[#397B59]' : 'text-[#89929D]'
                }`}
              >
                <CheckCircle2
                  size={14}
                  className={check.valid ? 'text-[#397B59]' : 'text-[#C2C8CE]'}
                />
                {check.label}
              </div>
            ))}
          </div>
        </div>

        {/* Confirm password */}
        <div>
          <label
            htmlFor="confirm-password"
            className="mb-2 block text-sm font-medium text-[#263B50]"
          >
            {t('auth.reset.confirmPassword')}
          </label>

          <div className="relative">
            <LockKeyhole
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8793A1]"
            />

            <input
              id="confirm-password"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              required
              maxLength={128}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder={t('auth.reset.confirmPlaceholder')}
              className="h-12 w-full rounded-lg border border-[#E2DDD3] bg-white pl-11 pr-12 text-sm text-[#263B50] outline-none transition placeholder:text-[#A0A8B1] focus:border-[#A17B49] focus:ring-2 focus:ring-[#A17B49]/10"
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword((current) => !current)
              }
              aria-label={
                showConfirmPassword ? t('auth.register.hideConfirmPassword') : t('auth.register.showConfirmPassword')
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8793A1] transition hover:text-[#193C67]"
            >
              {showConfirmPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          {confirmPassword.length > 0 && (
            <p
              className={`mt-2 text-xs ${
                password === confirmPassword
                  ? 'text-[#397B59]'
                  : 'text-red-600'
              }`}
            >
              {password === confirmPassword
                ? t('auth.reset.passwordsMatch')
                : t('auth.reset.passwordsDoNotMatch')}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={
            isSubmitting ||
            !isPasswordValid ||
            password !== confirmPassword
          }
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#193C67] px-5 text-sm font-semibold text-white transition hover:bg-[#244E7D] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              {t('auth.reset.submitting')}
            </>
          ) : (
            <>
              {t('auth.reset.submit')}
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 border-t border-[#E7E1D5] pt-6">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#193C67] transition hover:text-[#A17B49]"
        >
          <ArrowLeft size={16} />
          {t('auth.reset.backToLogin')}
        </Link>
      </div>
    </motion.div>
  )
}

export default ResetPasswordPage
