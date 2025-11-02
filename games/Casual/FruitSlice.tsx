



import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

type Fruit = { id: number; x: number; y: number; dx: number; dy: number; rotation: number; type: 'apple' | 'orange' | 'bomb' };
const GAME_DURATION = 60; // 60 seconds

const FruitSlice: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fruitsRef = useRef<Fruit[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [gameState, setGameState] = useState<'start'|'playing'|'end'>('start');
  const isSlicing = useRef(false);
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const resetGame = useCallback(() => {
    fruitsRef.current = []; 
    setScore(0); 
    setTimeLeft(GAME_DURATION);
    setGameState('playing');
  }, []);

  useEffect(() => {
    let timer:number|undefined;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = window.setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft <= 0 && gameState === 'playing') {
      setGameState('end');
      setHighScore(score);
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft, score, setHighScore]);

  const gameLoop = useCallback(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (Math.random() < 0.05) {
        const type = Math.random() > 0.3 ? (Math.random() > 0.5 ? 'apple' : 'orange') : 'bomb';
        fruitsRef.current.push({
            id: Date.now(), x: Math.random() * canvas.width, y: canvas.height + 20,
            dx: Math.random() * 4 - 2, dy: -12 - Math.random() * 5,
            rotation: 0, type
        });
    }

    let newFruits = fruitsRef.current.map(f => {
        f.dy += 0.2; f.x += f.dx; f.y += f.dy; f.rotation += f.dx / 10;
        return f;
    }).filter(f => f.y < canvas.height + 50);

    newFruits.forEach(f => {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rotation);
        const radius = canvas.width / 25;
        ctx.fillStyle = f.type === 'apple' ? 'red' : f.type === 'orange' ? 'orange' : 'black';
        ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    });
    fruitsRef.current = newFruits;

    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameState]);
  
  const handleSlice = useCallback((x: number, y: number) => {
    const canvas = canvasRef.current; if (!canvas) return;
    if (gameState !== 'playing') return;
    let hitBomb = false;
    const radius = canvas.width / 25;

    fruitsRef.current = fruitsRef.current.filter(f => {
        if (Math.hypot(f.x - x, f.y - y) < radius + 5) { // +5 for easier slicing
            if (f.type === 'bomb') {
                hitBomb = true;
                return true;
            } else {
                setScore(s => s + 1);
                return false;
            }
        }
        return true;
    });

    if (hitBomb) {
        setGameState('end');
        setHighScore(score);
    }
  }, [gameState, score, setHighScore]);

  // Effect for game loop
  useEffect(() => {
    if (gameState === 'playing') {
      animationFrameId.current = requestAnimationFrame(gameLoop);
    } else {
      if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [gameState, gameLoop]);
  
  // Effect for resizing and event listeners
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    
    const resize = () => {
      canvas.width = canvas.parentElement!.clientWidth;
      canvas.height = canvas.parentElement!.clientHeight;
    }
    resize();
    window.addEventListener('resize', resize);
    
    const handleStart = () => { isSlicing.current = true; };
    const handleEnd = () => { isSlicing.current = false; };
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isSlicing.current) return;
      const rect = canvas.getBoundingClientRect();
      const pos = 'touches' in e ? e.touches[0] : e;
      const x = pos.clientX - rect.left;
      const y = pos.clientY - rect.top;
      handleSlice(x, y);
    };

    const handleTouchStart = (e: TouchEvent) => { e.preventDefault(); handleStart(); };
    const handleTouchEnd = (e: TouchEvent) => { e.preventDefault(); handleEnd(); };
    const handleTouchMove = (e: TouchEvent) => { e.preventDefault(); handleMove(e); };

    canvas.addEventListener('mousedown', handleStart);
    canvas.addEventListener('mouseup', handleEnd);
    canvas.addEventListener('mousemove', handleMove);
    canvas.addEventListener('touchstart', handleTouchStart);
    canvas.addEventListener('touchend', handleTouchEnd);
    canvas.addEventListener('touchmove', handleTouchMove);
    
    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousedown', handleStart);
      canvas.removeEventListener('mouseup', handleEnd);
      canvas.removeEventListener('mousemove', handleMove);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchend', handleTouchEnd);
      canvas.removeEventListener('touchmove', handleTouchMove);
    };
  }, [handleSlice]);

  return (
    <div className="w-full flex flex-col items-center justify-center relative bg-sky-200 dark:bg-sky-800 aspect-video">
      <canvas ref={canvasRef} className="w-full h-full" />
      {gameState !== 'start' && (
        <div className="absolute top-2 w-full flex justify-around text-xl sm:text-2xl text-retro-text dark:text-dark-text">
            <span>Score: {score}</span>
            <span>Time: {timeLeft}</span>
        </div>
      )}
      {gameState !== 'playing' && (
          <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-4xl sm:text-5xl">{gameState === 'start' ? 'Fruit Slice' : 'Game Over'}</h2>
          {gameState === 'end' && <p className="text-2xl sm:text-3xl mt-2">Score: {score}</p>}
          <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl">
            {gameState === 'start' ? 'Start Game' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
};

export default FruitSlice;