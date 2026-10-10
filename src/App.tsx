import { CourseGrid } from './CourseList'
import { useSchedule } from './data'

export default function App() {
  const { schedule, error } = useSchedule()
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <a href="/" className="flex items-center gap-3 font-bold text-violet-950">
            <img src="/calendar.svg" alt="" width="34" height="34" /> CS Course Scheduler
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {error ? <p role="alert" className="text-red-800">{error}</p> : !schedule ? (
          <p role="status">Loading courses…</p>
        ) : (
          <>
            <h1 className="mb-6 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{schedule.title}</h1>
            <CourseGrid visible={Object.entries(schedule.courses)} />
          </>
        )}
      </main>
    </>
  )
}
