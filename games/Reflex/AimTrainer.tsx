

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

const GAME_DURATION = 30; // seconds

const AimTrainer: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [targets, setTargets] = useState<{ id: number; x: number; y: number }[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'end'>('start');
  const gameAreaRef = useRef<HTMLDivElement>(null);
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const timerId = useRef<number | null>(null);
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const targetIntervalId = useRef<number | null>(null);

  const stopTimers = useCallback(() => {
    if (timerId.current) clearInterval(timerId.current);
    if (targetIntervalId.current) clearInterval(targetIntervalId.current);
  }, []);

  const addTarget = useCallback(() => {
    if (!gameAreaRef.current) return;
    const { width, height } = gameAreaRef.current.getBoundingClientRect();
    const newTarget = {
      id: Date.now(),
      x: Math.random() * (width - 40),
      y: Math.random() * (height - 40),
    };
    setTargets(t => [...t.slice(-5), newTarget]); // Keep max 6 targets
  }, []);

  useEffect(() => {
    if (gameState === 'playing') {
      timerId.current = window.setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
      targetIntervalId.current = window.setInterval(() => {
        addTarget();
      }, 750);
    } else {
      stopTimers();
    }
    return stopTimers;
  }, [gameState, addTarget, stopTimers]);

  useEffect(() => {
    if (timeLeft === 0 && gameState === 'playing') {
      setGameState('end');
      setHighScore(score);
    }
  }, [timeLeft, gameState, score, setHighScore]);

  const startGame = useCallback(() => {
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setTargets([]);
    setGameState('playing');
    addTarget();
  }, [addTarget]);

  const handleTargetClick = (id: number) => {
    setScore(s => s + 1);
    setTargets(t => t.filter(target => target.id !== id));
  };

  return (
    <div className="w-full flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 p-4 relative aspect-[4/3]">
      <div className="flex justify-between w-full max-w-lg mb-4 text-2xl">
        <span>Time: {timeLeft}</span>
        <span>Score: {score}</span>
      </div>
      <div ref={gameAreaRef} className="w-full h-full border-2 border-retro-border dark:border-dark-border relative cursor-crosshair">
        {gameState === 'playing' &&
          targets.map(target => (
            <div
              key={target.id}
              onClick={() => handleTargetClick(target.id)}
              className="absolute w-10 h-10 bg-retro-accent dark:bg-dark-accent rounded-full border-2 border-white"
              style={{ top: target.y, left: target.x }}
            />
          ))}
      </div>

      {gameState !== 'playing' && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-5xl text-retro-text dark:text-dark-text">{gameState === 'start' ? 'Aim Trainer' : 'Game Over'}</h2>
          {gameState === 'end' && <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">Final Score: {score}</p>}
          <button onClick={startGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
            {gameState === 'start' ? 'Start Game' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
};

export default AimTrainer;