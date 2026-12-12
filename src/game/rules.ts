/** Limites des réglages. */
export const MIN_LENGTH = 4
export const MAX_LENGTH = 10
export const MIN_TRIES = 1
export const MAX_TRIES = 10
export const DEFAULT_LENGTH = 5
export const DEFAULT_TRIES = 6

export interface Settings {
  length: number
  tries: number
}

export const DEFAULT_SETTINGS: Settings = {
  length: DEFAULT_LENGTH,
  tries: DEFAULT_TRIES,
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, Math.round(value)))
}

/** Corrige des réglages lus du stockage (valeurs absentes ou hors limites). */
export function sanitizeSettings(raw: unknown): Settings {
  const obj = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
  return {
    length: clampInt(obj.length, MIN_LENGTH, MAX_LENGTH, DEFAULT_LENGTH),
    tries: clampInt(obj.tries, MIN_TRIES, MAX_TRIES, DEFAULT_TRIES),
  }
}

export type GuessCheck =
  | { ok: true }
  | { ok: false; reason: 'too-short' | 'not-in-dictionary' }

/**
 * Vérifie qu'un essai peut être joué. Un essai refusé n'est pas compté.
 * `guess` doit être normalisé ; `accepted` contient les mots autorisés de
 * cette longueur (normalisés).
 */
export function checkGuess(guess: string, length: number, accepted: ReadonlySet<string>): GuessCheck {
  if (guess.length !== length) return { ok: false, reason: 'too-short' }
  if (!accepted.has(guess)) return { ok: false, reason: 'not-in-dictionary' }
  return { ok: true }
}

export const GUESS_ERRORS: Record<Exclude<GuessCheck, { ok: true }>['reason'], string> = {
  'too-short': 'Pas assez de lettres',
  'not-in-dictionary': 'Mot inconnu',
}
