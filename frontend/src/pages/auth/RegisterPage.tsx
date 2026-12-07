
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react'

import { useTranslation } from 'react-i18next'
import { useAuth } from '../../contexts/AuthContext'

/**
 * Registration page content.
 *
 * The shared AuthLayout controls the Navbar, Footer,
 * heritage image, and responsive page layout.
 *
 * This component handles registration and email OTP verification.
 */
function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { register, verifyRegistration, resendOtp } = useAuth()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [otp, setOtp] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [isOtpStep, setIsOtpStep] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResending, setIsResending] = useState(false)

  const [countdown, setCountdown] = useState(0)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Evaluate password rules live so the user can see progress while typing.
  const passwordRequirements = [
    { label: t('auth.register.passwordRules.length'), met: password.length >= 8 },
    { label: t('auth.register.passwordRules.uppercase'), met: /[A-Z]/.test(password) },
    { label: t('auth.register.passwordRules.lowercase'), met: /[a-z]/.test(password) },
    { label: t('auth.register.passwordRules.number'), met: /[0-9]/.test(password) },
    {
      label: t('auth.register.passwordRules.special'),
      met: /[!@#$%^&*]/.test(password),
    },
  ]
  const isPasswordStrong = passwordRequirements.every((rule) => rule.met)
  const passwordsMatch =
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password === confirmPassword

  /**
   * Validate user input before calling the backend.
   * Backend performs its own final validation.
   */
  const validateForm = () => {
    if (!name.trim()) {
      return t('auth.register.validation.nameRequired')
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return t('auth.register.validation.emailInvalid')
    }

    if (!isPasswordStrong) {
      return t('auth.register.validation.passwordRequirements')
    }

    if (!passwordsMatch) {
      return t('auth.register.validation.passwordMismatch')
    }

    return ''
  }

  // Handle the 60-second OTP resend cooldown.
  useEffect(() => {
    if (countdown <= 0) return

    const timer = window.setInterval(() => {
      setCountdown((current) => Math.max(0, current - 1))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [countdown])

  /**
   * Step 1: Submit registration details.
   *
   * The backend creates an unverified account and sends an OTP.
   * No JWT token is issued at this stage.
   */
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccessMessage('')

    const validationError = validateForm()

    if (validationError) {
      setError(validationError)
      return
    }

    setIsSubmitting(true)

    try {
      await register(name.trim(), email.trim(), password)

      // Show OTP verification only after the backend accepts registration.
      setIsOtpStep(true)
      setOtp('')
      setCountdown(60)
      setSuccessMessage(t('auth.register.otpSent'))
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('auth.register.createError'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  /**
   * Step 2: Verify the registration OTP.
   *
   * AuthContext stores the JWT only after successful verification.
   */
  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccessMessage('')
    setIsSubmitting(true)

    try {
      await verifyRegistration(email.trim(), otp)

      // Preserve the existing post-registration destination.
      navigate('/design-studio', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('auth.register.invalidOtp'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  /**
   * Request another registration OTP.
   *
   * The current backend registration resend contract requires
   * the email and purpose, but does not require the password.
   */
  const handleResendOtp = async () => {
    setError('')
    setSuccessMessage('')
    setIsResending(true)

    try {
      const response = await resendOtp(email.trim(), 'registration')

      setCountdown(response.retryAfterSeconds)
      setOtp('')
      setSuccessMessage(t('auth.register.otpResent'))
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t('auth.register.resendError'),
      )
    } finally {
      setIsResending(false)
    }
  }

  // Return to registration details if the user needs to review them.
  const handleBackToRegistration = () => {
    setIsOtpStep(false)
    setOtp('')
    setError('')
    setSuccessMessage('')
    setCountdown(0)
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="w-full"
    >
      {/* Form heading */}
      <div className="mb-7 text-center">
        <div className="mb-4 flex items-center justify-center gap-2 text-[#A17B49]">
          <span className="h-px w-7 bg-[#B38A52]/50" />
          <Sparkles size={14} />
          <span className="text-[10px] font-semibold uppercase tracking-[0.23em]">
            {t('auth.register.eyebrow')}
          </span>
          <span className="h-px w-7 bg-[#B38A52]/50" />
        </div>

        <AnimatePresence mode="wait">
          {!isOtpStep ? (
            <motion.div
              key="register-heading"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
            >
              <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#193C67] sm:text-[34px]">
                {t('auth.register.title')}
              </h1>

              <p className="mx-auto mt-2 max-w-[340px] text-sm leading-6 text-[#77746C]">
                {t('auth.register.description')}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="otp-heading"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
            >
              <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#193C67] sm:text-[34px]">
                {t('auth.register.verifyTitle')}
              </h1>

              <p className="mx-auto mt-2 max-w-[340px] text-sm leading-6 text-[#77746C]">
                {t('auth.register.verifyDescription')}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        {!isOtpStep ? (
          <motion.form
            key="registration-form"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {/* Full name */}
            <div>
              <label
                htmlFor="register-name"
                className="mb-2 block text-sm font-semibold text-[#303D4D]"
              >
                {t('auth.register.name')}
              </label>

              <div className="relative">
                <UserRound
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9B8A70]"
                />

                <input
                  id="register-name"
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder={t('auth.register.namePlaceholder')}
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    setError('')
                  }}
                  required
                  disabled={isSubmitting}
                  className="h-[49px] w-full rounded-xl border border-[#DCD6C9] bg-white/90 pl-12 pr-4 text-sm text-[#26384B] outline-none transition-all placeholder:text-[#A5A094] focus:border-[#A17B49] focus:ring-4 focus:ring-[#A17B49]/10 disabled:opacity-60"
                />
              </div>
            </div>

            {/* Email address */}
            <div>
              <label
                htmlFor="register-email"
                className="mb-2 block text-sm font-semibold text-[#303D4D]"
              >
                {t('auth.register.email')}
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9B8A70]"
                />

                <input
                  id="register-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder={t('auth.register.emailPlaceholder')}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    setError('')
                  }}
                  required
                  disabled={isSubmitting}
                  className="h-[49px] w-full rounded-xl border border-[#DCD6C9] bg-white/90 pl-12 pr-4 text-sm text-[#26384B] outline-none transition-all placeholder:text-[#A5A094] focus:border-[#A17B49] focus:ring-4 focus:ring-[#A17B49]/10 disabled:opacity-60"
                />
              </div>
            </div>

            {/* {t('auth.register.password')} */}
            <div>
              <label
                htmlFor="register-password"
                className="mb-2 block text-sm font-semibold text-[#303D4D]"
              >
                {t('auth.register.password')}
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9B8A70]"
                />

                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="new-password"
                  placeholder={t('auth.register.passwordPlaceholder')}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setError('')
                  }}
                  required
                  minLength={8}
                  disabled={isSubmitting}
                  className="h-[49px] w-full rounded-xl border border-[#DCD6C9] bg-white/90 pl-12 pr-12 text-sm text-[#26384B] outline-none transition-all placeholder:text-[#A5A094] focus:border-[#A17B49] focus:ring-4 focus:ring-[#A17B49]/10 disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  disabled={isSubmitting}
                  aria-label={showPassword ? t('auth.register.hidePassword') : t('auth.register.showPassword')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8D887D] transition-colors hover:text-[#193C67]"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {/* Live password checklist: each rule turns green when satisfied. */}
              <div className="mt-3 space-y-2" aria-live="polite">
                {passwordRequirements.map((rule) => (
                  <motion.div
                    key={rule.label}
                    layout
                    className="flex items-center gap-2 text-xs"
                    animate={{ opacity: 1 }}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {rule.met ? (
                        <motion.span
                          key="met"
                          initial={{ scale: 0.5, opacity: 0, rotate: -25 }}
                          animate={{ scale: 1, opacity: 1, rotate: 0 }}
                          exit={{ scale: 0.5, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                          className="flex shrink-0 text-emerald-600"
                        >
                          <CheckCircle2 size={15} />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="unmet"
                          initial={{ scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.7, opacity: 0 }}
                          className="ml-0.5 size-3.5 shrink-0 rounded-full border border-[#BDB6A9]"
                        />
                      )}
                    </AnimatePresence>
                    <span className={rule.met ? 'text-emerald-700' : 'text-[#8A857A]'}>
                      {rule.label}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Confirm password */}
            <div>
              <label
                htmlFor="register-confirm-password"
                className="mb-2 block text-sm font-semibold text-[#303D4D]"
              >
                {t('auth.register.confirmPassword')}
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9B8A70]"
                />

                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  autoComplete="new-password"
                  placeholder={t('auth.register.confirmPasswordPlaceholder')}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value)
                    setError('')
                  }}
                  required
                  disabled={isSubmitting}
                  className="h-[49px] w-full rounded-xl border border-[#DCD6C9] bg-white/90 pl-12 pr-12 text-sm text-[#26384B] outline-none transition-all placeholder:text-[#A5A094] focus:border-[#A17B49] focus:ring-4 focus:ring-[#A17B49]/10 disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((visible) => !visible)
                  }
                  disabled={isSubmitting}
                  aria-label={
                    showConfirmPassword
                      ? t('auth.register.hideConfirmPassword')
                      : t('auth.register.showConfirmPassword')
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8D887D] transition-colors hover:text-[#193C67]"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>

              {/* {t('auth.register.password')} confirmation feedback appears directly below this field. */}
              <AnimatePresence mode="wait">
                {confirmPassword.length > 0 && (
                  <motion.div
                    key={passwordsMatch ? 'passwords-match' : 'passwords-differ'}
                    initial={{ opacity: 0, y: -4, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -4, height: 0 }}
                    className={
                      `mt-2 flex items-center gap-2 overflow-hidden text-xs ${
                        passwordsMatch ? 'text-emerald-700' : 'text-[#A45B52]'
                      }`
                    }
                    aria-live="polite"
                  >
                    {passwordsMatch ? (
                      <CheckCircle2 size={15} className="shrink-0" />
                    ) : (
                      <span className="ml-0.5 size-3.5 shrink-0 rounded-full border border-[#C58B82]" />
                    )}
                    <span>{t('auth.register.passwordRules.match')}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Backend and validation errors */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  role="alert"
                  className="overflow-hidden"
                >
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
                    {error}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit registration */}
            <button
              type="submit"
              disabled={
                isSubmitting ||
                !name.trim() ||
                !email.trim() ||
                !isPasswordStrong ||
                !passwordsMatch
              }
              className="group flex h-[52px] w-full items-center justify-center gap-3 rounded-xl bg-[#193C67] px-5 text-sm font-semibold tracking-wide text-white shadow-lg shadow-[#193C67]/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#244D7D] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {isSubmitting ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  {t('auth.register.creating')}
                </>
              ) : (
                <>
                  {t('auth.register.continue')}
                  <ArrowRight
                    size={18}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </motion.form>
        ) : (
          <motion.form
            key="registration-otp-form"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onSubmit={handleVerifyOtp}
            className="space-y-5"
          >
            {/* Email information */}
            <div className="rounded-xl border border-[#DCD6C9] bg-white/90 p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#193C67]/10 text-[#193C67]">
                  <Mail size={18} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-[#858074]">
                    {t('auth.register.codeSent')}
                  </p>

                  <p className="truncate text-sm font-semibold text-[#193C67]">
                    {email}
                  </p>
                </div>
              </div>
            </div>

            {/* OTP input */}
            <div>
              <label
                htmlFor="register-otp"
                className="mb-2 block text-sm font-semibold text-[#303D4D]"
              >
                {t('auth.register.otpLabel')}
              </label>

              <input
                id="register-otp"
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
                className="h-[60px] w-full rounded-xl border border-[#DCD6C9] bg-white/90 px-4 text-center font-mono text-2xl font-semibold tracking-[0.5em] text-[#193C67] outline-none transition-all placeholder:text-[#C7C0B4] focus:border-[#A17B49] focus:ring-4 focus:ring-[#A17B49]/10 disabled:opacity-60"
              />

              <p className="mt-2 text-[11px] text-[#8A857A]">
                {t('auth.register.otpExpiry')}
              </p>
            </div>

            {/* Success message */}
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

            {/* Error message */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  role="alert"
                  className="overflow-hidden"
                >
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
                    {error}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Verify OTP */}
            <button
              type="submit"
              disabled={isSubmitting || otp.length !== 6}
              className="group flex h-[52px] w-full items-center justify-center gap-3 rounded-xl bg-[#193C67] px-5 text-sm font-semibold tracking-wide text-white shadow-lg shadow-[#193C67]/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#244D7D] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {isSubmitting ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  {t('auth.register.verifying')}
                </>
              ) : (
                <>
                  {t('auth.register.verifyCreate')}
                  <ArrowRight
                    size={18}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </>
              )}
            </button>

            {/* Resend OTP */}
            <div className="text-center">
              <p className="text-sm text-[#77746C]">
                {t('auth.register.didNotReceive')}
              </p>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={countdown > 0 || isResending || isSubmitting}
                className="mt-2 text-sm font-semibold text-[#193C67] underline-offset-4 transition-colors hover:text-[#A17B49] hover:underline disabled:cursor-not-allowed disabled:text-[#A6A196] disabled:no-underline"
              >
                {isResending
                  ? t('auth.register.sending')
                  : countdown > 0
                    ? t('auth.register.resendCountdown', { count: countdown })
                    : t('auth.register.resend')}
              </button>
            </div>

            {/* Back to registration */}
            <button
              type="button"
              onClick={handleBackToRegistration}
              disabled={isSubmitting || isResending}
              className="flex w-full items-center justify-center gap-2 pt-2 text-sm text-[#77746C] transition-colors hover:text-[#193C67] disabled:opacity-50"
            >
              <ArrowLeft size={15} />
              {t('auth.register.back')}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Login link */}
      {!isOtpStep && (
        <div className="mt-6 text-center">
          <p className="text-sm text-[#77746C]">
            {t('auth.register.alreadyAccount')}{' '}
            <Link
              to="/login"
              className="font-semibold text-[#193C67] underline-offset-4 transition-colors hover:text-[#A17B49] hover:underline"
            >
              {t('auth.register.signIn')}
            </Link>
          </p>
        </div>
      )}

      {/* Security information */}
      <div className="mt-7 flex items-center justify-center gap-2 border-t border-[#DED8CB] pt-5 text-center">
        <ShieldCheck size={16} className="shrink-0 text-[#A17B49]" />

        <span className="text-[11px] leading-5 text-[#858074]">
          {t('auth.register.security')}
        </span>
      </div>
    </motion.section>
  )
}

export default RegisterPage
