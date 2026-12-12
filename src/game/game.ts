import { evaluateGuess, isWin, type LetterState } from './evaluate'
import { checkGuess, GUESS_ERRORS } from './rules'

export interface Guess {
  word: string
  states: LetterState[]
}

export type GameStatus = 'playing' | 'won' | 'lost'

/** État complet d'une partie. Les fonctions ci-dessous ne le modifient pas : elles en renvoient un nouveau. */
export interface GameState {
  solution: string
  maxTries: number
  guesses: Guess[]
  /** Essai en cours de saisie. */
  current: string
  status: GameStatus
}

export function newGame(solution: string, maxTries: number): GameState {
  return { solution, maxTries, guesses: [], current: '', status: 'playing' }
}

/** Ajoute une lettre (A-Z) à l'essai en cours, si la ligne n'est pas pleine. */
export function typeLetter(state: GameState, letter: string): GameState {
  if (state.status !== 'playing' || state.current.length >= state.solution.length) return state
  if (!/^[A-Z]$/.test(letter)) return state
  return { ...state, current: state.current + letter }
}

/** Efface la dernière lettre de l'essai en cours. */
export function deleteLetter(state: GameState): GameState {
  if (state.status !== 'playing' || state.current === '') return state
  return { ...state, current: state.current.slice(0, -1) }
}

export type SubmitResult = { state: GameState; error?: undefined } | { state: GameState; error: string }

/**
 * Valide l'essai en cours. S'il est refusé (trop court, inconnu), l'état ne
 * change pas et un message d'erreur est renvoyé : l'essai n'est pas compté.
 */
export function submitGuess(state: GameState, accepted: ReadonlySet<string>): SubmitResult {
  if (state.status !== 'playing') return { state }
  const check = checkGuess(state.current, state.solution.length, accepted)
  if (!check.ok) return { state, error: GUESS_ERRORS[check.reason] }

  const states = evaluateGuess(state.current, state.solution)
  const guesses = [...state.guesses, { word: state.current, states }]
  const status: GameStatus = isWin(states)
    ? 'won'
    : guesses.length >= state.maxTries
      ? 'lost'
      : 'playing'
  return { state: { ...state, guesses, current: '', status } }
}
