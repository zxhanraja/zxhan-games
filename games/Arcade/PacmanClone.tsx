
import React, { useRef, useEffect } from 'react';
import { GameComponentProps } from '../../types';

const PacmanClone: React.FC<GameComponentProps> = ({ setHighScore }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    
    // Set a default size for the canvas
    const parent = canvas.parentElement;
    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    } else {
      canvas.width = 500;
      canvas.height = 500;
    }

    context.fillStyle = 'black';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = 'white';
    context.font = '20px VT323, monospace';
    context.textAlign = 'center';
    context.fillText('Pacman Clone - Coming Soon!', canvas.width / 2, canvas.height / 2);
  }, []);

  return <canvas ref={canvasRef} />;
};

export default PacmanClone;
