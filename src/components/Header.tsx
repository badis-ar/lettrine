interface HeaderProps {
  onSettings?: () => void
  onStats?: () => void
  onBack?: () => void
  subtitle?: string
}

/** En-tête : titre avec une lettrine, et boutons réglages / statistiques. */
export function Header({ onSettings, onStats, onBack, subtitle }: HeaderProps) {
  return (
    <header className="header">
      <div className="header-side">
        {onBack && (
          <button type="button" className="icon-button" onClick={onBack} aria-label="Retour au jeu">
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M15 5l-7 7 7 7" />
            </svg>
          </button>
        )}
        {onSettings && (
          <button type="button" className="icon-button" onClick={onSettings} aria-label="Réglages">
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M4 7h10M18 7h2M4 17h4M12 17h8" />
              <circle cx="16" cy="7" r="2" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="10" cy="17" r="2" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        )}
      </div>
      <div className="header-title">
        <h1 className="title">
          <span className="dropcap">L</span>ettrine
        </h1>
        {subtitle && <p className="subtitle">{subtitle}</p>}
      </div>
      <div className="header-side right">
        {onStats && (
          <button type="button" className="icon-button" onClick={onStats} aria-label="Statistiques">
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M6 20V12M12 20V5M18 20v-6" />
            </svg>
          </button>
        )}
      </div>
    </header>
  )
}
