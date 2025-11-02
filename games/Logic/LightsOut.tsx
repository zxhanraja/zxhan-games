import React, { useState, useEffect, useCallback } from 'react';
import { GameComponentProps } from '../../types';

const SIZE = 5;

const LightsOut: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [board, setBoard] = useState<boolean[][]>([]);
  const [moves, setMoves] = useState(0);
  const [isWon, setIsWon] = useState(false);

  const toggleLights = (r: number, c: number, currentBoard: boolean[][]) => {
      let newBoard = currentBoard.map(row => [...row]);
      const toggle = (row: number, col: number) => {
          if (row >= 0 && row < SIZE && col >= 0 && col < SIZE) {
              newBoard[row][col] = !newBoard[row][col];
          }
      }
      toggle(r, c);
      toggle(r - 1, c);
      toggle(r + 1, c);
      toggle(r, c - 1);
      toggle(r, c + 1);
      return newBoard;
  }

  const createBoard = useCallback(() => {
    // Create a solvable board by starting with a solved state and making random moves
    let newBoard = Array(SIZE).fill(null).map(() => Array(SIZE).fill(false));
    for (let i = 0; i < 15; i++) {
        const r = Math.floor(Math.random() * SIZE);
        const c = Math.floor(Math.random() * SIZE);
        newBoard = toggleLights(r,c, newBoard);
    }
    setBoard(newBoard);
    setMoves(0);
    setIsWon(false);
  }, []);

  useEffect(() => { createBoard() }, [createBoard]);

  
  const handleCellClick = (r: number, c: number) => {
    if (isWon) return;
    const newBoard = toggleLights(r,c,board);
    setBoard(newBoard);
    const newMoves = moves + 1;
    setMoves(newMoves);
    if (newBoard.every(row => row.every(cell => !cell))) {
      setIsWon(true);
      setHighScore(newMoves);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 p-4 relative">
      <h2 className="text-xl sm:text-2xl mb-4 text-retro-text dark:text-dark-text">Moves: {moves}</h2>
      <div className="w-full max-w-md aspect-square p-1 bg-retro-border dark:bg-dark-border">
          <div className="grid grid-cols-5 gap-1 w-full h-full">
            {board.map((row, r) => row.map((isLit, c) => (
              <div key={`${r}-${c}`} onClick={() => handleCellClick(r, c)}
                className={`w-full h-full cursor-pointer transition-colors
                  ${isLit ? 'bg-yellow-400 dark:bg-yellow-500' : 'bg-retro-ui/50 dark:bg-dark-ui/50'}`}
              />
            )))}
          </div>
      </div>
      {isWon && (
         <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            <h2 className="text-4xl sm:text-5xl text-retro-accent dark:text-dark-accent">You Won!</h2>
            <p className="text-2xl sm:text-3xl mt-2 text-retro-text dark:text-dark-text">Total Moves: {moves}</p>
            <button onClick={createBoard} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                Play Again
            </button>
        </div>
      )}
    </div>
  );
};

export default LightsOut;
