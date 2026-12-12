/**
 * Lecture et écriture dans le localStorage du navigateur, sans jamais
 * planter (navigation privée, stockage plein, données abîmées…).
 */
const PREFIX = 'lettrine:'

export function readJSON(key: string): unknown {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw === null ? null : JSON.parse(raw)
  } catch {
    return null
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Stockage indisponible : le jeu continue sans sauvegarde.
  }
}

export const KEYS = {
  settings: 'settings',
  theme: 'theme',
  stats: 'stats',
  recent: (length: number) => `recent:${length}`,
}

/** Mots récemment tirés pour une longueur donnée. */
export function readRecent(length: number): string[] {
  const value = readJSON(KEYS.recent(length))
  return Array.isArray(value) ? value.filter((w): w is string => typeof w === 'string') : []
}

export function writeRecent(length: number, words: string[]): void {
  writeJSON(KEYS.recent(length), words)
}
