
import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { useAuth } from '../../contexts/AuthContext'

/**
 * Protects routes that require an authenticated user.
 *
 * - Shows a loading state while the existing session is verified.
 * - Redirects guests to Login and preserves their requested destination.
 * - Renders the protected page when authentication succeeds.
 */
function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  // Prevent redirecting before the saved session is verified.
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F2E9]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#193C67]/20 border-t-[#193C67]" />

          <p className="text-xs tracking-[0.2em] text-[#193C67]/60">
            VERIFYING SESSION
          </p>
        </div>
      </div>
    )
  }

  // Guests must authenticate before accessing protected content.
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  return <Outlet />
}

export default ProtectedRoute
