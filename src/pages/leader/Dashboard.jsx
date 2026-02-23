import { useEffect, useState } from 'react'
import { getMyTeam, updateMembership } from '../../api/teams'
import { getEntriesByUser, reviewEntry, addEntry } from '../../api/progress'
import { getSuggestionsForTarget } from '../../api/suggestions'
import { useAuth } from '../../context/AuthContext'
import Navbar from '../../components/Navbar'
import ProgressCard from '../../components/ProgressCard'

export default function LeaderDashboard() {
  const { profile } = useAuth()
  const [team, setTeam] = useState([])
  const [myEntries, setMyEntries] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)

  // New own progress form
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const load = async () => {
    const [{ data: t }, { data: e }, { data: s }] = await Promise.all([
      getMyTeam(profile.id),
      getEntriesByUser(profile.id),
      getSuggestionsForTarget(profile.id),
    ])
    setTeam(t ?? [])
    setMyEntries(e ?? [])
    setSuggestions(s ?? [])
    setLoading(false)
  }

  useEffect(() => { if (profile) load() }, [profile])

  const handleMembership = async (id, status) => {
    await updateMembership(id, status)
    await load()
  }

  const handleReview = async (entryId, status) => {
    await reviewEntry(entryId, status, profile.id)
    await load()
  }

  const handleSubmitOwn = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    setSubmitting(true)
    // Leaders' own progress is auto-approved
    await addEntry(profile.id, title.trim(), description.trim(), true)
    setTitle('')
    setDescription('')
    await load()
    setSubmitting(false)
  }

  const activeMembers = team.filter((t) => t.status === 'active')
  const pendingMembers = team.filter((t) => t.status === 'pending')

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto p-6 space-y-8">
        <h1 className="text-2xl font-bold text-gray-800">Leader Dashboard</h1>

        {/* Pending Requests */}
        {pendingMembers.length > 0 && (
          <section className="bg-yellow-50 border border-yellow-300 rounded-xl p-5">
            <h2 className="font-semibold text-yellow-800 mb-3">Pending Join Requests ({pendingMembers.length})</h2>
            <div className="space-y-2">
              {pendingMembers.map((m) => (
                <div key={m.id} className="flex items-center justify-between bg-white border border-yellow-200 rounded-lg px-4 py-2 text-sm">
                  <span>{m.member?.name} <span className="text-gray-400">({m.member?.rollno})</span></span>
                  <div className="flex gap-2">
                    <button onClick={() => handleMembership(m.id, 'active')} className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 transition">
                      Approve
                    </button>
                    <button onClick={() => handleMembership(m.id, 'removed')} className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600 transition">
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Active Team */}
        <section>
          <h2 className="text-lg font-semibold text-gray-700 mb-3">My Team ({activeMembers.length} members)</h2>
          {loading ? <p className="text-gray-500 text-sm">Loading...</p> : (
            <div className="space-y-4">
              {activeMembers.length === 0 && <p className="text-gray-400 text-sm">No active members yet.</p>}
              {activeMembers.map((m) => (
                <MemberProgressSection
                  key={m.id}
                  member={m.member}
                  membershipId={m.id}
                  leaderId={profile.id}
                  onReview={handleReview}
                  onRemove={() => handleMembership(m.id, 'removed')}
                />
              ))}
            </div>
          )}
        </section>

        {/* Own Progress */}
        <section className="bg-white rounded-xl shadow p-5">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">My Progress</h2>

          <form onSubmit={handleSubmitOwn} className="space-y-3 mb-5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Completed Advanced NLP chapter"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              required
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional details..."
              rows={2}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {submitting ? 'Adding...' : 'Add Progress'}
            </button>
          </form>

          <div className="space-y-3">
            {myEntries.length === 0 && <p className="text-gray-400 text-sm">No progress entries yet.</p>}
            {myEntries.map((e) => <ProgressCard key={e.id} entry={e} />)}
          </div>
        </section>

        {/* Suggestions from Staff */}
        {suggestions.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-700 mb-3">Suggestions from Staff</h2>
            <div className="space-y-2">
              {suggestions.map((s) => (
                <div key={s.id} className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                  <p className="text-blue-400 text-xs mb-1">{s.staff?.name} · {new Date(s.created_at).toLocaleDateString()}</p>
                  <p className="text-gray-800">{s.content}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

/** Sub-component: shows a member's progress entries with approve/reject actions */
function MemberProgressSection({ member, membershipId, onReview, onRemove }) {
  const [entries, setEntries] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setLoading(true)
    const { data } = await getEntriesByUser(member.id)
    setEntries(data ?? [])
    setLoading(false)
  }

  useEffect(() => { if (open) load() }, [open])

  const handleReview = async (entryId, status) => {
    await onReview(entryId, status)
    await load()
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50"
        onClick={() => setOpen((v) => !v)}
      >
        <div>
          <span className="font-medium text-gray-800">{member?.name}</span>
          <span className="text-gray-400 text-sm ml-2">({member?.rollno})</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={(e) => { e.stopPropagation(); onRemove() }}
            className="text-xs text-red-500 hover:underline"
          >
            Remove
          </button>
          <span className="text-gray-400 text-xs">{open ? '▲' : '▼'}</span>
        </div>
      </div>

      {open && (
        <div className="border-t border-gray-100 px-4 py-3 space-y-3">
          {loading && <p className="text-gray-400 text-sm">Loading...</p>}
          {!loading && entries.length === 0 && <p className="text-gray-400 text-sm">No progress entries.</p>}
          {entries.map((e) => (
            <ProgressCard
              key={e.id}
              entry={e}
              onApprove={(id) => handleReview(id, 'approved')}
              onReject={(id) => handleReview(id, 'rejected')}
            />
          ))}
        </div>
      )}
    </div>
  )
}
