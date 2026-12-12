import { useState } from 'react'
import { Header } from '../components/Header'
import { MAX_LENGTH, MAX_TRIES, MIN_LENGTH, MIN_TRIES, type Settings } from '../game/rules'
import { THEMES, type Theme } from '../theme'

interface SettingsScreenProps {
  settings: Settings
  theme: Theme
  onThemeChange: (theme: Theme) => void
  /** Lance une nouvelle partie avec ces réglages. */
  onPlay: (settings: Settings) => void
  onBack: () => void
}

const range = (min: number, max: number) => Array.from({ length: max - min + 1 }, (_, i) => min + i)

export function SettingsScreen({ settings, theme, onThemeChange, onPlay, onBack }: SettingsScreenProps) {
  // Brouillon : appliqué seulement avec « Jouer ».
  const [draft, setDraft] = useState(settings)

  return (
    <div className="screen">
      <Header onBack={onBack} />
      <div className="page">
        <h2 className="page-title">Réglages</h2>

        <Choice
          label="Longueur du mot"
          options={range(MIN_LENGTH, MAX_LENGTH)}
          value={draft.length}
          onChange={(length) => setDraft({ ...draft, length })}
          format={(n) => `${n}`}
          unit="lettres"
        />

        <Choice
          label="Nombre d'essais"
          options={range(MIN_TRIES, MAX_TRIES)}
          value={draft.tries}
          onChange={(tries) => setDraft({ ...draft, tries })}
          format={(n) => `${n}`}
          unit={draft.tries > 1 ? 'essais' : 'essai'}
          columns={5}
        />

        <button type="button" className="button primary play-button" onClick={() => onPlay(draft)}>
          Jouer · {draft.length} lettres, {draft.tries} {draft.tries > 1 ? 'essais' : 'essai'}
        </button>

        <Choice
          label="Apparence"
          options={THEMES.map((t) => t.value)}
          value={theme}
          onChange={onThemeChange}
          format={(v) => THEMES.find((t) => t.value === v)!.label}
        />

        <section className="rules" aria-label="Règles">
          <h3>Règles</h3>
          <p>Trouve le mot caché. Chaque essai doit être un mot du dictionnaire, de la bonne longueur.</p>
          <ul>
            <li>
              <span className="swatch correct">A</span> bonne lettre, bonne place
            </li>
            <li>
              <span className="swatch present">A</span> lettre présente ailleurs dans le mot
            </li>
            <li>
              <span className="swatch absent">A</span> lettre absente (ou déjà comptée)
            </li>
          </ul>
          <p className="small">Les accents ne comptent pas : É = E, Ç = C.</p>
        </section>

        <p className="credits small">
          Mots : <a href="http://www.lexique.org" target="_blank" rel="noreferrer">Lexique 4.15</a>, licence CC BY-SA 4.0.
        </p>
      </div>
    </div>
  )
}

interface ChoiceProps<T extends string | number> {
  label: string
  options: T[]
  value: T
  onChange: (value: T) => void
  format: (value: T) => string
  unit?: string
  /** Nombre de colonnes (par défaut : tout sur une ligne). */
  columns?: number
}

/** Rangée de boutons dont un seul est sélectionné. */
function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
  format,
  unit,
  columns,
}: ChoiceProps<T>) {
  return (
    <fieldset className="choice">
      <legend>
        {label}
        {unit && (
          <span className="choice-value">
            {' '}
            · {format(value)} {unit}
          </span>
        )}
      </legend>
      <div
        className="choice-options"
        role="radiogroup"
        aria-label={label}
        style={{ gridTemplateColumns: `repeat(${columns ?? options.length}, 1fr)` }}
      >
        {options.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={option === value}
            className={option === value ? 'chip selected' : 'chip'}
            onClick={() => onChange(option)}
          >
            {format(option)}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
