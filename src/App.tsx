import { schedule } from './schedule'

const App = () => (
  <main>
    <h1>{schedule.title}</h1>
    <ul aria-label="Courses">
      {Object.entries(schedule.courses).map(([id, course]) => (
        <li key={id}>{course.term} CS {course.number}: {course.title}</li>
      ))}
    </ul>
  </main>
)

export default App
