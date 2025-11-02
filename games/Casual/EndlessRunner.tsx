

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { useAppContext } from '../../context/AppContext';

const EndlessRunner: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef({ y: 250, dy: 0, onGround: true });
  const obstaclesRef = useRef<{ x: number; width: number; height: number }[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(true);
  const gameSpeed = useRef(6);
  const { theme } = useAppContext();
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const getScaledValues = (canvas: HTMLCanvasElement) => {
    const heightScale = canvas.height / 300; // Original design height
    const widthScale = canvas.width / 500; // Original design width
    return {
      PLAYER_Y_START: canvas.height - (canvas.height / 6),
      PLAYER_WIDTH: 30 * widthScale,
      PLAYER_HEIGHT: 50 * heightScale,
      OBSTACLE_WIDTH: 20 * widthScale,
      GRAVITY: 0.6 * heightScale,
      JUMP_FORCE: -15 * heightScale,
      GAME_SPEED: 6 * widthScale,
    };
  };

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { PLAYER_Y_START, GAME_SPEED } = getScaledValues(canvas);
    playerRef.current = { y: PLAYER_Y_START, dy: 0, onGround: true };
    obstaclesRef.current = [];
    setScore(0);
    gameSpeed.current = GAME_SPEED;
    setGameOver(false);
  }, []);
  
  const jump = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { JUMP_FORCE } = getScaledValues(canvas);
    if(gameOver) {
      resetGame();
    } else if (playerRef.current.onGround) {
      playerRef.current.dy = JUMP_FORCE;
      playerRef.current.onGround = false;
    }
  }, [gameOver, resetGame]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        jump();
      }
    };
    const handleTouch = (e: TouchEvent) => {
        e.preventDefault();
        jump();
    }
    const canvas = canvasRef.current;
    window.addEventListener('keydown', handleKeyPress);
    canvas?.addEventListener('click', jump);
    canvas?.addEventListener('touchstart', handleTouch);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      canvas?.removeEventListener('click', jump);
      canvas?.removeEventListener('touchstart', handleTouch);
    };
  }, [jump]);

  const gameLoop = useCallback(() => {
    if (gameOver) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const { PLAYER_Y_START, PLAYER_WIDTH, PLAYER_HEIGHT, OBSTACLE_WIDTH, GRAVITY } = getScaledValues(canvas);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let p = playerRef.current;
    p.dy += GRAVITY;
    p.y += p.dy;
    if (p.y >= PLAYER_Y_START) {
      p.y = PLAYER_Y_START;
      p.dy = 0;
      p.onGround = true;
    }

    ctx.fillStyle = theme === 'light' ? '#4a5a67' : '#b0b0b0';
    ctx.fillRect(50, p.y - PLAYER_HEIGHT, PLAYER_WIDTH, PLAYER_HEIGHT);

    let newObstacles = obstaclesRef.current.map(o => ({ ...o, x: o.x - gameSpeed.current }));
    if (newObstacles.length === 0 || newObstacles[newObstacles.length - 1].x < canvas.width - 200 - Math.random() * 150) {
      const height = (Math.random() > 0.5 ? 50 : 30) * (canvas.height / 300);
      newObstacles.push({ x: canvas.width, width: OBSTACLE_WIDTH, height });
    }
    obstaclesRef.current = newObstacles.filter(o => o.x > -o.width);

    ctx.fillStyle = theme === 'light' ? '#f26d7d' : '#ff8a80';
    obstaclesRef.current.forEach(o => {
        ctx.fillRect(o.x, PLAYER_Y_START - o.height, o.width, o.height);
    });

    const playerRect = { x: 50, y: p.y - PLAYER_HEIGHT, width: PLAYER_WIDTH, height: PLAYER_HEIGHT };
    for (const obs of obstaclesRef.current) {
      const obsRect = { x: obs.x, y: PLAYER_Y_START - obs.height, width: obs.width, height: obs.height };
      if (
        playerRect.x < obsRect.x + obsRect.width &&
        playerRect.x + playerRect.width > obsRect.x &&
        playerRect.y < obsRect.y + obsRect.height &&
        playerRect.y + playerRect.height > obsRect.y
      ) {
        setGameOver(true);
        setHighScore(Math.floor(score));
        return;
      }
    }

    setScore(s => {
      const newScore = s + 0.1;
      gameSpeed.current = getScaledValues(canvas).GAME_SPEED + Math.floor(newScore / 100) * (canvas.width/500);
      return newScore;
    });
    
    ctx.fillStyle = theme === 'light' ? '#4a5a67' : '#b0b0b0';
    ctx.font = `${canvas.height / 12.5}px VT323`;
    ctx.fillText(`Score: ${Math.floor(score)}`, 10, 30);

    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameOver, score, theme, setHighScore]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const handleResize = () => {
        if(canvas && canvas.parentElement) {
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
        }
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    if (!gameOver) {
        animationFrameId.current = requestAnimationFrame(gameLoop);
    } else {
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
    return () => {
        window.removeEventListener('resize', handleResize);
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
  }, [gameOver, gameLoop]);

  return (
    <div className="w-full flex items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 relative aspect-video">
      <canvas ref={canvasRef} className="w-full h-full" />
      {gameOver && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-5xl text-retro-text dark:text-dark-text">{score > 0 ? 'Game Over' : 'Endless Runner'}</h2>
          {score > 0 && <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">Score: {Math.floor(score)}</p>}
          <p className="mt-6 text-xl text-retro-text dark:text-dark-text">Tap or Press Space to Jump</p>
          <button onClick={resetGame} className="mt-4 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
            Start Game
          </button>
        </div>
      )}
    </div>
  );
};

export default EndlessRunner;