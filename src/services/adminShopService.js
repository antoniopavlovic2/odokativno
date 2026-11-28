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


// ADMIN CATALOG

export async function getAdminShopCatalog() {

  const data = await rpc(
    'admin_get_shop_catalog'
  )

  if (!data || !Array.isArray(data.items)) {

    throw new Error(
      'Neispravni podaci kataloga.'
    )

  }

  return data

}


// UPDATE ITEM

export async function updateAdminShopItem(item) {

  return rpc(

    'admin_update_shop_item',

    {

      p_code: item.code,

      p_name: item.name,

      p_description: item.description || '',

      p_price: Number(item.price),

      p_is_active: !!item.isActive,

      p_is_featured: !!item.isFeatured,

      p_image_path: item.imagePath || null,

      p_image_source_url:
        item.imageSourceUrl || null,

      p_image_credit:
        item.imageCredit || null,

      p_image_license:
        item.imageLicense || null,

    }

  )

}


// ERROR MESSAGES

const ERROR_MESSAGES = {

  admin_required:
    'Nemaš administratorske ovlasti.',

  item_not_found:
    'Predmet nije pronađen.',

  invalid_name:
    'Naziv mora imati između 1 i 60 znakova.',

  invalid_description:
    'Opis može imati najviše 500 znakova.',

  invalid_price:
    'Cijena nije unutar dopuštenog raspona.',

  invalid_status:
    'Neispravan status predmeta.',

  invalid_image_metadata:
    'Podaci o slici nisu ispravni.',

  invalid_source_url:
    'Izvor mora biti valjana HTTPS adresa.',

  invalid_image_path:
    'R2 putanja ne odgovara kolekciji predmeta.',

  invalid_image_type:
    'Ova vrsta predmeta ne koristi slikovne assete.',

  asset_required:
    'Za aktivaciju su potrebni slika, autor, izvor i licenca.',

  featured_requires_active:
    'Istaknuti predmet mora biti aktivan.',

  owned_asset_required:
    'Nije moguće ukloniti sliku kupljenog predmeta.',

}


export function getAdminShopError(error) {

  return ERROR_MESSAGES[error?.message] ||

    'Radnju trenutačno nije moguće izvršiti.'

}