import { useState } from 'react';
import { motion } from 'framer-motion';
import { MOOD_META } from '../data/oracleData';
import type { OracleCard, ThemeMode } from '../types/oracle';

interface OracleCardViewProps {
  card: OracleCard | null;
  flipped: boolean;
  shuffling?: boolean;
  onClick?: () => void;
  theme: ThemeMode;
  size?: 'md' | 'sm';
  backLabel?: string;
}

export function OracleCardView({
  card,
  flipped,
  shuffling = false,
  onClick,
  theme,
  size = 'md',
  backLabel = 'Touch to draw',
}: OracleCardViewProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const dimensions =
    size === 'md'
      ? 'w-[218px] h-[326px] sm:w-[232px] sm:h-[348px]'
      : 'w-[164px] h-[246px] sm:w-[178px] sm:h-[268px]';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 14, y: px * 14 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const moodMeta = card ? MOOD_META[card.mood] : null;

  return (
    <div
      className={`perspective-1200 relative select-none ${dimensions} ${onClick ? 'cursor-pointer' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
    >
      <motion.div
        animate={{
          rotateX: shuffling ? 0 : tilt.x,
          rotateY: shuffling ? 0 : tilt.y,
          scale: shuffling ? [1, 0.94, 1.04, 1] : 1,
          rotateZ: shuffling ? [0, -6, 6, -3, 0] : 0,
        }}
        transition={
          shuffling
            ? { duration: 0.65, ease: 'easeInOut' }
            : { type: 'spring', stiffness: 260, damping: 20 }
        }
        className="preserve-3d h-full w-full"
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.85, ease: [0.32, 0.72, 0, 1] }}
          className="preserve-3d relative h-full w-full"
        >
          {/* CARD BACK */}
          <div
            className={`backface-hidden absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-[22px] border p-4 shadow-2xl ${
              theme === 'moonlit'
                ? 'border-purple-300/35 bg-gradient-to-br from-[#352b54] via-[#272042] to-[#3f2c4f] shadow-black/55'
                : 'border-amber-200/50 bg-gradient-to-br from-[#9e6c4a] via-[#8b5c3e] to-[#a86e54] shadow-amber-950/25'
            }`}
          >
            {/* Subtle diagonal & radial pattern */}
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 25% 20%, rgba(255,244,214,0.45) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(255,215,200,0.35) 0%, transparent 50%), repeating-linear-gradient(45deg, rgba(255,240,210,0.16) 0px, rgba(255,240,210,0.16) 1px, transparent 1px, transparent 14px)',
              }}
            />

            {/* Foil shimmer */}
            <div className="card-shimmer pointer-events-none absolute inset-0" />

            {/* Inner ornate frame */}
            <div className="relative flex h-full w-full flex-col items-center justify-between rounded-[15px] border border-amber-100/35 px-3 py-4">
              <div className="flex items-center gap-2 text-[10px] tracking-[0.3em] text-amber-100/75">
                <span>✧</span>
                <span>·</span>
                <span>✦</span>
                <span>·</span>
                <span>✧</span>
              </div>

              {/* Cute central celestial water crest SVG */}
              <div className="relative flex flex-col items-center justify-center">
                <svg
                  viewBox="0 0 120 120"
                  className={`${size === 'md' ? 'h-24 w-24' : 'h-16 w-16'} text-amber-100/85 drop-shadow`}
                  fill="none"
                >
                  <circle cx="60" cy="60" r="46" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 4" />
                  <circle cx="60" cy="60" r="36" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
                  {/* Crescent moon */}
                  <path
                    d="M66 35C54 37 46 47 46 59C46 72 56 82 69 82C60 85 50 81 44 73C38 64 39 51 47 43C53 37 60 34 66 35Z"
                    fill="currentColor"
                    opacity="0.85"
                  />
                  {/* Four-point star */}
                  <path
                    d="M72 44L74.8 52.2L83 55L74.8 57.8L72 66L69.2 57.8L61 55L69.2 52.2L72 44Z"
                    fill="currentColor"
                  />
                  {/* Gentle water waves */}
                  <path
                    d="M36 78C43 74 49 82 56 78C63 74 69 82 76 78C80 76 83 77 86 78"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    opacity="0.8"
                  />
                  <path
                    d="M44 85C50 82 55 88 61 85C67 82 72 87 78 85"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeLinecap="round"
                    opacity="0.6"
                  />
                </svg>
              </div>

              <div className="text-center">
                <p
                  className="text-[10px] tracking-[0.26em] text-amber-100/80 uppercase"
                  style={{ fontFamily: 'var(--font-serif-caps)' }}
                >
                  {backLabel}
                </p>
              </div>
            </div>
          </div>

          {/* CARD FRONT */}
          <div
            className={`backface-hidden rotate-y-180 absolute inset-0 flex flex-col items-center justify-between overflow-hidden rounded-[22px] border p-3.5 text-center shadow-2xl ${
              theme === 'moonlit'
                ? 'border-amber-200/35 bg-gradient-to-b from-[#2b2545] via-[#241f3a] to-[#1e1a31] text-amber-50 shadow-black/60'
                : `border-amber-900/15 bg-gradient-to-b ${moodMeta?.cardAccent ?? 'from-amber-50 to-orange-50'} text-[#463125] shadow-amber-950/20`
            }`}
          >
            {/* Inner gilded frame */}
            <div
              className={`relative flex h-full w-full flex-col items-center justify-between rounded-[15px] border px-3 py-3.5 ${
                theme === 'moonlit' ? 'border-amber-200/25 bg-white/[0.03]' : 'border-amber-800/15 bg-white/65'
              }`}
            >
              {/* Top numeral & sparkle */}
              <div className="flex w-full items-center justify-between px-1 text-[10px] opacity-70">
                <span>✧</span>
                <span
                  className="font-semibold tracking-[0.25em]"
                  style={{ fontFamily: 'var(--font-serif-caps)' }}
                >
                  {card?.numeral ?? 'I'}
                </span>
                <span>✧</span>
              </div>

              {/* Center symbol badge */}
              <div className="my-1 flex flex-col items-center gap-2">
                <div
                  className={`animate-bob flex items-center justify-center rounded-full border shadow-inner ${
                    size === 'md' ? 'h-20 w-20 text-4xl' : 'h-14 w-14 text-3xl'
                  } ${
                    theme === 'moonlit'
                      ? 'border-amber-200/30 bg-indigo-950/60 shadow-purple-900/50'
                      : 'border-amber-700/15 bg-gradient-to-br from-white via-amber-50/70 to-orange-50/60 shadow-amber-200/40'
                  }`}
                >
                  <span role="img" aria-label={card?.name ?? 'symbol'}>
                    {card?.symbol ?? '✦'}
                  </span>
                </div>

                <h3
                  className={`font-semibold tracking-[0.16em] uppercase ${
                    size === 'md' ? 'text-[11px] leading-snug' : 'text-[10px] leading-snug'
                  }`}
                  style={{ fontFamily: 'var(--font-serif-caps)' }}
                >
                  {card?.name ?? 'Oracle'}
                </h3>

                <div className="flex items-center gap-2 opacity-50">
                  <span className="h-[1px] w-6 bg-current" />
                  <span className="text-[9px]">✦</span>
                  <span className="h-[1px] w-6 bg-current" />
                </div>

                <p
                  className={`italic ${size === 'md' ? 'text-lg' : 'text-sm'}`}
                  style={{ fontFamily: 'var(--font-serif-display)' }}
                >
                  {card?.word ?? 'Reflection'}
                </p>
              </div>

              {/* Bottom element chip */}
              <div
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wide ${
                  theme === 'moonlit'
                    ? 'bg-amber-200/10 text-amber-200/90'
                    : 'bg-amber-900/[0.07] text-[#7a5c49]'
                }`}
              >
                {card?.element ?? 'Water'}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
