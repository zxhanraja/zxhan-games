import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

type Note = { id: number; lane: number, y: number };

const LANES = ['D', 'F', 'J', 'K'];
const BASE_CANVAS_HEIGHT = 400;
const isTouchDevice = 'ontouchstart' in window;

const RhythmClicker: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameState, setGameState] = useState<'start'|'playing'|'end'>('start');
  
  const notesRef = useRef<Note[]>([]);
  const activeLanesRef = useRef([false, false, false, false]);
  const frameCountRef = useRef(0);
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const resetGame = useCallback(() => {
    notesRef.current = [];
    setScore(0);
    setTimeLeft(60);
    setGameState('playing');
    frameCountRef.current = 0;
  }, []);
  
  useEffect(() => {
    let timer: number | undefined;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = window.setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
      setGameState('end');
      setHighScore(score);
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft, score, setHighScore]);

  const hitLane = useCallback((keyIndex: number) => {
      if (gameState !== 'playing' || keyIndex === -1) return;
      const canvas = canvasRef.current; if (!canvas) return;
      const targetLineY = canvas.height * 0.85;

      activeLanesRef.current[keyIndex] = true;
      let hit = false;
      notesRef.current = notesRef.current.filter(note => {
        if (note.lane === keyIndex && Math.abs(note.y - targetLineY) < 25 * (canvas.height / BASE_CANVAS_HEIGHT)) {
          hit = true;
          return false;
        }
        return true;
      });
      setScore(s => s + (hit ? 10 : -1));
      setTimeout(() => { if(activeLanesRef.current) activeLanesRef.current[keyIndex] = false; }, 100);
  }, [gameState]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const keyIndex = LANES.indexOf(e.key.toUpperCase());
    hitLane(keyIndex);
  }, [hitLane]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const laneWidth = canvas.width / LANES.length;
    const targetLineY = canvas.height * 0.85;

    // Draw lanes and target line
    for (let i = 0; i < LANES.length; i++) {
        ctx.fillStyle = activeLanesRef.current[i] ? '#888' : '#444';
        ctx.fillRect(i * laneWidth, 0, laneWidth, canvas.height);
        ctx.strokeStyle = '#666';
        ctx.strokeRect(i * laneWidth, 0, laneWidth, canvas.height);
    }
    ctx.strokeStyle = 'cyan';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, targetLineY);
    ctx.lineTo(canvas.width, targetLineY);
    ctx.stroke();
    ctx.lineWidth = 1;

    // Draw notes
    ctx.fillStyle = 'yellow';
    const noteSize = laneWidth * 0.8;
    notesRef.current.forEach(note => {
        ctx.fillRect(note.lane * laneWidth + (laneWidth - noteSize) / 2, note.y, noteSize, 20 * (canvas.height / BASE_CANVAS_HEIGHT));
    });
  }, []);

  const gameLoop = useCallback(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current; if (!canvas) return;
    frameCountRef.current++;
    
    const speed = (2 + (score / 100)) * (canvas.height / BASE_CANVAS_HEIGHT);
    notesRef.current = notesRef.current.map(n => ({ ...n, y: n.y + speed })).filter(n => n.y < canvas.height);
    
    if (frameCountRef.current % 30 === 0) {
        notesRef.current.push({ id: Date.now(), lane: Math.floor(Math.random() * LANES.length), y: -20 });
    }
    
    draw();
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameState, score, draw]);
  
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
        const resize = () => {
            canvas.width = canvas.parentElement!.clientWidth;
            canvas.height = canvas.parentElement!.clientHeight;
            draw();
        };
        resize();
        window.addEventListener('resize', resize);
        if (gameState === 'playing') {
            animationFrameId.current = requestAnimationFrame(gameLoop);
        } else {
            draw();
        }
        return () => {
            window.removeEventListener('resize', resize);
            if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        };
    }
  }, [gameState, gameLoop, draw]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-black/80">
        <div className="relative flex-grow w-full flex items-center justify-center overflow-hidden">
            <canvas ref={canvasRef} className="max-w-full max-h-full" />
            <div className="absolute top-2 w-full flex justify-around text-xl sm:text-2xl text-white">
                <span>Score: {score}</span>
                <span>Time: {timeLeft}</span>
            </div>
            {gameState !== 'playing' && (
                <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                    <h2 className="text-4xl sm:text-5xl">{gameState === 'start' ? 'Rhythm Clicker' : 'Game Over'}</h2>
                    {gameState === 'end' && <p className="text-2xl sm:text-3xl mt-2">Score: {score}</p>}
                    <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl">
                        {gameState === 'start' ? 'Start Game' : 'Play Again'}
                    </button>
                </div>
            )}
        </div>
        {isTouchDevice && gameState === 'playing' && (
            <div className="flex-shrink-0 w-full flex justify-center gap-2 py-2">
                {LANES.map((key, index) => (
                    <button key={key} onTouchStart={() => hitLane(index)} className="w-16 h-16 bg-gray-500/70 text-white text-2xl">{key}</button>
                ))}
            </div>
        )}
    </div>
  );
};

export default RhythmClicker;