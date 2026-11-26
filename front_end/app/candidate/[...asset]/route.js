import { assetResponse } from '../../../src/services/assetResponse.js'

const types = [
  [/^(?:index|pages\/[a-z-]+)\.html$/, 'text/html; charset=utf-8'],
  [/^css\/[a-z-]+\.css$/, 'text/css; charset=utf-8'],
  [/^js\/(?:components\/)?[a-z-]+\.js$/, 'text/javascript; charset=utf-8'],
]

export async function GET(_request, { params }) {
  const { asset } = await params
  const name = asset.join('/')
  const type = types.find(([pattern]) => pattern.test(name))?.[1]
  return assetResponse(type && `candidate/${name}`, type)
}
