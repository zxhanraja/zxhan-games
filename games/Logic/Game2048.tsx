import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAppContext } from '../../context/AppContext';
import { GameComponentProps } from '../../types';

const SIZE = 4;

const Game2048: React.FC<GameComponentProps> = ({ setHighScore }) => {
    const [board, setBoard] = useState<number[][]>([]);
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState(0);
    const { theme } = useAppContext();
    const touchStartPos = useRef({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    const getNewTileValue = () => (Math.random() < 0.9 ? 2 : 4);

    const addNewTile = (currentBoard: number[][]): number[][] => {
        const newBoard = currentBoard.map(row => [...row]);
        const emptyTiles: { r: number, c: number }[] = [];
        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                if (newBoard[r][c] === 0) {
                    emptyTiles.push({ r, c });
                }
            }
        }
        if (emptyTiles.length > 0) {
            const { r, c } = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
            newBoard[r][c] = getNewTileValue();
        }
        return newBoard;
    };
    
    const initializeBoard = useCallback(() => {
      let newBoard = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
      newBoard = addNewTile(newBoard);
      newBoard = addNewTile(newBoard);
      setBoard(newBoard);
      setScore(0);
      setGameOver(false);
    }, []);

    useEffect(() => {
        initializeBoard();
    }, [initializeBoard]);
    
    const isGameOver = (currentBoard: number[][]): boolean => {
        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                if (currentBoard[r][c] === 0) return false;
                if (r < SIZE - 1 && currentBoard[r][c] === currentBoard[r + 1][c]) return false;
                if (c < SIZE - 1 && currentBoard[r][c] === currentBoard[r][c + 1]) return false;
            }
        }
        return true;
    };

    const slide = (row: number[]) => {
        const arr = row.filter(val => val);
        const missing = SIZE - arr.length;
        const zeros = Array(missing).fill(0);
        return arr.concat(zeros);
    };

    const combine = (row: number[]) => {
        let newScore = 0;
        for (let i = 0; i < SIZE - 1; i++) {
            if (row[i] !== 0 && row[i] === row[i + 1]) {
                row[i] *= 2;
                newScore += row[i];
                row[i + 1] = 0;
            }
        }
        if (newScore > 0) {
            setScore(prev => prev + newScore);
        }
        return row;
    };
    
    const operate = (currentBoard: number[][]) => {
        let newBoard = currentBoard.map(row => {
            let newRow = slide(row);
            newRow = combine(newRow);
            newRow = slide(newRow);
            return newRow;
        });
        return newBoard;
    };

    const rotateLeft = (matrix: number[][]) => {
        return matrix[0].map((_, colIndex) => matrix.map(row => row[colIndex]).reverse());
    };

    const rotateRight = (matrix: number[][]) => {
        return matrix[0].map((_, colIndex) => matrix.map(row => row[SIZE - 1 - colIndex]));
    };
    
    const move = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
        if (gameOver) return;
        
        let processedBoard = board.map(row => [...row]);
        let boardChanged = false;
        
        const originalBoardJSON = JSON.stringify(processedBoard);

        if (direction === 'left') processedBoard = operate(processedBoard);
        else if (direction === 'right') processedBoard = operate(processedBoard.map(r => r.reverse())).map(r => r.reverse());
        else if (direction === 'up') {
            processedBoard = rotateRight(processedBoard);
            processedBoard = operate(processedBoard);
            processedBoard = rotateLeft(processedBoard);
        } else if (direction === 'down') {
            processedBoard = rotateLeft(processedBoard);
            processedBoard = operate(processedBoard);
            processedBoard = rotateRight(processedBoard);
        }
        
        boardChanged = JSON.stringify(processedBoard) !== originalBoardJSON;

        if (boardChanged) {
            processedBoard = addNewTile(processedBoard);
            setBoard(processedBoard);
            if (isGameOver(processedBoard)) {
                setGameOver(true);
                setHighScore(score);
            }
        }
    }, [board, gameOver, score, setHighScore]);
    
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (gameOver) return;
        e.preventDefault();
        switch (e.key) {
            case 'ArrowUp': move('up'); break;
            case 'ArrowDown': move('down'); break;
            case 'ArrowLeft': move('left'); break;
            case 'ArrowRight': move('right'); break;
        }
    }, [gameOver, move]);
    
    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    const handleTouchStart = (e: React.TouchEvent) => {
        touchStartPos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const handleTouchEnd = (e: React.TouchEvent) => {
        if (!touchStartPos.current) return;
        const dx = e.changedTouches[0].clientX - touchStartPos.current.x;
        const dy = e.changedTouches[0].clientY - touchStartPos.current.y;
        if (Math.abs(dx) > 50 || Math.abs(dy) > 50) { // Threshold for swipe
            if (Math.abs(dx) > Math.abs(dy)) {
                move(dx > 0 ? 'right' : 'left');
            } else {
                move(dy > 0 ? 'down' : 'up');
            }
        }
    };

    const getTileClasses = (value: number) => {
        const lightColors: { [key: number]: string } = {
            2: 'bg-[#eee4da] text-retro-text', 4: 'bg-[#ede0c8] text-retro-text',
            8: 'bg-[#f2b179] text-white', 16: 'bg-[#f59563] text-white',
            32: 'bg-[#f67c5f] text-white', 64: 'bg-[#f65e3b] text-white',
            128: 'bg-[#edcf72] text-white', 256: 'bg-[#edcc61] text-white',
            512: 'bg-[#edc850] text-white', 1024: 'bg-[#edc53f] text-white',
            2048: 'bg-[#edc22e] text-white',
        };
        const darkColors: { [key: number]: string } = {
            2: 'bg-gray-700 text-dark-text', 4: 'bg-gray-600 text-dark-text',
            8: 'bg-orange-800 text-white', 16: 'bg-orange-700 text-white',
            32: 'bg-red-800 text-white', 64: 'bg-red-700 text-white',
            128: 'bg-yellow-800 text-white', 256: 'bg-yellow-700 text-white',
            512: 'bg-yellow-600 text-white', 1024: 'bg-indigo-700 text-white',
            2048: 'bg-indigo-800 text-white',
        };
        const colors = theme === 'light' ? lightColors : darkColors;
        return colors[value] || (theme === 'light' ? 'bg-[#cdc1b4]' : 'bg-dark-border/50');
    };

    return (
        <div className="w-full flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 p-4 text-retro-text dark:text-dark-text">
            <div className="flex justify-between items-center w-full max-w-md mb-4">
                <h1 className="text-4xl sm:text-5xl uppercase">2048</h1>
                <div className="flex gap-2 text-center">
                    <div className="bg-retro-ui text-retro-ui-text p-2 dark:bg-dark-ui dark:text-dark-ui-text">
                        <span className="text-sm block -mb-1">SCORE</span>
                        <span className="text-2xl">{score}</span>
                    </div>
                    <button onClick={initializeBoard} className="bg-retro-ui text-retro-ui-text p-2 hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">New Game</button>
                </div>
            </div>
            <div
                ref={containerRef} 
                className="w-full max-w-md p-2 bg-retro-border/80 dark:bg-dark-border/80 relative touch-none aspect-square"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                {gameOver && (
                     <div className="absolute inset-0 bg-retro-bg/90 dark:bg-dark-bg/90 flex flex-col items-center justify-center text-center p-4 z-10">
                        <h2 className="text-5xl">Game Over</h2>
                        <button onClick={initializeBoard} className="mt-4 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">Play Again</button>
                    </div>
                )}
                <div className="w-full h-full grid grid-cols-4 gap-2">
                    {board.map((row, r) =>
                        row.map((tile, c) => (
                            <div key={`${r}-${c}`} className={`w-full h-full flex items-center justify-center text-xl sm:text-3xl font-bold transition-all duration-300 ${getTileClasses(tile)}`}>
                                {tile > 0 ? tile : ''}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Game2048;