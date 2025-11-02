

import React, { useState, useEffect, useRef } from 'react';
import { GameComponentProps } from '../../types';

type GameState = 'waiting' | 'ready' | 'clickedTooSoon' | 'result';

const ReactionTimeGame: React.FC<GameComponentProps> = ({ setHighScore }) => {
    const [state, setState] = useState<GameState>('waiting');
    const [reactionTime, setReactionTime] = useState<number | null>(null);
    const timerRef = useRef<number | null>(null);
    const startTimeRef = useRef<number | null>(null);

    const startTest = () => {
        setState('waiting');
        setReactionTime(null);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => {
            setState('ready');
            startTimeRef.current = Date.now();
        }, Math.random() * 3000 + 1000); // Wait 1-4 seconds
    };

    const handleClick = () => {
        if (state === 'waiting') {
            if (timerRef.current) clearTimeout(timerRef.current);
            setState('clickedTooSoon');
        } else if (state === 'ready') {
            if(startTimeRef.current) {
                const time = Date.now() - startTimeRef.current;
                setReactionTime(time);
                setHighScore(time);
            }
            setState('result');
        } else {
            startTest();
        }
    };

    useEffect(() => {
        startTest();
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const getScreenContent = () => {
        switch (state) {
            case 'waiting':
                return {
                    bgColor: 'bg-blue-500 dark:bg-blue-800',
                    textColor: 'text-retro-ui-text dark:text-dark-ui-text',
                    text: 'Wait for Green...',
                    instruction: 'Click when the screen turns green.',
                };
            case 'ready':
                return {
                    bgColor: 'bg-green-500 dark:bg-green-600',
                    textColor: 'text-retro-ui-text dark:text-dark-ui-text',
                    text: 'CLICK!',
                    instruction: 'Click as fast as you can!',
                };
            case 'clickedTooSoon':
                return {
                    bgColor: 'bg-yellow-400 dark:bg-yellow-600',
                    textColor: 'text-retro-text dark:text-dark-text',
                    text: 'Too Soon!',
                    instruction: 'You clicked before the screen turned green. Click to try again.',
                };
            case 'result':
                return {
                    bgColor: 'bg-retro-bg dark:bg-dark-bg',
                    textColor: 'text-retro-text dark:text-dark-text',
                    text: `${reactionTime} ms`,
                    instruction: `Your reaction time. Click to play again.`,
                };
        }
    };

    const { bgColor, textColor, text, instruction } = getScreenContent();

    return (
        <div
            className={`w-full flex flex-col items-center justify-center cursor-pointer transition-colors duration-200 p-4 text-center aspect-video ${bgColor} ${textColor}`}
            onClick={handleClick}
            role="button"
            tabIndex={0}
        >
            <h2 className="text-5xl sm:text-7xl">{text}</h2>
            <p className="mt-4 text-xl sm:text-2xl">{instruction}</p>
        </div>
    );
};

export default ReactionTimeGame;