import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { useAppContext } from '../../context/AppContext';

const isTouchDevice = 'ontouchstart' in window;
const BASE_WIDTH = 400;

const FallingBlocksAvoider: React.FC<GameComponentProps> = ({ setHighScore }) => {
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
    }
  }, []);

  const gameLoop = useCallback(() => {
    if (gameOver) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let newX = playerXRef.current;
    if(keysPressed.current['ArrowLeft']) newX -= 15 * scale;
    if(keysPressed.current['ArrowRight']) newX += 15 * scale;
    playerXRef.current = Math.max(0, Math.min(canvas.width - playerSize, newX));

    let newBlocks = blocksRef.current.map(b => ({ ...b, y: b.y + (4 + score / 100) * scale }));
    
    let dodgedCount = 0;
    const filteredBlocks = newBlocks.filter(b => {
        if(b.y > canvas.height) {
            dodgedCount++;
            return false;
        }
        return true;
    });

    if (dodgedCount > 0) {
        setScore(s => s + dodgedCount);
    }
    
    if (Math.random() < 0.08) {
      filteredBlocks.push({ x: Math.random() * (canvas.width - 40 * scale), y: -40 * scale, size: (Math.random() * 30 + 10) * scale });
    }
    blocksRef.current = filteredBlocks;
    
    ctx.fillStyle = theme === 'light' ? '#4a5a67' : '#5a5a5a';
    filteredBlocks.forEach(b => ctx.fillRect(b.x, b.y, b.size, b.size));

    ctx.fillStyle = theme === 'light' ? '#f26d7d' : '#ff8a80';
    ctx.fillRect(playerXRef.current, canvas.height - playerSize - (10 * scale), playerSize, playerSize);

    for (const block of filteredBlocks) {
      if (
        playerXRef.current < block.x + block.size &&
        playerXRef.current + playerSize > block.x &&
        canvas.height - playerSize - (10 * scale) < block.y + block.size &&
        canvas.height - (10 * scale) > block.y
      ) {
        setGameOver(true);
        setHighScore(score);
        return;
      }
    }

    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameOver, score, theme, setHighScore, scale, playerSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
        const resize = () => {
            const { clientWidth, clientHeight } = canvas.parentElement!;
            const aspectRatio = BASE_WIDTH / 500;
            let newWidth = clientWidth;
            let newHeight = clientWidth / aspectRatio;

            if (newHeight > clientHeight) {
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
            <div className="absolute top-2 right-2 text-xl sm:text-2xl text-retro-text dark:text-dark-text">Dodged: {score}</div>
            {gameOver && (
                <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                <h2 className="text-4xl sm:text-5xl">{score > 0 ? 'Game Over' : 'Block Avoider'}</h2>
                {score > 0 && <p className="text-2xl sm:text-3xl mt-2">Score: {score}</p>}
                <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl">
                    Start Game
                </button>
                </div>
            )}
        </div>
       {isTouchDevice && !gameOver && (
          <div className="flex-shrink-0 w-full flex justify-between px-4 py-1">
              <button onTouchStart={(e) => { e.preventDefault(); keysPressed.current['ArrowLeft'] = true; }} onTouchEnd={() => keysPressed.current['ArrowLeft'] = false} className="w-20 h-20 sm:w-24 sm:h-20 bg-retro-ui/70 text-retro-ui-text text-4xl rounded-full active:scale-95">◀</button>
              <button onTouchStart={(e) => { e.preventDefault(); keysPressed.current['ArrowRight'] = true; }} onTouchEnd={() => keysPressed.current['ArrowRight'] = false} className="w-20 h-20 sm:w-24 sm:h-20 bg-retro-ui/70 text-retro-ui-text text-4xl rounded-full active:scale-95">▶</button>
          </div>
      )}
    </div>
  );
};

export default FallingBlocksAvoider;