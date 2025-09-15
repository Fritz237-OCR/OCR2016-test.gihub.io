import React, { useState } from 'react';
import { TestCategory, Test } from '../types';

interface TestManagementProps {
  testCategories: TestCategory[];
  onAddCategory: (name: string) => void;
  onDeleteCategory: (categoryId: string) => void;
  onAddTest: (categoryId: string, testName: string, scoreType: 'higher' | 'lower') => void;
  onDeleteTest: (categoryId: string, testId: string) => void;
}

const TestManagement: React.FC<TestManagementProps> = ({
  testCategories,
  onAddCategory,
  onDeleteCategory,
  onAddTest,
  onDeleteTest,
}) => {
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newTestData, setNewTestData] = useState<{ categoryId: string, name: string, scoreType: 'higher' | 'lower' }>({
    categoryId: '',
    name: '',
    scoreType: 'higher',
  });

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategoryName.trim()) {
      onAddCategory(newCategoryName.trim());
      setNewCategoryName('');
    }
  };

  const handleAddTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTestData.categoryId && newTestData.name.trim()) {
      onAddTest(newTestData.categoryId, newTestData.name.trim(), newTestData.scoreType);
      setNewTestData({ categoryId: '', name: '', scoreType: 'higher' });
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-brand-gold">Gestion des Tests et Catégories</h1>
      
      {/* Add Category Form */}
      <form onSubmit={handleAddCategory} className="bg-brand-dark-light p-6 rounded-lg space-y-4">
        <h2 className="text-xl text-brand-gold">Ajouter une catégorie de test</h2>
        <div className="flex gap-4">
            <input
            type="text"
            placeholder="Nom de la catégorie"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            className="w-full bg-brand-dark border border-brand-gray rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-brand-gold"
            required
            />
            <button type="submit" className="bg-brand-gold text-brand-dark font-bold py-2 px-4 rounded hover:bg-brand-gold-dark transition-colors whitespace-nowrap">
            Ajouter Catégorie
            </button>
        </div>
      </form>
      
      {/* Add Test Form */}
      <form onSubmit={handleAddTest} className="bg-brand-dark-light p-6 rounded-lg space-y-4">
        <h2 className="text-xl text-brand-gold">Ajouter un test</h2>
        <div className="grid md:grid-cols-3 gap-4">
            <select value={newTestData.categoryId} onChange={e => setNewTestData({...newTestData, categoryId: e.target.value})} required className="w-full bg-brand-dark border border-brand-gray rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-brand-gold">
                <option value="">Choisir une catégorie</option>
                {testCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input
            type="text"
            placeholder="Nom du test"
            value={newTestData.name}
            onChange={(e) => setNewTestData({...newTestData, name: e.target.value})}
            className="w-full bg-brand-dark border border-brand-gray rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-brand-gold"
            required
            />
            <select value={newTestData.scoreType} onChange={e => setNewTestData({...newTestData, scoreType: e.target.value as 'higher' | 'lower'})} required className="w-full bg-brand-dark border border-brand-gray rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-brand-gold">
                <option value="higher">Score élevé est meilleur</option>
                <option value="lower">Score bas est meilleur</option>
            </select>
        </div>
        <button type="submit" className="bg-brand-gold text-brand-dark font-bold py-2 px-4 rounded hover:bg-brand-gold-dark transition-colors">
            Ajouter Test
        </button>
      </form>

      {/* List of Categories and Tests */}
      <div className="space-y-6">
        {testCategories.map(category => (
          <div key={category.id} className="bg-brand-dark-light p-6 rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl text-brand-gold">{category.name}</h3>
              <button
                onClick={() => window.confirm(`Supprimer la catégorie "${category.name}" et tous ses tests ?`) && onDeleteCategory(category.id)}
                className="text-xs bg-red-600 text-white py-1 px-2 rounded hover:bg-red-700"
              >
                Supprimer Catégorie
              </button>
            </div>
            <ul className="space-y-2">
              {category.tests.map(test => (
                <li key={test.id} className="flex justify-between items-center p-2 bg-brand-dark rounded">
                  <span>{test.name} <span className="text-xs text-brand-gray">({test.scoreType === 'higher' ? '▲' : '▼'})</span></span>
                  <button
                    onClick={() => onDeleteTest(category.id, test.id)}
                    className="text-xs text-red-400 hover:text-red-200"
                  >
                    Supprimer
                  </button>
                </li>
              ))}
              {category.tests.length === 0 && <li className="text-brand-gray">Aucun test dans cette catégorie.</li>}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TestManagement;
