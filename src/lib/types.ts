export type ArtId =
  | 'sunrise'
  | 'balloons'
  | 'bouquet'
  | 'cake'
  | 'hearts'
  | 'confetti'
  | 'cap'
  | 'rings'
  | 'envelope'
  | 'stars'

export interface ImageRef {
  /** Illustrated placeholder shown when no picture is attached. */
  art: ArtId
  /** IndexedDB id of an attached picture. */
  id?: string
  /** Focal point, 0-100 (percent). */
  fx: number
  fy: number
}

export type BlockType =
  | 'hero'
  | 'message'
  | 'gallery'
  | 'countdown'
  | 'details'
  | 'timeline'
  | 'reasons'
  | 'rsvp'
  | 'quote'
  | 'signature'

interface BlockBase {
  id: string
  hidden: boolean
}

export interface HeroBlock extends BlockBase {
  type: 'hero'
  eyebrow: string
  title: string
  subtitle: string
  image: ImageRef
  buttonText: string
}
export interface MessageBlock extends BlockBase {
  type: 'message'
  heading: string
  body: string
}
export interface GalleryItem {
  id: string
  image: ImageRef
  caption: string
}
export interface GalleryBlock extends BlockBase {
  type: 'gallery'
  heading: string
  layout: 'grid' | 'polaroid'
  items: GalleryItem[]
}
export interface CountdownBlock extends BlockBase {
  type: 'countdown'
  heading: string
  /** Local date and time, "YYYY-MM-DDTHH:mm". */
  target: string
  doneMessage: string
}
export interface DetailsBlock extends BlockBase {
  type: 'details'
  heading: string
  date: string
  time: string
  place: string
  dress: string
  notes: string
  mapUrl: string
}
export interface TimelineItem {
  id: string
  date: string
  title: string
  text: string
  image: ImageRef
  showImage: boolean
}
export interface TimelineBlock extends BlockBase {
  type: 'timeline'
  heading: string
  items: TimelineItem[]
}
export interface ReasonItem {
  id: string
  text: string
}
export interface ReasonsBlock extends BlockBase {
  type: 'reasons'
  heading: string
  items: ReasonItem[]
}
export interface RsvpBlock extends BlockBase {
  type: 'rsvp'
  heading: string
  text: string
  buttonText: string
  method: 'whatsapp' | 'email'
  phone: string
  email: string
  /** Use {name} where the guest name should go. */
  message: string
}
export interface QuoteBlock extends BlockBase {
  type: 'quote'
  text: string
  attribution: string
}
export interface SignatureBlock extends BlockBase {
  type: 'signature'
  lead: string
  name: string
  note: string
}

export type Block =
  | HeroBlock
  | MessageBlock
  | GalleryBlock
  | CountdownBlock
  | DetailsBlock
  | TimelineBlock
  | ReasonsBlock
  | RsvpBlock
  | QuoteBlock
  | SignatureBlock

export type Corners = 'sharp' | 'soft' | 'pill'
export type BackgroundStyle = 'plain' | 'dots' | 'stripes' | 'confetti' | 'gradient'

export interface Theme {
  palette: string
  bg: string
  text: string
  accent: string
  font: string
  corners: Corners
  background: BackgroundStyle
  motion: boolean
}

export type TemplateId =
  | 'girlfriend'
  | 'birthday'
  | 'invitation'
  | 'anniversary'
  | 'thanks'
  | 'graduation'
  | 'blank'

export interface SiteConfig {
  v: 1
  templateId: TemplateId
  title: string
  theme: Theme
  blocks: Block[]
}

export const MAX_GALLERY = 9
export const MIN_GALLERY = 2
export const MAX_TIMELINE = 8
export const MAX_REASONS = 12
