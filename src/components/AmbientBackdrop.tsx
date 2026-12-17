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

          {/* Soft twilight tint for Moonlit mode */}
          {theme === 'moonlit' && (
            <div className="fixed inset-0 bg-indigo-950/45 transition-opacity duration-500" />
          )}

          {/* Unifying watercolor vignette */}
          <div className="watercolor-vignette fixed inset-0" />
        </>
      )}
    </div>
  );
});
