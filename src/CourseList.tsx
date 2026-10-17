import type { Course, Term } from './courses'

type CourseRow = [id: string, course: Course]

export function CourseGrid({ visible, selected, term, onToggle }: {
  visible: CourseRow[]
  selected: ReadonlySet<string>
  term: Term
  onToggle: (id: string) => void
}) {
  if (visible.length === 0) return <p>No courses this term.</p>

  return (
    <ul aria-label={`${term} courses`} className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
      {visible.map(([id, course]) => {
        const isSelected = selected.has(id)
        return (
          <li key={id} className={`flex flex-col rounded-xl border bg-white shadow-sm ${isSelected ? 'border-violet-700 ring-1 ring-violet-700' : 'border-slate-300'}`}>
            <button type="button" aria-pressed={isSelected}
              className={`flex grow flex-col items-start rounded-xl p-4 text-left ${isSelected ? 'bg-violet-50' : 'hover:bg-slate-50'}`}
              onClick={() => { onToggle(id) }}>
              <span className="text-sm font-semibold text-violet-900">CS {course.number}</span>
              <span className="mt-2 text-lg leading-snug font-bold">{course.title}</span>
              <span className="mt-auto pt-4 text-sm">{course.meets || 'Time to be announced'}</span>
              <span className="mt-2 text-sm font-semibold">{isSelected ? '✓ Selected' : 'Add to plan'}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
