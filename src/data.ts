import { useEffect, useState } from 'react'
import { catalogUrl, scheduleSchema, type Schedule } from './courses'

export function useSchedule() {
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const request = new AbortController()
    void fetch(catalogUrl, { signal: request.signal })
      .then(response => {
        if (!response.ok) throw new Error('Catalog request failed')
        return response.json()
      })
      .then(data => {
        if (!request.signal.aborted) setSchedule(scheduleSchema.parse(data))
      })
      .catch(() => {
        if (!request.signal.aborted) setError('The course catalog is unavailable. Try reloading the page.')
      })
    return () => request.abort()
  }, [])

  return { schedule, error }
}
