import { useCallback, useEffect, useRef, useState } from 'react'
import { newGame, type GameState } from '../game/game'
import { pickSolution, pushRecent, recentLimit } from '../game/pick'
import type { Settings } from '../game/rules'
import { loadWords, type WordList } from '../game/words'
import { readRecent, writeRecent } from '../storage'

export type GamePhase =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; words: WordList; game: GameState }

/**
 * Charge les mots de la longueur choisie et prépare une partie.
 * `restart()` tire un nouveau mot (en évitant les mots récents).
 */
export function useGame(settings: Settings) {
  const [phase, setPhase] = useState<GamePhase>({ kind: 'loading' })
  const startId = useRef(0)

  const load = useCallback(() => {
    const id = ++startId.current
    loadWords(settings.length).then(
      (words) => {
        if (id !== startId.current) return // une autre partie a été lancée entre-temps
        const recent = readRecent(settings.length)
        const solution = pickSolution(words.solutions, recent)
        writeRecent(settings.length, pushRecent(recent, solution, recentLimit(words.solutions.length)))
        setPhase({ kind: 'ready', words, game: newGame(solution, settings.tries) })
      },
      () => {
        if (id === startId.current) setPhase({ kind: 'error' })
      },
    )
  }, [settings.length, settings.tries])

  // Première partie au chargement de l'écran (l'état initial est déjà « loading »).
  useEffect(load, [load])

  const restart = useCallback(() => {
    setPhase({ kind: 'loading' })
    load()
  }, [load])

  const setGame = useCallback((game: GameState) => {
    setPhase((p) => (p.kind === 'ready' ? { ...p, game } : p))
  }, [])

  return { phase, restart, setGame }
}
