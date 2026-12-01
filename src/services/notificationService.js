import { supabase } from '@/services/supabase'

function client() {

  if (!supabase) {
    throw new Error(
      'Veza sa Supabaseom nije konfigurirana.'
    )
  }

  return supabase
}

// =========================================
// DOHVAT OBAVIJESTI
// =========================================

export async function getNotifications() {

  const { data, error } = await client()

    .from('notifications')
    .select(`
      id,
      title,
      body,
      level,
      created_at,
      reads:notification_reads (user_id)
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) throw error

  // RLS na notification_reads vraća
  // samo retke trenutnog igrača.

  return (data || []).map(row => ({
    id: row.id,
    title: row.title,
    body: row.body,
    level: row.level,
    createdAt: row.created_at,
    read:
      Array.isArray(row.reads) &&
      row.reads.length > 0,
  }))
}

// =========================================
// OZNAČAVANJE KAO PROČITANO
// =========================================

export async function markNotificationsRead(
  notificationIds,
  userId
) {

  if (!Array.isArray(notificationIds)) {
    return
  }

  if (!userId) {
    throw new Error(
      'Nedostaje korisnički račun.'
    )
  }

  const rows = notificationIds
    .filter(id => id !== null && id !== undefined)
    .map(id => ({
      notification_id: id,
      user_id: userId,
    }))

  if (!rows.length) return

  const { error } = await client()

    .from('notification_reads')
    .upsert(rows, {
      onConflict: 'notification_id,user_id',
      ignoreDuplicates: true,
    })

  if (error) throw error
}

// =========================================
// SLANJE (SAMO ADMIN)
// =========================================

export async function createNotification({
  title,
  body,
  level = 'info',
}) {

  const cleanTitle = String(title || '').trim()
  const cleanBody = String(body || '').trim()

  if (!cleanTitle) {
    throw new Error('Naslov je obavezan.')
  }

  if (!cleanBody) {
    throw new Error('Tekst obavijesti je obavezan.')
  }

  const { data, error } = await client()

    .from('notifications')
    .insert({
      title: cleanTitle,
      body: cleanBody,
      level,
    })
    .select('id, title, body, level, created_at')
    .single()

  if (error) throw error

  return data
}
