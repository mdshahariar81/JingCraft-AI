import { lazy, Suspense } from 'react'
import {
  createBrowserRouter,
  Navigate,
} from 'react-router-dom'

import MainLayout from '../layouts/MainLayout'
import StudioLayout from '../layouts/StudioLayout'
import AuthLayout from '../layouts/auth/AuthLayout'
import ProtectedRoute from '../components/auth/ProtectedRoute'
import WorkspacePlaceholder from '../pages/studio/WorkspacePlaceholder'

// =====================================================
// LAZY LOADED PAGES
// =====================================================

const HomePage = lazy(() => import('../pages/home/HomePage'))
const MuseumPage = lazy(() => import('../pages/museum/MuseumPage'))
const ThreeDDesignEditorV2 = lazy(() => import('../components/studio/ThreeDDesignEditorV2'))
const OverviewPage = lazy(() => import('../pages/studio/OverviewPage'))
const CeramicAIAssistantPage = lazy(() => import('../pages/studio/CeramicAIAssistantPage'))
const HeritagePage = lazy(() => import('../pages/heritage/HeritagePage'))
const AboutPage = lazy(() => import('../pages/about/AboutPage'))
const DesignSystemPage = lazy(() => import('../pages/design-system/DesignSystemPage'))
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage'))
const SettingsPage = lazy(() => import('../pages/settings/SettingsPage'))

const LoginPage = lazy(() => import('../pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'))

// =====================================================
// SHARED PAGE LOADING FALLBACK
// =====================================================

function PageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F1E8]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#193C67]/20 border-t-[#193C67]" />

        <p className="text-xs tracking-[0.2em] text-[#193C67]/60">
          JINGCRAFT AI
        </p>
      </div>
    </div>
  )
}

// =====================================================
// LAZY PAGE WRAPPER
// =====================================================

function LazyPage({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PageLoading />}>
      {children}
    </Suspense>
  )
}

// =====================================================
// ROUTER CONFIGURATION
// =====================================================

const router = createBrowserRouter([

  // ---------------------------------------------------
  // AUTHENTICATION ROUTES
  // Completely separate from MainLayout.
  // No Navbar and no Main Website Footer.
  // ---------------------------------------------------

  {
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        element: <LazyPage><LoginPage /></LazyPage>,
      },
      {
        path: '/register',
        element: <LazyPage><RegisterPage /></LazyPage>,
      },
      {
        path: '/forgot-password',
        element: <LazyPage><ForgotPasswordPage /></LazyPage>,
      },
      {
        path: '/reset-password',
        element: <LazyPage><ResetPasswordPage /></LazyPage>,
      },
    ],
  },

  // ---------------------------------------------------
  // MAIN WEBSITE ROUTES
  // These routes use the existing Navbar and Footer.
  // ---------------------------------------------------

  {
    element: <MainLayout />,
    children: [

      // Public pages
      {
        path: '/',
        element: <LazyPage><HomePage /></LazyPage>,
      },
      {
        path: '/museum',
        element: <LazyPage><MuseumPage /></LazyPage>,
      },
      {
        path: '/heritage',
        element: <LazyPage><HeritagePage /></LazyPage>,
      },
      {
        path: '/about',
        element: <LazyPage><AboutPage /></LazyPage>,
      },
      {
        path: '/design-system',
        element: <LazyPage><DesignSystemPage /></LazyPage>,
      },

      // Protected Design Studio
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/dashboard',
            element: <LazyPage><DashboardPage /></LazyPage>,
          },
          {
            path: '/settings',
            element: <LazyPage><SettingsPage /></LazyPage>,
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------
  // PROTECTED STUDIO WORKSPACE
  // Uses its own sidebar and header instead of the website
  // Navbar and Footer.
  // ---------------------------------------------------

  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <StudioLayout />,
        children: [
          {
            path: '/design-studio',
            element: <LazyPage><ThreeDDesignEditorV2 /></LazyPage>,
          },
          {
            path: '/design-studio/overview',
            element: <LazyPage><OverviewPage /></LazyPage>,
          },
          {
            path: '/design-studio/assistant',
            element: (
              <LazyPage>
                <CeramicAIAssistantPage />
              </LazyPage>
            ),
          },
          {
            path: '/design-studio/analysis',
            element: (
              <LazyPage>
                <WorkspacePlaceholder
                  title="AI Image Analysis"
                  description="Upload a ceramic image to explore its visual characteristics, patterns, colours and potential design inspirations."
                  eyebrow="Visual Intelligence"
                />
              </LazyPage>
            ),
          },
          {
            path: '/design-studio/heritage',
            element: (
              <LazyPage>
                <WorkspacePlaceholder
                  title="Ceramic Heritage"
                  description="Discover the history, artistic traditions, cultural stories and craftsmanship behind Chinese ceramics."
                  eyebrow="Explore Chinese Heritage"
                />
              </LazyPage>
            ),
          },
          {
            path: '/design-studio/my-designs',
            element: (
              <LazyPage>
                <WorkspacePlaceholder
                  title="My Designs"
                  description="Access your saved ceramic designs and continue developing your creative collection."
                  eyebrow="Personal Collection"
                />
              </LazyPage>
            ),
          },
          {
            path: '/design-studio/recent',
            element: (
              <LazyPage>
                <WorkspacePlaceholder
                  title="Recent Activities"
                  description="Return to your recently visited workspaces and continue your latest creative activities."
                  eyebrow="Your Recent Work"
                />
              </LazyPage>
            ),
          },
        ],
      },
    ],
  },

  // ---------------------------------------------------
  // FALLBACK ROUTE
  // ---------------------------------------------------

  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
])

export default router
