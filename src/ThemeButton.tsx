import { useEffect, useState } from 'react'

const themeKey = 'cs-course-scheduler:theme'

function initialDarkMode() {
  try {
    const saved = localStorage.getItem(themeKey)
    if (saved === 'dark' || saved === 'light') return saved === 'dark'
  } catch {
    // The system preference is available even when browser storage is blocked.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function ThemeButton() {
  const [dark, setDark] = useState(initialDarkMode)

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  function toggleTheme() {
    setDark(!dark)
    try {
      localStorage.setItem(themeKey, dark ? 'light' : 'dark')
    } catch {
      // The selected theme still applies for this visit.
    }
  }

  return (
    <button type="button" aria-pressed={dark} onClick={toggleTheme}
      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800">
      Dark mode
    </button>
  )
}
