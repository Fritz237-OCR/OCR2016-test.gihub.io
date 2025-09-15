import React, { useState, useMemo } from 'react';
import { Player, TestSession, TestCategory } from '../types';

const Comparison: React.FC<{
  players: Player[];
  sessions: TestSession[];
  testCategories: TestCategory[];
}> = ({ players, sessions, testCategories }) => {
  const Recharts = (window as any).Recharts;
  // FIX: Added Tooltip to the destructuring assignment.
  const { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, ResponsiveContainer, Tooltip } = Recharts || {};

  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(sessions.length > 0 ? sessions.reduce((a, b) => new Date(a.date) > new Date(b.date) ? a : b).id : null);

  const allTests = useMemo(() => testCategories.flatMap(c => c.tests), [testCategories]);
  const selectedSession = useMemo(() => sessions.find(s => s.id === selectedSessionId), [sessions, selectedSessionId]);

  const normalizedRadarData = useMemo(() => {
    if (!selectedSession || selectedPlayerIds.length === 0) return [];

    const testStats: { [testId: string]: { best: number, worst: number } } = {};

    allTests.forEach(test => {
        const allScores = Object.values(selectedSession.results)
            .map(playerResults => playerResults[test.id])
            .filter((s): s is number => s !== null && s !== undefined);
        
        if (allScores.length > 0) {
            const min = Math.min(...allScores);
            const max = Math.max(...allScores);
            testStats[test.id] = {
                best: test.scoreType === 'higher' ? max : min,
                worst: test.scoreType === 'higher' ? min : max,
            };
        }
    });

    return allTests.map(test => {
        const dataPoint: { [key: string]: any } = { test: test.name };
        selectedPlayerIds.forEach(playerId => {
            const result = selectedSession.results[playerId]?.[test.id];
            let normalizedScore = 0;
            const stats = testStats[test.id];

            if (result !== null && result !== undefined && stats) {
                const { best, worst } = stats;
                if (best === worst) {
                    normalizedScore = 100;
                } else {
                    if (test.scoreType === 'higher') {
                        normalizedScore = ((result - worst) / (best - worst)) * 100;
                    } else { // lower is better
                        normalizedScore = ((worst - result) / (worst - best)) * 100;
                    }
                }
            }
            dataPoint[playerId] = parseFloat(normalizedScore.toFixed(2));
        });
        return dataPoint;
    });
  }, [selectedSession, selectedPlayerIds, allTests]);
  
  const handlePlayerToggle = (playerId: string) => {
    setSelectedPlayerIds(prev =>
      prev.includes(playerId)
        ? prev.filter(id => id !== playerId)
        : [...prev, playerId]
    );
  };
  
  const colors = ['#f6e05e', '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#22a7f0', '#e040fb'];

  if (!Recharts) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-brand-gold">Chargement des graphiques...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-brand-gold">Comparaison des Joueurs</h1>

      <div className="bg-brand-dark-light p-6 rounded-lg space-y-4">
        <div>
          <label className="block text-brand-gray mb-2">Sélectionner la session</label>
          <select
            value={selectedSessionId || ''}
            onChange={(e) => setSelectedSessionId(e.target.value)}
            className="bg-brand-dark border border-brand-gray rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-brand-gold"
          >
            {sessions.map(s => <option key={s.id} value={s.id}>{s.name} ({new Date(s.date).toLocaleDateString()})</option>)}
          </select>
        </div>
        <div>
          <label className="block text-brand-gray mb-2">Sélectionner les joueurs (plusieurs possibles)</label>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {players.map(player => (
              <label key={player.id} className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${selectedPlayerIds.includes(player.id) ? 'bg-brand-gold text-brand-dark' : 'bg-brand-dark hover:bg-gray-700'}`}>
                <input
                  type="checkbox"
                  checked={selectedPlayerIds.includes(player.id)}
                  onChange={() => handlePlayerToggle(player.id)}
                  className="form-checkbox h-5 w-5 text-brand-gold bg-brand-dark border-brand-gray rounded focus:ring-brand-gold"
                />
                <span>{player.name}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {selectedPlayerIds.length > 0 && selectedSessionId ? (
        <div className="bg-brand-dark-light p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold text-brand-gold mb-4">Radar de Performance Comparatif</h2>
          <ResponsiveContainer width="100%" height={500}>
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={normalizedRadarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="test" />
              <PolarRadiusAxis angle={30} domain={[0, 100]}/>
              {selectedPlayerIds.map((playerId, index) => {
                  const player = players.find(p => p.id === playerId);
                  return (
                    <Radar 
                        key={playerId}
                        name={player?.name || 'Unknown'} 
                        dataKey={playerId} 
                        stroke={colors[index % colors.length]}
                        fill={colors[index % colors.length]}
                        fillOpacity={0.4} />
                  );
              })}
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      ) : (
         <div className="text-center p-8 bg-brand-dark-light rounded-lg">
          <p>Veuillez sélectionner une session et au moins un joueur pour afficher la comparaison.</p>
        </div>
      )}
    </div>
  );
};

export default Comparison;