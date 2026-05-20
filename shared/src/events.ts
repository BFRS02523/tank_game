import type {
  Room,
  RoomSettings,
  GameSnapshot,
  GameEvent,
  FinalScoreboard,
  PlayerInput,
} from './types';

// ─── Client → Server ──────────────────────────────────────────────────────────

export interface RoomCreatePayload {
  playerName: string;
}

export interface RoomJoinPayload {
  roomCode: string;
  playerName: string;
}

export interface PlayerSelectTeamPayload {
  teamId: string;
}

export interface PlayerSelectCharacterPayload {
  characterId: string;
}

export interface PlayerSetReadyPayload {
  ready: boolean;
}

export interface RoomUpdateSettingsPayload {
  settings: Partial<RoomSettings>;
}

export interface RoomKickPlayerPayload {
  targetPlayerId: string;
}

// ─── Server → Client ──────────────────────────────────────────────────────────

export interface RoomCreatedPayload {
  room: Room;
  playerId: string;
}

export interface RoomJoinedPayload {
  room: Room;
  playerId: string;
}

export interface RoomErrorPayload {
  message: string;
  code: string;
}

export interface RoomStatePayload {
  room: Room;
}

export interface GameCountdownPayload {
  count: number;
}

export interface GameSnapshotPayload {
  snapshot: GameSnapshot;
}

export interface GameEventPayload {
  event: GameEvent;
}

export interface GamePlayerKilledPayload {
  killerId: string;
  victimId: string;
  killerName: string;
  victimName: string;
  killerCharacterId: string;
}

export interface GameSpecialUsedPayload {
  playerId: string;
  playerName: string;
  characterId: string;
  announcement: string;
  success: boolean;
}

export interface GameEndedPayload {
  scoreboard: FinalScoreboard;
}

export interface GameRematchPayload {
  room: Room;
}

// ─── Event Name Constants ─────────────────────────────────────────────────────

export const SOCKET_EVENTS = {
  // Room management
  ROOM_CREATE: 'room:create',
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',
  ROOM_KICK_PLAYER: 'room:kickPlayer',
  ROOM_UPDATE_SETTINGS: 'room:updateSettings',
  ROOM_START_GAME: 'room:startGame',
  ROOM_REQUEST_REMATCH: 'game:requestRematch',

  // Player state
  PLAYER_SELECT_TEAM: 'player:selectTeam',
  PLAYER_SELECT_CHARACTER: 'player:selectCharacter',
  PLAYER_SET_READY: 'player:setReady',

  // Game input
  GAME_INPUT: 'game:input',

  // Server → Client room events
  ROOM_CREATED: 'room:created',
  ROOM_JOINED: 'room:joined',
  ROOM_ERROR: 'room:error',
  ROOM_STATE: 'room:state',

  // Server → Client game events
  GAME_COUNTDOWN: 'game:countdown',
  GAME_STARTED: 'game:started',
  GAME_SNAPSHOT: 'game:snapshot',
  GAME_EVENT: 'game:event',
  GAME_PLAYER_KILLED: 'game:playerKilled',
  GAME_SPECIAL_USED: 'game:specialUsed',
  GAME_ENDED: 'game:ended',
  GAME_REMATCH: 'game:rematch',
} as const;

export type SocketEventName = (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS];
