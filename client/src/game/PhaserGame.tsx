import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';
import { GameEventBus } from './GameEventBus';
import { socket } from '../socket';
import { SOCKET_EVENTS } from 'sprint-tanks-shared';
import { useGameStore } from '../store/gameStore';
import { GAME_CONSTANTS } from 'sprint-tanks-shared';

interface Props {
  myPlayerId: string;
}

export default function PhaserGame({ myPlayerId }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const { addToast } = useGameStore();

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#0d1117',
      parent: containerRef.current,
      scene: [GameScene],
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      render: {
        antialias: true,
        pixelArt: false,
      },
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    // Start scene with data
    game.events.on('ready', () => {
      game.scene.start('GameScene', {
        myPlayerId,
        onInput: (input: Parameters<typeof socket.emit>[1]) => {
          socket.emit(SOCKET_EVENTS.GAME_INPUT, input);
        },
        onAnnouncement: (msg: string) => {
          addToast(msg, 'info');
        },
      });
    });

    // Forward snapshots to Phaser
    const unsubscribe = useGameStore.subscribe((state) => {
      if (state.latestSnapshot) GameEventBus.emitSnapshot(state.latestSnapshot);
    });

    return () => {
      unsubscribe();
      GameEventBus.emitDestroy();
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, [myPlayerId]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0"
      style={{ cursor: 'crosshair' }}
    />
  );
}
