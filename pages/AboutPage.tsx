import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const AboutPage: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="flex items-center gap-4 mb-6">
        <Link 
          to="/" 
          aria-label="Go back to home page"
          className="p-3 bg-retro-ui text-retro-ui-text border-2 border-retro-border hover:opacity-90 dark:bg-dark-ui dark:text-dark-ui-text dark:border-dark-border"
        >
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-4xl text-retro-text dark:text-dark-text">About PlayZone 2.0</h1>
      </div>

      <div className="space-y-6 text-lg leading-tight">
        <p>
          PlayZone 2.0 is a personal single-player gaming website designed to be a modern, fast, and immersive arcade experience. It features a curated collection of over 50 interesting and addictive games that run directly in your browser.
        </p>
        
        <p>
            We all dreamed of endless games when we were kids. To create and explore new wonderful worlds... But growing up can be too routine. So, we found our calling in creativity. Now we are PlayZone 2.0. And we help you win back your own heart and mind.
        </p>

        <div>
          <h2 className="text-2xl text-retro-text dark:text-dark-text mb-3">
            Technology Stack
          </h2>
          <ul className="list-disc list-inside space-y-2 pl-4">
            <li><span className="font-semibold">React:</span> For building a dynamic user interface.</li>
            <li><span className="font-semibold">TypeScript:</span> For robust, type-safe code.</li>
            <li><span className="font-semibold">Tailwind CSS:</span> For a retro, utility-first styling approach.</li>
            <li><span className="font-semibold">HTML5 Canvas & DOM:</span> For rendering game graphics and logic.</li>
          </ul>
        </div>
        
        <div>
          <h2 className="text-2xl text-retro-text dark:text-dark-text mb-3">
            Design Philosophy
          </h2>
          <p>
            The design is centered around a clean, retro, pixelated theme inspired by classic games. The entire experience is optimized for both desktop and mobile devices. All data, including high scores and favorites, is stored locally in your browser, requiring no backend or user accounts.
          </p>
        </div>
      </div>
      <div className="mt-12 text-center text-lg text-retro-text/80 dark:text-dark-text/80">
        <p>This game is made by Zxhan</p>
      </div>
    </div>
  );
};

export default AboutPage;
