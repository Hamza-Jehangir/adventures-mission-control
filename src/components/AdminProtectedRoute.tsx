import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function AdminProtectedRoute({ children }: { children: React.ReactNode }) {
  const { authLoading, isAuthenticated, isStaff, isApproved } = useAuth()
  const location = useLocation()

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-8 h-8 border-2 border-teal-400/30 border-t-teal-500 rounded-full animate-spin" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />
  }

  if (!isApproved) {
    return <Navigate to="/approval" replace />
  }

  if (!isStaff) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
