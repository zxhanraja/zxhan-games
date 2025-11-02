import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

const BASE_SIZE = 500;
const isTouchDevice = 'ontouchstart' in window;

const AsteroidDodger: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'start'|'playing'|'end'>('start');
  const [scale, setScale] = useState(1);
  
  const playerRef = useRef({ x: 250, y: 450, angle: -Math.PI / 2, velocity: { x: 0, y: 0 } });
  const asteroidsRef = useRef<{ x: number; y: number; dx: number; dy: number; size: number }[]>([]);
  const keys = useRef<{ [key: string]: boolean }>({});
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) playerRef.current = { x: canvas.width / 2, y: canvas.height - 50, angle: -Math.PI/2, velocity: {x:0, y:0} };
    asteroidsRef.current = [];
    setScore(0);
    setGameState('playing');
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent, isDown: boolean) => { keys.current[e.key] = isDown; };
    window.addEventListener('keydown', (e) => handleKey(e, true));
    window.addEventListener('keyup', (e) => handleKey(e, false));
    return () => {
        window.removeEventListener('keydown', e => handleKey(e, true));
        window.removeEventListener('keyup', e => handleKey(e, false));
    };
  }, []);

  const gameLoop = useCallback(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Player update
    let p = playerRef.current;
    if (keys.current['ArrowLeft']) p.angle -= 0.1;
    if (keys.current['ArrowRight']) p.angle += 0.1;
    if (keys.current['ArrowUp']) {
      p.velocity.x += Math.cos(p.angle) * 0.2 * scale;
      p.velocity.y += Math.sin(p.angle) * 0.2 * scale;
    }
    p.x += p.velocity.x; p.y += p.velocity.y;
    p.velocity.x *= 0.99; p.velocity.y *= 0.99;
    if (p.x > canvas.width) p.x = 0; if (p.x < 0) p.x = canvas.width;
    if (p.y > canvas.height) p.y = 0; if (p.y < 0) p.y = canvas.height;
    
    // Draw player
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle + Math.PI/2);
    ctx.fillStyle = 'white'; ctx.beginPath(); 
    ctx.moveTo(0, -15 * scale); ctx.lineTo(10 * scale, 10 * scale); ctx.lineTo(-10 * scale, 10 * scale); 
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // Asteroids
    if (Math.random() < 0.05) {
      const x = Math.random() < 0.5 ? 0 : canvas.width;
      const y = Math.random() * canvas.height;
      asteroidsRef.current.push({ x, y, dx: (Math.random() * 2 - 1) * scale, dy: (Math.random() * 2 - 1) * scale, size: (Math.random() * 20 + 20) * scale });
    }
    
    asteroidsRef.current = asteroidsRef.current
        .map(a => ({...a, x: a.x + a.dx, y: a.y + a.dy}))
        .filter(a => a.x > -50 && a.x < canvas.width + 50 && a.y > -50 && a.y < canvas.height + 50);
    
    let collisionDetected = false;
    ctx.fillStyle = 'gray';
    asteroidsRef.current.forEach(a => {
        ctx.beginPath(); ctx.arc(a.x, a.y, a.size, 0, Math.PI * 2); ctx.fill();
        if (Math.hypot(a.x - p.x, a.y - p.y) < a.size + (10 * scale)) {
            collisionDetected = true;
        }
    });

    if (collisionDetected) {
        setGameState('end');
        setHighScore(score);
        return;
    }
    
    setScore(s => s + 0.1);

    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameState, score, setHighScore, scale]);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const resize = () => {
        const size = Math.min(canvas.parentElement!.clientWidth, canvas.parentElement!.clientHeight, 800);
        canvas.width = size; canvas.height = size;
        setScale(size / BASE_SIZE);
    }
    resize();
    window.addEventListener('resize', resize);
    if (gameState === 'playing') {
        animationFrameId.current = requestAnimationFrame(gameLoop);
    }
    return () => {
        window.removeEventListener('resize', resize);
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
  }, [gameState, gameLoop]);
  
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-black">
      <div className="relative flex-grow w-full flex items-center justify-center overflow-hidden">
        <canvas ref={canvasRef} className="max-w-full max-h-full" />
        <div className="absolute top-2 left-2 text-xl sm:text-2xl text-white">Score: {Math.floor(score)}</div>
        {gameState !== 'playing' && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-center p-4">
            <h2 className="text-4xl sm:text-5xl text-white">{gameState === 'start' ? 'Asteroid Dodger' : 'Game Over'}</h2>
            {gameState === 'end' && <p className="text-2xl sm:text-3xl mt-2 text-yellow-400">Score: {Math.floor(score)}</p>}
            <button onClick={resetGame} className="mt-6 bg-gray-200 text-black py-2 px-6 text-xl sm:text-2xl">
              {gameState === 'start' ? 'Start Game' : 'Play Again'}
            </button>
          </div>
        )}
      </div>
       {isTouchDevice && gameState === 'playing' && (
          <div className="flex-shrink-0 w-full flex justify-between px-4 py-1 items-center">
              <div className="flex gap-2">
                <button onTouchStart={() => keys.current['ArrowLeft'] = true} onTouchEnd={() => keys.current['ArrowLeft'] = false} className="w-16 h-16 bg-gray-500/70 text-white text-4xl rounded-full">◀</button>
                <button onTouchStart={() => keys.current['ArrowRight'] = true} onTouchEnd={() => keys.current['ArrowRight'] = false} className="w-16 h-16 bg-gray-500/70 text-white text-4xl rounded-full">▶</button>
              </div>
              <button onTouchStart={() => keys.current['ArrowUp'] = true} onTouchEnd={() => keys.current['ArrowUp'] = false} className="w-24 h-16 bg-red-500/70 text-white text-2xl rounded-lg">THRUST</button>
          </div>
      )}
    </div>
  );
};

export default AsteroidDodger;