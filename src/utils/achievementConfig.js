export const ACHIEVEMENT_RARITIES = {

  common: {
    label: 'Common',
    name: 'Obično',
    color: '#d4d4d8',
    rank: 1,
  },

  uncommon: {
    label: 'Uncommon',
    name: 'Neobično',
    color: '#86efac',
    rank: 2,
  },

  rare: {
    label: 'Rare',
    name: 'Rijetko',
    color: '#60a5fa',
    rank: 3,
  },

  epic: {
    label: 'Epic',
    name: 'Epsko',
    color: '#c084fc',
    rank: 4,
  },

  legendary: {
    label: 'Legendary',
    name: 'Legendarno',
    color: '#facc15',
    rank: 5,
  },

  mythic: {
    label: 'Mythic',
    name: 'Mitsko',
    color: '#fb7185',
    rank: 6,
  },

}

export const ACHIEVEMENT_CATEGORIES = {

  activity: 'Aktivnost',

  precision: 'Preciznost',

  consistency: 'Kontinuitet',

  competition: 'Natjecanje',

  progression: 'Napredovanje',

  economy: 'Ekonomija',

  secret: 'Tajna',

}

export function getAchievementRarity(rarity) {
  return ACHIEVEMENT_RARITIES[rarity] || {
    label: '???',
    name: 'Nepoznato',
    color: '#a1a1aa',
    rank: 0,
  }
}