import { describe, expect, it } from 'vitest'
import { checkFile, fitWithin, focalFromPoint, formatBytes, keepPng, objectPosition } from './imageMath'

describe('imageMath', () => {
  it('scales the longest edge to 1400 and keeps ratio', () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1400, height: 1050 })
    expect(fitWithin(3000, 6000)).toEqual({ width: 700, height: 1400 })
  })
  it('never upscales', () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 })
  })
  it('handles bad sizes', () => {
    expect(fitWithin(0, 100)).toEqual({ width: 0, height: 0 })
  })
  it('keeps PNG only when small', () => {
    expect(keepPng('image/png', 100_000)).toBe(true)
    expect(keepPng('image/png', 2_000_000)).toBe(false)
    expect(keepPng('image/jpeg', 100)).toBe(false)
  })
  it('validates files', () => {
    expect(checkFile('image/jpeg', 1000)).toBeNull()
    expect(checkFile('application/pdf', 1000)).toBe('unsupported')
    expect(checkFile('image/png', 40 * 1024 * 1024)).toBe('too-large')
  })
  it('turns a click into a focal point', () => {
    const rect = { left: 100, top: 50, width: 200, height: 100 }
    expect(focalFromPoint(200, 100, rect)).toEqual({ fx: 50, fy: 50 })
    expect(focalFromPoint(0, 1000, rect)).toEqual({ fx: 0, fy: 100 })
    expect(objectPosition(25, 75)).toBe('25% 75%')
  })
  it('formats bytes', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(2048)).toBe('2.0 KB')
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.0 MB')
  })
})
