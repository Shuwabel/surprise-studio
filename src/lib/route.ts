import { isTemplateId } from './templates'
import type { TemplateId } from './types'

export type Route =
  | { name: 'home' }
  | { name: 'edit'; id: TemplateId }
  | { name: 'preview' }
  | { name: 'view'; token: string }
  | { name: 'missing' }

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '')
  if (path === '' || path === '/') return { name: 'home' }
  const parts = path.split('/').filter(Boolean)
  if (parts[0] === 'edit' && parts[1] && isTemplateId(parts[1]) && parts.length === 2) {
    return { name: 'edit', id: parts[1] }
  }
  if (parts[0] === 'preview' && parts.length === 1) return { name: 'preview' }
  if (parts[0] === 'view' && parts[1] && parts.length === 2) return { name: 'view', token: parts[1] }
  return { name: 'missing' }
}

export const editHref = (id: string) => `#/edit/${id}`
