import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon, Logo } from '../components/Icon'
import { BLOCK_META } from '../lib/blocks'
import { hasDraft, lastTemplate } from '../lib/drafts'
import { editHref } from '../lib/route'
import { BLANK, createConfig, TEMPLATES } from '../lib/templates'
import { Art } from '../site/Art'
import { themeVars } from '../site/Site'
import { SiteView } from '../site/SiteView'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const noPictures = () => undefined

function LivePreview() {
  const configs = useMemo(() => TEMPLATES.map((t) => createConfig(t.id)), [])
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(() => reduced())
  const box = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(true)

  useEffect(() => {
    const el = box.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (paused || !seen) return
    const t = window.setInterval(() => setI((x) => (x + 1) % configs.length), 9000)
    return () => window.clearInterval(t)
  }, [paused, seen, configs.length])

  useEffect(() => {
    if (box.current) box.current.scrollTop = 0
  }, [i, paused])

  useEffect(() => {
    const el = box.current
    if (!el || paused || !seen) return
    let dir = 1
    let pos = el.scrollTop
    let last = performance.now()
    let wait = 1200
    let raf = 0
    const step = (now: number) => {
      const dt = now - last
      last = now
      if (wait > 0) wait -= dt
      else {
        const max = el.scrollHeight - el.clientHeight
        pos += (dir * dt * 0.035)
        if (pos >= max) { pos = max; dir = -1; wait = 1000 }
        if (pos <= 0) { pos = 0; dir = 1; wait = 1000 }
        el.scrollTop = pos
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [i, paused, seen])

  return (
    <div className="live">
      <div className="phone" aria-hidden="true">
        <div className="phone-notch" />
        <div className="phone-screen" ref={box} {...{ inert: true }}>
          <SiteView key={i} config={configs[i]} resolve={noPictures} mode="preview" />
        </div>
      </div>
      <div className="live-ctrl">
        <button type="button" className="btn small ghost" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
          {paused ? 'Play the demo' : 'Pause the demo'}
        </button>
        <div className="live-dots" role="group" aria-label="Choose which sample to show">
          {TEMPLATES.map((t, n) => (
            <button key={t.id} type="button" className={n === i ? 'on' : ''} aria-label={t.name} aria-pressed={n === i} onClick={() => setI(n)} />
          ))}
        </div>
      </div>
    </div>
  )
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' })
}

const STEPS: { n: string; title: string; text: string }[] = [
  { n: '1', title: 'Pick a starting point', text: 'Six templates, each with its own colours and fonts, or begin with a nearly blank page.' },
  { n: '2', title: 'Make it yours', text: 'Change the words, drop in your pictures, reorder blocks and watch the page update beside you.' },
  { n: '3', title: 'Take it with you', text: 'Download one file that works offline, or open a full-screen preview. Nothing is uploaded anywhere.' },
]

export function Landing() {
  const resume = lastTemplate()
  useEffect(() => {
    document.title = 'Surprise Studio - make a page that says it for you'
  }, [])
  return (
    <div className="landing">
      <header className="l-nav">
        <a className="brand" href="#/">
          <Logo size={38} />
          <span className="brand-name">Surprise Studio</span>
        </a>
        <nav aria-label="Main">
          <button type="button" className="link-btn" onClick={() => scrollToId('templates')}>Templates</button>
          <button type="button" className="link-btn" onClick={() => scrollToId('how')}>How it works</button>
          <a className="btn small primary" href={editHref('girlfriend')}>Start building</a>
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="l-hero">
          <div className="l-hero-text">
            <p className="sticker tilt-l">A free demo, no sign-up</p>
            <h1>Make a page that says it for you.</h1>
            <p className="l-lede">
              Surprise Studio is a no-code page maker for Girlfriend&apos;s Day, birthdays, invitations and anniversaries. Attach pictures,
              change the words, pick the look. Then keep the page for good.
            </p>
            <div className="l-cta">
              <a className="btn primary big" href={editHref('girlfriend')}>
                Start building
                <Icon name="arrow" size={22} />
              </a>
              <button type="button" className="btn big" onClick={() => scrollToId('templates')}>Pick a template</button>
            </div>
            {resume && (
              <p className="resume">
                You have a draft in progress. <a href={editHref(resume)}>Continue where you left off</a>
              </p>
            )}
            <ul className="l-facts">
              <li>Works on your phone</li>
              <li>Everything stays on your device</li>
              <li>Download as one offline file</li>
            </ul>
          </div>
          <LivePreview />
        </section>

        <section id="how" className="l-how" aria-labelledby="how-h">
          <h2 id="how-h">Three steps, no code</h2>
          <ol>
            {STEPS.map((s) => (
              <li key={s.n}>
                <span className="step-n" aria-hidden="true">{s.n}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="templates" className="l-templates" aria-labelledby="tpl-h">
          <div className="l-sec-head">
            <h2 id="tpl-h">Pick a template</h2>
            <p>Each one is a starting point: words, colours, fonts and blocks. All sample text is made up, so replace it.</p>
          </div>
          <ul className="sheet">
            {TEMPLATES.map((t, n) => {
              const cfg = createConfig(t.id)
              return (
                <li key={t.id} className={n % 2 ? 'tilt-r' : 'tilt-l'}>
                  <a className="tile" href={editHref(t.id)}>
                    <span className="site thumb" style={themeVars(cfg)}>
                      <Art id={t.art} />
                    </span>
                    <span className="tile-name">{t.name}</span>
                    <span className="tile-blurb">{t.blurb}</span>
                    <span className="tile-go">
                      {hasDraft(t.id) ? 'Continue your draft' : 'Use this template'}
                      <Icon name="arrow" size={18} />
                    </span>
                  </a>
                </li>
              )
            })}
            <li className="tilt-l">
              <a className="tile scratch" href={editHref('blank')}>
                <span className="scratch-art" aria-hidden="true">
                  <Icon name="plus" size={44} />
                </span>
                <span className="tile-name">{BLANK.name}</span>
                <span className="tile-blurb">{BLANK.blurb}</span>
                <span className="tile-go">
                  {hasDraft('blank') ? 'Continue your draft' : 'Open a blank page'}
                  <Icon name="arrow" size={18} />
                </span>
              </a>
            </li>
          </ul>
        </section>

        <section className="l-blocks" aria-labelledby="blk-h">
          <h2 id="blk-h">Build with blocks</h2>
          <p>A page is a stack of blocks. Add, hide, duplicate and reorder them in any order.</p>
          <ul className="stickers">
            {BLOCK_META.map((b, n) => (
              <li key={b.type} className={`sticker c${n % 4}`} style={{ rotate: `${((n * 37) % 7) - 3}deg` }}>
                <strong>{b.label}</strong>
                <span>{b.hint}</span>
              </li>
            ))}
          </ul>
          <p className="aside-note">Pictures are resized on your device and stored privately in your browser.</p>
        </section>

        <section className="l-honest" aria-labelledby="honest-h">
          <h2 id="honest-h">No server, and that is on purpose</h2>
          <div className="honest-grid">
            <div>
              <h3>What you get</h3>
              <ul>
                <li>One downloadable HTML file with your pictures built in. Send it on WhatsApp or upload it to a free host.</li>
                <li>A full-screen preview of exactly what guests see.</li>
                <li>A text-only link that carries your words and design, without pictures.</li>
              </ul>
            </div>
            <div>
              <h3>What to know</h3>
              <ul>
                <li>Your work is saved in this browser only. Clearing site data removes it, so download your file.</li>
                <li>Replies go through WhatsApp or email apps, so nothing is collected by us.</li>
                <li>This is a portfolio demo. The sample names and text are invented.</li>
              </ul>
            </div>
          </div>
          <a className="btn primary big" href={editHref('girlfriend')}>
            Start building
            <Icon name="arrow" size={22} />
          </a>
        </section>
      </main>

      <footer className="l-foot">
        <p>Surprise Studio is a demo project. Sample copy is fictional.</p>
      </footer>
    </div>
  )
}
