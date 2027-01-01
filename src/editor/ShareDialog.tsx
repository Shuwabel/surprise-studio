import { useState } from 'react'
import { Dialog } from '../components/Dialog'
import { Icon } from '../components/Icon'
import { collectImageIds } from '../lib/blocks'
import { buildExportHtml, fileNameFor, fontFamiliesFor } from '../lib/exportHtml'
import { formatBytes } from '../lib/imageMath'
import { rsvpBase } from '../lib/runtime'
import { encodeConfig } from '../lib/shareToken'
import type { SiteConfig } from '../lib/types'
import { embeddedFontCss } from '../site/fonts'
import { useImages } from '../state/images'

interface Props {
  open: boolean
  onClose: () => void
  config: SiteConfig
  /** Take the person to the reply contact of this RSVP block. */
  onAddContact: (blockId: string) => void
}

export function ShareDialog({ open, onClose, config, onAddContact }: Props) {
  const images = useImages()
  const [downloading, setDownloading] = useState(false)
  const [downloadMsg, setDownloadMsg] = useState('')
  const [link, setLink] = useState('')
  const [linkMsg, setLinkMsg] = useState('')

  const noReply = config.blocks.find((b) => b.type === 'rsvp' && !b.hidden && !rsvpBase(b))
  const contact = noReply?.type === 'rsvp' && noReply.method === 'email' ? 'email address' : 'WhatsApp number'

  async function download() {
    setDownloading(true)
    setDownloadMsg('')
    try {
      const ids = collectImageIds(config.blocks.filter((b) => !b.hidden))
      const [dataUrls, fontCss] = await Promise.all([images.dataUrls(ids), embeddedFontCss(fontFamiliesFor(config))])
      const html = buildExportHtml(config, { images: dataUrls, fontCss })
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileNameFor(config)
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 2000)
      setDownloadMsg(`Saved ${a.download} (${formatBytes(blob.size)}). Open it in any browser, even offline.`)
    } catch {
      setDownloadMsg('The file could not be built. Try again, or remove a large picture first.')
    } finally {
      setDownloading(false)
    }
  }

  async function copyLink() {
    setLinkMsg('')
    const token = await encodeConfig(config)
    const url = `${location.origin}${location.pathname}#/view/${token}`
    setLink(url)
    try {
      await navigator.clipboard.writeText(url)
      setLinkMsg('Link copied. Anyone who opens it sees your words and design.')
    } catch {
      setLinkMsg('Your browser blocked automatic copying. Select the link below and copy it yourself.')
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="Take it with you" wide>
      <p className="lead">
        There is no server behind Surprise Studio, so nothing is posted online for you. Here are three honest ways to share your page.
      </p>
      {noReply && (
        <div className="warn share-warn">
          <span>Guests cannot reply: the RSVP has no working {contact}.</span>
          <button type="button" className="link-btn" onClick={() => onAddContact(noReply.id)}>
            Add {contact}
          </button>
        </div>
      )}
      <ol className="share-list">
        <li>
          <h3>Download your site</h3>
          <p>
            Saves one file that holds everything: your words, design, countdown and pictures. It works offline. Send it on WhatsApp, or
            upload it to any free web host to give it its own address.
          </p>
          <button type="button" className="btn primary" onClick={() => void download()} disabled={downloading}>
            <Icon name="download" size={20} />
            {downloading ? 'Building your file...' : 'Download your site'}
          </button>
          <p className="share-msg" role="status">{downloadMsg}</p>
        </li>
        <li>
          <h3>Open full-screen preview</h3>
          <p>See the page exactly as a guest would, with no editor around it. This only works in this browser, because your pictures live on this device.</p>
          <a className="btn" href="#/preview" target="_blank" rel="noopener">
            <Icon name="expand" size={20} />
            Open full-screen preview
          </a>
        </li>
        <li>
          <h3>Copy text-only share link</h3>
          <p>
            Puts your words and design into a link, without pictures. Whoever opens it sees your page with drawn placeholders where pictures
            go, plus a note that pictures stay on your device. Good for a quick look, not for a finished surprise.
          </p>
          <button type="button" className="btn" onClick={() => void copyLink()}>
            <Icon name="link" size={20} />
            Copy text-only share link
          </button>
          <p className="share-msg" role="status">{linkMsg}</p>
          {link && (
            <label className="field">
              <span>Your link ({link.length.toLocaleString()} characters)</span>
              <input type="text" readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
            </label>
          )}
        </li>
      </ol>
    </Dialog>
  )
}
