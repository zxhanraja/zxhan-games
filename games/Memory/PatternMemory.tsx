import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameComponentProps } from '../../types';

const GRID_SIZE = 4;

const PatternMemory: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [grid, setGrid] = useState<boolean[]>(Array(GRID_SIZE * GRID_SIZE).fill(false));
  const [pattern, setPattern] = useState<number[]>([]);
  const [playerInput, setPlayerInput] = useState<number[]>([]);
  const [level, setLevel] = useState(1);
  const [gameState, setGameState] = useState<'start' | 'showing' | 'playing' | 'end'>('start');
  const containerRef = useRef<HTMLDivElement>(null);
  const [tileSize, setTileSize] = useState(64);

  const generatePattern = useCallback(() => {
    const newPattern: number[] = [];
    while (newPattern.length < level + 2) {
      const randomIndex = Math.floor(Math.random() * GRID_SIZE * GRID_SIZE);
      if (!newPattern.includes(randomIndex)) {
        newPattern.push(randomIndex);
      }
    }
    setPattern(newPattern);
    setPlayerInput([]);
    setGameState('showing');
  }, [level]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
        const handleResize = () => {
            setTileSize(Math.floor(container.clientWidth / GRID_SIZE) - 8);
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

  useEffect(() => {
    if (gameState === 'showing') {
      const newGrid = Array(GRID_SIZE * GRID_SIZE).fill(false);
      pattern.forEach(index => newGrid[index] = true);
      setGrid(newGrid);
      
      setTimeout(() => {
        setGrid(Array(GRID_SIZE * GRID_SIZE).fill(false));
        setGameState('playing');
      }, 1500);
    }
  }, [gameState, pattern]);
  
  const checkPlayerInput = useCallback(() => {
    if (playerInput.length === pattern.length) {
      const isCorrect = pattern.every(p => playerInput.includes(p)) && playerInput.every(p => pattern.includes(p));
      if (isCorrect) {
        setLevel(l => l + 1);
        generatePattern();
      } else {
        setGameState('end');
        setHighScore(level - 1);
      }
    }
  }, [playerInput, pattern, level, generatePattern, setHighScore]);
  
  useEffect(() => {
      checkPlayerInput()
  }, [playerInput, checkPlayerInput]);


  const handleTileClick = (index: number) => {
    if (gameState !== 'playing' || playerInput.includes(index)) return;
    
    const newPlayerInput = [...playerInput, index];
    setPlayerInput(newPlayerInput);

    const newGrid = [...grid];
    newGrid[index] = true;
    setGrid(newGrid);
  };
  
  const startGame = () => {
    setLevel(1);
    setGameState('start');
    setTimeout(() => {
      generatePattern();
    }, 500);
  }

  return (
    <div className="flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 p-4 relative">
      <h2 className="text-3xl mb-4">Level: {level}</h2>
      <div ref={containerRef} className="w-full max-w-sm">
        <div className="grid grid-cols-4 gap-2">
          {grid.map((isLit, index) => (
            <div
              key={index}
              onClick={() => handleTileClick(index)}
              style={{ width: tileSize, height: tileSize }}
              className={`border-2 border-retro-border dark:border-dark-border transition-colors
                ${isLit ? 'bg-yellow-400 dark:bg-yellow-500' : 'bg-retro-ui/30 dark:bg-dark-ui/50'}
                ${gameState === 'playing' ? 'cursor-pointer hover:bg-retro-ui/50 dark:hover:bg-dark-ui/70' : ''}
              `}
            />
          ))}
        </div>
      </div>
      {gameState !== 'playing' && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-5xl text-retro-text dark:text-dark-text">{gameState === 'start' ? 'Pattern Memory' : 'Game Over'}</h2>
          {gameState === 'end' && <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">You reached level: {level}</p>}
          <button onClick={startGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
            {gameState === 'start' ? 'Start Game' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
};

export default PatternMemory;