import { describe, expect, it } from 'vitest'
import { canRedo, canUndo, createHistory, HISTORY_LIMIT, pushHistory, redo, undo } from './history'

describe('history', () => {
  it('undoes and redoes', () => {
    let h = createHistory(0)
    h = pushHistory(h, 1)
    h = pushHistory(h, 2)
    expect(h.present).toBe(2)
    h = undo(h)
    expect(h.present).toBe(1)
    expect(canRedo(h)).toBe(true)
    h = redo(h)
    expect(h.present).toBe(2)
    expect(canRedo(h)).toBe(false)
  })
  it('clears redo after a new edit', () => {
    let h = pushHistory(pushHistory(createHistory(0), 1), 2)
    h = undo(h)
    h = pushHistory(h, 9)
    expect(canRedo(h)).toBe(false)
    expect(undo(h).present).toBe(1)
  })
  it('keeps at least 30 steps', () => {
    let h = createHistory(0)
    for (let i = 1; i <= 50; i++) h = pushHistory(h, i)
    for (let i = 0; i < 30; i++) h = undo(h)
    expect(h.present).toBe(20)
    expect(HISTORY_LIMIT).toBeGreaterThanOrEqual(30)
  })
  it('caps the stack', () => {
    let h = createHistory(0)
    for (let i = 1; i <= HISTORY_LIMIT + 20; i++) h = pushHistory(h, i)
    expect(h.past.length).toBe(HISTORY_LIMIT)
  })
  it('coalesces quick edits with the same key', () => {
    let h = createHistory('')
    h = pushHistory(h, 'a', { key: 'title', now: 1000 })
    h = pushHistory(h, 'ab', { key: 'title', now: 1200 })
    h = pushHistory(h, 'abc', { key: 'title', now: 1400 })
    expect(h.past.length).toBe(1)
    expect(undo(h).present).toBe('')
    h = pushHistory(h, 'abcd', { key: 'title', now: 9000 })
    expect(h.past.length).toBe(2)
  })
  it('ignores identical values and empty undo', () => {
    const h = createHistory(1)
    expect(pushHistory(h, 1)).toBe(h)
    expect(undo(h)).toBe(h)
    expect(canUndo(h)).toBe(false)
  })
})
