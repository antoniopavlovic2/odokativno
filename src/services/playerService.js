
import { supabase } from '@/services/supabase'

// =========================================
// POSTAVKE CACHEA
// =========================================

const CACHE_TTL = 30 * 1000

const CACHE_MAX_SIZE = 100

const profileCache = new Map()

const pendingRequests = new Map()

// =========================================
// DOHVAT JAVNOG PROFILA
// =========================================

export async function getPublicPlayerProfile(
  username
) {

  if (!supabase) {
    throw new Error(
      'Supabase nije konfiguriran.'
    )
  }

  if (
    typeof username !== 'string' ||
    !username.trim()
  ) {
    return null
  }

  const { data, error } = await supabase.rpc(

    'get_public_player_profile',

    {
      p_username: username.trim(),
    }

  )

  if (error) throw error

  return data || null
}

// =========================================
// DOHVAT PROFILA S CACHEOM
// =========================================

export async function getCachedPublicPlayerProfile(
  username
) {

  if (
    typeof username !== 'string' ||
    !username.trim()
  ) {
    return null
  }

  const key = username.trim().toLowerCase()

  const cached = profileCache.get(key)

  // Vraćamo podatke ako cache još vrijedi.

  if (
    cached &&
    cached.expiresAt > Date.now()
  ) {

    return cached.data

  }

  profileCache.delete(key)

  // Sprječavamo istovremene duple zahtjeve.

  if (pendingRequests.has(key)) {

    return pendingRequests.get(key)

  }

  const request = getPublicPlayerProfile(username)

    .then(data => {

      if (data) {

        // Ograničavamo veličinu cachea.

        while (
          profileCache.size >= CACHE_MAX_SIZE
        ) {

          const oldestKey =
            profileCache.keys().next().value

          profileCache.delete(oldestKey)

        }

        profileCache.set(key, {

          data,

          expiresAt:
            Date.now() + CACHE_TTL,

        })

      }

      return data

    })

    .finally(() => {

      pendingRequests.delete(key)

    })

  pendingRequests.set(key, request)

  return request
}
