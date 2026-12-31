import {
  createContext,
  type ReactNode,
  use,
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
} from 'react'

export type Theme = 'light' | 'dark' | 'system'

type ThemeContextValue = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

// index.html reads the same key before the first paint, so change both together.
const STORAGE_KEY = 'livecatch-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

const ThemeContext = createContext<ThemeContextValue | null>(null)

// localStorage throws when the browser blocks site data; the theme then lasts until a reload.
function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : 'system'
  } catch {
    return 'system'
  }
}

function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    return
  }
}

function subscribeToSystem(onChange: () => void) {
  const mql = window.matchMedia(DARK_QUERY)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}

function isSystemDark() {
  return window.matchMedia(DARK_QUERY).matches
}

type ThemeProviderProps = {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState(readTheme)
  const systemDark = useSyncExternalStore(subscribeToSystem, isSystemDark)
  const isDark = theme === 'system' ? systemDark : theme === 'dark'

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  // Fires only for changes made in other tabs.
  useEffect(() => {
    const syncTheme = () => setTheme(readTheme())
    window.addEventListener('storage', syncTheme)
    return () => window.removeEventListener('storage', syncTheme)
  }, [])

  function pickTheme(nextTheme: Theme) {
    setTheme(nextTheme)
    saveTheme(nextTheme)
  }

  return <ThemeContext value={{ theme, setTheme: pickTheme }}>{children}</ThemeContext>
}

export function useTheme() {
  const context = use(ThemeContext)
  if (!context) throw new Error('useTheme needs a ThemeProvider above it.')
  return context
}
