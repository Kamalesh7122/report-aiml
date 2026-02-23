import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/AuthContext'
import ProtectedRoute, { ROLE_HOME } from './components/ProtectedRoute'

import Login from './pages/Login'
import AdminDashboard from './pages/admin/Dashboard'
import AdminUsers from './pages/admin/Users'
import AdminImport from './pages/admin/Import'
import StaffDashboard from './pages/staff/Dashboard'
import StaffLeaders from './pages/staff/Leaders'
import LeaderDashboard from './pages/leader/Dashboard'
import MemberDashboard from './pages/member/Dashboard'

function RootRedirect() {
  const { profile, loading } = useAuth()
  if (loading) return null
  if (!profile) return <Navigate to="/login" replace />
  return <Navigate to={ROLE_HOME[profile.role] ?? '/login'} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={<RootRedirect />} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute allowedRoles={['admin']}><AdminUsers /></ProtectedRoute>
          } />
          <Route path="/admin/import" element={
            <ProtectedRoute allowedRoles={['admin']}><AdminImport /></ProtectedRoute>
          } />

          {/* Staff */}
          <Route path="/staff/dashboard" element={
            <ProtectedRoute allowedRoles={['staff', 'admin']}><StaffDashboard /></ProtectedRoute>
          } />
          <Route path="/staff/leaders" element={
            <ProtectedRoute allowedRoles={['staff', 'admin']}><StaffLeaders /></ProtectedRoute>
          } />

          {/* Team Leader */}
          <Route path="/leader/dashboard" element={
            <ProtectedRoute allowedRoles={['team_leader']}><LeaderDashboard /></ProtectedRoute>
          } />

          {/* Team Member */}
          <Route path="/member/dashboard" element={
            <ProtectedRoute allowedRoles={['team_member']}><MemberDashboard /></ProtectedRoute>
          } />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
