# Surprise Studio

A live demo of a no-code page maker. Anyone can build a Girlfriend's Day page, a birthday page, an invitation or an anniversary page by attaching pictures and changing the wording, then preview it and take it with them. All sample names and text are invented, and all artwork is drawn in SVG.

## What it does

- Six templates (Girlfriend's Day love page, Birthday bash, Party or wedding invitation, Anniversary timeline, Thank-you card, Graduation invite) plus a blank start. Each is a starting config and a theme.
- Ten block types: Hero, Message, Gallery (grid or polaroid, 2 to 9 pictures), Countdown, Details, Timeline, Reasons list, RSVP, Big quote, Signature. Add, delete, duplicate, hide and reorder (buttons, drag handle, or arrow keys on the handle).
- Theme: 8 palettes with contrast checks, custom colours, 6 font pairings (self-hosted), corner style, background style, animated entrances on or off.
- Pictures: file picker or drag and drop, resized in the browser to 1400px (JPEG 0.82, small PNGs keep transparency), focal point picker, stored in IndexedDB, with a storage indicator and clear error messages.
- Autosave (config in localStorage, pictures in IndexedDB), reset to template with confirmation, 100-step undo and redo (Ctrl+Z, Ctrl+Shift+Z).
- Routes by `location.hash`: `#/` landing, `#/edit/<templateId>`, `#/preview`, `#/view/<token>`.

## Run it

```
npm install
npm run dev -- --port 5601
npm test
npm run typecheck
npm run build
```

## How sharing works without a server

There is no backend, so the app offers three honest options (explained in the Share dialog):

1. **Download your site** builds one self-contained `.html` file: inline CSS, a small inline script for the countdown, animations and RSVP, pictures embedded as data URLs and the fonts embedded. It works offline and can be sent on WhatsApp or uploaded to any static host.
2. **Open full-screen preview** (`#/preview`) shows the draft with your pictures. It only works in the browser that holds them.
3. **Copy text-only share link** encodes the config without pictures (deflate through `CompressionStream` where available, then base64url) into `#/view/<token>`. The view-only page shows drawn placeholders where pictures go and a note that pictures stay on the creator's device. The decoder validates and sanitises everything it reads.

The RSVP block opens `wa.me` or `mailto:` with a prefilled message built from the host's number or email and the guest's typed name. Nothing is collected.

## Layout

- `src/lib` pure logic with tests: config types, templates, block factories, sanitising, HTML export, image maths, contrast, share tokens, history stack, routes, countdown and RSVP helpers.
- `src/site` the generated page (React components, `site.css`, SVG artwork). The same components render the editor preview and the exported file, so they match.
- `src/pages`, `src/editor`, `src/state` the app: landing, editor, viewers, picture store.

## Limits

- Work lives in one browser. Clearing site data deletes drafts and pictures; download the file to keep a copy.
- Share links carry no pictures, and long text makes long links.
- Countdown uses the visitor's time zone.
- HEIC photos cannot be decoded by most browsers; AVIF depends on the browser.
- The downloaded file has no address of its own until you host it.
- The text-only link needs a browser with `DecompressionStream` (all current ones).
- Content Security Policy in `vercel.json` allows `data:` and `blob:` images and `data:` fetches (used to embed fonts in downloads); scripts and styles stay `'self'`.

## Licence

[MIT](LICENSE)
