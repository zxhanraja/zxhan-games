



import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

type Enemy = { x: number; y: number; };
const BASE_SIZE = 500;

const SurvivalDodger: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef({ x: 250, y: 250 });
  const enemiesRef = useRef<Enemy[]>([]);
  const [time, setTime] = useState(0);
  const [gameState, setGameState] = useState<'start'|'playing'|'end'>('start');
  const [scale, setScale] = useState(1);
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) playerRef.current = { x: canvas.width / 2, y: canvas.height / 2 };
    enemiesRef.current = [];
    setTime(0);
    setGameState('playing');
  }, []);

  const gameLoop = useCallback(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (Math.random() < 0.03) {
      const edge = Math.floor(Math.random() * 4);
      let x, y;
      if (edge === 0) { x = 0; y = Math.random() * canvas.height; }
      else if (edge === 1) { x = canvas.width; y = Math.random() * canvas.height; }
      else if (edge === 2) { x = Math.random() * canvas.width; y = 0; }
      else { x = Math.random() * canvas.width; y = canvas.height; }
      enemiesRef.current.push({ x, y });
    }

    let newEnemies = enemiesRef.current.map(e => {
      const angle = Math.atan2(playerRef.current.y - e.y, playerRef.current.x - e.x);
      return { ...e, x: e.x + Math.cos(angle) * 2 * scale, y: e.y + Math.sin(angle) * 2 * scale };
    });
    enemiesRef.current = newEnemies;

    const playerSize = 20 * scale;
    ctx.fillStyle = '#4a5a67';
    ctx.fillRect(playerRef.current.x - playerSize / 2, playerRef.current.y - playerSize / 2, playerSize, playerSize);
    ctx.fillStyle = '#f26d7d';
    newEnemies.forEach(e => ctx.fillRect(e.x - playerSize / 2, e.y - playerSize / 2, playerSize, playerSize));

    for (const e of newEnemies) {
      if (Math.hypot(e.x - playerRef.current.x, e.y - playerRef.current.y) < playerSize) {
        setGameState('end');
        setHighScore(Math.floor(time / 60));
        return;
      }
    }
    setTime(t => t + 1);
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameState, time, setHighScore, scale]);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const resize = () => {
        const size = Math.min(canvas.parentElement!.clientWidth, canvas.parentElement!.clientHeight, 800);
        canvas.width = size;
        canvas.height = size;
        setScale(size / BASE_SIZE);
    }
    resize();
    window.addEventListener('resize', resize);

    const updatePlayerPosition = (clientX: number, clientY: number) => {
        const rect = canvas.getBoundingClientRect();
        playerRef.current = { x: clientX - rect.left, y: clientY - rect.top };
    }
    const handleMouseMove = (e: MouseEvent) => { updatePlayerPosition(e.clientX, e.clientY); };
    const handleTouchMove = (e: TouchEvent) => { e.preventDefault(); updatePlayerPosition(e.touches[0].clientX, e.touches[0].clientY); };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('touchmove', handleTouchMove);
    
    if (gameState === 'playing') animationFrameId.current = requestAnimationFrame(gameLoop);
    else if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    
    return () => {
        window.removeEventListener('resize', resize);
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('touchmove', handleTouchMove);
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
  }, [gameState, gameLoop]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative bg-retro-bg/50 dark:bg-dark-bg/50">
      <canvas ref={canvasRef} className="bg-black/5 max-w-full max-h-full" />
      <div className="absolute top-2 left-2 text-xl sm:text-2xl text-retro-text dark:text-dark-text">Time: {Math.floor(time / 60)}s</div>
      {gameState !== 'playing' && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-4xl sm:text-5xl">{gameState === 'start' ? 'Survival Dodger' : 'Game Over'}</h2>
          {gameState === 'end' && <p className="text-2xl sm:text-3xl mt-2">Time: {Math.floor(time / 60)}s</p>}
          <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
            {gameState === 'start' ? 'Start Game' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
};

export default SurvivalDodger;