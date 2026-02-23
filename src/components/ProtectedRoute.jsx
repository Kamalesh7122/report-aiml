import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ROLE_HOME = {
  admin: '/admin/dashboard',
  staff: '/staff/dashboard',
  team_leader: '/leader/dashboard',
  team_member: '/member/dashboard',
}

/** Renders children only if user has the required role. Otherwise redirects. */
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <span className="text-gray-500 text-sm">Loading...</span>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    const home = ROLE_HOME[profile.role] ?? '/login'
    return <Navigate to={home} replace />
  }

  return children
}

export { ROLE_HOME }
