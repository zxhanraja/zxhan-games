import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameComponentProps } from '../../types';
import { SUDOKU_PUZZLES } from '../../constants/puzzles';

type CellStatus = 'correct' | 'incorrect' | 'default';

const SudokuGame: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [puzzle, setPuzzle] = useState(SUDOKU_PUZZLES[0]);
  const [board, setBoard] = useState(puzzle.board.map(row => row.map(cell => ({ val: cell, isGiven: cell !== 0 }))));
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [loading, setLoading] = useState(true);

  const startGame = useCallback(() => {
    setLoading(true);
    const randomPuzzle = SUDOKU_PUZZLES[Math.floor(Math.random() * SUDOKU_PUZZLES.length)];
    
    setPuzzle(randomPuzzle);
    setBoard(randomPuzzle.board.map(row => row.map(cell => ({ val: cell, isGiven: cell !== 0 }))));
    setSelectedCell(null);
    setMistakes(0);
    setIsWon(false);
    setLoading(false);
  }, []);


  useEffect(() => {
    startGame();
  }, [startGame]);

  useEffect(() => {
    if (isWon || loading) return;
    const isBoardFilled = board.every(row => row.every(cell => cell.val !== 0));
    if(isBoardFilled){
        const isSolved = board.every((row, r) => row.every((cell, c) => cell.val === puzzle.solution[r][c]));
        if (isSolved) {
          setIsWon(true);
          setHighScore(mistakes);
        }
    }
  }, [board, mistakes, setHighScore, puzzle.solution, isWon, loading]);

  const handleCellClick = (row: number, col: number) => {
    if (!board[row][col].isGiven) {
      setSelectedCell({ row, col });
    }
  };

  const handleNumberClick = (num: number) => {
    if (!selectedCell || isWon) return;

    const { row, col } = selectedCell;
    const newBoard = board.map(r => r.map(c => ({ ...c })));
    
    if (puzzle.solution[row][col] === num) {
      newBoard[row][col].val = num;
    } else {
      setMistakes(m => m + 1);
    }
    setBoard(newBoard);
    setSelectedCell(null);
  };

  const getCellStatus = (row: number, col: number): CellStatus => {
    const cell = board[row][col];
    if (cell.val === 0 || cell.isGiven) return 'default';
    if (cell.val === puzzle.solution[row][col]) return 'correct';
    return 'incorrect';
  }

  const getCellClasses = (row: number, col: number) => {
    const status = getCellStatus(row, col);
    let classes = 'w-full aspect-square flex items-center justify-center cursor-pointer transition-colors text-2xl sm:text-3xl ';
    
    if (board[row][col].isGiven) {
        classes += 'bg-retro-ui/20 dark:bg-dark-ui/50 font-bold';
    } else {
        classes += 'bg-retro-bg dark:bg-dark-bg';
    }

    if (status === 'correct') classes += ' text-blue-600 dark:text-blue-400';
    if (status === 'incorrect') classes += ' text-red-600 dark:text-red-400';

    if (selectedCell && selectedCell.row === row && selectedCell.col === col) {
      classes += ' bg-yellow-300 dark:bg-yellow-600';
    }

    if ((col % 3 === 2 && col !== 8)) classes += ' border-r-2 border-retro-border dark:border-dark-border';
    if ((row % 3 === 2 && row !== 8)) classes += ' border-b-2 border-retro-border dark:border-dark-border';

    return classes;
  };

  return (
    <div className="w-full flex flex-col sm:flex-row items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 p-2 sm:p-4 gap-2 sm:gap-4">
      <div className="w-full max-w-sm aspect-square">
        <div className="grid grid-cols-9 w-full h-full border-2 border-retro-border dark:border-dark-border">
          {board.map((row, r) =>
            row.map((cell, c) => (
              <div key={`${r}-${c}`} onClick={() => handleCellClick(r, c)} className={getCellClasses(r, c)}>
                {cell.val !== 0 ? cell.val : ''}
              </div>
            ))
          )}
        </div>
      </div>
      <div className="flex flex-col gap-4 w-full sm:w-auto max-w-xs">
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button key={num} onClick={() => handleNumberClick(num)} className="aspect-square bg-retro-ui text-retro-ui-text text-xl sm:text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
              {num}
            </button>
          ))}
        </div>
        <div className="text-center text-lg sm:text-2xl">Mistakes: {mistakes}</div>
      </div>
      {(isWon || loading) && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            {loading ? <h2 className="text-3xl text-retro-text dark:text-dark-text animate-pulse">Generating new puzzle...</h2> : (
              <>
                <h2 className="text-5xl text-retro-accent dark:text-dark-accent">You Solved It!</h2>
                <p className="text-3xl mt-2 text-retro-text dark:text-dark-text">Mistakes: {mistakes}</p>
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

export default SudokuGame;
