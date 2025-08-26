
import React, { useContext } from 'react';
import { SuggestedSquad, SuggestedPlayer } from '../types';
import { FPLDataContext } from '../App';

interface SquadDisplayProps {
  squad: SuggestedSquad;
}

const PlayerChip: React.FC<{ player: SuggestedPlayer }> = ({ player }) => {
    const { getTeamById, getPositionById } = useContext(FPLDataContext);
    const team = getTeamById(player.team_id);
    const position = getPositionById(player.position_id);
    
    return (
        <div className="bg-gray-700 p-3 rounded-lg flex items-center justify-between shadow-sm">
            <div>
                <p className="font-bold text-white">{player.web_name}</p>
                <p className="text-xs text-gray-400">{team?.short_name || 'N/A'} - {position?.singular_name_short || 'N/A'}</p>
            </div>
            <div className="text-right">
                 <p className="font-semibold text-emerald-400">£{(player.cost / 10).toFixed(1)}m</p>
                 <p className="text-xs text-gray-300">Form: {player.form}</p>
            </div>
        </div>
    )
}

export const SquadDisplay: React.FC<SquadDisplayProps> = ({ squad }) => {
  const { getPositionById } = useContext(FPLDataContext);

  const renderPlayersByPosition = (players: SuggestedPlayer[], title: string) => {
    const positions = [...new Set(players.map(p => p.position_id))].sort();
    
    return (
        <div>
            <h3 className="text-xl font-bold text-emerald-400 border-b-2 border-gray-700 pb-2 mb-4">{title}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {positions.map(posId => (
                 <div key={posId}>
                    <h4 className="text-md font-semibold text-gray-300 mb-2">{getPositionById(posId)?.plural_name_short}</h4>
                    <div className="space-y-2">
                    {players.filter(p => p.position_id === posId).map(player => (
                        <PlayerChip key={player.id} player={player} />
                    ))}
                    </div>
                </div>
            ))}
            </div>
        </div>
    )
  }

  return (
    <div className="mt-8 p-6 bg-gray-800 rounded-xl shadow-2xl">
        <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
            <h2 className="text-3xl font-bold text-white">Your AI-Generated Dream Team</h2>
            <div className="flex space-x-6 text-center">
                <div>
                    <p className="text-sm text-gray-400">Total Cost</p>
                    <p className="text-2xl font-bold text-emerald-400">£{(squad.total_cost / 10).toFixed(1)}m</p>
                </div>
                <div>
                    <p className="text-sm text-gray-400">Total Form</p>
                    <p className="text-2xl font-bold text-emerald-400">{squad.total_form.toFixed(1)}</p>
                </div>
            </div>
        </div>

        <div className="space-y-8">
            {renderPlayersByPosition(squad.starting_11, 'Starting XI')}
            {renderPlayersByPosition(squad.substitutes, 'Substitutes')}
        </div>
    </div>
  );
};
