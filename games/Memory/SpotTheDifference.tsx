
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GameComponentProps } from '../../types';

type Difference = { x: number; y: number; found: boolean };
const BASE_SIZE = 300;

const scenes = [
    {
        draw: (ctx: CanvasRenderingContext2D, s: number, withDifferences: boolean) => {
            ctx.clearRect(0, 0, 300 * s, 300 * s);
            ctx.fillStyle = '#add8e6'; ctx.fillRect(0, 0, 300 * s, 300 * s); // Sky
            ctx.fillStyle = '#90ee90'; ctx.fillRect(0, 200 * s, 300 * s, 100 * s); // Ground
            ctx.fillStyle = 'yellow'; ctx.beginPath(); ctx.arc(50 * s, 50 * s, 20 * s, 0, Math.PI * 2); ctx.fill(); // Sun
            if (withDifferences) {
                ctx.fillStyle = 'orange'; ctx.beginPath(); ctx.arc(50 * s, 50 * s, 10 * s, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = 'brown'; ctx.fillRect(100 * s, 150 * s, 20 * s, 50 * s); 
                ctx.fillStyle = 'green'; ctx.beginPath(); ctx.arc(110 * s, 130 * s, 30 * s, 0, Math.PI * 2); ctx.fill(); 
                ctx.fillStyle = 'red'; ctx.fillRect(200 * s, 180 * s, 30 * s, 20 * s); 
                ctx.fillStyle = 'blue'; ctx.beginPath(); ctx.moveTo(190 * s, 180 * s); ctx.lineTo(240 * s, 180 * s); ctx.lineTo(215 * s, 150 * s); ctx.fill();
            } else {
                ctx.fillStyle = 'brown'; ctx.fillRect(105 * s, 160 * s, 20 * s, 40 * s);
                ctx.fillStyle = 'darkgreen'; ctx.beginPath(); ctx.arc(115 * s, 140 * s, 25 * s, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = 'purple'; ctx.fillRect(205 * s, 185 * s, 25 * s, 15 * s);
                ctx.fillStyle = 'orange'; ctx.beginPath(); ctx.moveTo(195 * s, 185 * s); ctx.lineTo(235 * s, 185 * s); ctx.lineTo(215 * s, 160 * s); ctx.fill();
            }
        },
        differences: [{ x: 50, y: 50 }, { x: 110, y: 130 }, { x: 105, y: 160 }, { x: 205, y: 185 }, { x: 215, y: 160 }]
    },
    {
        draw: (ctx: CanvasRenderingContext2D, s: number, withDifferences: boolean) => {
            ctx.clearRect(0, 0, 300 * s, 300 * s);
            ctx.fillStyle = '#000080'; ctx.fillRect(0, 0, 300 * s, 300 * s); // Deep sea
            ctx.fillStyle = '#D2B48C'; ctx.fillRect(0, 250*s, 300*s, 50*s); // Sand
            // Fish
            ctx.fillStyle = withDifferences ? 'orange' : 'red';
            ctx.beginPath(); ctx.ellipse(80*s, 100*s, 30*s, 15*s, 0, 0, 2 * Math.PI); ctx.fill();
            // Coral
            ctx.fillStyle = withDifferences ? 'pink' : 'purple';
            ctx.fillRect(200*s, 200*s, 10*s, 50*s);
            // Chest
            if (withDifferences) {
                ctx.fillStyle = '#8B4513'; ctx.fillRect(50*s, 230*s, 50*s, 20*s);
            }
            // Seaweed
            ctx.strokeStyle = 'green'; ctx.lineWidth = 3*s;
            ctx.beginPath(); ctx.moveTo(150*s, 250*s); ctx.bezierCurveTo(140*s, 200*s, 160*s, 150*s, 150*s, 100*s); ctx.stroke();
            if(!withDifferences) {
                 ctx.beginPath(); ctx.moveTo(170*s, 250*s); ctx.bezierCurveTo(160*s, 200*s, 180*s, 150*s, 170*s, 100*s); ctx.stroke();
            }
        },
        differences: [{ x: 80, y: 100 }, { x: 205, y: 225 }, { x: 75, y: 240 }, { x: 170, y: 175 }, { x: 250, y: 250, radius: 50 }] // Last one is empty space
    }
];


const SpotTheDifference: React.FC<GameComponentProps> = ({ highScore, setHighScore }) => {
  const canvasRef1 = useRef<HTMLCanvasElement>(null);
  const canvasRef2 = useRef<HTMLCanvasElement>(null);
  const [differences, setDifferences] = useState<Difference[]>([]);
  const [isWon, setIsWon] = useState(false);
  const [scale, setScale] = useState(1);
  const [sceneIndex, setSceneIndex] = useState(0);

  const setupGame = useCallback(() => {
    const newIndex = Math.floor(Math.random() * scenes.length);
    setSceneIndex(newIndex);
    setDifferences(scenes[newIndex].differences.map(d => ({...d, found: false})));
    setIsWon(false);
  }, []);

  useEffect(() => {
    setupGame();
  }, [setupGame]);

  const drawScene = useCallback(() => {
    const ctx1 = canvasRef1.current?.getContext('2d');
    const ctx2 = canvasRef2.current?.getContext('2d');
    if (ctx1 && ctx2) {
        scenes[sceneIndex].draw(ctx1, scale, false);
        scenes[sceneIndex].draw(ctx2, scale, true);
    }
  }, [scale, sceneIndex]);

  useEffect(() => {
    const canvases = [canvasRef1.current, canvasRef2.current];
    const parent = canvasRef1.current?.parentElement;
    if (parent && canvases.every(c => c)) {
        const resize = () => {
            const size = Math.min(parent.clientWidth / 2 - 10, parent.clientHeight - 10, 400);
            setScale(size / BASE_SIZE);
            canvases.forEach(c => {
                if (c) {
                    c.width = size;
                    c.height = size;
                }
            });
            drawScene();
        };
        resize();
        window.addEventListener('resize', resize);
        return () => window.removeEventListener('resize', resize);
    }
  }, [drawScene]);
  
  useEffect(() => {
      const ctx2 = canvasRef2.current?.getContext('2d');
      if(!ctx2) return;
      drawScene(); // Redraw base scenes
       differences.forEach(diff => {
          if(diff.found) {
              ctx2.strokeStyle = 'red'; ctx2.lineWidth = 3 * scale;
              ctx2.beginPath(); ctx2.arc(diff.x * scale, diff.y * scale, (diff as any).radius || 25 * scale, 0, Math.PI * 2); ctx2.stroke();
          }
      });
  }, [differences, scale, drawScene])

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (isWon) return;
    const canvas = canvasRef2.current; if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / scale; 
    const y = (e.clientY - rect.top) / scale;
    
    let changed = false;
    const newDifferences = differences.map(diff => {
      if (!diff.found && Math.hypot(diff.x - x, diff.y - y) < ((diff as any).radius || 25)) {
        changed = true;
        return { ...diff, found: true };
      }
      return diff;
    });

    if (changed) {
      setDifferences(newDifferences);
      const newFoundCount = newDifferences.filter(d => d.found).length;
      
      if (newFoundCount === scenes[sceneIndex].differences.length) {
        setIsWon(true);
        setHighScore(1); // Report win
      }
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 items-center justify-center p-4 relative">
      <canvas ref={canvasRef1} />
      <canvas ref={canvasRef2} onClick={handleCanvasClick} className="cursor-pointer" />
      {isWon && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            <h2 className="text-3xl sm:text-4xl text-retro-accent dark:text-dark-accent">You found them all!</h2>
            <p className="text-xl sm:text-2xl mt-2">Total Wins: {highScore + 1}</p>
            <button onClick={setupGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                Play Again
            </button>
        </div>
      )}
    </div>
  );
};

export default SpotTheDifference;
