import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

const HelicopterGame: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'start'|'playing'|'end'>('start');
  
  const heliRef = useRef({ y: 150, vy: 0 });
  const obstaclesRef = useRef<{ x: number; y: number; height: number }[]>([]);
  const mouseDown = useRef(false);
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const getScaledValues = (canvas: HTMLCanvasElement) => {
    const scale = canvas.height / 300; // Original design height
    return {
      HELI_WIDTH: 30 * (canvas.width / 500),
      HELI_HEIGHT: 20 * scale,
      OBSTACLE_WIDTH: 50 * (canvas.width / 500),
      UP_FORCE: -0.6 * scale,
      GRAVITY: 0.45 * scale,
      SPEED: 2 * (canvas.width / 500),
    };
  };

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if(canvas) heliRef.current = { y: canvas.height / 2, vy: 0 };
    obstaclesRef.current = [];
    setScore(0);
    setGameState('playing');
  }, []);

  useEffect(() => {
    const handleMouse = (isDown: boolean) => { if(gameState === 'playing' || gameState === 'start') mouseDown.current = isDown; };
    const handleMouseDown = (e: Event) => { 
        e.preventDefault(); 
        if (gameState === 'start') {
            resetGame();
        }
        handleMouse(true); 
    };
    const handleMouseUp = (e: Event) => { e.preventDefault(); handleMouse(false); };

    const canvas = canvasRef.current;
    canvas?.addEventListener('mousedown', handleMouseDown);
    canvas?.addEventListener('mouseup', handleMouseUp);
    canvas?.addEventListener('touchstart', handleMouseDown);
    canvas?.addEventListener('touchend', handleMouseUp);
    return () => {
        canvas?.removeEventListener('mousedown', handleMouseDown);
        canvas?.removeEventListener('mouseup', handleMouseUp);
        canvas?.addEventListener('touchstart', handleMouseDown);
        canvas?.addEventListener('touchend', handleMouseUp);
    };
  }, [gameState, resetGame]);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const { HELI_WIDTH, HELI_HEIGHT, OBSTACLE_WIDTH, UP_FORCE, GRAVITY, SPEED } = getScaledValues(canvas);

    // Heli physics
    let h = heliRef.current;
    h.vy += mouseDown.current ? UP_FORCE : GRAVITY;
    h.vy *= 0.98; // damping
    h.y += h.vy;

    // Obstacles
    obstaclesRef.current = obstaclesRef.current.map(o => ({ ...o, x: o.x - SPEED })).filter(o => o.x > -OBSTACLE_WIDTH);
    if (obstaclesRef.current.length === 0 || obstaclesRef.current[obstaclesRef.current.length - 1].x < canvas.width - (150 * (canvas.width / 500))) {
        const height = Math.random() * (canvas.height / 3) + (canvas.height / 6);
        const y = Math.random() > 0.5 ? 0 : canvas.height - height;
        obstaclesRef.current.push({x: canvas.width, y, height});
    }

    // Collision
    if (h.y < 0 || h.y > canvas.height - HELI_HEIGHT) { 
        setGameState('end'); 
        setHighScore(score); 
        return;
    }
    for (const obs of obstaclesRef.current) {
        if (50 < obs.x + OBSTACLE_WIDTH && 50 + HELI_WIDTH > obs.x && h.y < obs.y + obs.height && h.y + HELI_HEIGHT > obs.y) {
            setGameState('end');
            setHighScore(score);
            return;
        }
    }

    setScore(s => s + 1);
    
    // Drawing
    ctx.fillStyle = 'green';
    obstaclesRef.current.forEach(o => ctx.fillRect(o.x, o.y, OBSTACLE_WIDTH, o.height));
    ctx.fillStyle = 'yellow';
    ctx.fillRect(50, h.y, HELI_WIDTH, HELI_HEIGHT);

    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [score, setHighScore]);

  useEffect(() => {
    const canvas = canvasRef.current; if (canvas) { 
      const resize = () => {
        canvas.width = canvas.parentElement!.clientWidth;
        canvas.height = canvas.parentElement!.clientHeight;
      };
      resize();
      window.addEventListener('resize', resize);
      
      if (gameState === 'playing') {
        animationFrameId.current = requestAnimationFrame(gameLoop);
      }
      return () => {
          window.removeEventListener('resize', resize);
          if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      }
    }
  }, [gameState, gameLoop]);

  return (
    <div className="relative w-full aspect-video">
      <canvas ref={canvasRef} className="bg-black w-full h-full" />
       <div className="absolute top-2 left-2 text-white text-2xl">Score: {score}</div>
      {gameState !== 'playing' && (
          <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-5xl">{gameState === 'start' ? 'Helicopter' : 'Game Over'}</h2>
          {gameState === 'end' && <p className="text-3xl mt-2">Score: {score}</p>}
          <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl">
            {gameState === 'start' ? 'Start Game' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
};

export default HelicopterGame;