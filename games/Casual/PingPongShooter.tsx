



import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

const BASE_WIDTH = 500;

const PingPongShooter: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paddleXRef = useRef(225);
  const bulletsRef = useRef<{x:number, y:number}[]>([]);
  const targetsRef = useRef<{x:number, y:number, dx:number}[]>([]);
  const [startTime, setStartTime] = useState(0);
  const [gameState, setGameState] = useState<'start'|'playing'|'end'>('start');
  const [scale, setScale] = useState(1);
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) paddleXRef.current = canvas.width / 2 - (25 * scale);
    
    const newTargets = [];
    const numTargets = 3 + Math.floor(Math.random() * 3); // 3 to 5 targets
    for (let i = 0; i < numTargets; i++) {
        newTargets.push({
            x: (Math.random() * (BASE_WIDTH - 50)) * scale,
            y: (50 + Math.random() * 150) * scale, // y from 50 to 200
            dx: (Math.random() > 0.5 ? 1 : -1) * (1 + Math.random()) * scale
        });
    }
    targetsRef.current = newTargets;

    bulletsRef.current = []; 
    setStartTime(Date.now());
    setGameState('playing');
  }, [scale]);
  
  const movePaddle = (clientX: number) => {
    const canvas = canvasRef.current; if (!canvas || gameState !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    paddleXRef.current = Math.max(0, Math.min(clientX - rect.left - (25 * scale), canvas.width - (50 * scale)));
  }
  const shoot = () => {
    if (gameState === 'playing') bulletsRef.current.push({x: paddleXRef.current + 25 * scale, y: 370 * scale})
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const handleMouseMove = (e: MouseEvent) => movePaddle(e.clientX);
    const handleTouchMove = (e: TouchEvent) => { e.preventDefault(); movePaddle(e.touches[0].clientX); };
    window.addEventListener('mousemove', handleMouseMove);
    canvas?.addEventListener('touchmove', handleTouchMove);
    canvas?.addEventListener('click', shoot);
    canvas?.addEventListener('touchstart', (e) => { e.preventDefault(); shoot(); });

    return () => { 
      window.removeEventListener('mousemove', handleMouseMove); 
      canvas?.removeEventListener('touchmove', handleTouchMove);
      canvas?.removeEventListener('click', shoot);
      canvas?.removeEventListener('touchstart', shoot);
    };
  }, [gameState, scale]);

  const gameLoop = useCallback(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    bulletsRef.current = bulletsRef.current.map(b => ({...b, y: b.y - 5 * scale})).filter(b => b.y > 0);
    targetsRef.current.forEach(t => {
        t.x += t.dx;
        if(t.x < 0 || t.x > canvas.width - 30 * scale) t.dx *= -1;
    });
    
    for(let i = targetsRef.current.length-1; i>=0; i--) {
        for(let j= bulletsRef.current.length-1; j>=0; j--) {
            if(Math.hypot(targetsRef.current[i].x + 15 * scale - bulletsRef.current[j].x, targetsRef.current[i].y + 15 * scale - bulletsRef.current[j].y) < 20 * scale) {
                targetsRef.current.splice(i,1); bulletsRef.current.splice(j,1);
                break;
            }
        }
    }
    
    if(targetsRef.current.length === 0 && gameState === 'playing') {
        setGameState('end');
        const timeTaken = Math.floor((Date.now() - startTime) / 1000);
        setHighScore(timeTaken);
    }

    ctx.fillStyle = 'blue'; ctx.fillRect(paddleXRef.current, 370 * scale, 50 * scale, 20 * scale);
    ctx.fillStyle = 'yellow'; bulletsRef.current.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, 5 * scale, 0, Math.PI*2); ctx.fill(); });
    ctx.fillStyle = 'red'; targetsRef.current.forEach(t => ctx.fillRect(t.x, t.y, 30 * scale, 30 * scale));
    
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [setHighScore, gameState, startTime, scale]);

  useEffect(() => {
    const canvas = canvasRef.current; if(!canvas) return;
    const resize = () => {
        const { clientWidth, clientHeight } = canvas.parentElement!;
        const aspectRatio = BASE_WIDTH / 400;
        let newWidth = clientWidth;
        let newHeight = clientWidth / aspectRatio;
        if(newHeight > clientHeight) {
            newHeight = clientHeight;
            newWidth = newHeight * aspectRatio;
        }
        canvas.width = newWidth; canvas.height = newHeight;
        setScale(newWidth / BASE_WIDTH);
    }
    resize();
    window.addEventListener('resize', resize);
    
    if (gameState === 'playing') {
        animationFrameId.current = requestAnimationFrame(gameLoop);
    } else {
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
    return () => {
        window.removeEventListener('resize', resize);
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
  }, [gameState, gameLoop]);

  return (
      <div className="w-full h-full relative flex items-center justify-center bg-black/50">
        <canvas ref={canvasRef} className="max-w-full max-h-full" />
        {gameState !== 'playing' && (
            <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            <h2 className="text-4xl sm:text-5xl">{gameState === 'end' ? 'You Win!' : 'Ping Pong Shooter'}</h2>
            {gameState === 'end' && <p className="text-2xl sm:text-3xl mt-2">Time: {Math.floor((Date.now() - startTime) / 1000)}s</p>}
            <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl">
                {gameState === 'start' ? 'Start Game' : 'Play Again'}
            </button>
            </div>
        )}
      </div>
  );
};

export default PingPongShooter;