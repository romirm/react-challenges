import { Link, useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { courseSchema, type Course } from './courses'

export type CourseChanges = Pick<Course, 'title' | 'meets'>

const fields = [
  { key: 'title', label: 'Course title', placeholder: 'Introduction to programming' },
  { key: 'meets', label: 'Meeting times', placeholder: 'MWF 12:00-13:20' },
] as const

export function CourseEditor({ course, onSave }: {
  course: Course
  onSave: (changes: CourseChanges) => Promise<void>
}) {
  const navigate = useNavigate()
  const [draft, setDraft] = useState({ title: course.title, meets: course.meets })
  const [touched, setTouched] = useState({ title: false, meets: false })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const result = courseSchema.safeParse({ ...course, ...draft })
  const fieldErrors = result.success ? {} : result.error.flatten().fieldErrors
  const changed = result.success && (result.data.title !== course.title || result.data.meets !== course.meets)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!result.success || !changed || saving) return
    setSaving(true)
    setError('')
    try {
      await onSave({ title: result.data.title, meets: result.data.meets })
    } catch {
      setSaving(false)
      setError('Could not save the course. Check your connection and access, then try again.')
      return
    }
    await navigate({ to: '/' })
  }

  return (
    <section className="mx-auto max-w-xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-sm">
      <h1 className="text-2xl font-bold">Edit CS {course.number}</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-300">{course.term}</p>
      <form className="mt-6 space-y-5" onSubmit={event => void submit(event)} noValidate>
        {fields.map(({ key, label, placeholder }) => {
          const message = touched[key] ? fieldErrors[key]?.[0] : undefined
          return (
            <div key={key} className="space-y-2">
              <label className="block font-semibold" htmlFor={key}>{label}</label>
              <input id={key} value={draft[key]} placeholder={placeholder} disabled={saving}
                className="w-full rounded-lg border border-slate-400 dark:border-slate-500 px-3 py-2 aria-invalid:border-red-700"
                aria-invalid={Boolean(message)}
                aria-describedby={message ? `${key}-error` : key === 'meets' ? 'meets-hint' : undefined}
                onBlur={() => setTouched(previous => ({ ...previous, [key]: true }))}
                onChange={event => {
                  const value = event.target.value
                  setDraft(previous => ({ ...previous, [key]: value }))
                  setTouched(previous => ({ ...previous, [key]: true }))
                }} />
              {message && <p id={`${key}-error`} className="text-sm text-red-800 dark:text-red-300">{message}</p>}
              {key === 'meets' && <p id="meets-hint" className="text-sm text-slate-600 dark:text-slate-300">Leave blank if the time is to be announced.</p>}
            </div>
          )
        })}
        {error && <p role="alert" className="text-sm text-red-800 dark:text-red-300">{error}</p>}
        <div className="flex items-center gap-4">
          <button type="submit" disabled={!changed || saving}
            className="rounded-lg bg-violet-800 px-4 py-2 font-semibold text-white disabled:opacity-50">
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          <Link to="/" className="text-violet-800 dark:text-violet-300 underline">Cancel</Link>
        </div>
      </form>
    </section>
  )
}
