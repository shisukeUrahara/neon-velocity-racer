export const COLORS = {
  BACKGROUND: 0x050510, // Slightly lighter black for better contrast
  ASPHALT: 0x1a1a2e,    // Blue-tinted dark road
  CYAN: 0x00FFFF,       // Max brightness Cyan
  MAGENTA: 0xFF33FF,    // Brighter Magenta
  VIOLET: 0xB026FF,     // Neon Violet
  ACID_GREEN: 0xCCFF00,
  AMBER: 0xFFCC00,      // Golden Amber
  WHITE: 0xFFFFFF,
  DANGER: 0xFF0044,     // Hot Red
  FUEL_ORANGE: 0xFF5500, // For Petrol Can
};

export const GAME_CONFIG = {
  LANE_COUNT: 4,
  LANE_WIDTH: 80,
  PLAYER_SPEED_LERP: 0.2, // Smoothness of lane change
  BASE_SCROLL_SPEED: 450,
  MAX_SCROLL_SPEED: 1400,
  SPAWN_INTERVAL_MS: 1200,
  MIN_SPAWN_INTERVAL: 400,
};

export const ASSET_KEYS = {
  PLAYER: 'asset_player',
  TRAFFIC_A: 'asset_traffic_a',
  TRAFFIC_B: 'asset_traffic_b',
  FUEL: 'asset_fuel', // Changed from COIN
  SHIELD: 'asset_shield',
  PARTICLE: 'asset_particle',
  GRID: 'asset_grid' // For scrolling effect
};

// Events for the EventBus
export const EVENTS = {
  GAME_OVER: 'game-over',
  SCORE_UPDATE: 'score-update',
  MULTIPLIER_UPDATE: 'multiplier-update',
  SHIELD_TOGGLE: 'shield-toggle',
  PAUSE_TOGGLE: 'pause-toggle',
  RESTART: 'restart-game',
  RESUME: 'resume-game',
  EXIT_TO_MENU: 'exit-to-menu',
  UPDATE_SETTINGS: 'update-settings'
};