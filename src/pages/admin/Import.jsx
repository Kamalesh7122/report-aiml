import { useState } from 'react'
import { supabaseAdmin } from '../../lib/supabaseClient'
import Navbar from '../../components/Navbar'

function parseCSV(text) {
  const [headerLine, ...rows] = text.trim().split('\n')
  const headers = headerLine.split(',').map((h) => h.trim().toLowerCase())
  // Normalize header aliases → canonical field names
  const ALIASES = { reg_no: 'rollno', roll_no: 'rollno', 'roll no': 'rollno', regno: 'rollno', roll_number: 'rollno' }
  const normalizedHeaders = headers.map((h) => ALIASES[h] ?? h)

  return rows
    .filter((r) => r.trim())
    .map((row) => {
      const values = row.split(',').map((v) => v.trim())
      return Object.fromEntries(normalizedHeaders.map((h, i) => [h, values[i] ?? '']))
    })
}

export default function AdminImport() {
  const [rows, setRows] = useState([])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const parsed = parseCSV(ev.target.result)
        setRows(parsed)
        setResults([])
        setError('')
      } catch {
        setError('Failed to parse CSV. Ensure format: rollno,name,email,dob')
      }
    }
    reader.readAsText(file)
  }

  const handleImport = async () => {
    if (!supabaseAdmin) {
      setError('Admin client not configured. Add VITE_SUPABASE_SERVICE_ROLE_KEY to .env')
      return
    }
    setLoading(true)
    const out = []
    for (const row of rows) {
      const { error: err } = await supabaseAdmin.auth.admin.createUser({
        email: row.email,
        password: row.dob,
        email_confirm: true,
        user_metadata: { name: row.name, rollno: row.rollno, dob: row.dob },
      })
      out.push({ email: row.email, name: row.name, status: err ? `Error: ${err.message}` : 'Created' })
    }
    setResults(out)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Import Students from CSV</h1>
        <p className="text-gray-500 text-sm mb-6">
          Expected columns: <code className="bg-gray-100 px-1 rounded">rollno,name,email,dob</code>. Date of birth (YYYY-MM-DD) will be used as the initial password.
        </p>

        <input
          type="file"
          accept=".csv"
          onChange={handleFile}
          className="mb-4 block text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
        />

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        {rows.length > 0 && (
          <>
            <p className="text-sm text-gray-600 mb-3">{rows.length} student(s) ready to import.</p>
            <div className="overflow-x-auto bg-white rounded-xl shadow mb-4">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3 text-left">Roll No</th>
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Email</th>
                    <th className="px-4 py-3 text-left">DOB (Password)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.map((r, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-4 py-2">{r.rollno}</td>
                      <td className="px-4 py-2">{r.name}</td>
                      <td className="px-4 py-2 text-gray-500">{r.email}</td>
                      <td className="px-4 py-2 text-gray-400">{r.dob}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              onClick={handleImport}
              disabled={loading}
              className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {loading ? 'Importing...' : 'Import All'}
            </button>
          </>
        )}

        {results.length > 0 && (
          <div className="mt-6">
            <h2 className="font-semibold text-gray-700 mb-2">Import Results</h2>
            <div className="space-y-1">
              {results.map((r, i) => (
                <div key={i} className={`text-sm px-3 py-1 rounded ${r.status === 'Created' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                  {r.name} ({r.email}) — {r.status}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
