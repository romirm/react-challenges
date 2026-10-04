type CourseRow = [id: string, course: { number: string; title: string; meets: string }]

export function CourseGrid({ visible }: { visible: CourseRow[] }) {
  if (visible.length === 0) return <p>No courses to display.</p>

  return (
    <ul aria-label="Courses" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
      {visible.map(([id, course]) => (
          <li key={id} className="flex flex-col rounded-xl border border-slate-300 bg-white shadow-sm">
            <div className="flex grow flex-col items-start rounded-xl p-4">
              <span className="text-sm font-semibold text-violet-900">CS {course.number}</span>
              <span className="mt-2 text-lg leading-snug font-bold">{course.title}</span>
              <span className="mt-auto pt-4 text-sm">{course.meets || 'Time to be announced'}</span>
            </div>
          </li>
      ))}
    </ul>
  )
}
