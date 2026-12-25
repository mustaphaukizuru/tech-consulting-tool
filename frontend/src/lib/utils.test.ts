import { describe, expect, it } from 'vitest'
import { formatCents, formatDate, localDay, formatMinutes } from './utils'
import { problemMessage } from './api'

describe('formatMinutes', () => {
  it.each([
    [0, '0m'],
    [45, '45m'],
    [120, '2h'],
    [135, '2h 15m'],
  ])('shows %i minutes as %s', (minutes, expected) => {
    expect(formatMinutes(minutes)).toBe(expected)
  })
})

it('formats cents as dollars', () => {
  expect(formatCents(150050)).toBe('$1,500.50')
})

it('says when there is no date', () => {
  expect(formatDate(null)).toBe('No date')
})

it('keeps a calendar day on the same day in any time zone', () => {
  expect(formatDate('2026-12-24')).toBe('Dec 24')
})

it('uses the local day for a new entry, late in the evening too', () => {
  expect(localDay(new Date(2026, 11, 24, 23, 30))).toBe('2026-12-24')
})

describe('problemMessage', () => {
  it('uses the message of a plain error', () => {
    expect(problemMessage(new Error('Offline'))).toBe('Offline')
  })

  it('falls back when the value is not an error', () => {
    expect(problemMessage(undefined, 'Try again')).toBe('Try again')
  })
})
