import { useMemo } from 'react';
import type { ThemeMode } from '../types/oracle';

interface AmbientBackdropProps {
  theme: ThemeMode;
}

export function AmbientBackdrop({ theme }: AmbientBackdropProps) {
  const bubbles = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 5.7 + 3) % 94}%`,
        size: 6 + ((i * 7) % 14),
        dur: `${12 + (i % 9) * 2.1}s`,
        delay: `${-(i * 1.7)}s`,
        isStar: i % 3 === 0,
      })),
    []
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Left watercolor art */}
      <img
        src="./assets/dream-clouds.jpg"
        alt=""
        className="bg-art-left fixed bottom-0 left-0 h-screen w-auto max-w-none select-none object-cover"
      />

      {/* Right watercolor art */}
      <img
        src="./assets/goldfish-girl.jpg"
        alt=""
        className="bg-art-right fixed bottom-0 right-0 h-screen w-auto max-w-none select-none object-cover"
      />

      {/* Unifying watercolor vignette */}
      <div className="watercolor-vignette fixed inset-0" />

      {/* Floating bubbles & sparkles */}
      <div className="fixed inset-0">
        {bubbles.map((b) => (
          <span
            key={b.id}
            className="animate-bubble absolute -bottom-8 flex items-center justify-center"
            style={
              {
                left: b.left,
                '--dur': b.dur,
                '--delay': b.delay,
              } as React.CSSProperties
            }
          >
            {b.isStar ? (
              <span
                className={
                  theme === 'moonlit'
                    ? 'text-amber-200/70 drop-shadow-[0_0_6px_rgba(253,230,138,0.65)]'
                    : 'text-amber-500/45'
                }
                style={{ fontSize: `${Math.max(9, b.size * 0.8)}px` }}
              >
                ✦
              </span>
            ) : (
              <span
                className={`rounded-full border ${
                  theme === 'moonlit'
                    ? 'border-purple-200/30 bg-purple-200/10 shadow-[0_0_10px_rgba(216,180,254,0.28)]'
                    : 'border-amber-600/20 bg-white/45 shadow-[inset_0_1px_2px_rgba(255,255,255,0.85)]'
                }`}
                style={{ width: b.size, height: b.size }}
              />
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
