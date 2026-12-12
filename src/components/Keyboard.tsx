import { AZERTY_ROWS, type KeyStates } from '../game/keyboard'

interface KeyboardProps {
  keyStates: KeyStates
  onKey: (key: string) => void
}

/** Clavier AZERTY à l'écran : le clavier de l'iPhone ne s'ouvre jamais. */
export function Keyboard({ keyStates, onKey }: KeyboardProps) {
  return (
    <div className="keyboard" role="group" aria-label="Clavier">
      {AZERTY_ROWS.map((row, r) => (
        <div className="keyboard-row" key={r}>
          {row.map((key) => {
            const wide = key === 'ENTER' || key === 'BACKSPACE'
            const state = keyStates[key]
            return (
              <button
                key={key}
                type="button"
                className={['key', wide && 'wide', state].filter(Boolean).join(' ')}
                // Les touches ne prennent pas le focus : sinon la touche Entrée
                // du clavier physique « cliquerait » aussi la dernière touche.
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onKey(key)}
                aria-label={key === 'ENTER' ? 'Valider' : key === 'BACKSPACE' ? 'Effacer' : key}
              >
                {key === 'ENTER' ? 'Entrée' : key === 'BACKSPACE' ? <BackspaceIcon /> : key}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function BackspaceIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        d="M21 5H8l-6 7 6 7h13a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1Z M11 9l6 6 M17 9l-6 6"
      />
    </svg>
  )
}
