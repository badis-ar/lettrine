import type { GameState } from '../game/game'

interface EndPanelProps {
  game: GameState
  onReplay: () => void
  onSettings: () => void
}

/** Fin de partie : résultat, mot à trouver, et suite. */
export function EndPanel({ game, onReplay, onSettings }: EndPanelProps) {
  const won = game.status === 'won'
  const n = game.guesses.length
  return (
    <section className="end-panel" aria-live="polite">
      <h2 className="end-title">{won ? 'Bravo !' : 'Perdu…'}</h2>
      <p className="end-text">
        {won ? `Trouvé en ${n} essai${n > 1 ? 's' : ''}.` : 'Le mot était :'}
      </p>
      <p className="end-word" aria-label={game.solution}>
        {[...game.solution].map((letter, i) => (
          <span key={i} className={won ? 'correct' : 'absent'}>
            {letter}
          </span>
        ))}
      </p>
      <div className="end-actions">
        <button type="button" className="button primary" onClick={onReplay} autoFocus>
          Rejouer
        </button>
        <button type="button" className="button" onClick={onSettings}>
          Changer les réglages
        </button>
      </div>
    </section>
  )
}
