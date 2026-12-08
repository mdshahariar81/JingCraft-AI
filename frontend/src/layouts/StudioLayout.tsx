import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import '../styles/studio.css'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Menu,
  X,
  LayoutDashboard,
  MessageCircle,
  Palette,
  ScanSearch,
  BookOpen,
  FolderHeart,
  Clock3,
  ArrowLeft,
  Languages,
  ChevronDown,
  Check,
} from 'lucide-react'

// Main workspace navigation.
const workspaceItems = [
  {
    label: 'Overview',
    icon: LayoutDashboard,
    path: '/design-studio/overview',
  },
  {
    label: 'Ceramic AI Assistant',
    icon: MessageCircle,
    path: '/design-studio/assistant',
  },
  {
    label: '3D Design Studio',
    icon: Palette,
    path: '/design-studio',
  },
  {
    label: 'AI Image Analysis',
    icon: ScanSearch,
    path: '/design-studio/analysis',
  },
  {
    label: 'Ceramic Heritage',
    icon: BookOpen,
    path: '/design-studio/heritage',
  },
]

// Personal collection navigation.
const collectionItems = [
  {
    label: 'My Designs',
    icon: FolderHeart,
    path: '/design-studio/my-designs',
  },
  {
    label: 'Recent Activities',
    icon: Clock3,
    path: '/design-studio/recent',
  },
]

function StudioLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false)
  const { i18n } = useTranslation()
  const location = useLocation()
  const isAssistantRoute = location.pathname.startsWith('/design-studio/assistant')

  const currentLanguage = i18n.language.startsWith('zh') ? 'zh-CN' : 'en'

  // Update the global application language and preserve the user's preference.
  const handleLanguageChange = async (language: 'en' | 'zh-CN') => {
    await i18n.changeLanguage(language)
    window.localStorage.setItem('jingcraft-language', language)
    setIsLanguageMenuOpen(false)
  }

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [location.pathname])

  // Determine the current workspace title for the header.
  const currentItem = [...workspaceItems, ...collectionItems].find(
    (item) =>
      item.path === location.pathname ||
      (item.path !== '/design-studio' &&
        location.pathname.startsWith(`${item.path}/`)),
  )

  const pageTitle =
    currentItem?.label || (location.pathname === '/design-studio'
      ? '3D Design Studio'
      : 'Creative Workspace')

  // Reusable navigation link.
  const renderNavigationItems = (
    items: typeof workspaceItems,
  ) =>
    items.map((item) => {
      const Icon = item.icon

      return (
        <NavLink
          key={item.path}
          to={item.path}
          end
          className={({ isActive }) =>
            `studio-nav-link flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${
              isActive
                ? 'studio-nav-link-active'
                : 'studio-nav-link-inactive'
            }`
          }
        >
          <Icon size={18} strokeWidth={1.8} />
          <span>{item.label}</span>
        </NavLink>
      )
    })

  const sidebarContent = (
    <>
      {/* Brand identity */}
      <div className="studio-brand border-b px-6 py-7">
        <NavLink to="/" className="block">
          <span className="studio-brand-name font-serif text-2xl font-semibold tracking-wide">
            JINGCRAFT
          </span>
          <span className="studio-brand-caption mt-1 block text-[10px] font-semibold uppercase tracking-[0.24em]">
            AI Creative Platform
          </span>
        </NavLink>
      </div>

      {/* Main workspace navigation */}
      <div className="px-4 py-6">
        <p className="studio-section-label mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em]">
          Main Workspace
        </p>

        <nav className="space-y-1" aria-label="Main workspace navigation">
          {renderNavigationItems(workspaceItems)}
        </nav>
      </div>

      {/* Personal collection navigation */}
      <div className="px-4 pb-6">
        <p className="studio-section-label mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em]">
          Personal Collection
        </p>

        <nav className="space-y-1" aria-label="Personal collection navigation">
          {renderNavigationItems(collectionItems)}
        </nav>
      </div>

      {/* Sidebar footer */}
      <div className="studio-sidebar-footer mt-auto border-t p-5">
        <NavLink
          to="/dashboard"
          className="flex items-center gap-2 text-sm font-medium text-[#68747A] transition-colors hover:text-[#193C67]"
        >
          <ArrowLeft size={16} strokeWidth={1.8} />
          Back to Dashboard
        </NavLink>
      </div>
    </>
  )

  return (
    <div
      className={`studio-shell ${
        isAssistantRoute ? 'studio-shell-assistant' : 'studio-shell-scrollable'
      } flex min-h-screen`}
    >
      {/* Desktop sidebar */}
      <aside className="studio-sidebar hidden w-[260px] shrink-0 flex-col border-r lg:flex">
        {sidebarContent}
      </aside>

      {/* Mobile navigation drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation overlay"
            className="absolute inset-0 bg-[#17212B]/45"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          <aside
            className="studio-mobile-sidebar relative flex h-full w-[290px] max-w-[85vw] flex-col shadow-2xl"
            aria-label="Mobile navigation"
          >
            <div className="absolute right-4 top-5 z-10">
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-lg p-2 text-[#59636A] transition-colors hover:bg-[#EDE9DF]"
              >
                <X size={20} />
              </button>
            </div>

            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main workspace area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="studio-header sticky top-0 z-30 flex h-[68px] items-center justify-between border-b px-4 backdrop-blur-md sm:px-6 md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(true)}
              className="rounded-lg p-2 text-[#193C67] transition-colors hover:bg-[#EDE9DF] lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="studio-header-title text-base font-semibold sm:text-lg">
                {pageTitle}
              </p>
              <p className="studio-header-subtitle hidden text-xs sm:block">
                Your workspace for exploring, designing and preserving Chinese ceramic art.
              </p>
            </div>
          </div>

          {/* Compact language selector in the workspace header. */}
          <div className="studio-language-control studio-header-language relative">
            <button
              type="button"
              className="studio-language-header-trigger"
              aria-label="Change application language"
              aria-expanded={isLanguageMenuOpen}
              aria-haspopup="menu"
              onClick={() => setIsLanguageMenuOpen((open) => !open)}
            >
              <Languages size={19} strokeWidth={1.8} />
              <span>{currentLanguage === 'en' ? 'EN' : '中文'}</span>
              <ChevronDown
                size={14}
                className={`studio-language-chevron ${
                  isLanguageMenuOpen ? 'studio-language-chevron-open' : ''
                }`}
              />
            </button>

            {isLanguageMenuOpen && (
              <div className="studio-language-menu studio-header-language-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="studio-language-option"
                  onClick={() => handleLanguageChange('en')}
                >
                  <span>English</span>
                  {currentLanguage === 'en' && <Check size={16} />}
                </button>

                <button
                  type="button"
                  role="menuitem"
                  className="studio-language-option"
                  onClick={() => handleLanguageChange('zh-CN')}
                >
                  <span>简体中文</span>
                  {currentLanguage === 'zh-CN' && <Check size={16} />}
                </button>
              </div>
            )}
          </div>

          <NavLink
            to="/dashboard"
            className="studio-dashboard-button inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <LayoutDashboard size={16} strokeWidth={1.9} />
            <span>Go to Dashboard</span>
          </NavLink>
        </header>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default StudioLayout
