
import React, { useContext, useMemo } from 'react';
import { FPLDataContext } from '../App';

const Fixtures: React.FC = () => {
    const { fixtures, events, getTeamById } = useContext(FPLDataContext);

    const currentGameweek = useMemo(() => events.find(e => e.is_current), [events]);

    const currentFixtures = useMemo(() => {
        if (!currentGameweek) return [];
        return fixtures.filter(f => f.event === currentGameweek.id);
    }, [fixtures, currentGameweek]);

    const groupedFixtures = useMemo(() => {
        return currentFixtures.reduce((acc, fixture) => {
            const date = new Date(fixture.kickoff_time).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            if (!acc[date]) {
                acc[date] = [];
            }
            acc[date].push(fixture);
            // Sort fixtures within a date by kickoff time
            acc[date].sort((a, b) => new Date(a.kickoff_time).getTime() - new Date(b.kickoff_time).getTime());
            return acc;
        }, {} as Record<string, typeof currentFixtures>);
    }, [currentFixtures]);

    const getDifficultyClass = (difficulty: number) => {
        switch(difficulty) {
            case 1:
            case 2:
                return 'bg-green-500 text-green-900 font-bold';
            case 3:
                return 'bg-yellow-400 text-yellow-900 font-bold';
            case 4:
            case 5:
                return 'bg-red-500 text-red-900 font-bold';
            default:
                return 'bg-gray-500 text-gray-900 font-bold';
        }
    };

    if (!currentGameweek) {
        return <div>Could not determine the current gameweek.</div>;
    }

    return (
        <div>
            <h1 className="text-4xl font-bold mb-2 text-emerald-400">{currentGameweek.name} Fixtures</h1>
            <p className="text-lg text-gray-400 mb-8">Upcoming matches for the current gameweek.</p>
            
            <div className="space-y-8">
                {Object.entries(groupedFixtures).map(([date, fixturesOnDate]) => (
                    <div key={date}>
                        <h2 className="text-2xl font-semibold text-gray-300 mb-4 pb-2 border-b-2 border-gray-700">{date}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {fixturesOnDate.map(fixture => {
                                const homeTeam = getTeamById(fixture.team_h);
                                const awayTeam = getTeamById(fixture.team_a);
                                const kickoffTime = new Date(fixture.kickoff_time).toLocaleTimeString('en-US', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    hour12: true,
                                });

                                return (
                                    <div key={fixture.id} className="bg-gray-800 rounded-lg shadow-md p-4 flex flex-col justify-between">
                                        <p className="text-sm text-center text-gray-400 mb-2">{kickoffTime}</p>
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1 text-left">
                                                <p className="text-lg font-bold">{homeTeam?.name || 'TBC'}</p>
                                            </div>
                                            <div className={`px-3 py-1 text-sm rounded-full ${getDifficultyClass(fixture.team_h_difficulty)}`}>
                                                {fixture.team_h_difficulty}
                                            </div>
                                        </div>
                                        <div className="text-center text-gray-500 my-1">vs</div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1 text-left">
                                                 <p className="text-lg font-bold">{awayTeam?.name || 'TBC'}</p>
                                            </div>
                                            <div className={`px-3 py-1 text-sm rounded-full ${getDifficultyClass(fixture.team_a_difficulty)}`}>
                                                 {fixture.team_a_difficulty}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Fixtures;
