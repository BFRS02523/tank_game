import { useMemo } from 'react';
import PhaserGame from '../game/PhaserGame';
import { useGameStore, getMyPlayer } from '../store/gameStore';
import { getCharacter, getTeam, TEAMS } from 'sprint-tanks-shared';

function formatTime(ms: number): string {
  const s = Math.ceil(ms / 1000);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

function TeamScore({ teamId, score, isWinning }: { teamId: string; score: number; isWinning: boolean }) {
  const team = getTeam(teamId);
  if (!team) return null;
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${isWinning ? 'ring-1' : ''}`}
      style={isWinning ? { outline: `1px solid ${team.color}`, backgroundColor: team.color + '15' } : {}}>
      <span style={{ color: team.color }}>{team.emoji}</span>
      <span className="text-xs font-bold text-white">{score}</span>
    </div>
  );
}

function HUD() {
  const { latestSnapshot, myPlayerId, room } = useGameStore();
  const myPlayer = useGameStore(getMyPlayer);

  if (!latestSnapshot || !myPlayerId) return null;

  const myState = latestSnapshot.players[myPlayerId];
  const char = myState ? getCharacter(myState.characterId) : null;
  const timeMs = latestSnapshot.timeRemainingMs;
  const isUrgent = timeMs < 60000;

  const scores = latestSnapshot.teamScores;
  const maxScore = Math.max(...Object.values(scores));

  const specialCooldownPct = myState
    ? Math.max(0, Math.min(1, (myState.specialCooldownUntil - Date.now()) / ((char?.stats.specialCooldown ?? 20) * 1000)))
    : 0;

  const hpPct = myState ? myState.health / myState.maxHealth : 0;

  return (
    <>
      {/* Top HUD */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-start justify-between p-3 pointer-events-none">
        {/* Left: scores */}
        <div className="bg-black/60 backdrop-blur rounded-xl p-2 flex gap-1">
          {TEAMS.map((t) => (
            <TeamScore
              key={t.id}
              teamId={t.id}
              score={scores[t.id] ?? 0}
              isWinning={(scores[t.id] ?? 0) === maxScore && maxScore > 0}
            />
          ))}
        </div>

        {/* Center: timer */}
        <div className={`bg-black/70 backdrop-blur rounded-xl px-5 py-2 text-center ${isUrgent ? 'animate-pulse-fast' : ''}`}>
          <div className={`text-2xl font-bold tabular-nums ${isUrgent ? 'text-red-400' : 'text-white'}`}>
            {formatTime(timeMs)}
          </div>
          <div className="text-xs text-slate-500">TIME LEFT</div>
        </div>

        {/* Right: room code + controls */}
        <div className="bg-black/60 backdrop-blur rounded-xl p-2 text-right">
          <div className="text-xs text-slate-500">ROOM</div>
          <div className="text-sm font-bold text-slate-300">{room?.code}</div>
        </div>
      </div>

      {/* Bottom HUD */}
      {myState && (
        <div className="absolute bottom-0 left-0 z-10 p-3 pointer-events-none">
          <div className="bg-black/70 backdrop-blur rounded-xl p-3 min-w-[200px]">
            {/* Character info */}
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                style={{ backgroundColor: (char?.colorAccent ?? '#6b7280') + '30', color: char?.colorAccent ?? '#6b7280' }}
              >
                {myState.characterId.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="text-xs font-bold text-white">{char?.name}</div>
                <div className="text-xs text-slate-500">{char?.roleTitle}</div>
              </div>
            </div>

            {/* Health bar */}
            <div className="mb-2">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-500">HP</span>
                <span className={hpPct < 0.3 ? 'text-red-400 font-bold' : 'text-white'}>
                  {Math.max(0, myState.health)}/{myState.maxHealth}
                </span>
              </div>
              <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${hpPct * 100}%`,
                    backgroundColor: hpPct > 0.6 ? '#22c55e' : hpPct > 0.3 ? '#f59e0b' : '#ef4444',
                  }}
                />
              </div>
            </div>

            {/* Special cooldown */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-500">[E] {char?.specialAbility}</span>
                {specialCooldownPct > 0 ? (
                  <span className="text-yellow-400">{Math.ceil(((char?.stats.specialCooldown ?? 20) * specialCooldownPct))}s</span>
                ) : (
                  <span className="text-green-400 font-bold">READY</span>
                )}
              </div>
              <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${(1 - specialCooldownPct) * 100}%`,
                    backgroundColor: specialCooldownPct === 0 ? '#8b5cf6' : '#475569',
                  }}
                />
              </div>
            </div>

            {/* Dead indicator */}
            {myState.isDead && (
              <div className="mt-2 text-center text-sm font-bold text-red-400 animate-pulse-fast">
                💀 Respawning...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Controls hint */}
      <div className="absolute bottom-3 right-3 z-10 pointer-events-none">
        <div className="bg-black/50 rounded-lg p-2 text-xs text-slate-600 space-y-0.5">
          <div>WASD / ↑↓←→ Move</div>
          <div>Mouse Aim</div>
          <div>LMB / Space Shoot</div>
          <div>E Special</div>
        </div>
      </div>
    </>
  );
}

export default function GamePage() {
  const { myPlayerId } = useGameStore();

  if (!myPlayerId) return null;

  return (
    <div className="fixed inset-0 bg-black overflow-hidden">
      <PhaserGame myPlayerId={myPlayerId} />
      <HUD />
    </div>
  );
}
