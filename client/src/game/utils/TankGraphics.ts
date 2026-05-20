import Phaser from 'phaser';
import { getTeam } from 'sprint-tanks-shared';

export interface TankColors {
  body: number;
  turret: number;
  accent: number;
  outline: number;
}

function hexToNum(hex: string): number {
  return parseInt(hex.replace('#', ''), 16);
}

const CHAR_COLORS: Record<string, string> = {
  rohit: '#fbbf24', mahima: '#fb923c', vanshika: '#f97316', violina: '#f472b6',
  adit: '#a78bfa', parul: '#ec4899', adjay: '#7c3aed', sajal: '#6d28d9', srijan: '#5b21b6',
  ajit: '#34d399', ashish: '#06b6d4', satyendra: '#38bdf8', sparsh: '#0ea5e9',
  uddeshya: '#22c55e', priyanshu: '#4ade80', nitish: '#86efac',
};

export function getTankColors(characterId: string, teamId: string): TankColors {
  const team = getTeam(teamId);
  const accentHex = CHAR_COLORS[characterId] ?? team?.color ?? '#6b7280';
  const teamHex = team?.color ?? '#6b7280';
  return {
    body: hexToNum(teamHex),
    turret: hexToNum(accentHex),
    accent: hexToNum(accentHex),
    outline: hexToNum(teamHex),
  };
}

export function drawTank(
  graphics: Phaser.GameObjects.Graphics,
  characterId: string,
  teamId: string,
  size = 28,
  effects: string[] = []
): void {
  graphics.clear();

  const colors = getTankColors(characterId, teamId);
  const hs = size / 2;
  const isInvisible = effects.includes('wfh_mode');
  const hasCxoShield = effects.includes('cxo_shield');
  const hasSpawnShield = effects.includes('spawn_shield');
  const isStunned = effects.includes('stunned');
  const isSlowed = effects.includes('slowed');

  const alpha = isInvisible ? 0.25 : 1;
  graphics.setAlpha(alpha);

  // Spawn shield glow
  if (hasSpawnShield) {
    graphics.fillStyle(0xffd700, 0.2);
    graphics.fillCircle(0, 0, hs + 8);
    graphics.lineStyle(2, 0xffd700, 0.6);
    graphics.strokeCircle(0, 0, hs + 8);
  }

  // CXO shield
  if (hasCxoShield) {
    graphics.fillStyle(0x6d28d9, 0.25);
    graphics.fillCircle(0, 0, hs + 10);
    graphics.lineStyle(3, 0x8b5cf6, 0.8);
    graphics.strokeCircle(0, 0, hs + 10);
  }

  // Slow effect (ice tint)
  if (isSlowed) {
    graphics.fillStyle(0x38bdf8, 0.15);
    graphics.fillCircle(0, 0, hs + 4);
  }

  // Tank body shadow
  graphics.fillStyle(0x000000, 0.3);
  graphics.fillRoundedRect(-hs + 2, -hs + 2, size, size, 5);

  // Tank body
  graphics.fillStyle(colors.body);
  graphics.fillRoundedRect(-hs, -hs, size, size, 5);

  // Body outline
  graphics.lineStyle(2, colors.outline, 0.8);
  graphics.strokeRoundedRect(-hs, -hs, size, size, 5);

  // Character-specific body decoration
  drawCharacterDecoration(graphics, characterId, colors, hs);

  // Turret base
  graphics.fillStyle(colors.turret, 0.9);
  graphics.fillCircle(0, 0, hs * 0.4);

  // Turret barrel (pointing up = angle 0, rotated by turret)
  // The barrel is drawn pointing right (angle 0 in Phaser = right)
  graphics.fillStyle(colors.accent);
  graphics.fillRect(0, -3, hs + 4, 6);

  // Barrel tip
  graphics.fillStyle(colors.accent);
  graphics.fillCircle(hs + 4, 0, 4);

  // Stun effect (stars)
  if (isStunned) {
    graphics.fillStyle(0xfbbf24, 0.9);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      graphics.fillCircle(Math.cos(a) * (hs + 4), Math.sin(a) * (hs + 4), 3);
    }
  }
}

function drawCharacterDecoration(
  g: Phaser.GameObjects.Graphics,
  characterId: string,
  colors: TankColors,
  hs: number
): void {
  switch (characterId) {
    case 'rohit': {
      // Sticky notes
      g.fillStyle(0xfbbf24, 0.8);
      g.fillRect(-hs + 2, -hs + 2, 8, 6);
      g.fillRect(-hs + 12, -hs + 2, 6, 5);
      g.fillStyle(0xfca5a5, 0.7);
      g.fillRect(-hs + 2, -hs + 10, 6, 5);
      break;
    }
    case 'mahima': {
      // Speed stripes
      g.fillStyle(0xfb923c, 0.6);
      g.fillRect(-hs + 4, -hs + 2, 3, hs * 2 - 4);
      g.fillRect(-hs + 9, -hs + 2, 2, hs * 2 - 4);
      break;
    }
    case 'vanshika': {
      // Drone dots
      g.fillStyle(0xf97316, 0.7);
      g.fillCircle(-hs + 5, -hs + 5, 3);
      g.fillCircle(hs - 5, -hs + 5, 3);
      g.fillCircle(-hs + 5, hs - 5, 3);
      g.fillCircle(hs - 5, hs - 5, 3);
      break;
    }
    case 'ashish': {
      // Neon glow grid
      g.lineStyle(1, 0x06b6d4, 0.5);
      g.lineBetween(-hs, 0, hs, 0);
      g.lineBetween(0, -hs, 0, hs);
      g.fillStyle(0x06b6d4, 0.3);
      g.fillCircle(0, 0, 5);
      break;
    }
    case 'adjay': {
      // Laser core
      g.fillStyle(0x7c3aed, 0.8);
      g.fillRect(-3, -hs, 6, hs * 2);
      g.fillStyle(0xc4b5fd, 0.4);
      g.fillRect(-1.5, -hs, 3, hs * 2);
      break;
    }
    case 'sajal': {
      // Armor plates
      g.lineStyle(2, 0x6d28d9, 0.7);
      g.strokeRect(-hs + 3, -hs + 3, size - 6, size - 6);
      g.fillStyle(0x6d28d9, 0.3);
      g.fillRect(-hs + 3, -hs + 3, size - 6, 4);
      break;
    }
    case 'srijan': {
      // Guitar strings
      g.lineStyle(1, 0x5b21b6, 0.6);
      for (let i = 0; i < 3; i++) {
        const x = -hs + 6 + i * 5;
        g.lineBetween(x, -hs + 4, x, hs - 4);
      }
      break;
    }
    case 'uddeshya': {
      // Fortress battlements
      g.fillStyle(0x22c55e, 0.7);
      for (let i = 0; i < 3; i++) {
        g.fillRect(-hs + i * 7 + 2, -hs, 5, 5);
      }
      break;
    }
    case 'priyanshu': {
      // AI glow core
      g.fillStyle(0x4ade80, 0.4);
      g.fillCircle(0, 0, 7);
      g.lineStyle(1, 0x4ade80, 0.8);
      g.strokeCircle(0, 0, 7);
      g.fillStyle(0x4ade80, 0.7);
      g.fillCircle(0, 0, 3);
      break;
    }
    case 'nitish': {
      // Calm aura
      g.lineStyle(1, 0x86efac, 0.4);
      g.strokeCircle(0, 0, hs - 4);
      break;
    }
    case 'adit': {
      // Radar arc
      g.lineStyle(1, 0xa78bfa, 0.6);
      g.strokeCircle(0, 0, 6);
      g.lineBetween(0, 0, 6, 0);
      break;
    }
    case 'satyendra': {
      // Question mark antenna (simple dot)
      g.fillStyle(0x38bdf8, 0.9);
      g.fillCircle(0, -hs - 4, 3);
      break;
    }
    default:
      // Generic cross
      g.lineStyle(1, colors.accent, 0.3);
      g.lineBetween(-4, -4, 4, 4);
      g.lineBetween(-4, 4, 4, -4);
  }
}

export function drawBullet(
  graphics: Phaser.GameObjects.Graphics,
  type: string,
  teamId: string,
  r = 5
): void {
  const team = getTeam(teamId);
  const color = team ? hexToNum(team.color) : 0xffd700;

  graphics.clear();

  if (type === 'laser') {
    graphics.fillStyle(0x06b6d4, 0.9);
    graphics.fillRect(-r * 2, -2, r * 4, 4);
    graphics.fillStyle(0xffffff, 0.6);
    graphics.fillRect(-r, -1, r * 2, 2);
  } else if (type === 'grenade') {
    graphics.fillStyle(0xf97316, 0.9);
    graphics.fillCircle(0, 0, r + 2);
    graphics.fillStyle(0xfbbf24, 0.8);
    graphics.fillCircle(0, 0, r - 1);
  } else if (type === 'jira_bomb') {
    graphics.fillStyle(0xfbbf24, 0.9);
    graphics.fillCircle(0, 0, r + 1);
    graphics.lineStyle(1, 0xf97316, 0.8);
    graphics.strokeCircle(0, 0, r + 1);
  } else {
    graphics.fillStyle(color, 0.9);
    graphics.fillCircle(0, 0, r);
    graphics.fillStyle(0xffffff, 0.5);
    graphics.fillCircle(-1, -1, 2);
  }
}

export function drawPowerup(
  graphics: Phaser.GameObjects.Graphics,
  type: string,
  pulse: number // 0-1
): void {
  graphics.clear();
  const scale = 1 + Math.sin(pulse * Math.PI * 2) * 0.1;
  graphics.setScale(scale);

  const configs: Record<string, { color: number; symbol: string }> = {
    coffee_boost: { color: 0xd97706, symbol: '☕' },
    chai_shield: { color: 0x7c3aed, symbol: '🛡' },
    jira_bomb: { color: 0xf97316, symbol: '💣' },
    ai_shortcut: { color: 0x06b6d4, symbol: '⚡' },
    leave_token: { color: 0x22c55e, symbol: '+' },
    cors_patch: { color: 0x4ade80, symbol: '🔧' },
  };

  const cfg = configs[type] ?? { color: 0xffd700, symbol: '?' };

  // Glow
  graphics.fillStyle(cfg.color, 0.2);
  graphics.fillCircle(0, 0, 18);

  // Body
  graphics.fillStyle(cfg.color, 0.9);
  graphics.fillCircle(0, 0, 12);

  // Outline
  graphics.lineStyle(2, 0xffffff, 0.4);
  graphics.strokeCircle(0, 0, 12);
}

const size = 28; // used in drawCharacterDecoration
