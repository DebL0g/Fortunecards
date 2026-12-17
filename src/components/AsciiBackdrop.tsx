import { memo, useEffect, useRef } from 'react';
import type { ThemeMode } from '../types/oracle';

interface AsciiBackdropProps {
  theme: ThemeMode;
}

// Ultra-fine density ramp from sparsest to densest for high-res halftone detail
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

      // Ultra-high-resolution ASCII halftone cell grid (~45,000+ characters at 1440px)
      const cellW = vw >= 1280 ? 4.0 : 4.8;
      const cellH = vw >= 1280 ? 5.4 : 6.4;
      const fontSize = vw >= 1280 ? 5.6 : 6.5;

      const cols = Math.ceil(vw / cellW);
      const rows = Math.ceil(vh / cellH);

      const off = document.createElement('canvas');
      off.width = cols;
      off.height = rows;
      const offCtx = off.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      offCtx.fillStyle = theme === 'moonlit' ? '#000000' : '#ffffff';
      offCtx.fillRect(0, 0, cols, rows);

      for (const { img, side } of imagesRef.current) {
        const aspect = img.naturalWidth / img.naturalHeight;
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
          const nx = x / cols;

          // Smooth fade toward the center so panels stay crisp while both sides are massive full-res ASCII
          let edgeMask = 0;
          if (nx < 0.45) {
            edgeMask = Math.min(1, Math.max(0, (0.45 - nx) / 0.23));
          } else if (nx > 0.55) {
            edgeMask = Math.min(1, Math.max(0, (nx - 0.55) / 0.23));
          }
          if (edgeMask <= 0.03) continue;

          const idx = (y * cols + x) * 4;
          const r = pixels[idx];
          const g = pixels[idx + 1];
          const b = pixels[idx + 2];

          // Perceptual luminance + gentle S-curve sharpening for crisp eyes, hair & goldfish fins
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const contrasted = Math.min(1, Math.max(0, (lum - 0.5) * 1.48 + 0.5));
          const intensity = theme === 'moonlit' ? Math.pow(contrasted, 0.92) : 1 - contrasted;
          const effective = intensity * edgeMask;

          if (effective < 0.055) continue;

          const charIndex = Math.min(rampLen, Math.floor(effective * rampLen));
          const ch = ramp[charIndex];
          if (ch === ' ') continue;

          if (theme === 'moonlit') {
            // Warm twilight temple-dusk amber-gold left / lotus-rose right
            const alpha = Math.min(0.9, 0.24 + effective * 0.72);
            if (nx < 0.5) {
              ctx.fillStyle = `rgba(246, 198, 138, ${alpha.toFixed(2)})`;
            } else {
              ctx.fillStyle = `rgba(240, 174, 188, ${alpha.toFixed(2)})`;
            }
          } else {
            // Crisp cobalt-indigo & charcoal-ink halftone print on warm paper
            const alpha = Math.min(0.86, 0.18 + effective * 0.74);
            if (nx < 0.5) {
              ctx.fillStyle = `rgba(38, 62, 162, ${alpha.toFixed(2)})`;
            } else {
              ctx.fillStyle = `rgba(52, 36, 30, ${alpha.toFixed(2)})`;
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
      // Wait for JetBrains Mono so the halftone grid isn't drawn in a fallback font
      try {
        await document.fonts.load('600 6px "JetBrains Mono"');
      } catch {
        // fall through with whatever font is available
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
