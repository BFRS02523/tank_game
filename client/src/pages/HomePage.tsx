import { useState } from 'react';
import { socket } from '../socket';
import { SOCKET_EVENTS } from 'sprint-tanks-shared';
import { useGameStore } from '../store/gameStore';

type Mode = 'idle' | 'create' | 'join';

export default function HomePage() {
  const [mode, setMode] = useState<Mode>('idle');
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useGameStore();

  function handleCreate() {
    const name = playerName.trim();
    if (!name) { setError('Enter your name first.'); return; }
    setLoading(true);
    setError('');
    socket.emit(SOCKET_EVENTS.ROOM_CREATE, { playerName: name });
    setTimeout(() => setLoading(false), 3000);
  }

  function handleJoin() {
    const name = playerName.trim();
    const code = roomCode.trim().toUpperCase();
    if (!name) { setError('Enter your name first.'); return; }
    if (!code) { setError('Enter a room code.'); return; }
    setLoading(true);
    setError('');
    socket.emit(SOCKET_EVENTS.ROOM_JOIN, { playerName: name, roomCode: code });
    setTimeout(() => setLoading(false), 3000);
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden opacity-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="absolute text-6xl" style={{ left: `${(i * 13) % 100}%`, top: `${(i * 17 + 10) % 90}%`, transform: 'rotate(-15deg)' }}>🎮</div>
        ))}
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Title */}
        <div className="text-center mb-10">
          <div className="text-5xl mb-3">🎮</div>
          <h1 className="text-4xl font-bold text-white mb-1">Sprint Tanks</h1>
          <p className="text-indigo-400 font-bold text-lg">Production War</p>
          <p className="text-slate-500 text-sm mt-2">Office multiplayer tank battle. Pick a side. Destroy production.</p>
        </div>

        {/* Name input always visible */}
        <div className="card mb-4">
          <label className="block text-slate-400 text-xs mb-1.5 uppercase tracking-wider">Your Name</label>
          <input
            className="input-field"
            placeholder="e.g. Rohit, Ashish, Priyanshu..."
            value={playerName}
            onChange={(e) => { setPlayerName(e.target.value); setError(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') mode === 'join' ? handleJoin() : mode === 'create' ? handleCreate() : setMode('create'); }}
            maxLength={20}
            autoFocus
          />
        </div>

        {/* Action area */}
        {mode === 'idle' && (
          <div className="flex gap-3">
            <button className="btn-primary flex-1 py-3 text-base" onClick={() => setMode('create')}>
              ⚡ Create Room
            </button>
            <button className="btn-secondary flex-1 py-3 text-base" onClick={() => setMode('join')}>
              🔗 Join Room
            </button>
          </div>
        )}

        {mode === 'create' && (
          <div className="card space-y-3">
            <p className="text-slate-400 text-sm">You'll become the Room Admin. Share the code with your team.</p>
            <div className="flex gap-2">
              <button className="btn-primary flex-1 py-3" onClick={handleCreate} disabled={loading}>
                {loading ? 'Creating...' : '⚡ Create Room'}
              </button>
              <button className="btn-secondary px-4" onClick={() => { setMode('idle'); setError(''); }}>✕</button>
            </div>
          </div>
        )}

        {mode === 'join' && (
          <div className="card space-y-3">
            <label className="block text-slate-400 text-xs mb-1 uppercase tracking-wider">Room Code</label>
            <input
              className="input-field uppercase tracking-widest text-lg text-center"
              placeholder="BUG404"
              value={roomCode}
              onChange={(e) => { setRoomCode(e.target.value.toUpperCase()); setError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
              maxLength={10}
            />
            <div className="flex gap-2">
              <button className="btn-success flex-1 py-3" onClick={handleJoin} disabled={loading}>
                {loading ? 'Joining...' : '🔗 Join Room'}
              </button>
              <button className="btn-secondary px-4" onClick={() => { setMode('idle'); setError(''); }}>✕</button>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-3 p-3 bg-red-900/40 border border-red-700/50 rounded-lg text-red-400 text-sm">
            ⚠ {error}
          </div>
        )}

        {/* Teams preview */}
        <div className="mt-8 grid grid-cols-3 gap-3 text-center">
          {[
            { name: 'Product', color: 'text-orange-400', emoji: '📋', desc: 'Chaos & PRDs' },
            { name: 'Data Science', color: 'text-purple-400', emoji: '📊', desc: 'Intelligence' },
            { name: 'Engineering', color: 'text-emerald-400', emoji: '⚙️', desc: 'Heavy Damage' },
          ].map((t) => (
            <div key={t.name} className="card py-3 px-2">
              <div className="text-2xl mb-1">{t.emoji}</div>
              <div className={`text-xs font-bold ${t.color}`}>{t.name}</div>
              <div className="text-slate-600 text-xs mt-0.5">{t.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
