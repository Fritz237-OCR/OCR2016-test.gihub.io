import React, { useState, useMemo } from 'react';
import { Player } from '../types';

interface PlayerListProps {
  players: Player[];
  onAddPlayer: (name: string, photoUrl?: string) => void;
  onUpdatePlayer: (player: Player) => void;
  onDeletePlayer: (playerId: string) => void;
  onSelectPlayer: (player: Player) => void;
}

const PlayerList: React.FC<PlayerListProps> = ({ players, onAddPlayer, onUpdatePlayer, onDeletePlayer, onSelectPlayer }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerPhotoUrl, setNewPlayerPhotoUrl] = useState('');
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);

  const filteredPlayers = useMemo(() => {
    return players.filter(player =>
      player.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [players, searchTerm]);

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPlayerName.trim()) {
      onAddPlayer(newPlayerName.trim(), newPlayerPhotoUrl.trim());
      setNewPlayerName('');
      setNewPlayerPhotoUrl('');
      setIsAdding(false);
    }
  };
  
  const handleUpdatePlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if(editingPlayer && editingPlayer.name.trim()) {
        onUpdatePlayer(editingPlayer);
        setEditingPlayer(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-brand-gold">Gestion des Joueurs</h1>

      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <input
          type="text"
          placeholder="Rechercher un joueur..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full md:w-1/3 bg-brand-dark-light border border-brand-gray rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-brand-gold"
        />
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="w-full md:w-auto bg-brand-gold text-brand-dark font-bold py-2 px-4 rounded hover:bg-brand-gold-dark transition-colors"
        >
          {isAdding ? 'Annuler' : 'Ajouter un joueur'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAddPlayer} className="bg-brand-dark-light p-6 rounded-lg space-y-4">
          <h2 className="text-xl text-brand-gold">Nouveau Joueur</h2>
          <input
            type="text"
            placeholder="Nom du joueur"
            value={newPlayerName}
            onChange={(e) => setNewPlayerName(e.target.value)}
            className="w-full bg-brand-dark border border-brand-gray rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-brand-gold"
            required
          />
          <input
            type="text"
            placeholder="URL de la photo (optionnel)"
            value={newPlayerPhotoUrl}
            onChange={(e) => setNewPlayerPhotoUrl(e.target.value)}
            className="w-full bg-brand-dark border border-brand-gray rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-brand-gold"
          />
          <button type="submit" className="bg-brand-gold text-brand-dark font-bold py-2 px-4 rounded hover:bg-brand-gold-dark transition-colors">
            Enregistrer
          </button>
        </form>
      )}
      
      {editingPlayer && (
        <form onSubmit={handleUpdatePlayer} className="bg-brand-dark-light p-6 rounded-lg space-y-4">
          <h2 className="text-xl text-brand-gold">Modifier le Joueur</h2>
          <input
            type="text"
            placeholder="Nom du joueur"
            value={editingPlayer.name}
            onChange={(e) => setEditingPlayer({...editingPlayer, name: e.target.value})}
            className="w-full bg-brand-dark border border-brand-gray rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-brand-gold"
            required
          />
          <input
            type="text"
            placeholder="URL de la photo (optionnel)"
            value={editingPlayer.photoUrl}
            onChange={(e) => setEditingPlayer({...editingPlayer, photoUrl: e.target.value})}
            className="w-full bg-brand-dark border border-brand-gray rounded-lg py-2 px-4 focus:outline-none focus:ring-2 focus:ring-brand-gold"
          />
           <div className="flex gap-4">
            <button type="submit" className="bg-brand-gold text-brand-dark font-bold py-2 px-4 rounded hover:bg-brand-gold-dark transition-colors">
                Enregistrer
            </button>
            <button type="button" onClick={() => setEditingPlayer(null)} className="bg-gray-600 text-white font-bold py-2 px-4 rounded hover:bg-gray-700 transition-colors">
                Annuler
            </button>
           </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredPlayers.map(player => (
          <div key={player.id} className="bg-brand-dark-light rounded-lg shadow-lg overflow-hidden group">
            <img
              src={player.photoUrl || 'https://i.pravatar.cc/150?u=default'}
              alt={player.name}
              className="w-full h-48 object-cover cursor-pointer"
              onClick={() => onSelectPlayer(player)}
            />
            <div className="p-4">
              <h3 className="text-lg font-bold text-brand-light cursor-pointer" onClick={() => onSelectPlayer(player)}>{player.name}</h3>
              <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => setEditingPlayer(player)} className="text-xs bg-blue-600 text-white py-1 px-2 rounded hover:bg-blue-700">Modifier</button>
                <button onClick={() => window.confirm(`Supprimer ${player.name} ?`) && onDeletePlayer(player.id)} className="text-xs bg-red-600 text-white py-1 px-2 rounded hover:bg-red-700">Supprimer</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PlayerList;
