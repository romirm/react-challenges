import { createRootRoute, createRoute, createRouter, Link, Outlet, RouterProvider } from '@tanstack/react-router'
import { useState } from 'react'
import { CourseEditor, type CourseChanges } from './CourseEditor'
import { CourseGrid, CoursePlan } from './CourseList'
import { terms, type Term } from './courses'
import { useSchedule } from './data'
import { hasTimeConflict } from './meetings'

function Scheduler() {
  const { schedule: source, error } = useSchedule()
  const [edits, setEdits] = useState<Record<string, CourseChanges>>({})
  const schedule = source && {
    ...source,
    courses: Object.fromEntries(Object.entries(source.courses).map(([id, course]) => [id, { ...course, ...edits[id] }])),
  }
  const courseId = editRoute.useMatch({ shouldThrow: false })?.params.courseId
  const [term, setTerm] = useState<Term>('Fall')
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set())
  const rows = Object.entries(schedule?.courses ?? {})
  const planned = rows.filter(([id]) => selected.has(id))
  const visible = rows.filter(([, course]) => course.term === term)
  const options = terms.filter(option => option !== 'Summer' || rows.some(([, course]) => course.term === 'Summer'))
  const editing = courseId ? schedule?.courses[courseId] : undefined

  function toggle(id: string) {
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
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3 font-bold text-violet-950">
            <img src="/calendar.svg" alt="" width="34" height="34" /> CS Course Scheduler
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {error ? <p role="alert" className="text-red-800">{error}</p> : !schedule ? (
          <p role="status">Loading courses…</p>
        ) : courseId ? (
          !editing ? <p role="alert">Course not found. <Link to="/" className="underline">Back to courses</Link></p> :
          <CourseEditor key={courseId} course={editing} onSave={changes => Promise.resolve(setEdits(previous => ({ ...previous, [courseId]: changes })))} />
        ) : (
          <>
            <h1 className="mb-6 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{schedule.title}</h1>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div role="group" aria-label="Term" className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1">
                {options.map(option => (
                  <button type="button" key={option} aria-pressed={option === term}
                    className={`rounded-md px-3 py-2 text-sm font-semibold ${option === term ? 'bg-violet-100 text-violet-950' : 'hover:bg-slate-100'}`}
                    onClick={() => setTerm(option)}>{option}</button>
                ))}
              </div>
              <CoursePlan courses={planned} />
            </div>
            <CourseGrid visible={visible} planned={planned} selected={selected} term={term} canEdit onToggle={toggle} />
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
