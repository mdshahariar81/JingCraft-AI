import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { authApi } from '../../lib/api'
import { useTranslation } from 'react-i18next'

/**
 * Forgot Password Page
 *
 * Step 1: Request a password recovery OTP using the registered email.
 * Step 2: Verify the six-digit OTP sent to that email.
 *
 * The backend returns a short-lived reset token after successful OTP
 * verification. That token is passed through router state, not stored
 * in localStorage or exposed in the URL.
 */
function ForgotPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [countdown, setCountdown] = useState(0)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Keep the resend countdown synchronized with the backend cooldown.
  useEffect(() => {
    if (countdown <= 0) return

    const timer = window.setInterval(() => {
      setCountdown((current) => Math.max(0, current - 1))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [countdown])

  // Request the first password recovery OTP.
  async function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setIsSubmitting(true)

    try {
      const response = await authApi.forgotPassword(email.trim())

      setStep('otp')
      setCountdown(response.retryAfterSeconds)
      setSuccess(t('auth.forgot.codeSentSuccess'))
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('auth.forgot.requestError'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // Verify the OTP and continue to the password reset page.
  async function handleOtpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!/^\d{6}$/.test(code)) {
      setError(t('auth.forgot.invalidOtp'))
      return
    }

    setIsSubmitting(true)

    try {
      const response = await authApi.verifyPasswordReset(
        email.trim(),
        code,
      )

      // Keep the temporary reset token in navigation memory only.
      navigate('/reset-password', {
        state: { resetToken: response.resetToken },
      })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('auth.forgot.verifyError'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // The password recovery endpoint issues a new OTP after its cooldown.
  // The backend currently does not expose password-reset through resend-otp.
  async function handleResendCode() {
    if (countdown > 0 || isResending) return

    setError('')
    setSuccess('')
    setIsResending(true)

    try {
      const response = await authApi.forgotPassword(email.trim())

      setCountdown(response.retryAfterSeconds)
      setCode('')
      setSuccess(t('auth.forgot.codeSentSuccess'))
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('auth.forgot.resendError'),
      )
    } finally {
      setIsResending(false)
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
          {step === 'email' ? (
            <Mail size={23} strokeWidth={1.7} />
          ) : (
            <ShieldCheck size={24} strokeWidth={1.7} />
          )}
        </div>

        <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A17B49]">
          {t('auth.forgot.eyebrow')}
        </span>

        <h1 className="font-serif text-3xl font-medium text-[#193C67] sm:text-4xl">
          {step === 'email' ? t('auth.forgot.title') : t('auth.forgot.verifyTitle')}
        </h1>

        <p className="mt-3 text-sm leading-7 text-[#687586]">
          {step === 'email'
            ? t('auth.forgot.description')
            : t('auth.forgot.verifyDescription', { email: email.trim() })}
        </p>
      </div>

      {/* Error and success feedback */}
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-5 flex gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {step === 'email' ? (
        <form onSubmit={handleEmailSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="recovery-email"
              className="mb-2 block text-sm font-medium text-[#263B50]"
            >
              {t('auth.forgot.email')}
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8793A1]"
              />

              <input
                id="recovery-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t('auth.forgot.emailPlaceholder')}
                className="h-12 w-full rounded-lg border border-[#E2DDD3] bg-white pl-11 pr-4 text-sm text-[#263B50] outline-none transition placeholder:text-[#A0A8B1] focus:border-[#A17B49] focus:ring-2 focus:ring-[#A17B49]/10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !email.trim()}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#193C67] px-5 text-sm font-semibold text-white transition hover:bg-[#244E7D] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {t('auth.forgot.sending')}
              </>
            ) : (
              <>
                {t('auth.forgot.sendCode')}
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleOtpSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="recovery-code"
              className="mb-2 block text-sm font-medium text-[#263B50]"
            >
              {t('auth.forgot.otp')}
            </label>

            <input
              id="recovery-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
              }
              placeholder={t('auth.forgot.otpPlaceholder')}
              className="h-14 w-full rounded-lg border border-[#E2DDD3] bg-white px-4 text-center text-xl font-semibold tracking-[0.45em] text-[#193C67] outline-none transition placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-[#A0A8B1] focus:border-[#A17B49] focus:ring-2 focus:ring-[#A17B49]/10"
            />

            <p className="mt-2 text-xs text-[#89929D]">
              {t('auth.forgot.otpExpiry')}
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || code.length !== 6}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#193C67] px-5 text-sm font-semibold text-white transition hover:bg-[#244E7D] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                {t('auth.forgot.verifying')}
              </>
            ) : (
              <>
                {t('auth.forgot.verifyCode')}
                <ArrowRight size={17} />
              </>
            )}
          </button>

          <div className="flex flex-col items-center gap-3 pt-1 text-sm">
            <button
              type="button"
              onClick={handleResendCode}
              disabled={countdown > 0 || isResending}
              className="inline-flex items-center gap-2 font-medium text-[#193C67] transition hover:text-[#A17B49] disabled:cursor-not-allowed disabled:text-[#A0A8B1]"
            >
              {isResending && (
                <Loader2 size={15} className="animate-spin" />
              )}
              {!isResending && <RefreshCw size={14} />}
              {countdown > 0
                ? t('auth.forgot.resendCountdown', { count: countdown })
                : t('auth.forgot.resend')}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('email')
                setCode('')
                setError('')
                setSuccess('')
              }}
              className="text-xs text-[#7B8794] underline underline-offset-4 transition hover:text-[#193C67]"
            >
              {t('auth.forgot.changeEmail')}
            </button>
          </div>
        </form>
      )}

      {/* Return to login */}
      <div className="mt-8 border-t border-[#E7E1D5] pt-6">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#193C67] transition hover:text-[#A17B49]"
        >
          <ArrowLeft size={16} />
          {t('auth.forgot.back')}
        </Link>
      </div>
    </motion.div>
  )
}

export default ForgotPasswordPage
