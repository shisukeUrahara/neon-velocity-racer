import { Unlockables, GameSettings } from "../types";

const KEY_HIGHSCORE = 'neon_racer_highscore';
const KEY_CREDITS = 'neon_racer_credits';
const KEY_UNLOCKS = 'neon_racer_unlocks';
const KEY_SETTINGS = 'neon_racer_settings';

const DEFAULT_UNLOCKS: Unlockables = {
  selectedColor: '#00F3FF',
  unlockedColors: ['#00F3FF', '#FF00FF', '#CCFF00']
};

const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.5,
  sfxVolume: 0.6,
  lowQuality: false,
  scanlines: true,
};

export const saveHighScore = (score: number) => {
  const current = getHighScore();
  if (score > current) {
    localStorage.setItem(KEY_HIGHSCORE, score.toString());
  }
};

export const getHighScore = (): number => {
  return parseInt(localStorage.getItem(KEY_HIGHSCORE) || '0', 10);
};

export const saveCredits = (amount: number) => {
  const current = getCredits();
  localStorage.setItem(KEY_CREDITS, (current + amount).toString());
};

export const getCredits = (): number => {
  return parseInt(localStorage.getItem(KEY_CREDITS) || '0', 10);
};

export const getUnlockables = (): Unlockables => {
  const data = localStorage.getItem(KEY_UNLOCKS);
  return data ? JSON.parse(data) : DEFAULT_UNLOCKS;
};

export const saveUnlockables = (data: Unlockables) => {
  localStorage.setItem(KEY_UNLOCKS, JSON.stringify(data));
};

export const getSettings = (): GameSettings => {
  const data = localStorage.getItem(KEY_SETTINGS);
  return data ? JSON.parse(data) : DEFAULT_SETTINGS;
};

export const saveSettings = (data: GameSettings) => {
  localStorage.setItem(KEY_SETTINGS, JSON.stringify(data));
};