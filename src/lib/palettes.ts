import type { Theme } from './types'

export interface Palette {
  id: string
  name: string
  bg: string
  text: string
  accent: string
}

export const PALETTES: Palette[] = [
  { id: 'strawberry', name: 'Strawberry milk', bg: '#fff3ee', text: '#3b1d28', accent: '#c4204f' },
  { id: 'butter', name: 'Butter and cocoa', bg: '#fff4cf', text: '#3a2810', accent: '#a9490b' },
  { id: 'mint', name: 'Mint fizz', bg: '#e6f6ec', text: '#10312a', accent: '#0b705a' },
  { id: 'sky', name: 'Sky paper', bg: '#e8f2fb', text: '#13253b', accent: '#1565ad' },
  { id: 'tangerine', name: 'Tangerine pop', bg: '#ffe9d5', text: '#2b180e', accent: '#b93c06' },
  { id: 'lilac', name: 'Lilac dream', bg: '#f3edfb', text: '#291d44', accent: '#6235b8' },
  { id: 'midnight', name: 'Midnight candy', bg: '#1c1830', text: '#f7eef6', accent: '#ff86b0' },
  { id: 'gold', name: 'Charcoal and gold', bg: '#1f1d1a', text: '#f6f0e4', accent: '#eab84a' },
]

export interface FontPair {
  id: string
  name: string
  display: string
  body: string
  /** Weights bundled for headings and body text. */
  displayWeight: number
  displayWeightBold: number
  bodyWeight: number
  bodyWeightBold: number
}

export const FONT_PAIRS: FontPair[] = [
  { id: 'storybook', name: 'Storybook', display: 'Fraunces', body: 'Nunito', displayWeight: 400, displayWeightBold: 700, bodyWeight: 400, bodyWeightBold: 700 },
  { id: 'poster', name: 'Poster', display: 'Bricolage Grotesque', body: 'DM Sans', displayWeight: 400, displayWeightBold: 700, bodyWeight: 400, bodyWeightBold: 700 },
  { id: 'editorial', name: 'Editorial', display: 'DM Serif Display', body: 'DM Sans', displayWeight: 400, displayWeightBold: 400, bodyWeight: 400, bodyWeightBold: 700 },
  { id: 'handwritten', name: 'Handwritten', display: 'Caveat', body: 'Nunito', displayWeight: 400, displayWeightBold: 700, bodyWeight: 400, bodyWeightBold: 700 },
  { id: 'grotesk', name: 'Grotesk', display: 'Space Grotesk', body: 'DM Sans', displayWeight: 400, displayWeightBold: 700, bodyWeight: 400, bodyWeightBold: 700 },
  { id: 'classic', name: 'Classic', display: 'Playfair Display', body: 'Lora', displayWeight: 400, displayWeightBold: 700, bodyWeight: 400, bodyWeightBold: 700 },
]

export function getPalette(id: string): Palette | undefined {
  return PALETTES.find((p) => p.id === id)
}
export function getFont(id: string): FontPair {
  return FONT_PAIRS.find((f) => f.id === id) ?? FONT_PAIRS[0]
}

export function themeFromPalette(p: Palette, base: Partial<Theme> = {}): Theme {
  return {
    palette: p.id,
    bg: p.bg,
    text: p.text,
    accent: p.accent,
    font: 'storybook',
    corners: 'soft',
    background: 'plain',
    motion: true,
    ...base,
  }
}
