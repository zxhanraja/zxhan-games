import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameComponentProps } from '../../types';

const isTouchDevice = 'ontouchstart' in window;

const MazeRunner: React.FC<GameComponentProps> = ({ highScore, setHighScore }) => {
  const [maze, setMaze] = useState<number[][]>([]);
  const [player, setPlayer] = useState({ x: 1, y: 1 });
  const [isWon, setIsWon] = useState(false);
  const [tileSize, setTileSize] = useState(25);
  const containerRef = useRef<HTMLDivElement>(null);

  const generateMaze = useCallback(() => {
    const difficulty = Math.min(5, Math.floor(highScore / 2));
    const COLS = 15 + difficulty * 2;
    const ROWS = 11 + difficulty * 2;

    const newMaze = Array(ROWS).fill(0).map(() => Array(COLS).fill(1)); // 1 is wall
    const stack = [{ x: 1, y: 1 }];
    newMaze[1][1] = 0; // 0 is path
    while (stack.length > 0) {
      const curr = stack[stack.length - 1];
      const neighbors = [];
      if (curr.x > 1 && newMaze[curr.y][curr.x - 2] === 1) neighbors.push({ x: curr.x - 2, y: curr.y, wall: { x: curr.x - 1, y: curr.y } });
      if (curr.x < COLS - 2 && newMaze[curr.y][curr.x + 2] === 1) neighbors.push({ x: curr.x + 2, y: curr.y, wall: { x: curr.x + 1, y: curr.y } });
      if (curr.y > 1 && newMaze[curr.y - 2][curr.x] === 1) neighbors.push({ x: curr.x, y: curr.y - 2, wall: { x: curr.x, y: curr.y - 1 } });
      if (curr.y < ROWS - 2 && newMaze[curr.y + 2][curr.x] === 1) neighbors.push({ x: curr.x, y: curr.y + 2, wall: { x: curr.x, y: curr.y + 1 } });

      if (neighbors.length > 0) {
        const next = neighbors[Math.floor(Math.random() * neighbors.length)];
        newMaze[next.wall.y][next.wall.x] = 0;
        newMaze[next.y][next.x] = 0;
        stack.push(next);
      } else {
        stack.pop();
      }
    }
    setMaze(newMaze);
    setPlayer({x:1, y:1});
    setIsWon(false);
  }, [highScore]);
  
  useEffect(() => {
    const container = containerRef.current;
    if (container && maze.length > 0) {
      const COLS = maze[0].length;
      const ROWS = maze.length;
      const resize = () => {
        const width = container.clientWidth;
        const height = container.clientHeight;
        const availableHeight = isTouchDevice ? height - 180 : height; // Reserve space for D-pad
        const newTileSize = Math.floor(Math.min(width / COLS, availableHeight / ROWS));
        setTileSize(newTileSize);
      };
      resize();
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }
  }, [maze]);

  useEffect(() => { generateMaze() }, [generateMaze]);

  const movePlayer = useCallback((dx: number, dy: number) => {
    if (isWon || maze.length === 0) return;
    const COLS = maze[0].length;
    const ROWS = maze.length;
    setPlayer(p => {
        const newPlayer = { x: p.x + dx, y: p.y + dy };
        if (maze[newPlayer.y] && maze[newPlayer.y][newPlayer.x] === 0) {
            if (newPlayer.x === COLS - 2 && newPlayer.y === ROWS - 2) {
              setIsWon(true);
              setHighScore(1);
            }
            return newPlayer;
        }
        return p;
    });
  }, [isWon, maze, setHighScore]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    e.preventDefault();
    if (e.key === 'ArrowUp') movePlayer(0, -1);
    if (e.key === 'ArrowDown') movePlayer(0, 1);
    if (e.key === 'ArrowLeft') movePlayer(-1, 0);
    if (e.key === 'ArrowRight') movePlayer(1, 0);
  }, [movePlayer]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
  
  const DPadButton: React.FC<{ dx: number, dy: number, children: React.ReactNode, className?: string }> = ({ dx, dy, children, className }) => (
    <button onTouchStart={(e) => { e.preventDefault(); movePlayer(dx, dy); }} 
        className={`w-20 h-20 sm:w-24 sm:h-24 bg-retro-ui/70 dark:bg-dark-ui/70 text-retro-ui-text dark:text-dark-ui-text text-3xl flex items-center justify-center active:scale-95 transition-transform ${className}`}>
        {children}
    </button>
  );

  return (
    <div ref={containerRef} className="w-full flex flex-col items-center justify-between p-2 relative">
      <div className="flex-grow flex items-center justify-center">
        {maze.length > 0 && (
          <div className="relative" style={{ width: maze[0].length * tileSize, height: maze.length * tileSize }}>
            <div className="grid bg-black absolute inset-0" style={{ gridTemplateColumns: `repeat(${maze[0].length}, ${tileSize}px)` }}>
                {maze.map((row, y) => row.map((cell, x) => (
                <div key={`${y}-${x}`} style={{ width: tileSize, height: tileSize }}
                    className={cell === 1 ? 'bg-retro-border dark:bg-dark-border' : 'bg-retro-bg/50 dark:bg-dark-bg/50'}
                />
                )))}
            </div>
            <div style={{ left: 1 * tileSize, top: 1 * tileSize, width: tileSize, height: tileSize }} className="absolute bg-green-500 z-10" />
            <div style={{ left: (maze[0].length - 2) * tileSize, top: (maze.length - 2) * tileSize, width: tileSize, height: tileSize }} className="absolute bg-red-500 z-10" />
            <div style={{ left: player.x * tileSize, top: player.y * tileSize, width: tileSize, height: tileSize }} className="absolute bg-blue-500 transition-all duration-100 z-10" />
          </div>
        )}
      </div>

      {isTouchDevice && !isWon && (
        <div className="mt-4 grid gap-2 w-auto" style={{gridTemplateAreas: `". up ." "left . right" ". down ."`}}>
          <DPadButton dx={0} dy={-1} className="[grid-area:up]">▲</DPadButton>
          <DPadButton dx={-1} dy={0} className="[grid-area:left]">◀</DPadButton>
          <DPadButton dx={1} dy={0} className="[grid-area:right]">▶</DPadButton>
          <DPadButton dx={0} dy={1} className="[grid-area:down]">▼</DPadButton>
        </div>
      )}
      {isWon && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            <h2 className="text-4xl sm:text-5xl text-retro-accent dark:text-dark-accent">You Escaped!</h2>
            <button onClick={generateMaze} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                New Maze
            </button>
        </div>
      )}
    </div>
  );
};

export default MazeRunner;