import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { get, getDatabase, onValue, ref, set, update } from 'firebase/database'
import { useEffect, useState } from 'react'
import { catalogUrl, scheduleSchema, type Schedule } from './courses'
import type { CourseChanges } from './CourseEditor'

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY
const app = apiKey ? initializeApp({
  apiKey,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
}) : null
const auth = app ? getAuth(app) : null
const database = app ? getDatabase(app) : null

export function useSchedule() {
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (database) {
      return onValue(ref(database, 'schedule'), snapshot => {
        const result = scheduleSchema.safeParse(snapshot.val())
        if (result.success) {
          setSchedule(result.data)
          setError('')
        } else {
          setError('The course catalog could not be read.')
        }
      }, () => setError('The course catalog is unavailable. Try reloading the page.'))
    }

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

export function useAccess() {
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [checkedRole, setCheckedRole] = useState<{ uid: string; admin: boolean } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const uid = user?.uid

  useEffect(() => auth ? onAuthStateChanged(auth, nextUser => {
    setCheckedRole(null)
    setUser(nextUser)
  }) : undefined, [])

  useEffect(() => {
    if (!database || !uid) return
    return onValue(ref(database, `admins/${uid}`),
      snapshot => setCheckedRole({ uid, admin: snapshot.val() === true }),
      () => {
        setCheckedRole({ uid, admin: false })
        setError('Could not check your administrator access.')
      },
    )
  }, [uid])

  async function toggleSignIn() {
    if (!auth || busy) return
    setBusy(true)
    setError('')
    try {
      if (user) {
        await signOut(auth)
      } else {
        await signInWithPopup(auth, new GoogleAuthProvider())
      }
    } catch {
      setError(user ? 'Sign-out failed. Try again.' : 'Google sign-in could not finish. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return {
    enabled: auth !== null,
    ready: !auth || (user !== undefined && (!uid || checkedRole?.uid === uid)),
    user,
    canEdit: Boolean(uid && checkedRole?.uid === uid && checkedRole.admin),
    busy,
    error,
    toggleSignIn,
  }
}

export async function saveCourse(id: string, changes: CourseChanges) {
  if (!database) throw new Error('Firebase is unavailable')
  await update(ref(database, `schedule/courses/${id}`), changes)
}

export async function readUserPlan(uid: string) {
  if (!database) throw new Error('Firebase is unavailable')
  const snapshot = await get(ref(database, `plans/${uid}`))
  return Object.entries(snapshot.val() ?? {})
    .filter(([, selected]) => selected === true)
    .map(([id]) => id)
}

export async function writeUserPlan(uid: string, ids: ReadonlySet<string>) {
  if (!database) throw new Error('Firebase is unavailable')
  const plan = Object.fromEntries(Array.from(ids, id => [id, true]))
  await set(ref(database, `plans/${uid}`), plan)
}
