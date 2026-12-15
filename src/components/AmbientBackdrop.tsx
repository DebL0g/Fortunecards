import { memo, useMemo } from 'react';
import type { ThemeMode } from '../types/oracle';

interface AmbientBackdropProps {
  theme: ThemeMode;
}

export const AmbientBackdrop = memo(function AmbientBackdrop({ theme }: AmbientBackdropProps) {
  const bubbles = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        id: i,
        left: `${(i * 11.2 + 4) % 92}%`,
        size: 8 + ((i * 5) % 10),
        dur: `${15 + (i % 5) * 2.5}s`,
        delay: `${-(i * 2.6)}s`,
        isStar: i % 3 === 0,
      })),
    []
  );

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ contain: 'strict' }}
      aria-hidden="true"
    >
      {/* Left watercolor art */}
      <img
        src="./assets/dream-clouds.jpg"
        alt=""
        decoding="async"
        className="bg-art-left fixed bottom-0 left-0 h-screen w-auto max-w-none select-none object-cover"
      />

      {/* Right watercolor art */}
      <img
        src="./assets/goldfish-girl.jpg"
        alt=""
        decoding="async"
        className="bg-art-right fixed bottom-0 right-0 h-screen w-auto max-w-none select-none object-cover"
      />

      {/* Soft twilight tint for Moonlit mode (replaces expensive CSS filter) */}
      {theme === 'moonlit' && (
        <div className="fixed inset-0 bg-indigo-950/40 transition-opacity duration-500" />
      )}

      {/* Unifying watercolor vignette */}
      <div className="watercolor-vignette fixed inset-0" />

      {/* Lightweight GPU-composited bubbles & sparkles */}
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
                className={theme === 'moonlit' ? 'text-amber-200/75' : 'text-amber-500/45'}
                style={{ fontSize: `${Math.max(10, b.size * 0.85)}px` }}
              >
                ✦
              </span>
            ) : (
              <span
                className={`rounded-full border ${
                  theme === 'moonlit'
                    ? 'border-purple-200/30 bg-purple-200/10'
                    : 'border-amber-600/20 bg-white/45'
                }`}
                style={{ width: b.size, height: b.size }}
              />
            )}
          </span>
        ))}
      </div>
    </div>
  );
});
