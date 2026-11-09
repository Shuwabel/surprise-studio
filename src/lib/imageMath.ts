export const MAX_DIMENSION = 1400
export const JPEG_QUALITY = 0.82
export const MAX_INPUT_BYTES = 30 * 1024 * 1024
/** A PNG is kept (to preserve transparency) only when its resized file stays below this size. */
export const PNG_KEEP_LIMIT = 350 * 1024

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']

export interface Size {
  width: number
  height: number
}

/** Scale down to fit within max on the longest edge. Never upscales. */
export function fitWithin(width: number, height: number, max = MAX_DIMENSION): Size {
  if (width <= 0 || height <= 0) return { width: 0, height: 0 }
  const longest = Math.max(width, height)
  if (longest <= max) return { width, height }
  const scale = max / longest
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

export function keepPng(inputType: string, pngBytes: number): boolean {
  return inputType === 'image/png' && pngBytes <= PNG_KEEP_LIMIT
}

export type FileProblem = 'unsupported' | 'too-large' | null

export function checkFile(type: string, size: number): FileProblem {
  if (!ACCEPTED_TYPES.includes(type)) return 'unsupported'
  if (size > MAX_INPUT_BYTES) return 'too-large'
  return null
}

export function problemMessage(problem: Exclude<FileProblem, null> | 'decode' | 'storage'): string {
  switch (problem) {
    case 'unsupported':
      return 'That file type is not supported. Use a JPEG, PNG, WebP, GIF or AVIF picture.'
    case 'too-large':
      return 'That picture is larger than 30 MB. Pick a smaller one or shrink it first.'
    case 'decode':
      return 'This picture could not be read. It may be damaged or in a format the browser cannot open (HEIC photos, for example).'
    case 'storage':
      return 'Your browser storage is full, so the picture was not saved. Remove some pictures or free up space and try again.'
  }
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

/** Pointer position inside a rect to a focal point in percent. */
export function focalFromPoint(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
): { fx: number; fy: number } {
  if (rect.width <= 0 || rect.height <= 0) return { fx: 50, fy: 50 }
  return {
    fx: Math.round(clamp(((clientX - rect.left) / rect.width) * 100, 0, 100)),
    fy: Math.round(clamp(((clientY - rect.top) / rect.height) * 100, 0, 100)),
  }
}

export function objectPosition(fx: number, fy: number): string {
  return `${clamp(fx, 0, 100)}% ${clamp(fy, 0, 100)}%`
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
