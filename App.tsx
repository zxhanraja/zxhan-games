import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import GamePage from './pages/GamePage';
import FavoritesPage from './pages/FavoritesPage';
import AboutPage from './pages/AboutPage';
import { ALL_GAMES } from './constants/games';

const Scanlines: React.FC = () => (
  <div
    className="pointer-events-none fixed inset-0 z-10"
    style={{
      backgroundImage: `linear-gradient(
        rgba(18, 16, 16, 0) 50%,
        rgba(0, 0, 0, 0.25) 50%
      ),
      linear-gradient(
        90deg,
        rgba(255, 0, 0, 0.06),
        rgba(0, 255, 0, 0.02),
        rgba(0, 0, 255, 0.06)
      )`,
      backgroundSize: '100% 4px, 100% 100%',
      animation: 'scanline 10s linear infinite',
    }}
  >
    <style>{`
      @keyframes scanline {
        0% { background-position: 0 0; }
        100% { background-position: 0 100%; }
      }
    `}</style>
  </div>
);


const LoadingScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('Initializing Game Engine...');

  useEffect(() => {
    const messages = [
      { p: 20, m: 'Loading Pixel Shaders...' },
      { p: 40, m: 'Calibrating Joypads...' },
      { p: 60, m: 'Compiling Retro Assets...' },
      { p: 90, m: 'Finalizing...' },
    ];
    let messageIndex = 0;
    
    const interval = setInterval(() => {
      setProgress(oldProgress => {
        const newProgress = Math.min(oldProgress + 5, 100);
        
        if (messageIndex < messages.length && newProgress >= messages[messageIndex].p) {
            setMessage(messages[messageIndex].m);
            messageIndex++;
        }

        if (newProgress === 100) {
          clearInterval(interval);
          setTimeout(onComplete, 200); // Wait a moment so user can see 100%
        }
        return newProgress;
      });
    }, 20); 

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-retro-bg dark:bg-dark-bg flex flex-col items-center justify-center font-sans overflow-hidden">
      <Scanlines />
      <div className="z-20 flex flex-col items-center justify-center text-center">
        <p className="text-3xl sm:text-4xl text-retro-text dark:text-dark-text mb-4 opacity-80 animate-pulse">
          {message}
        </p>
        <div className="w-80 max-w-[90vw] h-8 border-2 border-retro-border dark:border-dark-border p-1 relative">
          <div 
            className="h-full bg-retro-ui dark:bg-dark-ui transition-all duration-150 ease-linear"
            style={{ width: `${progress}%` }}
          />
          <span className="absolute inset-0 flex items-center justify-center text-lg text-retro-ui-text dark:text-dark-ui-text mix-blend-difference">
            {Math.floor(progress)}%
          </span>
        </div>
      </div>
    </div>
  );
}

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);

  if (loading) {
    return <LoadingScreen onComplete={() => setLoading(false)} />;
  }

  return (
    <AppProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/about" element={<AboutPage />} />
            {ALL_GAMES.map(game => (
              <Route
                key={game.id}
                path={`/games/${game.id}`}
                element={<GamePage game={game} />}
              />
            ))}
          </Routes>
        </Layout>
      </HashRouter>
    </AppProvider>
  );
};

export default App;