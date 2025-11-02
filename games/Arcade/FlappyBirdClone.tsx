

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { useAppContext } from '../../context/AppContext';

const PIPE_SPAWN_RATE = 120; // in frames

const FlappyBirdClone: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [bird, setBird] = useState({ x: 50, y: 150, velocity: 0 });
  const [pipes, setPipes] = useState<{ x: number; y: number }[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(true);
  const [frameCount, setFrameCount] = useState(0);
  const { theme } = useAppContext();
  
  const BIRD_COLOR = theme === 'light' ? '#f9a825' : '#fdd835';
  const PIPE_COLOR = theme === 'light' ? '#4caf50' : '#81c784';
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const getScaledValues = (canvas: HTMLCanvasElement) => {
    const scale = canvas.height / 400; // Original design assumed 400px height
    return {
      GRAVITY: 0.5 * scale,
      FLAP_STRENGTH: -8 * scale,
      PIPE_WIDTH: 60 * (canvas.width / 300),
      PIPE_GAP: 120 * scale,
      BIRD_RADIUS: 15 * scale,
      PIPE_SPEED: 3 * (canvas.width / 300),
    };
  };

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBird({ x: canvas.width / 4, y: canvas.height / 2, velocity: 0 });
    setPipes([]);
    setScore(0);
    setGameOver(false);
    setFrameCount(0);
  }, []);

  const flap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { FLAP_STRENGTH } = getScaledValues(canvas);
    if (!gameOver) {
      setBird(b => ({ ...b, velocity: FLAP_STRENGTH }));
    } else {
      resetGame();
    }
  }, [gameOver, resetGame]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        flap();
      }
    };
    const handleInteraction = (e: MouseEvent | TouchEvent) => {
      e.preventDefault();
      flap();
    };

    window.addEventListener('keydown', handleKeyPress);
    const canvas = canvasRef.current;
    if(canvas) {
        canvas.addEventListener('mousedown', handleInteraction);
        canvas.addEventListener('touchstart', handleInteraction);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      if(canvas) {
        canvas.removeEventListener('mousedown', handleInteraction);
        canvas.removeEventListener('touchstart', handleInteraction);
      }
    };
  }, [flap]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if(canvas){
        const resize = () => {
            canvas.width = canvas.parentElement!.clientWidth;
            canvas.height = canvas.parentElement!.clientHeight;
            if (gameOver) {
              draw(canvas.getContext('2d')!);
            }
        }
        resize();
        window.addEventListener('resize', resize);
        return () => window.removeEventListener('resize', resize);
    }
  }, [gameOver]);

  const draw = (ctx: CanvasRenderingContext2D) => {
    const canvas = ctx.canvas;
    if (!canvas) return;
    const { BIRD_RADIUS, PIPE_WIDTH, PIPE_GAP } = getScaledValues(canvas);

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    // Draw Bird
    ctx.fillStyle = BIRD_COLOR;
    ctx.beginPath();
    ctx.arc(bird.x, bird.y, BIRD_RADIUS, 0, 2 * Math.PI);
    ctx.fill();

    // Draw Pipes
    ctx.fillStyle = PIPE_COLOR;
    pipes.forEach(pipe => {
      ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.y);
      ctx.fillRect(pipe.x, pipe.y + PIPE_GAP, PIPE_WIDTH, ctx.canvas.height - pipe.y - PIPE_GAP);
    });

    // Draw Score
    ctx.fillStyle = theme === 'light' ? '#4a5a67' : '#b0b0b0';
    ctx.font = `${canvas.height / 8}px VT323`;
    ctx.textAlign = 'center';
    ctx.fillText(score.toString(), ctx.canvas.width / 2, canvas.height / 8);
  };

  const gameLoop = useCallback(() => {
    if (gameOver) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const { GRAVITY, PIPE_WIDTH, PIPE_GAP, BIRD_RADIUS, PIPE_SPEED } = getScaledValues(canvas);

    // Bird physics
    let newBird = { ...bird };
    newBird.velocity += GRAVITY;
    newBird.y += newBird.velocity;

    // Ground/Ceiling collision
    if (newBird.y > canvas.height - BIRD_RADIUS || newBird.y < BIRD_RADIUS) {
      setGameOver(true);
      setHighScore(score);
      return;
    }
    
    // Pipe logic
    let newPipes = [...pipes];
    if (frameCount % PIPE_SPAWN_RATE === 0) {
      const pipeY = Math.random() * (canvas.height - PIPE_GAP - (100 * (canvas.height/400))) + (50 * (canvas.height/400));
      newPipes.push({ x: canvas.width, y: pipeY });
    }
    
    newPipes = newPipes.map(p => ({ ...p, x: p.x - PIPE_SPEED }));
    
    // Remove off-screen pipes
    if (newPipes.length > 0 && newPipes[0].x < -PIPE_WIDTH) {
        newPipes.shift();
    }
    
    // Pipe collision
    for (let pipe of newPipes) {
      if (
        newBird.x + BIRD_RADIUS > pipe.x && newBird.x - BIRD_RADIUS < pipe.x + PIPE_WIDTH &&
        (newBird.y - BIRD_RADIUS < pipe.y || newBird.y + BIRD_RADIUS > pipe.y + PIPE_GAP)
      ) {
        setGameOver(true);
        setHighScore(score);
        return;
      }
    }
    
    // Score
    const passingPipe = newPipes.find(p => p.x + PIPE_WIDTH > newBird.x && p.x + PIPE_WIDTH - PIPE_SPEED <= newBird.x);
    if (passingPipe) {
      setScore(s => s + 1);
    }

    setBird(newBird);
    setPipes(newPipes);
    setFrameCount(f => f + 1);
    draw(ctx);
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [bird, pipes, gameOver, score, frameCount, setHighScore, BIRD_COLOR, PIPE_COLOR, theme]);

  useEffect(() => {
    if (!gameOver) {
        animationFrameId.current = requestAnimationFrame(gameLoop);
    } else {
        const canvas = canvasRef.current;
        if(canvas) draw(canvas.getContext('2d')!);
    }
    return () => {
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
  }, [gameOver, gameLoop, draw]);

  return (
    <div className="w-full aspect-video max-w-full flex items-center justify-center bg-sky-300 dark:bg-sky-800 relative">
      <canvas ref={canvasRef} className="w-full h-full" />
      {gameOver && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-4xl sm:text-5xl text-retro-text dark:text-dark-text">
            {score > 0 ? 'Game Over' : 'Flappy Bird'}
          </h2>
          {score > 0 && <p className="text-2xl sm:text-3xl mt-2 text-retro-accent dark:text-dark-accent">Score: {score}</p>}
          <p className="mt-6 text-lg sm:text-xl text-retro-text dark:text-dark-text">Tap or Press Space to Flap</p>
          <button onClick={resetGame} className="mt-4 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
            {score > 0 ? 'Play Again' : 'Start Game'}
          </button>
        </div>
      )}
    </div>
  );
};

export default FlappyBirdClone;