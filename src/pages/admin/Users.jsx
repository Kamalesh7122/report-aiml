import { useEffect, useState } from 'react'
import { getAllProfiles, updateRole } from '../../api/profiles'
import { supabaseAdmin } from '../../lib/supabaseClient'
import Navbar from '../../components/Navbar'
import RoleBadge from '../../components/RoleBadge'

const ROLES = ['admin', 'staff', 'team_leader', 'team_member']

const EMPTY_FORM = { name: '', email: '', rollno: '', dob: '', role: 'team_member', password: '' }

function CreateUserModal({ onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [useCustomPassword, setUseCustomPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!supabaseAdmin) {
      setError('Admin client not configured. Add VITE_SUPABASE_SERVICE_ROLE_KEY to .env')
      return
    }
    const password = useCustomPassword ? form.password : form.dob
    if (!password) {
      setError('Password is required. Provide DOB or a custom password.')
      return
    }
    setSubmitting(true)
    const { error: err } = await supabaseAdmin.auth.admin.createUser({
      email: form.email,
      password,
      email_confirm: true,
      user_metadata: { name: form.name, rollno: form.rollno, dob: form.dob },
    })
    if (err) {
      setError(err.message)
      setSubmitting(false)
      return
    }
    // If role isn't team_member, update it after profile is auto-created
    if (form.role !== 'team_member') {
      // Brief wait for the DB trigger to create the profile row
      await new Promise((r) => setTimeout(r, 800))
      const { data: allProfiles } = await getAllProfiles()
      const created = allProfiles?.find((p) => p.email === form.email)
      if (created) await updateRole(created.id, form.role)
    }
    setSubmitting(false)
    onCreated()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl font-bold"
        >
          ×
        </button>
        <h2 className="text-lg font-bold text-gray-800 mb-4">Create New User</h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={set('name')}
                placeholder="Jane Doe"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Roll No</label>
              <input
                value={form.rollno}
                onChange={set('rollno')}
                placeholder="CSE001"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={set('email')}
              placeholder="jane@example.com"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Date of Birth (YYYY-MM-DD)</label>
            <input
              type="date"
              value={form.dob}
              onChange={set('dob')}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <p className="text-xs text-gray-400 mt-1">Used as password unless overridden below.</p>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="customPwd"
              type="checkbox"
              checked={useCustomPassword}
              onChange={(e) => setUseCustomPassword(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="customPwd" className="text-xs text-gray-600">Set a custom password instead</label>
          </div>

          {useCustomPassword && (
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Custom Password *</label>
              <input
                type="password"
                value={form.password}
                onChange={set('password')}
                placeholder="Min 6 characters"
                minLength={6}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-gray-600 mb-1 block">Role</label>
            <select
              value={form.role}
              onChange={set('role')}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            >
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create User'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 text-gray-600 py-2 rounded-lg text-sm hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminUsers() {
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(null)
  const [error, setError] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  const load = async () => {
    const { data } = await getAllProfiles()
    setProfiles(data ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleRoleChange = async (id, newRole) => {
    setSaving(id)
    setError('')
    const { error: err } = await updateRole(id, newRole)
    if (err) setError(err.message)
    else await load()
    setSaving(null)
  }

  const handleCreated = async () => {
    setShowCreate(false)
    setSuccessMsg('User created successfully!')
    await load()
    setTimeout(() => setSuccessMsg(''), 3000)
  }

  const filtered = profiles.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.email?.toLowerCase().includes(search.toLowerCase()) ||
      p.rollno?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      {showCreate && <CreateUserModal onClose={() => setShowCreate(false)} onCreated={handleCreated} />}

      <div className="max-w-5xl mx-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
          <button
            onClick={() => setShowCreate(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
          >
            + Create User
          </button>
        </div>

        <input
          type="text"
          placeholder="Search by name, email, or roll no..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />

        {successMsg && <p className="text-green-600 text-sm mb-3">{successMsg}</p>}
        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl shadow">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 text-left">Roll No</th>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Email</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-left">Change Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{p.rollno ?? '—'}</td>
                    <td className="px-4 py-3 font-medium">{p.name}</td>
                    <td className="px-4 py-3 text-gray-500">{p.email}</td>
                    <td className="px-4 py-3"><RoleBadge role={p.role} /></td>
                    <td className="px-4 py-3">
                      <select
                        value={p.role}
                        disabled={saving === p.id}
                        onChange={(e) => handleRoleChange(p.id, e.target.value)}
                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-gray-400">No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
