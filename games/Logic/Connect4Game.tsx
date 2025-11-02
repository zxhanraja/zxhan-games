

import React, { useState, useEffect, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { useAppContext } from '../../context/AppContext';

const ROWS = 6;
const COLS = 7;
const PLAYER = 1;
const AI = 2;

const Connect4Game: React.FC<GameComponentProps> = ({ highScore, setHighScore }) => {
  const [board, setBoard] = useState<number[][]>([]);
  const [currentPlayer, setCurrentPlayer] = useState(PLAYER);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  const { theme } = useAppContext();

  const resetGame = useCallback(() => {
    setBoard(Array.from({ length: ROWS }, () => Array(COLS).fill(0)));
    setCurrentPlayer(PLAYER);
    setGameOver(false);
    setWinner(null);
  }, []);

  useEffect(() => {
    resetGame();
  }, [resetGame]);

  const checkWin = (currentBoard: number[][]): number | null => {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const player = currentBoard[r][c];
        if (player === 0) continue;

        if (c + 3 < COLS && player === currentBoard[r][c + 1] && player === currentBoard[r][c + 2] && player === currentBoard[r][c + 3]) return player;
        if (r + 3 < ROWS && player === currentBoard[r + 1][c] && player === currentBoard[r + 2][c] && player === currentBoard[r + 3][c]) return player;
        if (r + 3 < ROWS && c + 3 < COLS && player === currentBoard[r + 1][c + 1] && player === currentBoard[r + 2][c + 2] && player === currentBoard[r + 3][c + 3]) return player;
        if (r - 3 >= 0 && c + 3 < COLS && player === currentBoard[r - 1][c + 1] && player === currentBoard[r - 2][c + 2] && player === currentBoard[r - 3][c + 3]) return player;
      }
    }
    if (currentBoard.every(row => row.every(cell => cell !== 0))) return 0; // Draw
    return null;
  };

  const findWinningMove = (b: number[][], player: number): number | null => {
    for (let c = 0; c < COLS; c++) {
        if(b[0][c] === 0) { // is column playable
            let tempBoard = b.map(row => [...row]);
            for(let r = ROWS-1; r>=0; r--) {
                if(tempBoard[r][c] === 0) {
                    tempBoard[r][c] = player;
                    if(checkWin(tempBoard) === player) return c;
                    break;
                }
            }
        }
    }
    return null;
  }

  const handlePlayerMove = (col: number) => {
    if (gameOver || currentPlayer !== PLAYER || board[0][col] !== 0) return;

    let newBoard = board.map(row => [...row]);
    for (let r = ROWS - 1; r >= 0; r--) {
      if (newBoard[r][col] === 0) {
        newBoard[r][col] = PLAYER;
        setBoard(newBoard);
        
        const gameWinner = checkWin(newBoard);
        if (gameWinner !== null) {
          setWinner(gameWinner);
          setGameOver(true);
          if (gameWinner === PLAYER) {
              setHighScore(1);
          }
        } else {
          setCurrentPlayer(AI);
        }
        return;
      }
    }
  };

  const handleAiMove = useCallback(() => {
    if (gameOver) return;

    // 1. Check if AI can win
    let move = findWinningMove(board, AI);
    // 2. Check if player is about to win, and block
    if(move === null) {
        move = findWinningMove(board, PLAYER);
    }
    // 3. Otherwise, random move
    if(move === null) {
        let availableCols: number[] = [];
        for (let c = 0; c < COLS; c++) {
          if (board[0][c] === 0) availableCols.push(c);
        }
        if (availableCols.length > 0) {
            move = availableCols[Math.floor(Math.random() * availableCols.length)];
        }
    }
    
    if (move !== null) {
        let newBoard = board.map(row => [...row]);
        for (let r = ROWS - 1; r >= 0; r--) {
          if (newBoard[r][move] === 0) {
            newBoard[r][move] = AI;
            setBoard(newBoard);
            const gameWinner = checkWin(newBoard);
            if (gameWinner !== null) {
              setWinner(gameWinner);
              setGameOver(true);
            } else {
              setCurrentPlayer(PLAYER);
            }
            return;
          }
        }
    }
  }, [board, gameOver]);

  useEffect(() => {
    if (currentPlayer === AI && !gameOver) {
      setTimeout(() => {
        handleAiMove();
      }, 500);
    }
  }, [currentPlayer, gameOver, handleAiMove]);
  
  const getPieceColor = (player: number) => {
    if (player === PLAYER) return theme === 'light' ? 'bg-retro-accent' : 'bg-dark-accent';
    if (player === AI) return theme === 'light' ? 'bg-yellow-500' : 'bg-yellow-400';
    return 'bg-retro-bg dark:bg-dark-bg';
  };
  
  const getWinnerText = () => {
      if (winner === PLAYER) return 'You Win!';
      if (winner === AI) return 'AI Wins!';
      if (winner === 0) return 'It\'s a Draw!';
      return '';
  }

  return (
    <div className="w-full flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 p-2 sm:p-4 relative">
        <h2 className="text-3xl text-retro-text dark:text-dark-text uppercase mb-2">Connect 4</h2>
        <p className="text-xl text-retro-text/80 dark:text-dark-text/80 mb-4 h-6">
            {!gameOver && (currentPlayer === PLAYER ? 'Your Turn' : 'AI is Thinking...')}
        </p>
        <div className="w-full max-w-lg aspect-[7/6]">
          <div className="bg-blue-800 dark:bg-blue-900 p-1 sm:p-2 grid grid-cols-7 gap-1 w-full h-full">
              {board.map((row, r) => row.map((cell, c) => (
                  <div key={`${r}-${c}`} onClick={() => handlePlayerMove(c)} className="w-full h-full flex items-center justify-center cursor-pointer">
                      <div className={`w-full h-full rounded-full transition-colors ${getPieceColor(cell)}`}/>
                  </div>
              )))}
          </div>
        </div>
        <div className="mt-4 text-xl h-6">Player Wins: {highScore}</div>

        {gameOver && (
            <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                <h2 className="text-5xl text-retro-text dark:text-dark-text">{getWinnerText()}</h2>
                <button onClick={resetGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                    Play Again
                </button>
            </div>
        )}
    </div>
  );
};

export default Connect4Game;