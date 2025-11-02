

import React, { useEffect, useReducer, useCallback, useRef, useState } from 'react';
import { useInterval } from '../../hooks/useInterval';
import { GameComponentProps } from '../../types';
import { useAppContext } from '../../context/AppContext';

const COLS = 10;
const ROWS = 20;

const TETROMINOS = {
    0: { shape: [[0]], color: 'transparent' },
    I: { shape: [[1, 1, 1, 1]], color: '#4dd0e1' }, // cyan
    J: { shape: [[1, 0, 0], [1, 1, 1]], color: '#42a5f5' }, // blue
    L: { shape: [[0, 0, 1], [1, 1, 1]], color: '#ffa726' }, // orange
    O: { shape: [[1, 1], [1, 1]], color: '#ffee58' }, // yellow
    S: { shape: [[0, 1, 1], [1, 1, 0]], color: '#66bb6a' }, // green
    T: { shape: [[0, 1, 0], [1, 1, 1]], color: '#ab47bc' }, // purple
    Z: { shape: [[1, 1, 0], [0, 1, 1]], color: '#ef5350' }, // red
};
type TetrominoKey = keyof typeof TETROMINOS;

type StageCell = [TetrominoKey, 'clear' | 'merged' | 'player'];
type Stage = StageCell[][];
type Player = {
    pos: { x: number; y: number };
    tetromino: (number)[][];
    key: TetrominoKey;
    collided: boolean;
};

type GameState = {
    stage: Stage;
    player: Player;
    nextTetrominoKey: TetrominoKey;
    score: number;
    rows: number;
    level: number;
    dropTime: number | null;
    gameOver: boolean;
};

const createStage = (): Stage => Array.from(Array(ROWS), () => new Array(COLS).fill([0, 'clear']));

const randomTetromino = (): TetrominoKey => {
    const tetrominos: TetrominoKey[] = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
    return tetrominos[Math.floor(Math.random() * tetrominos.length)];
};

const initialState: GameState = {
    stage: createStage(),
    player: { pos: { x: 0, y: 0 }, tetromino: [[0]], key: 0, collided: false },
    nextTetrominoKey: randomTetromino(),
    score: 0,
    rows: 0,
    level: 0,
    dropTime: 1000,
    gameOver: true,
};

function gameReducer(state: GameState, action: { type: string; payload?: any; }): GameState {
    switch (action.type) {
        case 'START_GAME':
            const firstKey = randomTetromino();
            return {
                ...initialState,
                stage: createStage(),
                player: {
                    pos: { x: COLS / 2 - 2, y: 0 },
                    tetromino: TETROMINOS[firstKey].shape,
                    key: firstKey,
                    collided: false,
                },
                nextTetrominoKey: randomTetromino(),
                gameOver: false,
                dropTime: 1000,
            };
        case 'PLAYER_MOVE':
            return { ...state, player: { ...state.player, pos: { x: state.player.pos.x + action.payload.x, y: state.player.pos.y + action.payload.y } } };
        case 'PLAYER_ROTATE':
            return { ...state, player: { ...state.player, tetromino: action.payload.tetromino, pos: action.payload.pos } };
        case 'PLAYER_RESET':
             const newKey = state.nextTetrominoKey;
             return {
                ...state,
                player: {
                    pos: { x: COLS / 2 - 1, y: 0 },
                    tetromino: TETROMINOS[newKey].shape,
                    key: newKey,
                    collided: false,
                },
                nextTetrominoKey: randomTetromino(),
            };
        case 'PLAYER_COLLIDE':
            return { ...state, player: { ...state.player, collided: true } };
        case 'UPDATE_STAGE':
            return { ...state, stage: action.payload.newStage };
        case 'UPDATE_SCORE_AND_LEVEL':
            const totalRows = state.rows + action.payload.rows;
            const newLevel = Math.floor(totalRows / 10);
            return {
                ...state,
                score: state.score + action.payload.points,
                rows: totalRows,
                level: newLevel,
                dropTime: Math.max(1000 - newLevel * 90, 100),
            };
        case 'GAME_OVER':
            return { ...state, gameOver: true, dropTime: null };
        default:
            return state;
    }
}
const isTouchDevice = 'ontouchstart' in window;

const TetrisGame: React.FC<GameComponentProps> = ({ setHighScore }) => {
    const { theme } = useAppContext();
    const gameBoardContainerRef = useRef<HTMLDivElement>(null);
    const [blockSize, setBlockSize] = useState(20);
    const [state, dispatch] = useReducer(gameReducer, initialState);
    const { player, stage, gameOver, score, rows, nextTetrominoKey, dropTime } = state;
    
    useEffect(() => {
        const gameBoardContainer = gameBoardContainerRef.current;
        if (gameBoardContainer) {
            const handleResize = () => {
                const { clientWidth, clientHeight } = gameBoardContainer;
                const blockW = clientWidth / COLS;
                const blockH = clientHeight / ROWS;
                setBlockSize(Math.floor(Math.min(blockW, blockH)));
            };
            handleResize();
            window.addEventListener('resize', handleResize);
            return () => window.removeEventListener('resize', handleResize);
        }
    }, [gameOver]);

    const checkCollision = (p: Player, s: Stage, { x: moveX, y: moveY }: { x: number, y: number }): boolean => {
        for (let y = 0; y < p.tetromino.length; y += 1) {
            for (let x = 0; x < p.tetromino[y].length; x += 1) {
                if (p.tetromino[y][x] !== 0) {
                    if (
                        !s[y + p.pos.y + moveY] ||
                        !s[y + p.pos.y + moveY][x + p.pos.x + moveX] ||
                        s[y + p.pos.y + moveY][x + p.pos.x + moveX][1] !== 'clear'
                    ) {
                        return true;
                    }
                }
            }
        }
        return false;
    };

    const startGame = () => dispatch({ type: 'START_GAME' });

    const movePlayer = useCallback((dir: number) => {
        if (!checkCollision(player, stage, { x: dir, y: 0 })) {
            dispatch({ type: 'PLAYER_MOVE', payload: { x: dir, y: 0 } });
        }
    }, [player, stage]);
    
    const rotate = (matrix: (number)[][]): (number)[][] => {
        const rotated = matrix.map((_, index) => matrix.map(col => col[index]));
        return rotated.map(row => row.reverse());
    };

    const playerRotate = useCallback(() => {
        const clonedPlayer = JSON.parse(JSON.stringify(player));
        clonedPlayer.tetromino = rotate(clonedPlayer.tetromino);

        let offset = 1;
        while (checkCollision(clonedPlayer, stage, { x: 0, y: 0 })) {
            clonedPlayer.pos.x += offset;
            offset = -(offset + (offset > 0 ? 1 : -1));
            if (offset > clonedPlayer.tetromino[0].length) {
                return; // Can't rotate
            }
        }
        dispatch({ type: 'PLAYER_ROTATE', payload: { tetromino: clonedPlayer.tetromino, pos: clonedPlayer.pos } });
    }, [player, stage]);

    const drop = useCallback(() => {
        if (!checkCollision(player, stage, { x: 0, y: 1 })) {
            dispatch({ type: 'PLAYER_MOVE', payload: { x: 0, y: 1 } });
        } else {
            if (player.pos.y < 1) {
                dispatch({ type: 'GAME_OVER' });
                setHighScore(score);
                return;
            }
            dispatch({ type: 'PLAYER_COLLIDE' });
        }
    }, [player, stage, score, setHighScore]);
    
    useEffect(() => {
      if(player.collided) {
          const newStage = JSON.parse(JSON.stringify(stage));
          player.tetromino.forEach((row, y) => {
              row.forEach((value, x) => {
                  if (value !== 0) {
                      newStage[y + player.pos.y][x + player.pos.x] = [player.key, 'merged'];
                  }
              });
          });
          
          let rowsCleared = 0;
          const clearedStage = newStage.reduce((acc: Stage, row: StageCell[]) => {
              if (row.findIndex(cell => cell[0] === 0) === -1) {
                  rowsCleared++;
                  acc.unshift(new Array(COLS).fill([0, 'clear']));
                  return acc;
              }
              acc.push(row);
              return acc;
          }, []);
          
          if (rowsCleared > 0) {
            const linePoints = [0, 40, 100, 300, 1200];
            dispatch({ type: 'UPDATE_SCORE_AND_LEVEL', payload: { points: linePoints[rowsCleared] * (state.level + 1) , rows: rowsCleared } });
          }

          dispatch({ type: 'UPDATE_STAGE', payload: { newStage: clearedStage } });
          dispatch({ type: 'PLAYER_RESET' });
      }
    }, [player.collided, player.key, player.pos.y, player.tetromino, stage, state.level]);

    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (!gameOver) {
            if (e.key === 'ArrowLeft') { e.preventDefault(); movePlayer(-1); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); movePlayer(1); }
            else if (e.key === 'ArrowDown') { e.preventDefault(); drop(); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); playerRotate(); }
        }
    }, [gameOver, drop, movePlayer, playerRotate]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);
    
    useInterval(drop, dropTime);

    const drawnStage = state.stage.map(row => [...row]);
    if (!gameOver) {
        player.tetromino.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    drawnStage[y + player.pos.y][x + player.pos.x] = [player.key, 'player'];
                }
            });
        });
    }

    const TouchButton: React.FC<{ onClick: () => void, children: React.ReactNode, className?: string }> = ({ onClick, children, className }) => (
        <button onTouchStart={(e) => { e.preventDefault(); onClick(); }} onClick={(e) => { e.preventDefault(); onClick(); }}
            className={`w-18 h-18 sm:w-20 sm:h-20 bg-retro-ui/70 dark:bg-dark-ui/70 text-retro-ui-text dark:text-dark-ui-text text-3xl flex items-center justify-center active:scale-95 transition-transform ${className}`}>
            {children}
        </button>
    );

    return (
        <div className="w-full flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 p-2 sm:p-4">
            {gameOver ? (
                <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                    <h2 className="text-4xl sm:text-5xl text-retro-text dark:text-dark-text">{score > 0 ? 'Game Over' : 'Tetris'}</h2>
                    {score > 0 && <p className="text-2xl sm:text-3xl mt-2 text-retro-accent dark:text-dark-accent">Final Score: {score}</p>}
                    <button onClick={startGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-xl sm:text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                        Start Game
                    </button>
                </div>
            ) : (
                <div className="w-full h-full flex flex-col sm:flex-row gap-4 items-center justify-center">
                    <div ref={gameBoardContainerRef} className="flex-grow w-full h-full flex items-center justify-center min-h-0">
                        <div className="grid border-2 border-retro-border/50 dark:border-dark-border/50" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, width: COLS * blockSize, height: ROWS * blockSize, backgroundColor: theme === 'light' ? 'rgba(0,0,0,0.1)' : 'rgba(0,0,0,0.3)' }}>
                            {drawnStage.map((row, y) => row.map((cell, x) => (
                                <div key={`${y}-${x}`} style={{ width: blockSize, height: blockSize, backgroundColor: TETROMINOS[cell[0]].color, border: '1px solid rgba(0,0,0,0.1)' }} />
                            )))}
                        </div>
                    </div>
                    
                    <div className="flex-shrink-0 flex sm:flex-col gap-4 items-center justify-between w-full sm:w-auto">
                        <aside className="w-full sm:w-32 flex flex-row sm:flex-col justify-around gap-2 text-center sm:text-left">
                            <div className="p-2 border-2 border-retro-border dark:border-dark-border">
                                <h3 className="text-base sm:text-lg">Score</h3>
                                <p className="text-xl sm:text-2xl">{score}</p>
                            </div>
                            <div className="p-2 border-2 border-retro-border dark:border-dark-border">
                                <h3 className="text-base sm:text-lg">Rows</h3>
                                <p className="text-xl sm:text-2xl">{rows}</p>
                            </div>
                            <div className="p-2 border-2 border-retro-border dark:border-dark-border">
                                <h3 className="text-base sm:text-lg">Next</h3>
                                 <div className="grid mx-auto mt-1" style={{gridTemplateColumns: `repeat(${TETROMINOS[nextTetrominoKey].shape[0].length}, 1fr)`}}>
                                    {TETROMINOS[nextTetrominoKey].shape.map((row, y) => row.map((cell, x) => (
                                        <div key={`${y}-${x}`} style={{width: blockSize / 2, height: blockSize / 2, backgroundColor: cell !== 0 ? TETROMINOS[nextTetrominoKey].color : 'transparent'}} />
                                    )))}
                                 </div>
                            </div>
                        </aside>

                         {isTouchDevice && (
                            <div className="grid grid-cols-3 gap-2 w-auto" style={{gridTemplateAreas: `". up ." "left down right"`}}>
                                <TouchButton onClick={() => movePlayer(-1)} className="[grid-area:left]">◀</TouchButton>
                                <TouchButton onClick={playerRotate} className="[grid-area:up]">▲</TouchButton>
                                <TouchButton onClick={() => movePlayer(1)} className="[grid-area:right]">▶</TouchButton>
                                <TouchButton onClick={drop} className="[grid-area:down]">▼</TouchButton>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default TetrisGame;