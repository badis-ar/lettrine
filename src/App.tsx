import { useState } from 'react'
import { Header } from './components/Header'
import { sanitizeSettings, type Settings } from './game/rules'
import { GameScreen } from './screens/GameScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { KEYS, readJSON, writeJSON } from './storage'
import { readTheme, saveTheme, type Theme } from './theme'

type Screen = 'game' | 'settings' | 'stats'

export default function App() {
  const [screen, setScreen] = useState<Screen>('game')
  const [settings, setSettings] = useState<Settings>(() => sanitizeSettings(readJSON(KEYS.settings)))
  const [theme, setTheme] = useState<Theme>(readTheme)
  // Change à chaque « Jouer » depuis les réglages : force une nouvelle partie.
  const [gameId, setGameId] = useState(0)

  const play = (next: Settings) => {
    setSettings(next)
    writeJSON(KEYS.settings, next)
    setGameId((id) => id + 1)
    setScreen('game')
  }

  const changeTheme = (next: Theme) => {
    setTheme(next)
    saveTheme(next)
  }

  return (
    <>
      {/* La partie reste affichée sous les autres écrans (qui la recouvrent) :
          elle est conservée, et ses animations ne sont pas rejouées au retour. */}
      <div inert={screen !== 'game'} aria-hidden={screen !== 'game'}>
        <GameScreen
          key={gameId}
          settings={settings}
          active={screen === 'game'}
          onSettings={() => setScreen('settings')}
          onStats={() => setScreen('stats')}
        />
      </div>

      {screen === 'settings' && (
        <div className="overlay">
          <SettingsScreen
            settings={settings}
            theme={theme}
            onThemeChange={changeTheme}
            onPlay={play}
            onBack={() => setScreen('game')}
          />
        </div>
      )}

      {screen === 'stats' && (
        // Écran provisoire : les statistiques arrivent à l'étape 5.
        <div className="overlay">
          <div className="screen">
            <Header onBack={() => setScreen('game')} />
            <p className="center-message">Statistiques : bientôt disponible.</p>
          </div>
        </div>
      )}
    </>
  )
}
