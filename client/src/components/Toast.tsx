import { useGameStore } from '../store/gameStore';

const TOAST_COLORS: Record<string, string> = {
  info: 'bg-slate-800 border-slate-600 text-slate-200',
  success: 'bg-emerald-900/80 border-emerald-600/50 text-emerald-200',
  error: 'bg-red-900/80 border-red-600/50 text-red-200',
  kill: 'bg-orange-900/80 border-orange-600/50 text-orange-200',
  special: 'bg-indigo-900/80 border-indigo-600/50 text-indigo-200',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useGameStore();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col-reverse gap-2 max-w-sm pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto px-4 py-2.5 rounded-lg border backdrop-blur text-sm font-bold
                      shadow-lg animate-fade-in flex items-start gap-2 ${TOAST_COLORS[t.type] ?? TOAST_COLORS.info}`}
          onClick={() => removeToast(t.id)}
        >
          <span className="flex-1">{t.message}</span>
          <button className="opacity-50 hover:opacity-100 text-xs mt-0.5">✕</button>
        </div>
      ))}
    </div>
  );
}

export function GameAnnouncementBanner({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
      <div className="bg-black/80 backdrop-blur border border-indigo-500/50 rounded-xl px-6 py-3
                      text-indigo-300 font-bold text-sm text-center animate-fade-in shadow-lg shadow-indigo-900/30">
        {message}
      </div>
    </div>
  );
}
