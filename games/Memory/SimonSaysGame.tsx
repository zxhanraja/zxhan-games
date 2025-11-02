import React, { useState, useEffect, useCallback } from 'react';
import { GameComponentProps } from '../../types';

type Color = 'green' | 'red' | 'yellow' | 'blue';
const COLORS: Color[] = ['green', 'red', 'yellow', 'blue'];

const SimonSaysGame: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [sequence, setSequence] = useState<Color[]>([]);
  const [playerSequence, setPlayerSequence] = useState<Color[]>([]);
  const [activeColor, setActiveColor] = useState<Color | null>(null);
  const [gameState, setGameState] = useState<'start' | 'watching' | 'playing' | 'gameover'>('start');
  const [score, setScore] = useState(0);

  const nextLevel = useCallback(() => {
    const newColor = COLORS[Math.floor(Math.random() * COLORS.length)];
    setSequence(prev => [...prev, newColor]);
    setPlayerSequence([]);
    setGameState('watching');
  }, []);

  const startGame = () => {
    setSequence([]);
    setPlayerSequence([]);
    setScore(0);
    setGameState('watching');
  };
  
  useEffect(() => {
    if (gameState === 'watching') {
        if(sequence.length === 0) {
            // First level
            const firstColor = COLORS[Math.floor(Math.random() * COLORS.length)];
            setSequence([firstColor]);
        } else {
            // Show sequence
            let i = 0;
            const interval = setInterval(() => {
                setActiveColor(sequence[i]);
                setTimeout(() => setActiveColor(null), 300);
                i++;
                if (i >= sequence.length) {
                    clearInterval(interval);
                    setGameState('playing');
                }
            }, 600);
            return () => clearInterval(interval);
        }
    }
  }, [gameState, sequence]);
  
  const handleColorClick = (color: Color) => {
    if (gameState !== 'playing') return;

    const newPlayerSequence = [...playerSequence, color];
    setPlayerSequence(newPlayerSequence);
    
    if (newPlayerSequence[newPlayerSequence.length - 1] !== sequence[newPlayerSequence.length - 1]) {
      setGameState('gameover');
      setHighScore(score);
      return;
    }
    
    if (newPlayerSequence.length === sequence.length) {
      setScore(prev => prev + 1);
      setTimeout(() => {
        nextLevel();
      }, 1000);
    }
  };
  
  const colorClasses: Record<Color, string> = {
    green: 'bg-green-500', red: 'bg-red-500', yellow: 'bg-yellow-400', blue: 'bg-blue-500',
  };
  
  const activeColorClasses: Record<Color, string> = {
    green: 'bg-green-300', red: 'bg-red-300', yellow: 'bg-yellow-200', blue: 'bg-blue-300',
  };

  return (
    <div className="w-full flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 p-4 relative">
        <div className="mb-4 text-center">
            <h2 className="text-3xl text-retro-text dark:text-dark-text uppercase">Simon Says</h2>
            <p className="text-2xl text-retro-text/80 dark:text-dark-text/80">Score: {score}</p>
        </div>
        <div className="w-full max-w-md aspect-square grid grid-cols-2 gap-4">
            {COLORS.map(color => (
                <div
                    key={color}
                    onClick={() => handleColorClick(color)}
                    className={`w-full h-full border-4 border-retro-border dark:border-dark-border transition-all duration-200
                    ${activeColor === color ? activeColorClasses[color] : colorClasses[color]}
                    ${gameState === 'playing' ? 'cursor-pointer' : ''}
                    ${activeColor === color ? 'scale-105' : ''}
                    `}
                />
            ))}
        </div>
        
        {(gameState === 'start' || gameState === 'gameover') && (
            <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center">
                <h2 className="text-5xl text-retro-text dark:text-dark-text">{gameState === 'gameover' ? 'Game Over' : 'Simon Says'}</h2>
                {gameState === 'gameover' && <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">Final Score: {score}</p>}
                <button onClick={startGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                    {gameState === 'gameover' ? 'Play Again' : 'Start Game'}
                </button>
            </div>
        )}
    </div>
  );
};

export default SimonSaysGame;