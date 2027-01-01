import { useEffect, useState } from 'react'
import { Icon } from '../components/Icon'
import { loadDraft, lastTemplate } from '../lib/drafts'
import { catchUpTitle } from '../lib/pageTitle'
import { decodeConfig } from '../lib/shareToken'
import { editHref } from '../lib/route'
import type { SiteConfig } from '../lib/types'
import { SiteView } from '../site/SiteView'
import { useImages } from '../state/images'

/** Full-screen preview of the draft you were last editing, using your own pictures. */
export function FullPreview() {
  const images = useImages()
  const last = lastTemplate()
  const config = last ? loadDraft(last) : null
  useEffect(() => {
    document.title = config ? `${config.title} - preview` : 'Preview - Surprise Studio'
  }, [config])

  if (!config || !last) {
    return (
      <div className="notice">
        <h1>Nothing to preview yet</h1>
        <p>Open a template, make a change, and the full-screen preview will show your page here.</p>
        <a className="btn primary" href="#/">Pick a template</a>
      </div>
    )
  }
  return (
    <div className="viewer">
      <div className="viewer-bar">
        <a className="btn small" href={editHref(last)}>
          <Icon name="left" size={18} />
          Back to the editor
        </a>
        <span>Full-screen preview. This is what guests will see.</span>
      </div>
      {!images.ready ? <p className="notice">Loading your pictures...</p> : <SiteView config={config} resolve={images.resolve} mode="preview" />}
    </div>
  )
}

/** View-only page opened from a text-only share link. */
export function SharedView({ token }: { token: string }) {
  const [config, setConfig] = useState<SiteConfig | null | undefined>(undefined)
  useEffect(() => {
    let alive = true
    setConfig(undefined)
    decodeConfig(token).then((c) => alive && setConfig(c && catchUpTitle(c)))
    return () => {
      alive = false
    }
  }, [token])
  useEffect(() => {
    document.title = config ? `${config.title} - shared page` : 'Shared page - Surprise Studio'
  }, [config])

  if (config === undefined) return <p className="notice" role="status">Opening the shared page...</p>
  if (config === null) {
    return (
      <div className="notice">
        <h1>This link could not be opened</h1>
        <p>It may have been cut off when it was copied, or this browser cannot unpack it. Ask the sender for a fresh link.</p>
        <a className="btn primary" href="#/">Go to Surprise Studio</a>
      </div>
    )
  }
  return (
    <div className="viewer">
      <div className="viewer-bar note">
        <span>
          This is a text-only copy. The pictures stay on the creator&apos;s device, so drawn placeholders show where they go.
        </span>
        <a className="btn small" href="#/">Make your own</a>
      </div>
      <SiteView key={token} config={config} resolve={() => undefined} mode="view" />
    </div>
  )
}
