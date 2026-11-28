export const SHOP_ANIMATIONS = {

  common: {
    color: '#D4D4D8',
    particles: 0,
    duration: 650,
    rings: 0,
    sound: 'purchase',
  },

  uncommon: {
    color: '#4ADE80',
    particles: 12,
    duration: 850,
    rings: 0,
    sound: 'unlock',
  },

  rare: {
    color: '#60A5FA',
    particles: 20,
    duration: 1100,
    rings: 1,
    sound: 'unlock',
  },

  epic: {
    color: '#C084FC',
    particles: 28,
    duration: 1400,
    rings: 1,
    sound: 'milestone',
  },

  legendary: {
    color: '#FACC15',
    particles: 40,
    duration: 1700,
    rings: 2,
    sound: 'milestone',
  },

  mythic: {
    color: '#FB7185',
    particles: 56,
    duration: 2100,
    rings: 3,
    sound: 'levelUp',
  },

}


export function getShopAnimation(rarity) {

  return SHOP_ANIMATIONS[rarity] ||
    SHOP_ANIMATIONS.common

}