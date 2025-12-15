import React, { useState } from 'react';
import GameCanvas from './components/GameCanvas';
import UIOverlay from './components/UIOverlay';
import { GameState } from './types';

function App() {
  // Lift game state up to manage UI switching
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);

  return (
    <div className="relative w-screen h-screen bg-gray-900 overflow-hidden select-none">
      {/* 3D Game Layer */}
      <GameCanvas />
      
      {/* 2D UI Layer */}
      <UIOverlay gameState={gameState} setGameState={setGameState} />
    </div>
  );
}

export default App;