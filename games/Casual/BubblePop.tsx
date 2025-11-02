



import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

type Bubble = { id: number; x: number; y: number; size: number; speed: number; };
const GAME_DURATION = 30;

const BubblePop: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'end'>('start');
  
  const bubblesRef = useRef<Bubble[]>([]);
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const resetGame = useCallback(() => {
    bubblesRef.current = [];
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setGameState('playing');
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = window.setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
    } else if (timeLeft <= 0 && gameState === 'playing') {
      setGameState('end');
      setHighScore(score);
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft, score, setHighScore]);
  
  const draw = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    bubblesRef.current.forEach(b => {
        ctx.fillStyle = 'rgba(0, 150, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.stroke();
    });

    // Draw score and time on canvas
    ctx.fillStyle = 'white';
    const fontSize = Math.max(16, canvas.width / 25);
    ctx.font = `${fontSize}px VT323`;
    
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${score}`, 10, fontSize + 10);

    ctx.textAlign = 'right';
    ctx.fillText(`Time: ${timeLeft}`, canvas.width - 10, fontSize + 10);
  }, [score, timeLeft]);

  const gameLoop = useCallback(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current; if (!canvas) return;

    let newBubbles = bubblesRef.current
      .map(b => ({ ...b, y: b.y - b.speed }))
      .filter(b => b.y > -b.size);

    if (Math.random() < 0.1) {
      const size = (Math.random() * 20 + 10) * (canvas.width / 500);
      newBubbles.push({
        id: Date.now(),
        x: Math.random() * canvas.width,
        y: canvas.height + size,
        size: size,
        speed: (Math.random() * 2 + 1) * (canvas.height / 400),
      });
    }
    bubblesRef.current = newBubbles;
    
    draw();
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameState, draw]);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const resize = () => {
        if(canvas.parentElement) {
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
        }
    };
    resize();
    window.addEventListener('resize', resize);
    
    if (gameState === 'playing') {
        animationFrameId.current = requestAnimationFrame(gameLoop);
    } else {
        draw(); // Draw final state
    }
    return () => {
        window.removeEventListener('resize', resize);
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
  }, [gameState, gameLoop, draw]);

  const popBubble = (x: number, y: number) => {
    if (gameState !== 'playing') return;
    let poppedCount = 0;
    bubblesRef.current = bubblesRef.current.filter(bubble => {
      if (Math.hypot(bubble.x - x, bubble.y - y) < bubble.size) {
        poppedCount++;
        return false;
      }
      return true;
    });
    if (poppedCount > 0) {
      setScore(s => s + poppedCount);
    }
  };

  const handleInteraction = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current; if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const pos = 'touches' in e ? e.touches[0] : e;
    const x = pos.clientX - rect.left;
    const y = pos.clientY - rect.top;
    popBubble(x, y);
  };

  return (
    <div className="w-full flex flex-col items-center justify-center bg-sky-300 dark:bg-sky-800 relative aspect-[4/3]">
      <canvas ref={canvasRef} onMouseDown={handleInteraction} onTouchStart={handleInteraction} className="w-full h-full" />
      {gameState !== 'playing' && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-4xl sm:text-5xl">{gameState === 'start' ? 'Bubble Pop' : 'Game Over'}</h2>
          {gameState === 'end' && <p className="text-2xl sm:text-3xl mt-2">Final Score: {score}</p>}
          <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
            {gameState === 'start' ? 'Start Game' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
};

export default BubblePop;