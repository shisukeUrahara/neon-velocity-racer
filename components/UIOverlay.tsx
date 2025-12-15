import React, { useState, useEffect } from 'react';
import { GameState } from '../types';
import { gameEvents } from '../utils/eventBus';
import { EVENTS } from '../constants';
import { getHighScore, saveHighScore } from '../utils/storage';

interface UIProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
}

interface CyberButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  colorClass?: string;
}

// A glass-morphic button with clipped corners
const CyberButton: React.FC<CyberButtonProps> = ({ children, onClick, colorClass = "cyan" }) => {
  const baseColor = colorClass === "red" ? "red" : "cyan";
  return (
    <button 
      onClick={onClick} 
      className={`relative group px-10 py-4 font-orbitron tracking-[0.2em] font-bold text-${baseColor}-400 text-lg uppercase transition-all duration-300 hover:text-${baseColor}-100`}
    >
      {/* Background Shape */}
      <div className={`absolute inset-0 bg-${baseColor}-900/20 cyber-clip-corners border border-${baseColor}-500/30 transition-all group-hover:bg-${baseColor}-500/40 group-hover:border-${baseColor}-400 group-active:scale-[0.98]`}></div>
      
      {/* Glowing Content */}
      <span className="relative z-10 drop-shadow-[0_0_5px_currentColor]">
        {children}
      </span>
    </button>
  );
};

interface HUDPanelProps {
  children: React.ReactNode;
  align?: "left" | "right";
  borderColor?: string;
}

// A HUD Panel with clipped corners
const HUDPanel: React.FC<HUDPanelProps> = ({ children, align = "left", borderColor = "border-cyan-500/30" }) => {
   const clipClass = align === "left" ? "cyber-clip-bottom-right" : "cyber-clip-top-left";
   return (
      <div className={`relative ${clipClass} backdrop-blur-sm bg-slate-900/60 border-t border-b ${borderColor} px-8 py-3 min-w-[180px]`}>
          {children}
      </div>
   );
};

const UIOverlay: React.FC<UIProps> = ({ gameState, setGameState }) => {
  const [score, setScore] = useState(0);
  const [highScore, setHigh] = useState(getHighScore());
  const [hasShield, setHasShield] = useState(false);
  const [multiplier, setMultiplier] = useState(1);

  useEffect(() => {
    // Event listeners from Phaser
    gameEvents.on(EVENTS.SCORE_UPDATE, (data: any) => setScore(data.score));
    gameEvents.on(EVENTS.MULTIPLIER_UPDATE, (data: any) => setMultiplier(data.multiplier));
    gameEvents.on(EVENTS.SHIELD_TOGGLE, (active: boolean) => setHasShield(active));
    gameEvents.on(EVENTS.GAME_OVER, (data: any) => {
      setScore(data.score);
      saveHighScore(data.score);
      setHigh(Math.max(highScore, data.score));
      setGameState(GameState.GAMEOVER);
    });
    
    // React controls pausing
    const handleKeyDown = (e: KeyboardEvent) => {
        if(e.key === "Escape" && gameState === GameState.PLAYING) {
            setGameState(GameState.PAUSED);
        } else if (e.key === "Escape" && gameState === GameState.PAUSED) {
            setGameState(GameState.PLAYING);
            gameEvents.emit(EVENTS.PAUSE_TOGGLE);
        }
    }
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      gameEvents.off(EVENTS.SCORE_UPDATE, () => {});
      gameEvents.off(EVENTS.MULTIPLIER_UPDATE, () => {});
      gameEvents.off(EVENTS.SHIELD_TOGGLE, () => {});
      gameEvents.off(EVENTS.GAME_OVER, () => {});
    };
  }, [gameState, highScore, setGameState]);

  const startGame = () => {
    setGameState(GameState.PLAYING);
    gameEvents.emit(EVENTS.RESTART);
  };

  const resumeGame = () => {
    setGameState(GameState.PLAYING);
    gameEvents.emit(EVENTS.PAUSE_TOGGLE);
  };

  // --- Screens ---

  if (gameState === GameState.MENU) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"></div>
        
        <div className="relative z-30 flex flex-col items-center">
            {/* Title Block */}
            <div className="mb-12 text-center">
                <h1 className="text-7xl md:text-8xl font-black font-orbitron italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-cyan-300 via-white to-cyan-500 drop-shadow-[0_0_30px_rgba(6,182,212,0.6)] animate-pulse">
                    NEON
                </h1>
                <h1 className="text-5xl md:text-6xl font-bold font-rajdhani text-white tracking-[0.5em] mt-[-10px] ml-2 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                    VELOCITY
                </h1>
                <div className="h-1 w-full bg-cyan-500/50 mt-4 shadow-[0_0_10px_cyan]"></div>
            </div>

            <div className="flex flex-col gap-6 items-center">
                <CyberButton onClick={startGame}>Initialize Run</CyberButton>
                
                <div className="mt-8 text-cyan-500/60 font-mono text-xs tracking-widest border border-cyan-900/50 px-4 py-2 rounded bg-black/40">
                    BEST DISTANCE: <span className="text-white font-bold text-base ml-2">{highScore.toLocaleString()}</span>
                </div>
            </div>

            <div className="absolute bottom-[-150px] text-white/30 text-xs font-mono flex gap-12 uppercase tracking-widest">
               <div className="flex flex-col items-center gap-1">
                 <span className="w-8 h-8 border border-white/20 rounded flex items-center justify-center">A</span>
                 <span>Steer Left</span>
               </div>
               <div className="flex flex-col items-center gap-1">
                 <span className="w-8 h-8 border border-white/20 rounded flex items-center justify-center">D</span>
                 <span>Steer Right</span>
               </div>
            </div>
        </div>
      </div>
    );
  }

  if (gameState === GameState.GAMEOVER) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center z-50 bg-red-950/80 backdrop-blur-sm">
        <div className="p-10 flex flex-col items-center relative">
          <div className="absolute inset-0 border border-red-500/30 bg-black/50 cyber-clip-corners"></div>
          
          <div className="relative z-10 text-center">
            <h2 className="text-6xl font-black font-orbitron text-red-500 drop-shadow-[0_0_20px_red] mb-2 tracking-tighter">CRASHED</h2>
            <div className="h-px w-full bg-red-500/50 mb-8"></div>
            
            <div className="flex flex-col gap-2 mb-10">
                <span className="text-red-200/50 text-sm font-mono tracking-widest">SESSION SCORE</span>
                <span className="text-5xl font-rajdhani font-bold text-white">{score.toLocaleString()}</span>
            </div>

            <CyberButton onClick={startGame} colorClass="red">Reboot System</CyberButton>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === GameState.PAUSED) {
    return (
        <div className="absolute inset-0 flex items-center justify-center z-40 bg-black/80 backdrop-blur-sm">
            <div className="relative p-12 text-center">
                 <div className="absolute inset-0 border-2 border-cyan-500/20 bg-black/80 cyber-clip-corners"></div>
                 <h2 className="relative z-10 text-4xl font-orbitron text-cyan-400 tracking-widest mb-8">SIMULATION PAUSED</h2>
                 <CyberButton onClick={resumeGame}>Resume</CyberButton>
            </div>
        </div>
    );
  }

  // --- HUD (Playing) ---
  return (
    <div className="absolute inset-0 pointer-events-none z-10 p-4 md:p-8 flex flex-col justify-between overflow-hidden">
      
      {/* Top HUD */}
      <div className="flex justify-between items-start w-full">
        <HUDPanel align="left">
           <div className="text-[10px] text-cyan-400 font-mono tracking-[0.2em] mb-1">SCORE_DATA</div>
           <div className="text-3xl font-orbitron text-white drop-shadow-[0_0_8px_cyan]">{score.toLocaleString()}</div>
        </HUDPanel>
        
        <HUDPanel align="right" borderColor="border-pink-500/30">
            <div className="text-[10px] text-pink-400 font-mono tracking-[0.2em] mb-1 text-right">MULTIPLIER_VAL</div>
            <div className="text-3xl font-orbitron text-pink-200 text-right drop-shadow-[0_0_8px_magenta]">x{multiplier.toFixed(1)}</div>
        </HUDPanel>
      </div>

      {/* Center Shield Widget */}
      <div className={`transition-all duration-500 transform ${hasShield ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'} flex justify-center mb-4`}>
          <div className="relative px-12 py-3 bg-violet-900/40 border border-violet-500/50 cyber-clip-corners backdrop-blur-md">
             <div className="absolute inset-0 bg-violet-500/10 animate-pulse"></div>
             <div className="flex items-center gap-4 relative z-10">
                 <div className="w-3 h-3 bg-violet-400 rotate-45 shadow-[0_0_10px_#a78bfa]"></div>
                 <span className="text-violet-100 font-orbitron tracking-widest text-sm shadow-violet-500">DEFENSE MATRIX ACTIVE</span>
                 <div className="w-3 h-3 bg-violet-400 rotate-45 shadow-[0_0_10px_#a78bfa]"></div>
             </div>
          </div>
      </div>
      
      {/* Mobile Touch Zones */}
      <div className="sm:hidden absolute inset-0 flex z-0">
          <div className="w-1/2 h-full"></div>
          <div className="w-1/2 h-full"></div>
      </div>
    </div>
  );
};

export default UIOverlay;