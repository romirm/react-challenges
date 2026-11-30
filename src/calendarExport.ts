import type { Course } from './courses'
import { parseMeeting } from './meetings'

const days = ['Su', 'M', 'Tu', 'W', 'Th', 'F', 'Sa']
const dayMs = 86_400_000
const minuteMs = 60_000
const encoder = new TextEncoder()
const campusOffset = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago',
  timeZoneName: 'longOffset',
})

function calendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return Number.NaN
  const date = Date.parse(`${value}T00:00:00Z`)
  return Number.isFinite(date) && new Date(date).toISOString().slice(0, 10) === value ? date : Number.NaN
}

function utcStamp(date: number) {
  return new Date(date).toISOString().replace(/[-:]|\.\d{3}/g, '')
}

function campusUtc(day: number, minutes: number) {
  const wallTime = day + minutes * minuteMs
  function offsetAt(instant: number) {
    const offset = campusOffset.formatToParts(instant).find(part => part.type === 'timeZoneName')?.value
    const parts = /^GMT([+-])(\d{2}):(\d{2})$/.exec(offset ?? '')
    if (!parts) throw new Error('Could not determine campus time.')
    return (parts[1] === '-' ? -1 : 1) * (Number(parts[2]) * 60 + Number(parts[3])) * minuteMs
  }
  const estimate = wallTime - offsetAt(wallTime)
  return utcStamp(wallTime - offsetAt(estimate))
}

function escapeText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/\r\n|[\r\n]/g, '\\n').replace(/[,;]/g, '\\$&')
}

function foldLine(line: string) {
  let result = ''
  let bytes = 0
  for (const character of line) {
    const size = encoder.encode(character).length
    if (bytes + size > 75) {
      result += '\r\n '
      bytes = 1
    }
    result += character
    bytes += size
  }
  return result
}

export function createCalendarExport(courses: [string, Course][], firstDate: string, lastDate: string, now = Date.now()) {
  const firstDay = calendarDate(firstDate)
  const lastDay = calendarDate(lastDate)
  if (!Number.isFinite(firstDay) || !Number.isFinite(lastDay) || lastDay < firstDay) {
    throw new Error('Enter a valid start and end date in order.')
  }
  if (lastDay - firstDay >= 366 * dayMs) throw new Error('Choose a date range of 366 days or less.')

  const events: string[] = []
  for (const [id, course] of courses) {
    const meeting = parseMeeting(course.meets)
    if (!meeting) continue
    for (let day = firstDay; day <= lastDay; day += dayMs) {
      if (!meeting.days.includes(days[new Date(day).getUTCDay()])) continue
      const start = campusUtc(day, meeting.start)
      events.push(
        'BEGIN:VEVENT',
        `UID:${encodeURIComponent(id)}-${start}@cs-course-scheduler`,
        `DTSTAMP:${utcStamp(now)}`,
        `DTSTART:${start}`,
        `DTEND:${campusUtc(day, meeting.end)}`,
        `SUMMARY:${escapeText(`CS ${course.number} · ${course.title}`)}`,
        'END:VEVENT',
      )
    }
  }
  if (!events.length) throw new Error('No selected courses meet within those dates.')

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CS Course Scheduler//Course Plan//EN',
    ...events,
    'END:VCALENDAR',
    '',
  ].map(foldLine).join('\r\n')
}
