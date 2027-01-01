import { collectImageIds } from './blocks'
import { sanitizeConfig } from './config'
import { catchUpTitle } from './pageTitle'
import type { SiteConfig, TemplateId } from './types'

const PREFIX = 'ss:draft:'
const LAST = 'ss:last'

export function loadDraft(id: TemplateId): SiteConfig | null {
  try {
    const raw = localStorage.getItem(PREFIX + id)
    if (!raw) return null
    const cfg = sanitizeConfig(JSON.parse(raw))
    return cfg ? catchUpTitle({ ...cfg, templateId: id }) : null
  } catch {
    return null
  }
}

/** Returns false when the browser refused to store it (full or blocked). */
export function saveDraft(config: SiteConfig): boolean {
  try {
    localStorage.setItem(PREFIX + config.templateId, JSON.stringify(config))
    localStorage.setItem(LAST, config.templateId)
    return true
  } catch {
    return false
  }
}

export function hasDraft(id: string): boolean {
  try {
    return localStorage.getItem(PREFIX + id) !== null
  } catch {
    return false
  }
}

export function clearDraft(id: TemplateId): void {
  try {
    localStorage.removeItem(PREFIX + id)
  } catch {
    /* ignore */
  }
}

export function lastTemplate(): TemplateId | null {
  try {
    const id = localStorage.getItem(LAST)
    return id && hasDraft(id) ? (id as TemplateId) : null
  } catch {
    return null
  }
}

/** Picture ids used by any saved draft, so cleaning up never deletes another draft's pictures. */
export function savedImageIds(): Set<string> {
  const ids = new Set<string>()
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key || !key.startsWith(PREFIX)) continue
      const cfg = sanitizeConfig(JSON.parse(localStorage.getItem(key) ?? 'null'))
      if (cfg) collectImageIds(cfg.blocks).forEach((id) => ids.add(id))
    }
  } catch {
    /* ignore */
  }
  return ids
}
