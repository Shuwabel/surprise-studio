import { useEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from 'react'
import { Dialog } from '../components/Dialog'
import { Icon, Logo } from '../components/Icon'
import { BlockFields } from '../editor/BlockFields'
import { ShareDialog } from '../editor/ShareDialog'
import { ThemePanel } from '../editor/ThemePanel'
import { BLOCK_META, blockLabel, duplicateBlock, moveItem, newBlock } from '../lib/blocks'
import { formatBytes } from '../lib/imageMath'
import { getTemplateInfo } from '../lib/templates'
import type { Block, BlockType, SiteConfig, TemplateId, Theme } from '../lib/types'
import { SiteView } from '../site/SiteView'
import { useEditor } from '../state/useEditor'
import { useImages } from '../state/images'

type Device = 'phone' | 'tablet' | 'desktop'
const DEVICES: { id: Device; label: string; width: string; icon: 'phone' | 'tablet' | 'desktop' }[] = [
  { id: 'phone', label: 'Phone', width: '390px', icon: 'phone' },
  { id: 'tablet', label: 'Tablet', width: '768px', icon: 'tablet' },
  { id: 'desktop', label: 'Desktop', width: '100%', icon: 'desktop' },
]

function blockTitle(b: Block): string {
  switch (b.type) {
    case 'hero':
      return b.title || 'Hero'
    case 'quote':
      return b.text || 'Quote'
    case 'signature':
      return b.name || 'Signature'
    case 'rsvp':
    case 'countdown':
    case 'details':
    case 'message':
    case 'gallery':
    case 'timeline':
    case 'reasons':
      return b.heading || blockLabel(b.type)
  }
}

export function Editor({ templateId }: { templateId: TemplateId }) {
  const ed = useEditor(templateId)
  const images = useImages()
  const info = getTemplateInfo(templateId)
  const { config } = ed
  const [tab, setTab] = useState<'blocks' | 'theme'>('blocks')
  const [view, setView] = useState<'edit' | 'preview'>('edit')
  const [device, setDevice] = useState<Device>('phone')
  const [openId, setOpenId] = useState<string | null>(config.blocks[0]?.id ?? null)
  const [adding, setAdding] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [dragId, setDragId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const [focusHandle, setFocusHandle] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const [deleted, setDeleted] = useState<{ label: string; config: SiteConfig } | null>(null)
  const [focusContact, setFocusContact] = useState<string | null>(null)
  const stage = useRef<HTMLDivElement>(null)

  const patchConfig = (fn: (c: SiteConfig) => SiteConfig, key?: string) => ed.update(fn, key)
  const patchBlock = (id: string, patch: Record<string, unknown>, key?: string) =>
    patchConfig((c) => ({ ...c, blocks: c.blocks.map((b) => (b.id === id ? ({ ...b, ...patch } as Block) : b)) }), key)
  const patchTheme = (patch: Partial<Theme>, key?: string) => patchConfig((c) => ({ ...c, theme: { ...c.theme, ...patch } }), key)

  useEffect(() => {
    document.title = `Editing: ${config.title || 'My page'} - Surprise Studio`
  }, [config.title])

  // A dropped file outside a picture slot must not make the browser leave the app.
  useEffect(() => {
    const stop = (e: globalThis.DragEvent) => {
      if (e.dataTransfer?.types.includes('Files')) e.preventDefault()
    }
    window.addEventListener('dragover', stop)
    window.addEventListener('drop', stop)
    return () => {
      window.removeEventListener('dragover', stop)
      window.removeEventListener('drop', stop)
    }
  }, [])

  useEffect(() => {
    if (!focusHandle) return
    document.querySelector<HTMLElement>(`[data-handle="${focusHandle}"]`)?.focus()
    setFocusHandle(null)
  }, [focusHandle, config.blocks])

  useEffect(() => {
    if (!focusContact) return
    const field = document.querySelector<HTMLElement>(`#fields-${CSS.escape(focusContact)} :is(input[type="tel"], input[type="email"])`)
    field?.focus({ preventScroll: true })
    field?.scrollIntoView({ block: 'center' })
    setFocusContact(null)
  }, [focusContact])

  const saveText = useMemo(() => {
    if (ed.save.kind === 'error') return 'Not saved. Browser storage may be full or blocked.'
    return 'Saved on this device'
  }, [ed.save.kind])

  function scrollPreviewTo(id: string) {
    const root = stage.current
    const el = root?.querySelector<HTMLElement>(`#b-${CSS.escape(id)}`)
    if (!root || !el) return
    const top = root.scrollTop + el.getBoundingClientRect().top - root.getBoundingClientRect().top - 12
    root.scrollTo({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  function select(id: string) {
    setOpenId((cur) => (cur === id ? null : id))
    if (openId !== id) scrollPreviewTo(id)
  }

  function move(id: string, to: number) {
    const from = config.blocks.findIndex((b) => b.id === id)
    if (to < 0 || to >= config.blocks.length || from < 0) return
    patchConfig((c) => ({ ...c, blocks: moveItem(c.blocks, from, to) }))
    setStatus(`${blockLabel(config.blocks[from].type)} moved to position ${to + 1} of ${config.blocks.length}.`)
    setFocusHandle(id)
  }

  function addBlock(type: BlockType) {
    const b = newBlock(type)
    const at = openId ? config.blocks.findIndex((x) => x.id === openId) + 1 : config.blocks.length
    patchConfig((c) => ({ ...c, blocks: [...c.blocks.slice(0, at), b, ...c.blocks.slice(at)] }))
    setOpenId(b.id)
    setAdding(false)
    setStatus(`${blockLabel(type)} block added.`)
    setTimeout(() => scrollPreviewTo(b.id), 80)
  }

  function remove(id: string) {
    const idx = config.blocks.findIndex((b) => b.id === id)
    const label = blockLabel(config.blocks[idx].type)
    const next = { ...config, blocks: config.blocks.filter((b) => b.id !== id) }
    patchConfig(() => next)
    setDeleted({ label, config: next })
    setOpenId(config.blocks[idx + 1]?.id ?? config.blocks[idx - 1]?.id ?? null)
    setStatus(`${label} block deleted.`)
  }

  function addContact(id: string) {
    setSharing(false)
    setView('edit')
    setTab('blocks')
    setOpenId(id)
    setFocusContact(id)
  }

  function duplicate(id: string) {
    const idx = config.blocks.findIndex((b) => b.id === id)
    const copy = duplicateBlock(config.blocks[idx])
    patchConfig((c) => ({ ...c, blocks: [...c.blocks.slice(0, idx + 1), copy, ...c.blocks.slice(idx + 1)] }))
    setOpenId(copy.id)
    setStatus(`${blockLabel(copy.type)} block duplicated.`)
  }

  function onHandleKey(e: KeyboardEvent, id: string, idx: number) {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      move(id, idx - 1)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      move(id, idx + 1)
    }
  }

  function onDragStart(e: DragEvent, id: string) {
    setDragId(id)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', id)
    const row = (e.currentTarget as HTMLElement).closest('li')
    if (row) e.dataTransfer.setDragImage(row, 20, 20)
  }
  function onDropOn(e: DragEvent, id: string) {
    e.preventDefault()
    if (dragId && dragId !== id) {
      const to = config.blocks.findIndex((b) => b.id === id)
      move(dragId, to)
    }
    setDragId(null)
    setOverId(null)
  }

  const device$ = DEVICES.find((d) => d.id === device) ?? DEVICES[0]
  const quotaPct = images.quota ? Math.min(100, (images.usage.bytes / images.quota) * 100) : null

  return (
    <div className="ed" data-view={view}>
      <header className="ed-top">
        <a className="back" href="#/" aria-label="Back to the start page">
          <Logo size={30} />
          <span className="brand-name">Surprise Studio</span>
        </a>
        <label className="title-field">
          <span>Page title</span>
          <input type="text" value={config.title} maxLength={100} placeholder="My page" onChange={(e) => patchConfig((c) => ({ ...c, title: e.target.value }), 'title')} />
        </label>
        <div className="ed-tools">
          <button type="button" className="icon-btn" onClick={ed.undo} disabled={!ed.canUndo} aria-label="Undo (Ctrl+Z)" title="Undo (Ctrl+Z)">
            <Icon name="undo" />
          </button>
          <button type="button" className="icon-btn" onClick={ed.redo} disabled={!ed.canRedo} aria-label="Redo (Ctrl+Shift+Z)" title="Redo (Ctrl+Shift+Z)">
            <Icon name="redo" />
          </button>
          <button type="button" className="btn small ghost hide-narrow" onClick={() => setConfirmReset(true)}>
            <Icon name="reset" size={18} />
            Reset to template
          </button>
          <button type="button" className="btn small primary" onClick={() => setSharing(true)}>
            <Icon name="download" size={18} />
            Take it with you
          </button>
        </div>
        <p className={`save-state ${ed.save.kind}`} aria-hidden="true">
          {ed.save.kind === 'saving' ? 'Saving...' : saveText}
        </p>
        <p className="visually-hidden" role="status" aria-live="polite">{status}</p>
        <p className="visually-hidden" role="status" aria-live="polite">{ed.save.kind === 'saving' ? '' : saveText}</p>
      </header>

      <div className="ed-bar">
        <div className="ed-switch" role="tablist" aria-label="Editor view">
          <button type="button" role="tab" aria-selected={view === 'edit'} className={view === 'edit' ? 'on' : ''} onClick={() => setView('edit')}>
            <Icon name="pencil" size={18} /> Edit
          </button>
          <button type="button" role="tab" aria-selected={view === 'preview'} className={view === 'preview' ? 'on' : ''} onClick={() => setView('preview')}>
            <Icon name="eyeview" size={18} /> Preview
          </button>
        </div>
        <div className="ed-history">
          <button type="button" className="icon-btn" onClick={ed.undo} disabled={!ed.canUndo} aria-label="Undo (Ctrl+Z)" title="Undo (Ctrl+Z)">
            <Icon name="undo" />
          </button>
          <button type="button" className="icon-btn" onClick={ed.redo} disabled={!ed.canRedo} aria-label="Redo (Ctrl+Shift+Z)" title="Redo (Ctrl+Shift+Z)">
            <Icon name="redo" />
          </button>
        </div>
      </div>

      <div className="ed-body" id="main" tabIndex={-1}>
        <aside className="ed-panel" aria-label="Editing panel">
          <div className="panel-tabs" role="tablist" aria-label="Panel sections">
            <button type="button" role="tab" id="tab-blocks" aria-selected={tab === 'blocks'} aria-controls="pane-blocks" className={tab === 'blocks' ? 'on' : ''} onClick={() => setTab('blocks')}>
              <Icon name="blocks" size={18} /> Blocks
            </button>
            <button type="button" role="tab" id="tab-theme" aria-selected={tab === 'theme'} aria-controls="pane-theme" className={tab === 'theme' ? 'on' : ''} onClick={() => setTab('theme')}>
              <Icon name="palette" size={18} /> Theme
            </button>
          </div>

          <div className="panel-scroll">
            {tab === 'blocks' ? (
              <div role="tabpanel" id="pane-blocks" aria-labelledby="tab-blocks">
                <p className="panel-note">
                  {info?.name}. Sample words, made up for the demo. Change anything. <span className="muted">Drag the grip or use the arrow keys on it to reorder.</span>
                </p>
                <ol className="blocks">
                  {config.blocks.map((b, i) => {
                    const open = openId === b.id
                    return (
                      <li
                        key={b.id}
                        className={`block-row${open ? ' open' : ''}${b.hidden ? ' is-hidden' : ''}${dragId === b.id ? ' dragging' : ''}${overId === b.id && dragId !== b.id ? ' over' : ''}`}
                        onDragOver={(e) => {
                          if (!dragId) return
                          e.preventDefault()
                          setOverId(b.id)
                        }}
                        onDrop={(e) => onDropOn(e, b.id)}
                      >
                        <div className="block-head">
                          <button
                            type="button"
                            className="handle"
                            draggable
                            data-handle={b.id}
                            aria-label={`Reorder ${blockLabel(b.type)}, position ${i + 1} of ${config.blocks.length}. Use arrow up and down.`}
                            onKeyDown={(e) => onHandleKey(e, b.id, i)}
                            onDragStart={(e) => onDragStart(e, b.id)}
                            onDragEnd={() => {
                              setDragId(null)
                              setOverId(null)
                            }}
                          >
                            <Icon name="grip" size={20} />
                          </button>
                          <button type="button" className="block-title" aria-expanded={open} aria-controls={`fields-${b.id}`} onClick={() => select(b.id)}>
                            <span className="block-type">{blockLabel(b.type)}{b.hidden && ' (hidden)'}</span>
                            <span className="block-name">{blockTitle(b)}</span>
                          </button>
                          <button type="button" className="icon-btn" aria-label={`Move ${blockLabel(b.type)} up`} disabled={i === 0} onClick={() => move(b.id, i - 1)}>
                            <Icon name="up" size={18} />
                          </button>
                          <button type="button" className="icon-btn" aria-label={`Move ${blockLabel(b.type)} down`} disabled={i === config.blocks.length - 1} onClick={() => move(b.id, i + 1)}>
                            <Icon name="down" size={18} />
                          </button>
                        </div>
                        {open && (
                          <div className="block-fields" id={`fields-${b.id}`}>
                            <div className="block-actions">
                              <button type="button" className="btn small ghost" onClick={() => patchBlock(b.id, { hidden: !b.hidden })} aria-pressed={b.hidden}>
                                <Icon name={b.hidden ? 'eye' : 'eyeOff'} size={18} />
                                {b.hidden ? 'Show block' : 'Hide block'}
                              </button>
                              <button type="button" className="btn small ghost" onClick={() => duplicate(b.id)}>
                                <Icon name="copy" size={18} />
                                Duplicate
                              </button>
                              <button type="button" className="btn small ghost danger" onClick={() => remove(b.id)}>
                                <Icon name="trash" size={18} />
                                Delete
                              </button>
                            </div>
                            <BlockFields block={b} patch={(p, key) => patchBlock(b.id, p, key)} />
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ol>
                {config.blocks.length === 0 && <p className="panel-note">No blocks yet. Add one to begin.</p>}
                <button type="button" className="btn add-block" onClick={() => setAdding(true)}>
                  <Icon name="plus" size={20} />
                  Add a block
                </button>
              </div>
            ) : (
              <div role="tabpanel" id="pane-theme" aria-labelledby="tab-theme">
                <ThemePanel theme={config.theme} onChange={patchTheme} />
              </div>
            )}
          </div>

          {deleted?.config === config && (
            <div className="undo-bar">
              <span>{deleted.label} deleted</span>
              <button type="button" className="btn small" onClick={ed.undo}>
                <Icon name="undo" size={18} />
                Undo
              </button>
            </div>
          )}

          <footer className="panel-foot">
            <div className="usage">
              <span>
                Pictures on this device: {images.usage.count} ({formatBytes(images.usage.bytes)})
              </span>
              {quotaPct !== null && (
                <span className="meter" role="img" aria-label={`${quotaPct.toFixed(1)} percent of browser storage used`}>
                  <i style={{ width: images.usage.bytes ? `${Math.max(2, quotaPct)}%` : 0 }} />
                </span>
              )}
            </div>
            {!images.available && <p className="warn" role="status">This browser blocks picture storage, so pictures cannot be saved here.</p>}
            <button type="button" className="btn small ghost show-narrow" onClick={() => setConfirmReset(true)}>
              <Icon name="reset" size={18} />
              Reset to template
            </button>
          </footer>
        </aside>

        <section className="ed-preview" aria-label="Live preview">
          <div className="preview-bar">
            <div className="seg" role="radiogroup" aria-label="Preview width">
              {DEVICES.map((d) => (
                <label key={d.id} className={device === d.id ? 'on' : ''}>
                  <input type="radio" name="device" checked={device === d.id} onChange={() => setDevice(d.id)} />
                  <Icon name={d.icon} size={20} />
                  <span>{d.label}</span>
                </label>
              ))}
            </div>
            <a className="btn small ghost" href="#/preview" target="_blank" rel="noopener">
              <Icon name="expand" size={18} />
              Full screen
            </a>
          </div>
          <div className="stage" ref={stage}>
            <div className={`device dev-${device}`} style={{ maxWidth: device$.width }}>
              <SiteView config={config} resolve={images.resolve} mode="preview" />
            </div>
          </div>
        </section>
      </div>

      <Dialog open={adding} onClose={() => setAdding(false)} title="Add a block">
        <ul className="add-list">
          {BLOCK_META.map((m) => (
            <li key={m.type}>
              <button type="button" onClick={() => addBlock(m.type)}>
                <strong>{m.label}</strong>
                <span>{m.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </Dialog>

      <Dialog open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset to template?">
        <p>
          This puts back the original words, design and block order of the {info?.name ?? 'template'}. Your uploaded pictures are removed from the page.
          You can still undo it with Ctrl+Z.
        </p>
        <div className="dialog-actions">
          <button type="button" className="btn ghost" onClick={() => setConfirmReset(false)}>Keep my page</button>
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              ed.reset()
              setOpenId(null)
              setConfirmReset(false)
              setStatus('Page reset to the template.')
            }}
          >
            Reset page
          </button>
        </div>
      </Dialog>

      <ShareDialog open={sharing} onClose={() => setSharing(false)} config={config} onAddContact={addContact} />
    </div>
  )
}
