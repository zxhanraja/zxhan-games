
import React, { useState, useEffect, useCallback } from 'react';
import { GameComponentProps } from '../../types';

const COLORS = ['Red', 'Green', 'Blue', 'Yellow', 'Purple'];
const COLOR_MAP: {[key: string]: string} = { 'Red': '#ef4444', 'Green': '#22c55e', 'Blue': '#3b82f6', 'Yellow': '#eab308', 'Purple': '#8b5cf6'};

const ColorMatch: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [word, setWord] = useState('');
  const [color, setColor] = useState('');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'end'>('start');

  const nextRound = useCallback(() => {
    const newWord = COLORS[Math.floor(Math.random() * COLORS.length)];
    let newColor;
    do { newColor = COLORS[Math.floor(Math.random() * COLORS.length)]; } while (newColor === newWord);
    setWord(newWord); setColor(newColor);
  }, []);

  useEffect(() => {
    let timer: number|undefined;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = window.setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
      setGameState('end');
      setHighScore(score);
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft, score, setHighScore]);

  const handleChoice = (choice: string) => {
    if (choice === word) setScore(s => s + 1);
    else setScore(s => Math.max(0, s-1));
    nextRound();
  };
  
  const startGame = () => {
    setScore(0); setTimeLeft(20); setGameState('playing'); nextRound();
  }

  return (
    <div className="w-full flex flex-col items-center justify-center p-4 relative aspect-video">
      {gameState === 'playing' ? (
        <>
          <div className="flex justify-between w-full max-w-sm text-2xl mb-8">
            <span>Score: {score}</span>
            <span>Time: {timeLeft}</span>
          </div>
          <p className="text-6xl font-bold mb-8" style={{ color: COLOR_MAP[color] }}>{word}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {COLORS.map(c => <button key={c} onClick={() => handleChoice(c)}
              className="py-2 px-4 text-xl text-white hover:opacity-90 transition-opacity" style={{backgroundColor: COLOR_MAP[c]}}>{c}</button>)}
          </div>
        </>
      ) : (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            <h2 className="text-5xl text-retro-text dark:text-dark-text">{gameState === 'start' ? 'Color Match' : 'Game Over'}</h2>
            {gameState === 'end' && <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">Final Score: {score}</p>}
            <button onClick={startGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                {gameState === 'start' ? 'Start Game' : 'Play Again'}
            </button>
        </div>
      )}
    </div>
  );
};

export default ColorMatch;
