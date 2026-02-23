const COLORS = {
  admin: 'bg-red-100 text-red-700',
  staff: 'bg-yellow-100 text-yellow-700',
  team_leader: 'bg-blue-100 text-blue-700',
  team_member: 'bg-green-100 text-green-700',
}

const LABELS = {
  admin: 'Admin',
  staff: 'Staff',
  team_leader: 'Team Leader',
  team_member: 'Member',
}

export default function RoleBadge({ role }) {
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${COLORS[role] ?? 'bg-gray-100 text-gray-600'}`}>
      {LABELS[role] ?? role}
    </span>
  )
}
