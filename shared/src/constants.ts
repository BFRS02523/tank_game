export const GAME_CONSTANTS = {
  TICK_RATE: 20,
  TICK_INTERVAL: 50,
  MAP_WIDTH: 1600,
  MAP_HEIGHT: 1200,
  TANK_HALF_SIZE: 14,
  BULLET_RADIUS: 5,
  DEFAULT_BULLET_SPEED: 500,
  RESPAWN_DELAY_MS: 3000,
  SPAWN_SHIELD_MS: 2000,
  MAX_PLAYERS_PER_ROOM: 12,
  MIN_PLAYERS_TO_START: 2,
  DEFAULT_MATCH_DURATION_SECONDS: 300,
  POWERUP_SPAWN_INTERVAL_MS: 15000,
  POWERUP_LIFETIME_MS: 25000,
  MAX_ACTIVE_POWERUPS: 6,
  DISCONNECT_GRACE_MS: 30000,
  ROOM_CLEANUP_DELAY_MS: 60000,
  SCORE_KILL: 100,
  SCORE_ASSIST: 40,
  SCORE_SPECIAL_HIT: 20,
  JIRA_BLOCK_HP: 2,
};

export const TEAM_IDS = {
  PRODUCT: 'product',
  DATA_SCIENCE: 'data_science',
  ENGINEERING: 'engineering',
} as const;

export const EFFECT_TYPES = {
  SPEED_BOOST: 'speed_boost',
  CHAI_SHIELD: 'chai_shield',
  CONTROLS_REVERSED: 'controls_reversed',
  STUNNED: 'stunned',
  SLOWED: 'slowed',
  WFH_MODE: 'wfh_mode',
  IMMUNE: 'immune',
  SPAWN_SHIELD: 'spawn_shield',
  MARKED: 'marked',
  JIRA_BOMB: 'jira_bomb',
  CORS_PATCH: 'cors_patch',
  CXO_SHIELD: 'cxo_shield',
  TEAM_BOOST: 'team_boost',
  WALL_SLOW: 'wall_slow',
} as const;

export const POWERUP_TYPES = {
  COFFEE_BOOST: 'coffee_boost',
  CHAI_SHIELD: 'chai_shield',
  JIRA_BOMB: 'jira_bomb',
  AI_SHORTCUT: 'ai_shortcut',
  LEAVE_TOKEN: 'leave_token',
  CORS_PATCH: 'cors_patch',
} as const;

export const ROOM_CODES = [
  'BUG404', 'PRD101', 'CORS500', 'QA777', 'API200', 'GIT420',
  'NPM666', 'TSC999', 'ENV123', 'LOG202', 'SQL303', 'JWT401',
];

export const MAP_TILE = {
  FLOOR: 0,
  WALL: 1,
  THICK_WALL: 2,
  JIRA_BLOCK: 3,
} as const;

export const MAP_WALLS = [
  // Border walls
  { x: 0, y: 0, w: 1600, h: 20, type: 'thick_wall' as const },
  { x: 0, y: 1180, w: 1600, h: 20, type: 'thick_wall' as const },
  { x: 0, y: 0, w: 20, h: 1200, type: 'thick_wall' as const },
  { x: 1580, y: 0, w: 20, h: 1200, type: 'thick_wall' as const },

  // Top-left meeting room (Product HQ)
  { x: 50, y: 50, w: 200, h: 20, type: 'wall' as const },
  { x: 50, y: 50, w: 20, h: 160, type: 'wall' as const },
  { x: 50, y: 190, w: 90, h: 20, type: 'wall' as const },
  { x: 230, y: 50, w: 20, h: 160, type: 'wall' as const },

  // Top-right meeting room (DS Lab)
  { x: 1350, y: 50, w: 200, h: 20, type: 'wall' as const },
  { x: 1350, y: 50, w: 20, h: 160, type: 'wall' as const },
  { x: 1530, y: 50, w: 20, h: 160, type: 'wall' as const },
  { x: 1460, y: 190, w: 90, h: 20, type: 'wall' as const },

  // Bottom-left meeting room
  { x: 50, y: 990, w: 200, h: 20, type: 'wall' as const },
  { x: 50, y: 990, w: 20, h: 150, type: 'wall' as const },
  { x: 50, y: 1120, w: 200, h: 20, type: 'wall' as const },
  { x: 230, y: 1010, w: 20, h: 130, type: 'wall' as const },

  // Bottom-right meeting room
  { x: 1350, y: 990, w: 200, h: 20, type: 'wall' as const },
  { x: 1530, y: 990, w: 20, h: 150, type: 'wall' as const },
  { x: 1350, y: 1120, w: 200, h: 20, type: 'wall' as const },
  { x: 1350, y: 1010, w: 20, h: 130, type: 'wall' as const },

  // Left cubicle cluster
  { x: 300, y: 300, w: 20, h: 120, type: 'wall' as const },
  { x: 300, y: 300, w: 100, h: 20, type: 'wall' as const },
  { x: 300, y: 500, w: 20, h: 100, type: 'wall' as const },
  { x: 300, y: 580, w: 100, h: 20, type: 'wall' as const },
  { x: 300, y: 700, w: 20, h: 120, type: 'wall' as const },
  { x: 300, y: 700, w: 100, h: 20, type: 'wall' as const },
  { x: 300, y: 900, w: 20, h: 100, type: 'wall' as const },
  { x: 300, y: 900, w: 100, h: 20, type: 'wall' as const },

  // Right cubicle cluster
  { x: 1180, y: 300, w: 20, h: 120, type: 'wall' as const },
  { x: 1120, y: 300, w: 80, h: 20, type: 'wall' as const },
  { x: 1180, y: 500, w: 20, h: 100, type: 'wall' as const },
  { x: 1100, y: 580, w: 100, h: 20, type: 'wall' as const },
  { x: 1180, y: 700, w: 20, h: 120, type: 'wall' as const },
  { x: 1120, y: 700, w: 80, h: 20, type: 'wall' as const },
  { x: 1180, y: 900, w: 20, h: 100, type: 'wall' as const },
  { x: 1100, y: 900, w: 100, h: 20, type: 'wall' as const },

  // Central server room
  { x: 680, y: 480, w: 240, h: 20, type: 'thick_wall' as const },
  { x: 680, y: 480, w: 20, h: 220, type: 'thick_wall' as const },
  { x: 900, y: 480, w: 20, h: 220, type: 'thick_wall' as const },
  { x: 680, y: 660, w: 240, h: 20, type: 'thick_wall' as const },

  // Mid vertical corridor dividers
  { x: 480, y: 380, w: 20, h: 80, type: 'wall' as const },
  { x: 480, y: 750, w: 20, h: 80, type: 'wall' as const },
  { x: 1100, y: 380, w: 20, h: 80, type: 'wall' as const },
  { x: 1100, y: 750, w: 20, h: 80, type: 'wall' as const },

  // Horizontal dividers top/bottom corridors
  { x: 550, y: 260, w: 100, h: 20, type: 'wall' as const },
  { x: 950, y: 260, w: 100, h: 20, type: 'wall' as const },
  { x: 550, y: 920, w: 100, h: 20, type: 'wall' as const },
  { x: 950, y: 920, w: 100, h: 20, type: 'wall' as const },
];

export const JIRA_BLOCKS = [
  { id: 'j1', x: 450, y: 560, w: 40, h: 40, hp: 2 },
  { id: 'j2', x: 510, y: 560, w: 40, h: 40, hp: 2 },
  { id: 'j3', x: 1110, y: 560, w: 40, h: 40, hp: 2 },
  { id: 'j4', x: 1170, y: 560, w: 40, h: 40, hp: 2 },
  { id: 'j5', x: 740, y: 280, w: 40, h: 40, hp: 2 },
  { id: 'j6', x: 820, y: 280, w: 40, h: 40, hp: 2 },
  { id: 'j7', x: 740, y: 880, w: 40, h: 40, hp: 2 },
  { id: 'j8', x: 820, y: 880, w: 40, h: 40, hp: 2 },
  { id: 'j9', x: 580, y: 560, w: 40, h: 40, hp: 2 },
  { id: 'j10', x: 980, y: 560, w: 40, h: 40, hp: 2 },
];

export const SPAWN_POINTS: Record<string, Array<{ x: number; y: number }>> = {
  product: [
    { x: 130, y: 300 }, { x: 170, y: 300 }, { x: 130, y: 350 },
    { x: 170, y: 350 }, { x: 130, y: 400 }, { x: 170, y: 400 },
  ],
  data_science: [
    { x: 1430, y: 300 }, { x: 1470, y: 300 }, { x: 1430, y: 350 },
    { x: 1470, y: 350 }, { x: 1430, y: 400 }, { x: 1470, y: 400 },
  ],
  engineering: [
    { x: 720, y: 960 }, { x: 800, y: 960 }, { x: 880, y: 960 },
    { x: 720, y: 1020 }, { x: 800, y: 1020 }, { x: 880, y: 1020 },
  ],
};

export const POWERUP_SPAWNS = [
  { x: 420, y: 400 }, { x: 800, y: 200 }, { x: 1180, y: 400 },
  { x: 420, y: 800 }, { x: 800, y: 1000 }, { x: 1180, y: 800 },
  { x: 800, y: 580 }, { x: 580, y: 600 }, { x: 1020, y: 600 },
];
