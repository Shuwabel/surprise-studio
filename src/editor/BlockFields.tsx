import { useId, type ReactNode } from 'react'
import { Icon } from '../components/Icon'
import { galleryItem, moveItem, reasonItem, timelineItem } from '../lib/blocks'
import { isValidEmail, isValidPhone, safeUrl } from '../lib/runtime'
import { MAX_GALLERY, MAX_REASONS, MAX_TIMELINE, MIN_GALLERY, type Block, type ImageRef } from '../lib/types'
import { ImageSlot } from './ImageSlot'

export type Patch = (patch: Record<string, unknown>, key?: string) => void

interface TextProps {
  label: string
  value: string
  onChange: (v: string) => void
  multiline?: boolean
  rows?: number
  max?: number
  hint?: string
  type?: string
  placeholder?: string
  inputMode?: 'tel' | 'email' | 'text' | 'url'
  autoComplete?: string
}

export function TextField({ label, value, onChange, multiline, rows = 3, max = 200, hint, type = 'text', placeholder, inputMode, autoComplete }: TextProps) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea id={id} rows={rows} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-describedby={hint ? `${id}-h` : undefined} />
      ) : (
        <input id={id} type={type} value={value} maxLength={max} placeholder={placeholder} inputMode={inputMode} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} aria-describedby={hint ? `${id}-h` : undefined} />
      )}
      {hint && <p className="hint" id={`${id}-h`}>{hint}</p>}
    </div>
  )
}

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const name = useId()
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div className="choice-row">
        {options.map((o) => (
          <label key={o.value} className={`chip${o.value === value ? ' on' : ''}`}>
            <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

interface ListProps<T extends { id: string }> {
  items: T[]
  min?: number
  max: number
  noun: string
  addLabel: string
  onChange: (items: T[], key?: string) => void
  make: () => T
  render: (item: T, i: number, set: (p: Partial<T>, key?: string) => void) => ReactNode
}

function ListEditor<T extends { id: string }>({ items, min = 1, max, noun, addLabel, onChange, make, render }: ListProps<T>) {
  return (
    <div className="list-editor">
      <ol>
        {items.map((item, i) => (
          <li key={item.id} className="item">
            <div className="item-head">
              <strong>{noun} {i + 1}</strong>
              <span className="item-tools">
                <button type="button" className="icon-btn" aria-label={`Move ${noun.toLowerCase()} ${i + 1} up`} disabled={i === 0} onClick={() => onChange(moveItem(items, i, i - 1))}>
                  <Icon name="up" size={18} />
                </button>
                <button type="button" className="icon-btn" aria-label={`Move ${noun.toLowerCase()} ${i + 1} down`} disabled={i === items.length - 1} onClick={() => onChange(moveItem(items, i, i + 1))}>
                  <Icon name="down" size={18} />
                </button>
                <button type="button" className="icon-btn danger" aria-label={`Remove ${noun.toLowerCase()} ${i + 1}`} disabled={items.length <= min} onClick={() => onChange(items.filter((_, j) => j !== i))}>
                  <Icon name="trash" size={18} />
                </button>
              </span>
            </div>
            {render(item, i, (p, key) => onChange(items.map((it, j) => (j === i ? { ...it, ...p } : it)), key ? `${item.id}:${key}` : undefined))}
          </li>
        ))}
      </ol>
      <button type="button" className="btn small" disabled={items.length >= max} onClick={() => onChange([...items, make()])}>
        <Icon name="plus" size={18} />
        {addLabel}
      </button>
      <p className="hint">{items.length} of {max} used</p>
    </div>
  )
}

export function BlockFields({ block, patch }: { block: Block; patch: Patch }) {
  const t = (field: string) => (v: string) => patch({ [field]: v }, `${block.id}:${field}`)
  switch (block.type) {
    case 'hero':
      return (
        <>
          <TextField label="Small label above the title" value={block.eyebrow} max={120} onChange={t('eyebrow')} />
          <TextField label="Title" value={block.title} max={160} onChange={t('title')} />
          <TextField label="Subtitle" value={block.subtitle} multiline rows={3} max={400} onChange={t('subtitle')} />
          <TextField label="Button text" value={block.buttonText} max={60} hint="The button scrolls to the next block. Leave empty to hide it." onChange={t('buttonText')} />
          <ImageSlot label="Hero picture" value={block.image} onChange={(image, key) => patch({ image }, key && `${block.id}:${key}`)} />
        </>
      )
    case 'message':
      return (
        <>
          <TextField label="Heading" value={block.heading} onChange={t('heading')} max={120} />
          <TextField label="Letter text" value={block.body} multiline rows={9} max={6000} hint="Leave a blank line between paragraphs." onChange={t('body')} />
        </>
      )
    case 'gallery':
      return (
        <>
          <TextField label="Heading" value={block.heading} onChange={t('heading')} max={120} />
          <Choice label="Layout" value={block.layout} options={[{ value: 'polaroid', label: 'Polaroid' }, { value: 'grid', label: 'Neat grid' }]} onChange={(layout) => patch({ layout })} />
          <ListEditor
            items={block.items}
            min={MIN_GALLERY}
            max={MAX_GALLERY}
            noun="Picture"
            addLabel="Add a picture"
            make={() => galleryItem('stars')}
            onChange={(items, key) => patch({ items }, key && `${block.id}:${key}`)}
            render={(item, i, set) => (
              <>
                <ImageSlot label={`Picture ${i + 1}`} value={item.image} onChange={(image, key) => set({ image }, key)} />
                <TextField label="Caption" value={item.caption} max={120} onChange={(v) => set({ caption: v }, 'caption')} />
              </>
            )}
          />
        </>
      )
    case 'countdown':
      return (
        <>
          <TextField label="Heading" value={block.heading} onChange={t('heading')} max={120} />
          <TextField label="Counts down to" type="datetime-local" value={block.target} max={20} hint="Uses the time zone of whoever opens the page." onChange={(v) => v && patch({ target: v.slice(0, 16) }, `${block.id}:target`)} />
          <TextField label="Message when the time arrives" value={block.doneMessage} max={200} onChange={t('doneMessage')} />
        </>
      )
    case 'details': {
      const badMap = block.mapUrl.trim() !== '' && !safeUrl(block.mapUrl)
      return (
        <>
          <TextField label="Heading" value={block.heading} onChange={t('heading')} max={120} />
          <TextField label="Date" value={block.date} max={120} onChange={t('date')} />
          <TextField label="Time" value={block.time} max={120} onChange={t('time')} />
          <TextField label="Place" value={block.place} max={200} onChange={t('place')} />
          <TextField label="Dress code" value={block.dress} max={200} onChange={t('dress')} />
          <TextField label="Notes" value={block.notes} multiline rows={3} max={600} onChange={t('notes')} />
          <TextField label="Map link (optional)" type="url" inputMode="url" value={block.mapUrl} max={500} placeholder="https://maps.google.com/..." hint={badMap ? 'This must start with https:// to be used.' : 'Paste a link from your maps app. Shows an Open the map button.'} onChange={t('mapUrl')} />
        </>
      )
    }
    case 'timeline':
      return (
        <>
          <TextField label="Heading" value={block.heading} onChange={t('heading')} max={120} />
          <ListEditor
            items={block.items}
            max={MAX_TIMELINE}
            noun="Moment"
            addLabel="Add a moment"
            make={() => timelineItem('stars', 'When', 'What happened', 'A line or two about it.')}
            onChange={(items, key) => patch({ items }, key && `${block.id}:${key}`)}
            render={(item, _i, set) => (
              <>
                <TextField label="Date" value={item.date} max={80} onChange={(v) => set({ date: v }, 'date')} />
                <TextField label="Title" value={item.title} max={120} onChange={(v) => set({ title: v }, 'title')} />
                <TextField label="Text" value={item.text} multiline rows={3} max={600} onChange={(v) => set({ text: v }, 'text')} />
                <label className="check">
                  <input type="checkbox" checked={item.showImage} onChange={(e) => set({ showImage: e.target.checked })} />
                  <span>Show a picture with this moment</span>
                </label>
                {item.showImage && <ImageSlot label="Picture" value={item.image} onChange={(image: ImageRef, key) => set({ image }, key)} />}
              </>
            )}
          />
        </>
      )
    case 'reasons':
      return (
        <>
          <TextField label="Heading" value={block.heading} onChange={t('heading')} max={120} />
          <ListEditor
            items={block.items}
            max={MAX_REASONS}
            noun="Reason"
            addLabel="Add a reason"
            make={() => reasonItem()}
            onChange={(items, key) => patch({ items }, key && `${block.id}:${key}`)}
            render={(item, i, set) => <TextField label={`Reason ${i + 1}`} value={item.text} max={300} onChange={(v) => set({ text: v }, 'text')} />}
          />
        </>
      )
    case 'rsvp': {
      const missing = block.method === 'whatsapp' ? !isValidPhone(block.phone) : !isValidEmail(block.email)
      return (
        <>
          <TextField label="Heading" value={block.heading} onChange={t('heading')} max={120} />
          <TextField label="Short text" value={block.text} multiline rows={3} max={400} onChange={t('text')} />
          <TextField label="Button text" value={block.buttonText} max={60} onChange={t('buttonText')} />
          <Choice label="Guests reply by" value={block.method} options={[{ value: 'whatsapp', label: 'WhatsApp' }, { value: 'email', label: 'Email' }]} onChange={(method) => patch({ method })} />
          {block.method === 'whatsapp' ? (
            <TextField label="Your WhatsApp number" type="tel" inputMode="tel" autoComplete="off" value={block.phone} max={30} placeholder="+44 7700 900123" hint="Include the country code. Replies open in the guest's own WhatsApp." onChange={t('phone')} />
          ) : (
            <TextField label="Your email address" type="email" inputMode="email" autoComplete="off" value={block.email} max={120} placeholder="you@example.com" hint="Replies open in the guest's email app." onChange={t('email')} />
          )}
          {missing && <p className="warn" role="status">Add your {block.method === 'whatsapp' ? 'number' : 'email'} or the button cannot open a message.</p>}
          <TextField label="Message the guest sends" value={block.message} multiline rows={3} max={500} hint="Write {name} where the guest's name should appear." onChange={t('message')} />
        </>
      )
    }
    case 'quote':
      return (
        <>
          <TextField label="Quote" value={block.text} multiline rows={3} max={300} onChange={t('text')} />
          <TextField label="Who said it (optional)" value={block.attribution} max={100} onChange={t('attribution')} />
        </>
      )
    case 'signature':
      return (
        <>
          <TextField label="Sign-off line" value={block.lead} max={80} onChange={t('lead')} />
          <TextField label="Your name" value={block.name} max={120} onChange={t('name')} />
          <TextField label="Small note (optional)" value={block.note} max={160} onChange={t('note')} />
        </>
      )
  }
}
