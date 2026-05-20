import Phaser from 'phaser';
import { GameSnapshot, PlayerGameState, Bullet, Powerup, JiraBlockState } from 'sprint-tanks-shared';
import { GAME_CONSTANTS, JIRA_BLOCKS } from 'sprint-tanks-shared';
import { GameEventBus } from '../GameEventBus';
import { TankSprite } from '../objects/TankSprite';
import { renderMap, createZoneLabels, drawJiraBlock } from '../utils/MapRenderer';
import { drawBullet, drawPowerup } from '../utils/TankGraphics';

interface GameSceneData {
  myPlayerId: string;
  onInput: (input: {
    up: boolean; down: boolean; left: boolean; right: boolean;
    turretAngle: number; shoot: boolean; special: boolean; seq: number;
  }) => void;
  onAnnouncement: (msg: string) => void;
}

export class GameScene extends Phaser.Scene {
  private myPlayerId = '';
  private onInput!: GameSceneData['onInput'];
  private onAnnouncement!: GameSceneData['onAnnouncement'];

  private tankSprites = new Map<string, TankSprite>();
  private bulletGraphics = new Map<string, Phaser.GameObjects.Graphics>();
  private powerupGraphics = new Map<string, Phaser.GameObjects.Graphics>();
  private powerupLabels = new Map<string, Phaser.GameObjects.Text>();
  private jiraGraphics = new Map<string, Phaser.GameObjects.Graphics>();
  private lastJiraHp = new Map<string, number>();

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: { up: Phaser.Input.Keyboard.Key; down: Phaser.Input.Keyboard.Key; left: Phaser.Input.Keyboard.Key; right: Phaser.Input.Keyboard.Key };
  private eKey!: Phaser.Input.Keyboard.Key;
  private shootKey!: Phaser.Input.Keyboard.Key;

  private inputSeq = 0;
  private lastSnapshot: GameSnapshot | null = null;
  private pulseTime = 0;

  // Camera shake
  private cameraShakeTime = 0;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data: GameSceneData): void {
    this.myPlayerId = data.myPlayerId;
    this.onInput = data.onInput;
    this.onAnnouncement = data.onAnnouncement;
  }

  create(): void {
    const { MAP_WIDTH: W, MAP_HEIGHT: H } = GAME_CONSTANTS;

    // Build map
    renderMap(this);
    createZoneLabels(this);

    // Build jira block graphics
    for (const jb of JIRA_BLOCKS) {
      const g = this.add.graphics();
      drawJiraBlock(g, jb.x, jb.y, jb.w, jb.h, jb.hp);
      this.jiraGraphics.set(jb.id, g);
      this.lastJiraHp.set(jb.id, jb.hp);
    }

    // Camera
    this.cameras.main.setBounds(0, 0, W, H);
    this.cameras.main.setZoom(1);

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = {
      up: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };
    this.eKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.shootKey = this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Subscribe to snapshots
    GameEventBus.on('snapshot', this.handleSnapshot, this);

    // Pointer lock for mouse aim
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.button === 0) {
        // Left click handled in update
      }
    });

    // Particle emitter for explosions (simple)
    this.events.on('destroy', () => {
      GameEventBus.off('snapshot', this.handleSnapshot, this);
    });
  }

  private handleSnapshot(snap: GameSnapshot): void {
    this.lastSnapshot = snap;
    this.processEvents(snap);
  }

  private processEvents(snap: GameSnapshot): void {
    for (const event of snap.events) {
      if (event.announcement) {
        this.onAnnouncement(event.announcement);
      }
      if (event.type === 'explosion' || event.type === 'player_killed') {
        const x = (event.data.x as number) ?? 0;
        const y = (event.data.y as number) ?? 0;
        this.spawnExplosionParticles(x, y);
        if (event.type === 'player_killed') {
          this.cameras.main.shake(150, 0.008);
        }
      }
      if (event.type === 'bullet_hit') {
        const x = (event.data.x as number) ?? 0;
        const y = (event.data.y as number) ?? 0;
        this.spawnHitSpark(x, y);
      }
    }
  }

  private spawnExplosionParticles(x: number, y: number): void {
    const g = this.add.graphics();
    g.fillStyle(0xf97316, 0.9);
    g.fillCircle(x, y, 20);
    g.fillStyle(0xfbbf24, 0.7);
    g.fillCircle(x, y, 10);
    this.tweens.add({
      targets: g,
      alpha: 0,
      scaleX: 2.5,
      scaleY: 2.5,
      duration: 400,
      ease: 'Power2',
      onComplete: () => g.destroy(),
    });
  }

  private spawnHitSpark(x: number, y: number): void {
    const g = this.add.graphics();
    g.fillStyle(0xffd700, 0.8);
    g.fillCircle(x, y, 5);
    this.tweens.add({
      targets: g,
      alpha: 0,
      scaleX: 2,
      scaleY: 2,
      duration: 200,
      ease: 'Power1',
      onComplete: () => g.destroy(),
    });
  }

  update(time: number, delta: number): void {
    this.pulseTime += delta;

    if (!this.lastSnapshot) return;
    const snap = this.lastSnapshot;

    const myState = snap.players[this.myPlayerId];

    // ── Input collection ────────────────────────────────────────────
    const up = this.wasd.up.isDown || this.cursors.up.isDown;
    const down = this.wasd.down.isDown || this.cursors.down.isDown;
    const left = this.wasd.left.isDown || this.cursors.left.isDown;
    const right = this.wasd.right.isDown || this.cursors.right.isDown;

    let turretAngle = myState?.turretAngle ?? 0;
    if (myState && !myState.isDead) {
      const worldPoint = this.cameras.main.getWorldPoint(
        this.input.mousePointer.x,
        this.input.mousePointer.y
      );
      turretAngle = Math.atan2(worldPoint.y - myState.y, worldPoint.x - myState.x);
    }

    const shoot = this.input.mousePointer.leftButtonDown() || this.shootKey.isDown;
    const special = this.eKey.isDown;

    this.onInput({
      up, down, left, right,
      turretAngle,
      shoot,
      special,
      seq: ++this.inputSeq,
    });

    // ── Update tanks ────────────────────────────────────────────────
    const seenPlayerIds = new Set<string>();
    for (const [pid, state] of Object.entries(snap.players)) {
      seenPlayerIds.add(pid);
      let sprite = this.tankSprites.get(pid);
      if (!sprite) {
        sprite = new TankSprite(this, state as PlayerGameState, pid === this.myPlayerId);
        this.tankSprites.set(pid, sprite);
      }
      sprite.update(state as PlayerGameState, (state as PlayerGameState).turretAngle, delta);
    }

    // Remove tanks for players who left
    for (const [pid, sprite] of this.tankSprites.entries()) {
      if (!seenPlayerIds.has(pid)) {
        sprite.destroy();
        this.tankSprites.delete(pid);
      }
    }

    // ── Camera follow ───────────────────────────────────────────────
    if (myState && !myState.isDead) {
      this.cameras.main.centerOn(myState.x, myState.y);
    }

    // ── Update bullets ──────────────────────────────────────────────
    const seenBulletIds = new Set<string>();
    for (const bullet of snap.bullets as Bullet[]) {
      seenBulletIds.add(bullet.id);
      let g = this.bulletGraphics.get(bullet.id);
      if (!g) {
        g = this.add.graphics();
        this.bulletGraphics.set(bullet.id, g);
      }
      g.setPosition(bullet.x, bullet.y);
      drawBullet(g, bullet.type, bullet.ownerTeamId);

      // Bullet trail
      const trail = this.add.graphics();
      trail.fillStyle(0xffffff, 0.1);
      trail.fillCircle(bullet.x - Math.cos(bullet.angle) * 6, bullet.y - Math.sin(bullet.angle) * 6, 2);
      this.tweens.add({ targets: trail, alpha: 0, duration: 80, onComplete: () => trail.destroy() });
    }

    for (const [bid, g] of this.bulletGraphics.entries()) {
      if (!seenBulletIds.has(bid)) {
        g.destroy();
        this.bulletGraphics.delete(bid);
      }
    }

    // ── Update powerups ─────────────────────────────────────────────
    const seenPowerupIds = new Set<string>();
    for (const pu of snap.powerups as Powerup[]) {
      seenPowerupIds.add(pu.id);
      let g = this.powerupGraphics.get(pu.id);
      if (!g) {
        g = this.add.graphics();
        this.powerupGraphics.set(pu.id, g);
        // Label
        const label = this.add.text(pu.x, pu.y - 20, getPowerupLabel(pu.type), {
          fontFamily: 'monospace', fontSize: '9px', color: '#e2e8f0',
          stroke: '#000', strokeThickness: 2,
        }).setOrigin(0.5, 1).setDepth(50);
        this.powerupLabels.set(pu.id, label);
      }
      g.setPosition(pu.x, pu.y);
      drawPowerup(g, pu.type, this.pulseTime / 1000);
    }

    for (const [pid, g] of this.powerupGraphics.entries()) {
      if (!seenPowerupIds.has(pid)) {
        g.destroy();
        this.powerupGraphics.delete(pid);
        this.powerupLabels.get(pid)?.destroy();
        this.powerupLabels.delete(pid);
      }
    }

    // ── Update jira blocks ──────────────────────────────────────────
    for (const [jid, jbState] of Object.entries(snap.jiraBlocks as Record<string, JiraBlockState>)) {
      const last = this.lastJiraHp.get(jid) ?? 2;
      if (last !== jbState.hp) {
        this.lastJiraHp.set(jid, jbState.hp);
        const g = this.jiraGraphics.get(jid);
        if (g) {
          const jbDef = JIRA_BLOCKS.find((j) => j.id === jid);
          if (jbDef) drawJiraBlock(g, jbDef.x, jbDef.y, jbDef.w, jbDef.h, jbState.hp);
        }
      }
    }
  }

  shutdown(): void {
    GameEventBus.off('snapshot', this.handleSnapshot, this);
    this.tankSprites.forEach((s) => s.destroy());
    this.tankSprites.clear();
    this.bulletGraphics.forEach((g) => g.destroy());
    this.bulletGraphics.clear();
    this.powerupGraphics.forEach((g) => g.destroy());
    this.powerupGraphics.clear();
    this.powerupLabels.forEach((t) => t.destroy());
    this.powerupLabels.clear();
    this.jiraGraphics.forEach((g) => g.destroy());
    this.jiraGraphics.clear();
  }
}

function getPowerupLabel(type: string): string {
  const map: Record<string, string> = {
    coffee_boost: '☕ Speed',
    chai_shield: '🛡 Shield',
    jira_bomb: '💣 Bomb',
    ai_shortcut: '⚡ AI',
    leave_token: '+ Heal',
    cors_patch: '🔧 Patch',
  };
  return map[type] ?? '?';
}
