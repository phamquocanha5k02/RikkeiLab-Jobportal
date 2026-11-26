import { assetResponse } from '../../../../src/services/assetResponse.js'

export async function GET(_request, { params }) {
  const { asset } = await params
  const allowed = asset === 'api.js' || asset === 'session.js'
  return assetResponse(allowed && `src/services/${asset}`, 'text/javascript; charset=utf-8')
}
