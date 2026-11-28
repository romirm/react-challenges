import { Link } from '@tanstack/react-router'
import { useRef } from 'react'
import type { Course, Term } from './courses'
import { hasTimeConflict } from './meetings'

type CourseRow = [id: string, course: Course]

export function CoursePlan({ courses }: { courses: CourseRow[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()
  return (
    <>
      <button type="button" className="rounded-lg bg-violet-800 px-4 py-2 font-semibold text-white hover:bg-violet-950"
        onClick={() => dialog.current?.showModal()}>
        Course plan <span className="ml-1 tabular-nums">{courses.length}</span>
      </button>
      <dialog ref={dialog} aria-labelledby="plan-title"
        className="m-auto max-h-[85dvh] w-[min(32rem,calc(100%-2rem))] rounded-xl bg-white p-0 text-slate-900 shadow-xl dark:bg-slate-900 dark:text-slate-100 backdrop:bg-slate-950/55"
        onClick={event => { if (event.target === event.currentTarget) close() }}>
        <section className="space-y-4 p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id="plan-title" className="text-xl font-bold">Course plan</h2>
            <button type="button" autoFocus className="rounded px-2 py-1 text-violet-800 dark:text-violet-300 underline" onClick={close}>Close</button>
          </div>
          {courses.length === 0 ? (
            <p className="text-slate-700 dark:text-slate-300">No courses selected. Select a course card to add it to your plan.</p>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-700">
              {courses.map(([id, course]) => (
                <li key={id} className="py-3">
                  <p className="font-semibold">{course.term} CS {course.number} · {course.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{course.meets || 'Time to be announced'}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </dialog>
    </>
  )
}

export function CourseGrid({ visible, planned, selected, term, canEdit, selectionDisabled, onToggle }: {
  visible: CourseRow[]
  planned: CourseRow[]
  selected: ReadonlySet<string>
  term: Term
  canEdit: boolean
  selectionDisabled: boolean
  onToggle: (id: string) => void
}) {
  if (visible.length === 0) return <p>No courses this term.</p>

  return (
    <ul aria-label={`${term} courses`} className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
      {visible.map(([id, course]) => {
        const isSelected = selected.has(id)
        const conflicting = !isSelected && planned.some(([, other]) => hasTimeConflict(course, other))
        return (
          <li key={id} className={`flex flex-col rounded-xl border bg-white dark:bg-slate-900 shadow-sm ${isSelected ? 'border-violet-700 ring-1 ring-violet-700' : 'border-slate-300 dark:border-slate-600'}`}>
            <button type="button" aria-pressed={isSelected} aria-disabled={conflicting} disabled={selectionDisabled}
              className={`flex grow flex-col items-start rounded-xl p-4 text-left ${isSelected ? 'bg-violet-50 dark:bg-violet-950' : 'hover:bg-slate-50 dark:hover:bg-slate-800'} ${conflicting ? 'cursor-not-allowed! text-slate-600 dark:text-slate-300' : ''}`}
              onClick={() => { if (!conflicting) onToggle(id) }}>
              <span className="text-sm font-semibold text-violet-900 dark:text-violet-200">CS {course.number}</span>
              <span className="mt-2 text-lg leading-snug font-bold">{course.title}</span>
              <span className="mt-auto pt-4 text-sm">{course.meets || 'Time to be announced'}</span>
              <span className="mt-2 text-sm font-semibold">{isSelected ? '✓ Selected' : conflicting ? 'Time conflict' : 'Add to plan'}</span>
            </button>
            {canEdit && (
              <Link to="/courses/$courseId/edit" params={{ courseId: id }}
                className="mx-4 mb-3 self-start text-sm font-semibold text-violet-800 dark:text-violet-300 underline"
                aria-label={`Edit CS ${course.number}`}>Edit course</Link>
            )}
          </li>
        )
      })}
    </ul>
  )
}
