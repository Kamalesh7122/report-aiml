import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import RoleBadge from './RoleBadge'

export default function Navbar() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <nav className="bg-indigo-700 text-white px-6 py-3 flex items-center justify-between shadow">
      <Link to="/" className="font-bold text-lg tracking-wide">
        AI/ML Tracker
      </Link>

      {profile && (
        <div className="flex items-center gap-4 text-sm">
          <span>{profile.name}</span>
          <RoleBadge role={profile.role} />
          <button
            onClick={handleSignOut}
            className="bg-white text-indigo-700 px-3 py-1 rounded font-medium hover:bg-indigo-100 transition"
          >
            Sign Out
          </button>
        </div>
      )}
    </nav>
  )
}
