// Self-hosted fonts (no external requests). CSS is for the app; URLs are used to embed fonts in downloads.
import '@fontsource/fraunces/latin-400.css'
import '@fontsource/fraunces/latin-700.css'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/bricolage-grotesque/latin-400.css'
import '@fontsource/bricolage-grotesque/latin-700.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-700.css'
import '@fontsource/dm-serif-display/latin-400.css'
import '@fontsource/caveat/latin-400.css'
import '@fontsource/caveat/latin-700.css'
import '@fontsource/space-grotesk/latin-400.css'
import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/playfair-display/latin-400.css'
import '@fontsource/playfair-display/latin-700.css'
import '@fontsource/lora/latin-400.css'
import '@fontsource/lora/latin-700.css'
import fraunces_400 from '@fontsource/fraunces/files/fraunces-latin-400-normal.woff2?url'
import fraunces_700 from '@fontsource/fraunces/files/fraunces-latin-700-normal.woff2?url'
import nunito_400 from '@fontsource/nunito/files/nunito-latin-400-normal.woff2?url'
import nunito_700 from '@fontsource/nunito/files/nunito-latin-700-normal.woff2?url'
import bricolage_grotesque_400 from '@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-400-normal.woff2?url'
import bricolage_grotesque_700 from '@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff2?url'
import dm_sans_400 from '@fontsource/dm-sans/files/dm-sans-latin-400-normal.woff2?url'
import dm_sans_700 from '@fontsource/dm-sans/files/dm-sans-latin-700-normal.woff2?url'
import dm_serif_display_400 from '@fontsource/dm-serif-display/files/dm-serif-display-latin-400-normal.woff2?url'
import caveat_400 from '@fontsource/caveat/files/caveat-latin-400-normal.woff2?url'
import caveat_700 from '@fontsource/caveat/files/caveat-latin-700-normal.woff2?url'
import space_grotesk_400 from '@fontsource/space-grotesk/files/space-grotesk-latin-400-normal.woff2?url'
import space_grotesk_700 from '@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2?url'
import playfair_display_400 from '@fontsource/playfair-display/files/playfair-display-latin-400-normal.woff2?url'
import playfair_display_700 from '@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff2?url'
import lora_400 from '@fontsource/lora/files/lora-latin-400-normal.woff2?url'
import lora_700 from '@fontsource/lora/files/lora-latin-700-normal.woff2?url'

interface FontFile {
  family: string
  weight: number
  url: string
}

const FILES: FontFile[] = [
  { family: 'Fraunces', weight: 400, url: fraunces_400 },
  { family: 'Fraunces', weight: 700, url: fraunces_700 },
  { family: 'Nunito', weight: 400, url: nunito_400 },
  { family: 'Nunito', weight: 700, url: nunito_700 },
  { family: 'Bricolage Grotesque', weight: 400, url: bricolage_grotesque_400 },
  { family: 'Bricolage Grotesque', weight: 700, url: bricolage_grotesque_700 },
  { family: 'DM Sans', weight: 400, url: dm_sans_400 },
  { family: 'DM Sans', weight: 700, url: dm_sans_700 },
  { family: 'DM Serif Display', weight: 400, url: dm_serif_display_400 },
  { family: 'Caveat', weight: 400, url: caveat_400 },
  { family: 'Caveat', weight: 700, url: caveat_700 },
  { family: 'Space Grotesk', weight: 400, url: space_grotesk_400 },
  { family: 'Space Grotesk', weight: 700, url: space_grotesk_700 },
  { family: 'Playfair Display', weight: 400, url: playfair_display_400 },
  { family: 'Playfair Display', weight: 700, url: playfair_display_700 },
  { family: 'Lora', weight: 400, url: lora_400 },
  { family: 'Lora', weight: 700, url: lora_700 },
]

async function toDataUrl(url: string): Promise<string> {
  const buf = new Uint8Array(await (await fetch(url)).arrayBuffer())
  let bin = ''
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000))
  return `data:font/woff2;base64,${btoa(bin)}`
}

/** @font-face rules (fonts embedded as data URLs) for the given families, for the downloaded file. */
export async function embeddedFontCss(families: string[]): Promise<string> {
  const wanted = FILES.filter((f) => families.includes(f.family))
  const rules = await Promise.all(
    wanted.map(async (f) => {
      try {
        const data = await toDataUrl(f.url)
        return `@font-face{font-family:'${f.family}';font-style:normal;font-weight:${f.weight};font-display:swap;src:url(${data}) format('woff2')}`
      } catch {
        return ''
      }
    }),
  )
  return rules.join('')
}
