import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { collectImageIds } from '../lib/blocks'
import { loadDraft, saveDraft, savedImageIds } from '../lib/drafts'
import { canRedo, canUndo, createHistory, pushHistory, redo, undo, type History } from '../lib/history'
import { followHeroTitle } from '../lib/pageTitle'
import { createConfig } from '../lib/templates'
import type { SiteConfig, TemplateId } from '../lib/types'
import { useImages } from './images'

export type SaveState = { kind: 'saved' | 'saving' | 'error'; at: number }

export function useEditor(templateId: TemplateId) {
  const images = useImages()
  const [history, setHistory] = useState<History<SiteConfig>>(() => createHistory(loadDraft(templateId) ?? createConfig(templateId)))
  const [save, setSave] = useState<SaveState>({ kind: 'saved', at: 0 })
  const config = history.present
  const first = useRef(true)

  const update = useCallback((fn: (c: SiteConfig) => SiteConfig, key?: string) => {
    setHistory((h) => pushHistory(h, followHeroTitle(h.present, fn(h.present)), { key }))
  }, [])

  const undoStep = useCallback(() => setHistory((h) => undo(h)), [])
  const redoStep = useCallback(() => setHistory((h) => redo(h)), [])
  const reset = useCallback(() => {
    setHistory((h) => pushHistory(h, createConfig(templateId)))
  }, [templateId])

  // Autosave the config shortly after changes.
  useEffect(() => {
    if (first.current) {
      first.current = false
      if (loadDraft(templateId)) return
    }
    setSave({ kind: 'saving', at: Date.now() })
    const t = window.setTimeout(() => {
      const ok = saveDraft(config)
      setSave({ kind: ok ? 'saved' : 'error', at: Date.now() })
    }, 350)
    return () => window.clearTimeout(t)
  }, [config, templateId])

  // Flush on tab close so the last keystrokes are never lost.
  useEffect(() => {
    const flush = () => saveDraft(history.present)
    window.addEventListener('pagehide', flush)
    return () => window.removeEventListener('pagehide', flush)
  }, [history.present])

  // Delete stored pictures nothing refers to (including undo history and other drafts).
  const { ready, prune } = images
  useEffect(() => {
    if (!ready) return
    const t = window.setTimeout(() => {
      const keep = savedImageIds()
      for (const c of [...history.past, history.present, ...history.future]) collectImageIds(c.blocks).forEach((id) => keep.add(id))
      prune(keep)
    }, 1500)
    return () => window.clearTimeout(t)
  }, [history, ready, prune])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === 'z' && !e.shiftKey) {
        e.preventDefault()
        undoStep()
      } else if ((k === 'z' && e.shiftKey) || k === 'y') {
        e.preventDefault()
        redoStep()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undoStep, redoStep])

  return useMemo(
    () => ({
      config,
      update,
      undo: undoStep,
      redo: redoStep,
      reset,
      canUndo: canUndo(history),
      canRedo: canRedo(history),
      save,
    }),
    [config, update, undoStep, redoStep, reset, history, save],
  )
}
