import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { useAppContext } from '../../context/AppContext';

const isTouchDevice = 'ontouchstart' in window;

const SpaceShooter: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useAppContext();
  
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(true);
  
  const playerRef = useRef({ x: 0, y: 0 });
  const bulletsRef = useRef<{ x: number; y: number }[]>([]);
  const enemiesRef = useRef<{ x: number; y: number; type: number }[]>([]);
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);
  const lastShootTime = useRef(0);

  const PLAYER_COLOR = theme === 'light' ? '#4a5a67' : '#b0b0b0';
  const BULLET_COLOR = theme === 'light' ? '#f26d7d' : '#ff8a80';
  const ENEMY_COLORS = theme === 'light' ? ['#4caf50', '#f9a825'] : ['#81c784', '#fdd835'];

  const getScaledValues = (canvas: HTMLCanvasElement) => {
    const scale = canvas.width / 500; // Base width assumption
    return {
      PLAYER_WIDTH: 30 * scale,
      PLAYER_HEIGHT: 20 * scale,
      BULLET_WIDTH: 5 * scale,
      BULLET_HEIGHT: 10 * scale,
      ENEMY_WIDTH: 30 * scale,
      ENEMY_HEIGHT: 20 * scale,
      PLAYER_SPEED: 5 * scale,
      BULLET_SPEED: 7 * scale,
      ENEMY_Y_SPEED: 0.2 * scale,
    };
  };
  
  const spawnEnemies = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const { ENEMY_WIDTH } = getScaledValues(canvas);
    const initialEnemies = [];
    const numEnemies = 18 + Math.floor(Math.random() * 12); // 18 to 29 enemies
    for (let i = 0; i < numEnemies; i++) {
        initialEnemies.push({
            x: Math.random() * (canvas.width - ENEMY_WIDTH),
            y: (Math.random() * 100 + 20) * (canvas.width / 500),
            type: Math.floor(Math.random() * 2)
        });
    }
    enemiesRef.current = initialEnemies;
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const { PLAYER_WIDTH, PLAYER_HEIGHT, BULLET_WIDTH, BULLET_HEIGHT, ENEMY_WIDTH, ENEMY_HEIGHT } = getScaledValues(canvas);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = PLAYER_COLOR;
    ctx.fillRect(playerRef.current.x, playerRef.current.y, PLAYER_WIDTH, PLAYER_HEIGHT);

    ctx.fillStyle = BULLET_COLOR;
    bulletsRef.current.forEach(b => ctx.fillRect(b.x - BULLET_WIDTH / 2, b.y, BULLET_WIDTH, BULLET_HEIGHT));

    enemiesRef.current.forEach(e => {
      ctx.fillStyle = ENEMY_COLORS[e.type];
      ctx.fillRect(e.x, e.y, ENEMY_WIDTH, ENEMY_HEIGHT);
    });
  }, [PLAYER_COLOR, BULLET_COLOR, ENEMY_COLORS]);
  
  const resetGame = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const { PLAYER_WIDTH, PLAYER_HEIGHT } = getScaledValues(canvas);
    playerRef.current = { x: canvas.width / 2 - PLAYER_WIDTH / 2, y: canvas.height - PLAYER_HEIGHT * 2 };
    bulletsRef.current = [];
    spawnEnemies();
    setScore(0);
    setGameOver(false);
  }, [spawnEnemies]);

   useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const parent = canvas.parentElement;
      if (parent) {
        const resize = () => {
          canvas.width = parent.clientWidth;
          canvas.height = parent.clientHeight;
          const { PLAYER_WIDTH, PLAYER_HEIGHT } = getScaledValues(canvas);
          playerRef.current = { x: canvas.width / 2 - PLAYER_WIDTH / 2, y: canvas.height - PLAYER_HEIGHT * 2 };
          draw();
        };
        resize();
        window.addEventListener('resize', resize);
        return () => window.removeEventListener('resize', resize);
      }
    }
  }, [draw]);

  const shoot = useCallback(() => {
      const now = Date.now();
      if(now - lastShootTime.current > 300) { // 300ms cooldown
          const canvas = canvasRef.current; if (!canvas) return;
          const { PLAYER_WIDTH } = getScaledValues(canvas);
          bulletsRef.current.push({ x: playerRef.current.x + PLAYER_WIDTH / 2, y: playerRef.current.y });
          lastShootTime.current = now;
      }
  }, []);
  
  const gameLoop = useCallback(() => {
    if (gameOver) return;
    const canvas = canvasRef.current; if (!canvas) return;
    const { PLAYER_WIDTH, PLAYER_HEIGHT, ENEMY_WIDTH, ENEMY_HEIGHT, PLAYER_SPEED, BULLET_SPEED, ENEMY_Y_SPEED } = getScaledValues(canvas);

    // Player Movement
    if (keysPressed.current['ArrowLeft']) playerRef.current.x -= PLAYER_SPEED;
    if (keysPressed.current['ArrowRight']) playerRef.current.x += PLAYER_SPEED;
    playerRef.current.x = Math.max(0, Math.min(canvas.width - PLAYER_WIDTH, playerRef.current.x));
    
    // Shoot
    if (keysPressed.current[' '] || keysPressed.current['ArrowUp']) {
        shoot();
    }

    // Bullets Movement
    bulletsRef.current = bulletsRef.current
        .map(b => ({ ...b, y: b.y - BULLET_SPEED }))
        .filter(b => b.y > 0);
    
    // Enemies Movement
    enemiesRef.current.forEach(e => {
        e.y += ENEMY_Y_SPEED;
        if (e.y > canvas.height) {
            setGameOver(true);
            setHighScore(score);
        }
    });

    // Collision detection
    for (let i = bulletsRef.current.length - 1; i >= 0; i--) {
        const b = bulletsRef.current[i];
        for (let j = enemiesRef.current.length - 1; j >= 0; j--) {
            const e = enemiesRef.current[j];
            if (b.x > e.x && b.x < e.x + ENEMY_WIDTH && b.y > e.y && b.y < e.y + ENEMY_HEIGHT) {
                bulletsRef.current.splice(i, 1);
                enemiesRef.current.splice(j, 1);
                setScore(s => s + 10);
                break;
            }
        }
    }
    
    // Player collision with enemy
    for (const e of enemiesRef.current) {
        if (
            playerRef.current.x < e.x + ENEMY_WIDTH &&
            playerRef.current.x + PLAYER_WIDTH > e.x &&
            playerRef.current.y < e.y + ENEMY_HEIGHT &&
            playerRef.current.y + PLAYER_HEIGHT > e.y
        ) {
            setGameOver(true);
            setHighScore(score);
            return;
        }
    }
    
    // Respawn enemies if all are destroyed
    if (enemiesRef.current.length === 0) {
        spawnEnemies();
    }

    draw();
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameOver, score, draw, setHighScore, shoot, spawnEnemies]);

  useEffect(() => {
    if (!gameOver) {
        animationFrameId.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    };
  }, [gameOver, gameLoop]);
  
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

  const DPadButton: React.FC<{ action: string, children: React.ReactNode, className?: string }> = ({ action, children, className }) => (
    <button onTouchStart={(e) => { e.preventDefault(); keysPressed.current[action] = true; }} onTouchEnd={() => keysPressed.current[action] = false}
        className={`w-16 h-16 sm:w-20 sm:h-20 bg-retro-ui/70 dark:bg-dark-ui/70 text-retro-ui-text dark:text-dark-ui-text text-3xl flex items-center justify-center active:scale-95 transition-transform ${className}`}>
        {children}
    </button>
  );

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-black/50">
       <div className="relative flex-grow w-full flex items-center justify-center overflow-hidden">
        <canvas ref={canvasRef} className="max-w-full max-h-full" />
        {!gameOver && (
            <div className="absolute top-2 left-2 text-xl sm:text-2xl text-white">
              Score: {score}
            </div>
        )}
        {gameOver && (
          <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            <h2 className="text-5xl text-retro-text dark:text-dark-text">
              {score > 0 ? 'Game Over' : 'Space Shooter'}
            </h2>
            {score > 0 && <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">
              Final Score: {score}
            </p>}
            <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
              {score > 0 ? 'Play Again' : 'Start Game'}
            </button>
          </div>
        )}
      </div>
      {isTouchDevice && !gameOver && (
          <div className="flex-shrink-0 w-full flex justify-between px-4 max-w-md mx-auto py-1 items-center">
              <DPadButton action="ArrowLeft">◀</DPadButton>
              <button onTouchStart={(e) => { e.preventDefault(); shoot(); }} className="w-20 h-20 bg-red-500/70 text-white text-2xl rounded-full">FIRE</button>
              <DPadButton action="ArrowRight">▶</DPadButton>
          </div>
      )}
    </div>
  );
};

export default SpaceShooter;