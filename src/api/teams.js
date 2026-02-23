import { supabase } from '../lib/supabaseClient'

/** Member sends a join request to a leader */
export const requestJoin = (memberId, leaderId) =>
  supabase.from('team_memberships').insert({ member_id: memberId, leader_id: leaderId, status: 'pending' })

/** Leader fetches their team (all statuses) */
export const getMyTeam = (leaderId) =>
  supabase
    .from('team_memberships')
    .select('*, member:member_id(id, name, rollno, email)')
    .eq('leader_id', leaderId)
    .order('created_at', { ascending: false })

/** Member fetches their current membership */
export const getMyMembership = (memberId) =>
  supabase
    .from('team_memberships')
    .select('*, leader:leader_id(id, name)')
    .eq('member_id', memberId)
    .single()

/** Leader approves or removes a membership */
export const updateMembership = (id, status) =>
  supabase.from('team_memberships').update({ status }).eq('id', id)

/** Staff / Admin: get all memberships */
export const getAllMemberships = () =>
  supabase
    .from('team_memberships')
    .select('*, member:member_id(id, name, rollno), leader:leader_id(id, name)')
    .order('created_at', { ascending: false })
