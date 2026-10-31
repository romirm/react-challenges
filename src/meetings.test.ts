import { describe, expect, it } from 'vitest'
import { courseSchema } from './courses'
import { hasTimeConflict, parseMeeting } from './meetings'

describe('course meetings', () => {
  it('parses multi-letter days and validates the whole time span', () => {
    expect(parseMeeting('TuTh 0:00-23:59')).toEqual({
      days: ['Tu', 'Th'],
      start: 0,
      end: 1439,
    })
    for (const time of ['TuTu 9:00-10:00', 'Tu 24:00-24:30', 'M 9:60-11:00', 'F 11:00-11:00', 'W 11:00-10:00']) {
      expect(parseMeeting(time)).toBeNull()
    }
  })

  it('checks day, term, and strictly overlapping time', () => {
    const first = { term: 'Fall', meets: 'TuTh 9:30-10:50' }
    expect(hasTimeConflict(first, { term: 'Fall', meets: 'Th 10:49-11:50' })).toBe(true)
    expect(hasTimeConflict(first, { term: 'Fall', meets: 'Th 10:50-11:50' })).toBe(false)
    expect(hasTimeConflict(first, { term: 'Fall', meets: 'F 9:30-10:50' })).toBe(false)
    expect(hasTimeConflict(first, { term: 'Winter', meets: first.meets })).toBe(false)
    expect(hasTimeConflict(first, { term: 'Fall', meets: '' })).toBe(false)
  })

  it('accepts blank meetings and validates course metadata', () => {
    const course = { term: 'Fall', number: '213-2', title: 'AI', meets: '' }
    expect(courseSchema.safeParse(course).success).toBe(true)
    expect(courseSchema.safeParse({ ...course, term: 'Autumn' }).success).toBe(false)
    expect(courseSchema.safeParse({ ...course, number: 'CS213' }).success).toBe(false)
    expect(courseSchema.safeParse({ ...course, title: ' X ' }).success).toBe(false)
    expect(courseSchema.safeParse({ ...course, meets: 'MWF 12:00-11:45' }).success).toBe(false)
  })
})
