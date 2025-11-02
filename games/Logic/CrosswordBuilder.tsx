import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameComponentProps } from '../../types';
import { CROSSWORD_PUZZLES } from '../../constants/puzzles';

const CrosswordBuilder: React.FC<GameComponentProps> = ({ highScore, setHighScore }) => {
    const [puzzle, setPuzzle] = useState(CROSSWORD_PUZZLES[0]);
    const [grid, setGrid] = useState<string[][]>([]);
    const [isWon, setIsWon] = useState(false);
    const [activeClue, setActiveClue] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const [cellSize, setCellSize] = useState(40);
    const [loading, setLoading] = useState(true);

    const startGame = useCallback(() => {
        setLoading(true);
        const randomPuzzle = CROSSWORD_PUZZLES[Math.floor(Math.random() * CROSSWORD_PUZZLES.length)];
        
        setPuzzle(randomPuzzle);
        setGrid(randomPuzzle.layout.map(row => row.split('').map(char => (char === '.' || char === ' ') ? char : '.')));
        setIsWon(false);
        setActiveClue('');
        setLoading(false);
    }, []);

    useEffect(() => {
        startGame();
    }, [startGame]);

    useEffect(() => {
        const container = containerRef.current;
        if (container && puzzle.layout.length > 0) {
            const resize = () => {
                const availableWidth = container.clientWidth;
                const newSize = Math.min(40, availableWidth / puzzle.layout[0].length - 4);
                setCellSize(newSize);
            }
            resize();
            window.addEventListener('resize', resize);
            return () => window.removeEventListener('resize', resize);
        }
    }, [puzzle]);

    const handleChange = (r: number, c: number, val: string) => {
        if (isWon) return;
        const newGrid = grid.map(row => [...row]);
        newGrid[r][c] = val.toUpperCase();
        setGrid(newGrid);

        if (puzzle.layout.every((row, rowIdx) => row.split('').every((char, colIdx) => char === ' ' || char === newGrid[rowIdx][colIdx]))) {
            setIsWon(true);
            setHighScore(1);
        }
    };
    
    return (
        <div ref={containerRef} className="p-4 flex flex-col items-center justify-center w-full relative">
            {!loading && puzzle.layout.length > 0 && (
                <>
                    <div className="grid" style={{gridTemplateColumns: `repeat(${puzzle.layout[0].length}, 1fr)`}}>
                    {grid.map((row, r) => row.map((cell, c) => (
                        puzzle.layout[r][c] === ' ' ? <div key={`${r}-${c}`} style={{width: cellSize, height: cellSize}} /> :
                        <input key={`${r}-${c}`} value={cell === '.' ? '' : cell} maxLength={1}
                            onFocus={() => setActiveClue(puzzle.clues[`${r},${c}`] || activeClue)}
                            onChange={e => handleChange(r,c,e.target.value)}
                            className="text-center border-2 bg-retro-bg dark:bg-dark-bg border-retro-border dark:border-dark-border text-retro-text dark:text-dark-text"
                            style={{width: cellSize, height: cellSize, fontSize: cellSize * 0.6}}
                            readOnly={isWon}
                        />
                    )))}
                    </div>
                    <p className="mt-4 h-6 text-sm sm:text-base text-center">{activeClue}</p>
                </>
            )}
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

export default CrosswordBuilder;