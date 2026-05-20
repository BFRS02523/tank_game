import { create } from 'zustand';
import { Room, GameSnapshot, FinalScoreboard } from 'sprint-tanks-shared';

export type Screen = 'home' | 'lobby' | 'game' | 'scoreboard';

interface Toast {
  id: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'kill' | 'special';
  timestamp: number;
}

interface GameStore {
  screen: Screen;
  room: Room | null;
  myPlayerId: string | null;
  scoreboard: FinalScoreboard | null;
  countdown: number | null;
  latestSnapshot: GameSnapshot | null;
  toasts: Toast[];
  isConnected: boolean;
  isReconnecting: boolean;

  setScreen: (screen: Screen) => void;
  setRoom: (room: Room | null) => void;
  setMyPlayerId: (id: string | null) => void;
  setScoreboard: (sb: FinalScoreboard | null) => void;
  setCountdown: (n: number | null) => void;
  setSnapshot: (snap: GameSnapshot) => void;
  setConnected: (v: boolean) => void;
  setReconnecting: (v: boolean) => void;
  addToast: (message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
  reset: () => void;
}

let toastId = 0;

export const useGameStore = create<GameStore>((set) => ({
  screen: 'home',
  room: null,
  myPlayerId: null,
  scoreboard: null,
  countdown: null,
  latestSnapshot: null,
  toasts: [],
  isConnected: false,
  isReconnecting: false,

  setScreen: (screen) => set({ screen }),
  setRoom: (room) => set({ room }),
  setMyPlayerId: (id) => set({ myPlayerId: id }),
  setScoreboard: (sb) => set({ scoreboard: sb }),
  setCountdown: (n) => set({ countdown: n }),
  setSnapshot: (snap) => set({ latestSnapshot: snap }),
  setConnected: (v) => set({ isConnected: v }),
  setReconnecting: (v) => set({ isReconnecting: v }),

  addToast: (message, type = 'info') => {
    const id = `toast_${++toastId}`;
    set((state) => ({
      toasts: [...state.toasts.slice(-4), { id, message, type, timestamp: Date.now() }],
    }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 4000);
  },

  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  reset: () =>
    set({
      room: null,
      myPlayerId: null,
      scoreboard: null,
      countdown: null,
      latestSnapshot: null,
      toasts: [],
    }),
}));

export const getMyPlayer = (state: GameStore) =>
  state.room?.players.find((p) => p.id === state.myPlayerId);
