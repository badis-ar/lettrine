import { useState } from 'react'
import { Header } from '../components/Header'
import { MAX_LENGTH, MIN_LENGTH } from '../game/rules'
import { emptyBucket, winRate, type Stats } from '../game/stats'

interface StatsScreenProps {
  stats: Stats
  onReset: () => void
  onBack: () => void
}

type Filter = 'all' | number

const LENGTHS = Array.from({ length: MAX_LENGTH - MIN_LENGTH + 1 }, (_, i) => MIN_LENGTH + i)

export function StatsScreen({ stats, onReset, onBack }: StatsScreenProps) {
  const [filter, setFilter] = useState<Filter>('all')
  const bucket = filter === 'all' ? stats.all : (stats.byLength[filter] ?? emptyBucket())
  const losses = bucket.played - bucket.won

  // Lignes affichées : au moins 1 à 6, plus loin seulement s'il y a des victoires.
  const lastUsed = bucket.distribution.reduce((last, count, i) => (count > 0 ? i : last), -1)
  const rows = bucket.distribution.slice(0, Math.max(6, lastUsed + 1))
  const max = Math.max(1, ...rows)

  // La barre de la dernière partie gagnée est mise en valeur.
  const last = stats.last
  const highlight =
    last && last.won && (filter === 'all' || filter === last.length) ? last.guesses - 1 : -1

  const reset = () => {
    if (window.confirm('Effacer toutes les statistiques ? Cette action est définitive.')) onReset()
  }

  return (
    <div className="screen">
      <Header onBack={onBack} />
      <div className="page">
        <h2 className="page-title">Statistiques</h2>

        <div className="choice-options filter" role="radiogroup" aria-label="Longueur du mot">
          {(['all', ...LENGTHS] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={filter === f}
              className={filter === f ? 'chip selected' : 'chip'}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'Tout' : f}
            </button>
          ))}
        </div>
        <p className="small filter-caption">
          {filter === 'all' ? 'Toutes les longueurs de mot' : `Mots de ${filter} lettres`}
        </p>

        <div className="stat-tiles">
          <StatTile value={bucket.played} label="Parties" />
          <StatTile value={`${winRate(bucket)} %`} label="Victoires" />
          <StatTile value={bucket.currentStreak} label="Série en cours" />
          <StatTile value={bucket.bestStreak} label="Meilleure série" />
        </div>

        <h3 className="section-title">Victoires par nombre d'essais</h3>
        {bucket.won === 0 ? (
          <p className="small">Aucune victoire pour l'instant.</p>
        ) : (
          <div className="distribution" role="list">
            {rows.map((count, i) => (
              <div
                className="dist-row"
                role="listitem"
                key={i}
                aria-label={`En ${i + 1} essai${i ? 's' : ''} : ${count} victoire${count > 1 ? 's' : ''}`}
              >
                <span className="dist-label">{i + 1}</span>
                <div className="dist-track">
                  {count > 0 && (
                    <div
                      className={i === highlight ? 'dist-bar highlight' : 'dist-bar'}
                      style={{ width: `${(100 * count) / max}%` }}
                    />
                  )}
                  <span className="dist-count">{count}</span>
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="small">
          {losses} défaite{losses > 1 ? 's' : ''}. Les parties abandonnées ne sont pas comptées.
        </p>

        {stats.all.played > 0 && (
          <button type="button" className="button danger" onClick={reset}>
            Effacer les statistiques
          </button>
        )}
      </div>
    </div>
  )
}

function StatTile({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="stat-tile">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  )
}
