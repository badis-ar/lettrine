import { describe, expect, it } from 'vitest'
import { MAX_LENGTH, MIN_LENGTH } from './rules'
import { loadWords } from './words'

const lengths = Array.from({ length: MAX_LENGTH - MIN_LENGTH + 1 }, (_, i) => MIN_LENGTH + i)

describe('listes de mots générées', () => {
  it.each(lengths)('%i lettres : listes cohérentes', async (length) => {
    const { solutions, accepted } = await loadWords(length)

    // Assez de solutions pour jouer longtemps sans répétition.
    expect(solutions.length).toBeGreaterThan(300)
    expect(accepted.size).toBeGreaterThan(solutions.length)

    for (const word of [...accepted]) {
      expect(word).toMatch(new RegExp(`^[A-Z]{${length}}$`))
    }
    for (const word of solutions) {
      expect(accepted.has(word)).toBe(true)
    }
    expect(new Set(solutions).size).toBe(solutions.length)
  })

  it('refuse une longueur sans liste', async () => {
    await expect(loadWords(3)).rejects.toThrow()
  })
})
