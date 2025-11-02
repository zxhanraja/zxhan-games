

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useInterval } from '../../hooks/useInterval';
import { useAppContext } from '../../context/AppContext';
import { GameComponentProps } from '../../types';

const GRID_SIZE = 30;
const SPEED = 120;
const SNAKE_START = [[8, 7], [8, 8]];
const APPLE_START = [8, 3];


type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
const isTouchDevice = 'ontouchstart' in window;

const SnakeGame: React.FC<GameComponentProps> = ({ setHighScore }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [snake, setSnake] = useState(SNAKE_START);
    const [apple, setApple] = useState(APPLE_START);
    const [dir, setDir] = useState<Direction | null>(null);
    const [speed, setSpeed] = useState<number | null>(null);
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState(0);
    const { theme } = useAppContext();
    
    const [scale, setScale] = useState(20);
    const dirRef = useRef(dir);
    useEffect(() => {
        dirRef.current = dir;
    }, [dir]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (canvas && canvas.parentElement) {
            const handleResize = () => {
                const size = Math.min(canvas.parentElement!.clientWidth, canvas.parentElement!.clientHeight);
                if (size > 0) {
                    canvas.width = size;
                    canvas.height = size;
                    setScale(size / GRID_SIZE);
                }
            };
            handleResize();
            window.addEventListener('resize', handleResize);
            return () => window.removeEventListener('resize', handleResize);
        }
    }, [speed]);

    const startGame = () => {
        setSnake(SNAKE_START);
        setApple(APPLE_START);
        setDir('RIGHT');
        setSpeed(SPEED);
        setGameOver(false);
        setScore(0);
    };

    const endGame = useCallback(() => {
        setSpeed(null);
        setGameOver(true);
        setHighScore(score);
    }, [score, setHighScore]);

    const createApple = (currentSnake: number[][]) => {
        let newApple: number[];
        do {
            newApple = apple.map(() => Math.floor(Math.random() * GRID_SIZE));
        } while (checkCollision(newApple, currentSnake));
        return newApple;
    };

    const checkCollision = (piece: number[], sn: number[][] = snake) => {
        if (
            piece[0] >= GRID_SIZE ||
            piece[0] < 0 ||
            piece[1] >= GRID_SIZE ||
            piece[1] < 0
        )
            return true;

        for (const segment of sn) {
            if (piece[0] === segment[0] && piece[1] === segment[1]) return true;
        }
        return false;
    };

    const handleDirectionChange = useCallback((newDir: Direction) => {
        const currentDir = dirRef.current;
        if (!currentDir || (currentDir === 'UP' && newDir !== 'DOWN') || (currentDir === 'DOWN' && newDir !== 'UP') ||
            (currentDir === 'LEFT' && newDir !== 'RIGHT') || (currentDir === 'RIGHT' && newDir !== 'LEFT')) {
            setDir(newDir);
        }
    }, []);
    
    const moveSnake = useCallback((e: KeyboardEvent) => {
        const key = e.key;
        let newDir: Direction | null = null;
        if (key === 'ArrowUp' || key.toLowerCase() === 'w') newDir = 'UP';
        else if (key === 'ArrowDown' || key.toLowerCase() === 's') newDir = 'DOWN';
        else if (key === 'ArrowLeft' || key.toLowerCase() === 'a') newDir = 'LEFT';
        else if (key === 'ArrowRight' || key.toLowerCase() === 'd') newDir = 'RIGHT';

        if (newDir) {
            e.preventDefault();
            handleDirectionChange(newDir);
        }
    }, [handleDirectionChange]);

    const gameLoop = useCallback(() => {
        const snakeCopy = JSON.parse(JSON.stringify(snake));
        const newSnakeHead = [snakeCopy[0][0], snakeCopy[0][1]];

        if (dir === 'UP') newSnakeHead[1] -= 1;
        if (dir === 'DOWN') newSnakeHead[1] += 1;
        if (dir === 'LEFT') newSnakeHead[0] -= 1;
        if (dir === 'RIGHT') newSnakeHead[0] += 1;

        if (checkCollision(newSnakeHead)) {
            endGame();
            return;
        }

        snakeCopy.unshift(newSnakeHead);
        if (newSnakeHead[0] === apple[0] && newSnakeHead[1] === apple[1]) {
            setScore(prev => prev + 1);
            setApple(createApple(snakeCopy));
        } else {
            snakeCopy.pop();
        }
        setSnake(snakeCopy);
    }, [snake, apple, dir, endGame]);

    useEffect(() => {
        const context = canvasRef.current?.getContext('2d');
        if (context) {
            context.setTransform(scale, 0, 0, scale, 0, 0);
            context.clearRect(0, 0, GRID_SIZE, GRID_SIZE);
            context.fillStyle = theme === 'light' ? '#4a5a67' : '#b0b0b0';
            snake.forEach(([x, y]) => context.fillRect(x, y, 1, 1));
            context.fillStyle = theme === 'light' ? '#f26d7d' : '#ff8a80';
            context.fillRect(apple[0], apple[1], 1, 1);
        }
    }, [snake, apple, gameOver, theme, scale]);

    useInterval(gameLoop, speed);
    
    useEffect(() => {
        window.addEventListener('keydown', moveSnake);
        return () => window.removeEventListener('keydown', moveSnake);
    }, [moveSnake]);

    const DPadButton: React.FC<{ dir: Direction, children: React.ReactNode, className?: string }> = ({ dir, children, className }) => (
        <button onTouchStart={(e) => { e.preventDefault(); handleDirectionChange(dir); }} onClick={(e) => { e.preventDefault(); handleDirectionChange(dir); }}
            className={`w-16 h-16 sm:w-20 sm:h-20 bg-retro-ui/70 dark:bg-dark-ui/70 text-retro-ui-text dark:text-dark-ui-text text-3xl flex items-center justify-center active:scale-95 transition-transform ${className}`}>
            {children}
        </button>
    );

    return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50">
            <div className="relative flex-grow w-full flex items-center justify-center overflow-hidden">
                <canvas
                    ref={canvasRef}
                    className="max-w-full max-h-full"
                />
                {(gameOver || speed === null) && (
                    <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                        <h2 className="text-4xl sm:text-5xl text-retro-text dark:text-dark-text">{gameOver ? 'Game Over' : 'Snake'}</h2>
                        {gameOver && <p className="text-2xl sm:text-3xl mt-2 text-retro-accent dark:text-dark-accent">Your Score: {score}</p>}
                        <button onClick={startGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl hover:opacity-90 transition-opacity dark:bg-dark-ui dark:text-dark-ui-text">
                            {gameOver ? 'Play Again' : 'Start Game'}
                        </button>
                    </div>
                )}
            </div>
            {isTouchDevice && !gameOver && (
                <div className="flex-shrink-0 grid gap-1 w-auto py-1" style={{gridTemplateAreas: `". up ." "left . right" ". down ."`}}>
                    <DPadButton dir="UP" className="[grid-area:up]">▲</DPadButton>
                    <DPadButton dir="LEFT" className="[grid-area:left]">◀</DPadButton>
                    <DPadButton dir="RIGHT" className="[grid-area:right]">▶</DPadButton>
                    <DPadButton dir="DOWN" className="[grid-area:down]">▼</DPadButton>
                </div>
            )}
        </div>
    );
};

export default SnakeGame;