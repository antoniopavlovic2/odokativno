export const SOLID_BANNER_COLORS = Object.freeze({

  solid_graphite: '#242424',
  solid_cream: '#F8F6ED',
  solid_yellow: '#FACC15',
  solid_forest: '#166534',

  solid_ocean: '#1D4ED8',
  solid_cherry: '#BE123C',
  solid_lavender: '#A78BFA',
  solid_peach: '#FDBA74',

  solid_midnight: '#172554',
  solid_rose: '#F472B6',
  solid_mint: '#6EE7B7',
  solid_burgundy: '#701A35',

})


export function getSolidBannerColor(banner) {

  if (banner?.collectionKey !== 'solid_colors') {

    return null

  }

  const styleKey = banner.styleKey

  if (!Object.prototype.hasOwnProperty.call(
    SOLID_BANNER_COLORS,
    styleKey
  )) {

    return null

  }

  return SOLID_BANNER_COLORS[styleKey]

}


export const CSS_ANIMATED_BANNER_STYLES = Object.freeze([
  'animated_aurora_flow',
  'animated_soft_waves',
  'animated_neon_flow',
  'animated_pastel_shift',
  'animated_silk',
  'animated_rain',
  'animated_floating_lights',
  'animated_gradient',
])


export function getAnimatedBannerStyle(banner) {

  if (banner?.collectionKey !== 'animated') {

    return null

  }

  return CSS_ANIMATED_BANNER_STYLES.includes(banner.styleKey)
    ? banner.styleKey
    : null

}
