import { useEffect, useState } from 'react'
import { readUserPlan, writeUserPlan } from './data'

const guestPlanKey = 'cs-course-scheduler:guest-plan'

function readGuestPlan(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(guestPlanKey) ?? '[]')
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function useSavedPlan(uid: string | undefined) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set(uid ? [] : readGuestPlan()))
  const [loading, setLoading] = useState(Boolean(uid))
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ message: string; error: boolean } | null>(null)

  useEffect(() => {
    if (!uid) return
    let active = true
    void readUserPlan(uid)
      .then(ids => {
        if (active) setSelected(new Set(ids))
      })
      .catch(() => {
        if (active) setFeedback({ message: 'Could not load your saved plan.', error: true })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [uid])

  async function savePlan() {
    if (loading || saving) return
    setSaving(true)
    try {
      if (uid) await writeUserPlan(uid, selected)
      else localStorage.setItem(guestPlanKey, JSON.stringify([...selected]))
      setFeedback({ message: uid ? 'Plan saved to your account.' : 'Plan saved in this browser.', error: false })
    } catch {
      setFeedback({ message: 'Could not save your plan. Try again.', error: true })
    } finally {
      setSaving(false)
    }
  }

  return { selected, setSelected, loading, saving, feedback, setFeedback, savePlan }
}
