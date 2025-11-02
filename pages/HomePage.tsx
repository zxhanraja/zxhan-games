

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import GameCard from '../components/GameCard';
import { ALL_GAMES } from '../constants/games';
import { Game, GameCategory } from '../types';
import { useAppContext } from '../context/AppContext';


const HomePage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<GameCategory | 'All'>('All');
  const { mostPlayed, searchQuery } = useAppContext();
  const navigate = useNavigate();

  const categories = ['All', ...Object.values(GameCategory)];

  const filteredGames = useMemo(() => {
    let games = ALL_GAMES;

    if (selectedCategory !== 'All') {
      games = games.filter(game => game.category === selectedCategory);
    }

    if (searchQuery.trim() !== '') {
      const lowercasedQuery = searchQuery.toLowerCase();
      games = games.filter(game =>
        game.title.toLowerCase().includes(lowercasedQuery) ||
        game.description.toLowerCase().includes(lowercasedQuery)
      );
    }

    return games;
  }, [selectedCategory, searchQuery]);

  const mostPlayedGames = useMemo(() => {
    return mostPlayed.slice(0, 4).map(id => ALL_GAMES.find(g => g.id === id)).filter((g): g is Game => !!g);
  }, [mostPlayed]);

  const handleRandomGame = () => {
    const randomGame = ALL_GAMES[Math.floor(Math.random() * ALL_GAMES.length)];
    navigate(`/games/${randomGame.id}`);
  };

  return (
    <div className="space-y-12">
      <header>
        <h1 className="text-5xl sm:text-6xl lg:text-8xl leading-none flex-shrink-0 uppercase" style={{lineHeight: '0.9'}}>
          PlayZone 2.0
        </h1>
      </header>
      
      {mostPlayedGames.length > 0 && (
        <section>
          <h2 className="text-3xl mb-4">Most Played</h2>
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {mostPlayedGames.map(game => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap gap-2 pb-2">
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category as GameCategory | 'All')}
                    className={`px-3 py-1 text-base border-2 border-retro-border transition-colors whitespace-nowrap
                      dark:border-dark-border
                      ${selectedCategory === category
                        ? 'bg-retro-ui text-retro-ui-text dark:bg-dark-ui dark:text-dark-ui-text'
                        : 'bg-transparent text-retro-text hover:bg-retro-ui hover:text-retro-ui-text dark:text-dark-text dark:hover:bg-dark-ui dark:hover:text-dark-ui-text'
                      }`}
                  >
                    {category}
                  </button>
                ))}
            </div>
            <button 
              onClick={handleRandomGame}
              className="px-3 py-1 text-base bg-retro-ui text-retro-ui-text border-2 border-retro-border hover:opacity-90
                         dark:bg-dark-ui dark:text-dark-ui-text dark:border-dark-border"
            >
              🎲 Random Game
            </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredGames.length > 0 ? (
            filteredGames.map(game => (
              <GameCard key={game.id} game={game} />
            ))
          ) : (
            <div className="col-span-full text-center py-20 border-2 border-retro-border dark:border-dark-border">
              <p className="text-xl">No games found.</p>
              <p className="opacity-80 mt-2">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;