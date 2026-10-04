import { schedule } from './schedule'

const App = () => (
  <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <a href="/" className="flex items-center gap-3 font-bold text-violet-950">
            <img src="/calendar.svg" alt="" width="34" height="34" /> CS Course Scheduler
          </a>
        </div>
      </header>
    <main>
    <h1>{schedule.title}</h1>
    <ul aria-label="Courses">
      {Object.entries(schedule.courses).map(([id, course]) => (
        <li key={id}>{course.term} CS {course.number}: {course.title}</li>
      ))}
    </ul>
    </main>
  </>
)

export default App
