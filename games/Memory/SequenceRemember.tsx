
import React, { useState, useEffect, useCallback } from 'react';
import { GameComponentProps } from '../../types';

const SequenceRemember: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [sequence, setSequence] = useState<string>('');
  const [userInput, setUserInput] = useState('');
  const [level, setLevel] = useState(1);
  const [gameState, setGameState] = useState<'start' | 'showing' | 'playing' | 'end'>('start');

  const generateSequence = useCallback(() => {
    let newSeq = '';
    for (let i = 0; i < level + 2; i++) {
      newSeq += Math.floor(Math.random() * 10);
    }
    setSequence(newSeq);
    setUserInput('');
    setGameState('showing');
  }, [level]);

  useEffect(() => {
    if (gameState === 'showing') {
      setTimeout(() => setGameState('playing'), 2000);
    }
  }, [gameState]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userInput === sequence) {
      setLevel(l => l + 1);
      generateSequence();
    } else {
      setGameState('end');
      setHighScore(level - 1);
    }
  };

  const startGame = () => {
    setLevel(1);
    setGameState('start');
    setTimeout(generateSequence, 500);
  };

  return (
    <div className="w-full flex flex-col items-center justify-center p-4 relative aspect-video">
      {gameState === 'playing' || gameState === 'showing' ? (
        <>
          <h2 className="text-3xl mb-4 text-retro-text dark:text-dark-text">Level: {level}</h2>
          <div className="h-16 flex items-center">
            {gameState === 'showing' ? (
              <p className="text-5xl tracking-widest text-retro-accent dark:text-dark-accent animate-pulse">{sequence}</p>
            ) : (
              <p className="text-2xl text-retro-text/80 dark:text-dark-text/80">Repeat the sequence...</p>
            )}
          </div>
          {gameState === 'playing' && (
            <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
              <input 
                value={userInput} 
                onChange={e => setUserInput(e.target.value)}
                className="w-48 sm:w-64 bg-retro-bg dark:bg-dark-bg border-2 border-retro-border dark:border-dark-border text-retro-text dark:text-dark-text text-3xl p-2 text-center focus:outline-none focus:ring-2 ring-retro-accent dark:ring-dark-accent" 
                autoFocus
              />
              <button type="submit" className="py-2 px-6 bg-retro-ui text-retro-ui-text text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text border-2 border-retro-border dark:border-dark-border">
                Check
              </button>
            </form>
          )}
        </>
      ) : (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            <h2 className="text-5xl text-retro-text dark:text-dark-text">{gameState === 'start' ? 'Sequence' : 'Game Over'}</h2>
            {gameState === 'end' && <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">You reached level: {level-1}</p>}
            <button onClick={startGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                {gameState === 'start' ? 'Start Game' : 'Play Again'}
            </button>
        </div>
      )}
    </div>
  );
};

export default SequenceRemember;
