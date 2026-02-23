import { supabase } from '../lib/supabaseClient'

export const addSuggestion = (staffId, targetType, targetId, content) =>
  supabase.from('suggestions').insert({ staff_id: staffId, target_type: targetType, target_id: targetId, content })

export const getSuggestionsForTarget = (targetId) =>
  supabase
    .from('suggestions')
    .select('*, staff:staff_id(id, name)')
    .eq('target_id', targetId)
    .order('created_at', { ascending: false })

export const getAllSuggestions = () =>
  supabase
    .from('suggestions')
    .select('*, staff:staff_id(id, name), target:target_id(id, name)')
    .order('created_at', { ascending: false })
