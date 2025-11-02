import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Heart, Trophy, RefreshCw, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Game } from '../types';
import useLocalStorage from '../hooks/useLocalStorage';
import { useAppContext } from '../context/AppContext';

interface GamePageProps {
  game: Game;
}

const GamePage: React.FC<GamePageProps> = ({ game }) => {
  const [highScore, setHighScore] = useLocalStorage<number>(`${game.id}_highscore`, 0);
  const { favorites, toggleFavorite, addPlayRecord } = useAppContext();
  const isFavorite = favorites.includes(game.id);
  const [gameKey, setGameKey] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  
  useEffect(() => {
    addPlayRecord(game.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.id]);

  const handleRestart = () => {
    setGameKey(prevKey => prevKey + 1);
  };

  const handleSetHighScore = (score: number) => {
    // For games where the goal is to get a low score (time, moves)
    const lowerIsBetterGames = [
        'reaction-time', 'minesweeper', 'sudoku', 'sliding-puzzle', 
        'tower-of-hanoi', 'lights-out', 'platform-jumper', 'ping-pong-shooter'
    ];
      
    // For games that just count wins
    const incrementingScoreGames = [
      'connect-4', 'spot-the-difference', 'chess-vs-ai', 'nonogram', 'bouncing-ball', 'coin-collector',
      'checkers', 'maze-runner', 'math-puzzle-grid', 'shadow-match', 'crossword-builder'
    ];

    if (incrementingScoreGames.includes(game.id)) {
      setHighScore(highScore + 1);
    } else if (lowerIsBetterGames.includes(game.id)) {
        if (highScore === 0 || score < highScore) {
            setHighScore(score);
        }
    } else { // For games where a higher score is better
        if (score > highScore) {
            setHighScore(score);
        }
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col w-full h-full">
      <header className="flex flex-wrap items-center justify-between mb-4 sm:mb-6 gap-4 flex-shrink-0">
        <div className="flex items-center gap-4">
          <Link to="/" className="p-3 bg-retro-ui text-retro-ui-text border-2 border-retro-border hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text dark:border-dark-border">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div>
            <h1 className="text-3xl sm:text-4xl">{game.title}</h1>
            <p className="opacity-80 -mt-1">{game.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 p-2 border-2 border-retro-border dark:border-dark-border">
          <div className="flex items-center gap-2 text-retro-text dark:text-dark-text px-2">
            <Trophy className="w-5 h-5" />
            <span className="text-base sm:text-lg"><span className="hidden sm:inline">High Score: </span>{highScore}</span>
          </div>
          <button onClick={() => toggleFavorite(game.id)} className="p-1 sm:p-2">
            <Heart className={`w-6 h-6 transition-colors ${isFavorite ? 'text-retro-accent fill-current dark:text-dark-accent' : 'text-retro-text dark:text-dark-text'}`} />
          </button>
          <button onClick={handleRestart} title="Restart Game" className="p-1 sm:p-2">
            <RefreshCw className={`w-6 h-6 text-retro-text dark:text-dark-text`} />
          </button>
        </div>
      </header>

      <main className="bg-black/5 border-2 border-retro-border dark:border-dark-border relative flex-grow flex min-h-0">
        <game.component key={gameKey} setHighScore={handleSetHighScore} highScore={highScore} />
      </main>
      
      <section className="mt-4 sm:mt-8 flex-shrink-0">
         <div className="sm:hidden">
            <button 
                onClick={() => setShowHelp(prev => !prev)}
                className="w-full flex justify-between items-center p-3 bg-retro-ui text-retro-ui-text border-2 border-retro-border dark:bg-dark-ui dark:text-dark-ui-text"
            >
                <span className="flex items-center gap-2 text-xl"><HelpCircle className="w-6 h-6"/> How to Play</span>
                {showHelp ? <ChevronUp /> : <ChevronDown />}
            </button>
        </div>
        <div className={`${showHelp ? 'block mt-2' : 'hidden'} sm:block sm:mt-0 p-4 border-2 border-retro-border dark:border-dark-border`}>
            <h2 className="hidden sm:block text-2xl mb-2">How to Play</h2>
            <p className="opacity-80">{game.description}</p>
        </div>
      </section>
    </div>
  );
};

export default GamePage;
