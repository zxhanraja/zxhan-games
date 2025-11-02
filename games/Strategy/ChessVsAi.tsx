import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameComponentProps } from '../../types';

type Piece = { type: 'p' | 'r' | 'n' | 'b' | 'q' | 'k'; color: 'w' | 'b' };
type Board = (Piece | null)[][];

const pieceUnicode: { [key: string]: string } = {
  'wp': '♙', 'wr': '♖', 'wn': '♘', 'wb': '♗', 'wq': '♕', 'wk': '♔',
  'bp': '♟', 'br': '♜', 'bn': '♞', 'bb': '♝', 'bq': '♛', 'bk': '♚',
};

const getValidMovesForPiece = (r: number, c: number, b: Board): { r: number, c: number }[] => {
  const piece = b[r][c];
  if (!piece) return [];
  const moves: { r: number, c: number }[] = [];
  const color = piece.color;
  
  const addMove = (row: number, col: number) => {
      if (row >= 0 && row < 8 && col >= 0 && col < 8 && b[row][col]?.color !== color) {
          moves.push({ r: row, c: col });
      }
  };
  
  const addSlidingMoves = (dirs: number[][]) => {
      for(const [dr, dc] of dirs) {
          for(let i = 1; i < 8; i++) {
              const nr = r + i * dr;
              const nc = c + i * dc;
              if(nr < 0 || nr >= 8 || nc < 0 || nc >= 8) break;
              if(b[nr][nc]) {
                  if(b[nr][nc]?.color !== color) moves.push({r: nr, c: nc});
                  break;
              }
              moves.push({r: nr, c: nc});
          }
      }
  };

  if (piece.type === 'p') {
    const dir = color === 'w' ? -1 : 1;
    const startRow = color === 'w' ? 6 : 1;
    if (r + dir >= 0 && r + dir < 8 && !b[r + dir]?.[c]) {
      moves.push({ r: r + dir, c });
      if (r === startRow && !b[r + 2 * dir]?.[c]) moves.push({ r: r + 2 * dir, c });
    }
    const opponentColor = color === 'w' ? 'b' : 'w';
    if (r + dir >= 0 && r + dir < 8 && c-1 >= 0 && b[r + dir]?.[c - 1]?.color === opponentColor) moves.push({ r: r + dir, c: c - 1 });
    if (r + dir >= 0 && r + dir < 8 && c+1 < 8 && b[r + dir]?.[c + 1]?.color === opponentColor) moves.push({ r: r + dir, c: c + 1 });
  }
  else if (piece.type === 'n') {
      [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr, dc]) => addMove(r+dr, c+dc));
  }
  else if (piece.type === 'k') {
      [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].forEach(([dr, dc]) => addMove(r+dr, c+dc));
  }
  else if (piece.type === 'r') addSlidingMoves([[-1,0],[1,0],[0,-1],[0,1]]);
  else if (piece.type === 'b') addSlidingMoves([[-1,-1],[-1,1],[1,-1],[1,1]]);
  else if (piece.type === 'q') addSlidingMoves([[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]);

  return moves.filter(m => m.r >= 0 && m.r < 8 && m.c >= 0 && m.c < 8 && (!b[m.r][m.c] || b[m.r][m.c]?.color !== color));
};

const ChessVsAi: React.FC<GameComponentProps> = ({ highScore, setHighScore }) => {
  const [board, setBoard] = useState<Board>([]);
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [validMoves, setValidMoves] = useState<{ r: number; c: number }[]>([]);
  const [turn, setTurn] = useState<'w' | 'b'>('w');
  const [winner, setWinner] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tileSize, setTileSize] = useState(48);

  const initialBoard = useCallback(() => {
    const b: Board = Array(8).fill(null).map(() => Array(8).fill(null));
    const setup = (r: number, color: 'w' | 'b') => {
      b[r][0] = b[r][7] = { type: 'r', color };
      b[r][1] = b[r][6] = { type: 'n', color };
      b[r][2] = b[r][5] = { type: 'b', color };
      b[r][3] = { type: 'q', color };
      b[r][4] = { type: 'k', color };
    };
    for (let c = 0; c < 8; c++) {
      b[1][c] = { type: 'p', color: 'b' };
      b[6][c] = { type: 'p', color: 'w' };
    }
    setup(0, 'b');
    setup(7, 'w');
    setBoard(b);
    setTurn('w');
    setWinner(null);
    setSelected(null);
    setValidMoves([]);
  }, []);

  useEffect(() => { initialBoard() }, [initialBoard]);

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
  
  const handleCellClick = (r: number, c: number) => {
    if (winner || turn !== 'w') return;

    if (selected) {
      const currentValidMoves = getValidMovesForPiece(selected.r, selected.c, board);
      const move = currentValidMoves.find(m => m.r === r && m.c === c);
      if (move) {
        const newBoard = board.map(row => [...row]);
        const piece = newBoard[selected.r][selected.c];
        
        if (newBoard[r][c]?.type === 'k') {
          setWinner('You');
          setHighScore(1);
        }
        
        if (piece?.type === 'p' && r === 0) {
          piece.type = 'q';
        }

        newBoard[r][c] = piece;
        newBoard[selected.r][selected.c] = null;
        setBoard(newBoard);
        setSelected(null);
        setValidMoves([]);
        setTurn('b');
      } else if (board[r][c]?.color === 'w') {
        setSelected({ r, c });
        setValidMoves(getValidMovesForPiece(r, c, board));
      } else {
        setSelected(null);
        setValidMoves([]);
      }
    } else if (board[r][c]?.color === 'w') {
      setSelected({ r, c });
      setValidMoves(getValidMovesForPiece(r, c, board));
    }
  };

  const performAiMove = useCallback(() => {
    const allMoves = [];
    for(let r=0; r<8; r++) { for(let c=0; c<8; c++) {
      if(board[r][c]?.color === 'b') {
        const moves = getValidMovesForPiece(r,c,board);
        if (moves.length > 0) allMoves.push({from: {r,c}, moves: moves});
      }
    }}
    if(allMoves.length === 0) { setWinner('You'); setHighScore(1); return; }
    
    const randomPieceMoves = allMoves[Math.floor(Math.random() * allMoves.length)];
    const move = randomPieceMoves.moves[Math.floor(Math.random() * randomPieceMoves.moves.length)];

    const newBoard = board.map(row => [...row]);
    if (newBoard[move.r][move.c]?.type === 'k') {
      setWinner('AI');
    }
    
    const piece = newBoard[randomPieceMoves.from.r][randomPieceMoves.from.c];
    if (piece?.type === 'p' && move.r === 7) piece.type = 'q';

    newBoard[move.r][move.c] = piece;
    newBoard[randomPieceMoves.from.r][randomPieceMoves.from.c] = null;
    setBoard(newBoard);
    setTurn('w');
  }, [board, setHighScore]);
  
  useEffect(() => {
    if (turn === 'b' && !winner) setTimeout(performAiMove, 500);
  }, [turn, winner, performAiMove]);

  return (
    <div className="w-full h-full flex flex-col items-center p-2">
       <h2 className="text-2xl h-8 mb-2">{winner ? `${winner} Won!` : `Turn: ${turn === 'w' ? 'You' : 'AI'}`}</h2>
      <div ref={containerRef} className="w-full h-full flex items-center justify-center">
        {board.length > 0 && (
          <div className="grid grid-cols-8 border-2 border-retro-border dark:border-dark-border" style={{width: tileSize * 8, height: tileSize * 8}}>
            {board.map((row, r) => row.map((piece, c) => (
              <div key={`${r}-${c}`} onClick={() => handleCellClick(r, c)}
                style={{ width: tileSize, height: tileSize, fontSize: tileSize * 0.8 }}
                className={`flex items-center justify-center
                  ${(r + c) % 2 === 0 ? 'bg-retro-bg dark:bg-dark-bg' : 'bg-retro-ui/30 dark:bg-dark-ui/50'}
                  ${validMoves.some(m => m.r === r && m.c === c) ? 'bg-green-400/50' : ''}`}>
                {piece ? pieceUnicode[piece.color + piece.type] : ''}
              </div>
            )))}
          </div>
        )}
      </div>
      {winner && <button onClick={initialBoard} className="mt-4 bg-retro-ui text-retro-ui-text p-2 text-xl">Play Again</button>}
    </div>
  );
};

export default ChessVsAi;