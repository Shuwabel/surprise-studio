import { describe, expect, it } from 'vitest'
import { duplicateBlock, moveItem, newBlock } from './blocks'
import { sanitizeConfig } from './config'
import { checkPalette } from './contrast'
import { createConfig, TEMPLATES } from './templates'
import type { BlockType } from './types'

const TYPES: BlockType[] = ['hero', 'message', 'gallery', 'countdown', 'details', 'timeline', 'reasons', 'rsvp', 'quote', 'signature']

describe('templates', () => {
  it('has six templates plus blank', () => {
    expect(TEMPLATES.length).toBe(6)
    expect(createConfig('blank').blocks.length).toBeGreaterThan(0)
  })
  it.each(TEMPLATES)('$name is valid, accessible and survives sanitising', (t) => {
    const cfg = createConfig(t.id)
    expect(cfg.templateId).toBe(t.id)
    expect(checkPalette(cfg.theme.bg, cfg.theme.text, cfg.theme.accent).ok).toBe(true)
    const ids = cfg.blocks.map((b) => b.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(sanitizeConfig(JSON.parse(JSON.stringify(cfg)))).toEqual(cfg)
  })
  it('creates every block type', () => {
    for (const t of TYPES) expect(newBlock(t).type).toBe(t)
  })
  it('duplicates with fresh ids', () => {
    const g = newBlock('gallery')
    const c = duplicateBlock(g)
    expect(c.id).not.toBe(g.id)
    if (c.type === 'gallery' && g.type === 'gallery') expect(c.items[0].id).not.toBe(g.items[0].id)
  })
  it('moves items', () => {
    expect(moveItem([1, 2, 3], 0, 2)).toEqual([2, 3, 1])
    expect(moveItem([1, 2, 3], 0, 5)).toEqual([1, 2, 3])
  })
})
