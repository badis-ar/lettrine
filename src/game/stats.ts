import { MAX_LENGTH, MAX_TRIES, MIN_LENGTH } from './rules'

/** Statistiques d'un ensemble de parties (toutes, ou une longueur de mot). */
export interface StatBucket {
  played: number
  won: number
  currentStreak: number
  bestStreak: number
  /** distribution[i] = victoires en i + 1 essais (de 1 à 10). */
  distribution: number[]
}

export interface GameResult {
  length: number
  won: boolean
  /** Nombre d'essais utilisés. */
  guesses: number
}

export interface Stats {
  all: StatBucket
  byLength: Record<number, StatBucket>
  last: GameResult | null
}

export function emptyBucket(): StatBucket {
  return { played: 0, won: 0, currentStreak: 0, bestStreak: 0, distribution: new Array(MAX_TRIES).fill(0) }
}

export function emptyStats(): Stats {
  return { all: emptyBucket(), byLength: {}, last: null }
}

function addResult(bucket: StatBucket, result: GameResult): StatBucket {
  const currentStreak = result.won ? bucket.currentStreak + 1 : 0
  const distribution = [...bucket.distribution]
  if (result.won) distribution[result.guesses - 1] += 1
  return {
    played: bucket.played + 1,
    won: bucket.won + (result.won ? 1 : 0),
    currentStreak,
    bestStreak: Math.max(bucket.bestStreak, currentStreak),
    distribution,
  }
}

/** Ajoute une partie terminée aux statistiques (globales et de sa longueur). */
export function recordGame(stats: Stats, result: GameResult): Stats {
  return {
    all: addResult(stats.all, result),
    byLength: {
      ...stats.byLength,
      [result.length]: addResult(stats.byLength[result.length] ?? emptyBucket(), result),
    },
    last: result,
  }
}

/** Pourcentage de victoires, arrondi (0 si aucune partie). */
export function winRate(bucket: StatBucket): number {
  return bucket.played === 0 ? 0 : Math.round((100 * bucket.won) / bucket.played)
}

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0

function sanitizeBucket(raw: unknown): StatBucket | null {
  if (typeof raw !== 'object' || raw === null) return null
  const b = raw as Record<string, unknown>
  if (![b.played, b.won, b.currentStreak, b.bestStreak].every(isCount)) return null
  if (!Array.isArray(b.distribution) || !b.distribution.every(isCount)) return null
  const distribution = emptyBucket().distribution.map((_, i) => (b.distribution as number[])[i] ?? 0)
  return {
    played: b.played as number,
    won: b.won as number,
    currentStreak: b.currentStreak as number,
    bestStreak: b.bestStreak as number,
    distribution,
  }
}

/** Relit des statistiques enregistrées, en ignorant ce qui est abîmé. */
export function sanitizeStats(raw: unknown): Stats {
  if (typeof raw !== 'object' || raw === null) return emptyStats()
  const s = raw as Record<string, unknown>
  const byLength: Record<number, StatBucket> = {}
  const rawByLength = (typeof s.byLength === 'object' && s.byLength !== null ? s.byLength : {}) as Record<
    string,
    unknown
  >
  for (let length = MIN_LENGTH; length <= MAX_LENGTH; length++) {
    const bucket = sanitizeBucket(rawByLength[length])
    if (bucket) byLength[length] = bucket
  }
  const last = s.last as GameResult | null
  const validLast =
    last && typeof last === 'object' && isCount(last.length) && typeof last.won === 'boolean' && isCount(last.guesses)
      ? last
      : null
  return { all: sanitizeBucket(s.all) ?? emptyBucket(), byLength, last: validLast }
}
