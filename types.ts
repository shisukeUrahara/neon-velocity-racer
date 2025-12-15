export enum GameState {
  BOOT = 'BOOT',
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAMEOVER = 'GAMEOVER',
  GARAGE = 'GARAGE'
}

export enum Lane {
  LEFT = 0,
  CENTER_LEFT = 1,
  CENTER_RIGHT = 2,
  RIGHT = 3
}

export enum EntityType {
  PLAYER = 'PLAYER',
  TRAFFIC = 'TRAFFIC',
  FUEL = 'FUEL', // Changed from COIN
  SHIELD = 'SHIELD',
  BOOST = 'BOOST'
}

export interface PlayerStats {
  score: number;
  highScore: number;
  credits: number;
  multiplier: number;
  shieldActive: boolean;
  distance: number;
}

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  lowQuality: boolean; // toggle bloom/particles
  scanlines: boolean;
}

export interface Unlockables {
  selectedColor: string;
  unlockedColors: string[];
}