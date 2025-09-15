import React from 'react';
import { Player, TestSession, TestCategory } from '../types';
import { View } from '../App';

interface DashboardProps {
  players: Player[];
  sessions: TestSession[];
  testCategories: TestCategory[];
  onSelectPlayer: (player: Player) => void;
  onNavigate: (view: View) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ players, sessions, testCategories, onNavigate }) => {
    
    const latestSession = sessions.length > 0 ? sessions.reduce((a, b) => new Date(a.date) > new Date(b.date) ? a : b) : null;

    const allTests = testCategories.flatMap(c => c.tests);

    const teamAverages = React.useMemo(() => {
        if (!latestSession || Object.keys(latestSession.results).length === 0) return {};
        
        const averages: { [testId: string]: { value: number; count: number } } = {};

        for (const test of allTests) {
            averages[test.id] = { value: 0, count: 0 };
        }

        for (const playerId in latestSession.results) {
            for (const testId in latestSession.results[playerId]) {
                const result = latestSession.results[playerId][testId];
                if (result !== null && result !== undefined && averages[testId]) {
                    averages[testId].value += result;
                    averages[testId].count++;
                }
            }
        }
        
        const finalAverages: { [testId: string]: number } = {};
        for (const testId in averages) {
            if (averages[testId].count > 0) {
                 finalAverages[testId] = parseFloat((averages[testId].value / averages[testId].count).toFixed(2));
            }
        }

        return finalAverages;
    }, [latestSession, allTests]);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-brand-gold">Tableau de Bord</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-brand-dark-light p-6 rounded-lg shadow-lg text-center">
          <h2 className="text-5xl font-bold text-brand-gold">{players.length}</h2>
          <p className="text-brand-gray mt-2">Joueurs</p>
        </div>
        <div className="bg-brand-dark-light p-6 rounded-lg shadow-lg text-center">
          <h2 className="text-5xl font-bold text-brand-gold">{sessions.length}</h2>
          <p className="text-brand-gray mt-2">Sessions de Test</p>
        </div>
        <div className="bg-brand-dark-light p-6 rounded-lg shadow-lg text-center">
          <h2 className="text-5xl font-bold text-brand-gold">{allTests.length}</h2>
          <p className="text-brand-gray mt-2">Tests Actifs</p>
        </div>
      </div>
      
      {/* Team Averages */}
      {latestSession && (
          <div className="bg-brand-dark-light p-6 rounded-lg shadow-lg">
              <h2 className="text-2xl font-semibold text-brand-gold mb-4">Moyennes de l'équipe (Session: {latestSession.name})</h2>
              {Object.keys(teamAverages).length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {allTests.map(test => (
                          <div key={test.id} className="bg-brand-dark p-4 rounded">
                              <p className="font-semibold text-brand-light">{test.name}</p>
                              <p className="text-2xl text-brand-gold">{teamAverages[test.id] ?? 'N/A'}</p>
                          </div>
                      ))}
                  </div>
              ) : (
                  <p className="text-brand-gray">Aucun résultat saisi pour cette session.</p>
              )}
          </div>
      )}

      {/* Quick Actions */}
      <div className="bg-brand-dark-light p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-semibold text-brand-gold mb-4">Actions Rapides</h2>
        <div className="flex flex-wrap gap-4">
          <button onClick={() => onNavigate('data-entry')} className="bg-brand-gold text-brand-dark font-bold py-2 px-4 rounded hover:bg-brand-gold-dark transition-colors">
            Saisir de nouveaux résultats
          </button>
          <button onClick={() => onNavigate('players')} className="bg-gray-600 text-white font-bold py-2 px-4 rounded hover:bg-gray-700 transition-colors">
            Gérer les joueurs
          </button>
           <button onClick={() => onNavigate('test-management')} className="bg-gray-600 text-white font-bold py-2 px-4 rounded hover:bg-gray-700 transition-colors">
            Gérer les tests
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
