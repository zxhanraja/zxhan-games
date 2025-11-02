import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

const PaperPlaneGlider: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const planeRef = useRef({ y: 150, vy: 0 });
  const [distance, setDistance] = useState(0);
  const [gameState, setGameState] = useState<'start'|'playing'|'end'>('start');
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) planeRef.current = { y: canvas.height / 2, vy: 0 };
    setDistance(0);
    setGameState('playing');
  }, []);

  const boost = useCallback((e: MouseEvent | TouchEvent) => {
    e.preventDefault();
    if (gameState === 'playing') {
      planeRef.current.vy -= 3;
    } else {
      resetGame();
    }
  }, [gameState, resetGame]);

  const gameLoop = useCallback(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let p = planeRef.current;
    p.vy += 0.1; // gravity
    p.vy *= 0.99; // air resistance
    p.y += p.vy;

    if (p.y > canvas.height - 20 || p.y < 0) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setGameState('end');
      setHighScore(Math.floor(distance));
      return;
    }
    
    setDistance(d => d + 1);

    ctx.fillStyle = 'white';
    const planeX = canvas.width / 4;
    ctx.beginPath();
    ctx.moveTo(planeX, p.y);
    ctx.lineTo(planeX - 20, p.y + 10);
    ctx.lineTo(planeX, p.y + 5);
    ctx.closePath();
    ctx.fill();
    
    ctx.font = '24px VT323';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'left';
    ctx.fillText(`Distance: ${Math.floor(distance)}`, 10, 30);

    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameState, distance, setHighScore]);
  
  useEffect(() => {
    const canvas = canvasRef.current; if (canvas) {
        const resize = () => {
            canvas.width = canvas.parentElement!.clientWidth;
            canvas.height = canvas.parentElement!.clientHeight;
        }
        resize();
        window.addEventListener('resize', resize);

        canvas.addEventListener('mousedown', boost);
        canvas.addEventListener('touchstart', boost);

        if (gameState === 'playing') {
            animationFrameId.current = requestAnimationFrame(gameLoop);
        }
        
        return () => {
            window.removeEventListener('resize', resize);
            canvas.removeEventListener('mousedown', boost);
            canvas.removeEventListener('touchstart', boost);
            if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        };
    }
  }, [gameState, gameLoop, boost]);
  
  return (
    <div className="w-full h-full relative flex items-center justify-center bg-blue-400 dark:bg-blue-900">
      <canvas ref={canvasRef} className="max-w-full max-h-full" />
      {gameState !== 'playing' && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-4xl sm:text-5xl">{gameState === 'end' ? 'Game Over' : 'Paper Plane'}</h2>
          {gameState === 'end' && <p className="text-2xl sm:text-3xl mt-2">Distance: {Math.floor(distance)}</p>}
          <p className="mt-4 text-xl">Click/Tap to boost</p>
          <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl">
            {gameState === 'start' ? 'Start Game' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
};

export default PaperPlaneGlider;