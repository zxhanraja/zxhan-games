

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

type Item = { x: number; y: number; type: 'fruit' | 'bomb' };
const isTouchDevice = 'ontouchstart' in window;
const BASE_WIDTH = 500;
const BASE_HEIGHT = 400;

const ReflexCatcher: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bucketX = useRef(225);
  const items = useRef<Item[]>([]);
  const score = useRef(0);
  const [displayScore, setDisplayScore] = useState(0);
  const [gameState, setGameState] = useState<'start'|'playing'|'end'>('start');
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);
  const [scale, setScale] = useState(1);

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) bucketX.current = canvas.width / 2 - (25 * scale);
    items.current = []; 
    score.current = 0;
    setDisplayScore(0);
    setGameState('playing');
  }, [scale]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'brown'; ctx.fillRect(bucketX.current, canvas.height - 30 * scale, 50 * scale, 30 * scale);
    items.current.forEach(i => {
        ctx.fillStyle = i.type === 'fruit' ? 'green' : 'black';
        ctx.beginPath(); ctx.arc(i.x, i.y, 10 * scale, 0, Math.PI * 2); ctx.fill();
    });
  }, [scale]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent, isDown: boolean) => {
      keysPressed.current[e.key] = isDown;
    };
    const canvas = canvasRef.current;
    const handleTouch = (e: TouchEvent) => {
        if (!canvas || gameState !== 'playing') return;
        const rect = canvas.getBoundingClientRect();
        const touchX = e.touches[0].clientX - rect.left;
        bucketX.current = Math.max(0, Math.min(canvas.width - 50 * scale, touchX - 25 * scale));
    }

    window.addEventListener('keydown', (e) => handleKey(e, true));
    window.addEventListener('keyup', (e) => handleKey(e, false));
    canvas?.addEventListener('touchmove', handleTouch);
    canvas?.addEventListener('touchstart', handleTouch);
    return () => {
        window.removeEventListener('keydown', e => handleKey(e,true));
        window.removeEventListener('keyup', e => handleKey(e,false));
        canvas?.removeEventListener('touchmove', handleTouch);
        canvas?.removeEventListener('touchstart', handleTouch);
    };
  }, [gameState, scale]);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    
    let newX = bucketX.current;
    if (keysPressed.current['ArrowLeft']) newX -= 15 * scale;
    if (keysPressed.current['ArrowRight']) newX += 15 * scale;
    bucketX.current = Math.max(0, Math.min(canvas.width - 50 * scale, newX));

    if (Math.random() < 0.05) {
      items.current.push({ x: Math.random() * (canvas.width - 20 * scale), y: -20 * scale, type: Math.random() > 0.3 ? 'fruit' : 'bomb' });
    }
    
    let gameShouldEnd = false;
    const nextItems: Item[] = [];

    for (const item of items.current) {
        item.y += (4 + score.current / 50) * scale;
        const isCaught = item.y > canvas.height - 40 * scale && item.x > bucketX.current && item.x < bucketX.current + 50 * scale;

        if (isCaught) {
            if (item.type === 'bomb') {
                gameShouldEnd = true;
            } else {
                score.current += 1;
                setDisplayScore(s => s + 1);
            }
        } else if (item.y < canvas.height) {
            nextItems.push(item);
        }
    }
    
    items.current = nextItems;
    draw();
    
    if (gameShouldEnd) {
        setGameState('end'); 
        setHighScore(score.current);
        return;
    }

    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [scale, draw, setHighScore]);
  
  useEffect(() => {
    const canvas = canvasRef.current; if(!canvas) return;
    const resize = () => {
        const { clientWidth, clientHeight } = canvas.parentElement!;
        const aspectRatio = BASE_WIDTH / BASE_HEIGHT;
        let newWidth = clientWidth;
        let newHeight = clientWidth / aspectRatio;
        if (newHeight > clientHeight) {
            newHeight = clientHeight;
            newWidth = newHeight * aspectRatio;
        }
        canvas.width = newWidth;
        canvas.height = newHeight;
        setScale(newWidth / BASE_WIDTH);
    }
    resize();
    window.addEventListener('resize', resize);
    if(gameState === 'playing') {
        animationFrameId.current = requestAnimationFrame(gameLoop);
    } else {
        draw();
    }
    return () => {
        window.removeEventListener('resize', resize);
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
  }, [gameState, gameLoop, draw]);

  return (
    <div className="w-full h-full relative flex items-center justify-center">
        <canvas ref={canvasRef} className="bg-sky-200 dark:bg-sky-800 max-w-full max-h-full" />
        <div className="absolute top-2 right-2 text-xl sm:text-2xl text-retro-text dark:text-dark-text">Score: {displayScore}</div>
        {gameState !== 'playing' && (
            <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                <h2 className="text-4xl sm:text-5xl">{gameState === 'start' ? 'Reflex Catcher' : 'Game Over'}</h2>
                {gameState === 'end' && <p className="text-2xl sm:text-3xl mt-2">Score: {score.current}</p>}
                <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl">
                    {gameState === 'start' ? 'Start Game' : 'Play Again'}
                </button>
            </div>
        )}
    </div>
  );
};

export default ReflexCatcher;