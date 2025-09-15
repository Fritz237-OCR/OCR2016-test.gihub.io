import React, { useState } from 'react';
import { View } from '../App';

interface HeaderProps {
  onNavigate: (view: View) => void;
  currentView: View;
}

const NavItem: React.FC<{
  label: string;
  view: View;
  currentView: View;
  onClick: (view: View) => void;
}> = ({ label, view, currentView, onClick }) => {
  const isActive = currentView === view;
  return (
    <button
      onClick={() => onClick(view)}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 w-full text-left ${
        isActive
          ? 'bg-brand-gold text-brand-dark'
          : 'text-brand-light hover:bg-brand-dark-light hover:text-brand-gold'
      }`}
    >
      {label}
    </button>
  );
};


const Header: React.FC<HeaderProps> = ({ onNavigate, currentView }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNav = (view: View) => {
      onNavigate(view);
      setIsMenuOpen(false);
  }

  return (
    <header className="bg-brand-dark-light shadow-lg sticky top-0 z-50">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <span className="font-bold text-xl text-brand-gold">⚽ Performance Analyzer</span>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <NavItem label="Tableau de Bord" view="dashboard" currentView={currentView} onClick={handleNav} />
              <NavItem label="Saisie des Données" view="data-entry" currentView={currentView} onClick={handleNav} />
              <NavItem label="Joueurs" view="players" currentView={currentView} onClick={handleNav} />
              <NavItem label="Comparaison" view="comparison" currentView={currentView} onClick={handleNav} />
              <NavItem label="Gestion des Tests" view="test-management" currentView={currentView} onClick={handleNav} />
            </div>
          </div>
          <div className="md:hidden">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 rounded-md text-brand-gray hover:text-white hover:bg-brand-dark-light focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white">
              <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                {isMenuOpen ? (
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
        {isMenuOpen && (
             <div className="md:hidden pb-3 pt-2 space-y-1">
                <NavItem label="Tableau de Bord" view="dashboard" currentView={currentView} onClick={handleNav} />
                <NavItem label="Saisie des Données" view="data-entry" currentView={currentView} onClick={handleNav} />
                <NavItem label="Joueurs" view="players" currentView={currentView} onClick={handleNav} />
                <NavItem label="Comparaison" view="comparison" currentView={currentView} onClick={handleNav} />
                <NavItem label="Gestion des Tests" view="test-management" currentView={currentView} onClick={handleNav} />
            </div>
        )}
      </nav>
    </header>
  );
};

export default Header;