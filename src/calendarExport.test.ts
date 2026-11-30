import { describe, expect, it } from 'vitest'
import { createCalendarExport } from './calendarExport'
import type { Course } from './courses'

const course: Course = { term: 'Spring', number: '213', title: 'Design, systems; tools', meets: 'M 09:00-10:00' }

describe('calendar export', () => {
  it('includes both sides of a daylight saving transition at the same Chicago time', () => {
    const contents = createCalendarExport([['S213', course]], '2026-03-02', '2026-03-09', Date.UTC(2026, 0, 1))
    expect(contents.match(/BEGIN:VEVENT/g)).toHaveLength(2)
    expect(contents).toContain('DTSTART:20260302T150000Z\r\n')
    expect(contents).toContain('DTSTART:20260309T140000Z\r\n')
    expect(contents).toContain('DTEND:20260309T150000Z\r\n')
    expect(contents).toContain('DTSTAMP:20260101T000000Z\r\n')
    expect(contents).toContain('SUMMARY:CS 213 · Design\\, systems\\; tools\r\n')
  })

  it('folds multibyte titles and rejects invalid dates or schedules without meetings', () => {
    const title = '通信'.repeat(30)
    const contents = createCalendarExport([['S213', { ...course, title }]], '2026-03-02', '2026-03-02')
    expect(contents.replace(/\r\n /g, '')).toContain(title)
    expect(contents.split('\r\n').every(line => new TextEncoder().encode(line).length <= 75)).toBe(true)
    expect(() => createCalendarExport([['S213', course]], '2026-02-30', '2026-03-03')).toThrow('valid')
    expect(() => createCalendarExport([['S213', course]], '2026-03-03', '2026-03-03')).toThrow('No selected')
  })
})
