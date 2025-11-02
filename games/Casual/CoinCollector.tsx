import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

const isTouchDevice = 'ontouchstart' in window;

const CoinCollector: React.FC<GameComponentProps> = ({ highScore, setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef({ x: 50, y: 250, vx: 0, vy: 0 });
  const coinsRef = useRef<{x:number, y:number}[]>([]);
  const platformsRef = useRef<{x:number, y:number, w:number}[]>([]);
  const [gameState, setGameState] = useState<'start'|'playing'|'won'>('start');
  const keys = useRef<{ [key: string]: boolean }>({});
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    playerRef.current = { x: canvas.width * 0.1, y: canvas.height * 0.8, vx: 0, vy: 0 };
    
    platformsRef.current = [
        {x: 0, y: canvas.height - 20, w: canvas.width * 0.3},
        {x: canvas.width * 0.5, y: canvas.height - 100, w: canvas.width * 0.4}
    ];

    const newCoins = [];
    const numCoins = 5;
    for (let i = 0; i < numCoins; i++) {
        newCoins.push({
            x: canvas.width * 0.2 + Math.random() * (canvas.width * 0.6),
            y: canvas.height * 0.3 + Math.random() * (canvas.height * 0.5)
        });
    }
    coinsRef.current = newCoins;
    setGameState('playing');
  }, []);

  useEffect(() => {
    const handleKey = (e:KeyboardEvent, down:boolean) => { 
        if(e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            keys.current[e.key] = down;
        }
    };
    window.addEventListener('keydown', e => handleKey(e, true));
    window.addEventListener('keyup', e => handleKey(e, false));
    return () => {
        window.removeEventListener('keydown', e => handleKey(e, true));
        window.removeEventListener('keyup', e => handleKey(e, false));
    }
  }, []);
  
  const draw = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const playerSize = canvas.width / 25;
    const coinRadius = canvas.width / 60;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#87CEEB'; // Sky blue
    ctx.fillRect(0,0, canvas.width, canvas.height);

    platformsRef.current.forEach(p => {
        ctx.fillStyle = '#228B22'; // Forest green
        ctx.fillRect(p.x, p.y, p.w, canvas.height - p.y);
    });
    
    ctx.fillStyle = '#4169E1'; // Royal blue
    ctx.fillRect(playerRef.current.x, playerRef.current.y, playerSize, playerSize);
    
    coinsRef.current.forEach(c => {
        ctx.fillStyle = '#FFD700'; // Gold
        ctx.beginPath();
        ctx.arc(c.x, c.y, coinRadius, 0, 2 * Math.PI);
        ctx.fill();
    });
  }, []);

  const gameLoop = useCallback(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current; if (!canvas) return;
    const playerSize = canvas.width / 25;
    const scale = canvas.width / 500;
    
    let p = playerRef.current;
    if (keys.current['ArrowLeft']) p.vx = -3 * scale;
    else if (keys.current['ArrowRight']) p.vx = 3 * scale;
    else p.vx = 0;
    
    p.vy += 0.5 * scale; // gravity
    p.x += p.vx; 
    p.y += p.vy;

    let onGround = false;
    platformsRef.current.forEach(plat => {
        const platformY = plat.y;
        if(p.x < plat.x + plat.w && p.x + playerSize > plat.x && p.y + playerSize > platformY && p.y < platformY + 10 * scale) {
            p.y = platformY - playerSize;
            p.vy = 0;
            onGround = true;
        }
    });

    if (keys.current['ArrowUp'] && onGround) p.vy = -10 * scale;
    
    const newCoins = coinsRef.current.filter(c => Math.hypot(c.x - (p.x + playerSize / 2), c.y - (p.y + playerSize / 2)) > playerSize);
    if (newCoins.length === 0 && coinsRef.current.length > 0) {
        setGameState('won');
        setHighScore(1); // Report win
    }
    coinsRef.current = newCoins;
    
    draw();
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameState, setHighScore, draw]);
  
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const resize = () => {
        if (canvas.parentElement) {
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
            draw();
        }
    };
    resize();
    window.addEventListener('resize', resize);

    if (gameState === 'playing') {
        animationFrameId.current = requestAnimationFrame(gameLoop);
    } else {
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        draw();
    }
    return () => {
        window.removeEventListener('resize', resize);
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
  }, [gameState, gameLoop, draw, resetGame]);
  
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-black/10">
        <div className="relative flex-grow w-full flex items-center justify-center overflow-hidden">
            <canvas ref={canvasRef} className="max-w-full max-h-full" />
            {gameState !== 'playing' && (
                <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                <h2 className="text-5xl">{gameState === 'won' ? 'You Win!' : 'Coin Collector'}</h2>
                <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl">
                    {gameState === 'start' ? 'Start Game' : 'Play Again'}
                </button>
                </div>
            )}
        </div>
        {isTouchDevice && gameState === 'playing' && (
           <div className="flex-shrink-0 w-full flex justify-between px-4 py-1 max-w-sm items-center">
               <div className="flex gap-2">
                 <button onTouchStart={() => keys.current['ArrowLeft'] = true} onTouchEnd={() => keys.current['ArrowLeft'] = false} className="w-16 h-16 bg-retro-ui/70 text-retro-ui-text text-4xl">◀</button>
                 <button onTouchStart={() => keys.current['ArrowRight'] = true} onTouchEnd={() => keys.current['ArrowRight'] = false} className="w-16 h-16 bg-retro-ui/70 text-retro-ui-text text-4xl">▶</button>
               </div>
               <button onTouchStart={() => keys.current['ArrowUp'] = true} onTouchEnd={() => keys.current['ArrowUp'] = false} className="w-24 h-16 bg-retro-accent/70 text-white text-2xl">JUMP</button>
           </div>
        )}
    </div>
  );
};

export default CoinCollector;