import { createRootRoute, createRoute, createRouter, Link, Outlet, RouterProvider } from '@tanstack/react-router'
import { useState } from 'react'
import { CourseEditor } from './CourseEditor'
import { CourseGrid, CoursePlan } from './CourseList'
import { terms, type Term } from './courses'
import { saveCourse, useAccess, useSchedule } from './data'
import { hasTimeConflict } from './meetings'

function Scheduler() {
  const { schedule, error } = useSchedule()
  const access = useAccess()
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
          {access.enabled && (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              {access.user && <span className="text-slate-700">{access.user.displayName || 'Signed in'}</span>}
              <button type="button" disabled={!access.ready || access.busy}
                className="rounded-lg border border-slate-300 px-3 py-2 font-semibold hover:bg-slate-50 disabled:opacity-60"
                onClick={() => void access.toggleSignIn()}>
                {access.user ? 'Sign out' : 'Sign in with Google'}
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {access.error && <p role="alert" className="mb-4 text-red-800">{access.error}</p>}
        {error ? <p role="alert" className="text-red-800">{error}</p> : !schedule ? (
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
              <div role="group" aria-label="Term" className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1">
                {options.map(option => (
                  <button type="button" key={option} aria-pressed={option === term}
                    className={`rounded-md px-3 py-2 text-sm font-semibold ${option === term ? 'bg-violet-100 text-violet-950' : 'hover:bg-slate-100'}`}
                    onClick={() => setTerm(option)}>{option}</button>
                ))}
              </div>
              <CoursePlan courses={planned} />
            </div>
            <CourseGrid visible={visible} planned={planned} selected={selected} term={term} canEdit={access.canEdit} onToggle={toggle} />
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
