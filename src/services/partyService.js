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
// KATEGORIJE
// =========================================

export async function getPartyCategories() {

  const data = await request('party_categories')

  return (data || []).map(row => ({
    category: row.category,
    count: Number(row.question_count) || 0,
  }))
}

// =========================================
// SOBE
// =========================================

export async function createParty(
  categories,
  questionCount
) {

  return request('party_create', {
    p_categories: categories,
    p_question_count: questionCount,
  })
}

export async function joinParty(code) {

  return request('party_join', {
    p_code: code,
  })
}

export async function startParty(partyId) {

  return request('party_start', {
    p_party_id: partyId,
  })
}

export async function leaveParty(partyId) {

  return request('party_leave', {
    p_party_id: partyId,
  })
}

// =========================================
// POZIVI PRIJATELJA
// =========================================

export async function getPartyFriends(partyId) {

  const data = await request(
    'party_friends_overview',
    { p_party_id: partyId }
  )

  return (data || []).map(row => ({

    username: row.username,

    online: Boolean(row.online),
    activity: row.activity || 'idle',
    inParty: Boolean(row.in_party),

    inviteId: row.invite_id || null,
    inviteStatus: row.invite_status || '',
  }))
}

export async function invitePartyFriend(
  partyId,
  username
) {

  return request('party_invite', {
    p_party_id: partyId,
    p_username: username,
  })
}

export async function listPartyInvites() {

  const data = await request('list_party_invites')

  return (data || []).map(row => ({

    id: row.id,
    code: row.code,
    hostUsername: row.host_username,
    questionCount: Number(row.question_count) || 0,
    createdAt: row.created_at,
  }))
}

export async function respondPartyInvite(
  inviteId,
  accept
) {

  return request('party_invite_respond', {
    p_invite_id: inviteId,
    p_accept: accept,
  })
}

// =========================================
// STANJE I ODGOVORI
// =========================================

export async function getPartyState(partyId) {

  return request('party_state', {
    p_party_id: partyId,
  })
}

export async function submitPartyAnswer(
  partyId,
  position,
  answer
) {

  return request('party_submit_answer', {
    p_party_id: partyId,
    p_position: position,
    p_answer: answer,
  })
}
