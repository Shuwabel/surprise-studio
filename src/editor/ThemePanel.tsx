import { useId } from 'react'
import { checkPalette, contrastRatio, normalizeHex, readableInk } from '../lib/contrast'
import { FONT_PAIRS, PALETTES } from '../lib/palettes'
import type { BackgroundStyle, Corners, Theme } from '../lib/types'

interface Props {
  theme: Theme
  onChange: (patch: Partial<Theme>, key?: string) => void
}

const CORNERS: { value: Corners; label: string }[] = [
  { value: 'sharp', label: 'Sharp' },
  { value: 'soft', label: 'Soft' },
  { value: 'pill', label: 'Pill' },
]
const BACKGROUNDS: { value: BackgroundStyle; label: string }[] = [
  { value: 'plain', label: 'Plain' },
  { value: 'dots', label: 'Dots' },
  { value: 'stripes', label: 'Stripes' },
  { value: 'confetti', label: 'Confetti' },
  { value: 'gradient', label: 'Gradient' },
]

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId()
  return (
    <div className="color-field">
      <label htmlFor={id}>{label}</label>
      <div className="color-row">
        <input id={id} type="color" value={normalizeHex(value)} onChange={(e) => onChange(e.target.value)} />
        <code>{normalizeHex(value)}</code>
      </div>
    </div>
  )
}

export function ThemePanel({ theme, onChange }: Props) {
  const report = checkPalette(theme.bg, theme.text, theme.accent)
  return (
    <div className="theme-panel">
      <fieldset className="choice">
        <legend>Colour palette</legend>
        <div className="swatches" role="radiogroup" aria-label="Colour palette">
          {PALETTES.map((p) => (
            <label key={p.id} className={`swatch${theme.palette === p.id ? ' on' : ''}`}>
              <input
                type="radio"
                name="palette"
                checked={theme.palette === p.id}
                onChange={() => onChange({ palette: p.id, bg: p.bg, text: p.text, accent: p.accent })}
              />
              <span className="swatch-chip" aria-hidden="true">
                <i className="sw-bg" style={{ background: p.bg }} />
                <i className="sw-tx" style={{ background: p.text }} />
                <i className="sw-ac" style={{ background: p.accent }} />
              </span>
              <span className="swatch-name">{p.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="choice">
        <legend>Custom colours {theme.palette === 'custom' && <span className="badge">in use</span>}</legend>
        <div className="color-grid">
          <ColorField label="Background" value={theme.bg} onChange={(bg) => onChange({ palette: 'custom', bg }, 'c-bg')} />
          <ColorField label="Text" value={theme.text} onChange={(text) => onChange({ palette: 'custom', text }, 'c-text')} />
          <ColorField label="Accent" value={theme.accent} onChange={(accent) => onChange({ palette: 'custom', accent }, 'c-accent')} />
        </div>
        <ul className="contrast" aria-label="Contrast check">
          <li className={report.text >= 4.5 ? 'ok' : 'bad'}>Text on background: {report.text.toFixed(1)} to 1</li>
          <li className={report.button >= 4.5 ? 'ok' : 'bad'}>Button label on accent: {contrastRatio(readableInk(theme.accent), theme.accent).toFixed(1)} to 1</li>
          <li className={report.accent >= 3 ? 'ok' : 'bad'}>Accent on background: {report.accent.toFixed(1)} to 1</li>
        </ul>
        {!report.ok && (
          <p className="warn" role="status">
            {report.problems.join(' ')} Pick closer to the presets for easy reading.
          </p>
        )}
      </fieldset>

      <fieldset className="choice">
        <legend>Font pairing</legend>
        <div className="fonts" role="radiogroup" aria-label="Font pairing">
          {FONT_PAIRS.map((f) => (
            <label key={f.id} className={`font-opt${theme.font === f.id ? ' on' : ''}`}>
              <input type="radio" name="font" checked={theme.font === f.id} onChange={() => onChange({ font: f.id })} />
              <span className="font-sample" style={{ fontFamily: `'${f.display}', serif` }}>{f.name}</span>
              <span className="font-sub" style={{ fontFamily: `'${f.body}', sans-serif` }}>{f.display} and {f.body}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="choice">
        <legend>Corner style</legend>
        <div className="choice-row">
          {CORNERS.map((c) => (
            <label key={c.value} className={`chip${theme.corners === c.value ? ' on' : ''}`}>
              <input type="radio" name="corners" checked={theme.corners === c.value} onChange={() => onChange({ corners: c.value })} />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="choice">
        <legend>Background style</legend>
        <div className="choice-row">
          {BACKGROUNDS.map((c) => (
            <label key={c.value} className={`chip${theme.background === c.value ? ' on' : ''}`}>
              <input type="radio" name="background" checked={theme.background === c.value} onChange={() => onChange({ background: c.value })} />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="check big">
        <input type="checkbox" checked={theme.motion} onChange={(e) => onChange({ motion: e.target.checked })} />
        <span>
          Animated entrances
          <small>Blocks fade in as they scroll into view. Visitors who prefer less motion never see it.</small>
        </span>
      </label>
    </div>
  )
}
