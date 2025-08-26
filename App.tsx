
import React, { useState, useEffect, createContext, useMemo } from 'react';
import { HashRouter, Routes, Route, NavLink } from 'react-router-dom';
import TopPerformers from './pages/TopPerformers';
import MostSelected from './pages/MostSelected';
import TeamSuggester from './pages/TeamSuggester';
import Fixtures from './pages/Fixtures';
import { FPLData, Player, Team, Position, Fixture, Event } from './types';
import { FPL_API_URL, FPL_FIXTURES_API_URL } from './constants';
import { LoadingSpinner } from './components/LoadingSpinner';

interface FPLDataContextType {
  players: Player[];
  teams: Team[];
  positions: Position[];
  fixtures: Fixture[];
  events: Event[];
  loading: boolean;
  error: string | null;
  getPlayerById: (id: number) => Player | undefined;
  getTeamById: (id: number) => Team | undefined;
  getPositionById: (id: number) => Position | undefined;
}

export const FPLDataContext = createContext<FPLDataContextType>({
  players: [],
  teams: [],
  positions: [],
  fixtures: [],
  events: [],
  loading: true,
  error: null,
  getPlayerById: () => undefined,
  getTeamById: () => undefined,
  getPositionById: () => undefined,
});

const App: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bootstrapResponse, fixturesResponse] = await Promise.all([
          fetch(FPL_API_URL),
          fetch(FPL_FIXTURES_API_URL)
        ]);
        
        if (!bootstrapResponse.ok) {
          throw new Error(`Failed to fetch FPL bootstrap data: ${bootstrapResponse.statusText}`);
        }
        if (!fixturesResponse.ok) {
            throw new Error(`Failed to fetch FPL fixtures data: ${fixturesResponse.statusText}`);
        }

        const bootstrapData: FPLData = await bootstrapResponse.json();
        const fixturesData: Fixture[] = await fixturesResponse.json();
        
        setPlayers(bootstrapData.elements);
        setTeams(bootstrapData.teams);
        setPositions(bootstrapData.element_types);
        setEvents(bootstrapData.events);
        setFixtures(fixturesData);

      } catch (err) {
        if (err instanceof Error) {
            setError(`Could not load Fantasy Premier League data. The API might be temporarily unavailable or there's a network issue. Please try again later. Error: ${err.message}`);
        } else {
            setError('An unknown error occurred while fetching data.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getPlayerById = useMemo(() => (id: number) => players.find(p => p.id === id), [players]);
  const getTeamById = useMemo(() => (id: number) => teams.find(t => t.id === id), [teams]);
  const getPositionById = useMemo(() => (id: number) => positions.find(p => p.id === id), [positions]);


  const contextValue = {
    players,
    teams,
    positions,
    fixtures,
    events,
    loading,
    error,
    getPlayerById,
    getTeamById,
    getPositionById,
  };
  
  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `px-4 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-emerald-500 text-white'
        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
    }`;

  return (
    <FPLDataContext.Provider value={contextValue}>
      <HashRouter>
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
          <header className="bg-gray-800 shadow-lg">
            <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between h-16">
                <div className="flex items-center">
                  <span className="font-bold text-xl text-emerald-400">FPL Dream Team</span>
                </div>
                <div className="flex items-baseline space-x-4">
                  <NavLink to="/" end className={navLinkClasses}>Fixtures</NavLink>
                  <NavLink to="/top-performers" className={navLinkClasses}>Top Performers</NavLink>
                  <NavLink to="/most-selected" className={navLinkClasses}>Most Selected</NavLink>
                  <NavLink to="/team-suggester" className={navLinkClasses}>AI Team Suggester</NavLink>
                </div>
              </div>
            </nav>
          </header>
          
          <main className="container mx-auto p-4 sm:p-6 lg:p-8">
            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <LoadingSpinner />
                </div>
            ) : error ? (
                <div className="bg-red-900 border border-red-600 text-red-100 px-4 py-3 rounded relative" role="alert">
                    <strong className="font-bold">Error: </strong>
                    <span className="block sm:inline">{error}</span>
                </div>
            ) : (
              <Routes>
                <Route path="/" element={<Fixtures />} />
                <Route path="/top-performers" element={<TopPerformers />} />
                <Route path="/most-selected" element={<MostSelected />} />
                <Route path="/team-suggester" element={<TeamSuggester />} />
              </Routes>
            )}
          </main>
        </div>
      </HashRouter>
    </FPLDataContext.Provider>
  );
};

export default App;
