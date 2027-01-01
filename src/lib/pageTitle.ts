import { createConfig } from './templates'
import type { HeroBlock, SiteConfig } from './types'

const isHero = (b: SiteConfig['blocks'][number]): b is HeroBlock => b.type === 'hero'
const asTitle = (text: string) => text.replace(/\s+/g, ' ').trim().slice(0, 100)

/**
 * The page title names the browser tab and the downloaded file. It follows the hero title
 * while it is empty, still the template's own, or still equal to the hero title before the change.
 */
export function followHeroTitle(prev: SiteConfig, next: SiteConfig): SiteConfig {
  const after = next.blocks.find(isHero)
  const before = after && prev.blocks.filter(isHero).find((b) => b.id === after.id)
  if (!after || !before || before.title === after.title || prev.title !== next.title) return next
  const follows = prev.title === '' || prev.title === asTitle(before.title) || prev.title === createConfig(prev.templateId).title
  return follows ? { ...next, title: asTitle(after.title) } : next
}

/** For drafts saved while the title still held the template's sample name. */
export function catchUpTitle(config: SiteConfig): SiteConfig {
  const start = createConfig(config.templateId)
  const hero = config.blocks.find(isHero)
  const first = start.blocks.find(isHero)
  if (!hero || !first || hero.title === first.title) return config
  if (config.title !== start.title && config.title !== '') return config
  return { ...config, title: asTitle(hero.title) }
}
