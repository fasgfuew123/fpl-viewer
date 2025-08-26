import React, { useContext, useMemo, useState } from 'react';
import { FPLDataContext } from '../App';
import { Player } from '../types';

type SortKey = keyof Player;

const TopPerformers: React.FC = () => {
  const { players, getTeamById, getPositionById } = useContext(FPLDataContext);
  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: 'ascending' | 'descending' }>({ key: 'form', direction: 'descending' });

  // Columns that are strings but should be sorted as numbers
  const numericStringKeys: SortKey[] = ['form', 'points_per_game', 'selected_by_percent', 'ict_index'];

  const sortedPlayers = useMemo(() => {
    let sortablePlayers = [...players];
    if (sortConfig) {
      sortablePlayers.sort((a, b) => {
        let valA: number | string;
        let valB: number | string;

        // Special handling for team and position, sorting by name instead of ID
        if (sortConfig.key === 'team') {
          valA = getTeamById(a.team)?.short_name || '';
          valB = getTeamById(b.team)?.short_name || '';
        } else if (sortConfig.key === 'element_type') {
          valA = getPositionById(a.element_type)?.singular_name_short || '';
          valB = getPositionById(b.element_type)?.singular_name_short || '';
        } else if (numericStringKeys.includes(sortConfig.key)) {
          valA = parseFloat(a[sortConfig.key] as string);
          valB = parseFloat(b[sortConfig.key] as string);
        } else {
          valA = a[sortConfig.key];
          valB = b[sortConfig.key];
        }

        if (valA < valB) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (valA > valB) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortablePlayers;
  }, [players, sortConfig, getTeamById, getPositionById]);

  const requestSort = (key: SortKey) => {
    let direction: 'ascending' | 'descending' = 'descending';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'descending') {
      direction = 'ascending';
    }
    setSortConfig({ key, direction });
  };
  
  const getSortIndicator = (key: SortKey) => {
    if (!sortConfig || sortConfig.key !== key) {
      return null;
    }
    return sortConfig.direction === 'descending' ? ' ▼' : ' ▲';
  };
  
  const SortableHeader: React.FC<{ sortKey: SortKey; label: string; className?: string }> = ({ sortKey, label, className }) => (
    <th 
      scope="col" 
      className={`px-4 py-3 text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 transition-colors ${className || ''}`}
      onClick={() => requestSort(sortKey)}
      title={`Sort by ${label}`}
    >
      {label}{getSortIndicator(sortKey)}
    </th>
  );

  return (
    <div>
      <h1 className="text-4xl font-bold mb-2 text-emerald-400">Player Performance Data</h1>
      <p className="text-lg text-gray-400 mb-8">A sortable table of all players with their key performance metrics.</p>
      
      <div className="overflow-x-auto bg-gray-800 rounded-lg shadow-md">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-700">
            <tr>
              <SortableHeader sortKey="web_name" label="Player" className="text-left" />
              <SortableHeader sortKey="team" label="Team" className="text-left" />
              <SortableHeader sortKey="element_type" label="Pos" className="text-left" />
              <SortableHeader sortKey="now_cost" label="Cost (£m)" className="text-right" />
              <SortableHeader sortKey="form" label="Form" className="text-right" />
              <SortableHeader sortKey="selected_by_percent" label="Selected %" className="text-right" />
              <SortableHeader sortKey="points_per_game" label="PPG" className="text-right" />
              <SortableHeader sortKey="total_points" label="Total Pts" className="text-right" />
              <SortableHeader sortKey="minutes" label="Mins" className="text-right" />
              <SortableHeader sortKey="goals_scored" label="Goals" className="text-right" />
              <SortableHeader sortKey="assists" label="Assists" className="text-right" />
              <SortableHeader sortKey="clean_sheets" label="CS" className="text-right" />
              <SortableHeader sortKey="bonus" label="Bonus" className="text-right" />
              <SortableHeader sortKey="ict_index" label="ICT Index" className="text-right" />
              <SortableHeader sortKey="yellow_cards" label="YC" className="text-right" />
              <SortableHeader sortKey="red_cards" label="RC" className="text-right" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {sortedPlayers.map((player) => {
              const team = getTeamById(player.team);
              const position = getPositionById(player.element_type);
              return (
                <tr key={player.id} className="hover:bg-gray-700/50 transition-colors">
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">{player.web_name}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-300">{team?.short_name || 'N/A'}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-300">{position?.singular_name_short || 'N/A'}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-300">{(player.now_cost / 10).toFixed(1)}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm font-bold text-emerald-400">{player.form}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-300">{player.selected_by_percent}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-300">{player.points_per_game}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-300">{player.total_points}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-300">{player.minutes}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-300">{player.goals_scored}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-300">{player.assists}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-300">{player.clean_sheets}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-300">{player.bonus}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-300">{player.ict_index}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-300">{player.yellow_cards}</td>
                  <td className="px-4 py-4 whitespace-nowrap text-right text-sm text-gray-300">{player.red_cards}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TopPerformers;
