import { art, defaultTarget, galleryItem, newBlock, reasonItem, timelineItem, uid } from './blocks'
import { getPalette, themeFromPalette } from './palettes'
import type { ArtId, Block, BlockType, SiteConfig, TemplateId, Theme } from './types'

export interface TemplateInfo {
  id: TemplateId
  name: string
  blurb: string
  art: ArtId
  palette: string
}

export const TEMPLATES: TemplateInfo[] = [
  { id: 'girlfriend', name: "Girlfriend's Day love page", blurb: 'A letter, your reasons and a wall of polaroids.', art: 'hearts', palette: 'strawberry' },
  { id: 'birthday', name: 'Birthday bash', blurb: 'Countdown, party details and a place to reply.', art: 'cake', palette: 'butter' },
  { id: 'invitation', name: 'Party or wedding invitation', blurb: 'An elegant invite with schedule and RSVP.', art: 'rings', palette: 'gold' },
  { id: 'anniversary', name: 'Anniversary timeline', blurb: 'Your story, moment by moment.', art: 'envelope', palette: 'sky' },
  { id: 'thanks', name: 'Thank-you card', blurb: 'A short, warm card that feels handwritten.', art: 'bouquet', palette: 'mint' },
  { id: 'graduation', name: 'Graduation invite', blurb: 'Celebrate the big day with everyone.', art: 'cap', palette: 'midnight' },
]

export const BLANK: TemplateInfo = {
  id: 'blank',
  name: 'Start from scratch',
  blurb: 'A nearly empty page. Add the blocks you want.',
  art: 'stars',
  palette: 'strawberry',
}

export function getTemplateInfo(id: string): TemplateInfo | undefined {
  return id === 'blank' ? BLANK : TEMPLATES.find((t) => t.id === id)
}

export function isTemplateId(id: string): id is TemplateId {
  return id === 'blank' || TEMPLATES.some((t) => t.id === id)
}

function theme(paletteId: string, extra: Partial<Theme>): Theme {
  const p = getPalette(paletteId)
  if (!p) throw new Error(`Unknown palette ${paletteId}`)
  return themeFromPalette(p, extra)
}

/** Build a fresh starting config. `now` only affects the default countdown date. */
export function createConfig(id: TemplateId, now: Date = new Date()): SiteConfig {
  const mk = <T extends BlockType>(t: T) => newBlock(t, now) as Extract<Block, { type: T }>
  switch (id) {
    case 'girlfriend': {
      const hero = { ...mk('hero'), type: 'hero' as const }
      hero.eyebrow = "Happy Girlfriend's Day"
      hero.title = 'For Sam, with all my heart'
      hero.subtitle = 'A small page, made slowly, to say the things I never say out loud.'
      hero.image = art('hearts')
      hero.buttonText = 'Read my letter'
      const msg = { ...mk('message'), type: 'message' as const }
      msg.heading = 'Dear Sam,'
      msg.body =
        'I wanted to give you something that is not a bag or a box. So I made you a place on the internet that is only about you.\n\nThank you for the quiet mornings, the long walks, and for always saving me the last bite. You make my life softer and louder at the same time.\n\nThis is sample text. Replace it with your own words.'
      const reasons = { ...mk('reasons'), type: 'reasons' as const }
      reasons.heading = 'Five reasons, out of a thousand'
      reasons.items = [
        reasonItem('You laugh with your whole face'),
        reasonItem('You remember the small things I mention once'),
        reasonItem('You make every plan feel like an adventure'),
        reasonItem('You are brave in ways you do not notice'),
        reasonItem('You are my favourite person to do nothing with'),
      ]
      const gal = { ...mk('gallery'), type: 'gallery' as const }
      gal.heading = 'Our little moments'
      gal.layout = 'polaroid'
      gal.items = [
        galleryItem('sunrise', 'Sunday walk'),
        galleryItem('bouquet', 'The flowers you pretended not to like'),
        galleryItem('stars', 'That rooftop night'),
        galleryItem('hearts', 'Just us'),
      ]
      const quote = { ...mk('quote'), type: 'quote' as const }
      quote.text = 'Home is wherever you are laughing.'
      quote.attribution = ''
      const sig = { ...mk('signature'), type: 'signature' as const }
      sig.lead = 'Forever yours,'
      sig.name = 'Alex'
      sig.note = 'Sample page made with Surprise Studio'
      return {
        v: 1,
        templateId: id,
        title: "For Sam - Girlfriend's Day",
        theme: theme('strawberry', { font: 'storybook', corners: 'soft', background: 'dots' }),
        blocks: [hero, msg, reasons, gal, quote, sig],
      }
    }
    case 'birthday': {
      const hero = { ...mk('hero'), type: 'hero' as const }
      hero.eyebrow = 'You are invited'
      hero.title = 'Jordan turns 30!'
      hero.subtitle = 'Cake, music and way too many balloons. Come celebrate with us.'
      hero.image = art('cake')
      hero.buttonText = 'See the plan'
      const cd = { ...mk('countdown'), type: 'countdown' as const }
      cd.heading = 'Until the party starts'
      cd.target = defaultTarget(21, now)
      cd.doneMessage = 'The party is on. Come on in!'
      const det = { ...mk('details'), type: 'details' as const }
      det.heading = 'Party details'
      det.date = 'Saturday, 20 September'
      det.time = '7:00 pm until late'
      det.place = 'The Rooftop Room, 48 Harbour Road'
      det.dress = 'Bright colours, comfy shoes'
      det.notes = 'Bring a song request. There will be a cake and a very loud speaker.'
      const gal = { ...mk('gallery'), type: 'gallery' as const }
      gal.heading = 'Thirty years in snapshots'
      gal.layout = 'grid'
      gal.items = [galleryItem('balloons', 'Age 5'), galleryItem('confetti', 'Age 16'), galleryItem('cake', 'Age 21'), galleryItem('stars', 'Now')]
      const rsvp = { ...mk('rsvp'), type: 'rsvp' as const }
      rsvp.heading = 'Are you in?'
      rsvp.text = 'Tell us your name and tap the button. A message to the host opens, ready to send.'
      rsvp.message = 'Hi! It is {name}. I will be at the party, count me in!'
      const sig = { ...mk('signature'), type: 'signature' as const }
      sig.lead = 'See you there,'
      sig.name = 'Jordan'
      sig.note = 'Sample page made with Surprise Studio'
      return {
        v: 1,
        templateId: id,
        title: "Jordan's 30th birthday",
        theme: theme('butter', { font: 'poster', corners: 'pill', background: 'confetti' }),
        blocks: [hero, cd, det, gal, rsvp, sig],
      }
    }
    case 'invitation': {
      const hero = { ...mk('hero'), type: 'hero' as const }
      hero.eyebrow = 'Together with their families'
      hero.title = 'Maya and Noor are getting married'
      hero.subtitle = 'We would be honoured to celebrate this day with you.'
      hero.image = art('rings')
      hero.buttonText = 'View the invitation'
      const cd = { ...mk('countdown'), type: 'countdown' as const }
      cd.heading = 'Until we say yes'
      cd.target = defaultTarget(60, now)
      cd.doneMessage = 'Today is the day!'
      const det = { ...mk('details'), type: 'details' as const }
      det.heading = 'When and where'
      det.date = 'Saturday, 15 November'
      det.time = 'Ceremony at 4:00 pm'
      det.place = 'Willow Hall, 7 Orchard Lane'
      det.dress = 'Formal, with a touch of gold'
      det.notes = 'Dinner and dancing follow. Children are welcome.'
      const tl = { ...mk('timeline'), type: 'timeline' as const }
      tl.heading = 'The day'
      tl.items = [
        timelineItem('envelope', '4:00 pm', 'Ceremony', 'Please be seated by 3:45.', false),
        timelineItem('cake', '5:00 pm', 'Cocktails', 'Drinks and music in the garden.', false),
        timelineItem('stars', '7:00 pm', 'Dinner and dancing', 'The first dance is at 8.', false),
      ]
      const rsvp = { ...mk('rsvp'), type: 'rsvp' as const }
      rsvp.heading = 'Kindly reply'
      rsvp.text = 'Please let us know if you can join us. Type your name and tap the button.'
      rsvp.buttonText = 'Reply to the hosts'
      rsvp.message = 'Hello! It is {name}. I would love to attend the wedding.'
      const sig = { ...mk('signature'), type: 'signature' as const }
      sig.lead = 'With joy,'
      sig.name = 'Maya and Noor'
      sig.note = 'Sample page made with Surprise Studio'
      return {
        v: 1,
        templateId: id,
        title: 'Maya and Noor - Wedding invitation',
        theme: theme('gold', { font: 'classic', corners: 'soft', background: 'gradient' }),
        blocks: [hero, cd, det, tl, rsvp, sig],
      }
    }
    case 'anniversary': {
      const hero = { ...mk('hero'), type: 'hero' as const }
      hero.eyebrow = 'Three years together'
      hero.title = 'Our story so far'
      hero.subtitle = 'Every chapter, from the first hello to today.'
      hero.image = art('envelope')
      hero.buttonText = 'Start from the beginning'
      const tl = { ...mk('timeline'), type: 'timeline' as const }
      tl.heading = 'The chapters'
      tl.items = [
        timelineItem('envelope', 'March, year one', 'The first hello', 'A mutual friend, a crowded room and a joke that landed.'),
        timelineItem('sunrise', 'June, year one', 'The first trip', 'We missed the train and found the best bakery instead.'),
        timelineItem('bouquet', 'December, year two', 'Moving in', 'Too many plants, one very small sofa.'),
        timelineItem('stars', 'August, year three', 'The night sky', 'We watched the meteors and made a wish.'),
        timelineItem('hearts', 'Today', 'Three years', 'And I would choose you again, every time.'),
      ]
      const gal = { ...mk('gallery'), type: 'gallery' as const }
      gal.heading = 'Snapshots'
      gal.layout = 'polaroid'
      gal.items = [galleryItem('sunrise', 'Our first sunrise'), galleryItem('hearts', 'Anniversary dinner'), galleryItem('bouquet', 'Market day')]
      const msg = { ...mk('message'), type: 'message' as const }
      msg.heading = 'To the next chapter'
      msg.body = 'Thank you for every ordinary Tuesday and every extraordinary Saturday.\n\nHere is to more of both. This is sample text, so write your own.'
      const quote = { ...mk('quote'), type: 'quote' as const }
      quote.text = 'I choose you, and I will choose you over and over.'
      quote.attribution = ''
      const sig = { ...mk('signature'), type: 'signature' as const }
      sig.lead = 'Yours,'
      sig.name = 'Riley'
      sig.note = 'Sample page made with Surprise Studio'
      return {
        v: 1,
        templateId: id,
        title: 'Three years together',
        theme: theme('sky', { font: 'editorial', corners: 'soft', background: 'stripes' }),
        blocks: [hero, tl, gal, msg, quote, sig],
      }
    }
    case 'thanks': {
      const hero = { ...mk('hero'), type: 'hero' as const }
      hero.eyebrow = 'Thank you'
      hero.title = 'Thank you, truly'
      hero.subtitle = 'A few words, a few pictures, a lot of gratitude.'
      hero.image = art('bouquet')
      hero.buttonText = 'Read on'
      const msg = { ...mk('message'), type: 'message' as const }
      msg.heading = 'Dear friends,'
      msg.body = 'You showed up, you helped carry the boxes, and you stayed for the cake. I will not forget it.\n\nThank you for making the day feel so easy and so warm. This is sample text. Replace it with your own words.'
      const gal = { ...mk('gallery'), type: 'gallery' as const }
      gal.heading = 'The day in pictures'
      gal.layout = 'grid'
      gal.items = [galleryItem('bouquet', 'The flowers'), galleryItem('cake', 'The cake'), galleryItem('balloons', 'The balloons')]
      const quote = { ...mk('quote'), type: 'quote' as const }
      quote.text = 'Gratitude turns what we have into enough.'
      quote.attribution = ''
      const sig = { ...mk('signature'), type: 'signature' as const }
      sig.lead = 'With thanks,'
      sig.name = 'Casey'
      sig.note = 'Sample page made with Surprise Studio'
      return {
        v: 1,
        templateId: id,
        title: 'A thank-you card',
        theme: theme('mint', { font: 'handwritten', corners: 'pill', background: 'dots' }),
        blocks: [hero, msg, gal, quote, sig],
      }
    }
    case 'graduation': {
      const hero = { ...mk('hero'), type: 'hero' as const }
      hero.eyebrow = 'Class of this year'
      hero.title = 'Priya is graduating!'
      hero.subtitle = 'Years of late nights, finally worth it. Come celebrate with us.'
      hero.image = art('cap')
      hero.buttonText = 'Get the details'
      const cd = { ...mk('countdown'), type: 'countdown' as const }
      cd.heading = 'Until the ceremony'
      cd.target = defaultTarget(45, now)
      cd.doneMessage = 'Congratulations, graduate!'
      const det = { ...mk('details'), type: 'details' as const }
      det.heading = 'Celebration details'
      det.date = 'Friday, 27 June'
      det.time = 'Lunch at 1:00 pm'
      det.place = 'Priya family home, 3 Cedar Court'
      det.dress = 'Smart casual'
      det.notes = 'Photos on the lawn at 2:30. Gifts are optional, hugs are not.'
      const tl = { ...mk('timeline'), type: 'timeline' as const }
      tl.heading = 'The journey'
      tl.items = [
        timelineItem('envelope', 'Year one', 'The first lecture', 'Nervous, early and lost.', false),
        timelineItem('stars', 'Year three', 'The all-nighters', 'Coffee, deadlines, friends.', false),
        timelineItem('cap', 'Today', 'The cap and gown', 'Done, and proud.', false),
      ]
      const rsvp = { ...mk('rsvp'), type: 'rsvp' as const }
      rsvp.heading = 'Can you make it?'
      rsvp.message = 'Hi! It is {name}. I will be at the graduation party!'
      const sig = { ...mk('signature'), type: 'signature' as const }
      sig.lead = 'Cheers,'
      sig.name = 'Priya and family'
      sig.note = 'Sample page made with Surprise Studio'
      return {
        v: 1,
        templateId: id,
        title: "Priya's graduation",
        theme: theme('midnight', { font: 'grotesk', corners: 'sharp', background: 'confetti' }),
        blocks: [hero, cd, det, tl, rsvp, sig],
      }
    }
    case 'blank':
    default: {
      const hero = { ...mk('hero'), type: 'hero' as const }
      const sig = { ...mk('signature'), type: 'signature' as const }
      return {
        v: 1,
        templateId: 'blank',
        title: 'My page',
        theme: theme('strawberry', { font: 'storybook', corners: 'soft', background: 'plain' }),
        blocks: [hero, sig],
      }
    }
  }
}

export function newSiteId(): string {
  return uid('s')
}
