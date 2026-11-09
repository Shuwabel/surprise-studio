import { sanitizeConfig } from './config'
import type { Block, ImageRef, SiteConfig } from './types'

/** Copy of the config with every attached picture removed (placeholders remain). */
export function stripImages(config: SiteConfig): SiteConfig {
  const clean = (r: ImageRef): ImageRef => ({ art: r.art, fx: r.fx, fy: r.fy })
  const blocks = config.blocks.map((b): Block => {
    if (b.type === 'hero') return { ...b, image: clean(b.image) }
    if (b.type === 'gallery') return { ...b, items: b.items.map((i) => ({ ...i, image: clean(i.image) })) }
    if (b.type === 'timeline') return { ...b, items: b.items.map((i) => ({ ...i, image: clean(i.image) })) }
    return b
  })
  return { ...config, blocks }
}

export function toBase64Url(bytes: Uint8Array): string {
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function fromBase64Url(text: string): Uint8Array {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const writer = stream.writable.getWriter()
  writer.write(bytes as BufferSource).catch(() => {})
  writer.close().catch(() => {})
  return new Uint8Array(await new Response(stream.readable).arrayBuffer())
}

export const canCompress = () => typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined'

/** Token = one marker character ("z" compressed, "p" plain) followed by base64url data. */
export async function encodeConfig(config: SiteConfig): Promise<string> {
  const json = JSON.stringify(stripImages(config))
  const bytes = new TextEncoder().encode(json)
  if (canCompress()) {
    try {
      return 'z' + toBase64Url(await pipe(bytes, new CompressionStream('deflate-raw')))
    } catch {
      /* fall through to plain */
    }
  }
  return 'p' + toBase64Url(bytes)
}

export async function decodeConfig(token: string): Promise<SiteConfig | null> {
  try {
    const marker = token[0]
    const data = fromBase64Url(token.slice(1))
    let bytes: Uint8Array
    if (marker === 'z') {
      if (!canCompress()) return null
      bytes = await pipe(data, new DecompressionStream('deflate-raw'))
    } else if (marker === 'p') {
      bytes = data
    } else {
      return null
    }
    if (bytes.length > 200_000) return null
    const config = sanitizeConfig(JSON.parse(new TextDecoder().decode(bytes)))
    return config ? stripImages(config) : null
  } catch {
    return null
  }
}
