import React from 'react';
import { Player, TestSession, TestCategory } from '../types';

interface TestDataEntryProps {
  players: Player[];
  sessions: TestSession[];
  testCategories: TestCategory[];
  selectedSessionId: string | null;
  onSessionChange: (sessionId: string | null) => void;
  onAddSession: (name: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onUpdateResult: (sessionId: string, playerId: string, testId: string, value: number | null) => void;
}

const TestDataEntry: React.FC<TestDataEntryProps> = ({
  players,
  sessions,
  testCategories,
  selectedSessionId,
  onSessionChange,
  onAddSession,
  onDeleteSession,
  onUpdateResult,
}) => {
  const allTests = testCategories.flatMap(c => c.tests);
  const selectedSession = sessions.find(s => s.id === selectedSessionId);

  const handleAddSession = () => {
    const sessionName = prompt('Nom de la nouvelle session:');
    if (sessionName) {
      onAddSession(sessionName);
    }
  };

  const handleDeleteSession = () => {
    if (selectedSessionId && window.confirm('Êtes-vous sûr de vouloir supprimer cette session et tous ses résultats ?')) {
        onDeleteSession(selectedSessionId);
        onSessionChange(sessions.length > 1 ? sessions.filter(s => s.id !== selectedSessionId)[0].id : null);
    }
  }

  const handleResultChange = (playerId: string, testId: string, value: string) => {
    if (selectedSessionId) {
      const numericValue = value === '' ? null : parseFloat(value);
      if (!isNaN(numericValue!) || numericValue === null) {
        onUpdateResult(selectedSessionId, playerId, testId, numericValue);
      }
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-brand-gold">Saisie des Données</h1>
      
      <div className="flex flex-wrap gap-4 items-center bg-brand-dark-light p-4 rounded-lg">
        <select
          value={selectedSessionId || ''}
          onChange={(e) => onSessionChange(e.target.value)}
          className="bg-brand-dark border border-brand-gray rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-brand-gold"
        >
          <option value="" disabled>-- Choisir une session --</option>
          {sessions.map(s => (
            <option key={s.id} value={s.id}>{s.name} ({new Date(s.date).toLocaleDateString()})</option>
          ))}
        </select>
        <button onClick={handleAddSession} className="bg-brand-gold text-brand-dark font-bold py-2 px-4 rounded hover:bg-brand-gold-dark transition-colors">
          Nouvelle Session
        </button>
        {selectedSessionId && (
            <button onClick={handleDeleteSession} className="bg-red-600 text-white font-bold py-2 px-4 rounded hover:bg-red-700 transition-colors">
                Supprimer la Session
            </button>
        )}
      </div>

      {selectedSessionId && selectedSession ? (
        <div className="overflow-x-auto bg-brand-dark-light rounded-lg shadow-lg">
          <table className="min-w-full divide-y divide-brand-gray">
            <thead className="bg-brand-dark">
              <tr>
                <th scope="col" className="sticky left-0 bg-brand-dark px-6 py-3 text-left text-xs font-medium text-brand-gold uppercase tracking-wider">
                  Joueur
                </th>
                {testCategories.map(category => (
                  <th key={category.id} colSpan={category.tests.length} className="px-6 py-3 text-center text-xs font-medium text-brand-gold uppercase tracking-wider border-l border-brand-gray">
                    {category.name}
                  </th>
                ))}
              </tr>
              <tr>
                <th scope="col" className="sticky left-0 bg-brand-dark px-6 py-3 text-left text-xs font-medium text-brand-gold uppercase tracking-wider"></th>
                {allTests.map(test => (
                   <th key={test.id} className="px-6 py-3 text-left text-xs font-medium text-brand-gold uppercase tracking-wider border-l border-brand-gray">
                     {test.name}
                   </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-dark">
              {players.map(player => (
                <tr key={player.id} className="hover:bg-gray-700">
                  <td className="sticky left-0 bg-brand-dark-light px-6 py-4 whitespace-nowrap text-sm font-medium text-brand-light">{player.name}</td>
                  {allTests.map(test => (
                    <td key={test.id} className="px-6 py-4 whitespace-nowrap text-sm border-l border-brand-dark">
                      <input
                        type="number"
                        step="0.01"
                        value={selectedSession.results[player.id]?.[test.id] ?? ''}
                        onChange={(e) => handleResultChange(player.id, test.id, e.target.value)}
                        className="w-24 bg-brand-dark border border-brand-gray rounded-md p-1 focus:outline-none focus:ring-1 focus:ring-brand-gold"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-center p-8 bg-brand-dark-light rounded-lg">
          <p>Veuillez sélectionner ou créer une session pour commencer la saisie des données.</p>
        </div>
      )}
    </div>
  );
};

export default TestDataEntry;
