import { useId, useRef, useState, type DragEvent } from 'react'
import { Icon } from '../components/Icon'
import { focalFromPoint, objectPosition } from '../lib/imageMath'
import type { ArtId, ImageRef } from '../lib/types'
import { Art, ART_LABELS } from '../site/Art'
import { AddImageError, useImages } from '../state/images'

const ARTS = Object.keys(ART_LABELS) as ArtId[]

interface Props {
  label: string
  value: ImageRef
  onChange: (next: ImageRef, key?: string) => void
}

export function ImageSlot({ label, value, onChange }: Props) {
  const images = useImages()
  const inputId = useId()
  const input = useRef<HTMLInputElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const [over, setOver] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const url = value.id ? images.resolve(value.id) : undefined

  async function take(files: FileList | File[] | null) {
    const file = files && files[0]
    if (!file) return
    setError('')
    setBusy(true)
    try {
      const id = await images.add(file)
      onChange({ art: value.art, id, fx: 50, fy: 50 })
    } catch (e) {
      setError(e instanceof AddImageError ? e.message : 'Something went wrong with that picture.')
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    setOver(false)
    void take(e.dataTransfer.files)
  }

  function setFocal(clientX: number, clientY: number) {
    if (!frame.current || !value.id) return
    const { fx, fy } = focalFromPoint(clientX, clientY, frame.current.getBoundingClientRect())
    onChange({ ...value, fx, fy }, `focal:${value.id}`)
  }

  return (
    <div className="slot">
      <p className="slot-label" id={`${inputId}-l`}>{label}</p>
      <div
        className={`slot-drop${over ? ' over' : ''}${busy ? ' busy' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        <div
          ref={frame}
          className={`slot-frame site${url ? ' has-img' : ''}`}
          onClick={(e) => url && setFocal(e.clientX, e.clientY)}
          title={url ? 'Click the picture to set the focus point' : undefined}
        >
          {url ? (
            <>
              <img src={url} alt="" style={{ objectPosition: objectPosition(value.fx, value.fy) }} />
              <span className="focus-dot" aria-hidden="true" style={{ left: `${value.fx}%`, top: `${value.fy}%` }} />
            </>
          ) : (
            <Art id={value.art} />
          )}
          {busy && <span className="slot-busy">Preparing picture...</span>}
        </div>
        <div className="slot-actions">
          <input
            ref={input}
            id={inputId}
            className="visually-hidden"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            aria-labelledby={`${inputId}-l`}
            onChange={(e) => void take(e.target.files)}
          />
          <button type="button" className="btn small" onClick={() => input.current?.click()} disabled={busy}>
            <Icon name="upload" size={18} />
            {url ? 'Replace picture' : 'Add picture'}
          </button>
          {url && (
            <button type="button" className="btn small ghost" onClick={() => onChange({ art: value.art, fx: 50, fy: 50 })}>
              <Icon name="trash" size={18} />
              Remove
            </button>
          )}
        </div>
        <p className="slot-hint">{url ? 'Click the picture to set the focus point, or use the sliders.' : 'Or drop a picture here. JPEG, PNG, WebP, GIF or AVIF.'}</p>
      </div>
      {url && (
        <div className="focus-sliders">
          <label>
            <span>Focus left to right</span>
            <input type="range" min={0} max={100} value={value.fx} onChange={(e) => onChange({ ...value, fx: +e.target.value }, `fx:${value.id}`)} />
          </label>
          <label>
            <span>Focus top to bottom</span>
            <input type="range" min={0} max={100} value={value.fy} onChange={(e) => onChange({ ...value, fy: +e.target.value }, `fy:${value.id}`)} />
          </label>
        </div>
      )}
      {!url && (
        <label className="field inline">
          <span>Illustration shown until you add a picture</span>
          <select value={value.art} onChange={(e) => onChange({ ...value, art: e.target.value as ArtId })}>
            {ARTS.map((a) => (
              <option key={a} value={a}>{ART_LABELS[a]}</option>
            ))}
          </select>
        </label>
      )}
      <p className="slot-error" role="alert">{error}</p>
    </div>
  )
}
