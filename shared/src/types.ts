export type TeamId = 'product' | 'data_science' | 'engineering';
export type RoomStatus = 'lobby' | 'countdown' | 'in_game' | 'ended';
export type GameMode = 'team_deathmatch';
export type MapName = 'office_arena';

export interface RoomSettings {
  mode: GameMode;
  map: MapName;
  durationSeconds: number;
  maxPlayers: number;
  friendlyFire: boolean;
}

export interface PlayerStats {
  kills: number;
  deaths: number;
  assists: number;
  damageDealt: number;
  specialsUsed: number;
  baseDamage: number;
}

export interface Player {
  id: string;
  socketId: string;
  name: string;
  isAdmin: boolean;
  teamId?: string;
  characterId?: string;
  isReady: boolean;
  connected: boolean;
  stats: PlayerStats;
  joinedAt: number;
}

export interface Room {
  id: string;
  code: string;
  adminPlayerId: string;
  status: RoomStatus;
  players: Player[];
  settings: RoomSettings;
  createdAt: number;
}

export interface ActiveEffect {
  type: string;
  expiresAt: number;
  sourcePlayerId?: string;
}

export interface PlayerGameState {
  id: string;
  name: string;
  teamId: string;
  characterId: string;
  x: number;
  y: number;
  angle: number;
  turretAngle: number;
  health: number;
  maxHealth: number;
  isDead: boolean;
  respawnAt: number;
  isSpawnShielded: boolean;
  spawnShieldUntil: number;
  specialCooldownUntil: number;
  lastShotAt: number;
  activeEffects: ActiveEffect[];
  stats: PlayerStats;
}

export interface Bullet {
  id: string;
  ownerId: string;
  ownerTeamId: string;
  x: number;
  y: number;
  angle: number;
  speed: number;
  damage: number;
  type: string;
  expiresAt: number;
  hasJiraBomb?: boolean;
}

export interface Powerup {
  id: string;
  type: string;
  x: number;
  y: number;
  spawnedAt: number;
  expiresAt: number;
}

export interface JiraBlockState {
  id: string;
  hp: number;
  destroyed: boolean;
}

export interface GameState {
  roomId: string;
  startedAt: number;
  endsAt: number;
  players: Record<string, PlayerGameState>;
  bullets: Bullet[];
  powerups: Powerup[];
  jiraBlocks: Record<string, JiraBlockState>;
  teamScores: Record<string, number>;
  events: GameEvent[];
}

export interface GameSnapshot {
  timestamp: number;
  players: Record<string, PlayerGameState>;
  bullets: Bullet[];
  powerups: Powerup[];
  jiraBlocks: Record<string, JiraBlockState>;
  teamScores: Record<string, number>;
  timeRemainingMs: number;
  events: GameEvent[];
}

export interface GameEvent {
  id: string;
  type: string;
  timestamp: number;
  data: Record<string, unknown>;
  announcement?: string;
}

export interface PlayerInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  turretAngle: number;
  shoot: boolean;
  special: boolean;
  seq: number;
}

export interface FinalPlayerScore {
  playerId: string;
  playerName: string;
  teamId: string;
  characterId: string;
  kills: number;
  deaths: number;
  assists: number;
  damageDealt: number;
  specialsUsed: number;
  baseDamage: number;
}

export interface FinalScoreboard {
  winningTeamId: string | null;
  teamScores: Record<string, number>;
  players: FinalPlayerScore[];
  awards: GameAward[];
  duration: number;
}

export interface GameAward {
  title: string;
  emoji: string;
  playerId: string;
  playerName: string;
  description: string;
}
