import React, { useState, useMemo } from 'react';
import { useAppData } from './hooks/useAppData';
import { Player } from './types';
import Header from './components/Header';
import PlayerList from './components/PlayerList';
import TestDataEntry from './components/TestDataEntry';
import PlayerProfile from './components/PlayerProfile';
import Comparison from './components/Comparison';
import Dashboard from './components/Dashboard';
import TestManagement from './components/TestManagement';

export type View = 'dashboard' | 'data-entry' | 'players' | 'player-profile' | 'comparison' | 'test-management';

const App: React.FC = () => {
  const appData = useAppData();
  const { players, sessions, testCategories } = appData;

  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(() => {
      const savedSessions = JSON.parse(localStorage.getItem('sessions') || '[]');
      return savedSessions.length > 0 ? savedSessions[0].id : null;
  });

  const selectedPlayer = useMemo(() => {
    return players.find(p => p.id === selectedPlayerId) || null;
  }, [players, selectedPlayerId]);

  const handleSelectPlayer = (player: Player) => {
    setSelectedPlayerId(player.id);
    setCurrentView('player-profile');
  };

  const handleViewChange = (view: View) => {
    setCurrentView(view);
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard 
                  players={players} 
                  sessions={sessions}
                  testCategories={testCategories}
                  onSelectPlayer={handleSelectPlayer}
                  onNavigate={handleViewChange}
                />;
      case 'data-entry':
        return (
          // FIX: Pass props explicitly to TestDataEntry to match expected prop names.
          <TestDataEntry
            players={players}
            sessions={sessions}
            testCategories={testCategories}
            selectedSessionId={selectedSessionId}
            onSessionChange={setSelectedSessionId}
            onAddSession={appData.addSession}
            onDeleteSession={appData.deleteSession}
            onUpdateResult={appData.updateResult}
          />
        );
      case 'players':
        return (
          <PlayerList
            players={players}
            onAddPlayer={appData.addPlayer}
            onUpdatePlayer={appData.updatePlayer}
            onDeletePlayer={appData.deletePlayer}
            onSelectPlayer={handleSelectPlayer}
          />
        );
       case 'test-management':
        return (
          <TestManagement
            testCategories={testCategories}
            onAddCategory={appData.addTestCategory}
            onDeleteCategory={appData.deleteTestCategory}
            onAddTest={appData.addTest}
            onDeleteTest={appData.deleteTest}
          />
        );
      case 'player-profile':
        if (selectedPlayer) {
          return (
            <PlayerProfile
              player={selectedPlayer}
              sessions={sessions}
              testCategories={testCategories}
            />
          );
        }
        return <div className="p-8 text-center">Veuillez sélectionner un joueur depuis la liste.</div>;
      case 'comparison':
        return <Comparison players={players} sessions={sessions} testCategories={testCategories} />;
      default:
        return <Dashboard players={players} sessions={sessions} testCategories={testCategories} onSelectPlayer={handleSelectPlayer} onNavigate={handleViewChange} />;
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark text-brand-light font-sans">
      <Header onNavigate={handleViewChange} currentView={currentView} />
      <main className="p-4 md:p-8">
        {renderView()}
      </main>
      <footer className="text-center p-4 text-sm text-brand-gray">
        <p>Analyseur de Performance Sportive © 2024</p>
      </footer>
    </div>
  );
};

export default App;