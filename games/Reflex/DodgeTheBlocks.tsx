import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { useAppContext } from '../../context/AppContext';

const isTouchDevice = 'ontouchstart' in window;
const BASE_WIDTH = 400;
const BASE_HEIGHT = 500;

const DodgeTheBlocks: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerXRef = useRef(200);
  const blocksRef = useRef<{ x: number; y: number; size: number }[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(true);
  const { theme } = useAppContext();
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);
  const [scale, setScale] = useState(1);
  const [playerSize, setPlayerSize] = useState(30);

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) playerXRef.current = canvas.width / 2 - playerSize / 2;
    blocksRef.current = [];
    setScore(0);
    setGameOver(false);
  }, [playerSize]);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keysPressed.current[e.key] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysPressed.current[e.key] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);


  const gameLoop = useCallback(() => {
    if (gameOver) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    let newX = playerXRef.current;
    if (keysPressed.current['ArrowLeft']) newX -= 10 * scale;
    if (keysPressed.current['ArrowRight']) newX += 10 * scale;
    playerXRef.current = Math.max(0, Math.min(canvas.width - playerSize, newX));

    let newBlocks = blocksRef.current.map(b => ({ ...b, y: b.y + (4 + score / 200) * scale })).filter(b => b.y < canvas.height);
    if (Math.random() < 0.12) {
      newBlocks.push({ x: Math.random() * (canvas.width - 30 * scale), y: -30 * scale, size: (Math.random() * 20 + 20) * scale });
    }
    blocksRef.current = newBlocks;
    
    ctx.fillStyle = theme === 'light' ? '#f26d7d' : '#ff8a80';
    newBlocks.forEach(b => ctx.fillRect(b.x, b.y, b.size, b.size));

    ctx.fillStyle = theme === 'light' ? '#4a5a67' : '#b0b0b0';
    ctx.fillRect(playerXRef.current, canvas.height - playerSize, playerSize, playerSize);

    for (const block of newBlocks) {
      if (
        playerXRef.current < block.x + block.size &&
        playerXRef.current + playerSize > block.x &&
        canvas.height - playerSize < block.y + block.size &&
        canvas.height > block.y
      ) {
        setGameOver(true);
        setHighScore(score);
        return;
      }
    }

    setScore(s => s + 1);
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameOver, score, theme, setHighScore, scale, playerSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
        const resize = () => {
            const { clientWidth, clientHeight } = canvas.parentElement!;
            const aspectRatio = BASE_WIDTH / BASE_HEIGHT;
            let newWidth = clientWidth;
            let newHeight = clientWidth / aspectRatio;
            if(newHeight > clientHeight){
                newHeight = clientHeight;
                newWidth = newHeight * aspectRatio;
            }
            canvas.width = newWidth;
            canvas.height = newHeight;
            const newScale = newWidth / BASE_WIDTH;
            setScale(newScale);
            setPlayerSize(30 * newScale);
        };
        resize();
        window.addEventListener('resize', resize);
        
        if (!gameOver) {
            animationFrameId.current = requestAnimationFrame(gameLoop);
        } else {
            if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        }
        return () => {
            window.removeEventListener('resize', resize);
            if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        }
    }
  }, [gameOver, gameLoop]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50">
      <div className="relative flex-grow w-full flex items-center justify-center overflow-hidden">
        <canvas ref={canvasRef} className="bg-black/5 max-w-full max-h-full" />
        <div className="absolute top-2 right-2 text-2xl">Score: {score}</div>
        {gameOver && (
          <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            <h2 className="text-5xl">{score > 0 ? 'Game Over' : 'Dodge Blocks'}</h2>
            {score > 0 && <p className="text-3xl mt-2">Score: {score}</p>}
            <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl">
              Start Game
            </button>
          </div>
        )}
      </div>
      {isTouchDevice && !gameOver && (
          <div className="flex-shrink-0 w-full flex justify-between px-4 max-w-md mx-auto py-1">
              <button onTouchStart={(e) => { e.preventDefault(); keysPressed.current['ArrowLeft'] = true; }} onTouchEnd={() => keysPressed.current['ArrowLeft'] = false} className="w-16 h-16 bg-retro-ui/70 text-retro-ui-text text-4xl rounded-full active:scale-95 transition-transform">◀</button>
              <button onTouchStart={(e) => { e.preventDefault(); keysPressed.current['ArrowRight'] = true; }} onTouchEnd={() => keysPressed.current['ArrowRight'] = false} className="w-16 h-16 bg-retro-ui/70 text-retro-ui-text text-4xl rounded-full active:scale-95 transition-transform">▶</button>
          </div>
      )}
    </div>
  );
};

export default DodgeTheBlocks;