import React, { useState } from 'react';
import { Header } from './Header';
import { SolitaireGame } from './SolitaireGame';
import { DashboardContent } from './Dashboard';
import { Settings, getGameSettings } from './Settings';
import { AuthComponent } from './AuthComponent';
import { VictoryDialog } from './VictoryDialog';
import { Toaster } from 'sonner';

// Development-only composition. Sample records never touch the live account or backend.
const player = { email: 'player@example.com', user_metadata: { name: 'Player One' } };
const stats = { totalGames: 32, gamesWon: 18, winRate: .5625, averageMoves: 112, bestTime: 154, totalScore: 9360, dailyChallengesCompleted: 7 };
const leaderboard = ['Night Owl', 'Player One', 'Lucky Ace'].map((name, i) => ({ rank: i + 1, name, score: 12320 - i * 2960, gamesWon: 24-i*6, winRate: .65-i*.05 }));
const daily = leaderboard.map((entry, i) => ({ ...entry, userId: String(i), moves: 98+i*10, time: 154+i*28, score: 720-i*50 }));
const games = [0, 1, 2].map(i => ({ won: true, moves: 112+i*8, score: 520, time: 154+i*31, isDailyChallenge: i === 0, date: '2026-09-10', timestamp: '2026-09-10T10:00:00Z' }));

export default function UIPreview() {
  const [view, setView] = useState('game');
  const [settings, setSettings] = useState(getGameSettings);
  const [victory, setVictory] = useState(false);
  return <>
    <Toaster theme="dark" />
    {view !== 'auth' && <Header user={player} currentView={view} setCurrentView={setView} onSignOut={() => setView('auth')} />}
    {view === 'auth' && <AuthComponent />}
    {(view === 'game' || view === 'challenges') && <SolitaireGame key={view} user={null} gameSettings={settings} isDailyChallenge={view === 'challenges'} onViewDashboard={() => setView('dashboard')} />}
    {view === 'settings' && <Settings onSettingsChange={setSettings} />}
    {view === 'dashboard' && <DashboardContent user={player} playerStats={stats} globalLeaderboard={leaderboard} dailyLeaderboard={daily} recentGames={games} fetchDashboardData={() => {}} />}
    <VictoryDialog isOpen={victory} gameStats={{ moves: 112, score: 520, time: 154 }} onNewGame={() => setVictory(false)} onViewDashboard={() => { setVictory(false); setView('dashboard'); }} />
    <div style={{ padding: '16px', display: 'flex', gap: 20, justifyContent: 'center', font: '11px monospace', color: '#a2b4a9', background: '#172e2c' }}>
      <span>DESIGN PREVIEW · Sample records</span><button onClick={() => setView(view === 'auth' ? 'game' : 'auth')}>Login / game</button><button onClick={() => setVictory(true)}>Victory screen</button>
    </div>
  </>;
}
