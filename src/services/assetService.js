const ASSETS_BASE_URL = (
  process.env.VUE_APP_ASSETS_BASE_URL || ''
).trim().replace(/\/+$/, '')

export const isAssetsConfigured =
  /^https:\/\/[a-z0-9.-]+$/i.test(
    ASSETS_BASE_URL
  )

export function getAssetUrl(path) {

  if (
    !isAssetsConfigured ||
    typeof path !== 'string' ||
    !path.trim()
  ) {
    return ''
  }

  const cleanPath = path.trim()

  // Dopuštamo samo relativne putanje
  // do naših javnih asseta.

  const segments = cleanPath.split('/')

  const valid = segments.every(segment =>

    /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(
      segment
    )

  )

  if (!valid) return ''

  return (

    ASSETS_BASE_URL +

    '/' +

    segments.map(encodeURIComponent).join('/')

  )

}