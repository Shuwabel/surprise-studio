import { describe, expect, it } from 'vitest'
import { buildExportHtml, fileNameFor, runtimeSource } from './exportHtml'
import { PALETTES } from './palettes'
import { rsvpUrl } from './runtime'
import { createConfig, TEMPLATES } from './templates'

describe('export html', () => {
  it.each(TEMPLATES)('builds a self-contained page for $name', (t) => {
    const cfg = createConfig(t.id, new Date(2030, 5, 1))
    const html = buildExportHtml(cfg, { images: {}, now: Date.UTC(2030, 4, 1) })
    expect(html.startsWith('<!doctype html>')).toBe(true)
    expect(html).toContain('<style>')
    expect(html).toContain('<script>')
    expect(html).not.toMatch(/<link[^>]+href=/)
    expect(html).not.toMatch(/src="https?:/)
    expect(html).toContain('<title>')
  })
  it('embeds pictures as data URLs and skips hidden blocks', () => {
    const cfg = createConfig('girlfriend')
    const hero = cfg.blocks[0]
    if (hero.type !== 'hero') throw new Error('hero')
    hero.image.id = 'p1'
    cfg.blocks[1].hidden = true
    const html = buildExportHtml(cfg, { images: { p1: 'data:image/jpeg;base64,AAAA' } })
    expect(html).toContain('src="data:image/jpeg;base64,AAAA"')
    expect(html).not.toContain('Dear Sam,')
  })
  it('escapes user text', () => {
    const cfg = createConfig('blank')
    cfg.title = '<script>alert(1)</script>'
    const hero = cfg.blocks[0]
    if (hero.type !== 'hero') throw new Error('hero')
    hero.title = '</script><b>x</b>'
    const html = buildExportHtml(cfg, { images: {} })
    expect(html).not.toContain('<b>x</b>')
    expect(html.match(/<script>/g)?.length).toBe(1)
  })
  it('renders every palette', () => {
    for (const p of PALETTES) {
      const cfg = createConfig('birthday')
      cfg.theme = { ...cfg.theme, palette: p.id, bg: p.bg, text: p.text, accent: p.accent }
      expect(buildExportHtml(cfg, { images: {} })).toContain(`--bg:${p.bg}`)
    }
  })
  it('runtime source is a standalone function', () => {
    const src = runtimeSource()
    expect(src).not.toContain('__name')
    expect(() => new Function(src)).not.toThrow()
  })
  it('builds a file name', () => {
    const cfg = createConfig('blank')
    cfg.title = "Sam's Day -- 2030!"
    expect(fileNameFor(cfg)).toBe('sam-s-day-2030.html')
  })
  it('builds rsvp links', () => {
    const base = { method: 'whatsapp' as const, phone: '+44 7700 900123', email: '', message: 'Hi, {name} here' }
    expect(rsvpUrl(base, 'Ana')).toBe('https://wa.me/447700900123?text=Hi%2C%20Ana%20here')
    expect(rsvpUrl({ ...base, phone: '12' }, 'Ana')).toBe('')
    expect(rsvpUrl({ ...base, method: 'email', email: 'a@b.co' }, '')).toBe('mailto:a@b.co?subject=RSVP&body=Hi%2C%20A%20guest%20here')
  })
})
