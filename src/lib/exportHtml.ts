import { renderToStaticMarkup } from 'react-dom/server'
import siteCss from '../site/site.css?raw'
import { Site } from '../site/Site'
import { getFont } from './palettes'
import { initSiteRuntime } from './runtime'
import type { SiteConfig } from './types'
import { createElement } from 'react'

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function fontFamiliesFor(config: SiteConfig): string[] {
  const f = getFont(config.theme.font)
  return [...new Set([f.display, f.body])]
}

export function fileNameFor(config: SiteConfig): string {
  const slug = config.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
  return `${slug || 'my-page'}.html`
}

/** The runtime function's source text, ready to embed in a script tag. */
export function runtimeSource(): string {
  return `(${initSiteRuntime.toString()})(document.body);`.replace(/<\/script/gi, '<\\/script')
}

export interface ExportOptions {
  /** Map of picture id to data URL. */
  images: Record<string, string>
  /** @font-face rules with embedded fonts. */
  fontCss?: string
  now?: number
}

/** Build one self-contained HTML document: inline CSS, inline script, pictures as data URLs. */
export function buildExportHtml(config: SiteConfig, opts: ExportOptions): string {
  const body = renderToStaticMarkup(
    createElement(Site, {
      config,
      mode: 'export',
      resolve: (id: string) => opts.images[id],
      now: opts.now,
    }),
  )
  const title = escapeHtml(config.title || 'My page')
  const first = config.blocks.find((b) => b.type === 'hero')
  const description = escapeHtml(first && first.type === 'hero' ? first.subtitle : config.title)
  const pageCss = `html,body{margin:0;min-height:100%;background:${config.theme.bg}}.site{min-height:100vh}`
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<style>
${opts.fontCss ?? ''}
${pageCss}
${siteCss}
</style>
</head>
<body>
${body}
<script>
${runtimeSource()}
</script>
</body>
</html>
`
}
