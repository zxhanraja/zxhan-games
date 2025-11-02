import React from 'react';

export enum GameCategory {
  LOGIC = "Logic & Puzzle",
  ARCADE = "Arcade Classics",
  REFLEX = "Reflex & Reaction",
  MEMORY = "Memory & Focus",
  STRATEGY = "Strategy & Survival",
  CASUAL = "Casual & Fun",
}

export interface GameComponentProps {
  setHighScore: (score: number) => void;
  highScore: number;
}

export interface Game {
  id: string;
  title: string;
  description: string;
  category: GameCategory;
  component: React.ComponentType<GameComponentProps>;
  icon: React.ComponentType<{ className?: string }>;
}

export interface AppContextType {
  favorites: string[];
  toggleFavorite: (gameId: string) => void;
  mostPlayed: string[];
  addPlayRecord: (gameId:string) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}