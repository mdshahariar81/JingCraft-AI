import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  Menu,
  X,
  ChevronDown,
  Languages,
  Bell,
  UserCircle,
  Palette,
  Settings,
  LogOut,
  Check,
} from 'lucide-react'

import { useAuth } from '../contexts/AuthContext'
import Avatar from '../components/ui/Avatar'

// Main website navigation items.
const navigationItems = [
  { key: 'home', path: '/' },
  { key: 'museum', path: '/museum' },
  { key: 'designStudio', path: '/design-studio' },
  { key: 'heritage', path: '/heritage' },
  { key: 'about', path: '/about' },
] as const

function Navbar() {
  const { t, i18n } = useTranslation()
  const { user, isAuthenticated, isLoading, logout } = useAuth()
  const navigate = useNavigate()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)

  const prefersReducedMotion = useReducedMotion()

  const currentLanguage = i18n.language.startsWith('zh')
    ? 'zh-CN'
    : 'en'

  // Use the authenticated user's profile photo across the application.
  // Fall back to the user's initials when no photo is available.
  const avatarInitials = user?.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'U'

  const avatarSrc = user?.avatarUrl
    ? `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001'}${user.avatarUrl}`
    : undefined

  // Change the application language.
  const changeLanguage = async (language: 'en' | 'zh-CN') => {
    await i18n.changeLanguage(language)
    window.localStorage.setItem('jingcraft-language', language)

    setLanguageMenuOpen(false)
    setMobileMenuOpen(false)
  }

  // Close all open menus after navigation.
  const closeMenus = () => {
    setProfileMenuOpen(false)
    setNotificationOpen(false)
    setLanguageMenuOpen(false)
    setMobileMenuOpen(false)
  }

  // End the current session and return to Login.
  const handleLogout = () => {
    logout()
    closeMenus()
    navigate('/login', { replace: true })
  }

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `relative whitespace-nowrap py-2 text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'text-primary'
        : 'text-ink/70 hover:text-primary'
    }`

  return (
    <motion.header
      initial={prefersReducedMotion ? false : { y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/95 backdrop-blur-xl"
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12"
      >
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={closeMenus}
          className="group flex shrink-0 items-center gap-3"
          aria-label="JingCraft AI Home"
        >
          <img
            src="/images/logo/logo.png"
            alt="JingCraft AI"
            draggable={false}
            className="size-11 shrink-0 object-contain transition-transform duration-300 group-hover:scale-105"
          />

          <span className="font-serif text-[21px] font-semibold leading-none tracking-tight text-[#193C67]">
            JingCraft AI
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 lg:flex xl:gap-9">
          {navigationItems.map((item) => (
            <NavLink
              key={item.key}
              to={item.path}
              end={item.path === '/'}
              className={navLinkClasses}
            >
              {({ isActive }) => (
                <>
                  {t(`navigation.${item.key}`)}

                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      className="absolute -bottom-[27px] left-0 h-[2px] w-full bg-accent"
                      transition={{ duration: 0.25 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">

          {/* Desktop Language Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setLanguageMenuOpen((open) => !open)
                setProfileMenuOpen(false)
                setNotificationOpen(false)
              }}
              aria-expanded={languageMenuOpen}
              aria-haspopup="menu"
              aria-label="Change language"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-white/70"
            >
              <Languages size={19} />

              <span>
                {currentLanguage === 'en' ? 'EN' : '中文'}
              </span>

              <ChevronDown
                size={14}
                className={`transition-transform ${
                  languageMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {languageMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-40 overflow-hidden rounded-xl border border-border bg-white p-1 shadow-lg"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => changeLanguage('en')}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm text-ink transition-colors hover:bg-porcelain"
                  >
                    English
                    {currentLanguage === 'en' && <Check size={15} />}
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => changeLanguage('zh-CN')}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm text-ink transition-colors hover:bg-porcelain"
                  >
                    简体中文
                    {currentLanguage === 'zh-CN' && <Check size={15} />}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Authentication Actions */}
          {isLoading ? (
            <div className="h-10 w-20 animate-pulse rounded-lg bg-border/50" />
          ) : isAuthenticated && user ? (
            <>
              {/* Notification Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotificationOpen((open) => !open)
                    setProfileMenuOpen(false)
                    setLanguageMenuOpen(false)
                  }}
                  aria-label="Notifications"
                  aria-expanded={notificationOpen}
                  className="relative flex size-10 items-center justify-center rounded-full text-ink/70 transition-colors hover:bg-white hover:text-primary"
                >
                  <Bell size={19} />
                </button>

                <AnimatePresence>
                  {notificationOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="absolute right-0 top-full mt-3 w-[300px] overflow-hidden rounded-xl border border-border bg-white shadow-xl"
                    >
                      <div className="border-b border-border px-4 py-3">
                        <h3 className="text-sm font-semibold text-ink">
                          Notifications
                        </h3>
                      </div>

                      <div className="flex flex-col items-center px-5 py-9 text-center">
                        <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-porcelain text-primary">
                          <Bell size={21} />
                        </div>

                        <p className="text-sm font-medium text-ink">
                          No notifications yet
                        </p>

                        <p className="mt-1 text-xs leading-5 text-muted">
                          Updates about your ceramic designs will appear here.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* User Profile Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen((open) => !open)
                    setNotificationOpen(false)
                    setLanguageMenuOpen(false)
                  }}
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-full border border-border/70 bg-white/70 py-1.5 pl-1.5 pr-3 transition-colors hover:border-primary/30 hover:bg-white"
                >
                  <Avatar
                    src={avatarSrc}
                    name={user.name || 'User'}
                    fallback={avatarInitials}
                    size="sm"
                    className="bg-primary text-white"
                    alt={`${user.name || 'User'} profile photo`}
                  />

                  <span className="max-w-[110px] truncate text-sm font-medium text-ink">
                    {user.name}
                  </span>

                  <ChevronDown
                    size={14}
                    className={`text-muted transition-transform ${
                      profileMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      role="menu"
                      className="absolute right-0 top-full mt-3 w-72 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white text-[#1E293B] shadow-2xl"
                    >
                      {/* Account Information */}
                      <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-4">
                        <p className="truncate text-sm font-semibold text-[#193C67]">
                          {user.name}
                        </p>
                        <p className="mt-1 truncate text-xs font-medium text-[#64748B]">
                          {user.email}
                        </p>
                      </div>

                      <div className="p-2">
                        <button
                          type="button"
                          disabled
                          role="menuitem"
                          className="flex w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-[#475569]"
                        >
                          <UserCircle size={17} />
                          <span className="flex-1">My Profile</span>
                          <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-medium text-[#64748B]">Soon</span>
                        </button>

                        <Link
                          to="/design-studio"
                          onClick={closeMenus}
                          role="menuitem"
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink transition-colors hover:bg-porcelain hover:text-primary"
                        >
                          <Palette size={17} />
                          My Designs
                        </Link>

                        <Link
                          to="/settings"
                          onClick={closeMenus}
                          role="menuitem"
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#193C67]"
                        >
                          <Settings size={17} />
                          <span className="flex-1">Account Settings</span>
                          <ChevronDown size={14} className="-rotate-90 text-[#94A3B8]" />
                        </Link>
                      </div>

                      <div className="border-t border-border p-2">
                        <button
                          type="button"
                          onClick={handleLogout}
                          role="menuitem"
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                        >
                          <LogOut size={17} />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            /* Guest Login Action */
            <Link
              to="/login"
              className="rounded-lg border border-[#193C67]/30 bg-white px-6 py-2.5 text-sm font-semibold text-[#193C67] shadow-sm transition-all duration-200 hover:border-[#193C67]/60 hover:bg-[#F2F6FA] hover:text-[#193C67] hover:shadow-md"
            >
              Log In
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          className="flex size-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-white/70 lg:hidden"
        >
          {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={prefersReducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-border bg-background lg:hidden"
          >
            <div className="mx-auto flex max-w-[1440px] flex-col px-5 py-5 sm:px-8">

              {/* Main Navigation Links */}
              <div className="flex flex-col gap-1">
                {navigationItems.map((item) => (
                  <NavLink
                    key={item.key}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={closeMenus}
                    className={({ isActive }) =>
                      `rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-primary/5 text-primary'
                          : 'text-ink/75 hover:bg-white/70 hover:text-primary'
                      }`
                    }
                  >
                    {t(`navigation.${item.key}`)}
                  </NavLink>
                ))}
              </div>

              <div className="my-4 border-t border-border" />

              {/* Mobile Account Actions */}
              {isLoading ? (
                <div className="h-10 animate-pulse rounded-lg bg-border/50" />
              ) : isAuthenticated && user ? (
                <div className="flex flex-col gap-2">

                  <div className="flex items-center gap-3 rounded-xl bg-white/70 p-3">
                    <Avatar
                      src={avatarSrc}
                      name={user.name || 'User'}
                      fallback={avatarInitials}
                      size="md"
                      className="shrink-0 bg-primary text-white"
                      alt={`${user.name || 'User'} profile photo`}
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#193C67]">
                        {user.name}
                      </p>
                      <p className="truncate text-xs font-medium text-[#64748B]">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setNotificationOpen((open) => !open)}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-left text-sm text-ink hover:bg-white/70"
                  >
                    <Bell size={17} />
                    Notifications
                    <ChevronDown
                      size={14}
                      className={`ml-auto transition-transform ${
                        notificationOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {notificationOpen && (
                    <div className="rounded-lg bg-white px-4 py-4">
                      <p className="text-sm font-medium text-ink">
                        No notifications yet
                      </p>
                      <p className="mt-1 text-xs leading-5 text-muted">
                        Your design updates will appear here.
                      </p>
                    </div>
                  )}

                  <Link
                    to="/design-studio"
                    onClick={closeMenus}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-ink hover:bg-white/70"
                  >
                    <Palette size={17} />
                    My Designs
                  </Link>

                  <button
                    type="button"
                    disabled
                    className="flex cursor-not-allowed items-center gap-3 rounded-lg px-4 py-3 text-left text-sm text-muted"
                  >
                    <UserCircle size={17} />
                    My Profile · Coming soon
                  </button>

                  <Link
                    to="/settings"
                    onClick={closeMenus}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-[#334155] transition-colors hover:bg-white/70 hover:text-[#193C67]"
                  >
                    <Settings size={17} />
                    Account Settings
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={17} />
                    Sign Out
                  </button>
                </div>
              ) : (
                /* Mobile Guest Login */
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="rounded-lg border border-border px-4 py-3 text-center text-sm font-medium text-primary transition-colors hover:bg-primary/5"
                >
                  Log In
                </Link>
              )}

              <div className="my-4 border-t border-border" />

              {/* Mobile Language Dropdown */}
              <div className="relative flex items-center justify-between px-4">
                <span className="text-sm text-muted">
                  Language
                </span>

                <button
                  type="button"
                  onClick={() => setLanguageMenuOpen((open) => !open)}
                  aria-expanded={languageMenuOpen}
                  aria-haspopup="menu"
                  aria-label="Change language"
                  className="flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 text-sm font-medium text-ink"
                >
                  <Languages size={17} />

                  {currentLanguage === 'en' ? 'English' : '中文'}

                  <ChevronDown
                    size={14}
                    className={`transition-transform ${
                      languageMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {languageMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="absolute bottom-full right-4 mb-2 w-40 overflow-hidden rounded-xl border border-border bg-white p-1 shadow-lg"
                      role="menu"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => changeLanguage('en')}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-ink hover:bg-porcelain"
                      >
                        English
                        {currentLanguage === 'en' && <Check size={15} />}
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => changeLanguage('zh-CN')}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-ink hover:bg-porcelain"
                      >
                        简体中文
                        {currentLanguage === 'zh-CN' && <Check size={15} />}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

export default Navbar
