import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameComponentProps } from '../../types';

const PLAYER = 1; // Red
const AI = 2; // Black

type Piece = { player: number; isKing: boolean };
type Board = (Piece | null)[][];

const getValidMoves = (r: number, c: number, b: Board) => {
  const piece = b[r][c];
  if (!piece) return [];
  const moves = [];
  const captures = [];
  const dirs = piece.isKing ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : (piece.player === PLAYER ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]]);

  for (const [dr, dc] of dirs) {
    const r2 = r + dr, c2 = c + dc;
    if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8) {
      if (!b[r2][c2]) moves.push({ r: r2, c: c2 });
      else if (b[r2][c2]?.player !== piece.player) {
        const r3 = r2 + dr, c3 = c2 + dc;
        if (r3 >= 0 && r3 < 8 && c3 >= 0 && c3 < 8 && !b[r3][c3]) {
          captures.push({ r: r3, c: c3, captured: { r: r2, c: c2 } });
        }
      }
    }
  }
  return captures.length > 0 ? captures : moves;
};

const Checkers: React.FC<GameComponentProps> = ({ highScore, setHighScore }) => {
  const [board, setBoard] = useState<Board>([]);
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [turn, setTurn] = useState(PLAYER);
  const [winner, setWinner] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tileSize, setTileSize] = useState(48);

  const createInitialBoard = useCallback(() => {
    const newBoard: Board = Array(8).fill(null).map(() => Array(8).fill(null));
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 1) { // Dark squares
          if (r < 3) newBoard[r][c] = { player: AI, isKing: false };
          else if (r > 4) newBoard[r][c] = { player: PLAYER, isKing: false };
        }
      }
    }
    setBoard(newBoard);
    setWinner(null);
    setTurn(PLAYER);
    setSelected(null);
  }, []);

  useEffect(() => { createInitialBoard() }, [createInitialBoard]);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
        const handleResize = () => {
            const size = Math.min(container.clientWidth, container.clientHeight);
            if (size > 0) {
              setTileSize(Math.floor(size / 8));
            }
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }
  }, [board]);

  const checkWinner = (currentBoard: Board) => {
      let playerPieces = 0;
      let aiPieces = 0;
      for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
              if (currentBoard[r][c]?.player === PLAYER) playerPieces++;
              if (currentBoard[r][c]?.player === AI) aiPieces++;
          }
      }
      if (aiPieces === 0) {
          setWinner(PLAYER);
          setHighScore(1);
      } else if (playerPieces === 0) {
          setWinner(AI);
      }
  }
  
  const handleCellClick = (r: number, c: number) => {
    if (winner || turn !== PLAYER) return;
    if (selected) { // Try to move
      const validMoves = getValidMoves(selected.r, selected.c, board);
      const move = validMoves.find(m => m.r === r && m.c === c);
      if (move) {
        let newBoard = board.map(row => [...row]);
        newBoard[move.r][move.c] = newBoard[selected.r][selected.c];
        newBoard[selected.r][selected.c] = null;
        if ((move as any).captured) {
            const captured = (move as any).captured;
            newBoard[captured.r][captured.c] = null;
        }
        if (move.r === 0 && newBoard[move.r][move.c]) newBoard[move.r][move.c]!.isKing = true;
        setBoard(newBoard);
        setSelected(null);
        checkWinner(newBoard);
        setTurn(AI);
      } else {
        setSelected(null);
      }
    } else if (board[r][c] && board[r][c]?.player === PLAYER) {
      setSelected({ r, c });
    }
  };
  
  const performAiMove = useCallback(() => {
    const allAiMoves: any[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] && board[r][c]?.player === AI) {
          const moves = getValidMoves(r, c, board);
          if (moves.length > 0) allAiMoves.push({ from: { r, c }, moves });
        }
      }
    }
    const captureMoves = allAiMoves.filter(m => m.moves[0].captured);
    const movePool = captureMoves.length > 0 ? captureMoves : allAiMoves;
    if (movePool.length > 0) {
      const randomMoveSet = movePool[Math.floor(Math.random() * movePool.length)];
      const move = randomMoveSet.moves[Math.floor(Math.random() * randomMoveSet.moves.length)];
      
      let newBoard = board.map(row => [...row]);
      newBoard[move.r][move.c] = newBoard[randomMoveSet.from.r][randomMoveSet.from.c];
      newBoard[randomMoveSet.from.r][randomMoveSet.from.c] = null;
      if(move.captured) newBoard[move.captured.r][move.captured.c] = null;
      if (move.r === 7 && newBoard[move.r][move.c]) newBoard[move.r][move.c]!.isKing = true;

      setBoard(newBoard);
      checkWinner(newBoard);
      setTurn(PLAYER);
    } else {
        setWinner(PLAYER);
        setHighScore(1);
    }
  }, [board, setHighScore]);
  
  useEffect(() => {
    if (turn === AI && !winner) {
      setTimeout(performAiMove, 500);
    }
  }, [turn, winner, performAiMove]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 p-2 relative">
      <div ref={containerRef} className="w-full h-full flex items-center justify-center">
        {board.length > 0 && (
        <div className="grid grid-cols-8 border-2 border-retro-border dark:border-dark-border" style={{width: tileSize * 8, height: tileSize * 8}}>
          {board.map((row, r) => row.map((piece, c) => (
            <div key={`${r}-${c}`} onClick={() => handleCellClick(r,c)}
              style={{ width: tileSize, height: tileSize }}
              className={`flex items-center justify-center
                ${(r + c) % 2 === 0 ? 'bg-retro-bg dark:bg-dark-bg' : 'bg-retro-ui/50 dark:bg-dark-ui/50'}
                ${selected && selected.r === r && selected.c === c ? 'ring-2 ring-yellow-400 z-10' : ''}`}>
              {piece && (
                <div style={{ width: tileSize * 0.8, height: tileSize * 0.8 }}
                  className={`rounded-full flex items-center justify-center
                  ${piece.player === PLAYER ? 'bg-red-600' : 'bg-black'}`}>
                  {piece.isKing && <span className="text-yellow-400" style={{fontSize: tileSize * 0.4}}>K</span>}
                </div>
              )}
            </div>
          )))}
        </div>
        )}
      </div>
      {winner && (
         <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
            <h2 className="text-5xl">{winner === PLAYER ? 'You Win!' : 'AI Wins!'}</h2>
            <button onClick={createInitialBoard} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl">
                Play Again
            </button>
        </div>
      )}
    </div>
  );
};

export default Checkers;