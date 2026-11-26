import { assetResponse } from '../../../src/services/assetResponse.js'

export async function GET(_request, { params }) {
  const { subset } = await params
  const allowed = subset === 'latin' || subset === 'latin-ext' || subset === 'vietnamese'
  return assetResponse(allowed && `node_modules/@fontsource-variable/manrope/files/manrope-${subset}-wght-normal.woff2`, 'font/woff2')
}
