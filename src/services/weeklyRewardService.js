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

// =========================================
// NEVIĐENA TJEDNA NAGRADA
// =========================================

export async function getMyPendingWeeklyReward() {

  const data = await rpc(
    'get_my_pending_weekly_reward'
  )

  return data || null
}

// =========================================
// POTVRDA PREGLEDA
// =========================================

export async function acknowledgeWeeklyReward(
  weekStart
) {

  if (!weekStart) {
    throw new Error(
      'Nedostaje datum tjedne lige.'
    )
  }

  const data = await rpc(

    'acknowledge_weekly_reward',

    {
      p_week_start: weekStart,
    }

  )

  if (data !== true) {

    throw new Error(
      'Potvrda pregleda nagrade nije uspjela.'
    )

  }

  return true
}