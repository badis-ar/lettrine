import { useState } from 'react'
import { Header } from './components/Header'
import { sanitizeSettings, type Settings } from './game/rules'
import { GameScreen } from './screens/GameScreen'
import { KEYS, readJSON } from './storage'

type Screen = 'game' | 'settings' | 'stats'

export default function App() {
  const [screen, setScreen] = useState<Screen>('game')
  const [settings] = useState<Settings>(() => sanitizeSettings(readJSON(KEYS.settings)))

  if (screen === 'settings' || screen === 'stats') {
    // Écrans provisoires : les réglages arrivent à l'étape 4, les statistiques à l'étape 5.
    return (
      <div className="screen">
        <Header onBack={() => setScreen('game')} />
        <p className="center-message">
          {screen === 'settings' ? 'Réglages' : 'Statistiques'} : bientôt disponible.
        </p>
      </div>
    )
  }

  return (
    <GameScreen
      key={`${settings.length}-${settings.tries}`}
      settings={settings}
      onSettings={() => setScreen('settings')}
      onStats={() => setScreen('stats')}
    />
  )
}
