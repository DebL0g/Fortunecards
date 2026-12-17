import { memo } from 'react';
import type { ThemeMode } from '../types/oracle';
import { MagneticButton } from './motion/TactilePrimitives';

interface IndieShrineBarProps {
  theme: ThemeMode;
  asciiMode: boolean;
  drawCount: number;
  onFeedKoi: () => void;
}

const BADGES = [
  { text: 'NO AI ART', tone: 'bg-rose-100/90 text-rose-900 border-rose-400/60' },
  { text: 'HAND CODED', tone: 'bg-amber-100/90 text-amber-950 border-amber-500/50' },
  { text: 'KOI POND', tone: 'bg-sky-100/90 text-sky-900 border-sky-400/50' },
  { text: 'INDIEWEB', tone: 'bg-emerald-100/90 text-emerald-900 border-emerald-400/50' },
];

export const IndieShrineBar = memo(function IndieShrineBar({
  theme,
  asciiMode,
  drawCount,
  onFeedKoi,
}: IndieShrineBarProps) {
  const paddedDraws = String(drawCount).padStart(4, '0');

  return (
    <footer className="relative z-20 mx-auto w-full max-w-6xl px-3 pb-4 pt-1 sm:px-5">
      <div className="oracle-glass flex flex-wrap items-center justify-between gap-2.5 rounded-2xl px-3.5 py-2">
        {/* Handmade 88x31-style IndieWeb micro-stamps */}
        <div className="flex flex-wrap items-center gap-1.5">
          {BADGES.map((b) => (
            <span
              key={b.text}
              className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase shadow-[1px_1px_0px_rgba(0,0,0,0.12)] ${
                theme === 'moonlit'
                  ? 'border-purple-300/30 bg-indigo-950/80 text-amber-100'
                  : b.tone
              }`}
            >
              {b.text}
            </span>
          ))}
        </div>

        {/* Cozy IndieWeb Marquee Ticker (pure CSS GPU transform) */}
        <div className="relative hidden flex-1 overflow-hidden px-3 md:block">
          <div className="indie-marquee flex w-max gap-10 whitespace-nowrap font-mono text-[10px] opacity-70">
            <span>
              {asciiMode
                ? '~* WATER SHRINE :: CLICK ANYWHERE ON THE POND TO RIPPLE & CALL THE KOI *~'
                : '✦ water shrine · click anywhere on the pond to ripple & call the koi · press 1-4 for workspaces · [A] ascii mode ✦'}
            </span>
            <span aria-hidden="true">
              {asciiMode
                ? '~* WATER SHRINE :: CLICK ANYWHERE ON THE POND TO RIPPLE & CALL THE KOI *~'
                : '✦ water shrine · click anywhere on the pond to ripple & call the koi · press 1-4 for workspaces · [A] ascii mode ✦'}
            </span>
          </div>
        </div>

        {/* Right: Retro Draw Counter + Feed Koi Magnetic Trigger */}
        <div className="flex items-center gap-2">
          <span
            title="Total fortunes drawn at this shrine"
            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold tracking-widest ${
              theme === 'moonlit'
                ? 'border-[#39c5bb]/40 bg-black/40 text-[#6ef2e8]'
                : 'border-amber-900/25 bg-[#3d2b20] text-amber-200'
            }`}
          >
            DRAWS:{paddedDraws}
          </span>

          <MagneticButton
            onClick={onFeedKoi}
            strength={0.28}
            className={`cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
              asciiMode
                ? 'border-[#39c5bb]/60 bg-[#39c5bb]/20 text-[#223699] dark:text-[#6ef2e8]'
                : theme === 'moonlit'
                  ? 'border-amber-200/35 bg-amber-300/15 text-amber-100 hover:bg-amber-300/25'
                  : 'border-amber-600/35 bg-amber-100/90 text-amber-950 hover:bg-amber-200/80'
            }`}
          >
            <span>{asciiMode ? '[><>] Feed Koi' : '🫧 Feed Koi'}</span>
          </MagneticButton>
        </div>
      </div>
    </footer>
  );
});
