import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameComponentProps } from '../../types';
import { MATH_PUZZLES } from '../../constants/puzzles';

const MathPuzzleGrid: React.FC<GameComponentProps> = ({ highScore, setHighScore }) => {
  const [puzzle, setPuzzle] = useState(MATH_PUZZLES[0]);
  const [grid, setGrid] = useState<(number | null)[][]>(puzzle.grid);
  const [isWon, setIsWon] = useState(false);
  const [loading, setLoading] = useState(true);

  const startGame = useCallback(() => {
    setLoading(true);
    const randomPuzzle = MATH_PUZZLES[Math.floor(Math.random() * MATH_PUZZLES.length)];
    
    setPuzzle(randomPuzzle);
    setGrid(randomPuzzle.grid);
    setIsWon(false);
    setLoading(false);
  }, []);

  useEffect(() => {
    startGame();
  }, [startGame]);

  const checkWin = useCallback(() => {
    if (isWon || loading) return;
    const isFilled = grid.every(row => row.every(cell => cell !== null));
    if (!isFilled) return;

    const rowSums = grid.map(row => row.reduce((a, b) => a! + b!, 0));
    const colSums = grid[0].map((_, c) => grid.reduce((a, r) => a + r[c]!, 0));
    if (rowSums.every((sum, i) => sum === puzzle.rowResults[i]) && colSums.every((sum, i) => sum === puzzle.colResults[i])) {
      setIsWon(true);
      setHighScore(1);
    }
  }, [grid, isWon, puzzle, setHighScore, loading]);

  const handleChange = (r: number, c: number, val: string) => {
    if (isWon) return;
    const num = val === '' ? null : parseInt(val, 10);
    if (val !== '' && (isNaN(num!) || num! < 1 || num! > 9)) return;
    const newGrid = grid.map(row => [...row]);
    newGrid[r][c] = num;
    setGrid(newGrid);
  };
  
  useEffect(checkWin, [checkWin]);

  return (
    <div className="p-4 flex flex-col items-center justify-center w-full bg-retro-bg/50 dark:bg-dark-bg/50 relative max-w-sm mx-auto">
      <div className="flex w-full items-start">
        <div className="grid grid-cols-3 gap-1 flex-grow">
          {grid.map((row, r) => row.map((cell, c) => (
            <input key={`${r}-${c}`} value={cell || ''} onChange={e => handleChange(r, c, e.target.value)}
              className="w-full aspect-square text-center border-2 bg-retro-bg dark:bg-dark-bg border-retro-border dark:border-dark-border text-2xl sm:text-3xl"
              readOnly={isWon}
            />
          )))}
        </div>
        <div className="flex flex-col ml-2 sm:ml-4 justify-around h-full">
            {puzzle.rowResults.map((res, i) => 
              <div key={i} className="flex-grow flex items-center text-2xl sm:text-3xl">
                = {res}
              </div>
            )}
        </div>
      </div>
      <div className="flex w-[75%] self-start mt-2 sm:mt-4">
        {puzzle.colResults.map((res, i) => 
          <div key={i} className="w-1/3 text-center text-2xl sm:text-3xl">
            = {res}
          </div>
        )}
      </div>
      {(isWon || loading) && (
          <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                {loading ? <h2 className="text-3xl text-retro-text dark:text-dark-text animate-pulse">Generating new puzzle...</h2> : (
                    <>
                        <h2 className="text-4xl sm:text-5xl text-retro-accent dark:text-dark-accent">You Solved It!</h2>
                         <button onClick={startGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                            Play Again
                        </button>
                    </>
                )}
            </div>
      )}
    </div>
  );
};

export default MathPuzzleGrid;