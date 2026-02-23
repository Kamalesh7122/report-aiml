import { useEffect, useState } from 'react'
import { getAllProfiles } from '../../api/profiles'
import Navbar from '../../components/Navbar'
import RoleBadge from '../../components/RoleBadge'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ total: 0, admin: 0, staff: 0, leader: 0, member: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllProfiles().then(({ data }) => {
      if (!data) return
      setStats({
        total: data.length,
        admin: data.filter((u) => u.role === 'admin').length,
        staff: data.filter((u) => u.role === 'staff').length,
        leader: data.filter((u) => u.role === 'team_leader').length,
        member: data.filter((u) => u.role === 'team_member').length,
      })
      setLoading(false)
    })
  }, [])

  const cards = [
    { label: 'Total Users', value: stats.total, color: 'bg-indigo-100 text-indigo-800' },
    { label: 'Admins', value: stats.admin, color: 'bg-red-100 text-red-800' },
    { label: 'Staff', value: stats.staff, color: 'bg-yellow-100 text-yellow-800' },
    { label: 'Team Leaders', value: stats.leader, color: 'bg-blue-100 text-blue-800' },
    { label: 'Team Members', value: stats.member, color: 'bg-green-100 text-green-800' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {cards.map((c) => (
              <div key={c.label} className={`rounded-xl p-5 ${c.color}`}>
                <p className="text-3xl font-bold">{c.value}</p>
                <p className="text-sm mt-1">{c.label}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 flex gap-4 flex-wrap">
          <a href="/admin/users" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">
            Manage Users
          </a>
          <a href="/admin/import" className="bg-white border border-indigo-400 text-indigo-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-50 transition">
            Import Students (CSV)
          </a>
        </div>
      </div>
    </div>
  )
}
