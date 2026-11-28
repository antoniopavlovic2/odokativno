export function getPlayerTitle(level) {

  const value = Number(level)

  if (value >= 100) return 'Kralj odokativnog'

  if (value >= 75) return 'Fenomen'

  if (value >= 50) return 'Legenda'

  if (value >= 40) return 'Brojčani genij'

  if (value >= 30) return 'Ekspert'

  if (value >= 20) return 'Majstor procjene'

  if (value >= 15) return 'Odokativac'

  if (value >= 10) return 'Procjenitelj'

  if (value >= 5) return 'Pogađač'

  return 'Početnik'
}