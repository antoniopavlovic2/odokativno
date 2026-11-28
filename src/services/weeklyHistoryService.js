import { supabase } from '@/services/supabase'

async function rpc(name, params = {}) {

  if (!supabase) {
    throw new Error(
      'Supabase nije konfiguriran.'
    )
  }

  const { data, error } = await supabase.rpc(
    name,
    params
  )

  if (error) throw error

  return data
}

export async function getWeeklyLeagueHistory(
  limit = 10,
  offset = 0
) {

  return await rpc(
    'get_weekly_league_history',
    {
      p_limit: limit,
      p_offset: offset,
    }
  )
}

export async function getWeeklyLeagueResult(
  weekStart,
  limit = 50,
  offset = 0
) {

  return await rpc(
    'get_weekly_league_result',
    {
      p_week_start: weekStart,
      p_limit: limit,
      p_offset: offset,
    }
  )
}

export async function getPublicPlayerMedals(
  username
) {

  return await rpc(
    'get_public_player_medals',
    {
      p_username: username,
    }
  )
}