
import React, { useState, useEffect } from 'react';
import { GameComponentProps } from '../../types';

const ClickTheDot: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [dot, setDot] = useState({ x: 50, y: 50 });
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'end'>('start');

  useEffect(() => {
    let timer: number | undefined;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = window.setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
      setGameState('end');
      setHighScore(score);
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft, score, setHighScore]);

  const startGame = () => {
    setScore(0);
    setTimeLeft(15);
    setGameState('playing');
    moveDot();
  };

  const moveDot = () => {
    setDot({ x: Math.random() * 90, y: Math.random() * 90 });
  };

  const handleDotClick = () => {
    if (gameState !== 'playing') return;
    setScore(s => s + 1);
    moveDot();
  };

  return (
    <div className="w-full relative p-4 bg-retro-bg/50 dark:bg-dark-bg/50 aspect-video">
      <div className="flex justify-between text-2xl text-retro-text dark:text-dark-text">
        <span>Time: {timeLeft}</span>
        <span>Score: {score}</span>
      </div>
      <div className="w-full h-5/6 relative border-2 border-retro-border dark:border-dark-border mt-4">
        {gameState === 'playing' && (
          <div
            onClick={handleDotClick}
            className="absolute w-8 h-8 bg-retro-accent dark:bg-dark-accent rounded-full cursor-pointer"
            style={{ top: `${dot.y}%`, left: `${dot.x}%` }}
          />
        )}
      </div>
      {gameState !== 'playing' && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-5xl text-retro-text dark:text-dark-text">{gameState === 'start' ? 'Click the Dot' : 'Game Over'}</h2>
          {gameState === 'end' && <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">Score: {score}</p>}
          <button onClick={startGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
            {gameState === 'start' ? 'Start Game' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
};

export default ClickTheDot;
