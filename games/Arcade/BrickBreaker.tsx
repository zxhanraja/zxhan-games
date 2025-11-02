

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { useAppContext } from '../../context/AppContext';

const BRICK_ROWS = 5;
const BRICK_COLS = 8;

const BrickBreaker: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useAppContext();
  
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(true);
  const [gameWon, setGameWon] = useState(false);

  const paddleX = useRef(0);
  const ball = useRef({ x: 0, y: 0, dx: 4, dy: -4 });
  const bricksVisibility = useRef<boolean[][]>([]);
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);
  
  const BRICK_COLORS = theme === 'light' ? ['#4a5a67', '#6a7a87', '#8a9aa7'] : ['#5a5a5a', '#7a7a7a', '#9a9a9a'];

  const getScaledValues = (canvas: HTMLCanvasElement) => {
    return {
      PADDLE_WIDTH: canvas.width / 6,
      PADDLE_HEIGHT: canvas.height / 40,
      BALL_RADIUS: Math.min(canvas.width, canvas.height) / 45,
      BRICK_HEIGHT: canvas.height / 25,
    };
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    
    const { PADDLE_WIDTH, PADDLE_HEIGHT, BALL_RADIUS, BRICK_HEIGHT } = getScaledValues(canvas);
    const brickWidth = canvas.width / BRICK_COLS;

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    ctx.fillStyle = theme === 'light' ? '#4a5a67' : '#b0b0b0';
    ctx.fillRect(paddleX.current, ctx.canvas.height - PADDLE_HEIGHT, PADDLE_WIDTH, PADDLE_HEIGHT);

    ctx.beginPath();
    ctx.arc(ball.current.x, ball.current.y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = theme === 'light' ? '#f26d7d' : '#ff8a80';
    ctx.fill();
    ctx.closePath();

    bricksVisibility.current.forEach((row, r) => {
        row.forEach((visible, c) => {
            if (visible) {
                const brickX = c * brickWidth;
                const brickY = r * BRICK_HEIGHT + (canvas.height * 0.1);
                ctx.fillStyle = BRICK_COLORS[(r * BRICK_COLS + c) % BRICK_COLORS.length];
                ctx.fillRect(brickX, brickY, brickWidth, BRICK_HEIGHT);
                ctx.strokeStyle = theme === 'light' ? '#d7c7b7' : '#2a2a2a';
                ctx.strokeRect(brickX, brickY, brickWidth, BRICK_HEIGHT);
            }
        });
    });
  }, [theme, BRICK_COLORS]);

  const resetBallPosition = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const { PADDLE_HEIGHT } = getScaledValues(canvas);
    ball.current = { x: canvas.width / 2, y: canvas.height - (PADDLE_HEIGHT * 3), dx: canvas.width / 125, dy: -canvas.width / 125 };
  }, []);

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const { PADDLE_WIDTH } = getScaledValues(canvas);

    setGameOver(false);
    setGameWon(false);
    setScore(0);
    setLives(3);

    paddleX.current = (canvas.width - PADDLE_WIDTH) / 2;
    resetBallPosition();

    const newBricksVisibility: boolean[][] = [];
    for (let r = 0; r < BRICK_ROWS; r++) {
      newBricksVisibility[r] = [];
      for (let c = 0; c < BRICK_COLS; c++) {
        newBricksVisibility[r][c] = Math.random() > 0.3;
      }
    }
    
    if (newBricksVisibility.flat().every(v => !v)) {
        const midRow = Math.floor(BRICK_ROWS/2);
        const midCol = Math.floor(BRICK_COLS/2);
        newBricksVisibility[midRow][midCol] = true;
    }
    bricksVisibility.current = newBricksVisibility;
  }, [resetBallPosition]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const handleResize = () => {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
        if (!gameOver) {
            const { PADDLE_WIDTH } = getScaledValues(canvas);
            paddleX.current = (canvas.width - PADDLE_WIDTH) / 2;
        }
        draw();
    };
    handleResize(); // Initial setup
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [gameOver, draw]);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const { PADDLE_WIDTH, BALL_RADIUS, BRICK_HEIGHT } = getScaledValues(canvas);
    const brickWidth = canvas.width / BRICK_COLS;

    let b = ball.current;
    b.x += b.dx;
    b.y += b.dy;

    if (b.x + b.dx > canvas.width - BALL_RADIUS || b.x + b.dx < BALL_RADIUS) b.dx = -b.dx;
    if (b.y + b.dy < BALL_RADIUS) b.dy = -b.dy;
    else if (b.y + b.dy > canvas.height - BALL_RADIUS) {
      if (b.x > paddleX.current && b.x < paddleX.current + PADDLE_WIDTH) {
        b.dy = -b.dy;
      } else {
        setLives(prevLives => {
          const newLives = prevLives - 1;
          if (newLives === 0) {
            setGameOver(true);
            setHighScore(score);
          } else {
            resetBallPosition();
          }
          return newLives;
        });
      }
    }
    
    let bricksLeft = false;
    bricksVisibility.current.forEach((row, r) => {
        row.forEach((visible, c) => {
            if (visible) {
                const brickX = c * brickWidth;
                const brickY = r * BRICK_HEIGHT + (canvas.height * 0.1);
                if (b.x > brickX && b.x < brickX + brickWidth && b.y > brickY && b.y < brickY + BRICK_HEIGHT) {
                    b.dy = -b.dy;
                    bricksVisibility.current[r][c] = false;
                    setScore(prevScore => prevScore + 10);
                }
                if (bricksVisibility.current[r][c]) bricksLeft = true;
            }
        });
    });

    if (!bricksLeft) {
      setGameWon(true);
      setGameOver(true);
      setHighScore(score);
    }
    
    draw();
    if (!gameOver) {
        animationFrameId.current = requestAnimationFrame(gameLoop);
    }
  }, [gameOver, score, draw, setHighScore, resetBallPosition]);

  useEffect(() => {
    if (!gameOver) {
        animationFrameId.current = requestAnimationFrame(gameLoop);
    } else {
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [gameOver, gameLoop]);
  
  const updatePaddlePosition = (clientX: number) => {
    if (gameOver) return;
    const canvas = canvasRef.current; if (!canvas) return;
    const { PADDLE_WIDTH } = getScaledValues(canvas);
    const relativeX = clientX - canvas.getBoundingClientRect().left;
    paddleX.current = Math.max(0, Math.min(relativeX - PADDLE_WIDTH / 2, canvas.width - PADDLE_WIDTH));
  };
  
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => updatePaddlePosition(e.clientX);
  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    updatePaddlePosition(e.touches[0].clientX);
  };

  return (
    <div className="w-full aspect-[4/3] max-w-full flex items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 relative">
      <canvas ref={canvasRef} onMouseMove={handleMouseMove} onTouchMove={handleTouchMove} className="w-full h-full" />
      {!gameOver && (
          <div className="absolute top-2 w-full flex justify-around text-xl sm:text-2xl text-retro-text dark:text-dark-text pointer-events-none">
            <span>Lives: {lives}</span>
            <span>Score: {score}</span>
          </div>
      )}
      {gameOver && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-5xl text-retro-text dark:text-dark-text">
            {gameWon ? 'You Win!' : (score > 0 ? 'Game Over' : 'Brick Breaker')}
          </h2>
          {(score > 0 || gameWon) && <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">
            Final Score: {score}
          </p>}
          <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
            {score > 0 || gameWon ? 'Play Again' : 'Start Game'}
          </button>
        </div>
      )}
    </div>
  );
};

export default BrickBreaker;