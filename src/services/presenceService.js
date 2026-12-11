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
// JAVLJANJE PRISUTNOSTI
// =========================================

export async function pingPresence(activity = 'idle') {

  return request('presence_ping', {
    p_activity: activity,
  })
}

// =========================================
// PRIJATELJI S PRISUTNOŠĆU
// =========================================

export async function getFriendsOverview() {

  let data
  try {
    data = await request('list_friends_with_presence')
  } catch (error) {
    // Starija baza tijekom objave aplikacije.
    if (error.code !== 'PGRST202') throw error
    data = await request('list_friends_overview')
  }

  return (data || []).map(row => ({
    username: row.username,
    ...friendPresence(row),
  }))
}

export function friendPresence(row) {
  const online = Boolean(row.online)
  const inParty = online && row.activity === 'party' && Boolean(row.in_party)
  const inGame = online && row.activity === 'game'
  return { online, inParty, activity: inGame ? 'game' : inParty ? 'party' : 'idle' }
}

export function presenceLabel(friend) {
  if (friend.online == null) return 'Status nedostupan'
  if (!friend.online) return 'Offline'
  if (friend.activity === 'game') return 'U igri'
  if (friend.inParty) return 'U partyju'
  return 'Online'
}
