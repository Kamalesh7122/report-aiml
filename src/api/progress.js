import { supabase } from '../lib/supabaseClient'

/** Submit a new progress entry */
export const addEntry = (userId, title, description, autoApprove = false) =>
  supabase.from('progress_entries').insert({
    user_id: userId,
    title,
    description,
    status: autoApprove ? 'approved' : 'pending',
  })

/** Get entries for a specific user */
export const getEntriesByUser = (userId) =>
  supabase
    .from('progress_entries')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

/** Leader: get pending entries for their team members */
export const getTeamPendingEntries = (memberIds) =>
  supabase
    .from('progress_entries')
    .select('*, user:user_id(id, name, rollno)')
    .in('user_id', memberIds)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

/** Get all entries for a list of users (staff overview) */
export const getEntriesByUsers = (userIds) =>
  supabase
    .from('progress_entries')
    .select('*, user:user_id(id, name, rollno)')
    .in('user_id', userIds)
    .order('created_at', { ascending: false })

/** Leader approves or rejects an entry */
export const reviewEntry = (id, status, reviewedBy) =>
  supabase
    .from('progress_entries')
    .update({ status, reviewed_by: reviewedBy })
    .eq('id', id)

/** Staff / Admin: get all entries */
export const getAllEntries = () =>
  supabase
    .from('progress_entries')
    .select('*, user:user_id(id, name, rollno)')
    .order('created_at', { ascending: false })
