import {
  ACHIEVEMENT_RARITIES,
  getAchievementRarity,
} from '@/utils/achievementConfig'


// =========================================
// VRSTE PREDMETA
// =========================================

export const SHOP_ITEM_TYPES = {

  avatar: {

    label: 'Avatari',

    icon: 'mdi-account-circle-outline',

  },

  banner: {

    label: 'Banneri',

    icon: 'mdi-image-outline',

  },

  frame: {

    label: 'Okviri',

    icon: 'mdi-image-frame',

  },

  title: {

    label: 'Titule',

    icon: 'mdi-format-title',

  },

}


// =========================================
// KOLEKCIJE
// =========================================

export const SHOP_COLLECTIONS = {

  avatar: {

    meme: 'Meme Collection',

    pixel_art: 'Pixel Art',

    animals: 'Animal Kingdom',

    fantasy: 'Sci-Fi & Fantasy',

  },

    banner: {

    solid_colors: 'Solid Colors',

    pixel_art: 'Pixel Art',

    animated: 'Animated',

  },

  frame: {

    classic: 'Classic Collection',

    effects: 'Special Effects',

  },

  title: {},

}


// =========================================
// RIJETKOSTI
// =========================================

export const SHOP_RARITIES =
  ACHIEVEMENT_RARITIES


export function getShopRarity(rarity) {

  return getAchievementRarity(rarity)

}


// =========================================
// NAZIVI
// =========================================

export function getShopTypeLabel(type) {

  return SHOP_ITEM_TYPES[type]?.label || type

}


export function getCollectionLabel(
  type,
  collection
) {

  return (

    SHOP_COLLECTIONS[type]?.[collection] ||

    collection ||

    ''

  )

}


// =========================================
// PORUKE KUPOVINE
// =========================================

export const PURCHASE_MESSAGES = {

  purchased:
    'Predmet je uspješno kupljen!',

  authentication_required:
    'Prijavi se za kupovinu predmeta.',

  profile_required:
    'Prvo dovrši svoj korisnički profil.',

  item_not_found:
    'Predmet nije pronađen.',

  already_owned:
    'Već posjeduješ ovaj predmet.',

  item_unavailable:
    'Predmet više nije dostupan.',

  price_changed:
    'Cijena predmeta se promijenila.',

  insufficient_coins:
    'Nemaš dovoljno O-Coinsa.',

}


export function getPurchaseMessage(status) {

  return PURCHASE_MESSAGES[status] ||

    'Kupovinu trenutačno nije moguće izvršiti.'

}