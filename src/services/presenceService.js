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

  const data = await request(
    'list_friends_overview'
  )

  return (data || []).map(row => ({

    username: row.username,
    since: row.friends_since,

    online: Boolean(row.online),
    activity: row.activity || 'idle',
    inParty: Boolean(row.in_party),
  }))
}

export function presenceLabel(friend) {
  if (friend.online == null) return 'Status nedostupan'
  if (!friend.online) return 'Offline'
  if (friend.activity === 'game') return 'U igri'
  if (friend.inParty || friend.activity === 'party') return 'U partyju'
  return 'Online'
}
