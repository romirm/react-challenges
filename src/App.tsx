import { createRootRoute, createRoute, createRouter, Link, Outlet, RouterProvider } from '@tanstack/react-router'
import { useState } from 'react'
import { CourseEditor } from './CourseEditor'
import { CourseGrid, CoursePlan } from './CourseList'
import { terms, type Term } from './courses'
import { saveCourse, useAccess, useSchedule } from './data'
import { hasTimeConflict } from './meetings'
import { useSavedPlan } from './useSavedPlan'
import { WeeklyCalendar } from './WeeklyCalendar'
import { CalendarExport } from './CalendarDownload'
import { ThemeButton } from './ThemeButton'

function Scheduler() {
  const access = useAccess()
  const accountKey = access.user ? `account:${access.user.uid}` : 'guest'
  return <SchedulerContent key={accountKey} access={access} />
}

function SchedulerContent({ access }: { access: ReturnType<typeof useAccess> }) {
  const { schedule, error } = useSchedule()
  const courseId = editRoute.useMatch({ shouldThrow: false })?.params.courseId
  const [term, setTerm] = useState<Term>('Fall')
  const [search, setSearch] = useState('')
  const [view, setView] = useState<'courses' | 'calendar'>('courses')
  const { selected, setSelected, loading: planLoading, saving, feedback, setFeedback, savePlan } = useSavedPlan(access.user?.uid)
  const rows = Object.entries(schedule?.courses ?? {})
  const planned = rows.filter(([id]) => selected.has(id))
  const termPlan = planned.filter(([, course]) => course.term === term)
  const searchWords = search.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const visible = rows.filter(([, course]) => {
    const searchable = `CS ${course.number} CS${course.number} ${course.title}`.toLowerCase()
    return course.term === term && searchWords.every(word => searchable.includes(word))
  })
  const options = terms.filter(option => option !== 'Summer' || rows.some(([, course]) => course.term === 'Summer'))
  const editing = courseId ? schedule?.courses[courseId] : undefined

  function toggle(id: string) {
    if (planLoading || saving) return
    setFeedback(null)
    setSelected(previous => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else {
        const course = schedule?.courses[id]
        if (!course || rows.some(([otherId, other]) => previous.has(otherId) && hasTimeConflict(course, other))) {
          return previous
        }
        next.add(id)
      }
      return next
    })
  }

  return (
    <>
      <header className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3 font-bold text-violet-950 dark:text-violet-100">
            <img src="/calendar.svg" alt="" width="34" height="34" /> CS Course Scheduler
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <ThemeButton />
            {access.enabled && (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              {access.user && <span className="text-slate-700 dark:text-slate-300">{access.user.displayName || 'Signed in'}</span>}
              <button type="button" disabled={!access.ready || access.busy}
                className="rounded-lg border border-slate-300 dark:border-slate-600 px-3 py-2 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60"
                onClick={() => void access.toggleSignIn()}>
                {access.user ? 'Sign out' : 'Sign in with Google'}
              </button>
            </div>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {access.error && <p role="alert" className="mb-4 text-red-800 dark:text-red-300">{access.error}</p>}
        {error ? <p role="alert" className="text-red-800 dark:text-red-300">{error}</p> : !schedule ? (
          <p role="status">Loading courses…</p>
        ) : courseId ? (
          !editing ? <p role="alert">Course not found. <Link to="/" className="underline">Back to courses</Link></p> :
          !access.ready ? <p role="status">Checking your access…</p> :
          !access.canEdit ? <p role="alert">An administrator must sign in to edit courses. <Link to="/" className="underline">Back to courses</Link></p> :
          <CourseEditor key={courseId} course={editing} onSave={changes => saveCourse(courseId, changes)} />
        ) : (
          <>
            <h1 className="mb-6 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{schedule.title}</h1>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div role="group" aria-label="Term" className="flex flex-wrap gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
                {options.map(option => (
                  <button type="button" key={option} aria-pressed={option === term}
                    className={`rounded-md px-3 py-2 text-sm font-semibold ${option === term ? 'bg-violet-100 dark:bg-violet-950 text-violet-950 dark:text-violet-100' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                    onClick={() => setTerm(option)}>{option}</button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <CoursePlan courses={planned} />
                <button type="button" disabled={(access.enabled && access.user === undefined) || planLoading || saving}
                  className="rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 font-semibold disabled:opacity-60"
                  onClick={() => void savePlan()}>
                  {planLoading ? 'Loading plan…' : saving ? 'Saving plan…' : 'Save plan'}
                </button>
              </div>
            </div>
            {feedback && <p role={feedback.error ? 'alert' : 'status'} className="mb-4">{feedback.message}</p>}
            <div role="group" aria-label="View" className="mb-4 flex flex-wrap gap-2">
              <button type="button" aria-pressed={view === 'courses'} onClick={() => setView('courses')}
                className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 font-semibold aria-pressed:bg-violet-100 dark:aria-pressed:bg-violet-950">
                Course list
              </button>
              <button type="button" aria-pressed={view === 'calendar'} onClick={() => setView('calendar')}
                className="rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 font-semibold aria-pressed:bg-violet-100 dark:aria-pressed:bg-violet-950">
                Weekly calendar
              </button>
            </div>
            {view === 'calendar' ? (
              <section aria-labelledby="calendar-title">
                <h2 id="calendar-title" className="mb-3 text-xl font-bold">{term} weekly schedule</h2>
                <WeeklyCalendar courses={termPlan} />
                <CalendarExport key={term} courses={termPlan} term={term} />
              </section>
            ) : (
              <>
                <label className="mb-4 block max-w-sm font-semibold">
                  Search courses
                  <input type="search" value={search} onChange={event => setSearch(event.target.value)}
                    placeholder="Course title or number"
                    className="mt-1 block w-full rounded-lg border border-slate-400 dark:border-slate-500 bg-white dark:bg-slate-900 px-3 py-2 font-normal" />
                </label>
                {searchWords.length > 0 && visible.length === 0 ? <p>No matching courses this term.</p> : (
                  <CourseGrid visible={visible} planned={planned} selected={selected} term={term} canEdit={access.canEdit} selectionDisabled={planLoading || saving} onToggle={toggle} />
                )}
              </>
            )}
          </>
        )}
      </main>
      <Outlet />
    </>
  )
}

const rootRoute = createRootRoute({ component: Scheduler })
const listRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: () => null })
const editRoute = createRoute({ getParentRoute: () => rootRoute, path: '/courses/$courseId/edit', component: () => null })
const router = createRouter({ routeTree: rootRoute.addChildren([listRoute, editRoute]) })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

export default function App() {
  return <RouterProvider router={router} />
}
