import Phaser from 'phaser';
import { PlayerGameState, getCharacter } from 'sprint-tanks-shared';
import { drawTank } from '../utils/TankGraphics';

export class TankSprite {
  public container: Phaser.GameObjects.Container;
  private bodyGraphics: Phaser.GameObjects.Graphics;
  private healthBar: Phaser.GameObjects.Graphics;
  private nameText: Phaser.GameObjects.Text;
  private effectText: Phaser.GameObjects.Text;
  private damageTexts: Array<{ obj: Phaser.GameObjects.Text; vy: number; life: number }> = [];
  private scene: Phaser.Scene;
  private lastHealth: number;
  private shakeTimer = 0;
  private isLocal: boolean;

  constructor(scene: Phaser.Scene, state: PlayerGameState, isLocal: boolean) {
    this.scene = scene;
    this.isLocal = isLocal;
    this.lastHealth = state.health;

    this.bodyGraphics = scene.add.graphics();
    this.healthBar = scene.add.graphics();
    this.nameText = scene.add.text(0, -26, state.name, {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#e2e8f0',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5, 1);

    this.effectText = scene.add.text(0, -38, '', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#fbbf24',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5, 1);

    this.container = scene.add.container(state.x, state.y, [
      this.bodyGraphics,
      this.healthBar,
      this.nameText,
      this.effectText,
    ]);

    this.drawTankBody(state);
    this.drawHealthBar(state.health, state.maxHealth);
  }

  private drawTankBody(state: PlayerGameState): void {
    const effects = state.activeEffects.map((e) => e.type);
    drawTank(this.bodyGraphics, state.characterId, state.teamId, 28, effects);

    // Local player highlight ring
    if (this.isLocal) {
      this.bodyGraphics.lineStyle(2, 0xffffff, 0.3);
      this.bodyGraphics.strokeCircle(0, 0, 18);
    }
  }

  private drawHealthBar(hp: number, maxHp: number): void {
    this.healthBar.clear();
    if (hp <= 0) return;

    const w = 32;
    const h = 4;
    const x = -w / 2;
    const y = 18;

    // Background
    this.healthBar.fillStyle(0x1e293b);
    this.healthBar.fillRect(x, y, w, h);

    // HP bar
    const pct = Math.max(0, hp / maxHp);
    const color = pct > 0.6 ? 0x22c55e : pct > 0.3 ? 0xf59e0b : 0xef4444;
    this.healthBar.fillStyle(color);
    this.healthBar.fillRect(x, y, Math.round(w * pct), h);

    // Border
    this.healthBar.lineStyle(1, 0x475569, 0.6);
    this.healthBar.strokeRect(x, y, w, h);
  }

  update(state: PlayerGameState, turretAngle: number, deltaMs: number): void {
    if (state.isDead) {
      this.container.setVisible(false);
      return;
    }
    this.container.setVisible(true);

    // Update position (smooth interpolation)
    const lerpFactor = 0.3;
    this.container.x += (state.x - this.container.x) * lerpFactor;
    this.container.y += (state.y - this.container.y) * lerpFactor;

    // Screen shake on hit
    if (state.health < this.lastHealth) {
      this.shakeTimer = 200;
      const dmg = this.lastHealth - state.health;
      this.spawnDamageText(dmg, state);
    }
    this.lastHealth = state.health;

    if (this.shakeTimer > 0) {
      this.shakeTimer -= deltaMs;
      const intensity = Math.min(3, this.shakeTimer / 50);
      this.container.x += (Math.random() - 0.5) * intensity;
      this.container.y += (Math.random() - 0.5) * intensity;
    }

    // Update turret rotation (the bodyGraphics is already drawn with turret at angle 0/right)
    this.bodyGraphics.setRotation(turretAngle);

    // Redraw if effects changed (simplified: redraw every 10 frames)
    const effects = state.activeEffects.map((e) => e.type);
    drawTank(this.bodyGraphics, state.characterId, state.teamId, 28, effects);
    if (this.isLocal) {
      this.bodyGraphics.lineStyle(2, 0xffffff, 0.3);
      this.bodyGraphics.strokeCircle(0, 0, 18);
    }
    this.bodyGraphics.setRotation(turretAngle);

    // Health bar
    this.drawHealthBar(state.health, state.maxHealth);

    // Effect text
    const effectLabels: string[] = [];
    if (effects.includes('stunned')) effectLabels.push('★ STUN');
    if (effects.includes('controls_reversed')) effectLabels.push('↔ REVERSED');
    if (effects.includes('slowed')) effectLabels.push('❄ SLOW');
    if (effects.includes('speed_boost')) effectLabels.push('⚡ FAST');
    if (effects.includes('wfh_mode')) effectLabels.push('👻 WFH');
    if (effects.includes('cxo_shield')) effectLabels.push('🛡 CXO');
    if (effects.includes('immune')) effectLabels.push('✨ IMMUNE');
    this.effectText.setText(effectLabels.join(' '));

    // Update floating damage texts
    this.damageTexts = this.damageTexts.filter((dt) => {
      dt.obj.y -= dt.vy * (deltaMs / 1000);
      dt.life -= deltaMs;
      dt.obj.setAlpha(Math.max(0, dt.life / 1200));
      if (dt.life <= 0) {
        dt.obj.destroy();
        return false;
      }
      return true;
    });
  }

  private spawnDamageText(damage: number, state: PlayerGameState): void {
    const text = this.scene.add.text(
      state.x + (Math.random() - 0.5) * 20,
      state.y - 20,
      `-${damage}`,
      {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#ef4444',
        stroke: '#000',
        strokeThickness: 2,
        fontStyle: 'bold',
      }
    ).setOrigin(0.5, 1).setDepth(100);

    this.damageTexts.push({ obj: text, vy: 40, life: 1200 });
  }

  destroy(): void {
    this.container.destroy(true);
    this.damageTexts.forEach((dt) => dt.obj.destroy());
    this.damageTexts = [];
  }
}
