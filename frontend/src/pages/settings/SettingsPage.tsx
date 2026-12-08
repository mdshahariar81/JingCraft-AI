import { useEffect, useState, type FormEvent, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  AlertTriangle,
  Check,
  Eye,
  EyeOff,
  Globe2,
  ImagePlus,
  LockKeyhole,
  Trash2,
  UserRound,
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

function SettingsPage() {
  const { user, changePassword, logout, updateProfile, deleteAccount, uploadAvatar, removeAvatar } = useAuth()
  const { i18n } = useTranslation()
  const navigate = useNavigate()

  const [profileName, setProfileName] = useState(user?.name ?? '')
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')

  // Track profile photo upload status and its temporary preview.
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const [isRemovingAvatar, setIsRemovingAvatar] = useState(false)
  const [avatarError, setAvatarError] = useState('')
  const [avatarSuccess, setAvatarSuccess] = useState('')
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

  // Keep the displayed profile name synchronized with the authenticated user.
  useEffect(() => {
    setProfileName(user?.name ?? '')
  }, [user?.name])


  // Validate and upload the selected profile photo.
  const handleAvatarUpload = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return

    setAvatarError('')
    setAvatarSuccess('')

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      setAvatarError('Please select a JPG, PNG or WebP image.')
      return
    }

    if (file.size < 1024) {
      setAvatarError('Image size must be at least 1 KB.')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Image size must not exceed 2 MB.')
      return
    }

    const previewUrl = URL.createObjectURL(file)

    try {
      setIsUploadingAvatar(true)
      setAvatarPreview(previewUrl)

      await uploadAvatar(file)

      setAvatarSuccess('Profile photo updated successfully.')
    } catch (error) {
      setAvatarError(
        error instanceof Error
          ? error.message
          : 'Unable to upload your profile photo. Please try again.',
      )
    } finally {
      // Release the temporary preview URL after the upload finishes.
      URL.revokeObjectURL(previewUrl)
      setAvatarPreview(null)
      setIsUploadingAvatar(false)
    }
  }

  // Remove the profile photo only after explicit user confirmation.
  const handleRemoveAvatar = async () => {
    if (!user?.avatarUrl || isRemovingAvatar) return

    const confirmed = window.confirm(
      'Are you sure you want to permanently remove your profile photo?',
    )

    if (!confirmed) return

    setAvatarError('')
    setAvatarSuccess('')

    try {
      setIsRemovingAvatar(true)
      await removeAvatar()
      setAvatarSuccess('Profile photo removed successfully.')
    } catch (error) {
      setAvatarError(
        error instanceof Error
          ? error.message
          : 'Unable to remove your profile photo. Please try again.',
      )
    } finally {
      setIsRemovingAvatar(false)
    }
  }

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  // Account deletion requires an explicit confirmation and current password.
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteAcknowledged, setDeleteAcknowledged] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)

  const currentLanguage = i18n.language.startsWith('zh')
    ? 'zh-CN'
    : 'en'

  const changeLanguage = async (language: 'en' | 'zh-CN') => {
    await i18n.changeLanguage(language)
    window.localStorage.setItem('jingcraft-language', language)
  }

  // Keep frontend password rules consistent with the backend validator.
  const passwordRules = [
    { label: 'At least 8 characters', valid: newPassword.length >= 8 },
    { label: 'At least one uppercase letter', valid: /[A-Z]/.test(newPassword) },
    { label: 'At least one lowercase letter', valid: /[a-z]/.test(newPassword) },
    { label: 'At least one number', valid: /\d/.test(newPassword) },
    {
      label: 'At least one special character',
      valid: /[^A-Za-z0-9\s]/.test(newPassword),
    },
  ]

  const isPasswordValid =
    newPassword.length >= 8 &&
    newPassword.length <= 128 &&
    passwordRules.every((rule) => rule.valid)

  const handleChangePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please complete all password fields.')
      return
    }

    if (!isPasswordValid) {
      setPasswordError('Please meet all new password requirements.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    if (currentPassword === newPassword) {
      setPasswordError('Your new password must be different from the current password.')
      return
    }

    try {
      setIsChangingPassword(true)

      // The AuthContext sends the authenticated request to the backend.
      // The backend remains responsible for verifying the current password,
      // enforcing password policy, and securely updating the password hash.
      await changePassword(currentPassword, newPassword)

      setPasswordSuccess('Password changed successfully.')

      // Clear the local session. The user must sign in with the new password.
      logout()
      navigate('/login', {
        replace: true,
        state: {
          passwordResetSuccess:
            'Your password has been changed successfully. Please sign in with your new password.',
        },
      })
    } catch (error) {
      setPasswordError(
        error instanceof Error
          ? error.message
          : 'Unable to change your password. Please try again.',
      )
    } finally {
      setIsChangingPassword(false)
    }
  }

  /**
   * Save the updated display name through the authenticated API.
   * AuthContext synchronizes the returned user with global application state.
   */
  const handleProfileUpdate = async () => {
    setProfileError('')
    setProfileSuccess('')

    const normalizedName = profileName.trim()

    if (normalizedName.length < 2 || normalizedName.length > 100) {
      setProfileError('Name must be between 2 and 100 characters.')
      return
    }

    if (normalizedName === (user?.name ?? '')) {
      setProfileError('No changes to save.')
      return
    }

    try {
      setIsSavingProfile(true)

      // The backend validates and saves the authenticated user's new name.
      await updateProfile(normalizedName)

      setProfileName(normalizedName)
      setIsEditingProfile(false)
      setProfileSuccess('Profile updated successfully.')
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : 'Unable to update your profile. Please try again.',
      )
    } finally {
      setIsSavingProfile(false)
    }
  }

  /**
   * Permanently delete the account after explicit user confirmation.
   * The backend verifies the password and performs the database transaction.
   */
  const handleDeleteAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setDeleteError('')

    if (!deletePassword) {
      setDeleteError('Enter your current password to continue.')
      return
    }

    if (!deleteAcknowledged) {
      setDeleteError('Please confirm that you understand the consequences.')
      return
    }

    try {
      setIsDeletingAccount(true)

      const response = await deleteAccount(deletePassword)

      // Clear the local session after the backend confirms deletion.
      logout()

      navigate('/login', {
        replace: true,
        state: { accountDeletedSuccess: response.message },
      })
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'Unable to delete your account. Please try again.',
      )
    } finally {
      setIsDeletingAccount(false)
    }
  }

  const passwordInputClass =
    'w-full rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 pr-12 text-sm text-[#1E293B] outline-none transition focus:border-[#193C67] focus:ring-2 focus:ring-[#193C67]/10'

  const renderPasswordField = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    visible: boolean,
    toggleVisibility: () => void,
    placeholder: string,
    autoComplete: string,
  ) => (
    <div>
      <label className="mb-2 block text-xs font-medium text-[#64748B]">
        {label}
      </label>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => {
            onChange(event.target.value)
            setPasswordError('')
            setPasswordSuccess('')
          }}
          autoComplete={autoComplete}
          placeholder={placeholder}
          maxLength={128}
          className={passwordInputClass}
          required
        />
        <button
          type="button"
          onClick={toggleVisibility}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] transition hover:text-[#193C67]"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  )

  return (
    <main className="min-h-screen bg-[#F7F5EF] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-4xl">

        <div className="mb-9">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A17B49]">
            Account Preferences
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#193C67]">
            Account Settings
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#64748B]">
            Manage your account information and application preferences.
          </p>
        </div>

        {/* Profile editing UI is prepared; saving awaits the backend profile API. */}
        <section className="mb-6 rounded-2xl border border-[#E7E1D5] bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col items-stretch gap-4 border-b border-[#E2E8F0] pb-5 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#193C67]">
                <UserRound size={21} />
              </div>
              <div>
                <h2 className="font-semibold text-[#193C67]">Account Information</h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  Manage your registered account details
                </p>
              </div>
            </div>

            {!isEditingProfile && (
              <button
                type="button"
                onClick={() => setIsEditingProfile(true)}
                className="w-full rounded-lg border border-[#D7DFE9] px-4 py-2.5 text-xs font-semibold text-[#193C67] transition hover:bg-[#F2F6FA] sm:w-auto"
              >
                Edit Profile
              </button>
            )}
          </div>

          {/* Profile photo upload */}
          <div className="mb-6 flex flex-col gap-4 rounded-xl border border-[#E7E1D5] bg-[#FAF9F6] p-4 sm:flex-row sm:items-center">
            <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#D8C7A8] bg-[#F1F5F9] text-[#193C67]">
              {(avatarPreview || user?.avatarUrl) ? (
                <img
                  src={
                    avatarPreview ||
                    `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${user?.avatarUrl || ''}`
                  }
                  alt="Profile"
                  className="size-full object-cover"
                />
              ) : (
                <UserRound size={32} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-[#193C67]">
                Profile Photo
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#64748B]">
                Accepted formats: JPG, PNG and WebP. Minimum: 1 KB. Maximum: 2 MB.
              </p>

              <label
                className={`mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#193C67] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#244D7C] ${
                  isUploadingAvatar ? 'pointer-events-none opacity-60' : ''
                }`}
              >
                <ImagePlus size={16} />
                {isUploadingAvatar ? 'Uploading Photo...' : 'Choose Photo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  disabled={isUploadingAvatar}
                  className="sr-only"
                />
              </label>

              {user?.avatarUrl && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={isUploadingAvatar || isRemovingAvatar}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:ml-2"
                >
                  <Trash2 size={16} />
                  {isRemovingAvatar ? 'Removing Photo...' : 'Remove Photo'}
                </button>
              )}
            </div>
          </div>

          {avatarError && (
            <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
              {avatarError}
            </p>
          )}

          {avatarSuccess && (
            <p role="status" className="mb-4 rounded-lg bg-green-50 p-3 text-xs leading-5 text-green-700">
              {avatarSuccess}
            </p>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-full-name"
                className="mb-2 block text-xs font-medium text-[#64748B]"
              >
                Full Name
              </label>
              {isEditingProfile ? (
                <input
                  id="profile-full-name"
                  type="text"
                  value={profileName}
                  onChange={(event) => setProfileName(event.target.value)}
                  maxLength={100}
                  autoComplete="name"
                  className="w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm text-[#1E293B] outline-none transition focus:border-[#193C67] focus:ring-2 focus:ring-[#193C67]/10"
                  placeholder="Enter your full name"
                />
              ) : (
                <p className="text-sm font-semibold text-[#1E293B]">
                  {user?.name || 'Not available'}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-[#64748B]">
                Email Address
              </label>
              <p className="break-words text-sm font-semibold leading-6 text-[#1E293B] [overflow-wrap:anywhere]">
                {user?.email || 'Not available'}
              </p>
              <p className="mt-2 text-xs text-[#94A3B8]">
                Email address cannot be changed here.
              </p>
            </div>
          </div>

          {isEditingProfile && (
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E2E8F0] pt-5">
              <button
                type="button"
                onClick={handleProfileUpdate}
                disabled={
                  isSavingProfile ||
                  profileName.trim().length < 2 ||
                  profileName.trim().length > 100 ||
                  profileName.trim() === (user?.name ?? '')
                }
                className="rounded-xl bg-[#193C67] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#244D7C] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSavingProfile ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setProfileName(user?.name ?? '')
                  setProfileError('')
                  setProfileSuccess('')
                  setIsEditingProfile(false)
                }}
                className="rounded-xl border border-[#E2E8F0] px-5 py-3 text-sm font-semibold text-[#64748B] transition hover:bg-[#F8FAFC]"
              >
                Cancel
              </button>
            </div>
          )}

          {profileError && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
              {profileError}
            </p>
          )}

          {profileSuccess && (
            <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-xs leading-5 text-green-700">
              {profileSuccess}
            </p>
          )}
        </section>

        {/* Language preference uses the existing i18n configuration. */}
        <section className="mb-6 rounded-2xl border border-[#E7E1D5] bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-3 border-b border-[#E2E8F0] pb-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#193C67]">
              <Globe2 size={21} />
            </div>
            <div>
              <h2 className="font-semibold text-[#193C67]">Language Preference</h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Choose your preferred application language
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => changeLanguage('en')}
              className={`flex items-center justify-between rounded-xl border p-4 text-left transition-colors ${
                currentLanguage === 'en'
                  ? 'border-[#193C67] bg-[#F2F6FA]'
                  : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
              }`}
            >
              <span>
                <span className="block text-sm font-semibold text-[#1E293B]">English</span>
                <span className="mt-1 block text-xs text-[#64748B]">English language</span>
              </span>
              {currentLanguage === 'en' && <Check size={19} className="text-[#193C67]" />}
            </button>

            <button
              type="button"
              onClick={() => changeLanguage('zh-CN')}
              className={`flex items-center justify-between rounded-xl border p-4 text-left transition-colors ${
                currentLanguage === 'zh-CN'
                  ? 'border-[#193C67] bg-[#F2F6FA]'
                  : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
              }`}
            >
              <span>
                <span className="block text-sm font-semibold text-[#1E293B]">简体中文</span>
                <span className="mt-1 block text-xs text-[#64748B]">Chinese language</span>
              </span>
              {currentLanguage === 'zh-CN' && <Check size={19} className="text-[#193C67]" />}
            </button>
          </div>
        </section>

        {/* Password management uses the existing authenticated backend endpoint. */}
        <section className="rounded-2xl border border-[#E7E1D5] bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-3 border-b border-[#E2E8F0] pb-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#193C67]">
              <LockKeyhole size={21} />
            </div>
            <div>
              <h2 className="font-semibold text-[#193C67]">Security</h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Update your account password
              </p>
            </div>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-5">
            {renderPasswordField(
              'Current Password',
              currentPassword,
              setCurrentPassword,
              showCurrentPassword,
              () => setShowCurrentPassword((value) => !value),
              'Enter your current password',
              'current-password',
            )}

            {renderPasswordField(
              'New Password',
              newPassword,
              setNewPassword,
              showNewPassword,
              () => setShowNewPassword((value) => !value),
              'Create a strong new password',
              'new-password',
            )}

            {newPassword.length > 0 && (
              <div className="rounded-xl bg-[#F8FAFC] p-4">
                <p className="mb-3 text-xs font-semibold text-[#193C67]">
                  Password requirements
                </p>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {passwordRules.map((rule) => (
                    <li
                      key={rule.label}
                      className={`flex items-center gap-2 text-xs ${
                        rule.valid ? 'text-emerald-700' : 'text-[#64748B]'
                      }`}
                    >
                      <Check size={14} />
                      {rule.label}
                    </li>
                  ))}
                  <li
                    className={`text-xs ${
                      newPassword.length <= 128
                        ? 'text-emerald-700'
                        : 'text-red-600'
                    }`}
                  >
                    Maximum 128 characters
                  </li>
                </ul>
              </div>
            )}

            {renderPasswordField(
              'Confirm New Password',
              confirmPassword,
              setConfirmPassword,
              showConfirmPassword,
              () => setShowConfirmPassword((value) => !value),
              'Enter your new password again',
              'new-password',
            )}

            {passwordError && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {passwordError}
              </p>
            )}

            {passwordSuccess && (
              <p
                role="status"
                className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
              >
                {passwordSuccess}
              </p>
            )}

            <div className="border-t border-[#E2E8F0] pt-5">
              <button
                type="submit"
                disabled={isChangingPassword}
                className="inline-flex w-full items-center justify-center rounded-xl bg-[#193C67] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#244D7C] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isChangingPassword ? 'Updating Password...' : 'Update Password'}
              </button>
              <p className="mt-3 text-xs leading-5 text-[#64748B]">
                After changing your password, you will be signed out and asked
                to log in again using your new password.
              </p>
            </div>
          </form>
        </section>

        {/* Danger Zone: permanent account deletion requires password confirmation. */}
        <section className="mt-6 rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle size={21} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="font-semibold text-red-700">Danger Zone</h2>
              <p className="mt-1 text-xs leading-5 text-[#64748B]">
                Permanently delete your JingCraft AI account and all associated
                saved designs. This action cannot be undone.
              </p>

              <button
                type="button"
                onClick={() => {
                  setDeletePassword('')
                  setDeleteAcknowledged(false)
                  setDeleteError('')
                  setIsDeleteDialogOpen(true)
                }}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-50 sm:w-auto sm:px-5"
              >
                <Trash2 size={16} />
                Delete Account
              </button>
            </div>
          </div>
        </section>

        {/* Password confirmation dialog prevents accidental account deletion. */}
        {isDeleteDialogOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !isDeletingAccount) {
                setIsDeleteDialogOpen(false)
                setDeletePassword('')
                setDeleteAcknowledged(false)
                setDeleteError('')
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-account-title"
              className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-red-100 bg-white p-5 shadow-2xl sm:p-6"
            >
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <AlertTriangle size={21} />
                </div>
                <div>
                  <h2 id="delete-account-title" className="font-semibold text-[#193C67]">
                    Delete your account?
                  </h2>
                  <p className="mt-1 text-xs text-red-600">
                    This action is permanent.
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm leading-6 text-[#64748B]">
                Your account, saved ceramic designs, and associated account
                records will be permanently deleted. You cannot recover them.
              </p>

              <form onSubmit={handleDeleteAccount} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="delete-account-password"
                    className="mb-2 block text-xs font-medium text-[#64748B]"
                  >
                    Confirm your current password
                  </label>
                  <input
                    id="delete-account-password"
                    type="password"
                    value={deletePassword}
                    onChange={(event) => setDeletePassword(event.target.value)}
                    autoComplete="current-password"
                    required
                    disabled={isDeletingAccount}
                    className="w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-sm text-[#1E293B] outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:bg-slate-50"
                    placeholder="Enter your current password"
                  />
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-red-100 bg-red-50/60 p-4">
                  <input
                    type="checkbox"
                    checked={deleteAcknowledged}
                    onChange={(event) => {
                      setDeleteAcknowledged(event.target.checked)
                      setDeleteError('')
                    }}
                    disabled={isDeletingAccount}
                    className="mt-1 size-4 shrink-0 accent-red-600"
                  />
                  <span className="text-xs leading-5 text-[#475569]">
                    <strong className="text-red-700">
                      I understand and agree:
                    </strong>{' '}
                    I understand that deleting my account will permanently
                    remove my account, profile information, all saved designs,
                    and associated verification and password reset records.
                    This action cannot be undone, and deleted data cannot be
                    recovered.
                  </span>
                </label>

                {deleteError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
                  >
                    {deleteError}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={isDeletingAccount}
                    onClick={() => {
                      setIsDeleteDialogOpen(false)
                      setDeletePassword('')
                      setDeleteAcknowledged(false)
                      setDeleteError('')
                    }}
                    className="rounded-xl border border-[#E2E8F0] px-5 py-3 text-sm font-semibold text-[#64748B] transition hover:bg-[#F8FAFC] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      isDeletingAccount ||
                      !deletePassword ||
                      !deleteAcknowledged
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                    {isDeletingAccount ? 'Deleting Account...' : 'Confirm Delete'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

      </div>
    </main>
  )
}

export default SettingsPage
