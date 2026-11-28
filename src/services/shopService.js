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


// =========================================
// KATALOG TRGOVINE
// =========================================

export async function getShopCatalog() {

  const data = await rpc(
    'get_shop_catalog'
  )

  if (!data || !Array.isArray(data.items)) {

    throw new Error(
      'Neispravni podaci trgovine.'
    )

  }

  return data

}


// =========================================
// INVENTAR
// =========================================

export async function getMyInventory() {

  const data = await rpc(
    'get_my_inventory'
  )

  if (!data) return null

  if (!Array.isArray(data.items)) {

    throw new Error(
      'Neispravni podaci inventara.'
    )

  }

  return data

}


// =========================================
// KUPOVINA PREDMETA
// =========================================

export async function purchaseShopItem(
  itemCode,
  expectedPrice
) {

  if (

    typeof itemCode !== 'string' ||

    !/^[a-z0-9_]+$/.test(itemCode)

  ) {

    throw new Error(
      'Neispravna oznaka predmeta.'
    )

  }

  if (

    !Number.isInteger(expectedPrice) ||

    expectedPrice <= 0

  ) {

    throw new Error(
      'Neispravna cijena predmeta.'
    )

  }


  const data = await rpc(

    'purchase_shop_item',

    {

      p_item_code: itemCode,

      p_expected_price: expectedPrice,

    }

  )


  if (
    !data ||
    typeof data.success !== 'boolean'
  ) {

    throw new Error(
      'Nije moguće potvrditi rezultat kupovine.'
    )

  }

  return data

}