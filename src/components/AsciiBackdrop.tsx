import { memo, useEffect, useRef } from 'react';
import type { ThemeMode } from '../types/oracle';

interface AsciiBackdropProps {
  theme: ThemeMode;
}

// High-detail halftone ASCII ramp from sparsest to densest
const RAMP_LIGHT_BG = ' .`\'^",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$';
const RAMP_DARK_BG = ' .,:;-~=+*!?#$%8&W@';

interface LoadedImage {
  img: HTMLImageElement;
  side: 'left' | 'right';
}

export const AsciiBackdrop = memo(function AsciiBackdrop({ theme }: AsciiBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<LoadedImage[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;

    const loadImage = (src: string, side: 'left' | 'right') =>
      new Promise<LoadedImage>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve({ img, side });
        img.onerror = reject;
        img.src = src;
      });

    const render = () => {
      if (cancelled || !canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      // Tiny razor-sharp character cell size for INSANE high-resolution ASCII art
      const cellW = vw >= 1280 ? 5.5 : 6.2;
      const cellH = vw >= 1280 ? 7.5 : 8.5;
      const fontSize = vw >= 1280 ? 7.5 : 8.5;

      const cols = Math.ceil(vw / cellW);
      const rows = Math.ceil(vh / cellH);

      // Offscreen pixel sampler at exact ASCII grid resolution
      const off = document.createElement('canvas');
      off.width = cols;
      off.height = rows;
      const offCtx = off.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      // Fill background neutral so uncovered middle stays empty
      offCtx.fillStyle = theme === 'moonlit' ? '#000000' : '#ffffff';
      offCtx.fillRect(0, 0, cols, rows);

      // Draw left & right artworks onto the offscreen grid
      for (const { img, side } of imagesRef.current) {
        const aspect = img.naturalWidth / img.naturalHeight;
        // Scale to full viewport height in grid coordinates (adjust for char aspect ratio)
        const drawH = rows;
        const drawW = drawH * aspect * (cellH / cellW);

        if (side === 'left') {
          offCtx.drawImage(img, 0, 0, drawW, drawH);
        } else {
          offCtx.drawImage(img, cols - drawW, 0, drawW, drawH);
        }
      }

      const pixels = offCtx.getImageData(0, 0, cols, rows).data;

      ctx.font = `600 ${fontSize}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textBaseline = 'top';

      const ramp = theme === 'moonlit' ? RAMP_DARK_BG : RAMP_LIGHT_BG;
      const rampLen = ramp.length - 1;

      for (let y = 0; y < rows; y++) {
        const py = y * cellH;
        for (let x = 0; x < cols; x++) {
          const nx = x / cols; // 0..1 across screen

          // Smooth fade toward the center so UI remains crystal clear while sides are massive full-res ASCII
          let edgeMask = 0;
          if (nx < 0.44) {
            edgeMask = Math.min(1, Math.max(0, (0.44 - nx) / 0.24));
          } else if (nx > 0.56) {
            edgeMask = Math.min(1, Math.max(0, (nx - 0.56) / 0.24));
          }
          if (edgeMask <= 0.03) continue;

          const idx = (y * cols + x) * 4;
          const r = pixels[idx];
          const g = pixels[idx + 1];
          const b = pixels[idx + 2];

          // Perceptual luminance
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          // Boost contrast slightly so linework, eyes, goldfish & clouds pop cleanly
          const contrasted = Math.min(1, Math.max(0, (lum - 0.5) * 1.38 + 0.5));

          // Darkness on light paper vs brightness on dark terminal
          const intensity = theme === 'moonlit' ? contrasted : 1 - contrasted;
          const effective = intensity * edgeMask;

          if (effective < 0.06) continue;

          const charIndex = Math.min(rampLen, Math.floor(effective * rampLen));
          const ch = ramp[charIndex];
          if (ch === ' ') continue;

          if (theme === 'moonlit') {
            // Warm twilight temple-dusk amber-gold left / lotus-rose dusk right
            const alpha = Math.min(0.88, 0.22 + effective * 0.72);
            if (nx < 0.5) {
              ctx.fillStyle = `rgba(244, 192, 132, ${alpha.toFixed(2)})`;
            } else {
              ctx.fillStyle = `rgba(236, 166, 182, ${alpha.toFixed(2)})`;
            }
          } else {
            // Crisp cobalt-ink / charcoal halftone print on paper (just like ASCII posters)
            const alpha = Math.min(0.82, 0.16 + effective * 0.74);
            if (nx < 0.5) {
              ctx.fillStyle = `rgba(42, 68, 168, ${alpha.toFixed(2)})`;
            } else {
              ctx.fillStyle = `rgba(54, 38, 32, ${alpha.toFixed(2)})`;
            }
          }

          ctx.fillText(ch, x * cellW, py);
        }
      }
    };

    const init = async () => {
      if (imagesRef.current.length === 0) {
        try {
          const loaded = await Promise.all([
            loadImage('./assets/dream-clouds.jpg', 'left'),
            loadImage('./assets/goldfish-girl.jpg', 'right'),
          ]);
          imagesRef.current = loaded;
        } catch {
          return;
        }
      }
      render();
    };

    init();

    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(render, 120);
    };

    window.addEventListener('resize', onResize);
    return () => {
      cancelled = true;
      window.removeEventListener('resize', onResize);
      window.clearTimeout(resizeTimer);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 select-none"
      aria-hidden="true"
    />
  );
});
