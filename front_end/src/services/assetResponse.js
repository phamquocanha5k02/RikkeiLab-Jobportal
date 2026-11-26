import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export async function assetResponse(file, contentType) {
  if (!file) return new Response(null, { status: 404 })
  try {
    return new Response(await readFile(join(/* turbopackIgnore: true */ process.cwd(), file)), {
      headers: { 'Content-Type': contentType, 'X-Content-Type-Options': 'nosniff' },
    })
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    return new Response(null, { status: 404 })
  }
}
