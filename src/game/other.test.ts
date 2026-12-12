import { describe, expect, it } from 'vitest'
import { evaluateGuess } from './evaluate'
import { bestState, updateKeyStates } from './keyboard'
import { isPlainWord, normalizeWord } from './normalize'
import { pickSolution, pushRecent, recentLimit } from './pick'
import { checkGuess, sanitizeSettings } from './rules'

describe('normalizeWord', () => {
  it('retire les accents et met en majuscules', () => {
    expect(normalizeWord('Élève')).toBe('ELEVE')
    expect(normalizeWord('garçon')).toBe('GARCON')
    expect(normalizeWord('où')).toBe('OU')
    expect(normalizeWord('maïs')).toBe('MAIS')
  })

  it('développe les ligatures', () => {
    expect(normalizeWord('cœur')).toBe('COEUR')
    expect(normalizeWord('Lætitia')).toBe('LAETITIA')
  })

  it('isPlainWord refuse tirets, apostrophes et espaces', () => {
    expect(isPlainWord('PORTE')).toBe(true)
    expect(isPlainWord('PORTE-CLE')).toBe(false)
    expect(isPlainWord("AUJOURD'HUI")).toBe(false)
    expect(isPlainWord('A PEU')).toBe(false)
  })
})

describe('clavier', () => {
  it('garde le meilleur état : vert > jaune > gris', () => {
    expect(bestState(undefined, 'absent')).toBe('absent')
    expect(bestState('absent', 'present')).toBe('present')
    expect(bestState('present', 'absent')).toBe('present')
    expect(bestState('correct', 'present')).toBe('correct')
  })

  it('une lettre verte et grise dans le même essai reste verte', () => {
    // ARBRE / ERRER : R est vert, jaune et gris selon la case → vert au clavier.
    const keys = updateKeyStates({}, 'ERRER', evaluateGuess('ERRER', 'ARBRE'))
    expect(keys.R).toBe('correct')
    expect(keys.E).toBe('present')
  })

  it('cumule plusieurs essais sans rétrograder', () => {
    let keys = updateKeyStates({}, 'TOTO', evaluateGuess('TOTO', 'TOUR'))
    keys = updateKeyStates(keys, 'RATS', evaluateGuess('RATS', 'TOUR'))
    expect(keys.T).toBe('correct')
    expect(keys.R).toBe('present')
    expect(keys.A).toBe('absent')
  })
})

describe('checkGuess', () => {
  const words = new Set(['CHAT', 'CHIEN'])

  it('accepte un mot du dictionnaire de la bonne longueur', () => {
    expect(checkGuess('CHAT', 4, words)).toEqual({ ok: true })
  })

  it('refuse un mot trop court', () => {
    expect(checkGuess('CHA', 4, words)).toEqual({ ok: false, reason: 'too-short' })
  })

  it('refuse un mot inconnu', () => {
    expect(checkGuess('CHAX', 4, words)).toEqual({ ok: false, reason: 'not-in-dictionary' })
  })
})

describe('sanitizeSettings', () => {
  it('donne les valeurs par défaut si rien n’est enregistré', () => {
    expect(sanitizeSettings(null)).toEqual({ length: 5, tries: 6 })
  })

  it('ramène les valeurs dans les limites', () => {
    expect(sanitizeSettings({ length: 2, tries: 99 })).toEqual({ length: 4, tries: 10 })
    expect(sanitizeSettings({ length: 12, tries: 0 })).toEqual({ length: 10, tries: 1 })
  })

  it('ignore les valeurs invalides', () => {
    expect(sanitizeSettings({ length: 'sept', tries: Number.NaN })).toEqual({ length: 5, tries: 6 })
  })
})

describe('tirage du mot', () => {
  const list = ['AAAA', 'BBBB', 'CCCC', 'DDDD']

  it('évite les mots récents', () => {
    for (let i = 0; i < 20; i++) {
      const word = pickSolution(list, ['AAAA', 'BBBB', 'CCCC'], () => i / 20)
      expect(word).toBe('DDDD')
    }
  })

  it('reprend toute la liste si tous les mots sont récents', () => {
    expect(list).toContain(pickSolution(list, list, () => 0.5))
  })

  it('pushRecent met le mot en tête, sans doublon, et tronque', () => {
    expect(pushRecent(['B', 'A'], 'A', 3)).toEqual(['A', 'B'])
    expect(pushRecent(['C', 'B', 'A'], 'D', 3)).toEqual(['D', 'C', 'B'])
  })

  it('recentLimit ne dépasse jamais la moitié de la liste', () => {
    expect(recentLimit(10)).toBe(5)
    expect(recentLimit(5000)).toBe(100)
  })
})
