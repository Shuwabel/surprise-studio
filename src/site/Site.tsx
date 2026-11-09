import type { CSSProperties, ReactNode } from 'react'
import { readableInk } from '../lib/contrast'
import { objectPosition } from '../lib/imageMath'
import { getFont } from '../lib/palettes'
import { countdownParts, parseTarget, rsvpBase, safeUrl } from '../lib/runtime'
import type { Block, ImageRef, SiteConfig } from '../lib/types'
import { Art, ART_LABELS } from './Art'

export type SiteMode = 'preview' | 'export' | 'view'

export interface SiteProps {
  config: SiteConfig
  /** Turns an uploaded picture id into a URL (object URL or data URL). */
  resolve: (id: string) => string | undefined
  mode: SiteMode
  /** Current time, injectable so output is deterministic in tests. */
  now?: number
}

interface Ctx {
  resolve: SiteProps['resolve']
  now: number
}

function Pic({ image, alt, ctx }: { image: ImageRef; alt: string; ctx: Ctx }) {
  const url = image.id ? ctx.resolve(image.id) : undefined
  if (url) {
    return (
      <img
        className="pic"
        src={url}
        alt={alt}
        loading="lazy"
        decoding="async"
        style={{ objectPosition: objectPosition(image.fx, image.fy) }}
      />
    )
  }
  return <Art id={image.art} label={alt ? `Illustration: ${ART_LABELS[image.art]}` : undefined} />
}

function Paragraphs({ text }: { text: string }) {
  const parts = text.split(/\n{2,}/).filter((p) => p.trim())
  return (
    <>
      {parts.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </>
  )
}

function Heading({ children }: { children: ReactNode }) {
  return children ? <h2 className="h2">{children}</h2> : null
}

function Wrap({ block, cls, children }: { block: Block; cls?: string; children: ReactNode }) {
  return (
    <section className={`blk blk-${block.type} rv ${cls ?? ''}`} id={`b-${block.id}`}>
      <div className="wrap">{children}</div>
    </section>
  )
}

function RenderBlock({ block, next, ctx }: { block: Block; next?: Block; ctx: Ctx }) {
  switch (block.type) {
    case 'hero':
      return (
        <Wrap block={block}>
          <div className="hero-grid">
            <div className="hero-text">
              {block.eyebrow && <p className="tag">{block.eyebrow}</p>}
              <h1 className="h1">{block.title}</h1>
              {block.subtitle && <p className="lede">{block.subtitle}</p>}
              {block.buttonText && next && (
                <a className="btn" href={`#b-${next.id}`} data-scroll={`b-${next.id}`}>
                  {block.buttonText}
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
                    <path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              )}
            </div>
            <div className="hero-pic frame">
              <Pic image={block.image} alt={block.title} ctx={ctx} />
            </div>
          </div>
        </Wrap>
      )
    case 'message':
      return (
        <Wrap block={block}>
          <div className="pane letter">
            <Heading>{block.heading}</Heading>
            <div className="prose">
              <Paragraphs text={block.body} />
            </div>
          </div>
        </Wrap>
      )
    case 'gallery':
      return (
        <Wrap block={block}>
          <Heading>{block.heading}</Heading>
          <ul className={`gallery g-${block.layout} n-${block.items.length}`}>
            {block.items.map((item) => (
              <li key={item.id}>
                <figure className="shot">
                  <div className="shot-pic">
                    <Pic image={item.image} alt={item.caption || 'Photo'} ctx={ctx} />
                  </div>
                  {item.caption && <figcaption>{item.caption}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        </Wrap>
      )
    case 'countdown': {
      const t = parseTarget(block.target)
      const p = countdownParts(t, ctx.now)
      const pad = (n: number) => String(n).padStart(2, '0')
      return (
        <Wrap block={block}>
          <div className="pane center">
            <Heading>{block.heading}</Heading>
            <div className="cd" data-countdown={block.target} data-done={p.done ? 'true' : 'false'}>
              <div className="cd-run" role="timer">
                <div className="cd-cell">
                  <span className="cd-num" data-unit="d">{p.days}</span>
                  <span className="cd-lab">Days</span>
                </div>
                <div className="cd-cell">
                  <span className="cd-num" data-unit="h">{pad(p.hours)}</span>
                  <span className="cd-lab">Hours</span>
                </div>
                <div className="cd-cell">
                  <span className="cd-num" data-unit="m">{pad(p.minutes)}</span>
                  <span className="cd-lab">Minutes</span>
                </div>
                <div className="cd-cell">
                  <span className="cd-num" data-unit="s">{pad(p.seconds)}</span>
                  <span className="cd-lab">Seconds</span>
                </div>
              </div>
              <p className="cd-done">{block.doneMessage}</p>
            </div>
          </div>
        </Wrap>
      )
    }
    case 'details': {
      const rows: [string, string][] = [
        ['Date', block.date],
        ['Time', block.time],
        ['Place', block.place],
        ['Dress code', block.dress],
        ['Good to know', block.notes],
      ]
      const map = safeUrl(block.mapUrl)
      return (
        <Wrap block={block}>
          <div className="pane">
            <Heading>{block.heading}</Heading>
            <dl className="facts">
              {rows
                .filter(([, v]) => v.trim())
                .map(([k, v]) => (
                  <div key={k} className="fact">
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
            </dl>
            {map && (
              <a className="btn" href={map} target="_blank" rel="noopener noreferrer">
                Open the map
              </a>
            )}
          </div>
        </Wrap>
      )
    }
    case 'timeline':
      return (
        <Wrap block={block}>
          <Heading>{block.heading}</Heading>
          <ol className="tl">
            {block.items.map((item) => (
              <li key={item.id} className="tl-item">
                <span className="tl-dot" aria-hidden="true" />
                <div className="tl-body">
                  {item.date && <p className="tag small">{item.date}</p>}
                  {item.title && <h3 className="h3">{item.title}</h3>}
                  {item.text && <p>{item.text}</p>}
                  {item.showImage && (
                    <div className="tl-pic frame">
                      <Pic image={item.image} alt={item.title || 'Moment'} ctx={ctx} />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Wrap>
      )
    case 'reasons':
      return (
        <Wrap block={block}>
          <Heading>{block.heading}</Heading>
          <ol className="reasons">
            {block.items.map((r, i) => (
              <li key={r.id}>
                <span className="num" aria-hidden="true">{i + 1}</span>
                <span className="reason-text">{r.text}</span>
              </li>
            ))}
          </ol>
        </Wrap>
      )
    case 'rsvp':
      return (
        <Wrap block={block}>
          <div className="pane center">
            <Heading>{block.heading}</Heading>
            {block.text && <p className="lede">{block.text}</p>}
            <form className="rsvp" data-rsvp="" data-base={rsvpBase(block)} data-msg={block.message}>
              <label className="field">
                <span>Your name</span>
                <input type="text" name="guest" autoComplete="name" maxLength={60} placeholder="Type your name" />
              </label>
              <button className="btn" type="submit">{block.buttonText || 'Send my reply'}</button>
              <p className="note" data-note="" role="status"></p>
            </form>
          </div>
        </Wrap>
      )
    case 'quote':
      return (
        <Wrap block={block}>
          <figure className="bigquote">
            <blockquote>{block.text}</blockquote>
            {block.attribution && <figcaption>{block.attribution}</figcaption>}
          </figure>
        </Wrap>
      )
    case 'signature':
      return (
        <Wrap block={block}>
          <footer className="sign">
            <p className="sign-lead">{block.lead}</p>
            <p className="sign-name">{block.name}</p>
            {block.note && <p className="sign-note">{block.note}</p>}
          </footer>
        </Wrap>
      )
  }
}

export function themeVars(config: SiteConfig): CSSProperties {
  const t = config.theme
  const f = getFont(t.font)
  return {
    '--bg': t.bg,
    '--text': t.text,
    '--accent': t.accent,
    '--ink': readableInk(t.accent),
    '--font-d': `'${f.display}', Georgia, serif`,
    '--font-b': `'${f.body}', system-ui, sans-serif`,
    '--wd': f.displayWeightBold,
  } as CSSProperties
}

export function Site({ config, resolve, mode, now = Date.now() }: SiteProps) {
  const ctx: Ctx = { resolve, now }
  const t = config.theme
  const visible = config.blocks.filter((b) => !b.hidden)
  return (
    <div className="sw">
      <div
        className={`site bg-${t.background} corners-${t.corners} font-${t.font}`}
        data-motion={t.motion ? 'on' : 'off'}
        data-mode={mode}
        style={themeVars(config)}
      >
        <main>
          {visible.length === 0 && (
            <section className="blk">
              <div className="wrap">
                <p className="lede center">This page has no visible blocks yet.</p>
              </div>
            </section>
          )}
          {visible.map((b, i) => (
            <RenderBlock key={b.id} block={b} next={visible[i + 1]} ctx={ctx} />
          ))}
        </main>
      </div>
    </div>
  )
}
