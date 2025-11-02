

import React, { useState, useEffect, useCallback } from 'react';
import { useAppContext } from '../../context/AppContext';
import { GameComponentProps } from '../../types';
import { WORDLE_WORDS } from '../../constants/puzzles';

const WORD_LENGTH = 5;
const MAX_GUESSES = 6;

type LetterState = 'correct' | 'present' | 'absent' | 'idle';

const WordleClone: React.FC<GameComponentProps> = ({ setHighScore }) => {
    const [solution, setSolution] = useState('');
    const [guesses, setGuesses] = useState<string[]>(Array(MAX_GUESSES).fill(''));
    const [currentGuessIndex, setCurrentGuessIndex] = useState(0);
    const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
    const [keyStates, setKeyStates] = useState<Record<string, LetterState>>({});
    const { theme } = useAppContext();

    const startGame = useCallback(() => {
        const randomSolution = WORDLE_WORDS[Math.floor(Math.random() * WORDLE_WORDS.length)];
        setSolution(randomSolution);
        setGuesses(Array(MAX_GUESSES).fill(''));
        setCurrentGuessIndex(0);
        setGameState('playing');
        setKeyStates({});
    }, []);

    useEffect(() => {
        startGame();
    }, [startGame]);

    const getTileState = (letter: string, index: number, guess: string): LetterState => {
        if (!guess) return 'idle';
        if (solution[index] === letter) return 'correct';
        if (solution.includes(letter)) return 'present';
        return 'absent';
    };

    const handleKeyPress = (key: string) => {
        if (gameState !== 'playing') return;
        
        const currentGuess = guesses[currentGuessIndex];

        if (key === 'ENTER' && currentGuess.length === WORD_LENGTH) {
            const newGuesses = [...guesses];
            newGuesses[currentGuessIndex] = currentGuess;
            setGuesses(newGuesses);
            
            const newKeyStates = { ...keyStates };
            currentGuess.split('').forEach((letter, index) => {
                const state = getTileState(letter, index, currentGuess);
                if (!newKeyStates[letter] || (state === 'correct')) {
                    newKeyStates[letter] = state;
                } else if (newKeyStates[letter] !== 'correct' && state === 'present') {
                    newKeyStates[letter] = state;
                } else if (!newKeyStates[letter]) {
                    newKeyStates[letter] = state;
                }
            });
            setKeyStates(newKeyStates);

            if (currentGuess === solution) {
                setGameState('won');
                setHighScore(MAX_GUESSES - currentGuessIndex + 1); // Score based on guesses left
            } else if (currentGuessIndex === MAX_GUESSES - 1) {
                setGameState('lost');
            } else {
                setCurrentGuessIndex(prev => prev + 1);
            }
        } else if (key === 'BACKSPACE') {
            setGuesses(prev => {
                const newGuesses = [...prev];
                newGuesses[currentGuessIndex] = currentGuess.slice(0, -1);
                return newGuesses;
            });
        } else if (currentGuess.length < WORD_LENGTH && /^[A-Z]$/.test(key)) {
             setGuesses(prev => {
                const newGuesses = [...prev];
                newGuesses[currentGuessIndex] += key;
                return newGuesses;
            });
        }
    };

    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        handleKeyPress(event.key.toUpperCase());
    }, [gameState, guesses, currentGuessIndex, solution]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    const getTileClasses = (state: LetterState) => {
        const lightClasses: Record<LetterState, string> = {
            idle: 'border-retro-border/50',
            correct: 'bg-green-500 text-retro-ui-text border-green-500',
            present: 'bg-yellow-500 text-retro-ui-text border-yellow-500',
            absent: 'bg-retro-ui/70 text-retro-ui-text border-retro-ui/70',
        };
        const darkClasses: Record<LetterState, string> = {
            idle: 'border-dark-border',
            correct: 'bg-green-600 text-dark-ui-text border-green-600',
            present: 'bg-yellow-600 text-dark-ui-text border-yellow-600',
            absent: 'bg-dark-ui text-dark-ui-text border-dark-ui',
        };
        return theme === 'light' ? lightClasses[state] : darkClasses[state];
    };
    
    const keyboardLayout = [
        ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
        ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
        ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE']
    ];

    return (
        <div className="w-full flex flex-col items-center justify-start bg-retro-bg/50 dark:bg-dark-bg/50 p-1 sm:p-2">
            <div className="flex-grow flex flex-col items-center justify-center w-full max-w-xs my-4">
                <div className="grid grid-rows-6 gap-1 w-full" style={{ aspectRatio: '5 / 6' }}>
                    {guesses.map((guess, guessIndex) => (
                        <div key={guessIndex} className="grid grid-cols-5 gap-1">
                            {Array.from({length: WORD_LENGTH}).map((_, letterIndex) => {
                                const letter = guess[letterIndex] || '';
                                const state = guessIndex < currentGuessIndex ? getTileState(letter, letterIndex, guess) : 'idle';
                                return (
                                    <div key={letterIndex} className={`w-full h-full border-2 flex items-center justify-center text-3xl uppercase font-bold ${getTileClasses(state)}`}>
                                        {letter}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>

            <div className="space-y-1 w-full max-w-md pb-2">
                {keyboardLayout.map((row, rowIndex) => (
                    <div key={rowIndex} className="flex justify-center gap-1">
                        {row.map(key => (
                            <button
                                key={key}
                                onClick={() => handleKeyPress(key)}
                                className={`h-12 flex-1 flex items-center justify-center rounded-none transition-colors border-2 text-xs sm:text-base
                                    ${key.length > 1 ? 'flex-grow-[1.5]' : 'flex-grow'}
                                    ${getTileClasses(keyStates[key] || 'idle')}
                                    ${!keyStates[key] ? 'bg-retro-ui/30 hover:bg-retro-ui/50 dark:bg-dark-ui/60 dark:hover:bg-dark-ui' : ''}
                                `}
                            >
                                {key === 'BACKSPACE' ? '⌫' : key}
                            </button>
                        ))}
                    </div>
                ))}
            </div>

             {(gameState === 'won' || gameState === 'lost') && (
                <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                    <h2 className="text-5xl text-retro-text dark:text-dark-text">{gameState === 'won' ? 'You Won!' : 'Game Over'}</h2>
                    <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">The word was: {solution}</p>
                    <button onClick={startGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                        Play Again
                    </button>
                </div>
            )}
        </div>
    );
};

export default WordleClone;