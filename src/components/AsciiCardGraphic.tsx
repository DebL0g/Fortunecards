import { memo, useMemo } from 'react';
import type { ThemeMode } from '../types/oracle';

interface AsciiCardGraphicProps {
  variant: 'back' | 'front';
  cardId?: string;
  symbol?: string;
  theme: ThemeMode;
  size?: 'md' | 'sm' | 'xs';
}

const RAMP = ' .,:;-~=+*#%@';

// High-resolution procedural starburst + crescent + orbital rings for the card back
function buildHighResCardBack(cols: number, rows: number): string {
  const lines: string[] = [];
  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;

  for (let y = 0; y < rows; y++) {
    let row = '';
    for (let x = 0; x < cols; x++) {
      // Normalized coordinates (-1..1), compensating for character aspect ratio (~0.55)
      const nx = (x - cx) / (cols * 0.45);
      const ny = (y - cy) / (rows * 0.45);
      const r = Math.hypot(nx, ny);
      const angle = Math.atan2(ny, nx);

      let intensity = 0;

      // Outer ornate dotted border ring
      if (Math.abs(r - 0.94) < 0.045) intensity = Math.max(intensity, 0.72);
      if (Math.abs(r - 0.82) < 0.025) intensity = Math.max(intensity, 0.45);

      // Tilted twin orbital ellipses (inspired by the ASCII starburst reference)
      const rx1 = nx * Math.cos(0.6) - ny * Math.sin(0.6);
      const ry1 = nx * Math.sin(0.6) + ny * Math.cos(0.6);
      const ell1 = Math.hypot(rx1 / 0.85, ry1 / 0.32);
      if (Math.abs(ell1 - 1) < 0.08) intensity = Math.max(intensity, 0.78);

      const rx2 = nx * Math.cos(-0.6) - ny * Math.sin(-0.6);
      const ry2 = nx * Math.sin(-0.6) + ny * Math.cos(-0.6);
      const ell2 = Math.hypot(rx2 / 0.85, ry2 / 0.32);
      if (Math.abs(ell2 - 1) < 0.08) intensity = Math.max(intensity, 0.78);

      // Sharp 4-point celestial starburst in the center
      const starCross =
        Math.exp(-Math.abs(nx) * 14 - Math.abs(ny) * 2.2) +
        Math.exp(-Math.abs(ny) * 14 - Math.abs(nx) * 2.2);
      const starCore = Math.exp(-r * 3.8) * 1.15;
      const starRays = Math.pow(Math.abs(Math.cos(angle * 4)), 10) * Math.exp(-r * 2.2) * 0.7;
      intensity = Math.max(intensity, starCross * 0.95, starCore, starRays);

      // Gentle ASCII water ripples near the bottom
      if (ny > 0.48 && ny < 0.88 && Math.abs(nx) < 0.82) {
        const wave = Math.sin(nx * 14 + ny * 8) * 0.5 + 0.5;
        if (wave > 0.72) intensity = Math.max(intensity, 0.55);
      }

      // Corner sparkle accents
      if (
        (Math.abs(nx) > 0.72 && Math.abs(ny) > 0.72 && Math.abs(Math.abs(nx) - Math.abs(ny)) < 0.07)
      ) {
        intensity = Math.max(intensity, 0.65);
      }

      const clamped = Math.min(1, Math.max(0, intensity));
      const idx = Math.floor(clamped * (RAMP.length - 1));
      row += RAMP[idx];
    }
    lines.push(row);
  }
  return lines.join('\n');
}

// High-resolution procedural ASCII halftone renderer for each card's emblem
function buildHighResCardFront(symbol: string, seedStr: string, cols: number, rows: number): string {
  if (typeof document === 'undefined') return '';

  const off = document.createElement('canvas');
  off.width = cols;
  off.height = rows;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return '';

  ctx.clearRect(0, 0, cols, rows);

  // Subtle decorative ASCII halo/petals seeded by cardId
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
  }
  const ringStyle = Math.abs(hash) % 3;

  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (ringStyle === 0) {
    ctx.ellipse(cols / 2, rows / 2, cols * 0.44, rows * 0.42, 0, 0, Math.PI * 2);
  } else if (ringStyle === 1) {
    ctx.ellipse(cols / 2, rows / 2, cols * 0.46, rows * 0.34, 0.35, 0, Math.PI * 2);
  } else {
    ctx.moveTo(cols / 2, 1);
    ctx.lineTo(cols - 2, rows / 2);
    ctx.lineTo(cols / 2, rows - 2);
    ctx.lineTo(2, rows / 2);
    ctx.closePath();
  }
  ctx.stroke();

  // Render the card's silhouette at high pixel density, then convert EVERY pixel to dense ASCII chars
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = Math.floor(Math.min(cols * 0.66, rows * 0.78));
  ctx.font = `700 ${fontSize}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
  ctx.fillText(symbol, cols / 2, rows / 2 + 1);

  const data = ctx.getImageData(0, 0, cols, rows).data;
  const lines: string[] = [];

  for (let y = 0; y < rows; y++) {
    let line = '';
    for (let x = 0; x < cols; x++) {
      const idx = (y * cols + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3] / 255;

      if (a < 0.08) {
        line += ' ';
        continue;
      }

      // Combine luminance + alpha for rich multi-tone ASCII halftone shading
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const tone = Math.min(1, Math.max(0.18, (0.35 + lum * 0.65) * a));
      const cIdx = Math.min(RAMP.length - 1, Math.floor(tone * (RAMP.length - 1)));
      line += RAMP[cIdx];
    }
    lines.push(line);
  }

  return lines.join('\n');
}

export const AsciiCardGraphic = memo(function AsciiCardGraphic({
  variant,
  cardId = 'oracle',
  symbol = '✦',
  theme,
  size = 'md',
}: AsciiCardGraphicProps) {
  const art = useMemo(() => {
    if (variant === 'back') {
      const cols = size === 'md' ? 38 : 28;
      const rows = size === 'md' ? 34 : 24;
      return buildHighResCardBack(cols, rows);
    }
    const cols = size === 'md' ? 34 : size === 'sm' ? 26 : 24;
    const rows = size === 'md' ? 22 : size === 'sm' ? 16 : 15;
    return buildHighResCardFront(symbol, cardId, cols, rows);
  }, [variant, cardId, symbol, size]);

  const textSize =
    variant === 'back'
      ? size === 'md'
        ? 'text-[5.5px] leading-[1.02]'
        : 'text-[4.6px] leading-[1.02]'
      : size === 'md'
        ? 'text-[5.6px] leading-[1.0]'
        : size === 'sm'
          ? 'text-[4.8px] leading-[1.0]'
          : 'text-[4.5px] leading-[1.0]';

  const colorClass =
    variant === 'back'
      ? theme === 'moonlit'
        ? 'text-[#6ef2e8]'
        : 'text-amber-100'
      : theme === 'moonlit'
        ? 'text-[#6ef2e8]'
        : 'text-[#223699]';

  return (
    <pre
      className={`select-none whitespace-pre font-mono font-semibold tracking-tight ${textSize} ${colorClass}`}
      aria-hidden="true"
    >
      {art}
    </pre>
  );
});
