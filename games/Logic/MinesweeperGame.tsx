import React, { useState, useEffect, useCallback } from 'react';
import { Flag, Bomb, Clock } from 'lucide-react';
import { GameComponentProps } from '../../types';

const BOARD_SIZE = 10;
const MINE_COUNT = 15;
const isTouchDevice = 'ontouchstart' in window;

type Cell = {
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
};

type Board = Cell[][];

const createEmptyBoard = (): Board => {
  return Array(BOARD_SIZE).fill(null).map(() => 
    Array(BOARD_SIZE).fill(null).map(() => ({
      isMine: false,
      isRevealed: false,
      isFlagged: false,
      adjacentMines: 0,
    }))
  );
};

const MinesweeperGame: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [board, setBoard] = useState<Board>(createEmptyBoard());
  const [minesPlaced, setMinesPlaced] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [flagsLeft, setFlagsLeft] = useState(MINE_COUNT);
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [clickMode, setClickMode] = useState<'reveal' | 'flag'>('reveal');

  useEffect(() => {
    let interval: number | undefined;
    if (timerActive) {
      interval = window.setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  const placeMinesAndCalculateNeighbors = (clickedRow: number, clickedCol: number) => {
    let newBoard = createEmptyBoard();
    let minesToPlace = MINE_COUNT;
    while (minesToPlace > 0) {
      const row = Math.floor(Math.random() * BOARD_SIZE);
      const col = Math.floor(Math.random() * BOARD_SIZE);
      if (!newBoard[row][col].isMine && !(row === clickedRow && col === clickedCol)) {
        newBoard[row][col].isMine = true;
        minesToPlace--;
      }
    }
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (newBoard[r][c].isMine) continue;
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && newBoard[nr][nc].isMine) {
              count++;
            }
          }
        }
        newBoard[r][c].adjacentMines = count;
      }
    }
    return newBoard;
  };
  
  const revealCell = (r: number, c: number, currentBoard: Board): Board => {
    let newBoard = currentBoard.map(row => [...row]);
    const reveal = (row: number, col: number) => {
      if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) return;
      const cell = newBoard[row][col];
      if (cell.isRevealed || cell.isFlagged) return;
      cell.isRevealed = true;
      if (cell.adjacentMines === 0 && !cell.isMine) {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) reveal(row + dr, col + dc);
      }
    };
    reveal(r, c);
    return newBoard;
  };

  const checkWinCondition = useCallback((currentBoard: Board) => {
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (!currentBoard[r][c].isMine && !currentBoard[r][c].isRevealed) return;
      }
    }
    setGameWon(true);
    setGameOver(true);
    setTimerActive(false);
    setHighScore(timer);
  }, [timer, setHighScore]);

  const handleLeftClick = (r: number, c: number) => {
    if (gameOver || board[r][c].isRevealed) return;

    if (isTouchDevice && clickMode === 'flag') {
      if (!minesPlaced) return;
      let newBoard = board.map(row => [...row]);
      const cell = newBoard[r][c];
      if (cell.isFlagged) {
        cell.isFlagged = false;
        setFlagsLeft(prev => prev + 1);
      } else if (flagsLeft > 0) {
        cell.isFlagged = true;
        setFlagsLeft(prev => prev - 1);
      }
      setBoard(newBoard);
      return;
    }

    if (board[r][c].isFlagged) return;
    
    let currentBoard = board;
    if (!minesPlaced) {
      currentBoard = placeMinesAndCalculateNeighbors(r, c);
      setMinesPlaced(true);
      setTimerActive(true);
    }
    
    if (currentBoard[r][c].isMine) {
      setGameOver(true);
      setTimerActive(false);
      const finalBoard = currentBoard.map(row => row.map(cell => ({ ...cell, isRevealed: cell.isMine || cell.isRevealed })));
      setBoard(finalBoard);
      return;
    }
    
    const newBoard = revealCell(r, c, currentBoard);
    setBoard(newBoard);
    checkWinCondition(newBoard);
  };
  
  const handleRightClick = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (gameOver || !minesPlaced || board[r][c].isRevealed) return;
    
    let newBoard = board.map(row => [...row]);
    const cell = newBoard[r][c];

    if (cell.isFlagged) {
        cell.isFlagged = false;
        setFlagsLeft(prev => prev + 1);
    } else if (flagsLeft > 0) {
        cell.isFlagged = true;
        setFlagsLeft(prev => prev - 1);
    }
    setBoard(newBoard);
  };
  
  const resetGame = () => {
    setBoard(createEmptyBoard());
    setMinesPlaced(false);
    setGameOver(false);
    setGameWon(false);
    setFlagsLeft(MINE_COUNT);
    setTimer(0);
    setTimerActive(false);
  }

  const getCellContent = (cell: Cell) => {
    if (cell.isFlagged) return <Flag className="w-1/2 h-1/2 text-retro-accent dark:text-dark-accent" />;
    if (!cell.isRevealed) return null;
    if (cell.isMine) return <Bomb className="w-1/2 h-1/2 text-retro-ui-text" />;
    if (cell.adjacentMines > 0) return <span style={{color: mineCountColors[cell.adjacentMines]}}>{cell.adjacentMines}</span>;
    return null;
  };

  const mineCountColors: {[key: number]: string} = {1: '#3b82f6', 2: '#22c55e', 3: '#ef4444', 4: '#8b5cf6', 5: '#d97706', 6: '#06b6d4', 7: '#1f2937', 8: '#71717a'};

  return (
    <div className="w-full flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 p-2 sm:p-4">
      <div className="flex flex-wrap justify-between items-center w-full max-w-md mb-4 gap-2">
        <div className="bg-retro-ui text-retro-ui-text dark:bg-dark-ui dark:text-dark-ui-text px-3 py-1 text-2xl flex items-center gap-2">
          <Flag className="w-5 h-5"/> {flagsLeft}
        </div>
        <div className="bg-retro-ui text-retro-ui-text dark:bg-dark-ui dark:text-dark-ui-text px-3 py-1 text-2xl flex items-center gap-2">
          <Clock className="w-5 h-5"/> {timer}
        </div>
      </div>
      {isTouchDevice && (
        <button
          onClick={() => setClickMode(m => m === 'reveal' ? 'flag' : 'reveal')}
          className="w-full max-w-md mb-2 bg-retro-ui text-retro-ui-text p-2 text-lg dark:bg-dark-ui dark:text-dark-ui-text flex items-center justify-center gap-2"
        >
          Mode: {clickMode === 'reveal' ? 'Reveal' : 'Flag'} 
          {clickMode === 'reveal' ? <Bomb className="w-5 h-5 inline-block"/> : <Flag className="w-5 h-5 inline-block"/>}
        </button>
      )}
        <div className="w-full max-w-md aspect-square p-1 bg-retro-border/50 dark:bg-dark-border/80">
          <div className="grid grid-cols-10 gap-0.5 w-full h-full">
            {board.map((row, r) =>
              row.map((cell, c) => (
                <div
                  key={`${r}-${c}`}
                  onClick={() => handleLeftClick(r, c)}
                  onContextMenu={(e) => handleRightClick(e, r, c)}
                  className={`w-full h-full flex items-center justify-center text-lg font-bold transition-colors
                  ${cell.isRevealed ? (cell.isMine ? 'bg-red-500' : 'bg-retro-bg/80 dark:bg-dark-bg/80') : 'bg-retro-ui/20 hover:bg-retro-ui/40 dark:bg-dark-ui/50 dark:hover:bg-dark-ui/70'}`}
                >
                  {getCellContent(cell)}
                </div>
              ))
            )}
          </div>
        </div>
      {(gameOver) && (
        <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            <h2 className="text-5xl text-retro-text dark:text-dark-text">{gameWon ? 'You Win!' : 'Game Over'}</h2>
            {gameWon && <p className="text-3xl mt-2">Time: {timer}s</p>}
            <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                Play Again
            </button>
        </div>
      )}
    </div>
  );
};

export default MinesweeperGame;