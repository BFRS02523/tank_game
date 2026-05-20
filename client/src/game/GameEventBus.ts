import EventEmitter from 'eventemitter3';
import { GameSnapshot } from 'sprint-tanks-shared';

class GameBus extends EventEmitter {
  emitSnapshot(snap: GameSnapshot): void { this.emit('snapshot', snap); }
  emitDestroy(): void { this.emit('destroy'); }
  emitInputRequest(): void { this.emit('inputRequest'); }
}

export const GameEventBus = new GameBus();
