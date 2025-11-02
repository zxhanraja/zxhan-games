import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PawPrint, Heart, Star, Cloud, Sun, Moon, Snowflake, Anchor } from 'lucide-react';
import { GameComponentProps } from '../../types';

const icons = [PawPrint, Heart, Star, Cloud, Sun, Moon, Snowflake, Anchor];
const cardValues = [...icons, ...icons];

interface Card {
    id: number;
    value: React.ComponentType<{ className?: string }>;
    isFlipped: boolean;
    isMatched: boolean;
}

const shuffleArray = <T,>(array: T[]): T[] => {
    return array.sort(() => Math.random() - 0.5);
};

const MemoryFlipGame: React.FC<GameComponentProps> = ({ setHighScore }) => {
    const [cards, setCards] = useState<Card[]>([]);
    const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);
    const [isGameWon, setIsGameWon] = useState(false);

    const initializeGame = useCallback(() => {
        const shuffledValues = shuffleArray(cardValues);
        setCards(
            shuffledValues.map((value, index) => ({
                id: index,
                value,
                isFlipped: false,
                isMatched: false,
            }))
        );
        setFlippedIndices([]);
        setMoves(0);
        setIsGameWon(false);
    }, []);

    useEffect(() => {
        initializeGame();
    }, [initializeGame]);
    
    const calculateScore = (finalMoves: number) => {
        if (finalMoves === 0) return 0;
        return Math.max(0, 1000 - (finalMoves - icons.length) * 40);
    }

    useEffect(() => {
        if (cards.length > 0 && cards.every(c => c.isMatched)) {
            setIsGameWon(true);
            setHighScore(calculateScore(moves));
        }
    }, [cards, moves, setHighScore]);

    useEffect(() => {
        if (flippedIndices.length === 2) {
            const [firstIndex, secondIndex] = flippedIndices;
            const firstCard = cards[firstIndex];
            const secondCard = cards[secondIndex];

            if (firstCard.value === secondCard.value) {
                setCards(prev => prev.map(card => 
                    card.value === firstCard.value ? { ...card, isMatched: true } : card
                ));
                setFlippedIndices([]);
            } else {
                setTimeout(() => {
                    setCards(prev => prev.map((card, index) => 
                        index === firstIndex || index === secondIndex ? { ...card, isFlipped: false } : card
                    ));
                    setFlippedIndices([]);
                }, 1000);
            }
        }
    }, [flippedIndices, cards]);

    const handleCardClick = (index: number) => {
        if (isGameWon || flippedIndices.length >= 2 || cards[index].isFlipped) {
            return;
        }

        setCards(prev => prev.map((card, i) => 
            i === index ? { ...card, isFlipped: true } : card
        ));

        setFlippedIndices(prev => [...prev, index]);
        if (flippedIndices.length === 0) { 
            setMoves(prev => prev + 1);
        }
    };
    
    return (
        <div className="w-full flex flex-col items-center justify-center bg-retro-bg/50 dark:bg-dark-bg/50 p-4">
            <div className="flex justify-between w-full max-w-md mb-4 text-retro-text dark:text-dark-text">
                 <h2 className="text-3xl uppercase">Memory Flip</h2>
                 <div className="text-2xl">Moves: {moves}</div>
            </div>
            <div className="w-full max-w-md aspect-square grid grid-cols-4 gap-2">
                {cards.map((card, index) => (
                    <div key={card.id} className="w-full h-full [perspective:1000px]" onClick={() => handleCardClick(index)}>
                         <motion.div 
                            className="relative w-full h-full transition-transform duration-500"
                            style={{ transformStyle: 'preserve-3d' }}
                            animate={{ rotateY: card.isFlipped || card.isMatched ? 180 : 0 }}
                         >
                            <div className="absolute w-full h-full [backface-visibility:hidden] bg-retro-ui dark:bg-dark-ui border-2 border-retro-border/50 flex items-center justify-center text-retro-accent dark:text-dark-accent text-4xl">
                                ?
                            </div>
                            <div className="absolute w-full h-full [backface-visibility:hidden] bg-retro-bg dark:bg-dark-bg border-2 border-retro-border dark:border-dark-border flex items-center justify-center" style={{ transform: 'rotateY(180deg)' }}>
                                <card.value className="w-3/4 h-3/4 text-retro-text dark:text-dark-text" />
                            </div>
                        </motion.div>
                    </div>
                ))}
            </div>
            <AnimatePresence>
                {isGameWon && (
                     <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center"
                     >
                        <h2 className="text-5xl text-retro-accent dark:text-dark-accent">You Won!</h2>
                        <p className="text-3xl mt-2 text-retro-text dark:text-dark-text">Total Moves: {moves}</p>
                        <button onClick={initializeGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 transition-opacity dark:bg-dark-ui dark:text-dark-ui-text">
                            Play Again
                        </button>
                     </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MemoryFlipGame;