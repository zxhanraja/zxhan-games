import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { useAppContext } from '../../context/AppContext';

const JUMP_FORCE = -10;
const GRAVITY = 0.5;

type Obstacle = {
  x: number;
  speed: number;
  type: 'ground' | 'flying' | 'spikes';
  height: number;
  y?: number;
  maxHeight?: number;
  growth?: number;
};

const JumpingCube: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [player, setPlayer] = useState({ y: 250, vy: 0 });
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(true);
  const { theme } = useAppContext();
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);
  const playerYStart = useRef(250);

  const resetGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) playerYStart.current = canvas.height * 0.8;
    setPlayer({ y: playerYStart.current, vy: 0 }); 
    setObstacles([]);
    setScore(0); 
    setGameOver(false);
  }, []);

  const jump = useCallback(() => {
    if (gameOver) {
      resetGame();
    } else if (player.y === playerYStart.current) {
      const canvas = canvasRef.current;
      if (canvas) {
        const scaledJump = JUMP_FORCE * (canvas.height / 300);
        setPlayer(p => ({ ...p, vy: scaledJump }));
      }
    }
  }, [gameOver, player.y, resetGame]);

  useEffect(() => {
    const handleInteraction = (e: Event) => {
        e.preventDefault();
        jump();
    };

    window.addEventListener('keydown', handleInteraction); 
    const canvas = canvasRef.current;
    if (canvas) {
        canvas.addEventListener('click', handleInteraction);
        canvas.addEventListener('touchstart', handleInteraction);
    }
    return () => { 
        window.removeEventListener('keydown', handleInteraction);
        if (canvas) {
            canvas.removeEventListener('click', handleInteraction);
            canvas.removeEventListener('touchstart', handleInteraction);
        }
    };
  }, [jump]);

  const gameLoop = useCallback(() => {
    if (gameOver) return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const scale = canvas.height / 300;
    const groundY = canvas.height * 0.8;
    const playerSize = canvas.width / 16;
    const playerX = canvas.width / 10;
    const obstacleWidth = canvas.width / 25;
    const gameSpeed = canvas.width / 125;
    const scaledGravity = GRAVITY * scale;

    // Player
    let newPlayer = { ...player };
    newPlayer.vy += scaledGravity;
    newPlayer.y += newPlayer.vy;
    if (newPlayer.y >= groundY) { newPlayer.y = groundY; newPlayer.vy = 0; }
    setPlayer(newPlayer);
    ctx.fillStyle = theme === 'light' ? '#f26d7d' : '#ff8a80'; 
    ctx.fillRect(playerX, newPlayer.y - playerSize, playerSize, playerSize);

    // Obstacles
    let newObstacles = obstacles.map(o => {
        const newO = { ...o, x: o.x - o.speed };
        if (newO.type === 'spikes') {
            newO.height += newO.growth! * (gameSpeed / 4);
            if (newO.height >= newO.maxHeight!) {
                newO.height = newO.maxHeight!;
                newO.growth = -1;
            }
            if (newO.height <= obstacleWidth / 2) {
                newO.height = obstacleWidth / 2;
                newO.growth = 1;
            }
        }
        return newO;
    }).filter(o => o.x > -obstacleWidth);

    if (newObstacles.length < 5 && (newObstacles.length === 0 || newObstacles[newObstacles.length - 1].x < canvas.width - (canvas.width / 2.5 + Math.random() * canvas.width / 5)) ) {
        const difficultyFactor = Math.min(score / 1000, 1);
        const speed = gameSpeed * (1 + difficultyFactor * 0.5 + Math.random() * 0.4);
        const typeDecision = Math.random();

        if (score > 500 && typeDecision < 0.33) {
            const maxHeight = obstacleWidth * (1.5 + difficultyFactor * 1.5);
            newObstacles.push({ 
                x: canvas.width, type: 'spikes', height: obstacleWidth,
                maxHeight: maxHeight, growth: 1, speed 
            });
        } else if (score > 200 && typeDecision < 0.66) {
            const height = playerSize * (0.8 + Math.random() * 0.8);
            const y = groundY - playerSize * (0.5 + Math.random() * 1.5);
            newObstacles.push({ 
                x: canvas.width, type: 'flying', y: y, height, speed
            });
        } else {
            const height = obstacleWidth * (0.75 + Math.random() * (1.25 + difficultyFactor * 1.5));
            newObstacles.push({ 
                x: canvas.width, type: 'ground', height, speed 
            });
        }
    }
    setObstacles(newObstacles);

    // Drawing obstacles
    ctx.fillStyle = theme === 'light' ? '#4a5a67' : '#b0b0b0';
    newObstacles.forEach(o => {
        switch (o.type) {
            case 'ground':
                ctx.fillRect(o.x, groundY - o.height, obstacleWidth, o.height);
                break;
            case 'flying':
                ctx.fillRect(o.x, o.y!, obstacleWidth, o.height);
                break;
            case 'spikes':
                ctx.beginPath();
                ctx.moveTo(o.x, groundY);
                ctx.lineTo(o.x + obstacleWidth / 2, groundY - o.height);
                ctx.lineTo(o.x + obstacleWidth, groundY);
                ctx.closePath();
                ctx.fill();
                break;
        }
    });
    
    // Collision
    const playerRect = { x: playerX, y: newPlayer.y - playerSize, width: playerSize, height: playerSize };
    for (const obs of newObstacles) {
        let obsRect;
        if (obs.type === 'flying') {
            obsRect = { x: obs.x, y: obs.y!, width: obstacleWidth, height: obs.height };
        } else { // ground and spikes
            obsRect = { x: obs.x, y: groundY - obs.height, width: obstacleWidth, height: obs.height };
        }

        if (playerRect.x < obsRect.x + obsRect.width &&
            playerRect.x + playerRect.width > obsRect.x &&
            playerRect.y < obsRect.y + obsRect.height &&
            playerRect.y + playerRect.height > obsRect.y)
        {
            setGameOver(true); setHighScore(score);
            return;
        }
    }
    
    setScore(s => s + 1);
    
    ctx.fillStyle = theme === 'light' ? '#4a5a67' : '#b0b0b0';
    ctx.font = '24px VT323';
    ctx.fillText(`Score: ${score}`, 10, 30);
    
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameOver, player, obstacles, score, setHighScore, theme]);
  
  useEffect(() => {
    const canvas = canvasRef.current; 
    if (canvas) { 
      const resize = () => {
        canvas.width = canvas.parentElement!.clientWidth;
        canvas.height = canvas.parentElement!.clientHeight;
        playerYStart.current = canvas.height * 0.8;
      };
      resize();
      window.addEventListener('resize', resize);

      if (!gameOver) {
          animationFrameId.current = requestAnimationFrame(gameLoop);
      }
      return () => {
          window.removeEventListener('resize', resize);
          if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      }
    }
  }, [gameOver, gameLoop]);
  
  return (
    <div className="w-full aspect-[5/3] relative flex items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50">
        <canvas ref={canvasRef} className="w-full h-full" />
        {gameOver && (
            <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                <h2 className="text-5xl text-retro-text dark:text-dark-text">{score > 0 ? 'Game Over' : 'Jumping Cube'}</h2>
                {score > 0 && <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">Score: {score}</p>}
                <p className="mt-6 text-xl text-retro-text dark:text-dark-text">Tap or Press Space to Jump</p>
                <button onClick={resetGame} className="mt-4 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                    {score > 0 ? 'Play Again' : 'Start Game'}
                </button>
            </div>
        )}
    </div>
  );
};

export default JumpingCube;