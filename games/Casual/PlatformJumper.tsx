import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { useAppContext } from '../../context/AppContext';

const levelLayouts = [
  [ // Original
    "                          ",
    "                          ",
    "                          ",
    "     P                    ",
    "  #######                 ",
    "                          ",
    "        ####              ",
    "                          ",
    "   ##         ##          ",
    "                          ",
    " #    ####         #      ",
    " #                 #      ",
    " # # # # # # # # # #  G   ",
    " ################### #### ",
  ],
  [ // Vertical
    "            #             ",
    "            # G           ",
    "            #             ",
    "           ##             ",
    "          # #             ",
    "         #  #             ",
    "        #   #             ",
    "       #    #             ",
    "      #     #             ",
    "     #      #             ",
    "    #       #             ",
    "   #                      ",
    "  P                       ",
    "##########################",
  ],
  [ // Islands
    "                          ",
    "                          ",
    "      G                   ",
    "     ###                  ",
    "                          ",
    "            ##            ",
    "                          ",
    "       ####               ",
    "                          ",
    "   ###                    ",
    "                          ",
    "P                         ",
    "###                       ",
    "##########################",
  ],
  [ // Cave
    "##########################",
    "#P                       #",
    "# #### ##### ##### ##### #",
    "# #    #   # #   # #   # #",
    "# # ## # # # # # # # ### #",
    "# #  # # # #   # # # # # #",
    "# ## # # # ### # # # # # #",
    "#  # # # # #   # # # #   # #",
    "# ## ### ### # # ### ### #",
    "# #      # # # # # #   # #",
    "# ###### # # # # # # ### # #",
    "#        #   #   #     #G#",
    "#                        #",
    "##########################",
  ]
];


const isTouchDevice = 'ontouchstart' in window;

const PlatformJumper: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const [goal, setGoal] = useState({ x: 0, y: 0 });
  const [startTime, setStartTime] = useState(0);
  const [gameOver, setGameOver] = useState(true);
  const [gameWon, setGameWon] = useState(false);
  const [tileSize, setTileSize] = useState(24);
  const keys = useRef<{ [key: string]: boolean }>({});
  const { theme } = useAppContext();
  // Fix: Initialize useRef with null to prevent "Expected 1 arguments, but got 0" error.
  const animationFrameId = useRef<number | null>(null);
  const [levelLayout, setLevelLayout] = useState(levelLayouts[0]);
  const [loading, setLoading] = useState(false);

  const getScaledPhysics = (size: number) => ({
    GRAVITY: size * 0.033, // 0.8 / 24
    JUMP_FORCE: -size * 0.625, // -15 / 24
    MOVE_SPEED: size * 0.21, // 5 / 24
    WALL_JUMP_FORCE_X: size * 0.42, // 10 / 24
    WALL_JUMP_FORCE_Y: -size * 0.5, // -12 / 24
    WALL_SLIDE_SPEED: size * 0.083, // 2 / 24
  });

  const getTile = (x: number, y: number) => {
    const tileX = Math.floor(x / tileSize);
    const tileY = Math.floor(y / tileSize);
    return levelLayout[tileY]?.[tileX] || ' ';
  };

  const resetGame = useCallback(() => {
    setLoading(true);
    const newLevelLayout = levelLayouts[Math.floor(Math.random() * levelLayouts.length)];

    setLevelLayout(newLevelLayout);

    let playerStart = { x: 0, y: 0, vx: 0, vy: 0 };
    let goalPos = { x: 0, y: 0 };
    newLevelLayout.forEach((row, y) => {
      row.split('').forEach((char, x) => {
        if (char === 'P') playerStart = { x: x * tileSize, y: y * tileSize, vx: 0, vy: 0 };
        if (char === 'G') goalPos = { x: x * tileSize, y: y * tileSize };
      });
    });
    playerRef.current = playerStart;
    setGoal(goalPos);
    setStartTime(Date.now());
    setGameOver(false);
    setGameWon(false);
    setLoading(false);
  }, [tileSize]);
  
  const draw = useCallback(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    ctx.clearRect(0,0,canvas.width, canvas.height);

    levelLayout.forEach((row, y) => {
      row.split('').forEach((char, x) => {
        if (char === '#') {
          ctx.fillStyle = theme === 'light' ? '#4a5a67' : '#5a5a5a';
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
        }
      });
    });

    ctx.fillStyle = 'gold';
    ctx.fillRect(goal.x, goal.y, tileSize, tileSize);
    
    ctx.fillStyle = theme === 'light' ? '#f26d7d' : '#ff8a80';
    ctx.fillRect(playerRef.current.x, playerRef.current.y, tileSize, tileSize);
  }, [theme, goal, tileSize, levelLayout]);


  const gameLoop = useCallback(() => {
    if (gameOver) return;
    const canvas = canvasRef.current; if (!canvas) return;

    const { GRAVITY, JUMP_FORCE, MOVE_SPEED, WALL_JUMP_FORCE_X, WALL_JUMP_FORCE_Y, WALL_SLIDE_SPEED } = getScaledPhysics(tileSize);

    let p = playerRef.current;
    if (keys.current['ArrowLeft']) p.vx = -MOVE_SPEED;
    else if (keys.current['ArrowRight']) p.vx = MOVE_SPEED;
    else p.vx = 0;
    
    p.vy += GRAVITY;
    
    let onGround = false;
    
    p.y += p.vy;
    if (getTile(p.x, p.y + tileSize) === '#' || getTile(p.x + tileSize - 1, p.y + tileSize) === '#') {
        p.y = Math.floor((p.y + tileSize) / tileSize) * tileSize - tileSize;
        p.vy = 0;
        onGround = true;
    }
    if (getTile(p.x, p.y) === '#' || getTile(p.x + tileSize - 1, p.y) === '#') {
        p.y = (Math.floor(p.y / tileSize) + 1) * tileSize;
        p.vy = 0;
    }

    p.x += p.vx;
    let onWallDir = 0;
    if (getTile(p.x, p.y) === '#' || getTile(p.x, p.y + tileSize - 1) === '#') {
      p.x = (Math.floor(p.x / tileSize) + 1) * tileSize;
      onWallDir = -1;
    }
    if (getTile(p.x + tileSize, p.y) === '#' || getTile(p.x + tileSize, p.y + tileSize - 1) === '#') {
      p.x = Math.floor((p.x + tileSize) / tileSize) * tileSize - tileSize;
      onWallDir = 1;
    }

    if (onWallDir !== 0 && p.vy > 0) {
      p.vy = Math.min(p.vy, WALL_SLIDE_SPEED);
    }

    if (keys.current['ArrowUp'] && onWallDir !== 0) {
      p.vy = WALL_JUMP_FORCE_Y;
      p.vx = -onWallDir * WALL_JUMP_FORCE_X;
    } else if (keys.current['ArrowUp'] && onGround) {
      p.vy = JUMP_FORCE;
    }
    
    if (Math.hypot(p.x + tileSize / 2 - (goal.x + tileSize / 2), p.y + tileSize / 2 - (goal.y + tileSize / 2)) < tileSize) {
      setGameWon(true);
      setGameOver(true);
      setHighScore(Math.floor((Date.now() - startTime) / 1000));
    }

    draw();
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [gameOver, tileSize, levelLayout, goal, startTime, setHighScore, draw]);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const resize = () => {
        if (canvas.parentElement && levelLayout[0]) {
            const { clientWidth, clientHeight } = canvas.parentElement;
            const newTileSize = Math.floor(Math.min(clientWidth / levelLayout[0].length, clientHeight / levelLayout.length));
            setTileSize(newTileSize);
            canvas.width = newTileSize * levelLayout[0].length;
            canvas.height = newTileSize * levelLayout.length;
            draw();
        }
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [levelLayout, draw]);

  useEffect(() => {
    if (!gameOver && !loading) {
        animationFrameId.current = requestAnimationFrame(gameLoop);
    }
    return () => {
        if(animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
    }
  }, [gameOver, gameLoop, loading]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent, isDown: boolean) => { 
        if(e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            keys.current[e.key] = isDown; 
        }
    };
    window.addEventListener('keydown', e => handleKey(e, true));
    window.addEventListener('keyup', e => handleKey(e, false));
    return () => {
        window.removeEventListener('keydown', e => handleKey(e, true));
        window.removeEventListener('keyup', e => handleKey(e, false));
    }
  }, []);

  const DPadButton: React.FC<{ action: string, children: React.ReactNode, className?: string }> = ({ action, children, className }) => (
    <button onTouchStart={(e) => { e.preventDefault(); keys.current[action] = true; }} onTouchEnd={() => keys.current[action] = false}
        className={`w-16 h-16 bg-retro-ui/70 text-retro-ui-text text-3xl flex items-center justify-center active:scale-95 transition-transform ${className}`}>
        {children}
    </button>
  );

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50">
      <div className="relative flex-grow w-full flex items-center justify-center overflow-hidden">
        <canvas ref={canvasRef} />
        {(gameOver || loading) && (
          <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            {loading ? (
              <h2 className="text-3xl text-retro-text dark:text-dark-text animate-pulse">Generating Level...</h2>
            ) : (
              <>
                {gameWon ? (
                   <h2 className="text-4xl sm:text-5xl text-retro-text dark:text-dark-text">You Win!</h2>
                ) : (
                    <h2 className="text-4xl sm:text-5xl text-retro-text dark:text-dark-text">Start Game?</h2>
                )}
  
                {gameWon && <p className="text-2xl sm:text-3xl mt-2 text-retro-accent dark:text-dark-accent">Time: {Math.floor((Date.now() - startTime) / 1000)}s</p>}
                <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                  {gameWon || (gameOver && startTime > 0) ? 'Play Again' : 'Start'}
                </button>
              </>
            )}
          </div>
        )}
      </div>
      {isTouchDevice && !gameOver && (
          <div className="flex-shrink-0 w-full flex justify-around items-center px-4 max-w-sm py-1">
              <DPadButton action="ArrowLeft">◀</DPadButton>
              <DPadButton action="ArrowUp">▲</DPadButton>
              <DPadButton action="ArrowRight">▶</DPadButton>
          </div>
      )}
    </div>
  );
};

export default PlatformJumper;