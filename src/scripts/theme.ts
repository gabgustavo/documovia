const THEME_KEY = 'documovia_theme'

export type Theme = 'light' | 'dark'

/** Reads the saved theme, defaulting to light. */
export function getStoredTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

/** Applies the theme to the document and persists the preference. */
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Storage unavailable (private browsing, disabled storage, etc.).
  }
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  )
  if (meta) {
    meta.content = theme === 'dark' ? '#0f172a' : '#2563eb'
  }
}
