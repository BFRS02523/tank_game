interface Props {
  count: number | null;
}

export default function Countdown({ count }: Props) {
  if (count === null) return null;

  const label = count === 0 ? 'Production War!' : count.toString();
  const color = count === 0 ? 'text-red-400' : count <= 1 ? 'text-orange-400' : 'text-white';

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none">
      <div className="text-center">
        <div className={`text-8xl font-bold animate-countdown ${color} drop-shadow-[0_0_30px_currentColor]`}>
          {label}
        </div>
        <div className="text-slate-400 text-sm mt-3 font-bold tracking-widest uppercase">
          {count === 0 ? '🎮 Battle Begins!' : 'Get Ready...'}
        </div>
      </div>
    </div>
  );
}
