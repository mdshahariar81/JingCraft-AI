import { useTranslation } from 'react-i18next'
import { Check, Globe2, LockKeyhole, UserRound } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

function SettingsPage() {
  const { user } = useAuth()
  const { i18n } = useTranslation()

  const currentLanguage = i18n.language.startsWith('zh')
    ? 'zh-CN'
    : 'en'

  const changeLanguage = async (language: 'en' | 'zh-CN') => {
    await i18n.changeLanguage(language)
    window.localStorage.setItem('jingcraft-language', language)
  }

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

        {/* Account information is read-only until profile APIs are available. */}
        <section className="mb-6 rounded-2xl border border-[#E7E1D5] bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3 border-b border-[#E2E8F0] pb-5">
            <div className="flex size-11 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#193C67]">
              <UserRound size={21} />
            </div>
            <div>
              <h2 className="font-semibold text-[#193C67]">Account Information</h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Your registered account details
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium text-[#64748B]">Full Name</p>
              <p className="text-sm font-semibold text-[#1E293B]">
                {user?.name || 'Not available'}
              </p>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-[#64748B]">Email Address</p>
              <p className="break-all text-sm font-semibold text-[#1E293B]">
                {user?.email || 'Not available'}
              </p>
            </div>
          </div>

          <p className="mt-6 rounded-lg bg-[#F8FAFC] p-3 text-xs leading-5 text-[#64748B]">
            Account details are currently read-only. Editing will be available
            after the profile update API is implemented.
          </p>
        </section>

        {/* Language preference uses the existing i18n configuration. */}
        <section className="mb-6 rounded-2xl border border-[#E7E1D5] bg-white p-6 shadow-sm">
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

        {/* Password management requires a backend endpoint. */}
        <section className="rounded-2xl border border-[#E7E1D5] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#193C67]">
              <LockKeyhole size={21} />
            </div>
            <div>
              <h2 className="font-semibold text-[#193C67]">Security</h2>
              <p className="mt-1 text-xs text-[#64748B]">
                Password and account security
              </p>
            </div>
          </div>

          <p className="mt-5 rounded-lg bg-[#F8FAFC] p-3 text-xs leading-5 text-[#64748B]">
            Password management is not available yet. A secure password
            update feature requires a backend endpoint.
          </p>
        </section>

      </div>
    </main>
  )
}

export default SettingsPage
