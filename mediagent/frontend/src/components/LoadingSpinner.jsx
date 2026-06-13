import { useEffect, useState } from 'react';

const sizeMap = {
  sm: { container: 'w-8 h-8', ring1: 'w-8 h-8', ring2: 'w-6 h-6', ring3: 'w-4 h-4', border: 'border-2' },
  md: { container: 'w-14 h-14', ring1: 'w-14 h-14', ring2: 'w-10 h-10', ring3: 'w-6 h-6', border: 'border-[3px]' },
  lg: { container: 'w-20 h-20', ring1: 'w-20 h-20', ring2: 'w-14 h-14', ring3: 'w-9 h-9', border: 'border-[3px]' },
};

export default function LoadingSpinner({ message, size = 'md', fullPage = false }) {
  const [visible, setVisible] = useState(false);
  const s = sizeMap[size] || sizeMap.md;

  useEffect(() => {
    // Trigger fade-in on mount
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, []);

  const spinner = (
    <div
      className={`flex flex-col items-center justify-center gap-4 transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Concentric rings */}
      <div className={`relative ${s.container}`}>
        {/* Outer ring — slowest */}
        <div
          className={`absolute inset-0 ${s.ring1} ${s.border} border-teal-500/30 border-t-teal-400 rounded-full`}
          style={{ animation: 'spin 1.4s linear infinite' }}
        />
        {/* Middle ring */}
        <div
          className={`absolute inset-0 m-auto ${s.ring2} ${s.border} border-cyan-500/20 border-t-cyan-400 rounded-full`}
          style={{ animation: 'spin 1.0s linear infinite reverse' }}
        />
        {/* Inner ring — fastest */}
        <div
          className={`absolute inset-0 m-auto ${s.ring3} ${s.border} border-teal-400/20 border-t-teal-300 rounded-full`}
          style={{ animation: 'spin 0.7s linear infinite' }}
        />
        {/* Center dot */}
        <div className="absolute inset-0 m-auto w-1.5 h-1.5 bg-teal-400 rounded-full animate-pulse" />
      </div>

      {/* Message */}
      {message && (
        <p className="text-sm text-slate-400 font-medium animate-pulse">
          {message}
        </p>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
        {spinner}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      {spinner}
    </div>
  );
}
