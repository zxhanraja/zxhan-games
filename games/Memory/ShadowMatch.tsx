
import React, { useState } from 'react';
import { GameComponentProps } from '../../types';
import { Star, Heart, Cloud } from 'lucide-react';

const shapes = [ { Icon: Star, name: 'Star' }, { Icon: Heart, name: 'Heart' }, { Icon: Cloud, name: 'Cloud' } ];

const ShadowMatch: React.FC<GameComponentProps> = ({ highScore, setHighScore }) => {
  const [currentShape, setCurrentShape] = useState(0);
  const [options, setOptions] = useState([0,1,2].sort(() => 0.5 - Math.random()));
  const [result, setResult] = useState('');
  const [gameState, setGameState] = useState<'start' | 'playing' | 'end'>('start');

  const nextRound = () => {
    const nextShapeIndex = (currentShape + 1) % shapes.length;
    setCurrentShape(nextShapeIndex);
    setOptions(o => o.sort(() => 0.5 - Math.random()));
    setResult('');
  };
  
  const startGame = () => {
    setGameState('playing');
    nextRound();
  }

  const handleSelect = (selectedIndex: number) => {
    if (result || gameState !== 'playing') return;
    if (selectedIndex === currentShape) {
      setResult('Correct!');
      setHighScore(1);
      setTimeout(nextRound, 1000);
    } else {
      setResult('Wrong!');
      setGameState('end');
    }
  };

  const { Icon } = shapes[currentShape];

  return (
    <div className="w-full flex flex-col items-center justify-center p-4 relative aspect-video">
        {gameState === 'playing' ? (
        <>
            <div className="w-24 h-24 flex items-center justify-center mb-8">
                <Icon className="w-20 h-20 text-yellow-400" />
            </div>
            <div className="flex gap-4">
                {options.map(index => {
                    const { Icon: ShadowIcon } = shapes[index];
                    return <div key={index} onClick={() => handleSelect(index)}
                        className="w-24 h-24 flex items-center justify-center bg-retro-ui/50 dark:bg-dark-ui/50 cursor-pointer hover:bg-retro-ui/70 dark:hover:bg-dark-ui/70">
                        <ShadowIcon className="w-20 h-20 text-black/70" />
                    </div>
                })}
            </div>
            <p className={`mt-4 text-2xl h-8 transition-colors ${result === 'Correct!' ? 'text-green-500' : 'text-red-500'}`}>{result}</p>
        </>
        ) : (
            <div className="absolute inset-0 bg-retro-bg/95 dark:bg-dark-bg/95 flex flex-col items-center justify-center text-center p-4">
                <h2 className="text-5xl text-retro-text dark:text-dark-text">{gameState === 'start' ? 'Shadow Match' : 'Game Over'}</h2>
                {gameState === 'end' && <p className="text-3xl mt-2 text-retro-accent dark:text-dark-accent">Final Score: {highScore}</p>}
                <button onClick={startGame} className="mt-6 bg-retro-ui text-retro-ui-text py-2 px-6 text-2xl hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text">
                    {gameState === 'start' ? 'Start Game' : 'Play Again'}
                </button>
            </div>
        )}
    </div>
  );
};

export default ShadowMatch;
