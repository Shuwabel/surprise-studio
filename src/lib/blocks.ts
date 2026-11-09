import type {
  ArtId,
  Block,
  BlockType,
  GalleryItem,
  ImageRef,
  ReasonItem,
  TimelineItem,
} from './types'

let counter = 0
export function uid(prefix = 'x'): string {
  counter += 1
  return `${prefix}${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 5)}`
}

export function art(a: ArtId, fx = 50, fy = 50): ImageRef {
  return { art: a, fx, fy }
}

export interface BlockMeta {
  type: BlockType
  label: string
  hint: string
}

export const BLOCK_META: BlockMeta[] = [
  { type: 'hero', label: 'Hero', hint: 'Big title, subtitle, picture and a button' },
  { type: 'message', label: 'Message', hint: 'A heading and a letter' },
  { type: 'gallery', label: 'Gallery', hint: '2 to 9 pictures with captions' },
  { type: 'countdown', label: 'Countdown', hint: 'Live ticking clock to a date' },
  { type: 'details', label: 'Details', hint: 'Date, time, place, dress code' },
  { type: 'timeline', label: 'Timeline', hint: 'Up to 8 moments in order' },
  { type: 'reasons', label: 'Reasons list', hint: 'Numbered reasons' },
  { type: 'rsvp', label: 'RSVP', hint: 'Reply by WhatsApp or email' },
  { type: 'quote', label: 'Big quote', hint: 'One line, set large' },
  { type: 'signature', label: 'Signature', hint: 'A warm sign-off' },
]

export function blockLabel(type: BlockType): string {
  return BLOCK_META.find((m) => m.type === type)?.label ?? type
}

export function defaultTarget(daysAhead = 30, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead, 18, 0)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

export const galleryItem = (a: ArtId, caption = 'Add a caption'): GalleryItem => ({
  id: uid('g'),
  image: art(a),
  caption,
})
export const timelineItem = (a: ArtId, date: string, title: string, text: string, showImage = true): TimelineItem => ({
  id: uid('t'),
  date,
  title,
  text,
  image: art(a),
  showImage,
})
export const reasonItem = (text = 'Write a reason here'): ReasonItem => ({ id: uid('r'), text })

export function newBlock(type: BlockType, now = new Date()): Block {
  const base = { id: uid('b'), hidden: false }
  switch (type) {
    case 'hero':
      return {
        ...base,
        type,
        eyebrow: 'A little something for you',
        title: 'Your big headline',
        subtitle: 'One warm sentence that says what this page is about.',
        image: art('sunrise'),
        buttonText: 'Keep reading',
      }
    case 'message':
      return {
        ...base,
        type,
        heading: 'A note from me',
        body: 'Write your message here. Press Enter twice to start a new paragraph.\n\nThis is sample text, so make it yours.',
      }
    case 'gallery':
      return {
        ...base,
        type,
        heading: 'Moments',
        layout: 'polaroid',
        items: [galleryItem('hearts'), galleryItem('stars'), galleryItem('bouquet')],
      }
    case 'countdown':
      return {
        ...base,
        type,
        heading: 'Counting down',
        target: defaultTarget(30, now),
        doneMessage: 'The day is here!',
      }
    case 'details':
      return {
        ...base,
        type,
        heading: 'The details',
        date: 'Saturday, 14 June',
        time: '6:00 pm',
        place: 'The Garden Room, 12 Maple Street',
        dress: 'Smart and colourful',
        notes: 'Parking is on the street. Come hungry.',
        mapUrl: '',
      }
    case 'timeline':
      return {
        ...base,
        type,
        heading: 'Our story',
        items: [
          timelineItem('envelope', 'Spring', 'First message', 'Where it all began.'),
          timelineItem('hearts', 'Summer', 'First trip', 'A day we still talk about.'),
          timelineItem('stars', 'Today', 'Here we are', 'And the best is still coming.'),
        ],
      }
    case 'reasons':
      return {
        ...base,
        type,
        heading: 'Reasons I love you',
        items: [reasonItem('You make ordinary days feel special'), reasonItem('You laugh at my worst jokes'), reasonItem('You are kind when nobody is watching')],
      }
    case 'rsvp':
      return {
        ...base,
        type,
        heading: 'Will you join us?',
        text: 'Type your name and press the button. It opens a message to the host, ready to send.',
        buttonText: 'Send my reply',
        method: 'whatsapp',
        phone: '',
        email: '',
        message: 'Hi! It is {name}. I will be there, count me in!',
      }
    case 'quote':
      return { ...base, type, text: 'Every day with you is my favourite day.', attribution: 'Sam' }
    case 'signature':
      return { ...base, type, lead: 'With love,', name: 'Your name', note: 'Made with Surprise Studio' }
  }
}

export function duplicateBlock(b: Block): Block {
  const copy = JSON.parse(JSON.stringify(b)) as Block
  copy.id = uid('b')
  if ('items' in copy) {
    for (const item of copy.items as { id: string }[]) item.id = uid('i')
  }
  return copy
}

export function moveItem<T>(arr: readonly T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return arr.slice()
  const next = arr.slice()
  const [it] = next.splice(from, 1)
  next.splice(to, 0, it)
  return next
}

/** Every uploaded picture id the config points at. */
export function collectImageIds(blocks: readonly Block[]): string[] {
  const ids = new Set<string>()
  const add = (r: ImageRef | undefined) => {
    if (r?.id) ids.add(r.id)
  }
  for (const b of blocks) {
    if (b.type === 'hero') add(b.image)
    if (b.type === 'gallery') b.items.forEach((i) => add(i.image))
    if (b.type === 'timeline') b.items.forEach((i) => add(i.image))
  }
  return [...ids]
}
