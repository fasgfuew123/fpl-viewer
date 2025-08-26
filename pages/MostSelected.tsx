
import React, { useContext, useMemo } from 'react';
import { FPLDataContext } from '../App';
import { PlayerCard } from '../components/PlayerCard';

const MostSelected: React.FC = () => {
  const { players } = useContext(FPLDataContext);

  const sortedPlayers = useMemo(() => {
    return [...players]
      .sort((a, b) => parseFloat(b.selected_by_percent) - parseFloat(a.selected_by_percent))
      .slice(0, 50);
  }, [players]);

  return (
    <div>
      <h1 className="text-4xl font-bold mb-2 text-emerald-400">Most Selected Players</h1>
      <p className="text-lg text-gray-400 mb-8">The most popular players, selected by the highest percentage of managers.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {sortedPlayers.map(player => (
          <PlayerCard key={player.id} player={player} />
        ))}
      </div>
    </div>
  );
};

export default MostSelected;
