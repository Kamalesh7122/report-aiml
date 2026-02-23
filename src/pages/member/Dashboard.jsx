import { useEffect, useState } from 'react'
import { getProfilesByRole } from '../../api/profiles'
import { requestJoin, getMyMembership } from '../../api/teams'
import { getEntriesByUser, addEntry } from '../../api/progress'
import { getSuggestionsForTarget } from '../../api/suggestions'
import { useAuth } from '../../context/AuthContext'
import Navbar from '../../components/Navbar'
import ProgressCard from '../../components/ProgressCard'

export default function MemberDashboard() {
  const { profile } = useAuth()
  const [membership, setMembership] = useState(null)
  const [leaders, setLeaders] = useState([])
  const [entries, setEntries] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(null)
  const [joinError, setJoinError] = useState('')

  // Progress form
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const load = async () => {
    const [{ data: mem }, { data: l }, { data: e }, { data: s }] = await Promise.all([
      getMyMembership(profile.id),
      getProfilesByRole('team_leader'),
      getEntriesByUser(profile.id),
      getSuggestionsForTarget(profile.id),
    ])
    setMembership(mem ?? null)
    setLeaders(l ?? [])
    setEntries(e ?? [])
    setSuggestions(s ?? [])
    setLoading(false)
  }

  useEffect(() => { if (profile) load() }, [profile])

  const handleJoin = async (leaderId) => {
    setJoinError('')
    setJoining(leaderId)
    const { error } = await requestJoin(profile.id, leaderId)
    if (error) setJoinError(error.message)
    else await load()
    setJoining(null)
  }

  const handleSubmitProgress = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    setSubmitting(true)
    await addEntry(profile.id, title.trim(), description.trim(), false)
    setTitle('')
    setDescription('')
    await load()
    setSubmitting(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto p-6 space-y-8">
        <h1 className="text-2xl font-bold text-gray-800">My Dashboard</h1>

        {/* Membership Status */}
        <section className="bg-white rounded-xl shadow p-5">
          <h2 className="text-lg font-semibold text-gray-700 mb-3">Team Membership</h2>
          {loading ? (
            <p className="text-gray-500 text-sm">Loading...</p>
          ) : membership ? (
            <div className={`rounded-lg px-4 py-3 text-sm ${
              membership.status === 'active' ? 'bg-green-50 border border-green-300 text-green-800' :
              membership.status === 'pending' ? 'bg-yellow-50 border border-yellow-300 text-yellow-800' :
              'bg-red-50 border border-red-300 text-red-800'
            }`}>
              {membership.status === 'active' && (
                <>✅ You are in <strong>{membership.leader?.name}</strong>&apos;s team.</>
              )}
              {membership.status === 'pending' && (
                <>⏳ Join request to <strong>{membership.leader?.name}</strong> is pending approval.</>
              )}
              {membership.status === 'removed' && (
                <>❌ You were removed from <strong>{membership.leader?.name}</strong>&apos;s team. You can join a new leader.</>
              )}
            </div>
          ) : (
            <>
              <p className="text-gray-500 text-sm mb-4">You haven&apos;t joined a team yet. Choose a leader:</p>
              {joinError && <p className="text-red-500 text-sm mb-2">{joinError}</p>}
              <div className="space-y-2">
                {leaders.length === 0 && <p className="text-gray-400 text-sm">No team leaders available yet.</p>}
                {leaders.map((l) => (
                  <div key={l.id} className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-2 text-sm">
                    <span className="font-medium">{l.name} <span className="text-gray-400">({l.rollno})</span></span>
                    <button
                      onClick={() => handleJoin(l.id)}
                      disabled={joining === l.id}
                      className="bg-indigo-600 text-white px-3 py-1 rounded text-xs hover:bg-indigo-700 transition disabled:opacity-50"
                    >
                      {joining === l.id ? 'Requesting...' : 'Join'}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* Progress Entry Form */}
        <section className="bg-white rounded-xl shadow p-5">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Log Progress</h2>
          <form onSubmit={handleSubmitProgress} className="space-y-3 mb-5">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Completed React Basics, Learned Math behind AI..."
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              required
            />
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional: add more details about what you learned..."
              rows={2}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Progress'}
            </button>
          </form>

          <div className="space-y-3">
            {entries.length === 0 && <p className="text-gray-400 text-sm">No progress entries yet. Start logging!</p>}
            {entries.map((e) => <ProgressCard key={e.id} entry={e} />)}
          </div>
        </section>

        {/* Suggestions from Staff */}
        {suggestions.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-700 mb-3">Suggestions for You</h2>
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
