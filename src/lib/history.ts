export interface History<T> {
  past: T[]
  present: T
  future: T[]
  lastKey: string | null
  lastAt: number
}

export const HISTORY_LIMIT = 100
export const COALESCE_MS = 900

export function createHistory<T>(present: T): History<T> {
  return { past: [], present, future: [], lastKey: null, lastAt: 0 }
}

export interface PushOptions {
  /** Edits with the same key in quick succession merge into one undo step (typing). */
  key?: string
  now?: number
  windowMs?: number
}

export function pushHistory<T>(h: History<T>, next: T, opts: PushOptions = {}): History<T> {
  if (Object.is(next, h.present)) return h
  const now = opts.now ?? Date.now()
  const windowMs = opts.windowMs ?? COALESCE_MS
  const key = opts.key ?? null
  if (key && h.lastKey === key && now - h.lastAt < windowMs) {
    return { ...h, present: next, future: [], lastAt: now }
  }
  const past = [...h.past, h.present]
  if (past.length > HISTORY_LIMIT) past.splice(0, past.length - HISTORY_LIMIT)
  return { past, present: next, future: [], lastKey: key, lastAt: now }
}

export function undo<T>(h: History<T>): History<T> {
  if (h.past.length === 0) return h
  const previous = h.past[h.past.length - 1]
  return {
    past: h.past.slice(0, -1),
    present: previous,
    future: [h.present, ...h.future],
    lastKey: null,
    lastAt: 0,
  }
}

export function redo<T>(h: History<T>): History<T> {
  if (h.future.length === 0) return h
  const [next, ...rest] = h.future
  return { past: [...h.past, h.present], present: next, future: rest, lastKey: null, lastAt: 0 }
}

export const canUndo = <T>(h: History<T>) => h.past.length > 0
export const canRedo = <T>(h: History<T>) => h.future.length > 0
