import { describe, expect, it } from 'vitest'
import { emptyStats, recordGame, sanitizeStats, winRate, type GameResult, type Stats } from './stats'

function play(results: GameResult[]): Stats {
  return results.reduce(recordGame, emptyStats())
}

const win = (guesses: number, length = 5): GameResult => ({ length, won: true, guesses })
const loss = (length = 5, guesses = 6): GameResult => ({ length, won: false, guesses })

describe('recordGame', () => {
  it('compte parties, victoires et répartition', () => {
    const s = play([win(3), win(3), loss(), win(1)])
    expect(s.all.played).toBe(4)
    expect(s.all.won).toBe(3)
    expect(s.all.distribution.slice(0, 4)).toEqual([1, 0, 2, 0])
    expect(s.all.distribution).toHaveLength(10)
  })

  it('une défaite remet la série à zéro mais garde la meilleure', () => {
    const s = play([win(2), win(2), win(2), loss(), win(4)])
    expect(s.all.currentStreak).toBe(1)
    expect(s.all.bestStreak).toBe(3)
  })

  it('sépare les statistiques par longueur de mot', () => {
    const s = play([win(2, 5), loss(7), win(10, 7)])
    expect(s.byLength[5].played).toBe(1)
    expect(s.byLength[7].played).toBe(2)
    expect(s.byLength[7].won).toBe(1)
    expect(s.byLength[7].distribution[9]).toBe(1)
    expect(s.byLength[4]).toBeUndefined()
    expect(s.all.played).toBe(3)
  })

  it('retient la dernière partie', () => {
    expect(play([win(2), loss(6)]).last).toEqual(loss(6))
  })

  it('ne modifie pas les statistiques reçues', () => {
    const before = play([win(2)])
    const copy = structuredClone(before)
    recordGame(before, win(3))
    expect(before).toEqual(copy)
  })
})

describe('winRate', () => {
  it('arrondit le pourcentage', () => {
    expect(winRate(play([win(1), win(1), loss()]).all)).toBe(67)
    expect(winRate(emptyStats().all)).toBe(0)
  })
})

describe('sanitizeStats', () => {
  it('relit des statistiques valides à l’identique', () => {
    const s = play([win(2, 5), loss(8)])
    expect(sanitizeStats(JSON.parse(JSON.stringify(s)))).toEqual(s)
  })

  it('repart de zéro si les données sont absentes ou abîmées', () => {
    expect(sanitizeStats(null)).toEqual(emptyStats())
    expect(sanitizeStats({ all: { played: 'x' } })).toEqual(emptyStats())
  })
})
