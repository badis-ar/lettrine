import { useCallback, useState } from 'react'
import type { GameState } from './game/game'
import { sanitizeSettings, type Settings } from './game/rules'
import { emptyStats, recordGame, sanitizeStats, type Stats } from './game/stats'
import { GameScreen } from './screens/GameScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { StatsScreen } from './screens/StatsScreen'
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

  const [stats, setStats] = useState<Stats>(() => sanitizeStats(readJSON(KEYS.stats)))

  const saveStats = useCallback((next: Stats) => {
    setStats(next)
    writeJSON(KEYS.stats, next)
  }, [])

  const finishGame = useCallback(
    (game: GameState) => {
      const result = { length: game.solution.length, won: game.status === 'won', guesses: game.guesses.length }
      // Relit le stockage pour ne rien perdre si le jeu est ouvert dans deux onglets.
      saveStats(recordGame(sanitizeStats(readJSON(KEYS.stats)), result))
    },
    [saveStats],
  )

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
          onFinish={finishGame}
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
        <div className="overlay">
          <StatsScreen stats={stats} onReset={() => saveStats(emptyStats())} onBack={() => setScreen('game')} />
        </div>
      )}
    </>
  )
}
