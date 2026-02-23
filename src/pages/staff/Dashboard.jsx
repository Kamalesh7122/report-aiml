import { useEffect, useState } from 'react'
import { getAllEntries } from '../../api/progress'
import { getAllSuggestions, addSuggestion } from '../../api/suggestions'
import { getProfilesByRole } from '../../api/profiles'
import { useAuth } from '../../context/AuthContext'
import Navbar from '../../components/Navbar'
import ProgressCard from '../../components/ProgressCard'

export default function StaffDashboard() {
  const { profile } = useAuth()
  const [entries, setEntries] = useState([])
  const [suggestions, setSuggestions] = useState([])
  const [leaders, setLeaders] = useState([])
  const [loading, setLoading] = useState(true)

  // Suggestion form state
  const [targetType, setTargetType] = useState('member')
  const [targetId, setTargetId] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [members, setMembers] = useState([])

  const load = async () => {
    const [{ data: e }, { data: s }, { data: l }, { data: m }] = await Promise.all([
      getAllEntries(),
      getAllSuggestions(),
      getProfilesByRole('team_leader'),
      getProfilesByRole('team_member'),
    ])
    setEntries(e ?? [])
    setSuggestions(s ?? [])
    setLeaders(l ?? [])
    setMembers(m ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSuggest = async (e) => {
    e.preventDefault()
    if (!targetId || !content.trim()) return
    setSubmitting(true)
    await addSuggestion(profile.id, targetType, targetId, content.trim())
    setContent('')
    setTargetId('')
    await load()
    setSubmitting(false)
  }

  const targets = targetType === 'member' ? members : leaders

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto p-6 space-y-8">
        <h1 className="text-2xl font-bold text-gray-800">Staff Dashboard</h1>

        {/* Quick Links */}
        <div className="flex gap-3 flex-wrap">
          <a href="/staff/leaders" className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition">
            Manage Leaders
          </a>
        </div>

        {/* Suggestion Form */}
        <section className="bg-white rounded-xl shadow p-5">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Write a Suggestion</h2>
          <form onSubmit={handleSuggest} className="space-y-3">
            <div className="flex gap-3">
              <select
                value={targetType}
                onChange={(e) => { setTargetType(e.target.value); setTargetId('') }}
                className="border border-gray-300 rounded px-3 py-2 text-sm"
              >
                <option value="member">For a Member</option>
                <option value="leader">For a Leader / Team</option>
              </select>
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm"
                required
              >
                <option value="">Select {targetType}...</option>
                {targets.map((t) => (
                  <option key={t.id} value={t.id}>{t.name} ({t.rollno})</option>
                ))}
              </select>
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your suggestion or feedback..."
              rows={3}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm resize-none"
              required
            />
            <button
              type="submit"
              disabled={submitting}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Suggestion'}
            </button>
          </form>
        </section>

        {/* All Progress Entries */}
        <section>
          <h2 className="text-lg font-semibold text-gray-700 mb-3">All Progress Entries ({entries.length})</h2>
          {loading ? <p className="text-gray-500 text-sm">Loading...</p> : (
            <div className="space-y-3">
              {entries.length === 0 && <p className="text-gray-400 text-sm">No entries yet.</p>}
              {entries.map((e) => (
                <div key={e.id}>
                  <p className="text-xs text-gray-400 mb-1">
                    {e.user?.name} ({e.user?.rollno})
                  </p>
                  <ProgressCard entry={e} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Suggestions Given */}
        <section>
          <h2 className="text-lg font-semibold text-gray-700 mb-3">Suggestions Given ({suggestions.length})</h2>
          {loading ? null : (
            <div className="space-y-2">
              {suggestions.length === 0 && <p className="text-gray-400 text-sm">No suggestions yet.</p>}
              {suggestions.map((s) => (
                <div key={s.id} className="bg-white border border-gray-200 rounded-lg p-3 text-sm">
                  <p className="text-gray-500 text-xs mb-1">
                    To: <strong>{s.target?.name}</strong> ({s.target_type}) · {new Date(s.created_at).toLocaleDateString()}
                  </p>
                  <p className="text-gray-800">{s.content}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
