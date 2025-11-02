
import React, { useMemo } from 'react';
import GameCard from '../components/GameCard';
import { useAppContext } from '../context/AppContext';
import { ALL_GAMES } from '../constants/games';

const FavoritesPage: React.FC = () => {
  const { favorites, searchQuery } = useAppContext();
  
  const favoriteGames = useMemo(() => {
    let games = ALL_GAMES.filter(game => favorites.includes(game.id));
    
    if (searchQuery.trim() !== '') {
      const lowercasedQuery = searchQuery.toLowerCase();
      games = games.filter(game =>
        game.title.toLowerCase().includes(lowercasedQuery) ||
        game.description.toLowerCase().includes(lowercasedQuery)
      );
    }

    return games;
  }, [favorites, searchQuery]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-4xl sm:text-5xl uppercase">Your Favorites</h1>
      </header>
      
      {favoriteGames.length > 0 ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        >
          {favoriteGames.map(game => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border-2 border-retro-border dark:border-dark-border">
          {searchQuery ? (
            <>
              <p className="text-xl">No favorite games match your search.</p>
              <p className="opacity-80 mt-2">Try a different search term.</p>
            </>
          ) : (
            <>
              <p className="text-xl">You haven't favorited any games yet.</p>
              <p className="opacity-80 mt-2">Click the heart icon on a game card to add it here!</p>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;