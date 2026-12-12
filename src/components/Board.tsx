import { useRef, type CSSProperties } from 'react'
import type { Guess } from '../game/game'
import { TILE_GAP, useTileSize } from '../hooks/useTileSize'

interface BoardProps {
  length: number
  maxTries: number
  guesses: Guess[]
  current: string
  /** Change à chaque essai refusé : la ligne en cours tremble. */
  shakeKey: number
  /** Ligne gagnante à faire sauter (après le retournement), sinon -1. */
  bounceRow: number
  /** Délai entre le retournement de deux cases, en ms. */
  stagger: number
}

export function Board({ length, maxTries, guesses, current, shakeKey, bounceRow, stagger }: BoardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const tile = useTileSize(ref, length, maxTries)

  const rows = []
  for (let r = 0; r < maxTries; r++) {
    const guess = guesses[r]
    const isCurrent = r === guesses.length
    const letters = guess ? guess.word : isCurrent ? current : ''
    const rowClass = ['row', isCurrent && shakeKey > 0 && 'shake', r === bounceRow && 'bounce']
      .filter(Boolean)
      .join(' ')

    rows.push(
      <div className={rowClass} key={isCurrent ? `${r}-${shakeKey}` : r} role="row">
        {Array.from({ length }, (_, i) => {
          const letter = letters[i] ?? ''
          const state = guess?.states[i]
          const className = ['tile', letter && 'filled', state && `revealed ${state}`]
            .filter(Boolean)
            .join(' ')
          return (
            <div
              key={i}
              className={className}
              style={{ '--i': i } as CSSProperties}
              role="gridcell"
              aria-label={letter ? `${letter}${state ? ` ${STATE_LABEL[state]}` : ''}` : 'vide'}
            >
              {letter}
            </div>
          )
        })}
      </div>,
    )
  }

  return (
    <div className="board-area" ref={ref}>
      {tile > 0 && (
        <div
          className="board"
          role="grid"
          aria-label="Grille"
          style={
            {
              '--tile': `${tile}px`,
              '--gap': `${TILE_GAP}px`,
              '--stagger': `${stagger}ms`,
              '--cols': length,
            } as CSSProperties
          }
        >
          {rows}
        </div>
      )}
    </div>
  )
}

const STATE_LABEL = { correct: 'bien placée', present: 'mal placée', absent: 'absente' } as const
