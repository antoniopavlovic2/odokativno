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

// PROVJERA I OTKLJUČAVANJE

export async function syncMyAchievements() {
  const data = await rpc(
    'sync_my_achievements'
  )

  return Number(data || 0)
}

// VLASTITA KOLEKCIJA

export async function getMyAchievements() {
  return await rpc(
    'get_my_achievements'
  )
}

// JAVNA KOLEKCIJA

export async function getPublicPlayerAchievements(
  username
) {
  if (
    typeof username !== 'string' ||
    !username.trim()
  ) {
    return null
  }

  return await rpc(
    'get_public_player_achievements',
    {
      p_username: username.trim(),
    }
  )
}// NEVIĐENO POSTIGNUĆE

export async function getMyPendingAchievement() {

  const data = await rpc(
    'get_my_pending_achievement'
  )

  return data || null
}


// POTVRDA PREGLEDA

export async function acknowledgeAchievement(code) {

  if (!code) {
    throw new Error(
      'Nedostaje oznaka postignuća.'
    )
  }

  const data = await rpc(
    'acknowledge_achievement',
    {
      p_code: code,
    }
  )

  if (data !== true) {
    throw new Error(
      'Potvrda postignuća nije uspjela.'
    )
  }

  return true
}

// =========================================
// CACHE JAVNIH POSTIGNUĆA
// =========================================

const ACHIEVEMENT_CACHE_TTL = 30000

const ACHIEVEMENT_CACHE_LIMIT = 100

const achievementCache = new Map()

const pendingAchievementRequests = new Map()

export async function getCachedPublicPlayerAchievements(
  username
) {

  if (
    typeof username !== 'string' ||
    !username.trim()
  ) {
    return null
  }

  const key = username.trim().toLowerCase()

  const cached = achievementCache.get(key)

  // VRAĆAMO VAŽEĆE PODATKE IZ CACHEA

  if (
    cached &&
    Date.now() - cached.timestamp <
      ACHIEVEMENT_CACHE_TTL
  ) {
    return cached.data
  }

  achievementCache.delete(key)

  // SPRJEČAVAMO ISTOVREMENE DUPLE ZAHTJEVE

  if (pendingAchievementRequests.has(key)) {

    return pendingAchievementRequests.get(key)

  }

  const request = getPublicPlayerAchievements(
    username.trim()
  )

    .then(data => {

      if (data && Array.isArray(data.items)) {

        // OGRANIČAVAMO VELIČINU CACHEA

        if (
          achievementCache.size >=
          ACHIEVEMENT_CACHE_LIMIT
        ) {

          const oldestKey =
            achievementCache.keys().next().value

          achievementCache.delete(oldestKey)

        }

        achievementCache.set(key, {

          data,

          timestamp: Date.now(),

        })

      }

      return data

    })

    .finally(() => {

      pendingAchievementRequests.delete(key)

    })

  pendingAchievementRequests.set(key, request)

  return request

}