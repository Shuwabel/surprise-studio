import type { RsvpBlock } from './types'

export interface CountdownParts {
  done: boolean
  days: number
  hours: number
  minutes: number
  seconds: number
}

/** Parse "YYYY-MM-DDTHH:mm" as local time. Returns NaN when invalid. */
export function parseTarget(target: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(target)
  if (!m) return NaN
  return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime()
}

export function countdownParts(targetMs: number, nowMs: number): CountdownParts {
  if (!Number.isFinite(targetMs)) return { done: false, days: 0, hours: 0, minutes: 0, seconds: 0 }
  const diff = Math.floor((targetMs - nowMs) / 1000)
  if (diff <= 0) return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 }
  return {
    done: false,
    days: Math.floor(diff / 86400),
    hours: Math.floor((diff % 86400) / 3600),
    minutes: Math.floor((diff % 3600) / 60),
    seconds: diff % 60,
  }
}

export function digitsOnly(phone: string): string {
  return phone.replace(/\D/g, '')
}

export function isValidPhone(phone: string): boolean {
  const d = digitsOnly(phone)
  return d.length >= 7 && d.length <= 15
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email.trim())
}

/** The part of the RSVP link before the encoded message. Empty when the host contact is missing or invalid. */
export function rsvpBase(b: Pick<RsvpBlock, 'method' | 'phone' | 'email'>): string {
  if (b.method === 'whatsapp') {
    return isValidPhone(b.phone) ? `https://wa.me/${digitsOnly(b.phone)}?text=` : ''
  }
  return isValidEmail(b.email) ? `mailto:${b.email.trim()}?subject=RSVP&body=` : ''
}

export function rsvpUrl(b: Pick<RsvpBlock, 'method' | 'phone' | 'email' | 'message'>, guest: string): string {
  const base = rsvpBase(b)
  if (!base) return ''
  const name = guest.trim() || 'A guest'
  return base + encodeURIComponent(b.message.split('{name}').join(name))
}

export function safeUrl(url: string): string {
  const u = url.trim()
  return /^https?:\/\/[^\s<>"]+$/i.test(u) ? u : ''
}

/**
 * Behaviour shared by the editor preview and exported pages: ticking countdowns, entrance
 * animations, smooth scroll for in-page buttons and the RSVP form. It must stay self-contained
 * (no outside references) because exported pages embed its source text.
 */
export function initSiteRuntime(root: HTMLElement): () => void {
  var doc = document
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var sites = root.querySelectorAll('.site')
  for (var i = 0; i < sites.length; i++) sites[i].setAttribute('data-js', '')

  function pad(n: number) {
    return n < 10 ? '0' + n : '' + n
  }
  function setText(el: Element | null, value: string) {
    if (!el) return
    if (el.firstChild && el.firstChild.nodeType === 3) {
      if (el.firstChild.nodeValue !== value) el.firstChild.nodeValue = value
    } else {
      el.textContent = value
    }
  }
  function tick() {
    var list = root.querySelectorAll('[data-countdown]')
    for (var k = 0; k < list.length; k++) {
      var el = list[k] as HTMLElement
      var t = el.getAttribute('data-countdown') || ''
      var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(t)
      if (!m) continue
      var target = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime()
      var diff = Math.floor((target - Date.now()) / 1000)
      var done = diff <= 0
      if (done) diff = 0
      el.setAttribute('data-done', done ? 'true' : 'false')
      setText(el.querySelector('[data-unit="d"]'), '' + Math.floor(diff / 86400))
      setText(el.querySelector('[data-unit="h"]'), pad(Math.floor((diff % 86400) / 3600)))
      setText(el.querySelector('[data-unit="m"]'), pad(Math.floor((diff % 3600) / 60)))
      setText(el.querySelector('[data-unit="s"]'), pad(diff % 60))
    }
  }
  tick()
  var timer = window.setInterval(tick, 1000)

  var io: IntersectionObserver | null = null
  var mo: MutationObserver | null = null
  function reveal(el: Element) {
    el.classList.add('in')
  }
  function watch() {
    var els = root.querySelectorAll('.rv:not(.in)')
    for (var j = 0; j < els.length; j++) {
      if (io) io.observe(els[j])
      else reveal(els[j])
    }
  }
  if (reduce || !('IntersectionObserver' in window)) {
    var all = root.querySelectorAll('.rv')
    for (var a = 0; a < all.length; a++) reveal(all[a])
  } else {
    io = new IntersectionObserver(
      function (entries) {
        for (var e = 0; e < entries.length; e++) {
          if (entries[e].isIntersecting) {
            reveal(entries[e].target)
            if (io) io.unobserve(entries[e].target)
          }
        }
      },
      { threshold: 0.12 },
    )
    watch()
    if ('MutationObserver' in window) {
      mo = new MutationObserver(watch)
      mo.observe(root, { childList: true, subtree: true })
    }
  }

  function onClick(ev: Event) {
    var target = ev.target as Element | null
    var a2 = target && target.closest ? target.closest('[data-scroll]') : null
    if (!a2) return
    ev.preventDefault()
    var dest = doc.getElementById(a2.getAttribute('data-scroll') || '')
    if (dest) dest.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }
  function onSubmit(ev: Event) {
    var form = (ev.target as Element | null) && (ev.target as Element).closest('[data-rsvp]')
    if (!form) return
    ev.preventDefault()
    var base = form.getAttribute('data-base') || ''
    var note = form.querySelector('[data-note]')
    if (!base) {
      if (note) setText(note, 'The host has not added a contact for replies yet.')
      return
    }
    var input = form.querySelector('input') as HTMLInputElement | null
    var name = input && input.value.trim() ? input.value.trim() : 'A guest'
    var msg = (form.getAttribute('data-msg') || '').split('{name}').join(name)
    var url = base + encodeURIComponent(msg)
    if (note) setText(note, 'Opening your message app. Press send there to finish.')
    if (base.indexOf('mailto:') === 0) window.location.href = url
    else window.open(url, '_blank', 'noopener')
  }
  root.addEventListener('click', onClick)
  root.addEventListener('submit', onSubmit)

  return function () {
    window.clearInterval(timer)
    if (io) io.disconnect()
    if (mo) mo.disconnect()
    root.removeEventListener('click', onClick)
    root.removeEventListener('submit', onSubmit)
  }
}
