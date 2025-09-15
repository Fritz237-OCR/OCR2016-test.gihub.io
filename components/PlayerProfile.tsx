import React, { useMemo } from 'react';
import { Player, TestSession, TestCategory, Test } from '../types';

const PlayerProfile: React.FC<{
  player: Player;
  sessions: TestSession[];
  testCategories: TestCategory[];
}> = ({ player, sessions, testCategories }) => {
  const Recharts = (window as any).Recharts;

  const { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } = Recharts || {};
  
  const allTests = useMemo(() => testCategories.flatMap(c => c.tests), [testCategories]);
  
  const latestSession = useMemo(() => 
    sessions.length > 0 ? sessions.reduce((a, b) => new Date(a.date) > new Date(b.date) ? a : b) : null,
  [sessions]);
  
  const normalizedRadarData = useMemo(() => {
    if (!latestSession) return [];

    const testStats: { [testId: string]: { best: number, worst: number } } = {};

    allTests.forEach(test => {
        const allScores = Object.values(latestSession.results)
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
        const result = latestSession.results[player.id]?.[test.id];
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

        return {
            test: test.name,
            score: parseFloat(normalizedScore.toFixed(2)),
            fullMark: 100,
        };
    });
  }, [latestSession, player.id, allTests]);
  
  const evolutionData = useMemo(() => allTests.map(test => {
      return {
          testName: test.name,
          data: sessions
            .map(session => ({
                sessionName: session.name,
                score: session.results[player.id]?.[test.id] ?? null
            }))
            .filter(item => item.score !== null)
      }
  }), [allTests, sessions, player.id]);

  const handlePrint = () => {
    window.print();
  };
  
  if (!Recharts) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-brand-gold">Chargement des graphiques...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div id="non-printable" className="flex items-center gap-6">
        <img src={player.photoUrl || `https://i.pravatar.cc/150?u=${player.id}`} alt={player.name} className="w-32 h-32 rounded-full object-cover border-4 border-brand-gold"/>
        <div>
            <h1 className="text-4xl font-bold text-brand-gold">{player.name}</h1>
            <button onClick={handlePrint} className="mt-2 bg-brand-gold text-brand-dark font-bold py-2 px-4 rounded hover:bg-brand-gold-dark transition-colors">
                Exporter le Rapport
            </button>
        </div>
      </div>
      
      <div id="printable-profile">
        <div className="hidden print-block text-black p-4 mb-4">
             <div className="flex items-center gap-4">
                <img src={player.photoUrl || `https://i.pravatar.cc/150?u=${player.id}`} alt={player.name} className="w-24 h-24 rounded-full object-cover"/>
                <div>
                    <h1 className="text-3xl font-bold">{player.name}</h1>
                    <h2 className="text-xl">Rapport de Performance</h2>
                    <p>Date du rapport : {new Date().toLocaleDateString()}</p>
                </div>
             </div>
        </div>

        <div className="bg-brand-dark-light p-6 rounded-lg shadow-lg print-bg-white print-text-black">
          <h2 className="text-2xl font-semibold text-brand-gold mb-4 print-text-black">Performance Radar (Session: {latestSession?.name})</h2>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={normalizedRadarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="test" />
              <PolarRadiusAxis angle={30} domain={[0, 100]} />
              <Radar name={player.name} dataKey="score" stroke="#f6e05e" fill="#f6e05e" fillOpacity={0.6} />
              <Tooltip />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-8 bg-brand-dark-light p-6 rounded-lg shadow-lg print-bg-white print-text-black">
          <h2 className="text-2xl font-semibold text-brand-gold mb-4 print-text-black">Évolution des performances</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {evolutionData.map(testEvo => (
                  <div key={testEvo.testName}>
                      <h3 className="text-xl text-brand-gold mb-2 print-text-black">{testEvo.testName}</h3>
                      {testEvo.data.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={testEvo.data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="sessionName" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="score" fill="#f6e05e" />
                            </BarChart>
                        </ResponsiveContainer>
                      ) : (<p className="text-brand-gray">Aucune donnée pour ce test.</p>)}
                  </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerProfile;