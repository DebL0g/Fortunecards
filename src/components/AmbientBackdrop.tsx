import { memo } from 'react';
import type { ThemeMode } from '../types/oracle';
import { AsciiBackdrop } from './AsciiBackdrop';

interface AmbientBackdropProps {
  theme: ThemeMode;
  asciiMode: boolean;
}

export const AmbientBackdrop = memo(function AmbientBackdrop({
  theme,
  asciiMode,
}: AmbientBackdropProps) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ contain: 'strict' }}
      aria-hidden="true"
    >
      {asciiMode ? (
        <>
          {/* Massive ultra-high-resolution dense ASCII halftone backdrop */}
          <AsciiBackdrop theme={theme} />
          {/* Subtle retro scanlines */}
          <div className="ascii-scanlines fixed inset-0" />
        </>
      ) : (
        <>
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

          {/* Soft twilight dusk gradient tint for Dusk mode */}
          {theme === 'moonlit' && (
            <div
              className="fixed inset-0 transition-opacity duration-500"
              style={{
                background:
                  'linear-gradient(180deg, rgba(46, 28, 44, 0.52) 0%, rgba(68, 38, 46, 0.42) 52%, rgba(38, 24, 34, 0.58) 100%)',
              }}
            />
          )}

          {/* Unifying watercolor vignette */}
          <div className="watercolor-vignette fixed inset-0" />
        </>
      )}
    </div>
  );
});
