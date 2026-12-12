import { KEYS, readJSON, writeJSON } from './storage'

export type Theme = 'auto' | 'light' | 'dark'

export const THEMES: { value: Theme; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
]

/** Couleur de la barre du navigateur / de l'iPhone pour chaque mode. */
const BAR_COLOR = { light: '#f5efe2', dark: '#111826' }

export function readTheme(): Theme {
  const value = readJSON(KEYS.theme)
  return value === 'light' || value === 'dark' ? value : 'auto'
}

export function saveTheme(theme: Theme): void {
  writeJSON(KEYS.theme, theme)
  applyTheme(theme)
}

/**
 * Applique le thème à la page : « auto » suit le réglage de l'appareil,
 * « clair » et « sombre » le forcent.
 */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement
  if (theme === 'auto') delete root.dataset.theme
  else root.dataset.theme = theme

  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const scheme = meta.media.includes('dark') ? 'dark' : 'light'
    meta.content = BAR_COLOR[theme === 'auto' ? scheme : theme]
  })
}
