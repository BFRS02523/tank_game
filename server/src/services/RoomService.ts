import { Room, Player, RoomSettings, RoomStatus, PlayerStats } from 'sprint-tanks-shared';
import { GAME_CONSTANTS, ROOM_CODES } from 'sprint-tanks-shared';

const rooms = new Map<string, Room>();
const socketToPlayer = new Map<string, { roomId: string; playerId: string }>();

function generateCode(): string {
  const used = new Set(Array.from(rooms.values()).map((r) => r.code));
  const available = ROOM_CODES.filter((c) => !used.has(c));
  if (available.length > 0) {
    return available[Math.floor(Math.random() * available.length)];
  }
  // Fallback: random alphanum
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

function emptyStats(): PlayerStats {
  return { kills: 0, deaths: 0, assists: 0, damageDealt: 0, specialsUsed: 0, baseDamage: 0 };
}

export function createRoom(socketId: string, playerName: string): { room: Room; playerId: string } {
  const playerId = generateId();
  const roomId = generateId();
  const code = generateCode();

  const player: Player = {
    id: playerId,
    socketId,
    name: playerName,
    isAdmin: true,
    teamId: undefined,
    characterId: undefined,
    isReady: false,
    connected: true,
    stats: emptyStats(),
    joinedAt: Date.now(),
  };

  const settings: RoomSettings = {
    mode: 'team_deathmatch',
    map: 'office_arena',
    durationSeconds: GAME_CONSTANTS.DEFAULT_MATCH_DURATION_SECONDS,
    maxPlayers: GAME_CONSTANTS.MAX_PLAYERS_PER_ROOM,
    friendlyFire: false,
  };

  const room: Room = {
    id: roomId,
    code,
    adminPlayerId: playerId,
    status: 'lobby',
    players: [player],
    settings,
    createdAt: Date.now(),
  };

  rooms.set(roomId, room);
  socketToPlayer.set(socketId, { roomId, playerId });
  return { room, playerId };
}

export function joinRoom(
  socketId: string,
  roomCode: string,
  playerName: string
): { room: Room; playerId: string } | { error: string; code: string } {
  const room = Array.from(rooms.values()).find((r) => r.code === roomCode.toUpperCase());
  if (!room) return { error: 'Room not found. Check the code and try again.', code: 'ROOM_NOT_FOUND' };
  if (room.status === 'in_game' || room.status === 'countdown')
    return { error: 'Match already started. Wait for the next round.', code: 'MATCH_IN_PROGRESS' };
  if (room.players.filter((p) => p.connected).length >= room.settings.maxPlayers)
    return { error: 'Room is full. Try another room.', code: 'ROOM_FULL' };

  const playerId = generateId();
  const player: Player = {
    id: playerId,
    socketId,
    name: playerName,
    isAdmin: false,
    teamId: undefined,
    characterId: undefined,
    isReady: false,
    connected: true,
    stats: emptyStats(),
    joinedAt: Date.now(),
  };

  room.players.push(player);
  socketToPlayer.set(socketId, { roomId: room.id, playerId });
  return { room, playerId };
}

export function leaveRoom(socketId: string): { room: Room; removedPlayerId: string } | null {
  const mapping = socketToPlayer.get(socketId);
  if (!mapping) return null;
  const room = rooms.get(mapping.roomId);
  if (!room) return null;

  const idx = room.players.findIndex((p) => p.id === mapping.playerId);
  if (idx === -1) return null;

  room.players.splice(idx, 1);
  socketToPlayer.delete(socketId);

  if (room.players.length === 0) {
    rooms.delete(room.id);
    return null;
  }

  // Transfer admin if needed
  if (room.adminPlayerId === mapping.playerId) {
    const nextAdmin = room.players.find((p) => p.connected) ?? room.players[0];
    if (nextAdmin) {
      nextAdmin.isAdmin = true;
      room.adminPlayerId = nextAdmin.id;
    }
  }

  return { room, removedPlayerId: mapping.playerId };
}

export function disconnectPlayer(socketId: string): { room: Room; playerId: string } | null {
  const mapping = socketToPlayer.get(socketId);
  if (!mapping) return null;
  const room = rooms.get(mapping.roomId);
  if (!room) return null;

  const player = room.players.find((p) => p.id === mapping.playerId);
  if (!player) return null;

  player.connected = false;

  // If in lobby, schedule removal after grace period
  if (room.status === 'lobby') {
    setTimeout(() => {
      const r = rooms.get(mapping.roomId);
      if (!r) return;
      const p = r.players.find((pl) => pl.id === mapping.playerId);
      if (p && !p.connected) {
        r.players = r.players.filter((pl) => pl.id !== mapping.playerId);
        if (r.players.length === 0) rooms.delete(r.id);
        else if (r.adminPlayerId === mapping.playerId) {
          const next = r.players.find((pl) => pl.connected) ?? r.players[0];
          if (next) { next.isAdmin = true; r.adminPlayerId = next.id; }
        }
      }
    }, GAME_CONSTANTS.DISCONNECT_GRACE_MS);
  }

  // Transfer admin if they were admin
  if (room.adminPlayerId === mapping.playerId) {
    const nextAdmin = room.players.find((p) => p.connected && p.id !== mapping.playerId);
    if (nextAdmin) {
      nextAdmin.isAdmin = true;
      room.adminPlayerId = nextAdmin.id;
    }
  }

  return { room, playerId: mapping.playerId };
}

export function reconnectPlayer(
  socketId: string,
  roomCode: string,
  playerName: string
): { room: Room; playerId: string } | null {
  const room = Array.from(rooms.values()).find((r) => r.code === roomCode);
  if (!room) return null;
  const player = room.players.find((p) => p.name === playerName && !p.connected);
  if (!player) return null;
  player.socketId = socketId;
  player.connected = true;
  socketToPlayer.set(socketId, { roomId: room.id, playerId: player.id });
  return { room, playerId: player.id };
}

export function getPlayerMapping(socketId: string): { roomId: string; playerId: string } | undefined {
  return socketToPlayer.get(socketId);
}

export function getRoom(roomId: string): Room | undefined {
  return rooms.get(roomId);
}

export function getRoomByCode(code: string): Room | undefined {
  return Array.from(rooms.values()).find((r) => r.code === code.toUpperCase());
}

export function updatePlayerTeam(socketId: string, teamId: string): Room | null {
  const mapping = socketToPlayer.get(socketId);
  if (!mapping) return null;
  const room = rooms.get(mapping.roomId);
  if (!room || room.status !== 'lobby') return null;
  const player = room.players.find((p) => p.id === mapping.playerId);
  if (!player) return null;
  player.teamId = teamId;
  player.isReady = false;
  return room;
}

export function updatePlayerCharacter(socketId: string, characterId: string): Room | null {
  const mapping = socketToPlayer.get(socketId);
  if (!mapping) return null;
  const room = rooms.get(mapping.roomId);
  if (!room || room.status !== 'lobby') return null;
  const player = room.players.find((p) => p.id === mapping.playerId);
  if (!player) return null;
  player.characterId = characterId;
  player.isReady = false;
  return room;
}

export function setPlayerReady(
  socketId: string,
  ready: boolean
): Room | { error: string } | null {
  const mapping = socketToPlayer.get(socketId);
  if (!mapping) return null;
  const room = rooms.get(mapping.roomId);
  if (!room || room.status !== 'lobby') return null;
  const player = room.players.find((p) => p.id === mapping.playerId);
  if (!player) return null;
  if (ready && (!player.teamId || !player.characterId)) {
    return { error: !player.teamId ? 'Pick a team first.' : 'Pick a character first.' };
  }
  player.isReady = ready;
  return room;
}

export function kickPlayer(
  socketId: string,
  targetPlayerId: string
): { room: Room; targetSocketId: string } | { error: string } | null {
  const mapping = socketToPlayer.get(socketId);
  if (!mapping) return null;
  const room = rooms.get(mapping.roomId);
  if (!room) return null;
  const requester = room.players.find((p) => p.id === mapping.playerId);
  if (!requester?.isAdmin) return { error: 'Only the room admin can kick players.' };
  const target = room.players.find((p) => p.id === targetPlayerId);
  if (!target) return { error: 'Player not found.' };
  if (targetPlayerId === mapping.playerId) return { error: "You can't kick yourself." };
  const targetSocketId = target.socketId;
  room.players = room.players.filter((p) => p.id !== targetPlayerId);
  socketToPlayer.delete(targetSocketId);
  return { room, targetSocketId };
}

export function updateRoomSettings(
  socketId: string,
  settings: Partial<RoomSettings>
): Room | { error: string } | null {
  const mapping = socketToPlayer.get(socketId);
  if (!mapping) return null;
  const room = rooms.get(mapping.roomId);
  if (!room || room.status !== 'lobby') return null;
  const player = room.players.find((p) => p.id === mapping.playerId);
  if (!player?.isAdmin) return { error: 'Only the admin can change settings.' };
  room.settings = { ...room.settings, ...settings };
  return room;
}

export function setRoomStatus(roomId: string, status: RoomStatus): void {
  const room = rooms.get(roomId);
  if (room) room.status = status;
}

export function resetRoomForRematch(roomId: string): Room | null {
  const room = rooms.get(roomId);
  if (!room) return null;
  room.status = 'lobby';
  room.players.forEach((p) => {
    p.isReady = false;
    p.teamId = undefined;
    p.characterId = undefined;
    p.stats = emptyStats();
  });
  return room;
}

export function cleanupOldRooms(): void {
  const cutoff = Date.now() - GAME_CONSTANTS.ROOM_CLEANUP_DELAY_MS;
  for (const [id, room] of rooms.entries()) {
    if (room.status === 'ended' && room.createdAt < cutoff) {
      rooms.delete(id);
    }
  }
}
