import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { NONOGRAM_PUZZLES } from '../../constants/puzzles';

const isTouchDevice = 'ontouchstart' in window;

const Nonogram: React.FC<GameComponentProps> = ({ highScore, setHighScore }) => {
  const [puzzle, setPuzzle] = useState(NONOGRAM_PUZZLES[0].puzzle);
  const [grid, setGrid] = useState<(0 | 1 | 2)[][]>([]); // 0: empty, 1: filled, 2: marked X
  const [isWon, setIsWon] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tileSize, setTileSize] = useState(40);
  const [clickMode, setClickMode] = useState<'fill' | 'mark'>('fill');
  const [loading, setLoading] = useState(true);

  const startGame = useCallback(() => {
    setLoading(true);
    const randomPuzzle = NONOGRAM_PUZZLES[Math.floor(Math.random() * NONOGRAM_PUZZLES.length)];

    setPuzzle(randomPuzzle.puzzle);
    setGrid(Array(randomPuzzle.puzzle.length).fill(0).map(() => Array(randomPuzzle.puzzle[0].length).fill(0)));
    setIsWon(false);
    setLoading(false);
  }, []);
  
  useEffect(() => {
    startGame();
  }, [startGame]);

  useEffect(() => {
    const container = containerRef.current;
    if (container && puzzle.length > 0) {
      const resize = () => {
        const size = Math.min(container.clientWidth, container.clientHeight);
        setTileSize(size / (puzzle.length + 3));
      };
      resize();
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }
  }, [puzzle]);

  const getClues = (lines: number[][]) => {
    return lines.map(line => {
      let count = 0;
      const clues = [];
      for (const cell of line) {
        if (cell === 1) count++;
        else if (count > 0) {
          clues.push(count);
          count = 0;
        }
      }
      if (count > 0) clues.push(count);
      return clues.length > 0 ? clues : [0];
    });
  };

  const rowClues = useMemo(() => getClues(puzzle), [puzzle]);
  const colClues = useMemo(() => {
    if (puzzle.length === 0) return [];
    const transposed = puzzle[0].map((_, c) => puzzle.map(r => r[c]));
    return getClues(transposed);
  }, [puzzle]);

  const checkWin = useCallback((currentGrid: (0 | 1 | 2)[][]) => {
    if (currentGrid.length === 0) return false;
    for (let r = 0; r < puzzle.length; r++) {
      for (let c = 0; c < puzzle[0].length; c++) {
        if ((puzzle[r][c] === 1 && currentGrid[r][c] !== 1) || (puzzle[r][c] === 0 && currentGrid[r][c] === 1)) {
          return false;
        }
      }
    }
    return true;
  }, [puzzle]);

  useEffect(() => {
    if (!isWon && !loading && checkWin(grid)) {
      setIsWon(true);
      setHighScore(1);
    }
  }, [grid, isWon, checkWin, setHighScore, loading]);
  
  const handleCellClick = (r: number, c: number, isRightClick: boolean) => {
    if (isWon) return;
    const newGrid = grid.map(row => [...row]);
    const current = newGrid[r][c];
    if (isRightClick) {
        newGrid[r][c] = current === 2 ? 0 : 2;
    } else {
        newGrid[r][c] = current === 1 ? 0 : 1;
    }
    setGrid(newGrid);
  };

  return (
    <div ref={containerRef} className="w-full flex flex-col items-center justify-center p-4 relative text-retro-text dark:text-dark-text">
        {isTouchDevice && !loading && (
          <button
            onClick={() => setClickMode(m => m === 'fill' ? 'mark' : 'fill')}
            className="mb-2 bg-retro-ui text-retro-ui-text p-2 text-lg dark:bg-dark-ui dark:text-dark-ui-text"
          >
            Mode: {clickMode === 'fill' ? 'Fill' : 'Mark X'}
          </button>
        )}
        {!loading && puzzle.length > 0 && (
          <div className="flex">
            <div className="flex flex-col items-end justify-end mr-2 text-sm sm:text-base">
              {rowClues.map((clue, i) => <div key={i} style={{height: tileSize}} className="flex items-center justify-end pr-2">{clue.join(' ')}</div>)}
            </div>
            <div className="flex flex-col">
              <div className="flex" style={{paddingLeft: tileSize * (colClues.length > 5 ? 2 : 1) }}>
                {colClues.map((clue, i) => <div key={i} style={{width: tileSize}} className="flex flex-col items-center justify-end text-sm sm:text-base">{clue.map((n, j) => <div key={j}>{n}</div>)}</div>)}
              </div>
              <div className="grid gap-0.5 bg-retro-border dark:bg-dark-border p-0.5" style={{ gridTemplateColumns: `repeat(${puzzle[0].length}, 1fr)`, marginLeft: tileSize * (colClues.length > 5 ? 2 : 1)}}>
                {grid.map((row, r) => row.map((cell, c) => (
                  <div key={`${r}-${c}`}
                    onClick={() => handleCellClick(r, c, isTouchDevice && clickMode === 'mark')}
                    onContextMenu={(e) => { e.preventDefault(); handleCellClick(r, c, true); }}
                    style={{width: tileSize, height: tileSize}}
                    className={`${cell === 1 ? 'bg-retro-text dark:bg-dark-text' : cell === 2 ? 'bg-retro-ui/30 dark:bg-dark-ui/30' : 'bg-retro-bg dark:bg-dark-bg'} flex items-center justify-center text-red-500`}>
                    {cell === 2 ? 'X' : ''}
                  </div>
                )))}
              </div>
            </div>
          </div>
        )}
        {(isWon || loading) && (
            <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                {loading ? <h2 className="text-3xl text-retro-text dark:text-dark-text animate-pulse">Generating new puzzle...</h2> : (
                    <>
                        <h2 className="text-4xl sm:text-5xl text-retro-accent dark:text-dark-accent">You Win!</h2>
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

export default Nonogram;