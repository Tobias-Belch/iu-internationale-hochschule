import { expect, test, vi } from 'vitest'
import { initialise, type EntryDocument } from '../../src/client/initialise.ts'
import { apply } from '../../src/client/apply.ts'

function fixture() {
  const events: string[] = []
  const rules = {
    formats: ['dual'], sections: [],
    variants: { 'conversion-dual': { defaults: { format: 'dual' } } },
  }
  let elapsed = 0
  let recover = () => {}
  const document = {
    defaultView: {
      performance: { now: () => elapsed },
      addEventListener: () => events.push('error'),
      removeEventListener: vi.fn(),
      setTimeout: (callback: () => void, delay: number) => {
        events.push('timer ' + delay)
        recover = callback
      },
    },
    documentElement: { style: {
      set visibility(value: string) { events.push(value) },
      removeProperty: () => events.push('visible'),
    } },
    querySelector: () => ({ textContent: JSON.stringify(rules) }),
    querySelectorAll: vi.fn(),
  } as unknown as EntryDocument
  return { document, events, delay: () => { elapsed = 500 }, recover: () => recover() }
}

const personalised = new URL('https://example.invalid/?format=dual&intent=apply')

test('registers recovery before hiding, then refuses late or repeated attempts', () => {
  const f = fixture()
  initialise(f.document, personalised)
  expect(f.events).toEqual(['error', 'timer 500', 'hidden'])
  f.delay()
  expect(apply(f.document)).toBe(false)
  expect(f.document.querySelectorAll).not.toHaveBeenCalled()
  f.recover()
  initialise(f.document, personalised)
  expect(f.events).toEqual(['error', 'timer 500', 'hidden', 'visible'])
})

test('timer permanently cancels a pending entry', () => {
  const f = fixture()
  initialise(f.document, personalised)
  f.recover()
  expect(apply(f.document)).toBe(false)
  expect(f.document.querySelectorAll).not.toHaveBeenCalled()
  expect(f.events.at(-1)).toBe('visible')
})

test('leaves a neutral entry untouched', () => {
  const f = fixture()
  initialise(f.document, new URL('https://example.invalid/?intent=apply&intent=apply#hero'))
  expect(apply(f.document)).toBe(false)
  expect(f.events).toEqual([])
})
