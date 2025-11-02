import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { useAppContext } from '../../context/AppContext';

const LANES = 3;
const isTouchDevice = 'ontouchstart' in window;
const BASE_WIDTH = 300;
const BASE_HEIGHT = 500;

const CarAvoider: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerLaneRef = useRef(1);
  const carsRef = useRef<{ lane: number; y: number }[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(true);
  const { theme } = useAppContext();
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);
  const [scale, setScale] = useState(1);

  const resetGame = useCallback(() => {
    playerLaneRef.current = 1;
    carsRef.current = [];
    setScore(0);
    setGameOver(false);
  }, []);

  const movePlayer = (direction: 'left' | 'right') => {
      if(gameOver) return;
      if(direction === 'left') playerLaneRef.current = Math.max(0, playerLaneRef.current - 1);
      else playerLaneRef.current = Math.min(LANES - 1, playerLaneRef.current + 1);
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;
      if (e.key === 'ArrowLeft') movePlayer('left');
      if (e.key === 'ArrowRight') movePlayer('right');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  const gameLoop = useCallback(() => {
    if (gameOver) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const laneWidth = canvas.width / LANES;
    const carWidth = 30 * scale;
    const carHeight = 50 * scale;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = theme === 'light' ? '#888' : '#444';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 1; i < LANES; i++) {
        ctx.strokeStyle = '#fff'; ctx.setLineDash([20 * scale, 20 * scale]);
        ctx.beginPath(); ctx.moveTo(i * laneWidth, 0); ctx.lineTo(i * laneWidth, canvas.height); ctx.stroke();
    }
    ctx.setLineDash([]);

    let newCars = carsRef.current.map(c => ({ ...c, y: c.y + (6 + score / 100) * scale })).filter(c => c.y < canvas.height);
    if (Math.random() < 0.05 && (!newCars.length || newCars[newCars.length - 1].y > 150 * scale)) {
      newCars.push({ lane: Math.floor(Math.random() * LANES), y: -carHeight });
    }
    carsRef.current = newCars;
    
    ctx.fillStyle = theme === 'light' ? '#f26d7d' : '#ff8a80';
    newCars.forEach(car => ctx.fillRect(car.lane * laneWidth + laneWidth/2 - carWidth/2, car.y, carWidth, carHeight));

    const playerX = playerLaneRef.current * laneWidth + laneWidth / 2 - carWidth/2;
    ctx.fillStyle = theme === 'light' ? '#4a5a67' : '#b0b0b0';
    ctx.fillRect(playerX, canvas.height - 70 * scale, carWidth, carHeight);

    for (const car of newCars) {
      if (car.lane === playerLaneRef.current && car.y > canvas.height - (carHeight + 70 * scale) && car.y < canvas.height - 70 * scale + carHeight) {
        setGameOver(true);
        setHighScore(Math.floor(score));
        return;
      }
    }
    
    setScore(s => s + 1);
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameOver, score, theme, setHighScore, scale]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
        const resize = () => {
            const { clientWidth, clientHeight } = canvas.parentElement!;
            const aspectRatio = BASE_WIDTH / BASE_HEIGHT;
            let newWidth = clientWidth;
            let newHeight = clientWidth / aspectRatio;
            if(newHeight > clientHeight) {
                newHeight = clientHeight;
                newWidth = newHeight * aspectRatio;
            }
            canvas.width = newWidth;
            canvas.height = newHeight;
            setScale(newWidth / BASE_WIDTH);
        };
        resize();
        window.addEventListener('resize', resize);
        
        if (!gameOver) {
          animationFrameId.current = requestAnimationFrame(gameLoop);
        } else {
            if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        }
        return () => {
            window.removeEventListener('resize', resize);
            if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        }
    }
  }, [gameOver, gameLoop]);
  
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50">
        <div className="relative flex-grow w-full flex items-center justify-center overflow-hidden">
            <canvas ref={canvasRef} className="max-w-full max-h-full"/>
            {gameOver && (
                <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                <h2 className="text-5xl text-retro-text dark:text-dark-text">{score > 0 ? 'Game Over' : 'Car Avoider'}</h2>
                {score > 0 && <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">Score: {Math.floor(score)}</p>}
                <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                    Start Game
                </button>
                </div>
            )}
        </div>
        {isTouchDevice && !gameOver && (
             <div className="flex-shrink-0 w-full flex justify-between px-4 max-w-md mx-auto py-1">
                <button onTouchStart={(e) => { e.preventDefault(); movePlayer('left'); }} className="w-16 h-16 bg-retro-ui/70 text-retro-ui-text text-4xl rounded-full active:scale-95 transition-transform">◀</button>
                <button onTouchStart={(e) => { e.preventDefault(); movePlayer('right'); }} className="w-16 h-16 bg-retro-ui/70 text-retro-ui-text text-4xl rounded-full active:scale-95 transition-transform">▶</button>
             </div>
        )}
    </div>
  );
};

export default CarAvoider;