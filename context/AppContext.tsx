import React, { createContext, useContext, ReactNode, useEffect, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { AppContextType } from '../types';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useLocalStorage<string[]>('playzone_favorites', []);
  const [mostPlayed, setMostPlayed] = useLocalStorage<{[key: string]: number}>('playzone_most_played', {});
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('playzone_theme', 'light');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const toggleFavorite = (gameId: string) => {
    setFavorites(prev =>
      prev.includes(gameId) ? prev.filter(id => id !== gameId) : [...prev, gameId]
    );
  };
  
  const addPlayRecord = (gameId: string) => {
    setMostPlayed(prev => {
        const newCounts = {...prev};
        newCounts[gameId] = (newCounts[gameId] || 0) + 1;
        return newCounts;
    });
  };

  const sortedMostPlayed = Object.entries(mostPlayed)
    .sort(([, a], [, b]) => b - a)
    .map(([key]) => key);
  
  const value: AppContextType = { 
    favorites, 
    toggleFavorite, 
    mostPlayed: sortedMostPlayed, 
    addPlayRecord, 
    theme, 
    toggleTheme, 
    searchQuery, 
    setSearchQuery,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};