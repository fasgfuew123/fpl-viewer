
import React, { useContext } from 'react';
import { Player } from '../types';
import { FPLDataContext } from '../App';

interface PlayerCardProps {
  player: Player;
}

const getStatusClasses = (status: Player['status']) => {
    switch(status) {
        case 'i': return 'bg-red-500 text-red-900 font-bold'; // injured
        case 'd': return 'bg-yellow-500 text-yellow-900 font-bold'; // doubt
        case 's': return 'bg-orange-500 text-orange-900 font-bold'; // suspended
        case 'u': return 'bg-gray-500 text-gray-900 font-bold'; // unavailable
        default: return 'bg-green-500 text-green-900 font-bold'; // available
    }
}

export const PlayerCard: React.FC<PlayerCardProps> = ({ player }) => {
  const { getTeamById, getPositionById } = useContext(FPLDataContext);
  
  const team = getTeamById(player.team);
  const position = getPositionById(player.element_type);

  return (
    <div className="bg-gray-800 rounded-lg shadow-md overflow-hidden transform hover:scale-105 transition-transform duration-300">
      <div className="p-4">
        <div className="flex justify-between items-start">
            <div>
                <p className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getStatusClasses(player.status)} inline-block`}>
                    {position?.singular_name_short || 'N/A'}
                </p>
                <h3 className="text-lg font-bold mt-1">{player.web_name}</h3>
                <p className="text-sm text-gray-400">{team?.name || 'Unknown Team'}</p>
            </div>
            <div className="text-right">
                <p className="text-2xl font-bold text-emerald-400">£{(player.now_cost / 10).toFixed(1)}m</p>
            </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 text-center">
            <div className="bg-gray-700 p-2 rounded-md">
                <p className="text-xs text-gray-400 uppercase">Form</p>
                <p className="text-lg font-semibold">{player.form}</p>
            </div>
            <div className="bg-gray-700 p-2 rounded-md">
                <p className="text-xs text-gray-400 uppercase">Selected By</p>
                <p className="text-lg font-semibold">{player.selected_by_percent}%</p>
            </div>
            <div className="bg-gray-700 p-2 rounded-md">
                <p className="text-xs text-gray-400 uppercase">Points/Game</p>
                <p className="text-lg font-semibold">{player.points_per_game}</p>
            </div>
            <div className="bg-gray-700 p-2 rounded-md">
                <p className="text-xs text-gray-400 uppercase">Total Points</p>
                <p className="text-lg font-semibold">{player.total_points}</p>
            </div>
        </div>
      </div>
    </div>
  );
};
