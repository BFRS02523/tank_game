import { CHARACTERS, CharacterDefinition, getTeam } from 'sprint-tanks-shared';
import { socket } from '../socket';
import { SOCKET_EVENTS } from 'sprint-tanks-shared';

interface Props {
  selectedCharacterId?: string;
  selectedTeamId?: string;
  onClose: () => void;
}

const STAT_BARS = [
  { key: 'health' as const, label: 'HP', max: 130, color: 'bg-emerald-500' },
  { key: 'speed' as const, label: 'SPD', max: 260, color: 'bg-cyan-500' },
  { key: 'damage' as const, label: 'DMG', max: 38, color: 'bg-red-500' },
  { key: 'fireRate' as const, label: 'RATE', max: 1.5, color: 'bg-yellow-500' },
];

function StatBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
      <div className={`h-full ${color} rounded-full transition-all duration-300`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function CharacterCard({ char, selected, onSelect }: { char: CharacterDefinition; selected: boolean; onSelect: () => void }) {
  const team = getTeam(char.teamId);
  const teamColorClass = char.teamId === 'product' ? 'border-orange-500 bg-orange-900/20' :
    char.teamId === 'data_science' ? 'border-purple-500 bg-purple-900/20' :
      'border-emerald-500 bg-emerald-900/20';
  const selectedClass = selected ? teamColorClass : 'border-game-border bg-game-surface hover:border-slate-500';

  return (
    <button
      onClick={onSelect}
      className={`text-left p-3 rounded-xl border-2 transition-all duration-150 active:scale-95 ${selectedClass}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <div className="font-bold text-sm text-white">{char.name}</div>
          <div className="text-xs text-slate-400">{char.roleTitle}</div>
        </div>
        <div
          className="w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-bold"
          style={{ backgroundColor: char.colorAccent + '30', color: char.colorAccent, border: `1px solid ${char.colorAccent}60` }}
        >
          {char.name.slice(0, 2).toUpperCase()}
        </div>
      </div>

      <div className="space-y-1.5">
        {STAT_BARS.map(({ key, label, max, color }) => (
          <div key={key} className="flex items-center gap-2">
            <span className="text-slate-500 text-xs w-8 flex-shrink-0">{label}</span>
            <div className="flex-1">
              <StatBar value={char.stats[key]} max={max} color={color} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 text-xs text-slate-500 italic truncate">{char.specialAbility}</div>

      {selected && (
        <div className="mt-2 text-xs font-bold" style={{ color: char.colorAccent }}>✓ Selected</div>
      )}
    </button>
  );
}

export default function CharacterSelect({ selectedCharacterId, selectedTeamId, onClose }: Props) {
  const filtered = selectedTeamId ? CHARACTERS.filter((c) => c.teamId === selectedTeamId) : CHARACTERS;

  const byTeam = {
    product: CHARACTERS.filter((c) => c.teamId === 'product'),
    data_science: CHARACTERS.filter((c) => c.teamId === 'data_science'),
    engineering: CHARACTERS.filter((c) => c.teamId === 'engineering'),
  };

  function select(charId: string) {
    socket.emit(SOCKET_EVENTS.PLAYER_SELECT_CHARACTER, { characterId: charId });
  }

  const teamsToShow = selectedTeamId ? [selectedTeamId] : ['product', 'data_science', 'engineering'];

  return (
    <div className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-game-surface border border-game-border rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-game-border">
          <div>
            <h2 className="font-bold text-lg text-white">Select Character</h2>
            {!selectedTeamId && <p className="text-slate-500 text-xs mt-0.5">Pick a team first to filter characters</p>}
          </div>
          <button className="btn-secondary py-1.5 px-3 text-sm" onClick={onClose}>Close</button>
        </div>

        <div className="overflow-y-auto p-4 space-y-6">
          {teamsToShow.map((teamId) => {
            const team = getTeam(teamId);
            const chars = byTeam[teamId as keyof typeof byTeam] ?? [];
            return (
              <div key={teamId}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg">{team?.emoji}</span>
                  <span className="font-bold text-sm" style={{ color: team?.color }}>{team?.name}</span>
                  <div className="flex-1 h-px bg-game-border" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {chars.map((c) => (
                    <CharacterCard
                      key={c.id}
                      char={c}
                      selected={c.id === selectedCharacterId}
                      onSelect={() => { select(c.id); onClose(); }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected preview */}
        {selectedCharacterId && (() => {
          const char = CHARACTERS.find((c) => c.id === selectedCharacterId);
          if (!char) return null;
          return (
            <div className="border-t border-game-border p-4 bg-game-bg/50">
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Special Ability</div>
                  <div className="text-sm font-bold text-white">{char.specialAbility}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{char.specialEffect}</div>
                </div>
                <div className="flex-1">
                  <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Weakness</div>
                  <div className="text-xs text-slate-400">{char.weakness}</div>
                </div>
                <div className="flex-1">
                  <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Battle Cry</div>
                  <div className="text-xs text-indigo-400 italic">"{char.announcement}"</div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
