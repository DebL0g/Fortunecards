import { AnimatePresence, motion } from 'framer-motion';

interface SparkleBurstProps {
  triggerKey: number;
  asciiMode?: boolean;
}

const PARTICLES = [
  { angle: 0, dist: 82, glyph: '✦', ascii: '*', color: 'text-amber-400' },
  { angle: 36, dist: 96, glyph: '🫧', ascii: 'o', color: 'text-sky-300' },
  { angle: 72, dist: 78, glyph: '✧', ascii: '+', color: 'text-rose-300' },
  { angle: 108, dist: 92, glyph: '✦', ascii: '#', color: 'text-amber-300' },
  { angle: 144, dist: 86, glyph: '✿', ascii: '@', color: 'text-pink-300' },
  { angle: 180, dist: 80, glyph: '✧', ascii: '*', color: 'text-amber-400' },
  { angle: 216, dist: 95, glyph: '🫧', ascii: '~', color: 'text-sky-300' },
  { angle: 252, dist: 84, glyph: '✦', ascii: '+', color: 'text-rose-300' },
  { angle: 288, dist: 90, glyph: '✿', ascii: '%', color: 'text-amber-300' },
  { angle: 324, dist: 76, glyph: '✧', ascii: ':', color: 'text-emerald-300' },
];

export function SparkleBurst({ triggerKey, asciiMode = false }: SparkleBurstProps) {
  if (triggerKey === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible">
      <AnimatePresence mode="popLayout">
        <div key={triggerKey} className="relative">
          {PARTICLES.map((p, idx) => {
            const rad = (p.angle * Math.PI) / 180;
            const x = Math.cos(rad) * p.dist;
            const y = Math.sin(rad) * p.dist;
            return (
              <motion.span
                key={idx}
                initial={{ opacity: 0, x: 0, y: 0, scale: 0.3, rotate: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  x,
                  y,
                  scale: [0.4, 1.25, 0.5],
                  rotate: [0, 90, 160],
                }}
                transition={{
                  duration: 0.9,
                  ease: [0.22, 1, 0.36, 1],
                  delay: idx * 0.02,
                }}
                className={`absolute -left-2 -top-2 select-none text-sm ${
                  asciiMode ? 'font-mono font-bold text-amber-500 dark:text-amber-200' : p.color
                }`}
              >
                {asciiMode ? p.ascii : p.glyph}
              </motion.span>
            );
          })}
        </div>
      </AnimatePresence>
    </div>
  );
}
