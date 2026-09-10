import React from 'react';
import { Button } from './ui/button';
import { LogOut, Trophy, Calendar, Settings, Spade } from 'lucide-react';

interface HeaderProps {
  user: any;
  currentView: string;
  setCurrentView: (view: string) => void;
  onSignOut: () => void;
}

export function Header({ user, currentView, setCurrentView, onSignOut }: HeaderProps) {
  const links = [
    { id: 'game', name: 'Play', icon: Spade },
    { id: 'challenges', name: 'Daily', icon: Calendar },
    { id: 'dashboard', name: 'Records', icon: Trophy },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];
  const name = user?.user_metadata?.name || user?.email || 'Player';
  return <header className="arcade-header">
    <button className="arcade-brand" onClick={() => setCurrentView('game')} aria-label="Balitaire home">
      <span className="brand-mark">♠</span><span>Bali<span className="brand-accent">taire</span><small>ONE MORE HAND.</small></span>
    </button>
    <nav className="arcade-nav" aria-label="Main navigation">
      {links.map(({ id, name, icon: Icon }) => <Button key={id} variant="ghost" aria-current={currentView === id ? 'page' : undefined} onClick={() => setCurrentView(id)}><Icon size={15} />{name}</Button>)}
    </nav>
    <div className="arcade-player"><span className="player-avatar">{name[0].toUpperCase()}</span><span className="player-name">{name}</span><Button variant="ghost" size="icon" onClick={onSignOut} aria-label="Sign out"><LogOut size={16} /></Button></div>
  </header>;
}
