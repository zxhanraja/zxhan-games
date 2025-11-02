import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';

const BASE_WIDTH = 400;
const BASE_HEIGHT = 400;

const BouncingBall: React.FC<GameComponentProps> = ({ highScore, setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ballRef = useRef({ x: 50, y: 20, vx: 0, vy: 0 });
  const [platforms, setPlatforms] = useState([
    { x: 100, y: 100, width: 80, angle: Math.PI / 6 },
    { x: 250, y: 200, width: 80, angle: -Math.PI / 6 },
    { x: 150, y: 300, width: 80, angle: Math.PI / 4 },
  ]);
  const [gameState, setGameState] = useState<'start'|'playing'|'won'|'lost'>('start');
  const animationFrameId = useRef<number | null>(null);
  const [scale, setScale] = useState(1);

  const resetGame = useCallback(() => {
    ballRef.current = { x: 50 * scale, y: 20 * scale, vx: 0, vy: 0 };
    const newPlatforms = [];
    const numPlatforms = 3 + Math.floor(Math.random() * 3); // 3 to 5 platforms
    for (let i = 0; i < numPlatforms; i++) {
        newPlatforms.push({
            x: 50 + Math.random() * (BASE_WIDTH - 150),
            y: 80 + i * ((BASE_HEIGHT - 150) / numPlatforms),
            width: 80 + Math.random() * 20,
            angle: (Math.random() - 0.5) * Math.PI / 3,
        });
    }
    setPlatforms(newPlatforms);
    setGameState('playing');
  }, [scale]);

  const handleCanvasClick = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (gameState !== 'playing') return;

    if ('touches' in e) {
        e.preventDefault();
    }

    const canvas = canvasRef.current; if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const pos = 'touches' in e ? e.touches[0] : e;
    const clickX = pos.clientX - rect.left;
    const clickY = pos.clientY - rect.top;

    setPlatforms(prevPlatforms => {
        let platformClicked = false;
        const newPlatforms = prevPlatforms.map(p => {
            if (platformClicked) return p;

            const dx = clickX - (p.x * scale);
            const dy = clickY - (p.y * scale);
            
            const rotatedX = dx * Math.cos(-p.angle) - dy * Math.sin(-p.angle);
            const rotatedY = dx * Math.sin(-p.angle) + dy * Math.cos(-p.angle);

            if (rotatedX >= 0 && rotatedX <= p.width * scale && rotatedY >= -5 * scale && rotatedY <= 5 * scale) {
                platformClicked = true;
                return { ...p, angle: p.angle + 15 * (Math.PI / 180) };
            }
            return p;
        });
        return platformClicked ? newPlatforms : prevPlatforms;
    });
  }, [gameState, scale]);

  const gameLoop = useCallback(() => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let b = ballRef.current;
    b.vy += 0.2 * scale;
    b.x += b.vx;
    b.y += b.vy;

    const ballRadius = 10 * scale;

    platforms.forEach(p => {
        const platformHalfHeight = 5 * scale;
        const platformWidth = p.width * scale;

        // Translate ball to platform's local coordinate system
        const dx = b.x - (p.x * scale);
        const dy = b.y - (p.y * scale);
        const rotatedX = dx * Math.cos(-p.angle) - dy * Math.sin(-p.angle);
        const rotatedY = dx * Math.sin(-p.angle) + dy * Math.cos(-p.angle);

        // Find closest point on the unrotated platform AABB to the ball's center
        const closestX = Math.max(0, Math.min(rotatedX, platformWidth));
        const closestY = Math.max(-platformHalfHeight, Math.min(rotatedY, platformHalfHeight));

        const distanceX = rotatedX - closestX;
        const distanceY = rotatedY - closestY;
        const distance = Math.hypot(distanceX, distanceY);

        if (distance < ballRadius) {
            const overlap = ballRadius - distance;
            
            let normalX = distanceX / distance;
            let normalY = distanceY / distance;
            if (distance === 0) { // Ball center is inside, push out along shortest axis
                const overlapX = rotatedX > platformWidth/2 ? rotatedX - platformWidth : rotatedX;
                const overlapY = rotatedY > 0 ? rotatedY - platformHalfHeight : rotatedY + platformHalfHeight;
                if(Math.abs(overlapX) < Math.abs(overlapY)) { normalX = Math.sign(overlapX); normalY = 0; }
                else { normalX = 0; normalY = Math.sign(overlapY); }
            }

            // Rotate normal back to world space
            const worldNormalX = normalX * Math.cos(p.angle) - normalY * Math.sin(p.angle);
            const worldNormalY = normalX * Math.sin(p.angle) + normalY * Math.cos(p.angle);

            // Reflect velocity
            const dot = b.vx * worldNormalX + b.vy * worldNormalY;
            if (dot < 0) { // only bounce if moving towards the platform
              const bounciness = 0.8;
              b.vx -= (1 + bounciness) * dot * worldNormalX;
              b.vy -= (1 + bounciness) * dot * worldNormalY;
            }

            // Push ball out of platform to avoid sinking
            b.x += worldNormalX * overlap;
            b.y += worldNormalY * overlap;
        }
    });

    if (b.y > canvas.height) {
        if (b.x > 300 * scale && b.x < 400 * scale) { 
            setGameState('won');
            setHighScore(1); // Report win
        } else {
            setGameState('lost');
        }
        return;
    }

    // Draw
    ctx.fillStyle = 'blue'; platforms.forEach(p => {
        ctx.save(); ctx.translate(p.x * scale, p.y * scale); ctx.rotate(p.angle);
        ctx.fillRect(0, -5 * scale, p.width * scale, 10 * scale); ctx.restore();
    });
    ctx.fillStyle = 'red'; ctx.beginPath(); ctx.arc(b.x, b.y, 10 * scale, 0, 2*Math.PI); ctx.fill();
    ctx.fillStyle = 'green'; ctx.fillRect(300 * scale, canvas.height-20*scale, 100 * scale, 20 * scale); // Goal
    
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameState, platforms, setHighScore, scale]);

  useEffect(() => {
    const canvas = canvasRef.current; if (canvas) { 
        const resize = () => {
            const { clientWidth, clientHeight } = canvas.parentElement!;
            const aspectRatio = BASE_WIDTH / BASE_HEIGHT;
            let newWidth = clientWidth;
            let newHeight = clientWidth / aspectRatio;
            if(newHeight > clientHeight) {
                newHeight = clientHeight;
                newWidth = newHeight * aspectRatio;
            }
            canvas.width = newWidth; canvas.height = newHeight;
            setScale(newWidth / BASE_WIDTH);
        };
        resize();
        window.addEventListener('resize', resize);
        
        if (gameState === 'playing') {
            animationFrameId.current = requestAnimationFrame(gameLoop);
        } else {
            if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        }
        return () => {
            window.removeEventListener('resize', resize);
            if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        }
    }
  }, [gameState, gameLoop]);
  
  return (
    <div className="w-full h-full relative flex items-center justify-center">
        <canvas ref={canvasRef} onClick={handleCanvasClick} onTouchStart={handleCanvasClick} className="max-w-full max-h-full" />
        {gameState !== 'playing' && (
            <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                <h2 className="text-5xl">{
                    gameState === 'start' ? 'Bouncing Ball' :
                    gameState === 'won' ? 'You Win!' : 'Game Over'
                }</h2>
                <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl">
                    {gameState === 'start' ? 'Start Game' : 'Play Again'}
                </button>
            </div>
        )}
    </div>
  );
};

export default BouncingBall;