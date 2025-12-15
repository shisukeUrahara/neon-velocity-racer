import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { config } from '../game/gameConfig';

const GameCanvas: React.FC = () => {
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!gameRef.current) {
      gameRef.current = new Phaser.Game(config);
    }

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return (
    <div 
      id="phaser-container" 
      className="absolute top-0 left-0 w-full h-full z-0"
    />
  );
};

export default GameCanvas;