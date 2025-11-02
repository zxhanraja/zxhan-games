import React, { useState, useEffect, useRef } from 'react';
import { GameComponentProps } from '../../types';

const TEXTS = [
  "The quick brown fox jumps over the lazy dog.",
  "Never underestimate the power of a good book.",
  "The sun always shines brightest after the rain.",
  "Creativity is intelligence having fun.",
];

const SpeedTypingTest: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const [text, setText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [isFinished, setIsFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const startGame = () => {
    setLoading(true);
    const newText = TEXTS[Math.floor(Math.random() * TEXTS.length)];

    setText(newText);
    setUserInput('');
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    setIsFinished(false);
    setLoading(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  useEffect(() => { startGame(); }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (isFinished) return;
    if (!startTime) setStartTime(Date.now());
    setUserInput(value);

    if (value.length >= text.length) {
      const endTime = Date.now();
      const duration = (endTime - startTime!) / 1000 / 60; // in minutes
      const words = text.split(' ').length;
      const calculatedWpm = Math.round(words / duration);
      setWpm(calculatedWpm);

      let correctChars = 0;
      for (let i = 0; i < text.length; i++) {
        if (text[i] === value[i]) correctChars++;
      }
      setAccuracy(Math.round((correctChars / text.length) * 100));
      setIsFinished(true);
      setHighScore(calculatedWpm);
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center p-4">
      {loading ? (
        <p className="text-2xl animate-pulse">Generating new text...</p>
      ) : (
        <>
          <div className="w-full max-w-2xl p-4 border-2 border-retro-border dark:border-dark-border text-2xl mb-4">
            {text.split('').map((char, index) => {
              let color = 'inherit';
              if (index < userInput.length) {
                color = char === userInput[index] ? 'green' : 'red';
              }
              return <span key={index} style={{ color }}>{char}</span>;
            })}
          </div>
          <input
            ref={inputRef}
            type="text"
            value={userInput}
            onChange={handleChange}
            className="w-full max-w-2xl p-2 text-2xl border-2 bg-retro-bg dark:bg-dark-bg border-retro-border dark:border-dark-border focus:outline-none"
            disabled={isFinished}
          />
          {isFinished && (
            <div className="mt-4 text-center">
              <p className="text-3xl">WPM: {wpm}</p>
              <p className="text-3xl">Accuracy: {accuracy}%</p>
              <button onClick={startGame} className="mt-4 bg-retro-ui text-retro-ui-text p-2">Try Again</button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SpeedTypingTest;