import { useEffect } from 'react';
import { useGameStore } from './store/gameStore';
import { socket, connectSocket } from './socket';
import { SOCKET_EVENTS } from 'sprint-tanks-shared';
import { Room, FinalScoreboard, GameSnapshot } from 'sprint-tanks-shared';
import HomePage from './pages/HomePage';
import LobbyPage from './pages/LobbyPage';
import GamePage from './pages/GamePage';
import ScoreboardPage from './pages/ScoreboardPage';
import ToastContainer from './components/Toast';

export default function App() {
  const {
    screen,
    setScreen,
    setRoom,
    setMyPlayerId,
    setCountdown,
    setScoreboard,
    setSnapshot,
    setConnected,
    setReconnecting,
    addToast,
    reset,
  } = useGameStore();

  useEffect(() => {
    connectSocket();

    socket.on('connect', () => {
      setConnected(true);
      setReconnecting(false);
    });

    socket.on('disconnect', () => {
      setConnected(false);
      setReconnecting(true);
    });

    socket.on('connect_error', () => {
      setReconnecting(true);
    });

    // Room events
    socket.on(SOCKET_EVENTS.ROOM_CREATED, ({ room, playerId }: { room: Room; playerId: string }) => {
      setRoom(room);
      setMyPlayerId(playerId);
      setScreen('lobby');
    });

    socket.on(SOCKET_EVENTS.ROOM_JOINED, ({ room, playerId }: { room: Room; playerId: string }) => {
      setRoom(room);
      setMyPlayerId(playerId);
      setScreen('lobby');
    });

    socket.on(SOCKET_EVENTS.ROOM_STATE, ({ room }: { room: Room }) => {
      setRoom(room);
    });

    socket.on(SOCKET_EVENTS.ROOM_ERROR, ({ message }: { message: string }) => {
      addToast(message, 'error');
    });

    // Game events
    socket.on(SOCKET_EVENTS.GAME_COUNTDOWN, ({ count }: { count: number }) => {
      setCountdown(count);
    });

    socket.on(SOCKET_EVENTS.GAME_STARTED, () => {
      setCountdown(null);
      setScreen('game');
    });

    socket.on(SOCKET_EVENTS.GAME_SNAPSHOT, ({ snapshot }: { snapshot: GameSnapshot }) => {
      setSnapshot(snapshot);
    });

    socket.on(SOCKET_EVENTS.GAME_PLAYER_KILLED, ({ killerName, victimName }: { killerName: string; victimName: string }) => {
      addToast(`💥 ${killerName} eliminated ${victimName}!`, 'kill');
    });

    socket.on(SOCKET_EVENTS.GAME_SPECIAL_USED, ({ announcement, success }: { announcement: string; success: boolean }) => {
      addToast(announcement, success ? 'special' : 'error');
    });

    socket.on(SOCKET_EVENTS.GAME_ENDED, ({ scoreboard }: { scoreboard: FinalScoreboard }) => {
      setScoreboard(scoreboard);
      setScreen('scoreboard');
    });

    socket.on(SOCKET_EVENTS.GAME_REMATCH, ({ room }: { room: Room }) => {
      setRoom(room);
      setScoreboard(null);
      setScreen('lobby');
    });

    return () => {
      socket.removeAllListeners();
    };
  }, []);

  return (
    <div className="min-h-screen bg-game-bg text-slate-100 font-mono relative">
      {screen === 'home' && <HomePage />}
      {screen === 'lobby' && <LobbyPage />}
      {screen === 'game' && <GamePage />}
      {screen === 'scoreboard' && <ScoreboardPage />}
      <ToastContainer />
      <ReconnectBanner />
    </div>
  );
}

function ReconnectBanner() {
  const { isReconnecting, isConnected } = useGameStore();
  if (isConnected || !isReconnecting) return null;
  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-red-900/90 backdrop-blur text-center py-2 text-sm font-bold text-red-200 animate-pulse-fast">
      ⚠ Reconnecting to server...
    </div>
  );
}
