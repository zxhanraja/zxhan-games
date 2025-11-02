import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameComponentProps } from '../../types';

const SIZE = 3;
const SOLVED_BOARD = Array.from({ length: SIZE * SIZE - 1 }, (_, i) => i + 1).concat(0);

const SlidingPuzzle: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [board, setBoard] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tileSize, setTileSize] = useState(80);

  const shuffleBoard = useCallback(() => {
    let shuffled = [...SOLVED_BOARD];
    // Start from a solved state and make many random moves to ensure solvability
    for (let i = 0; i < 300; i++) {
        const zeroIndex = shuffled.indexOf(0);
        const neighbors = [];
        if (zeroIndex % SIZE > 0) neighbors.push(zeroIndex - 1); // left
        if (zeroIndex % SIZE < SIZE - 1) neighbors.push(zeroIndex + 1); // right
        if (zeroIndex >= SIZE) neighbors.push(zeroIndex - SIZE); // up
        if (zeroIndex < SIZE * SIZE - SIZE) neighbors.push(zeroIndex + SIZE); // down
        
        const randNeighborIndex = neighbors[Math.floor(Math.random() * neighbors.length)];
        [shuffled[zeroIndex], shuffled[randNeighborIndex]] = [shuffled[randNeighborIndex], shuffled[zeroIndex]];
    }
    
    setBoard(shuffled);
    setMoves(0);
    setIsWon(false);
  }, []);

  useEffect(() => {
    shuffleBoard();
  }, [shuffleBoard]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
        const handleResize = () => {
            const containerWidth = container.clientWidth;
            setTileSize(Math.floor(containerWidth / SIZE) - 4); // -4 for gaps
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

  const checkWin = (currentBoard: number[]) => {
    for (let i = 0; i < SOLVED_BOARD.length; i++) {
      if (currentBoard[i] !== SOLVED_BOARD[i]) return false;
    }
    return true;
  };
  
  const handleTileClick = (index: number) => {
    if (isWon) return;
    
    const zeroIndex = board.indexOf(0);
    const isAdjacent = Math.abs(zeroIndex - index) === 1 && Math.floor(zeroIndex / SIZE) === Math.floor(index / SIZE) ||
                       Math.abs(zeroIndex - index) === SIZE;

    if (isAdjacent) {
      const newBoard = [...board];
      [newBoard[zeroIndex], newBoard[index]] = [newBoard[index], newBoard[zeroIndex]];
      setBoard(newBoard);
      const newMoves = moves + 1;
      setMoves(newMoves);
      
      if (checkWin(newBoard)) {
        setIsWon(true);
        setHighScore(newMoves);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 p-4 relative">
      <div className="mb-4 text-2xl text-center">
        <h2>Sliding Puzzle</h2>
        <p>Moves: {moves}</p>
      </div>
      <div ref={containerRef} className="w-full max-w-sm">
        <div className="grid grid-cols-3 gap-1 bg-retro-border dark:bg-dark-border p-1">
          {board.map((tile, index) => (
            <div
              key={index}
              onClick={() => handleTileClick(index)}
              style={{ width: tileSize, height: tileSize, fontSize: tileSize * 0.4 }}
              className={`flex items-center justify-center font-bold transition-colors
                ${tile === 0 ? 'bg-retro-bg/50 dark:bg-dark-bg/50' : 'bg-retro-ui text-retro-ui-text dark:bg-dark-ui dark:text-dark-ui-text cursor-pointer hover:opacity-90'}`}
            >
              {tile !== 0 ? tile : ''}
            </div>
          ))}
        </div>
      </div>
      {isWon && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            <h2 className="text-5xl text-retro-accent dark:text-dark-accent">You Solved It!</h2>
            <p className="text-3xl mt-2 text-retro-text dark:text-dark-text">Total Moves: {moves}</p>
            <button onClick={shuffleBoard} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                Play Again
            </button>
        </div>
      )}
    </div>
  );
};

export default SlidingPuzzle;