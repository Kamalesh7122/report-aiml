import { useEffect, useState } from 'react'
import { getProfilesByRole, updateRole } from '../../api/profiles'
import Navbar from '../../components/Navbar'
import RoleBadge from '../../components/RoleBadge'

export default function StaffLeaders() {
  const [members, setMembers] = useState([])
  const [leaders, setLeaders] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(null)
  const [error, setError] = useState('')

  const load = async () => {
    const [{ data: m }, { data: l }] = await Promise.all([
      getProfilesByRole('team_member'),
      getProfilesByRole('team_leader'),
    ])
    setMembers(m ?? [])
    setLeaders(l ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const promote = async (id) => {
    setSaving(id)
    const { error: err } = await updateRole(id, 'team_leader')
    if (err) setError(err.message)
    else await load()
    setSaving(null)
  }

  const demote = async (id) => {
    setSaving(id)
    const { error: err } = await updateRole(id, 'team_member')
    if (err) setError(err.message)
    else await load()
    setSaving(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        <h1 className="text-2xl font-bold text-gray-800">Manage Team Leaders</h1>
        {error && <p className="text-red-500 text-sm">{error}</p>}

        {/* Current Leaders */}
        <section>
          <h2 className="text-lg font-semibold text-gray-700 mb-3">Current Team Leaders ({leaders.length})</h2>
          {loading ? <p className="text-gray-500 text-sm">Loading...</p> : (
            <div className="bg-white rounded-xl shadow overflow-hidden">
              {leaders.length === 0 ? (
                <p className="text-gray-400 text-sm px-4 py-3">No team leaders yet.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3 text-left">Roll No</th>
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Email</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {leaders.map((l) => (
                      <tr key={l.id}>
                        <td className="px-4 py-2">{l.rollno}</td>
                        <td className="px-4 py-2 font-medium">{l.name}</td>
                        <td className="px-4 py-2 text-gray-500">{l.email}</td>
                        <td className="px-4 py-2">
                          <button
                            onClick={() => demote(l.id)}
                            disabled={saving === l.id}
                            className="text-xs bg-red-100 text-red-600 px-3 py-1 rounded hover:bg-red-200 transition disabled:opacity-50"
                          >
                            Demote to Member
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </section>

        {/* Promote Members */}
        <section>
          <h2 className="text-lg font-semibold text-gray-700 mb-3">Promote a Member to Team Leader</h2>
          {loading ? <p className="text-gray-500 text-sm">Loading...</p> : (
            <div className="bg-white rounded-xl shadow overflow-hidden">
              {members.length === 0 ? (
                <p className="text-gray-400 text-sm px-4 py-3">No members available.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3 text-left">Roll No</th>
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Email</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {members.map((m) => (
                      <tr key={m.id}>
                        <td className="px-4 py-2">{m.rollno}</td>
                        <td className="px-4 py-2 font-medium">{m.name}</td>
                        <td className="px-4 py-2 text-gray-500">{m.email}</td>
                        <td className="px-4 py-2">
                          <button
                            onClick={() => promote(m.id)}
                            disabled={saving === m.id}
                            className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-200 transition disabled:opacity-50"
                          >
                            {saving === m.id ? 'Saving...' : 'Make Leader'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
