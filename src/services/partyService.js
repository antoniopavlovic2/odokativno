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
