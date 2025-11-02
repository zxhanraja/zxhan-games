import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

type Enemy = { x: number; y: number; dx: number; dy: number; };

const BASE_SIZE = 500;

const BaseDefender: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'start'|'playing'|'end'>('start');
  const [scale, setScale] = useState(1);
  
  const turretAngleRef = useRef(0);
  const bulletsRef = useRef<{ x: number; y: number; dx: number; dy: number; }[]>([]);
  const enemiesRef = useRef<Enemy[]>([]);
  const scoreRef = useRef(0);
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const resetGame = useCallback(() => {
    bulletsRef.current = [];
    enemiesRef.current = [];
    scoreRef.current = 0;
    setScore(0);
    setGameState('playing');
  }, []);

  const updateAngle = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current; if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const angle = Math.atan2(clientY - rect.top - canvas.height/2, clientX - rect.left - canvas.width/2);
    turretAngleRef.current = angle;
  }, []);

  const shoot = useCallback(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current; if (!canvas) return;
    const dx = Math.cos(turretAngleRef.current) * 5 * scale; 
    const dy = Math.sin(turretAngleRef.current) * 5 * scale;
    bulletsRef.current.push({ x: canvas.width / 2, y: canvas.height / 2, dx, dy });
  }, [gameState, scale]);

  const gameLoop = useCallback(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const centerX = canvas.width / 2, centerY = canvas.height / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'blue'; ctx.beginPath(); ctx.arc(centerX, centerY, 20 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(centerX, centerY); ctx.rotate(turretAngleRef.current);
    ctx.fillStyle = 'darkblue'; ctx.fillRect(0, -5 * scale, 30 * scale, 10 * scale); ctx.restore();

    if (Math.random() < 0.02) {
      const angle = Math.random() * Math.PI * 2;
      const x = centerX + Math.cos(angle) * (canvas.width / 2 + 50);
      const y = centerY + Math.sin(angle) * (canvas.height / 2 + 50);
      const dx = (centerX - x) / (100 / scale) ; const dy = (centerY - y) / (100 / scale);
      enemiesRef.current.push({ x, y, dx, dy });
    }
    
    bulletsRef.current = bulletsRef.current.map(b => ({ ...b, x: b.x + b.dx, y: b.y + b.dy })).filter(b => b.x > 0 && b.x < canvas.width && b.y > 0 && b.y < canvas.height);
    enemiesRef.current = enemiesRef.current.map(e => ({ ...e, x: e.x + e.dx, y: e.y + e.dy }));

    for (let i = enemiesRef.current.length - 1; i >= 0; i--) {
      const e = enemiesRef.current[i];
      if (Math.hypot(e.x - centerX, e.y - centerY) < 20 * scale) {
        setGameState('end'); setHighScore(scoreRef.current);
        return;
      }
      for (let j = bulletsRef.current.length - 1; j >= 0; j--) {
        const b = bulletsRef.current[j];
        if (Math.hypot(e.x - b.x, e.y - b.y) < 15 * scale) {
          enemiesRef.current.splice(i, 1); 
          bulletsRef.current.splice(j, 1);
          scoreRef.current += 10;
          setScore(scoreRef.current);
          break;
        }
      }
    }

    ctx.fillStyle = 'yellow'; bulletsRef.current.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, 3 * scale, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = 'red'; enemiesRef.current.forEach(e => { ctx.beginPath(); ctx.arc(e.x, e.y, 10 * scale, 0, Math.PI * 2); ctx.fill(); });

    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameState, setHighScore, scale]);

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
    
    const handleMouseMove = (e: MouseEvent) => updateAngle(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => { e.preventDefault(); updateAngle(e.touches[0].clientX, e.touches[0].clientY); shoot(); };
    const handleClick = () => shoot();
    const handleTouchStart = (e: TouchEvent) => { e.preventDefault(); updateAngle(e.touches[0].clientX, e.touches[0].clientY); shoot(); };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('touchstart', handleTouchStart);
    canvas.addEventListener('touchmove', handleTouchMove);

    return () => { 
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', handleMouseMove); 
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
    }
  }, [updateAngle, shoot]);

  useEffect(() => {
      if(gameState === 'playing') {
          animationFrameId.current = requestAnimationFrame(gameLoop);
      }
      return () => {
          if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      }
  }, [gameState, gameLoop])

  return (
    <div className="w-full flex flex-col items-center justify-center relative bg-black/50 aspect-square">
      <canvas ref={canvasRef} className="bg-black/10 max-w-full max-h-full" />
       <div className="absolute top-2 left-2 text-xl sm:text-2xl text-retro-text dark:text-dark-text">Score: {score}</div>
      {gameState !== 'playing' && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-4xl sm:text-5xl">{gameState === 'start' ? 'Base Defender' : 'Game Over'}</h2>
          {gameState === 'end' && <p className="text-2xl sm:text-3xl mt-2">Score: {score}</p>}
          <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl">
            {gameState === 'start' ? 'Start Game' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
};

export default BaseDefender;