
import React, { useState, useEffect, useRef } from 'react';
import { GameComponentProps } from '../../types';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';

const DIRS = [{Icon: ArrowUp, name:'Up'}, {Icon: ArrowDown, name:'Down'}, {Icon: ArrowLeft, name:'Left'}, {Icon: ArrowRight, name:'Right'}];
const GAME_TIME = 30;

const SwipeMaster: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [dir, setDir] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [gameState, setGameState] = useState<'start'|'playing'|'end'>('start');
  const startPos = useRef<{x: number, y: number} | null>(null);

  const nextDir = () => setDir(Math.floor(Math.random() * 4));

  useEffect(() => {
    let timer: number|undefined;
    if(gameState === 'playing' && timeLeft > 0) {
        timer = window.setInterval(() => setTimeLeft(t => t-1), 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
        setGameState('end');
        setHighScore(score);
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft, score, setHighScore]);

  const startGame = () => {
    setScore(0);
    setTimeLeft(GAME_TIME);
    setGameState('playing');
    nextDir();
  }
  
  const handleInteractionEnd = (endX: number, endY: number) => {
    if (!startPos.current || gameState !== 'playing') return;
    const dx = endX - startPos.current.x;
    const dy = endY - startPos.current.y;
    let swipeDir = -1;
    if (Math.abs(dx) > 20 || Math.abs(dy) > 20) {
        if (Math.abs(dx) > Math.abs(dy)) {
            if(dx > 20) swipeDir = 3; // Right
            else if(dx < -20) swipeDir = 2; // Left
        } else {
            if(dy > 20) swipeDir = 1; // Down
            else if(dy < -20) swipeDir = 0; // Up
        }

        if (swipeDir === dir) {
            setScore(s => s + 1);
        } else {
            setScore(s => Math.max(0, s-1));
        }
        nextDir();
    }
     startPos.current = null;
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    startPos.current = { x: e.clientX, y: e.clientY };
  };
  const handleMouseUp = (e: React.MouseEvent) => {
    handleInteractionEnd(e.clientX, e.clientY);
  };
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    startPos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }
  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    handleInteractionEnd(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
  }


  const { Icon } = DIRS[dir];

  return (
    <div onMouseDown={handleMouseDown} onMouseUp={handleMouseUp}
         onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}
      className="w-full flex flex-col items-center justify-center cursor-pointer relative touch-none aspect-video">
      
      {gameState === 'playing' ? (
        <>
            <div className="absolute top-4 w-full flex justify-around text-xl sm:text-2xl text-retro-text dark:text-dark-text">
                <span>Score: {score}</span>
                <span>Time: {timeLeft}</span>
            </div>
            <Icon className="w-24 h-24 sm:w-32 sm:h-32 text-retro-text dark:text-dark-text" />
        </>
      ) : (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-4xl sm:text-5xl">{gameState === 'start' ? 'Swipe Master' : 'Game Over'}</h2>
          {gameState === 'end' && <p className="text-2xl sm:text-3xl mt-2">Final Score: {score}</p>}
          <button onClick={startGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl">
            {gameState === 'start' ? 'Start Game' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
};

export default SwipeMaster;
