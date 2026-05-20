import Phaser from 'phaser';
import { MAP_WALLS, JIRA_BLOCKS, GAME_CONSTANTS } from 'sprint-tanks-shared';

export function renderMap(scene: Phaser.Scene): {
  wallGroup: Phaser.GameObjects.Group;
  floorGraphics: Phaser.GameObjects.Graphics;
} {
  const W = GAME_CONSTANTS.MAP_WIDTH;
  const H = GAME_CONSTANTS.MAP_HEIGHT;

  // Floor
  const floorGraphics = scene.add.graphics();

  // Dark base
  floorGraphics.fillStyle(0x0d1117);
  floorGraphics.fillRect(0, 0, W, H);

  // Floor tile grid (subtle)
  const TILE = 40;
  for (let x = 0; x < W; x += TILE) {
    for (let y = 0; y < H; y += TILE) {
      const shade = ((x / TILE + y / TILE) % 2 === 0) ? 0x111827 : 0x0d1520;
      floorGraphics.fillStyle(shade);
      floorGraphics.fillRect(x, y, TILE, TILE);
    }
  }

  // Subtle grid lines
  floorGraphics.lineStyle(1, 0x1e293b, 0.4);
  for (let x = 0; x <= W; x += TILE) {
    floorGraphics.lineBetween(x, 0, x, H);
  }
  for (let y = 0; y <= H; y += TILE) {
    floorGraphics.lineBetween(0, y, W, y);
  }

  // Zone labels
  addZoneLabel(floorGraphics, 'PRODUCT HQ', 140, 120, 0xf97316);
  addZoneLabel(floorGraphics, 'DS LAB', 1440, 120, 0x8b5cf6);
  addZoneLabel(floorGraphics, 'ENG BUNKER', 800, 1050, 0x22c55e);
  addZoneLabel(floorGraphics, 'SERVER ROOM', 790, 570, 0x64748b);
  addZoneLabel(floorGraphics, 'PANTRY', 1060, 530, 0x854d0e);

  // Draw static walls
  for (const w of MAP_WALLS) {
    if (w.type === 'thick_wall') {
      floorGraphics.fillStyle(0x1e293b);
      floorGraphics.fillRect(w.x, w.y, w.w, w.h);
      floorGraphics.lineStyle(2, 0x334155, 1);
      floorGraphics.strokeRect(w.x, w.y, w.w, w.h);
      // Top highlight
      floorGraphics.lineStyle(1, 0x475569, 0.6);
      floorGraphics.lineBetween(w.x + 1, w.y + 1, w.x + w.w - 1, w.y + 1);
    } else {
      floorGraphics.fillStyle(0x1e3a5f);
      floorGraphics.fillRect(w.x, w.y, w.w, w.h);
      floorGraphics.lineStyle(1, 0x2d5986, 0.8);
      floorGraphics.strokeRect(w.x, w.y, w.w, w.h);
      floorGraphics.lineStyle(1, 0x3b6ea6, 0.4);
      floorGraphics.lineBetween(w.x + 1, w.y + 1, w.x + w.w - 1, w.y + 1);
    }
  }

  const wallGroup = scene.add.group();
  return { wallGroup, floorGraphics };
}

function addZoneLabel(
  g: Phaser.GameObjects.Graphics,
  _label: string,
  x: number,
  y: number,
  _color: number
): void {
  // Labels are added as text objects in the scene itself
  // This function is a placeholder for positioning context
}

export function createZoneLabels(scene: Phaser.Scene): void {
  const labels = [
    { text: 'PRODUCT HQ', x: 140, y: 110, color: '#f97316' },
    { text: 'DS LAB', x: 1440, y: 110, color: '#8b5cf6' },
    { text: 'ENG BUNKER', x: 800, y: 1040, color: '#22c55e' },
    { text: 'SERVER ROOM', x: 790, y: 558, color: '#64748b' },
    { text: '☕ PANTRY', x: 1060, y: 526, color: '#92400e' },
  ];

  for (const l of labels) {
    scene.add.text(l.x, l.y, l.text, {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: l.color,
    }).setOrigin(0.5, 0.5).setAlpha(0.5);
  }
}

export function renderJiraBlocks(
  scene: Phaser.Scene
): Map<string, Phaser.GameObjects.Graphics> {
  const map = new Map<string, Phaser.GameObjects.Graphics>();

  for (const jb of JIRA_BLOCKS) {
    const g = scene.add.graphics();
    drawJiraBlock(g, jb.x, jb.y, jb.w, jb.h, 2);
    map.set(jb.id, g);
  }

  return map;
}

export function drawJiraBlock(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  hp: number
): void {
  g.clear();
  if (hp <= 0) return;

  const alpha = hp >= 2 ? 1 : 0.5;

  // Background
  g.fillStyle(0xf97316, alpha * 0.9);
  g.fillRect(x, y, w, h);

  // Border
  g.lineStyle(2, 0xfbbf24, alpha);
  g.strokeRect(x, y, w, h);

  // Damage crack
  if (hp < 2) {
    g.lineStyle(1, 0x7f1d1d, 0.8);
    g.lineBetween(x + 5, y + 5, x + w - 5, y + h - 5);
    g.lineBetween(x + 5, y + h - 5, x + w - 5, y + 5);
  }

  // "J" label
  g.fillStyle(0xffffff, alpha * 0.8);
  g.fillRect(x + w / 2 - 2, y + 4, 4, h - 8);
}
