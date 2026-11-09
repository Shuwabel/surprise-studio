import { describe, expect, it } from 'vitest'
import { defaultTarget } from './blocks'
import { countdownParts, parseTarget } from './runtime'

describe('countdown', () => {
  it('splits time left', () => {
    const now = new Date(2030, 0, 1, 12, 0, 0).getTime()
    const t = parseTarget('2030-01-03T13:02')
    expect(countdownParts(t, now)).toEqual({ done: false, days: 2, hours: 1, minutes: 2, seconds: 0 })
  })
  it('reports done', () => {
    const now = new Date(2030, 0, 1).getTime()
    expect(countdownParts(now - 1000, now).done).toBe(true)
    expect(countdownParts(now, now).done).toBe(true)
  })
  it('ignores invalid targets', () => {
    expect(Number.isNaN(parseTarget('soon'))).toBe(true)
    expect(countdownParts(NaN, 0).done).toBe(false)
  })
  it('default target is in the future', () => {
    expect(parseTarget(defaultTarget(10))).toBeGreaterThan(Date.now())
  })
})
