
import React, { useState, useContext } from 'react';
import { FPLDataContext } from '../App';
import { suggestTeam } from '../services/geminiService';
import { SuggestedSquad } from '../types';
import { SquadDisplay } from '../components/SquadDisplay';
import { LoadingSpinner } from '../components/LoadingSpinner';

const TeamSuggester: React.FC = () => {
  const { players } = useContext(FPLDataContext);
  const [budget, setBudget] = useState<number>(1000); // in tenths of a million, so 1000 = 100.0m
  const [suggestedSquad, setSuggestedSquad] = useState<SuggestedSquad | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSuggestTeam = async () => {
    setIsLoading(true);
    setError(null);
    setSuggestedSquad(null);

    const availablePlayers = players.filter(p => p.status === 'a');

    try {
      const squad = await suggestTeam(availablePlayers, budget);
      setSuggestedSquad(squad);
    } catch (err) {
      if (err instanceof Error) {
        setError(`Failed to generate team: ${err.message}. Please check your Gemini API key.`);
      } else {
        setError('An unknown error occurred while generating the team.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-4xl font-bold mb-2 text-emerald-400">AI Team Suggester</h1>
      <p className="text-lg text-gray-400 mb-8">Let Gemini AI pick the best possible squad for your budget based on current form.</p>
      
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-2xl mx-auto">
        <div className="mb-6">
          <label htmlFor="budget" className="block text-sm font-medium text-gray-300 mb-2">
            Team Budget (£{ (budget / 10).toFixed(1) }m)
          </label>
          <input
            id="budget"
            type="range"
            min="800"
            max="1200"
            step="5"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            disabled={isLoading}
          />
        </div>

        <button
          onClick={handleSuggestTeam}
          disabled={isLoading}
          className="w-full bg-emerald-600 text-white font-bold py-3 px-4 rounded-md hover:bg-emerald-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors duration-300"
        >
          {isLoading ? 'Generating Dream Team...' : 'Generate Team'}
        </button>
      </div>

      {isLoading && (
        <div className="mt-8 flex justify-center">
            <LoadingSpinner message="AI is picking your squad... This may take a moment."/>
        </div>
      )}
      
      {error && (
        <div className="mt-8 bg-red-900 border border-red-600 text-red-100 px-4 py-3 rounded-md max-w-2xl mx-auto" role="alert">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {suggestedSquad && <SquadDisplay squad={suggestedSquad} />}
    </div>
  );
};

export default TeamSuggester;
