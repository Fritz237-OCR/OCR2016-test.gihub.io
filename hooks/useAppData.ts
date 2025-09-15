import { useState, useEffect } from 'react';
import { Player, TestSession, TestCategory, Test } from '../types';

const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
};

const getInitialData = () => {
    const initialCategories: TestCategory[] = [
    {
      id: 'tech_1',
      name: 'Tests Techniques',
      tests: [
        { id: 'tech_t1', name: 'Jonglage (nb)', scoreType: 'higher' },
        { id: 'tech_t2', name: 'Conduite de balle (s)', scoreType: 'lower' },
      ],
    },
    {
      id: 'ath_1',
      name: 'Tests Athlétiques',
      tests: [
        { id: 'ath_t1', name: 'Vitesse 10m (s)', scoreType: 'lower' },
        { id: 'ath_t2', name: 'Course brisée (s)', scoreType: 'lower' },
        { id: 'ath_t3', name: 'Détente horizontale (cm)', scoreType: 'higher' },
      ],
    },
  ];

  const initialPlayers: Player[] = Array.from({ length: 13 }, (_, i) => ({
    id: crypto.randomUUID(),
    name: `Joueur ${i + 1}`,
    photoUrl: `https://i.pravatar.cc/150?u=${i + 1}`
  }));

  const initialSession: TestSession = {
    id: crypto.randomUUID(),
    name: 'Session de pré-saison',
    date: new Date().toISOString(),
    results: {},
  };

  return { initialCategories, initialPlayers, initialSessions: [initialSession] };
};

const { initialCategories, initialPlayers, initialSessions } = getInitialData();

export const useAppData = () => {
  const [players, setPlayers] = useLocalStorage<Player[]>('players', initialPlayers);
  const [testCategories, setTestCategories] = useLocalStorage<TestCategory[]>('testCategories', initialCategories);
  const [sessions, setSessions] = useLocalStorage<TestSession[]>('sessions', initialSessions);

  // Player management
  const addPlayer = (name: string, photoUrl?: string) => {
    const newPlayer: Player = { id: crypto.randomUUID(), name, photoUrl };
    setPlayers(prev => [...prev, newPlayer]);
  };

  const updatePlayer = (updatedPlayer: Player) => {
    setPlayers(prev => prev.map(p => p.id === updatedPlayer.id ? updatedPlayer : p));
  };

  const deletePlayer = (playerId: string) => {
    setPlayers(prev => prev.filter(p => p.id !== playerId));
    // Also remove results for this player
    setSessions(prevSessions => prevSessions.map(session => {
        const newResults = { ...session.results };
        delete newResults[playerId];
        return { ...session, results: newResults };
    }));
  };

  // Test and Category management
  const addTestCategory = (name: string) => {
    const newCategory: TestCategory = { id: crypto.randomUUID(), name, tests: [] };
    setTestCategories(prev => [...prev, newCategory]);
  };
  
  const deleteTestCategory = (categoryId: string) => {
    setTestCategories(prev => prev.filter(c => c.id !== categoryId));
  };
  
  const addTest = (categoryId: string, testName: string, scoreType: 'higher' | 'lower') => {
    const newTest: Test = { id: crypto.randomUUID(), name: testName, scoreType };
    setTestCategories(prev => prev.map(c => 
      c.id === categoryId ? { ...c, tests: [...c.tests, newTest] } : c
    ));
  };
  
  const deleteTest = (categoryId: string, testId: string) => {
    setTestCategories(prev => prev.map(c => 
      c.id === categoryId ? { ...c, tests: c.tests.filter(t => t.id !== testId) } : c
    ));
  };

  // Session management
  const addSession = (name: string) => {
    const newSession: TestSession = { 
        id: crypto.randomUUID(), 
        name, 
        date: new Date().toISOString(),
        results: {} 
    };
    setSessions(prev => [...prev, newSession]);
  };
  
  const deleteSession = (sessionId: string) => {
    setSessions(prev => prev.filter(s => s.id !== sessionId));
  };

  // Result management
  const updateResult = (sessionId: string, playerId: string, testId: string, value: number | null) => {
      setSessions(prev => prev.map(session => {
          if (session.id !== sessionId) return session;
          
          const newResults = JSON.parse(JSON.stringify(session.results));
          if (!newResults[playerId]) {
              newResults[playerId] = {};
          }
          newResults[playerId][testId] = value;
          
          return { ...session, results: newResults };
      }));
  };

  return {
    players, addPlayer, updatePlayer, deletePlayer,
    testCategories, addTestCategory, deleteTestCategory, addTest, deleteTest,
    sessions, addSession, deleteSession,
    updateResult
  };
};