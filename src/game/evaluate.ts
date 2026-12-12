/** État d'une lettre après un essai. */
export type LetterState = 'correct' | 'present' | 'absent'

/**
 * Colore un essai par rapport au mot à trouver.
 *
 * 1. Les lettres bien placées sont vertes (`correct`).
 * 2. Pour les autres, une lettre est jaune (`present`) seulement s'il reste
 *    des occurrences de cette lettre dans la solution, non utilisées par un
 *    vert ou par un jaune précédent (de gauche à droite).
 * 3. Tout le reste est gris (`absent`).
 *
 * Les deux mots doivent être normalisés (majuscules, sans accents) et de même
 * longueur.
 */
export function evaluateGuess(guess: string, solution: string): LetterState[] {
  if (guess.length !== solution.length) {
    throw new Error(
      `Longueurs différentes : "${guess}" (${guess.length}) / "${solution}" (${solution.length})`,
    )
  }

  const result: LetterState[] = new Array(guess.length).fill('absent')
  const remaining = new Map<string, number>()

  // Passe 1 : les verts. On compte les lettres de la solution non trouvées.
  for (let i = 0; i < guess.length; i++) {
    if (guess[i] === solution[i]) {
      result[i] = 'correct'
    } else {
      remaining.set(solution[i], (remaining.get(solution[i]) ?? 0) + 1)
    }
  }

  // Passe 2 : les jaunes, dans la limite des occurrences restantes.
  for (let i = 0; i < guess.length; i++) {
    if (result[i] === 'correct') continue
    const left = remaining.get(guess[i]) ?? 0
    if (left > 0) {
      result[i] = 'present'
      remaining.set(guess[i], left - 1)
    }
  }

  return result
}

/** Vrai si toutes les lettres sont vertes. */
export function isWin(states: LetterState[]): boolean {
  return states.every((s) => s === 'correct')
}
