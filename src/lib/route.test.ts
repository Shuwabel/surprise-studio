import { describe, expect, it } from 'vitest'
import { parseHash } from './route'

describe('routes', () => {
  it('parses known routes', () => {
    expect(parseHash('')).toEqual({ name: 'home' })
    expect(parseHash('#/')).toEqual({ name: 'home' })
    expect(parseHash('#/edit/birthday')).toEqual({ name: 'edit', id: 'birthday' })
    expect(parseHash('#/edit/blank')).toEqual({ name: 'edit', id: 'blank' })
    expect(parseHash('#/preview')).toEqual({ name: 'preview' })
    expect(parseHash('#/view/zAbC-_9')).toEqual({ name: 'view', token: 'zAbC-_9' })
  })
  it('rejects unknown routes', () => {
    expect(parseHash('#/edit/nope')).toEqual({ name: 'missing' })
    expect(parseHash('#/edit')).toEqual({ name: 'missing' })
    expect(parseHash('#/other')).toEqual({ name: 'missing' })
  })
})
