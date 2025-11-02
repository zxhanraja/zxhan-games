

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

type Enemy = { id: number; x: number; y: number; pathIndex: number; health: number };
type Tower = { x: number; y: number; range: number; fireRate: number; lastFired: number };
type Projectile = { x: number; y: number; targetId: number, dx: number, dy: number };

const TOWER_COST = 20;
const BASE_WIDTH = 600;
const BASE_HEIGHT = 400;

const FALLBACK_PATH = [ { x: 0, y: 100 }, { x: 200, y: 100 }, { x: 200, y: 300 }, { x: 400, y: 300 }, { x: 400, y: 50 }, { x: 600, y: 50 }];

const TowerDefense: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const enemiesRef = useRef<Enemy[]>([]);
  const towersRef = useRef<Tower[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const [wave, setWave] = useState(0);
  const [money, setMoney] = useState(60);
  const [lives, setLives] = useState(10);
  const [gameState, setGameState] = useState<'start' | 'playing' | 'end'>('start');
  const [score, setScore] = useState(0);
  const [scale, setScale] = useState(1);
  const [path, setPath] = useState(FALLBACK_PATH);
  const [loading, setLoading] = useState(false);
  
  const towerSlots = [{x: 100, y: 150}, {x: 300, y: 250}, {x: 300, y: 150}, {x: 500, y: 100}];
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);

  const startNextWave = useCallback(() => {
    setWave(w => {
        const newWave = w + 1;
        const numEnemies = newWave * 5;
        const newEnemies: Enemy[] = [];
        for (let i = 0; i < numEnemies; i++) {
            newEnemies.push({ id: Date.now() + i, x: path[0].x * scale -i * 30 * scale, y: path[0].y * scale, pathIndex: 0, health: newWave * 30 });
        }
        enemiesRef.current = [...enemiesRef.current, ...newEnemies];
        return newWave;
    });
  }, [scale, path]);
  
  const resetGame = useCallback(() => {
    setLoading(true);
    setGameState('start');
    setPath(FALLBACK_PATH);

    towersRef.current = [];
    enemiesRef.current = [];
    projectilesRef.current = [];
    setWave(0);
    setMoney(60);
    setLives(10);
    setScore(0);
    setGameState('playing');
    setLoading(false);
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw Path
    if (path.length > 0) {
        ctx.strokeStyle = 'gray'; ctx.lineWidth = 20 * scale;
        ctx.beginPath();
        ctx.moveTo(path[0].x * scale, path[0].y * scale);
        for (let i = 1; i < path.length; i++) {
            ctx.lineTo(path[i].x * scale, path[i].y * scale);
        }
        ctx.stroke();
    }

    // Draw Tower Slots
    towerSlots.forEach(s => {
        ctx.fillStyle = 'rgba(0,255,0,0.2)';
        ctx.beginPath();
        ctx.arc(s.x * scale, s.y * scale, 15 * scale, 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw Towers
    towersRef.current.forEach(t => {
        ctx.fillStyle = 'blue';
        ctx.beginPath();
        ctx.arc(t.x * scale, t.y * scale, 10 * scale, 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw Enemies
    enemiesRef.current.forEach(e => {
        ctx.fillStyle = 'red';
        ctx.beginPath();
        ctx.arc(e.x, e.y, 10 * scale, 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw Projectiles
    projectilesRef.current.forEach(p => {
        ctx.fillStyle = 'yellow';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 * scale, 0, Math.PI * 2);
        ctx.fill();
    });
  }, [scale, path]);

  const gameLoop = useCallback(() => {
    if (gameState !== 'playing' || !canvasRef.current || path.length === 0) return;
    
    let livesLost = 0;
    enemiesRef.current = enemiesRef.current.filter(e => {
        if (e.pathIndex < path.length - 1) {
            const target = path[e.pathIndex + 1];
            const dx = target.x * scale - e.x;
            const dy = target.y * scale - e.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 2 * scale) {
                e.pathIndex++;
            } else {
                e.x += (dx / dist) * 1 * scale;
                e.y += (dy / dist) * 1 * scale;
            }
            return true;
        } else {
            livesLost++;
            return false;
        }
    });

    if (livesLost > 0) {
        setLives(l => l - livesLost);
    }

    towersRef.current.forEach(t => {
        if (Date.now() - t.lastFired > t.fireRate) {
            const target = enemiesRef.current.find(e => Math.hypot(e.x - t.x * scale, e.y - t.y * scale) < t.range * scale);
            if(target) {
                const dx = target.x - t.x * scale;
                const dy = target.y - t.y * scale;
                const dist = Math.hypot(dx, dy);
                projectilesRef.current.push({x: t.x * scale, y: t.y * scale, targetId: target.id, dx: dx/dist * 5 * scale, dy: dy/dist * 5 * scale});
                t.lastFired = Date.now();
            }
        }
    });

    projectilesRef.current = projectilesRef.current.map(p => ({ ...p, x: p.x + p.dx, y: p.y + p.dy })).filter(p => p.x > 0 && p.x < canvasRef.current!.width && p.y > 0 && p.y < canvasRef.current!.height);
    
    for (let i = projectilesRef.current.length - 1; i >= 0; i--) {
        const p = projectilesRef.current[i];
        for (let j = enemiesRef.current.length - 1; j >= 0; j--) {
            const e = enemiesRef.current[j];
            if (Math.hypot(p.x - e.x, p.y - e.y) < 10 * scale) {
                e.health -= 20;
                projectilesRef.current.splice(i, 1);
                if (e.health <= 0) {
                    enemiesRef.current.splice(j, 1);
                    setMoney(m => m + 5);
                    setScore(s => {
                        const newScore = s + 10;
                        setHighScore(newScore);
                        return newScore;
                    });
                }
                break;
            }
        }
    }
    
    draw();
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameState, scale, draw, setHighScore, path]);

  useEffect(() => {
    if (lives <= 0 && gameState === 'playing') {
        setGameState('end');
    }
  }, [lives, gameState]);

  useEffect(() => {
    if (gameState === 'playing' && enemiesRef.current.length === 0) {
        startNextWave();
    }
  }, [gameState, wave, startNextWave]);

  const handleCanvasClick = (e: React.MouseEvent) => {
    const canvas = canvasRef.current; if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    towerSlots.forEach(s => {
        if (Math.hypot(x - s.x * scale, y - s.y * scale) < 15 * scale) {
            if (money >= TOWER_COST && !towersRef.current.some(t => t.x === s.x && t.y === s.y)) {
                towersRef.current.push({x: s.x, y: s.y, range: 100, fireRate: 1000, lastFired: 0});
                setMoney(m => m - TOWER_COST);
            }
        }
    });
  }

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const resize = () => {
        const { clientWidth, clientHeight } = canvas.parentElement!;
        const aspectRatio = BASE_WIDTH / BASE_HEIGHT;
        let newWidth = clientWidth;
        let newHeight = clientWidth / aspectRatio;
        if (newHeight > clientHeight) {
            newHeight = clientHeight;
            newWidth = newHeight * aspectRatio;
        }
        canvas.width = newWidth;
        canvas.height = newHeight;
        setScale(newWidth / BASE_WIDTH);
    }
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
    }
  }, [gameState, gameLoop, draw]);
  
  return (
    <div className="w-full h-full relative flex items-center justify-center bg-green-200 dark:bg-green-900">
        <canvas ref={canvasRef} onClick={handleCanvasClick} className="max-w-full max-h-full" />
        <div className="absolute top-2 w-full flex justify-around text-xl sm:text-2xl text-retro-text dark:text-dark-text pointer-events-none">
            <span>Wave: {wave}</span>
            <span>Money: ${money}</span>
            <span>Lives: {lives}</span>
        </div>
        {(gameState !== 'playing' || loading) && (
            <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                {loading ? (
                   <h2 className="text-3xl text-retro-text dark:text-dark-text animate-pulse">Generating unique level...</h2>
                ) : (
                  <>
                    <h2 className="text-4xl sm:text-5xl">{gameState === 'start' ? 'Tower Defense' : 'Game Over'}</h2>
                    {gameState === 'end' && <p className="text-2xl sm:text-3xl mt-2">You survived to wave {wave}</p>}
                    <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl">
                        {gameState === 'start' ? 'Start Game' : 'Play Again'}
                    </button>
                  </>
                )}
            </div>
        )}
    </div>
  );
};

export default TowerDefense;