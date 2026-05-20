import { socket } from '../socket';
import { SOCKET_EVENTS, getCharacter, getTeam, TEAMS } from 'sprint-tanks-shared';
import { useGameStore } from '../store/gameStore';

function TeamScoreCard({ teamId, score, isWinner }: { teamId: string; score: number; isWinner: boolean }) {
  const team = getTeam(teamId);
  if (!team) return null;
  return (
    <div
      className={`card text-center py-4 border-2 transition-all ${isWinner ? 'scale-105' : 'opacity-70'}`}
      style={isWinner ? { borderColor: team.color, backgroundColor: team.color + '10' } : {}}
    >
      {isWinner && <div className="text-2xl mb-1">🏆</div>}
      <div className="text-3xl mb-1">{team.emoji}</div>
      <div className="font-bold text-sm" style={{ color: isWinner ? team.color : '#e2e8f0' }}>
        {team.name}
      </div>
      <div className="text-3xl font-bold mt-2" style={{ color: isWinner ? team.color : '#94a3b8' }}>
        {score}
      </div>
      <div className="text-xs text-slate-500 mt-0.5">points</div>
      {isWinner && <div className="text-xs font-bold mt-2" style={{ color: team.color }}>WINNER!</div>}
    </div>
  );
}

export default function ScoreboardPage() {
  const { scoreboard, myPlayerId, room, setScreen } = useGameStore();

  if (!scoreboard) return null;

  const isAdmin = room?.players.find((p) => p.id === myPlayerId)?.isAdmin ?? false;
  const maxScore = Math.max(...Object.values(scoreboard.teamScores), 0);

  function handleRematch() {
    socket.emit(SOCKET_EVENTS.ROOM_REQUEST_REMATCH);
  }

  function handleBackToLobby() {
    socket.emit(SOCKET_EVENTS.ROOM_REQUEST_REMATCH);
  }

  function handleLeave() {
    socket.emit(SOCKET_EVENTS.ROOM_LEAVE);
    useGameStore.getState().reset();
    setScreen('home');
  }

  const sortedPlayers = [...scoreboard.players].sort((a, b) => b.kills - a.kills);

  const formatMin = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}m ${sec}s`;
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b border-game-border bg-game-surface/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Match Over</h1>
            <p className="text-slate-500 text-sm">
              Duration: {formatMin(scoreboard.duration)}
            </p>
          </div>
          <div className="flex gap-2">
            {isAdmin ? (
              <button className="btn-primary" onClick={handleRematch}>⚡ Rematch</button>
            ) : (
              <button className="btn-secondary" onClick={handleBackToLobby}>↩ Back to Lobby</button>
            )}
            <button className="btn-danger" onClick={handleLeave}>Leave Room</button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Team scores */}
        <div>
          <h2 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-3">Final Scores</h2>
          <div className="grid grid-cols-3 gap-4">
            {TEAMS.map((t) => (
              <TeamScoreCard
                key={t.id}
                teamId={t.id}
                score={scoreboard.teamScores[t.id] ?? 0}
                isWinner={
                  scoreboard.winningTeamId === t.id ||
                  ((scoreboard.teamScores[t.id] ?? 0) === maxScore && maxScore > 0)
                }
              />
            ))}
          </div>

          {scoreboard.winningTeamId && (() => {
            const team = getTeam(scoreboard.winningTeamId);
            return team ? (
              <div
                className="mt-4 p-4 rounded-xl text-center border-2 animate-fade-in"
                style={{ borderColor: team.color + '60', backgroundColor: team.color + '08' }}
              >
                <div className="text-3xl mb-1">🎉</div>
                <div className="text-xl font-bold" style={{ color: team.color }}>
                  {team.name} wins!
                </div>
                <div className="text-slate-400 text-sm mt-1">
                  Production successfully destroyed. Sprint cancelled.
                </div>
              </div>
            ) : null;
          })()}
        </div>

        {/* Awards */}
        {scoreboard.awards.length > 0 && (
          <div>
            <h2 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-3">Awards</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {scoreboard.awards.map((award, i) => {
                const team = sortedPlayers.find((p) => p.playerId === award.playerId);
                const teamData = team ? getTeam(team.teamId) : null;
                return (
                  <div key={i} className="card text-center py-4">
                    <div className="text-3xl mb-1">{award.emoji}</div>
                    <div className="text-xs font-bold text-white mb-1">{award.title}</div>
                    <div className="font-bold text-sm" style={{ color: teamData?.color ?? '#e2e8f0' }}>
                      {award.playerName}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">{award.description}</div>
                  </div>
                );
              })}
              {/* Extra fun awards */}
              <div className="card text-center py-4">
                <div className="text-3xl mb-1">😈</div>
                <div className="text-xs font-bold text-white mb-1">Biggest PRD Menace</div>
                <div className="text-xs text-slate-500 mt-1">Somehow everything was their fault</div>
              </div>
            </div>
          </div>
        )}

        {/* Player stats table */}
        <div>
          <h2 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-3">Player Stats</h2>
          <div className="card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-game-border text-left">
                    {['Player', 'Team', 'Character', 'K', 'D', 'A', 'Damage', 'Specials'].map((h) => (
                      <th key={h} className="px-4 py-3 text-xs text-slate-500 uppercase tracking-wider font-bold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-game-border">
                  {sortedPlayers.map((p) => {
                    const char = getCharacter(p.characterId);
                    const team = getTeam(p.teamId);
                    const isMe = p.playerId === myPlayerId;
                    return (
                      <tr key={p.playerId} className={`hover:bg-game-border/30 transition-colors ${isMe ? 'bg-indigo-900/10' : ''}`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white">{p.playerName}</span>
                            {isMe && <span className="text-xs text-indigo-400">(you)</span>}
                            {p.kills === Math.max(...sortedPlayers.map((x) => x.kills)) && p.kills > 0 && (
                              <span className="text-xs">🏆</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span style={{ color: team?.color ?? '#94a3b8' }} className="text-xs font-bold">
                            {team?.emoji} {team?.name}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-slate-300 text-xs">{char?.name ?? p.characterId}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-bold text-emerald-400">{p.kills}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-red-400">{p.deaths}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-yellow-400">{p.assists}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-orange-400">{p.damageDealt}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-purple-400">{p.specialsUsed}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Admin rematch note */}
        {!isAdmin && (
          <p className="text-slate-600 text-center text-sm">Waiting for room admin to start rematch...</p>
        )}
      </div>
    </div>
  );
}
