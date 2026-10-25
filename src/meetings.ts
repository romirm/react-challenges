const meetingPattern = /^((?:Tu|Th|Sa|Su|M|W|F)+) (\d{1,2}):(\d{2})-(\d{1,2}):(\d{2})$/
const dayPattern = /Tu|Th|Sa|Su|M|W|F/g

function clockMinutes(hours: string, minutes: string) {
  const hour = Number(hours)
  const minute = Number(minutes)
  return hour < 24 && minute < 60 ? hour * 60 + minute : null
}

export function parseMeeting(meeting: string) {
  const match = meetingPattern.exec(meeting)
  if (!match) return null

  const [, dayList, startHour, startMinute, endHour, endMinute] = match
  const days: string[] = dayList.match(dayPattern) ?? []
  const start = clockMinutes(startHour, startMinute)
  const end = clockMinutes(endHour, endMinute)
  if (days.length !== new Set(days).size || start === null || end === null || start >= end) {
    return null
  }

  return { days, start, end }
}

type CourseMeeting = { term: string; meets: string }

export function hasTimeConflict(first: CourseMeeting, second: CourseMeeting) {
  if (first.term !== second.term) return false
  const firstTime = parseMeeting(first.meets)
  const secondTime = parseMeeting(second.meets)
  if (!firstTime || !secondTime) return false

  return firstTime.start < secondTime.end
    && secondTime.start < firstTime.end
    && firstTime.days.some(day => secondTime.days.includes(day))
}
