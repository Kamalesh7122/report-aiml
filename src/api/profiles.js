import { supabase } from '../lib/supabaseClient'

export const getProfile = (id) =>
  supabase.from('profiles').select('*').eq('id', id).single()

export const getAllProfiles = () =>
  supabase.from('profiles').select('*').order('name')

export const getProfilesByRole = (role) =>
  supabase.from('profiles').select('*').eq('role', role).order('name')

export const updateRole = (id, role) =>
  supabase.from('profiles').update({ role }).eq('id', id)

export const deleteProfile = async (id) => {
  // Deleting from auth.users cascades to profiles via FK
  return supabase.rpc('admin_delete_user', { user_id: id })
}
