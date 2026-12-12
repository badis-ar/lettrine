import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Board } from '../components/Board'
import { EndPanel } from '../components/EndPanel'
import { Header } from '../components/Header'
import { Keyboard } from '../components/Keyboard'
import { deleteLetter, submitGuess, typeLetter, type GameState } from '../game/game'
import { updateKeyStates, type KeyStates } from '../game/keyboard'
import { normalizeWord } from '../game/normalize'
import type { Settings } from '../game/rules'
import { useGame } from '../hooks/useGame'

/** Durée du retournement d'une case (doit correspondre au CSS). */
const FLIP_MS = 500
const TOAST_MS = 1600

interface GameScreenProps {
  settings: Settings
  /** Faux quand un autre écran est affiché : le clavier physique est ignoré. */
  active: boolean
  onSettings: () => void
  onStats: () => void
  /** Appelé une fois à la fin de chaque partie (pour les statistiques). */
  onFinish?: (game: GameState) => void
}

export function GameScreen({ settings, active, onSettings, onStats, onFinish }: GameScreenProps) {
  const { phase, restart, setGame } = useGame(settings)
  const game = phase.kind === 'ready' ? phase.game : null
  const accepted = phase.kind === 'ready' ? phase.words.accepted : null

  // Nombre d'essais dont le retournement est terminé : le clavier et la fin
  // de partie attendent la fin de l'animation pour ne rien dévoiler trop tôt.
  const [revealed, setRevealed] = useState(0)
  const [shakeKey, setShakeKey] = useState(0)
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null)

  const length = settings.length
  const stagger = Math.min(250, Math.round(1500 / length))
  const revealMs = stagger * (length - 1) + FLIP_MS
  const guessCount = game?.guesses.length ?? 0
  const revealing = guessCount > revealed

  useEffect(() => {
    if (!revealing) return
    const timer = setTimeout(() => setRevealed(guessCount), revealMs)
    return () => clearTimeout(timer)
  }, [revealing, guessCount, revealMs])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast])

  const keyStates = useMemo<KeyStates>(
    () =>
      (game?.guesses ?? [])
        .slice(0, revealed)
        .reduce<KeyStates>((keys, g) => updateKeyStates(keys, g.word, g.states), {}),
    [game?.guesses, revealed],
  )

  const finished = game !== null && game.status !== 'playing' && !revealing

  // Prévenir une seule fois par partie.
  const reported = useRef<GameState | null>(null)
  useEffect(() => {
    if (finished && game && reported.current?.solution !== game.solution) {
      reported.current = game
      onFinish?.(game)
    }
  }, [finished, game, onFinish])

  const replay = useCallback(() => {
    setRevealed(0)
    setShakeKey(0)
    setToast(null)
    reported.current = null
    restart()
  }, [restart])

  const handleKey = useCallback(
    (key: string) => {
      if (!game || !accepted || revealing || game.status !== 'playing') return
      if (key === 'ENTER') {
        const result = submitGuess(game, accepted)
        if (result.error !== undefined) {
          setShakeKey((k) => k + 1)
          setToast({ id: Date.now(), text: result.error })
        } else {
          setGame(result.state)
        }
      } else if (key === 'BACKSPACE') {
        setGame(deleteLetter(game))
      } else {
        setGame(typeLetter(game, key))
      }
    },
    [game, accepted, revealing, setGame],
  )

  // Clavier physique (PC).
  const handleKeyRef = useRef(handleKey)
  useEffect(() => {
    handleKeyRef.current = handleKey
  }, [handleKey])
  useEffect(() => {
    if (!active) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      let key: string | null = null
      if (e.key === 'Enter') key = 'ENTER'
      else if (e.key === 'Backspace') key = 'BACKSPACE'
      else if (e.key.length === 1) {
        const letter = normalizeWord(e.key)
        if (/^[A-Z]$/.test(letter)) key = letter
      }
      if (!key) return
      // Laisse Entrée activer un bouton qui a le focus (fin de partie).
      if (key === 'ENTER' && document.activeElement instanceof HTMLButtonElement) return
      e.preventDefault()
      handleKeyRef.current(key)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [active])

  const subtitle = `${length} lettres · ${settings.tries} essai${settings.tries > 1 ? 's' : ''}`

  return (
    <div className="screen game-screen">
      <Header onSettings={onSettings} onStats={onStats} subtitle={subtitle} />

      <div className="toast-layer" aria-live="assertive">
        {toast && (
          <div className="toast" key={toast.id}>
            {toast.text}
          </div>
        )}
      </div>

      {phase.kind === 'loading' && <p className="center-message">Chargement…</p>}
      {phase.kind === 'error' && (
        <div className="center-message">
          <p>Impossible de charger les mots.</p>
          <button type="button" className="button primary" onClick={replay}>
            Réessayer
          </button>
        </div>
      )}

      {game && (
        <>
          <Board
            length={length}
            maxTries={game.maxTries}
            guesses={game.guesses}
            current={game.current}
            shakeKey={shakeKey}
            bounceRow={finished && game.status === 'won' ? game.guesses.length - 1 : -1}
            stagger={stagger}
          />
          <div className="bottom-area">
            {finished ? (
              <EndPanel game={game} onReplay={replay} onSettings={onSettings} />
            ) : (
              <Keyboard keyStates={keyStates} onKey={handleKey} />
            )}
          </div>
        </>
      )}
    </div>
  )
}
