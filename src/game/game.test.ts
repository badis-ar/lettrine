import { describe, expect, it } from 'vitest'
import { deleteLetter, newGame, submitGuess, typeLetter, type GameState } from './game'

const accepted = new Set(['CHAT', 'CHAS', 'RATS', 'TOUR', 'TOTO'])

function type(state: GameState, word: string): GameState {
  return [...word].reduce(typeLetter, state)
}

describe('saisie', () => {
  it('ajoute et efface des lettres', () => {
    let s = type(newGame('CHAT', 6), 'CHA')
    expect(s.current).toBe('CHA')
    s = deleteLetter(s)
    expect(s.current).toBe('CH')
  })

  it('ne dépasse pas la longueur du mot', () => {
    expect(type(newGame('CHAT', 6), 'CHATS').current).toBe('CHAT')
  })

  it('ignore ce qui n’est pas une lettre A-Z', () => {
    expect(type(newGame('CHAT', 6), 'é1').current).toBe('')
  })
})

describe('validation d’un essai', () => {
  it('refuse un essai trop court sans le compter', () => {
    const s = type(newGame('CHAT', 6), 'CHA')
    const r = submitGuess(s, accepted)
    expect(r.error).toBe('Pas assez de lettres')
    expect(r.state.guesses).toHaveLength(0)
    expect(r.state.current).toBe('CHA')
  })

  it('refuse un mot inconnu sans le compter', () => {
    const r = submitGuess(type(newGame('CHAT', 6), 'CHAX'), accepted)
    expect(r.error).toBe('Mot inconnu')
    expect(r.state.guesses).toHaveLength(0)
  })

  it('enregistre un essai valide et vide la saisie', () => {
    const r = submitGuess(type(newGame('CHAT', 6), 'RATS'), accepted)
    expect(r.error).toBeUndefined()
    expect(r.state.guesses).toEqual([
      { word: 'RATS', states: ['absent', 'present', 'present', 'absent'] },
    ])
    expect(r.state.current).toBe('')
    expect(r.state.status).toBe('playing')
  })
})

describe('fin de partie', () => {
  it('victoire quand le mot est trouvé', () => {
    const r = submitGuess(type(newGame('CHAT', 6), 'CHAT'), accepted)
    expect(r.state.status).toBe('won')
  })

  it('défaite quand les essais sont épuisés', () => {
    let s = newGame('CHAT', 2)
    s = submitGuess(type(s, 'RATS'), accepted).state
    s = submitGuess(type(s, 'TOUR'), accepted).state
    expect(s.status).toBe('lost')
  })

  it('victoire au dernier essai', () => {
    let s = newGame('CHAT', 1)
    s = submitGuess(type(s, 'CHAT'), accepted).state
    expect(s.status).toBe('won')
  })

  it('plus aucune saisie après la fin', () => {
    const s = submitGuess(type(newGame('CHAT', 6), 'CHAT'), accepted).state
    expect(typeLetter(s, 'A')).toBe(s)
    expect(submitGuess(s, accepted).state).toBe(s)
  })
})
