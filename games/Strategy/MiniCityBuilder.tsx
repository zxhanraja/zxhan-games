
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameComponentProps } from '../../types';
import { Home, Building, Trees, DollarSign, Smile } from 'lucide-react';

const GRID_SIZE = 10;
type BuildingType = 'residential' | 'commercial' | 'park';
type Cell = { building: BuildingType | null };

const MiniCityBuilder: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingType | null>(null);
  const [money, setMoney] = useState(100);
  const [population, setPopulation] = useState(0);
  const [happiness, setHappiness] = useState(50);
  const gridContainerRef = useRef<HTMLDivElement>(null);

  const BUILDING_COSTS: Record<BuildingType, number> = { residential: 20, commercial: 30, park: 15 };
  
  const resetGame = useCallback(() => {
    setGrid(Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill({ building: null })));
    setMoney(100); setPopulation(0); setHappiness(50);
  }, []);

  useEffect(() => { resetGame() }, [resetGame]);

  const calculateGameStats = useCallback(() => {
    let newPop = 0; let newHappiness = 50; let income = 0;
    grid.forEach((row, r) => row.forEach((cell, c) => {
      if (cell.building === 'residential') newPop += 5;
      if (cell.building === 'commercial') income += 5;
      if (cell.building === 'park') newHappiness += 2;
    }));
    setPopulation(newPop);
    setHappiness(Math.min(100, newHappiness));
    setMoney(m => m + income);
    setHighScore(newHappiness);
  }, [grid, setHighScore]);
  
  useEffect(() => {
    const timer = setInterval(calculateGameStats, 5000); // Update stats every 5s
    return () => clearInterval(timer);
  }, [calculateGameStats]);

  const handleCellClick = (r: number, c: number) => {
    if (selectedBuilding && money >= BUILDING_COSTS[selectedBuilding] && !grid[r][c].building) {
      const newGrid = grid.map(row => [...row]);
      newGrid[r][c] = { building: selectedBuilding };
      setGrid(newGrid);
      setMoney(m => m - BUILDING_COSTS[selectedBuilding!]);
      calculateGameStats();
    }
  };

  const buildingIcons = {
    residential: <Home className="w-4 h-4 sm:w-6 sm:h-6" />, 
    commercial: <Building className="w-4 h-4 sm:w-6 sm:h-6" />, 
    park: <Trees className="w-4 h-4 sm:w-6 sm:h-6" />,
  };

  return (
    <div className="w-full flex flex-col items-center justify-center p-2 sm:p-4 gap-4">
      <div className="w-full flex flex-wrap justify-around text-base sm:text-xl gap-x-4 gap-y-2">
        <div className="flex items-center gap-2"><DollarSign /> ${money}</div>
        <div className="flex items-center gap-2"><Home /> {population}</div>
        <div className="flex items-center gap-2"><Smile /> {happiness}%</div>
      </div>

      <div ref={gridContainerRef} className="flex-grow w-full flex items-center justify-center">
        <div className="grid aspect-square max-w-full max-h-full" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}>
            {grid.map((row, r) => row.map((cell, c) => (
            <div key={`${r}-${c}`} onClick={() => handleCellClick(r,c)}
                className={`flex items-center justify-center cursor-pointer border border-retro-border/20
                ${cell.building === 'residential' ? 'bg-blue-400' : cell.building === 'commercial' ? 'bg-red-400' : cell.building === 'park' ? 'bg-green-400' : 'bg-gray-300 hover:bg-gray-400'}`}>
                {cell.building && buildingIcons[cell.building]}
            </div>
            )))}
        </div>
      </div>

      <div className="w-full flex flex-col sm:flex-row justify-center items-center gap-2 mt-2">
          {Object.keys(BUILDING_COSTS).map(b => (
            <button key={b} onClick={() => setSelectedBuilding(b as BuildingType)}
              className={`p-2 w-full sm:w-auto flex items-center justify-center gap-2 border-2 transition-colors bg-retro-ui/20
                ${selectedBuilding === b ? 'border-retro-accent dark:border-dark-accent' : 'border-retro-border dark:border-dark-border'}`}>
              {buildingIcons[b as BuildingType]} <span className="hidden sm:inline">{b.charAt(0).toUpperCase() + b.slice(1)}</span> (${BUILDING_COSTS[b as BuildingType]})
            </button>
          ))}
        <button onClick={resetGame} className="p-2 w-full sm:w-auto bg-retro-ui text-retro-ui-text border-2 border-retro-border">Reset</button>
      </div>
    </div>
  );
};

export default MiniCityBuilder;
