export function parseHex(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return null
  let h = m[1]
  if (h.length === 3) {
    h = h
      .split('')
      .map((c) => c + c)
      .join('')
  }
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

export function isHex(hex: string): boolean {
  return parseHex(hex) !== null
}

export function normalizeHex(hex: string, fallback = '#000000'): string {
  const rgb = parseHex(hex)
  if (!rgb) return fallback
  return '#' + rgb.map((n) => n.toString(16).padStart(2, '0')).join('')
}

/** WCAG 2.x relative luminance. */
export function luminance(hex: string): number {
  const rgb = parseHex(hex)
  if (!rgb) return 0
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast ratio between two colours, 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  const hi = Math.max(la, lb)
  const lo = Math.min(la, lb)
  return (hi + 0.05) / (lo + 0.05)
}

/** Text colour that reads best on top of the given colour. */
export function readableInk(onColor: string): string {
  return contrastRatio('#ffffff', onColor) >= contrastRatio('#1b1410', onColor) ? '#ffffff' : '#1b1410'
}

export interface PaletteReport {
  text: number
  button: number
  accent: number
  ok: boolean
  problems: string[]
}

/** Body text on background >= 4.5, button label on accent >= 4.5, accent on background >= 3. */
export function checkPalette(bg: string, text: string, accent: string): PaletteReport {
  const t = contrastRatio(text, bg)
  const b = contrastRatio(readableInk(accent), accent)
  const a = contrastRatio(accent, bg)
  const problems: string[] = []
  if (t < 4.5) problems.push('Text is hard to read on this background.')
  if (b < 4.5) problems.push('Button labels are hard to read on this accent.')
  if (a < 3) problems.push('The accent colour is too close to the background.')
  return { text: t, button: b, accent: a, ok: problems.length === 0, problems }
}
