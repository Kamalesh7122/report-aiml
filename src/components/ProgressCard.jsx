/** Reusable card for displaying a progress entry */
export default function ProgressCard({ entry, onApprove, onReject }) {
  const statusColor = {
    pending: 'bg-yellow-50 border-yellow-300',
    approved: 'bg-green-50 border-green-300',
    rejected: 'bg-red-50 border-red-300',
  }

  return (
    <div className={`border rounded-lg p-4 ${statusColor[entry.status] ?? 'border-gray-200'}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-gray-800">{entry.title}</p>
          {entry.description && (
            <p className="text-sm text-gray-600 mt-1">{entry.description}</p>
          )}
          <p className="text-xs text-gray-400 mt-2">
            {new Date(entry.created_at).toLocaleDateString()}
          </p>
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize
          ${entry.status === 'approved' ? 'bg-green-200 text-green-800' :
            entry.status === 'rejected' ? 'bg-red-200 text-red-800' :
            'bg-yellow-200 text-yellow-800'}`}>
          {entry.status}
        </span>
      </div>

      {/* Action buttons shown to leader when entry is pending */}
      {entry.status === 'pending' && (onApprove || onReject) && (
        <div className="flex gap-2 mt-3">
          {onApprove && (
            <button
              onClick={() => onApprove(entry.id)}
              className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition"
            >
              Approve
            </button>
          )}
          {onReject && (
            <button
              onClick={() => onReject(entry.id)}
              className="text-xs bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
            >
              Reject
            </button>
          )}
        </div>
      )}
    </div>
  )
}
