import { memo } from 'react';
import type { ThemeMode } from '../types/oracle';
import { MagneticButton } from './motion/TactilePrimitives';

interface IndieShrineBarProps {
  theme: ThemeMode;
  asciiMode: boolean;
  drawCount: number;
  dailyStreak: number;
  onFeedKoi: () => void;
  onRingBell: () => void;
}

const BUDDHIST_STAMPS = [
  { text: 'METTA', title: 'Loving-kindness', tone: 'bg-rose-100/90 text-rose-900 border-rose-400/60' },
  { text: 'ANICCA', title: 'Impermanence', tone: 'bg-amber-100/90 text-amber-950 border-amber-500/50' },
  { text: 'STILL WATER', title: 'Calm reflection', tone: 'bg-sky-100/90 text-sky-900 border-sky-400/50' },
  { text: 'LOTUS POND', title: 'Rising from mud', tone: 'bg-emerald-100/90 text-emerald-900 border-emerald-400/50' },
];

export const IndieShrineBar = memo(function IndieShrineBar({
  theme,
  asciiMode,
  drawCount,
  dailyStreak,
  onFeedKoi,
  onRingBell,
}: IndieShrineBarProps) {
  const paddedDraws = String(drawCount).padStart(4, '0');

  return (
    <footer className="relative z-20 mx-auto w-full max-w-6xl px-3 pb-4 pt-1 sm:px-5">
      <div className="oracle-glass flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2">
        {/* Authentic Buddhist & Zen Shrine Stamps */}
        <div className="flex flex-wrap items-center gap-1.5">
          {BUDDHIST_STAMPS.map((b) => (
            <span
              key={b.text}
              title={b.title}
              className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase shadow-[1px_1px_0px_rgba(0,0,0,0.12)] ${
                theme === 'moonlit'
                  ? 'border-amber-200/30 bg-[#3a2a33]/85 text-amber-100'
                  : b.tone
              }`}
            >
              {b.text}
            </span>
          ))}
        </div>

        {/* Serene Buddhist Marquee Ticker */}
        <div className="relative hidden flex-1 overflow-hidden px-3 md:block">
          <div className="indie-marquee flex w-max gap-10 whitespace-nowrap font-mono text-[10px] opacity-75">
            <span>
              {asciiMode
                ? '~* the lotus blooms from the mud :: click the pond to send a gentle ripple :: breathe in, breathe out :: may all beings be at peace *~'
                : '🪷 the lotus blooms from the deepest mud · click the water to send a gentle ripple · breathe in, breathe out · may all beings be at peace 🪷'}
            </span>
            <span aria-hidden="true">
              {asciiMode
                ? '~* the lotus blooms from the mud :: click the pond to send a gentle ripple :: breathe in, breathe out :: may all beings be at peace *~'
                : '🪷 the lotus blooms from the deepest mud · click the water to send a gentle ripple · breathe in, breathe out · may all beings be at peace 🪷'}
            </span>
          </div>
        </div>

        {/* Right: Draw Counter + Ring Temple Bell + Feed Koi */}
        <div className="flex items-center gap-2">
          <span
            title="Total fortunes drawn at this sanctuary"
            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold tracking-widest ${
              theme === 'moonlit'
                ? 'border-amber-200/35 bg-black/35 text-amber-200'
                : 'border-amber-900/25 bg-[#3d2b20] text-amber-200'
            }`}
          >
            DRAWS:{paddedDraws}
          </span>

          {dailyStreak > 0 && (
            <span
              title="Days in a row you've drawn the Card of the Day"
              className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold tracking-widest ${
                theme === 'moonlit'
                  ? 'border-rose-200/35 bg-black/35 text-rose-200'
                  : 'border-rose-900/25 bg-[#4a2a2a] text-rose-100'
              }`}
            >
              {asciiMode ? `STREAK:${dailyStreak}d` : `🪷 ${dailyStreak}d`}
            </span>
          )}

          <MagneticButton
            onClick={onRingBell}
            strength={0.28}
            title="Ring the Tibetan singing bowl"
            className={`cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
              asciiMode
                ? 'border-amber-400/55 bg-amber-300/15 text-amber-800 dark:text-amber-200'
                : theme === 'moonlit'
                  ? 'border-amber-200/35 bg-amber-300/15 text-amber-100 hover:bg-amber-300/25'
                  : 'border-amber-600/35 bg-amber-100/90 text-amber-950 hover:bg-amber-200/80'
            }`}
          >
            <span>{asciiMode ? '[(o)] Bell' : '🔔 Bell'}</span>
          </MagneticButton>

          <MagneticButton
            onClick={onFeedKoi}
            strength={0.28}
            title="Toss a golden ripple for the koi"
            className={`cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
              asciiMode
                ? 'border-amber-400/55 bg-amber-300/15 text-amber-800 dark:text-amber-200'
                : theme === 'moonlit'
                  ? 'border-rose-200/35 bg-rose-300/15 text-rose-100 hover:bg-rose-300/25'
                  : 'border-rose-500/30 bg-rose-100/85 text-rose-950 hover:bg-rose-200/80'
            }`}
          >
            <span>{asciiMode ? '[><>] Feed Koi' : '🐠 Feed Koi'}</span>
          </MagneticButton>
        </div>
      </div>
    </footer>
  );
});
