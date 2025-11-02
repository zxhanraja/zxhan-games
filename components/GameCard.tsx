import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Game } from '../types';
import { useAppContext } from '../context/AppContext';

interface GameCardProps {
  game: Game;
}

const GameCard: React.FC<GameCardProps> = ({ game }) => {
  const { favorites, toggleFavorite, addPlayRecord } = useAppContext();
  const isFavorite = favorites.includes(game.id);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(game.id);
  };

  return (
    <Link 
        to={`/games/${game.id}`} 
        onClick={() => addPlayRecord(game.id)} 
        className="block group p-3 sm:p-4 border-2 border-retro-border hover:bg-retro-ui hover:text-retro-ui-text transition-all duration-200
                   dark:border-dark-border dark:hover:bg-dark-ui dark:hover:text-dark-ui-text hover:scale-105 hover:shadow-glow-light dark:hover:shadow-glow-dark"
    >
      <div className="h-full flex flex-col">
        <div className="flex justify-between items-center mb-2 sm:mb-4">
          <h3 className="text-xl sm:text-2xl">{game.title}</h3>
          <button onClick={handleFavoriteClick} className="z-10 p-1 -mr-1 flex-shrink-0">
            <Heart className={`w-5 h-5 sm:w-6 sm:h-6 transition-colors ${isFavorite ? 'text-retro-accent fill-current dark:text-dark-accent' : 'text-retro-text group-hover:text-retro-ui-text dark:text-dark-text dark:group-hover:text-dark-ui-text'}`} />
          </button>
        </div>
        <p className="text-sm sm:text-base flex-grow mb-4 opacity-80">{game.description}</p>
        <div className="mt-auto text-retro-accent dark:text-dark-accent font-bold text-sm sm:text-base">Play Now &rarr;</div>
      </div>
    </Link>
  );
};

export default GameCard;