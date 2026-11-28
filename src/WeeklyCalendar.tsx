import type { Course } from './courses'
import { parseMeeting } from './meetings'

const weekDays = [
  { key: 'M', label: 'Monday' },
  { key: 'Tu', label: 'Tuesday' },
  { key: 'W', label: 'Wednesday' },
  { key: 'Th', label: 'Thursday' },
  { key: 'F', label: 'Friday' },
  { key: 'Sa', label: 'Saturday' },
  { key: 'Su', label: 'Sunday' },
] as const

function formatTime(minutes: number) {
  const hour = Math.floor(minutes / 60)
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`
}

export function WeeklyCalendar({ courses }: { courses: [string, Course][] }) {
  if (!courses.length) return <p>Select courses in this term to see your weekly schedule.</p>

  const meetings = courses.flatMap(([id, course]) => {
    const meeting = parseMeeting(course.meets)
    return meeting ? [{ id, course, ...meeting }] : []
  }).sort((a, b) => a.start - b.start || a.end - b.end)
  const unscheduled = courses.filter(([id]) => !meetings.some(meeting => meeting.id === id))

  return (
    <div className="space-y-4">
      {meetings.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-slate-300 dark:border-slate-600" role="region" aria-label="Weekly schedule" tabIndex={0}>
          <div className="grid min-w-[56rem] grid-cols-7 divide-x divide-slate-300 dark:divide-slate-600">
            {weekDays.map(day => (
              <section key={day.key} aria-label={day.label} className="min-w-0 bg-white dark:bg-slate-900">
                <h3 className="border-b border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 px-3 py-2 text-sm font-semibold">{day.label}</h3>
                <ul className="space-y-2 p-2">
                  {meetings.filter(meeting => meeting.days.includes(day.key)).map(meeting => (
                    <li key={meeting.id} className="rounded-md bg-violet-100 dark:bg-violet-950 p-2 text-sm text-violet-950 dark:text-violet-100">
                      <p className="font-semibold">CS {meeting.course.number}</p>
                      <p>{meeting.course.title}</p>
                      <p className="mt-1 tabular-nums">{formatTime(meeting.start)} – {formatTime(meeting.end)}</p>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      )}
      {unscheduled.length > 0 && (
        <div>
          <h3 className="font-semibold">Time to be announced</h3>
          <ul className="list-disc pl-5">
            {unscheduled.map(([id, course]) => <li key={id}>CS {course.number} · {course.title}</li>)}
          </ul>
        </div>
      )}
    </div>
  )
}
