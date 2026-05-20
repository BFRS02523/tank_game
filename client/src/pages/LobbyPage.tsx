import { useState } from 'react';
import { socket } from '../socket';
import { SOCKET_EVENTS, TEAMS, getCharacter, getTeam, Player } from 'sprint-tanks-shared';
import { useGameStore, getMyPlayer } from '../store/gameStore';
import CharacterSelect from '../components/CharacterSelect';
import Countdown from '../components/Countdown';

function TeamBadge({ teamId }: { teamId?: string }) {
  if (!teamId) return <span className="text-slate-600 text-xs">No team</span>;
  const t = getTeam(teamId);
  if (!t) return null;
  const colorClass = teamId === 'product' ? 'team-badge-product' : teamId === 'data_science' ? 'team-badge-data_science' : 'team-badge-engineering';
  return <span className={colorClass}>{t.emoji} {t.name}</span>;
}

function PlayerCard({ player, isMe }: { player: Player; isMe: boolean }) {
  const char = player.characterId ? getCharacter(player.characterId) : null;
  const team = player.teamId ? getTeam(player.teamId) : null;

  return (
    <div className={`card relative ${isMe ? 'ring-2 ring-indigo-500/50' : ''} ${!player.connected ? 'opacity-50' : ''}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center text-sm font-bold"
            style={{
              backgroundColor: (team?.color ?? '#6b7280') + '25',
              color: team?.color ?? '#6b7280',
              border: `1px solid ${(team?.color ?? '#6b7280')}40`,
            }}
          >
            {player.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-sm text-white truncate max-w-[120px]">{player.name}</span>
              {player.isAdmin && (
                <span className="text-xs bg-indigo-900/60 border border-indigo-500/40 text-indigo-300 px-1.5 py-0.5 rounded font-bold">
                  👑 Admin
                </span>
              )}
              {isMe && <span className="text-xs text-slate-500">(you)</span>}
              {!player.connected && <span className="text-xs text-red-400">Offline</span>}
            </div>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <TeamBadge teamId={player.teamId} />
              {char && <span className="text-xs text-slate-400">{char.name}</span>}
            </div>
          </div>
        </div>
        <div className="flex-shrink-0">
          {player.isReady ? (
            <span className="text-xs bg-emerald-900/60 border border-emerald-500/40 text-emerald-300 px-2 py-0.5 rounded font-bold">✓ Ready</span>
          ) : (
            <span className="text-xs text-slate-500">Not ready</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LobbyPage() {
  const { room, myPlayerId, countdown, setScreen } = useGameStore();
  const myPlayer = useGameStore(getMyPlayer);
  const [showCharSelect, setShowCharSelect] = useState(false);
  const [confirmStart, setConfirmStart] = useState(false);

  if (!room || !myPlayerId) return null;

  const isAdmin = myPlayer?.isAdmin ?? false;
  const connectedPlayers = room.players.filter((p) => p.connected);
  const notReadyCount = connectedPlayers.filter((p) => !p.isReady && p.id !== myPlayerId).length;

  function handleTeamSelect(teamId: string) {
    socket.emit(SOCKET_EVENTS.PLAYER_SELECT_TEAM, { teamId });
  }

  function handleReadyToggle() {
    if (!myPlayer?.teamId) { useGameStore.getState().addToast('Pick a team first.', 'error'); return; }
    if (!myPlayer?.characterId) { useGameStore.getState().addToast('Pick a character first.', 'error'); return; }
    socket.emit(SOCKET_EVENTS.PLAYER_SET_READY, { ready: !myPlayer.isReady });
  }

  function handleStartGame() {
    if (connectedPlayers.length < 2) { useGameStore.getState().addToast('Need at least 2 players to start.', 'error'); return; }
    if (notReadyCount > 0 && !confirmStart) { setConfirmStart(true); return; }
    setConfirmStart(false);
    socket.emit(SOCKET_EVENTS.ROOM_START_GAME);
  }

  function handleLeave() {
    socket.emit(SOCKET_EVENTS.ROOM_LEAVE);
    useGameStore.getState().reset();
    setScreen('home');
  }

  function handleKick(playerId: string) {
    socket.emit(SOCKET_EVENTS.ROOM_KICK_PLAYER, { targetPlayerId: playerId });
  }

  function copyCode() {
    navigator.clipboard.writeText(room?.code ?? '').catch(() => {});
    useGameStore.getState().addToast('Room code copied!', 'success');
  }

  const durationMin = Math.floor((room?.settings.durationSeconds ?? 300) / 60);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="border-b border-game-border bg-game-surface/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-lg">🎮</span>
            <div>
              <div className="text-sm font-bold text-white">Sprint Tanks</div>
              <div className="text-xs text-slate-500">Lobby</div>
            </div>
          </div>

          {/* Room code */}
          <button
            onClick={copyCode}
            className="flex items-center gap-2 bg-game-bg border border-game-border hover:border-indigo-500/50 rounded-xl px-4 py-2 transition-colors group"
          >
            <span className="text-slate-500 text-xs">CODE</span>
            <span className="font-bold text-xl text-white tracking-widest">{room.code}</span>
            <span className="text-indigo-400 text-xs group-hover:text-indigo-300 transition-colors">Copy 📋</span>
          </button>

          <button className="btn-secondary py-1.5 px-3 text-sm" onClick={handleLeave}>
            Leave Room
          </button>
        </div>
      </div>

      <div className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Players */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-300 text-sm uppercase tracking-wider">
              Players ({connectedPlayers.length}/{room.settings.maxPlayers})
            </h2>
          </div>

          <div className="space-y-2">
            {room.players.map((p) => (
              <div key={p.id} className="relative">
                <PlayerCard player={p} isMe={p.id === myPlayerId} />
                {isAdmin && p.id !== myPlayerId && (
                  <button
                    className="absolute top-2 right-2 text-xs text-red-500 hover:text-red-400 opacity-0 hover:opacity-100 transition-opacity"
                    onClick={() => handleKick(p.id)}
                  >
                    Kick
                  </button>
                )}
              </div>
            ))}
            {connectedPlayers.length < 2 && (
              <div className="card text-center py-4 text-slate-600 text-sm border-dashed">
                Waiting for more players...<br/>
                <span className="text-xs">Share code: <span className="text-indigo-400 font-bold">{room.code}</span></span>
              </div>
            )}
          </div>

          {/* Room settings */}
          <div className="card space-y-2">
            <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Room Settings</div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Mode</span>
              <span className="text-white font-bold">Team Deathmatch</span>
            </div>
            <div className="flex justify-between text-sm items-center">
              <span className="text-slate-500">Duration</span>
              {isAdmin ? (
                <div className="flex gap-1">
                  {[3, 5, 10].map((min) => (
                    <button
                      key={min}
                      onClick={() => socket.emit(SOCKET_EVENTS.ROOM_UPDATE_SETTINGS, { settings: { durationSeconds: min * 60 } })}
                      className={`px-2 py-0.5 rounded text-xs font-bold transition-colors ${durationMin === min ? 'bg-indigo-600 text-white' : 'bg-game-bg text-slate-400 hover:text-white'}`}
                    >
                      {min}m
                    </button>
                  ))}
                </div>
              ) : (
                <span className="text-white font-bold">{durationMin}m</span>
              )}
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Map</span>
              <span className="text-white font-bold">Office Arena</span>
            </div>
          </div>
        </div>

        {/* Center: Team & Character selection */}
        <div className="lg:col-span-2 space-y-4">
          {/* Team selection */}
          <div>
            <h2 className="font-bold text-slate-300 text-sm uppercase tracking-wider mb-3">Pick Your Team</h2>
            <div className="grid grid-cols-3 gap-3">
              {TEAMS.map((team) => {
                const isSelected = myPlayer?.teamId === team.id;
                const memberCount = connectedPlayers.filter((p) => p.teamId === team.id).length;
                return (
                  <button
                    key={team.id}
                    onClick={() => handleTeamSelect(team.id)}
                    className={`card text-left transition-all duration-150 active:scale-95 border-2 ${
                      isSelected ? '' : 'hover:border-slate-500'
                    }`}
                    style={isSelected ? { borderColor: team.color, backgroundColor: team.color + '15' } : {}}
                  >
                    <div className="text-2xl mb-1">{team.emoji}</div>
                    <div className="font-bold text-sm" style={{ color: isSelected ? team.color : '#e2e8f0' }}>
                      {team.name}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{team.theme}</div>
                    <div className="text-xs text-slate-600 mt-1">{memberCount} player{memberCount !== 1 ? 's' : ''}</div>
                    {isSelected && <div className="text-xs font-bold mt-1" style={{ color: team.color }}>✓ Selected</div>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Character selection */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-slate-300 text-sm uppercase tracking-wider">Character</h2>
              <button className="btn-secondary py-1.5 px-3 text-xs" onClick={() => setShowCharSelect(true)}>
                {myPlayer?.characterId ? 'Change' : 'Pick Character'} →
              </button>
            </div>

            {myPlayer?.characterId ? (
              (() => {
                const char = getCharacter(myPlayer.characterId);
                const team = getTeam(char?.teamId ?? '');
                if (!char) return null;
                return (
                  <div className="card border-2" style={{ borderColor: char.colorAccent + '60', backgroundColor: char.colorAccent + '08' }}>
                    <div className="flex items-start gap-4">
                      <div
                        className="w-14 h-14 rounded-xl flex-shrink-0 flex items-center justify-center text-xl font-bold"
                        style={{ backgroundColor: char.colorAccent + '30', color: char.colorAccent }}
                      >
                        {char.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white text-lg">{char.name}</span>
                          <span className="text-xs text-slate-400">{char.roleTitle}</span>
                        </div>
                        <p className="text-sm text-slate-400 mt-1">{char.description}</p>
                        <div className="mt-2 flex flex-wrap gap-3 text-xs">
                          <div>
                            <span className="text-slate-500">Special: </span>
                            <span className="text-indigo-400 font-bold">{char.specialAbility}</span>
                          </div>
                          <div>
                            <span className="text-slate-500">Cooldown: </span>
                            <span className="text-slate-300">{char.stats.specialCooldown}s</span>
                          </div>
                        </div>
                        <div className="mt-1.5 text-xs text-amber-500 italic">"{char.announcement}"</div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <button
                onClick={() => setShowCharSelect(true)}
                className="card border-dashed w-full text-center py-8 hover:border-indigo-500/50 transition-colors"
              >
                <div className="text-3xl mb-2">🎭</div>
                <div className="text-slate-400 text-sm">Click to pick your character</div>
                <div className="text-slate-600 text-xs mt-1">16 characters across 3 teams</div>
              </button>
            )}
          </div>

          {/* Ready & Start buttons */}
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={handleReadyToggle}
              className={`flex-1 py-3 font-bold rounded-lg transition-all duration-150 active:scale-95 ${
                myPlayer?.isReady
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-300 border border-slate-600'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {myPlayer?.isReady ? '↩ Not Ready' : '✓ Ready Up'}
            </button>

            {isAdmin && (
              <button
                onClick={handleStartGame}
                className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-all duration-150 active:scale-95"
              >
                {confirmStart ? `⚠ Start anyway? (${notReadyCount} not ready)` : '⚡ Start Game'}
              </button>
            )}
          </div>

          {confirmStart && (
            <div className="flex gap-2">
              <button className="btn-primary flex-1 py-2" onClick={() => { socket.emit(SOCKET_EVENTS.ROOM_START_GAME); setConfirmStart(false); }}>
                Yes, Start!
              </button>
              <button className="btn-secondary flex-1 py-2" onClick={() => setConfirmStart(false)}>
                Wait for them
              </button>
            </div>
          )}

          {!isAdmin && (
            <p className="text-slate-600 text-xs text-center">Waiting for room admin to start the game...</p>
          )}
        </div>
      </div>

      {showCharSelect && (
        <CharacterSelect
          selectedCharacterId={myPlayer?.characterId}
          selectedTeamId={myPlayer?.teamId}
          onClose={() => setShowCharSelect(false)}
        />
      )}

      {countdown !== null && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center">
          <Countdown count={countdown} />
        </div>
      )}
    </div>
  );
}
