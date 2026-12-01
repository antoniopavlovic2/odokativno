import { supabase } from '@/services/supabase'

function client() {

  if (!supabase) {
    throw new Error(
      'Veza sa Supabaseom nije konfigurirana.'
    )
  }

  return supabase
}

async function request(name, params = {}) {

  const { data, error } = await client()
    .rpc(name, params)

  if (error) throw error

  return data
}

// =========================================
// STATUS I BROJEVI
// =========================================

export async function getFriendStatus(username) {

  if (!username) return 'none'

  return request('friend_status_by_username', {
    p_username: username,
  })
}

export async function getFriendCounts(username) {

  if (!username) {
    return { friendCount: 0, mutualCount: 0 }
  }

  const data = await request(
    'friend_counts_by_username',
    {
      p_username: username,
    }
  )

  const row = Array.isArray(data) ? data[0] : data

  return {
    friendCount: Number(row?.friend_count) || 0,
    mutualCount: Number(row?.mutual_count) || 0,
  }
}

export async function getMyFriendCounts() {

  const data = await request('my_friend_counts')

  const row = Array.isArray(data) ? data[0] : data

  return {
    friendCount: Number(row?.friend_count) || 0,
    pendingCount: Number(row?.pending_count) || 0,
  }
}

// =========================================
// AKCIJE
// =========================================

export async function sendFriendRequest(username) {

  return request('send_friend_request', {
    p_username: username,
  })
}

export async function respondFriendRequest(
  friendshipId,
  accept
) {

  return request('respond_friend_request', {
    p_friendship_id: friendshipId,
    p_accept: accept,
  })
}

export async function removeFriend(username) {

  return request('remove_friend_by_username', {
    p_username: username,
  })
}

// =========================================
// POPISI
// =========================================

export async function listFriends(username) {

  const data = await request('list_friends', {
    p_username: username,
  })

  return (data || []).map(row => ({
    username: row.username,
    since: row.friends_since,
  }))
}

export async function listFriendRequests() {

  const data = await request('list_friend_requests')

  return (data || []).map(row => ({
    id: row.id,
    username: row.username,
    createdAt: row.created_at,
  }))
}

export async function searchPlayers(query) {

  const clean = String(query || '').trim()

  if (clean.length < 2) return []

  const data = await request('search_players', {
    p_query: clean,
  })

  return (data || []).map(row => ({
    username: row.username,
    status: row.friend_status,
  }))
}
