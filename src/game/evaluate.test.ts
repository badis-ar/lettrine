import { describe, expect, it } from 'vitest'
import { evaluateGuess, isWin, type LetterState } from './evaluate'

/** Écriture compacte : G = vert, Y = jaune, . = gris. */
function colors(guess: string, solution: string): string {
  const code: Record<LetterState, string> = { correct: 'G', present: 'Y', absent: '.' }
  return evaluateGuess(guess, solution).map((s) => code[s]).join('')
}

describe('evaluateGuess : cas simples', () => {
  it('tout vert quand le mot est trouvé', () => {
    expect(colors('CHAT', 'CHAT')).toBe('GGGG')
  })

  it('tout gris quand aucune lettre ne correspond', () => {
    expect(colors('LUNDI', 'CHAMP')).toBe('.....')
  })

  it('jaune pour une lettre présente ailleurs', () => {
    expect(colors('TACHE', 'CHATS')).toBe('YYYY.')
  })

  it('refuse deux mots de longueurs différentes', () => {
    expect(() => evaluateGuess('CHAT', 'CHATS')).toThrow()
  })
})

describe('evaluateGuess : lettres en double', () => {
  it('une lettre doublée dans l’essai mais unique dans la solution : un seul coloré', () => {
    // Solution TOUR : un seul T, un seul O, tous deux déjà verts.
    expect(colors('TOTO', 'TOUR')).toBe('GG..')
  })

  it('le vert passe avant le jaune, même si le jaune est plus à gauche', () => {
    // Un seul A dans CHAT, bien placé en position 3 : les autres A sont gris.
    expect(colors('AAAA', 'CHAT')).toBe('..G.')
  })

  it('autant de verts que d’occurrences, le reste gris', () => {
    // ARBRE a deux R, tous les deux trouvés à leur place.
    expect(colors('RRRRR', 'ARBRE')).toBe('.G.G.')
  })

  it('les jaunes s’arrêtent quand les occurrences restantes sont épuisées', () => {
    // ARBRE : un R vert (pos. 2), il reste un R et un E pour les jaunes.
    // ERRER → E jaune, R vert, R jaune, E gris (plus de E), R gris (plus de R).
    expect(colors('ERRER', 'ARBRE')).toBe('YGY..')
  })

  it('deux occurrences dans la solution permettent deux couleurs', () => {
    // ELLE : E vert en fin, il reste E, L, L.
    expect(colors('LEVE', 'ELLE')).toBe('YY.G')
  })

  it('mélange de vert et de jaunes sur des lettres répétées', () => {
    // SALLE : L vert en pos. 3, l'autre L de l'essai prend le second L.
    expect(colors('LILAS', 'SALLE')).toBe('Y.GYY')
  })

  it('lettre doublée dans l’essai, deux fois dans la solution, aucune bien placée', () => {
    // BALLE / ALLEE : L vert (pos. 3), E vert (pos. 5), A jaune, L jaune, E gris.
    expect(colors('ALLEE', 'BALLE')).toBe('YYG.G')
  })

  it('lettre unique dans l’essai, doublée dans la solution : une seule couleur', () => {
    // ELLES : S jaune, E jaune (un seul E dans l'essai), L vert, O et N gris.
    expect(colors('SELON', 'ELLES')).toBe('YYG..')
  })
})

describe('isWin', () => {
  it('vrai seulement si tout est vert', () => {
    expect(isWin(evaluateGuess('CHAT', 'CHAT'))).toBe(true)
    expect(isWin(evaluateGuess('CHAS', 'CHAT'))).toBe(false)
  })
})
