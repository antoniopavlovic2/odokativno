import { supabase }
  from '@/services/supabase'


async function rpc(name, params = {}) {

  if (!supabase) {

    throw new Error(
      'Supabase nije konfiguriran.'
    )

  }

  const { data, error } =
    await supabase.rpc(name, params)

  if (error) throw error

  return data

}


export async function getMyEquipment() {

  return rpc(
    'get_my_equipment'
  )

}


export async function setMyEquipment(
  itemType,
  itemCode = null
) {

  return rpc(

    'set_my_equipment',

    {

      p_item_type: itemType,

      p_item_code: itemCode,

    }

  )

}


const ERROR_MESSAGES = {

  authentication_required:
    'Prijavi se kako bi uredio svoj izgled.',

  profile_required:
    'Prvo dovrši svoj korisnički profil.',

  invalid_equipment_type:
    'Nepoznata vrsta predmeta.',

  item_not_owned:
    'Ne posjeduješ ovaj predmet.',

  equipment_type_mismatch:
    'Predmet ne odgovara odabranoj kategoriji.',

  busy:
    'Pričekaj završetak prethodne radnje.',

}


export function getEquipmentError(error) {

  return ERROR_MESSAGES[error?.message] ||

    'Promjena izgleda nije potvrđena. ' +
    'Osvježi inventar i pokušaj ponovno.'

}

export async function getPublicPlayerAppearances(
  usernames
) {

  const names = [...new Set(

    (usernames || [])

      .filter(name => typeof name === 'string')

      .map(name => name.trim().toLowerCase())

      .filter(name => name.length > 0)

  )]


  if (!names.length) return {}


  const result = Object.create(null)


  // Maximum 100 usernames per request.

  for (let i = 0; i < names.length; i += 100) {

    const data = await rpc(

      'get_public_player_appearances',

      {

        p_usernames: names.slice(i, i + 100),

      }

    )

    Object.assign(result, data || {})

  }


  return result

}