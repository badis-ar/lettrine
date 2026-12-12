/**
 * Nombre de mots récents à éviter pour une liste de solutions donnée :
 * jusqu'à 100, mais jamais plus de la moitié de la liste (pour qu'il reste
 * toujours des mots à tirer).
 */
export function recentLimit(solutionCount: number): number {
  return Math.min(100, Math.floor(solutionCount / 2))
}

/**
 * Tire un mot au hasard parmi les solutions, en évitant les mots récents.
 * Si tous les mots sont récents, on tire parmi toute la liste.
 * `random` renvoie un nombre dans [0, 1) (Math.random par défaut).
 */
export function pickSolution(
  solutions: readonly string[],
  recent: readonly string[],
  random: () => number = Math.random,
): string {
  if (solutions.length === 0) throw new Error('Liste de solutions vide')
  const avoid = new Set(recent)
  const candidates = solutions.filter((w) => !avoid.has(w))
  const pool = candidates.length > 0 ? candidates : solutions
  return pool[Math.floor(random() * pool.length)]
}

/** Ajoute un mot en tête de la liste des récents et la tronque à `limit`. */
export function pushRecent(recent: readonly string[], word: string, limit: number): string[] {
  return [word, ...recent.filter((w) => w !== word)].slice(0, Math.max(0, limit))
}
