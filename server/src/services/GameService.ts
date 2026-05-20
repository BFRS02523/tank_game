import {
  GameState,
  PlayerGameState,
  Bullet,
  Powerup,
  JiraBlockState,
  PlayerInput,
  FinalScoreboard,
  GameAward,
  ActiveEffect,
  Room,
} from 'sprint-tanks-shared';
import {
  GAME_CONSTANTS,
  MAP_WALLS,
  JIRA_BLOCKS,
  SPAWN_POINTS,
  POWERUP_SPAWNS,
  EFFECT_TYPES,
  POWERUP_TYPES,
} from 'sprint-tanks-shared';
import { getCharacter } from 'sprint-tanks-shared';

const gameStates = new Map<string, GameState>();
const playerInputs = new Map<string, PlayerInput>();
const gameLoops = new Map<string, NodeJS.Timeout>();
const playerLastHits = new Map<string, { attackerId: string; timestamp: number }>();

function genId(): string {
  return Math.random().toString(36).substring(2, 11);
}

function hasEffect(player: PlayerGameState, type: string): boolean {
  const now = Date.now();
  return player.activeEffects.some((e) => e.type === type && e.expiresAt > now);
}

function removeEffect(player: PlayerGameState, type: string): void {
  player.activeEffects = player.activeEffects.filter((e) => e.type !== type);
}

function addEffect(player: PlayerGameState, type: string, durationMs: number, sourceId?: string): void {
  player.activeEffects = player.activeEffects.filter((e) => e.type !== type);
  player.activeEffects.push({ type, expiresAt: Date.now() + durationMs, sourcePlayerId: sourceId });
}

function collidesWithStaticWall(x: number, y: number): boolean {
  const hs = GAME_CONSTANTS.TANK_HALF_SIZE;
  for (const w of MAP_WALLS) {
    if (
      x - hs < w.x + w.w &&
      x + hs > w.x &&
      y - hs < w.y + w.h &&
      y + hs > w.y
    ) return true;
  }
  return false;
}

function collidesWithJiraBlock(
  x: number,
  y: number,
  hs: number,
  jiraBlocks: Record<string, JiraBlockState>
): string | null {
  for (const jb of JIRA_BLOCKS) {
    const state = jiraBlocks[jb.id];
    if (state?.destroyed) continue;
    if (
      x - hs < jb.x + jb.w &&
      x + hs > jb.x &&
      y - hs < jb.y + jb.h &&
      y + hs > jb.y
    ) return jb.id;
  }
  return null;
}

function getSpawnPoint(teamId: string, playerId: string): { x: number; y: number } {
  const points = SPAWN_POINTS[teamId] ?? SPAWN_POINTS['engineering'];
  const idx = Math.abs(playerId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % points.length;
  return { ...points[idx] };
}

export function initGameState(room: Room): GameState {
  const now = Date.now();
  const players: Record<string, PlayerGameState> = {};

  for (const p of room.players.filter((pl) => pl.connected)) {
    const char = getCharacter(p.characterId ?? 'ajit');
    const spawn = getSpawnPoint(p.teamId ?? 'engineering', p.id);
    players[p.id] = {
      id: p.id,
      name: p.name,
      teamId: p.teamId ?? 'engineering',
      characterId: p.characterId ?? 'ajit',
      x: spawn.x,
      y: spawn.y,
      angle: 0,
      turretAngle: 0,
      health: char?.stats.health ?? 100,
      maxHealth: char?.stats.health ?? 100,
      isDead: false,
      respawnAt: 0,
      isSpawnShielded: true,
      spawnShieldUntil: now + GAME_CONSTANTS.SPAWN_SHIELD_MS,
      specialCooldownUntil: 0,
      lastShotAt: 0,
      activeEffects: [{ type: EFFECT_TYPES.SPAWN_SHIELD, expiresAt: now + GAME_CONSTANTS.SPAWN_SHIELD_MS }],
      stats: { ...p.stats },
    };
  }

  const jiraBlocks: Record<string, JiraBlockState> = {};
  for (const jb of JIRA_BLOCKS) {
    jiraBlocks[jb.id] = { id: jb.id, hp: jb.hp, destroyed: false };
  }

  const teamScores: Record<string, number> = { product: 0, data_science: 0, engineering: 0 };

  const state: GameState = {
    roomId: room.id,
    startedAt: now,
    endsAt: now + room.settings.durationSeconds * 1000,
    players,
    bullets: [],
    powerups: [],
    jiraBlocks,
    teamScores,
    events: [],
  };

  gameStates.set(room.id, state);
  return state;
}

export function setPlayerInput(playerId: string, input: PlayerInput): void {
  playerInputs.set(playerId, input);
}

export function removePlayerInput(playerId: string): void {
  playerInputs.delete(playerId);
}

function spawnBullet(player: PlayerGameState, type = 'normal', angleOffset = 0): Bullet {
  const char = getCharacter(player.characterId);
  const angle = player.turretAngle + angleOffset;
  const speed = char?.stats.bulletSpeed ?? GAME_CONSTANTS.DEFAULT_BULLET_SPEED;
  const dmg = char?.stats.damage ?? 25;

  let finalAngle = angle;
  let finalDamage = dmg;
  let bulletSpeed = speed;

  // Character-specific bullet modifiers
  if (player.characterId === 'rohit') {
    finalAngle += (Math.random() - 0.5) * 0.3; // random spread
  }
  if (player.characterId === 'priyanshu') {
    finalAngle += (Math.random() - 0.5) * 0.25;
  }
  if (hasEffect(player, EFFECT_TYPES.JIRA_BOMB)) {
    type = 'jira_bomb';
    removeEffect(player, EFFECT_TYPES.JIRA_BOMB);
  }

  return {
    id: genId(),
    ownerId: player.id,
    ownerTeamId: player.teamId,
    x: player.x + Math.cos(finalAngle) * 22,
    y: player.y + Math.sin(finalAngle) * 22,
    angle: finalAngle,
    speed: bulletSpeed,
    damage: finalDamage,
    type,
    expiresAt: Date.now() + 3500,
  };
}

function doExplosionDamage(
  bullet: Bullet,
  state: GameState,
  radius = 80
): void {
  for (const p of Object.values(state.players)) {
    if (p.id === bullet.ownerId) continue;
    if (p.isDead) continue;
    if (p.teamId === bullet.ownerTeamId) continue;
    if (hasEffect(p, EFFECT_TYPES.SPAWN_SHIELD)) continue;
    if (hasEffect(p, EFFECT_TYPES.CXO_SHIELD)) continue;
    const dist = Math.hypot(bullet.x - p.x, bullet.y - p.y);
    if (dist < radius) {
      const damage = Math.round(bullet.damage * 0.8 * (1 - dist / radius));
      applyDamage(p, damage, bullet.ownerId, state);
    }
  }
}

function applyDamage(
  target: PlayerGameState,
  damage: number,
  attackerId: string,
  state: GameState
): void {
  if (target.isDead) return;
  if (hasEffect(target, EFFECT_TYPES.SPAWN_SHIELD)) return;
  if (hasEffect(target, EFFECT_TYPES.CXO_SHIELD)) return;
  if (hasEffect(target, EFFECT_TYPES.WFH_MODE)) return;

  let finalDamage = damage;
  if (hasEffect(target, EFFECT_TYPES.CHAI_SHIELD)) finalDamage = Math.round(damage * 0.5);

  target.health -= finalDamage;
  target.stats.damageDealt = (target.stats.damageDealt ?? 0);

  // Track who attacked
  playerLastHits.set(target.id, { attackerId, timestamp: Date.now() });

  const attacker = state.players[attackerId];
  if (attacker) attacker.stats.damageDealt = (attacker.stats.damageDealt ?? 0) + finalDamage;

  if (target.health <= 0) {
    killPlayer(target, attackerId, state);
  }
}

function killPlayer(victim: PlayerGameState, killerId: string, state: GameState): void {
  victim.health = 0;
  victim.isDead = true;
  victim.respawnAt = Date.now() + GAME_CONSTANTS.RESPAWN_DELAY_MS;
  victim.activeEffects = [];
  victim.stats.deaths++;

  const killer = state.players[killerId];
  if (killer && killer.id !== victim.id) {
    killer.stats.kills++;
    state.teamScores[killer.teamId] = (state.teamScores[killer.teamId] ?? 0) + GAME_CONSTANTS.SCORE_KILL;
  }

  // Check for assist
  const lastHit = playerLastHits.get(victim.id);
  if (lastHit && lastHit.attackerId !== killerId && Date.now() - lastHit.timestamp < 10000) {
    const assister = state.players[lastHit.attackerId];
    if (assister) {
      assister.stats.assists++;
      state.teamScores[assister.teamId] = (state.teamScores[assister.teamId] ?? 0) + GAME_CONSTANTS.SCORE_ASSIST;
    }
  }

  state.events.push({
    id: genId(),
    type: 'player_killed',
    timestamp: Date.now(),
    data: { killerId, victimId: victim.id, killerName: killer?.name ?? '?', victimName: victim.name },
    announcement: `${victim.name} was eliminated!`,
  });
}

function respawnPlayer(player: PlayerGameState): void {
  const spawn = getSpawnPoint(player.teamId, player.id);
  player.x = spawn.x + (Math.random() - 0.5) * 40;
  player.y = spawn.y + (Math.random() - 0.5) * 40;
  player.health = player.maxHealth;
  player.isDead = false;
  player.respawnAt = 0;
  player.isSpawnShielded = true;
  player.spawnShieldUntil = Date.now() + GAME_CONSTANTS.SPAWN_SHIELD_MS;
  player.activeEffects = [
    { type: EFFECT_TYPES.SPAWN_SHIELD, expiresAt: Date.now() + GAME_CONSTANTS.SPAWN_SHIELD_MS },
  ];
}

function useSpecialAbility(player: PlayerGameState, state: GameState): void {
  const char = getCharacter(player.characterId);
  if (!char) return;

  player.stats.specialsUsed++;
  const cooldownMs = char.stats.specialCooldown * 1000;
  player.specialCooldownUntil = Date.now() + cooldownMs;

  const type = char.specialAbilityType;
  const now = Date.now();

  const announcement = char.announcement;
  let eventAnnouncement = `[${player.name}] ${announcement}`;
  let success = true;

  switch (type) {
    case 'requirement_change': {
      // Reverse controls for nearby enemies
      const radius = 200;
      for (const p of Object.values(state.players)) {
        if (p.teamId === player.teamId || p.isDead) continue;
        const dist = Math.hypot(player.x - p.x, player.y - p.y);
        if (dist < radius) {
          addEffect(p, EFFECT_TYPES.CONTROLS_REVERSED, 3000, player.id);
        }
      }
      break;
    }
    case 'wrong_turn_boost': {
      addEffect(player, EFFECT_TYPES.SPEED_BOOST, 2000);
      addEffect(player, EFFECT_TYPES.SPAWN_SHIELD, 2000); // dodge frames via shield
      break;
    }
    case 'wfh_mode': {
      addEffect(player, EFFECT_TYPES.WFH_MODE, 2500);
      break;
    }
    case 'calm_the_chaos': {
      // Remove negative effects from nearby allies
      const radius = 200;
      for (const p of Object.values(state.players)) {
        if (p.teamId !== player.teamId || p.isDead) continue;
        const dist = Math.hypot(player.x - p.x, player.y - p.y);
        if (dist < radius) {
          removeEffect(p, EFFECT_TYPES.CONTROLS_REVERSED);
          removeEffect(p, EFFECT_TYPES.STUNNED);
          removeEffect(p, EFFECT_TYPES.SLOWED);
          p.health = Math.min(p.health + Math.round(p.maxHealth * 0.15), p.maxHealth);
        }
      }
      break;
    }
    case 'smart_bakchodi': {
      // Team speed + damage boost (tracked via effect)
      for (const p of Object.values(state.players)) {
        if (p.teamId !== player.teamId) continue;
        addEffect(p, EFFECT_TYPES.TEAM_BOOST, 5000, player.id);
      }
      break;
    }
    case 'vibe_check': {
      // Mark nearby enemies
      const radius = 300;
      for (const p of Object.values(state.players)) {
        if (p.teamId === player.teamId || p.isDead) continue;
        const dist = Math.hypot(player.x - p.x, player.y - p.y);
        if (dist < radius) {
          addEffect(p, EFFECT_TYPES.MARKED, 5000, player.id);
          removeEffect(p, EFFECT_TYPES.WFH_MODE); // reveals WFH players too
        }
      }
      break;
    }
    case 'late_night_fix': {
      // Heal self and nearby allies
      const radius = 200;
      let healed = 0;
      for (const p of Object.values(state.players)) {
        if (p.teamId !== player.teamId || p.isDead) continue;
        const dist = Math.hypot(player.x - p.x, player.y - p.y);
        if (dist < radius || p.id === player.id) {
          const heal = Math.round(p.maxHealth * 0.3);
          p.health = Math.min(p.health + heal, p.maxHealth);
          healed++;
        }
      }
      eventAnnouncement = `[${player.name}] Adjay has lost patience. ${healed} unit(s) patched.`;
      break;
    }
    case 'cxo_shield': {
      addEffect(player, EFFECT_TYPES.CXO_SHIELD, 3000);
      break;
    }
    case 'silent_observation': {
      addEffect(player, EFFECT_TYPES.WFH_MODE, 4000); // invisible
      // Mark enemies
      for (const p of Object.values(state.players)) {
        if (p.teamId !== player.teamId && !p.isDead) {
          addEffect(p, EFFECT_TYPES.MARKED, 4000, player.id);
        }
      }
      break;
    }
    case 'leave_approved': {
      // Shield nearest ally from next hit
      let nearest: PlayerGameState | null = null;
      let nearDist = Infinity;
      for (const p of Object.values(state.players)) {
        if (p.id === player.id || p.teamId !== player.teamId || p.isDead) continue;
        const dist = Math.hypot(player.x - p.x, player.y - p.y);
        if (dist < nearDist) { nearDist = dist; nearest = p; }
      }
      const target = nearDist < 300 ? nearest : player;
      if (target) addEffect(target, EFFECT_TYPES.CXO_SHIELD, 5000, player.id);
      break;
    }
    case 'codex_prompt_attack': {
      // Fire a wide laser beam (many bullets in a straight line)
      const laserAngle = player.turretAngle;
      for (let i = 0; i < 8; i++) {
        const laserBullet: Bullet = {
          id: genId(),
          ownerId: player.id,
          ownerTeamId: player.teamId,
          x: player.x + Math.cos(laserAngle) * (22 + i * 30),
          y: player.y + Math.sin(laserAngle) * (22 + i * 30),
          angle: laserAngle,
          speed: 700,
          damage: Math.round((getCharacter(player.characterId)?.stats.damage ?? 35) * 1.4),
          type: 'laser',
          expiresAt: Date.now() + 1200,
        };
        state.bullets.push(laserBullet);
      }
      break;
    }
    case 'iit_logic_burst': {
      // Clear bullets in radius + brief stun on nearby enemies
      const radius = 160;
      state.bullets = state.bullets.filter(
        (b) => Math.hypot(player.x - b.x, player.y - b.y) >= radius || b.ownerId === player.id
      );
      for (const p of Object.values(state.players)) {
        if (p.teamId !== player.teamId && !p.isDead) {
          const dist = Math.hypot(player.x - p.x, player.y - p.y);
          if (dist < radius) addEffect(p, EFFECT_TYPES.STUNNED, 1500, player.id);
        }
      }
      // Small thinking pause for self
      addEffect(player, EFFECT_TYPES.STUNNED, 400);
      break;
    }
    case 'hidden_listener': {
      // Mark ALL enemies (can see through walls client-side)
      for (const p of Object.values(state.players)) {
        if (p.teamId !== player.teamId && !p.isDead) {
          addEffect(p, EFFECT_TYPES.MARKED, 5000, player.id);
        }
      }
      break;
    }
    case 'my_rule_my_kingdom': {
      // Slow enemies in radius
      const radius = 250;
      for (const p of Object.values(state.players)) {
        if (p.teamId === player.teamId || p.isDead) continue;
        const dist = Math.hypot(player.x - p.x, player.y - p.y);
        if (dist < radius) addEffect(p, EFFECT_TYPES.SLOWED, 5000, player.id);
      }
      eventAnnouncement = `[${player.name}] New backend rule created. Everyone is annoyed.`;
      break;
    }
    case 'cursed_reel_drop': {
      // 20% CORS Error chance
      const corsError = !hasEffect(player, EFFECT_TYPES.CORS_PATCH) && Math.random() < 0.2;
      removeEffect(player, EFFECT_TYPES.CORS_PATCH);
      if (corsError) {
        success = false;
        addEffect(player, EFFECT_TYPES.STUNNED, 1500);
        eventAnnouncement = char.failAnnouncement ?? "CORS blocked Priyanshu's AI attack.";
        state.events.push({
          id: genId(), type: 'cors_error', timestamp: Date.now(),
          data: { playerId: player.id },
          announcement: eventAnnouncement,
        });
      } else {
        // Stun nearby enemies
        const radius = 200;
        for (const p of Object.values(state.players)) {
          if (p.teamId === player.teamId || p.isDead) continue;
          const dist = Math.hypot(player.x - p.x, player.y - p.y);
          if (dist < radius) addEffect(p, EFFECT_TYPES.STUNNED, 2500, player.id);
        }
      }
      break;
    }
    case 'i_dont_care_mode': {
      addEffect(player, EFFECT_TYPES.IMMUNE, 5000);
      addEffect(player, EFFECT_TYPES.SPEED_BOOST, 5000);
      break;
    }
    default: {
      // Default: AoE damage burst
      const radius = 180;
      for (const p of Object.values(state.players)) {
        if (p.teamId === player.teamId || p.isDead) continue;
        const dist = Math.hypot(player.x - p.x, player.y - p.y);
        if (dist < radius) {
          applyDamage(p, 30, player.id, state);
        }
      }
    }
  }

  state.events.push({
    id: genId(), type: 'special_used', timestamp: Date.now(),
    data: { playerId: player.id, characterId: player.characterId, success },
    announcement: eventAnnouncement,
  });
}

function tickGameState(roomId: string, io: { to: (room: string) => { emit: (event: string, data: unknown) => void } }): void {
  const state = gameStates.get(roomId);
  if (!state) return;

  const now = Date.now();
  const dt = GAME_CONSTANTS.TICK_INTERVAL / 1000;

  // Check game end
  if (now > state.endsAt) {
    endGame(roomId, io);
    return;
  }

  // Process player inputs
  for (const player of Object.values(state.players)) {
    // Handle respawn
    if (player.isDead) {
      if (now >= player.respawnAt) {
        respawnPlayer(player);
        state.events.push({
          id: genId(), type: 'player_respawned', timestamp: now,
          data: { playerId: player.id }, announcement: `${player.name} respawned!`,
        });
      }
      continue;
    }

    // Update spawn shield
    if (player.isSpawnShielded && now > player.spawnShieldUntil) {
      player.isSpawnShielded = false;
      removeEffect(player, EFFECT_TYPES.SPAWN_SHIELD);
    }

    // Expire active effects
    player.activeEffects = player.activeEffects.filter((e) => e.expiresAt > now);

    const input = playerInputs.get(player.id);
    if (!input) continue;

    const isStunned = hasEffect(player, EFFECT_TYPES.STUNNED);
    if (isStunned) continue;

    const isImmune = hasEffect(player, EFFECT_TYPES.IMMUNE);
    const isControlsReversed = !isImmune && hasEffect(player, EFFECT_TYPES.CONTROLS_REVERSED);

    // Movement
    let dx = 0, dy = 0;
    const up = isControlsReversed ? input.down : input.up;
    const down = isControlsReversed ? input.up : input.down;
    const left = isControlsReversed ? input.right : input.left;
    const right = isControlsReversed ? input.left : input.right;

    if (up) dy -= 1;
    if (down) dy += 1;
    if (left) dx -= 1;
    if (right) dx += 1;

    if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }

    const char = getCharacter(player.characterId);
    let speed = char?.stats.speed ?? 180;
    if (hasEffect(player, EFFECT_TYPES.SPEED_BOOST)) speed *= 1.5;
    if (!isImmune && hasEffect(player, EFFECT_TYPES.SLOWED)) speed *= 0.5;
    if (hasEffect(player, EFFECT_TYPES.TEAM_BOOST)) speed *= 1.15;

    const nx = player.x + dx * speed * dt;
    const ny = player.y + dy * speed * dt;

    // Collision check (sliding)
    const jiraHitX = collidesWithJiraBlock(nx, player.y, GAME_CONSTANTS.TANK_HALF_SIZE, state.jiraBlocks);
    const jiraHitY = collidesWithJiraBlock(player.x, ny, GAME_CONSTANTS.TANK_HALF_SIZE, state.jiraBlocks);

    if (!collidesWithStaticWall(nx, player.y) && !jiraHitX) player.x = nx;
    if (!collidesWithStaticWall(player.x, ny) && !jiraHitY) player.y = ny;

    // Clamp to world bounds
    const hs = GAME_CONSTANTS.TANK_HALF_SIZE;
    player.x = Math.max(hs + 20, Math.min(GAME_CONSTANTS.MAP_WIDTH - hs - 20, player.x));
    player.y = Math.max(hs + 20, Math.min(GAME_CONSTANTS.MAP_HEIGHT - hs - 20, player.y));

    // Update aim angle
    player.turretAngle = input.turretAngle;
    if (dx !== 0 || dy !== 0) player.angle = Math.atan2(dy, dx);

    // Shooting
    const fireRate = char?.stats.fireRate ?? 1.0;
    const minShotInterval = 1000 / fireRate;
    if (input.shoot && now - player.lastShotAt > minShotInterval) {
      player.lastShotAt = now;
      if (player.characterId === 'sajal') {
        // Protein grenade (exploding bullet)
        const bullet = spawnBullet(player, 'grenade');
        state.bullets.push(bullet);
      } else {
        state.bullets.push(spawnBullet(player));
      }
    }

    // Special ability
    if (input.special && now > player.specialCooldownUntil) {
      useSpecialAbility(player, state);
    }
  }

  // Update bullets
  const toRemove: string[] = [];
  for (const bullet of state.bullets) {
    if (now > bullet.expiresAt) { toRemove.push(bullet.id); continue; }

    bullet.x += Math.cos(bullet.angle) * bullet.speed * dt;
    bullet.y += Math.sin(bullet.angle) * bullet.speed * dt;

    // Wall collision
    const jiraHit = collidesWithJiraBlock(bullet.x, bullet.y, 5, state.jiraBlocks);
    if (collidesWithStaticWall(bullet.x, bullet.y) || jiraHit) {
      if (jiraHit) {
        const jb = state.jiraBlocks[jiraHit];
        if (jb && !jb.destroyed) {
          jb.hp--;
          if (jb.hp <= 0) jb.destroyed = true;
        }
      }
      if (bullet.type === 'grenade' || bullet.type === 'jira_bomb') {
        doExplosionDamage(bullet, state, 90);
        state.events.push({
          id: genId(), type: 'explosion', timestamp: now,
          data: { x: bullet.x, y: bullet.y }, announcement: 'Jira ticket bomb deployed.',
        });
      }
      toRemove.push(bullet.id);
      continue;
    }

    // Player collision
    let hit = false;
    for (const player of Object.values(state.players)) {
      if (player.id === bullet.ownerId) continue;
      if (player.isDead) continue;
      if (player.teamId === bullet.ownerTeamId) continue;
      if (hasEffect(player, EFFECT_TYPES.SPAWN_SHIELD)) continue;
      if (hasEffect(player, EFFECT_TYPES.WFH_MODE)) continue;
      if (hasEffect(player, EFFECT_TYPES.CXO_SHIELD)) continue;

      const dist = Math.hypot(bullet.x - player.x, bullet.y - player.y);
      const hitRadius = GAME_CONSTANTS.TANK_HALF_SIZE + GAME_CONSTANTS.BULLET_RADIUS;
      if (dist < hitRadius) {
        let dmg = bullet.damage;
        if (hasEffect(player, EFFECT_TYPES.TEAM_BOOST)) dmg = Math.round(dmg * 1.15);
        applyDamage(player, dmg, bullet.ownerId, state);
        if (bullet.type === 'grenade' || bullet.type === 'jira_bomb') {
          doExplosionDamage(bullet, state, 80);
        }
        toRemove.push(bullet.id);
        hit = true;
        state.events.push({
          id: genId(), type: 'bullet_hit', timestamp: now,
          data: { x: bullet.x, y: bullet.y, damage: dmg, victimId: player.id },
        });
        break;
      }
    }
    if (hit) continue;

    // Out of bounds
    if (
      bullet.x < 0 || bullet.x > GAME_CONSTANTS.MAP_WIDTH ||
      bullet.y < 0 || bullet.y > GAME_CONSTANTS.MAP_HEIGHT
    ) {
      toRemove.push(bullet.id);
    }
  }

  state.bullets = state.bullets.filter((b) => !toRemove.includes(b.id));

  // Powerup collection
  for (const powerup of state.powerups) {
    for (const player of Object.values(state.players)) {
      if (player.isDead) continue;
      const dist = Math.hypot(powerup.x - player.x, powerup.y - player.y);
      if (dist < 30) {
        applyPowerup(player, powerup, state);
        state.powerups = state.powerups.filter((p) => p.id !== powerup.id);
        break;
      }
    }
  }

  // Expire powerups
  state.powerups = state.powerups.filter((p) => now < p.expiresAt);

  // Spawn new powerups
  if (
    state.powerups.length < GAME_CONSTANTS.MAX_ACTIVE_POWERUPS &&
    Math.random() < GAME_CONSTANTS.TICK_INTERVAL / GAME_CONSTANTS.POWERUP_SPAWN_INTERVAL_MS
  ) {
    const available = POWERUP_SPAWNS.filter(
      (sp) => !state.powerups.some((pu) => Math.hypot(pu.x - sp.x, pu.y - sp.y) < 60)
    );
    if (available.length > 0) {
      const spawn = available[Math.floor(Math.random() * available.length)];
      const types = Object.values(POWERUP_TYPES);
      const type = types[Math.floor(Math.random() * types.length)];
      state.powerups.push({
        id: genId(),
        type,
        x: spawn.x,
        y: spawn.y,
        spawnedAt: now,
        expiresAt: now + GAME_CONSTANTS.POWERUP_LIFETIME_MS,
      });
    }
  }

  // Emit snapshot
  const snapshot = {
    timestamp: now,
    players: state.players,
    bullets: state.bullets,
    powerups: state.powerups,
    jiraBlocks: state.jiraBlocks,
    teamScores: state.teamScores,
    timeRemainingMs: Math.max(0, state.endsAt - now),
    events: state.events.splice(0), // consume events
  };

  io.to(roomId).emit('game:snapshot', { snapshot });
}

function applyPowerup(player: PlayerGameState, powerup: Powerup, state: GameState): void {
  const type = powerup.type;
  switch (type) {
    case POWERUP_TYPES.COFFEE_BOOST:
      addEffect(player, EFFECT_TYPES.SPEED_BOOST, 5000);
      break;
    case POWERUP_TYPES.CHAI_SHIELD:
      addEffect(player, EFFECT_TYPES.CHAI_SHIELD, 5000);
      break;
    case POWERUP_TYPES.JIRA_BOMB:
      addEffect(player, EFFECT_TYPES.JIRA_BOMB, 30000);
      break;
    case POWERUP_TYPES.AI_SHORTCUT:
      player.specialCooldownUntil = 0;
      break;
    case POWERUP_TYPES.LEAVE_TOKEN:
      player.health = Math.min(player.health + Math.round(player.maxHealth * 0.3), player.maxHealth);
      break;
    case POWERUP_TYPES.CORS_PATCH:
      addEffect(player, EFFECT_TYPES.CORS_PATCH, 60000);
      break;
  }

  state.events.push({
    id: genId(), type: 'powerup_collected', timestamp: Date.now(),
    data: { playerId: player.id, powerupType: type },
    announcement: getPowerupAnnouncement(type),
  });
}

function getPowerupAnnouncement(type: string): string {
  const map: Record<string, string> = {
    coffee_boost: 'Coffee boost collected!',
    chai_shield: 'Chai shield activated!',
    jira_bomb: 'Jira ticket bomb armed!',
    ai_shortcut: 'AI shortcut: cooldown cleared!',
    leave_token: 'Leave approved — health restored!',
    cors_patch: "CORS patch applied — Priyanshu's curse lifted!",
  };
  return map[type] ?? 'Power-up collected!';
}

export function startGameLoop(
  roomId: string,
  io: { to: (room: string) => { emit: (event: string, data: unknown) => void } }
): void {
  stopGameLoop(roomId);
  const interval = setInterval(() => {
    tickGameState(roomId, io);
  }, GAME_CONSTANTS.TICK_INTERVAL);
  gameLoops.set(roomId, interval);
}

export function stopGameLoop(roomId: string): void {
  const interval = gameLoops.get(roomId);
  if (interval) { clearInterval(interval); gameLoops.delete(roomId); }
}

function endGame(
  roomId: string,
  io: { to: (room: string) => { emit: (event: string, data: unknown) => void } }
): void {
  stopGameLoop(roomId);
  const state = gameStates.get(roomId);
  if (!state) return;

  const scoreboard = buildScoreboard(state);
  io.to(roomId).emit('game:ended', { scoreboard });
  gameStates.delete(roomId);
}

function buildScoreboard(state: GameState): FinalScoreboard {
  const players = Object.values(state.players).map((p) => ({
    playerId: p.id,
    playerName: p.name,
    teamId: p.teamId,
    characterId: p.characterId,
    kills: p.stats.kills,
    deaths: p.stats.deaths,
    assists: p.stats.assists,
    damageDealt: p.stats.damageDealt,
    specialsUsed: p.stats.specialsUsed,
    baseDamage: p.stats.baseDamage,
  }));

  const teamScores = state.teamScores;
  let winningTeamId: string | null = null;
  let maxScore = -1;
  for (const [team, score] of Object.entries(teamScores)) {
    if (score > maxScore) { maxScore = score; winningTeamId = team; }
  }

  const awards = computeAwards(players);

  return {
    winningTeamId,
    teamScores,
    players,
    awards,
    duration: Math.round((Date.now() - state.startedAt) / 1000),
  };
}

function computeAwards(players: FinalScoreboard['players']): GameAward[] {
  const awards: GameAward[] = [];
  if (players.length === 0) return awards;

  const byKills = [...players].sort((a, b) => b.kills - a.kills)[0];
  const byDeaths = [...players].sort((a, b) => b.deaths - a.deaths)[0];
  const byDamage = [...players].sort((a, b) => b.damageDealt - a.damageDealt)[0];
  const bySpecials = [...players].sort((a, b) => b.specialsUsed - a.specialsUsed)[0];

  awards.push({ title: 'MVP', emoji: '🏆', playerId: byKills.playerId, playerName: byKills.playerName, description: `${byKills.kills} kills. Unmatched.` });
  awards.push({ title: 'Most Chaos Created', emoji: '💥', playerId: byDamage.playerId, playerName: byDamage.playerName, description: `${byDamage.damageDealt} total damage dealt.` });
  awards.push({ title: 'Most Cursed Reels Sent', emoji: '📱', playerId: bySpecials.playerId, playerName: bySpecials.playerName, description: `${bySpecials.specialsUsed} specials deployed.` });
  awards.push({ title: 'Most Late Night Fixes', emoji: '🌙', playerId: byDeaths.playerId, playerName: byDeaths.playerName, description: `Respawned ${byDeaths.deaths} times. Dedication.` });

  return awards;
}

export function getGameState(roomId: string): GameState | undefined {
  return gameStates.get(roomId);
}
