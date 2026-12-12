import type { LetterState } from './evaluate'

/** Meilleur état connu pour chaque lettre du clavier. */
export type KeyStates = Partial<Record<string, LetterState>>

const RANK: Record<LetterState, number> = { absent: 0, present: 1, correct: 2 }

/** Garde le meilleur des deux états : vert > jaune > gris. */
export function bestState(a: LetterState | undefined, b: LetterState): LetterState {
  return a === undefined || RANK[b] > RANK[a] ? b : a
}

/** Met à jour les couleurs du clavier avec un nouvel essai coloré. */
export function updateKeyStates(
  current: KeyStates,
  guess: string,
  states: LetterState[],
): KeyStates {
  const next: KeyStates = { ...current }
  for (let i = 0; i < guess.length; i++) {
    next[guess[i]] = bestState(next[guess[i]], states[i])
  }
  return next
}

/** Disposition AZERTY du clavier à l'écran. */
export const AZERTY_ROWS: string[][] = [
  ['A', 'Z', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['Q', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M'],
  ['ENTER', 'W', 'X', 'C', 'V', 'B', 'N', 'BACKSPACE'],
]
