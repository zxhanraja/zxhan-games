

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { useAppContext } from '../../context/AppContext';

const WINNING_SCORE = 5;

const Pong: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useAppContext();
  
  const playerY = useRef(0);
  const aiY = useRef(0);
  const ball = useRef({ x: 0, y: 0, dx: 5, dy: 2 });
  const [scores, setScores] = useState({ player: 0, ai: 0 });
  const [gameOver, setGameOver] = useState(true);
  const gameOverRef = useRef(gameOver);
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  useEffect(() => {
    gameOverRef.current = gameOver;
  }, [gameOver]);

  const getScaledValues = (canvas: HTMLCanvasElement) => {
    return {
      PADDLE_HEIGHT: canvas.height / 5,
      PADDLE_WIDTH: canvas.width / 60,
      BALL_RADIUS: Math.min(canvas.width, canvas.height) / 50,
      PADDLE_MARGIN: canvas.width / 80,
    };
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current; if(!canvas) return;
    const ctx = canvas.getContext('2d'); if(!ctx) return;
    
    const { PADDLE_HEIGHT, PADDLE_WIDTH, BALL_RADIUS, PADDLE_MARGIN } = getScaledValues(canvas);

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    ctx.strokeStyle = theme === 'light' ? '#4a5a67' : '#5a5a5a';
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(ctx.canvas.width / 2, 0);
    ctx.lineTo(ctx.canvas.width / 2, ctx.canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
    
    ctx.fillStyle = theme === 'light' ? '#4a5a67' : '#b0b0b0';
    ctx.fillRect(PADDLE_MARGIN, playerY.current, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillRect(ctx.canvas.width - PADDLE_MARGIN - PADDLE_WIDTH, aiY.current, PADDLE_WIDTH, PADDLE_HEIGHT);

    ctx.beginPath();
    ctx.arc(ball.current.x, ball.current.y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = theme === 'light' ? '#f26d7d' : '#ff8a80';
    ctx.fill();
    ctx.closePath();

    ctx.font = `${canvas.width / 10}px VT323`;
    ctx.fillText(scores.player.toString(), ctx.canvas.width / 2 - (canvas.width / 8), canvas.height / 8);
    ctx.fillText(scores.ai.toString(), ctx.canvas.width / 2 + (canvas.width / 16), canvas.height / 8);
  }, [theme, scores]);

  const resetBall = useCallback((direction: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    ball.current = {
      x: canvas.width / 2,
      y: canvas.height / 2,
      dx: (canvas.width / 100) * direction,
      dy: (Math.random() > 0.5 ? 1 : -1) * (canvas.height / 200),
    };
  }, []);
  
  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { PADDLE_HEIGHT } = getScaledValues(canvas);
    setGameOver(false);
    setScores({player: 0, ai: 0});
    playerY.current = (canvas.height - PADDLE_HEIGHT) / 2;
    aiY.current = (canvas.height - PADDLE_HEIGHT) / 2;
    resetBall(1);
  }, [resetBall]);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas && canvas.parentElement) {
      const resize = () => {
        if (!canvas.parentElement) return;
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
        const { PADDLE_HEIGHT } = getScaledValues(canvas);
        playerY.current = (canvas.height - PADDLE_HEIGHT) / 2;
        aiY.current = (canvas.height - PADDLE_HEIGHT) / 2;
        ball.current = { x: canvas.width / 2, y: canvas.height / 2, dx: canvas.width / 100, dy: canvas.height/200 };
        draw();
      };
      resize();
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }
  }, [draw, gameOver]);
  
  useEffect(() => {
    if (!gameOverRef.current && (scores.player >= WINNING_SCORE || scores.ai >= WINNING_SCORE)) {
      setGameOver(true);
      if(scores.player > scores.ai) {
          setHighScore(scores.player);
      }
    }
  }, [scores, setHighScore]);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || gameOverRef.current) return;
    const { PADDLE_HEIGHT, PADDLE_WIDTH, BALL_RADIUS, PADDLE_MARGIN } = getScaledValues(canvas);

    let b = ball.current;
    b.x += b.dx;
    b.y += b.dy;

    if (b.y + b.dy > canvas.height - BALL_RADIUS || b.y + b.dy < BALL_RADIUS) b.dy = -b.dy;
    
    if (b.x < PADDLE_MARGIN + PADDLE_WIDTH + BALL_RADIUS && b.dx < 0 && b.y > playerY.current && b.y < playerY.current + PADDLE_HEIGHT) {
        b.dx = -b.dx * 1.05;
    }
    
    if (b.x > canvas.width - PADDLE_MARGIN - PADDLE_WIDTH - BALL_RADIUS && b.dx > 0 && b.y > aiY.current && b.y < aiY.current + PADDLE_HEIGHT) {
        b.dx = -b.dx * 1.05;
    }

    if (b.x > canvas.width) {
        if (!gameOverRef.current) setScores(s => ({ ...s, player: s.player + 1 }));
        resetBall(-1);
    } else if (b.x < 0) {
        if (!gameOverRef.current) setScores(s => ({ ...s, ai: s.ai + 1 }));
        resetBall(1);
    }
    
    const paddleCenter = aiY.current + PADDLE_HEIGHT / 2;
    if (paddleCenter < b.y - PADDLE_HEIGHT / 4) aiY.current = Math.min(aiY.current + (canvas.height / 75), canvas.height - PADDLE_HEIGHT);
    if (paddleCenter > b.y + PADDLE_HEIGHT / 4) aiY.current = Math.max(aiY.current - (canvas.height / 75), 0);

    draw();
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [resetBall, draw]);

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

  const updatePlayerPosition = (clientY: number) => {
    if (gameOverRef.current) return;
    const canvas = canvasRef.current; if (!canvas) return;
    const { PADDLE_HEIGHT } = getScaledValues(canvas);
    const relativeY = clientY - canvas.getBoundingClientRect().top;
    playerY.current = Math.max(0, Math.min(relativeY - PADDLE_HEIGHT / 2, canvas.height - PADDLE_HEIGHT));
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => updatePlayerPosition(e.clientY);
  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    updatePlayerPosition(e.touches[0].clientY);
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 relative">
      <canvas ref={canvasRef} onMouseMove={handleMouseMove} onTouchMove={handleTouchMove} className="w-full h-full" />
      {gameOver && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
          <h2 className="text-5xl text-retro-text dark:text-dark-text">
            {scores.player === 0 && scores.ai === 0 ? 'Pong' : (scores.player >= WINNING_SCORE ? 'You Win!' : 'Game Over')}
          </h2>
          <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">
            {scores.player} - {scores.ai}
          </p>
          <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
            {scores.player === 0 && scores.ai === 0 ? 'Start Game' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
};

export default Pong;