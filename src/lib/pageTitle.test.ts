import { describe, expect, it } from 'vitest'
import { fileNameFor } from './exportHtml'
import { catchUpTitle, followHeroTitle } from './pageTitle'
import { createConfig } from './templates'
import type { SiteConfig } from './types'

const fresh = () => createConfig('girlfriend')
const hero = (c: SiteConfig, title: string): SiteConfig => ({
  ...c,
  blocks: c.blocks.map((b) => (b.type === 'hero' ? { ...b, title } : b)),
})
const typeHero = (c: SiteConfig, title: string) => followHeroTitle(c, hero(c, title))

describe('page title', () => {
  it('keeps the template title while nothing is changed', () => {
    const c = fresh()
    expect(followHeroTitle(c, c)).toBe(c)
    expect(catchUpTitle(c)).toBe(c)
  })
  it('follows the hero title, keystroke by keystroke', () => {
    let c = fresh()
    for (const t of ['F', 'Fo', 'For', 'For ', 'For Ada']) c = typeHero(c, t)
    expect(c.title).toBe('For Ada')
    expect(fileNameFor(c)).toBe('for-ada.html')
  })
  it('follows again after the hero title is emptied', () => {
    const c = typeHero(typeHero(fresh(), ''), 'For Ada')
    expect(c.title).toBe('For Ada')
  })
  it('leaves a hand-edited page title alone, also on later hero changes', () => {
    const c = typeHero({ ...typeHero(fresh(), 'For Ada'), title: 'Our page' }, 'For Bo')
    expect(c.title).toBe('Our page')
    expect(catchUpTitle(c)).toBe(c)
  })
  it('brings a saved draft that still holds the sample name up to date', () => {
    const c = catchUpTitle(hero(fresh(), 'For Ada'))
    expect(c.title).toBe('For Ada')
    expect(typeHero(c, 'For Bo').title).toBe('For Bo')
  })
  it('keeps following a title longer than the page title allows', () => {
    const long = 'word '.repeat(30)
    const c = typeHero(typeHero(fresh(), long), 'For Ada')
    expect(c.title).toBe('For Ada')
  })
})
