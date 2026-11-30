import { useState, type FormEvent } from 'react'
import { createCalendarExport } from './calendarExport'
import type { Course, Term } from './courses'
import { parseMeeting } from './meetings'

export function CalendarExport({ courses, term }: { courses: [string, Course][]; term: Term }) {
  const [firstDate, setFirstDate] = useState('')
  const [lastDate, setLastDate] = useState('')
  const [error, setError] = useState('')
  if (!courses.some(([, course]) => parseMeeting(course.meets))) return null

  function download(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    try {
      const contents = createCalendarExport(courses, firstDate, lastDate)
      const url = URL.createObjectURL(new Blob([contents], { type: 'text/calendar;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `cs-course-plan-${term.toLowerCase()}.ics`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not export the calendar.')
    }
  }

  return (
    <form onSubmit={download} className="mt-5 rounded-lg border border-slate-300 bg-white p-4 dark:border-slate-600 dark:bg-slate-900">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm font-semibold">
          Start date
          <input type="date" required value={firstDate} onChange={event => setFirstDate(event.target.value)}
            className="mt-1 block rounded-md border border-slate-400 px-2 py-1 dark:border-slate-500" />
        </label>
        <label className="text-sm font-semibold">
          End date
          <input type="date" required min={firstDate || undefined} value={lastDate} onChange={event => setLastDate(event.target.value)}
            className="mt-1 block rounded-md border border-slate-400 px-2 py-1 dark:border-slate-500" />
        </label>
        <button type="submit" className="rounded-lg bg-violet-800 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-950">
          Export calendar (.ics)
        </button>
      </div>
      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">Exports weekly meetings in Chicago time. Review holiday and break dates in your calendar.</p>
      {error && <p role="alert" className="mt-2 text-sm text-red-800 dark:text-red-300">{error}</p>}
    </form>
  )
}
