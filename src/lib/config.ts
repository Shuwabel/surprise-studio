import { art, newBlock, uid } from './blocks'
import { isHex, normalizeHex } from './contrast'
import { FONT_PAIRS, getPalette } from './palettes'
import { createConfig, isTemplateId } from './templates'
import {
  MAX_GALLERY,
  MAX_REASONS,
  MAX_TIMELINE,
  type ArtId,
  type Block,
  type BlockType,
  type SiteConfig,
  type ImageRef,
  type Theme,
} from './types'

type Raw = Record<string, unknown>
const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v)

const ART_IDS: ArtId[] = ['sunrise', 'balloons', 'bouquet', 'cake', 'hearts', 'confetti', 'cap', 'rings', 'envelope', 'stars']
const BLOCK_TYPES: BlockType[] = ['hero', 'message', 'gallery', 'countdown', 'details', 'timeline', 'reasons', 'rsvp', 'quote', 'signature']

function str(v: unknown, fallback: string, max = 2000): string {
  return typeof v === 'string' ? v.slice(0, max) : fallback
}
function oneOf<T extends string>(v: unknown, options: readonly T[], fallback: T): T {
  return typeof v === 'string' && (options as readonly string[]).includes(v) ? (v as T) : fallback
}
function pct(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : 50
}
function image(v: unknown, fallback: ImageRef): ImageRef {
  if (!isObj(v)) return fallback
  const ref: ImageRef = {
    art: oneOf(v.art, ART_IDS, fallback.art),
    fx: pct(v.fx),
    fy: pct(v.fy),
  }
  if (typeof v.id === 'string' && /^[\w-]{1,64}$/.test(v.id)) ref.id = v.id
  return ref
}
function list(v: unknown, max: number): Raw[] {
  return Array.isArray(v) ? v.filter(isObj).slice(0, max) : []
}
function id(v: unknown, prefix: string): string {
  return typeof v === 'string' && /^[\w-]{1,40}$/.test(v) ? v : uid(prefix)
}

function sanitizeTheme(raw: unknown, fallback: Theme): Theme {
  if (!isObj(raw)) return fallback
  const palette = typeof raw.palette === 'string' ? raw.palette : fallback.palette
  return {
    palette: palette === 'custom' || getPalette(palette) ? palette : 'custom',
    bg: typeof raw.bg === 'string' && isHex(raw.bg) ? normalizeHex(raw.bg) : fallback.bg,
    text: typeof raw.text === 'string' && isHex(raw.text) ? normalizeHex(raw.text) : fallback.text,
    accent: typeof raw.accent === 'string' && isHex(raw.accent) ? normalizeHex(raw.accent) : fallback.accent,
    font: oneOf(raw.font, FONT_PAIRS.map((f) => f.id), fallback.font),
    corners: oneOf(raw.corners, ['sharp', 'soft', 'pill'] as const, fallback.corners),
    background: oneOf(raw.background, ['plain', 'dots', 'stripes', 'confetti', 'gradient'] as const, fallback.background),
    motion: typeof raw.motion === 'boolean' ? raw.motion : fallback.motion,
  }
}

function sanitizeBlock(raw: Raw): Block | null {
  const type = oneOf(raw.type, BLOCK_TYPES, 'hero')
  if (raw.type !== type) return null
  const d = newBlock(type)
  const base = { id: id(raw.id, 'b'), hidden: raw.hidden === true }
  switch (d.type) {
    case 'hero':
      return {
        ...base,
        type: 'hero',
        eyebrow: str(raw.eyebrow, d.eyebrow, 120),
        title: str(raw.title, d.title, 160),
        subtitle: str(raw.subtitle, d.subtitle, 400),
        image: image(raw.image, d.image),
        buttonText: str(raw.buttonText, d.buttonText, 60),
      }
    case 'message':
      return { ...base, type: 'message', heading: str(raw.heading, d.heading, 120), body: str(raw.body, d.body, 6000) }
    case 'gallery': {
      const items = list(raw.items, MAX_GALLERY).map((i) => ({
        id: id(i.id, 'g'),
        image: image(i.image, art('stars')),
        caption: str(i.caption, '', 120),
      }))
      return {
        ...base,
        type: 'gallery',
        heading: str(raw.heading, d.heading, 120),
        layout: oneOf(raw.layout, ['grid', 'polaroid'] as const, 'polaroid'),
        items: items.length >= 2 ? items : d.items,
      }
    }
    case 'countdown':
      return {
        ...base,
        type: 'countdown',
        heading: str(raw.heading, d.heading, 120),
        target: typeof raw.target === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw.target) ? raw.target : d.target,
        doneMessage: str(raw.doneMessage, d.doneMessage, 200),
      }
    case 'details':
      return {
        ...base,
        type: 'details',
        heading: str(raw.heading, d.heading, 120),
        date: str(raw.date, '', 120),
        time: str(raw.time, '', 120),
        place: str(raw.place, '', 200),
        dress: str(raw.dress, '', 200),
        notes: str(raw.notes, '', 600),
        mapUrl: str(raw.mapUrl, '', 500),
      }
    case 'timeline':
      return {
        ...base,
        type: 'timeline',
        heading: str(raw.heading, d.heading, 120),
        items: list(raw.items, MAX_TIMELINE).map((i) => ({
          id: id(i.id, 't'),
          date: str(i.date, '', 80),
          title: str(i.title, '', 120),
          text: str(i.text, '', 600),
          image: image(i.image, art('stars')),
          showImage: i.showImage !== false,
        })),
      }
    case 'reasons':
      return {
        ...base,
        type: 'reasons',
        heading: str(raw.heading, d.heading, 120),
        items: list(raw.items, MAX_REASONS).map((i) => ({ id: id(i.id, 'r'), text: str(i.text, '', 300) })),
      }
    case 'rsvp':
      return {
        ...base,
        type: 'rsvp',
        heading: str(raw.heading, d.heading, 120),
        text: str(raw.text, d.text, 400),
        buttonText: str(raw.buttonText, d.buttonText, 60),
        method: oneOf(raw.method, ['whatsapp', 'email'] as const, 'whatsapp'),
        phone: str(raw.phone, '', 30),
        email: str(raw.email, '', 120),
        message: str(raw.message, d.message, 500),
      }
    case 'quote':
      return { ...base, type: 'quote', text: str(raw.text, d.text, 300), attribution: str(raw.attribution, '', 100) }
    case 'signature':
      return {
        ...base,
        type: 'signature',
        lead: str(raw.lead, d.lead, 80),
        name: str(raw.name, d.name, 120),
        note: str(raw.note, '', 160),
      }
  }
}

/** Turn untrusted data (saved drafts, share links) into a valid config, or null if it is not one. */
export function sanitizeConfig(raw: unknown): SiteConfig | null {
  if (!isObj(raw) || raw.v !== 1 || !Array.isArray(raw.blocks)) return null
  const templateId = typeof raw.templateId === 'string' && isTemplateId(raw.templateId) ? raw.templateId : 'blank'
  const fallback = createConfig('blank')
  const blocks = raw.blocks
    .filter(isObj)
    .slice(0, 40)
    .map(sanitizeBlock)
    .filter((b): b is Block => b !== null)
  return {
    v: 1,
    templateId,
    title: str(raw.title, 'My page', 100),
    theme: sanitizeTheme(raw.theme, fallback.theme),
    blocks,
  }
}
