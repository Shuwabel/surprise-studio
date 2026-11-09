import { describe, expect, it } from 'vitest'
import { decodeConfig, encodeConfig, fromBase64Url, stripImages, toBase64Url } from './shareToken'
import { createConfig } from './templates'

describe('share token', () => {
  it('round-trips base64url', () => {
    const bytes = new Uint8Array([0, 250, 251, 252, 253, 254, 255, 62, 63])
    const text = toBase64Url(bytes)
    expect(text).toMatch(/^[A-Za-z0-9_-]+$/)
    expect([...fromBase64Url(text)]).toEqual([...bytes])
  })
  it('round-trips a config and drops pictures', async () => {
    const cfg = createConfig('girlfriend', new Date(2030, 0, 1))
    const hero = cfg.blocks[0]
    if (hero.type !== 'hero') throw new Error('expected hero')
    hero.image.id = 'secret-picture-id'
    hero.title = 'Unicode check: café and 你好'
    const token = await encodeConfig(cfg)
    expect(token).not.toContain('secret')
    const back = await decodeConfig(token)
    expect(back).not.toBeNull()
    const h = back!.blocks[0]
    if (h.type !== 'hero') throw new Error('expected hero')
    expect(h.title).toBe(hero.title)
    expect(h.image.id).toBeUndefined()
    expect(back!.blocks.length).toBe(cfg.blocks.length)
    expect(back!.theme).toEqual(cfg.theme)
  })
  it('compresses', async () => {
    const cfg = createConfig('anniversary')
    const token = await encodeConfig(cfg)
    expect(token[0]).toBe('z')
    expect(token.length).toBeLessThan(JSON.stringify(cfg).length)
  })
  it('rejects garbage', async () => {
    expect(await decodeConfig('')).toBeNull()
    expect(await decodeConfig('zzzz')).toBeNull()
    expect(await decodeConfig('pe30')).toBeNull()
    expect(await decodeConfig('x!!!')).toBeNull()
  })
  it('sanitizes hostile content', async () => {
    const cfg = createConfig('blank') as unknown as Record<string, unknown>
    cfg.theme = { palette: 'x', bg: 'javascript:1', text: '#000', accent: 'red', font: 'nope', corners: 'x', background: 'x', motion: 'yes' }
    cfg.blocks = [{ type: 'details', id: '<img>', mapUrl: 'javascript:alert(1)', date: 5 }, { type: 'evil' }]
    const token = 'p' + toBase64Url(new TextEncoder().encode(JSON.stringify(cfg)))
    const back = await decodeConfig(token)
    expect(back).not.toBeNull()
    expect(back!.blocks.length).toBe(1)
    expect(back!.blocks[0].id).not.toContain('<')
    expect(back!.theme.font).toBe('storybook')
    expect(back!.theme.bg).toMatch(/^#[0-9a-f]{6}$/)
  })
  it('stripImages keeps blocks', () => {
    const cfg = createConfig('birthday')
    expect(stripImages(cfg).blocks.length).toBe(cfg.blocks.length)
  })
})
