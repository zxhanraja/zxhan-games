
import React, { useState, useEffect } from 'react';
import { GameComponentProps } from '../../types';

const NUM_DISCS = 4;

const TowerOfHanoi: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [rods, setRods] = useState<number[][]>([[], [], []]);
  const [selectedRod, setSelectedRod] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [isWon, setIsWon] = useState(false);

  useEffect(() => {
    const initialDiscs = Array.from({ length: NUM_DISCS }, (_, i) => NUM_DISCS - i);
    setRods([initialDiscs, [], []]);
    setMoves(0);
    setIsWon(false);
  }, []);

  const handleRodClick = (rodIndex: number) => {
    if (isWon) return;
    if (selectedRod === null) {
      if (rods[rodIndex].length > 0) {
        setSelectedRod(rodIndex);
      }
    } else {
      const fromRod = rods[selectedRod];
      const toRod = rods[rodIndex];
      const discToMove = fromRod[fromRod.length - 1];
      
      if (toRod.length === 0 || discToMove < toRod[toRod.length - 1]) {
        const newRods = rods.map(r => [...r]);
        newRods[selectedRod].pop();
        newRods[rodIndex].push(discToMove);
        setRods(newRods);
        setMoves(m => m + 1);
        if (newRods[2].length === NUM_DISCS) {
          setIsWon(true);
          setHighScore(moves + 1);
        }
      }
      setSelectedRod(null);
    }
  };

  const discColors = ['#f44336', '#9c27b0', '#3f51b5', '#03a9f4', '#4caf50'];
  
  return (
    <div className="w-full flex flex-col items-center justify-center p-4">
      <h2 className="text-2xl mb-4">Moves: {moves}</h2>
      <div className="flex justify-around w-full max-w-lg h-48 items-end">
        {rods.map((rod, rodIndex) => (
          <div key={rodIndex} onClick={() => handleRodClick(rodIndex)}
            className={`w-1/3 h-full border-b-4 border-retro-border dark:border-dark-border flex flex-col-reverse items-center pt-2
            ${selectedRod === rodIndex ? 'bg-yellow-200 dark:bg-yellow-800' : 'cursor-pointer hover:bg-retro-ui/20'}`}>
            {rod.map((discSize) => (
              <div key={discSize}
                style={{ width: `${20 + discSize * 15}%`, backgroundColor: discColors[discSize - 1] }}
                className="h-6 mb-0.5 rounded-md"
              />
            ))}
          </div>
        ))}
      </div>
      {isWon && <p className="mt-4 text-3xl text-retro-accent">You Won!</p>}
    </div>
  );
};

export default TowerOfHanoi;
