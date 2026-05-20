import { Server, Socket } from 'socket.io';
import { PlayerInput } from 'sprint-tanks-shared';
import { SOCKET_EVENTS } from 'sprint-tanks-shared';
import * as RoomService from '../services/RoomService';
import * as GameService from '../services/GameService';

export function registerHandlers(io: Server, socket: Socket): void {
  // ─── Room:Create ────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_CREATE, ({ playerName }: { playerName: string }) => {
    if (!playerName?.trim()) {
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'Player name is required.', code: 'INVALID_NAME' });
      return;
    }

    const { room, playerId } = RoomService.createRoom(socket.id, playerName.trim().slice(0, 20));
    socket.join(room.id);
    socket.emit(SOCKET_EVENTS.ROOM_CREATED, { room, playerId });
  });

  // ─── Room:Join ──────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_JOIN, ({ roomCode, playerName }: { roomCode: string; playerName: string }) => {
    if (!playerName?.trim()) {
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'Player name is required.', code: 'INVALID_NAME' });
      return;
    }
    if (!roomCode?.trim()) {
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'Room code is required.', code: 'INVALID_CODE' });
      return;
    }

    const result = RoomService.joinRoom(socket.id, roomCode.trim(), playerName.trim().slice(0, 20));

    if ('error' in result) {
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: result.error, code: result.code });
      return;
    }

    const { room, playerId } = result;
    socket.join(room.id);
    socket.emit(SOCKET_EVENTS.ROOM_JOINED, { room, playerId });
    io.to(room.id).emit(SOCKET_EVENTS.ROOM_STATE, { room });
  });

  // ─── Room:Leave ─────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_LEAVE, () => {
    handleLeave(io, socket);
  });

  // ─── Room:KickPlayer ────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_KICK_PLAYER, ({ targetPlayerId }: { targetPlayerId: string }) => {
    const result = RoomService.kickPlayer(socket.id, targetPlayerId);
    if (!result) return;
    if ('error' in result) {
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: result.error, code: 'KICK_FAILED' });
      return;
    }
    const { room, targetSocketId } = result;
    const targetSocket = io.sockets.sockets.get(targetSocketId);
    if (targetSocket) {
      targetSocket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'You were kicked from the room.', code: 'KICKED' });
      targetSocket.leave(room.id);
    }
    io.to(room.id).emit(SOCKET_EVENTS.ROOM_STATE, { room });
  });

  // ─── Player:SelectTeam ──────────────────────────────────────────
  socket.on(SOCKET_EVENTS.PLAYER_SELECT_TEAM, ({ teamId }: { teamId: string }) => {
    const room = RoomService.updatePlayerTeam(socket.id, teamId);
    if (room) io.to(room.id).emit(SOCKET_EVENTS.ROOM_STATE, { room });
  });

  // ─── Player:SelectCharacter ─────────────────────────────────────
  socket.on(SOCKET_EVENTS.PLAYER_SELECT_CHARACTER, ({ characterId }: { characterId: string }) => {
    const room = RoomService.updatePlayerCharacter(socket.id, characterId);
    if (room) io.to(room.id).emit(SOCKET_EVENTS.ROOM_STATE, { room });
  });

  // ─── Player:SetReady ────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.PLAYER_SET_READY, ({ ready }: { ready: boolean }) => {
    const result = RoomService.setPlayerReady(socket.id, ready);
    if (!result) return;
    if ('error' in result) {
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: result.error, code: 'READY_FAILED' });
      return;
    }
    io.to(result.id).emit(SOCKET_EVENTS.ROOM_STATE, { room: result });
  });

  // ─── Room:UpdateSettings ────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_UPDATE_SETTINGS, ({ settings }: { settings: Record<string, unknown> }) => {
    const result = RoomService.updateRoomSettings(socket.id, settings as never);
    if (!result) return;
    if ('error' in result) {
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: result.error, code: 'SETTINGS_FAILED' });
      return;
    }
    io.to(result.id).emit(SOCKET_EVENTS.ROOM_STATE, { room: result });
  });

  // ─── Room:StartGame ─────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_START_GAME, () => {
    const mapping = RoomService.getPlayerMapping(socket.id);
    if (!mapping) return;
    const room = RoomService.getRoom(mapping.roomId);
    if (!room) return;

    const player = room.players.find((p) => p.id === mapping.playerId);
    if (!player?.isAdmin) {
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'Only the room admin can start the game.', code: 'NOT_ADMIN' });
      return;
    }

    const connected = room.players.filter((p) => p.connected);
    if (connected.length < 2) {
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'Need at least 2 players to start.', code: 'NOT_ENOUGH_PLAYERS' });
      return;
    }

    const missingSetup = connected.filter((p) => !p.teamId || !p.characterId);
    if (missingSetup.length > 0) {
      // Auto-assign missing team/character for them
      missingSetup.forEach((p) => {
        if (!p.teamId) p.teamId = 'engineering';
        if (!p.characterId) p.characterId = 'ajit';
      });
    }

    RoomService.setRoomStatus(room.id, 'countdown');

    // Countdown: 3, 2, 1, 0
    let count = 3;
    const countdown = setInterval(() => {
      io.to(room.id).emit(SOCKET_EVENTS.GAME_COUNTDOWN, { count });
      count--;
      if (count < 0) {
        clearInterval(countdown);
        startMatch(io, room.id);
      }
    }, 1000);
  });

  // ─── Game:Input ─────────────────────────────────────────────────
  socket.on(SOCKET_EVENTS.GAME_INPUT, (input: PlayerInput) => {
    const mapping = RoomService.getPlayerMapping(socket.id);
    if (!mapping) return;
    GameService.setPlayerInput(mapping.playerId, input);
  });

  // ─── Game:RequestRematch ────────────────────────────────────────
  socket.on(SOCKET_EVENTS.ROOM_REQUEST_REMATCH, () => {
    const mapping = RoomService.getPlayerMapping(socket.id);
    if (!mapping) return;
    const room = RoomService.getRoom(mapping.roomId);
    if (!room) return;
    const player = room.players.find((p) => p.id === mapping.playerId);
    if (!player?.isAdmin) {
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: 'Only the admin can request a rematch.', code: 'NOT_ADMIN' });
      return;
    }
    const updated = RoomService.resetRoomForRematch(room.id);
    if (updated) io.to(room.id).emit(SOCKET_EVENTS.GAME_REMATCH, { room: updated });
  });

  // ─── Disconnect ─────────────────────────────────────────────────
  socket.on('disconnect', () => {
    const result = RoomService.disconnectPlayer(socket.id);
    if (!result) return;
    const { room, playerId } = result;
    GameService.removePlayerInput(playerId);
    if (room.players.some((p) => p.connected)) {
      io.to(room.id).emit(SOCKET_EVENTS.ROOM_STATE, { room });
    }
  });
}

function startMatch(
  io: Server,
  roomId: string
): void {
  const room = RoomService.getRoom(roomId);
  if (!room) return;

  RoomService.setRoomStatus(roomId, 'in_game');
  const gameState = GameService.initGameState(room);

  io.to(roomId).emit(SOCKET_EVENTS.GAME_STARTED, { gameState });
  GameService.startGameLoop(roomId, io);
}

function handleLeave(io: Server, socket: Socket): void {
  const result = RoomService.leaveRoom(socket.id);
  if (!result) {
    socket.leave(socket.rooms.values().next().value ?? '');
    return;
  }
  const { room } = result;
  socket.leave(room.id);
  GameService.removePlayerInput(result.removedPlayerId);
  io.to(room.id).emit(SOCKET_EVENTS.ROOM_STATE, { room });
}
