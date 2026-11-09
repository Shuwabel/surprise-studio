import { describe, expect, it } from 'vitest'
import { checkPalette, contrastRatio, luminance, normalizeHex, parseHex, readableInk } from './contrast'
import { PALETTES } from './palettes'

describe('contrast', () => {
  it('computes known ratios', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5)
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 1)
  })
  it('is symmetric', () => {
    expect(contrastRatio('#123456', '#fedcba')).toBeCloseTo(contrastRatio('#fedcba', '#123456'), 8)
  })
  it('parses short and long hex', () => {
    expect(parseHex('#fff')).toEqual([255, 255, 255])
    expect(parseHex('0a0b0c')).toEqual([10, 11, 12])
    expect(parseHex('nope')).toBeNull()
    expect(normalizeHex('#ABC')).toBe('#aabbcc')
    expect(luminance('#000')).toBe(0)
  })
  it('picks readable ink', () => {
    expect(readableInk('#000000')).toBe('#ffffff')
    expect(readableInk('#ffffff')).toBe('#1b1410')
  })
  it('flags bad custom palettes', () => {
    expect(checkPalette('#ffffff', '#eeeeee', '#fafafa').ok).toBe(false)
  })
  it.each(PALETTES)('palette $name passes accessibility checks', (p) => {
    const r = checkPalette(p.bg, p.text, p.accent)
    expect(r.problems).toEqual([])
    expect(r.text).toBeGreaterThanOrEqual(4.5)
    expect(r.button).toBeGreaterThanOrEqual(4.5)
    expect(r.accent).toBeGreaterThanOrEqual(3)
  })
})
