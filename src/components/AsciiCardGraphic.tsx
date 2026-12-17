import { memo, useMemo } from 'react';
import type { ThemeMode } from '../types/oracle';

interface AsciiCardGraphicProps {
  variant: 'back' | 'front';
  cardId?: string;
  symbol?: string;
  theme: ThemeMode;
  size?: 'md' | 'sm' | 'xs';
}

const RAMP = ' .,:;-~=+*!?#%@';

// Ultra-high-resolution procedural celestial starburst + lotus ripples for the card back
function buildHighResCardBack(cols: number, rows: number): string {
  const lines: string[] = [];
  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;

  for (let y = 0; y < rows; y++) {
    let row = '';
    for (let x = 0; x < cols; x++) {
      const nx = (x - cx) / (cols * 0.45);
      const ny = (y - cy) / (rows * 0.45);
      const r = Math.hypot(nx, ny);
      const angle = Math.atan2(ny, nx);

      let intensity = 0;

      // Double mandala halo rings
      if (Math.abs(r - 0.95) < 0.038) intensity = Math.max(intensity, 0.78);
      if (Math.abs(r - 0.84) < 0.022) intensity = Math.max(intensity, 0.48);

      // Twin tilted orbital ellipses
      const rx1 = nx * Math.cos(0.58) - ny * Math.sin(0.58);
      const ry1 = nx * Math.sin(0.58) + ny * Math.cos(0.58);
      const ell1 = Math.hypot(rx1 / 0.86, ry1 / 0.3);
      if (Math.abs(ell1 - 1) < 0.07) intensity = Math.max(intensity, 0.82);

      const rx2 = nx * Math.cos(-0.58) - ny * Math.sin(-0.58);
      const ry2 = nx * Math.sin(-0.58) + ny * Math.cos(-0.58);
      const ell2 = Math.hypot(rx2 / 0.86, ry2 / 0.3);
      if (Math.abs(ell2 - 1) < 0.07) intensity = Math.max(intensity, 0.82);

      // 8-ray celestial lotus starburst
      const starCross =
        Math.exp(-Math.abs(nx) * 16 - Math.abs(ny) * 2.1) +
        Math.exp(-Math.abs(ny) * 16 - Math.abs(nx) * 2.1);
      const starCore = Math.exp(-r * 4.0) * 1.15;
      const starRays = Math.pow(Math.abs(Math.cos(angle * 4)), 12) * Math.exp(-r * 2.1) * 0.78;
      intensity = Math.max(intensity, starCross * 0.96, starCore, starRays);

      // Gentle water ripples near bottom
      if (ny > 0.5 && ny < 0.88 && Math.abs(nx) < 0.84) {
        const wave = Math.sin(nx * 16 + ny * 9) * 0.5 + 0.5;
        if (wave > 0.72) intensity = Math.max(intensity, 0.56);
      }

      // Corner diamond filigree
      if (
        Math.abs(nx) > 0.72 &&
        Math.abs(ny) > 0.72 &&
        Math.abs(Math.abs(nx) - Math.abs(ny)) < 0.06
      ) {
        intensity = Math.max(intensity, 0.68);
      }

      const clamped = Math.min(1, Math.max(0, intensity));
      const idx = Math.floor(clamped * (RAMP.length - 1));
      row += RAMP[idx];
    }
    lines.push(row);
  }
  return lines.join('\n');
}

// Ultra-high-resolution procedural ASCII halftone renderer for each card's emblem
function buildHighResCardFront(symbol: string, seedStr: string, cols: number, rows: number): string {
  if (typeof document === 'undefined') return '';

  const off = document.createElement('canvas');
  off.width = cols;
  off.height = rows;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return '';

  ctx.clearRect(0, 0, cols, rows);

  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
  }
  const ringStyle = Math.abs(hash) % 3;

  ctx.strokeStyle = 'rgba(255,255,255,0.44)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (ringStyle === 0) {
    ctx.ellipse(cols / 2, rows / 2, cols * 0.45, rows * 0.43, 0, 0, Math.PI * 2);
  } else if (ringStyle === 1) {
    ctx.ellipse(cols / 2, rows / 2, cols * 0.46, rows * 0.36, 0.3, 0, Math.PI * 2);
  } else {
    ctx.moveTo(cols / 2, 1);
    ctx.lineTo(cols - 2, rows / 2);
    ctx.lineTo(cols / 2, rows - 2);
    ctx.lineTo(2, rows / 2);
    ctx.closePath();
  }
  ctx.stroke();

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

      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const tone = Math.min(1, Math.max(0.2, (0.32 + lum * 0.68) * a));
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
      const cols = size === 'md' ? 46 : 34;
      const rows = size === 'md' ? 40 : 28;
      return buildHighResCardBack(cols, rows);
    }
    const cols = size === 'md' ? 42 : size === 'sm' ? 32 : 28;
    const rows = size === 'md' ? 26 : size === 'sm' ? 20 : 18;
    return buildHighResCardFront(symbol, cardId, cols, rows);
  }, [variant, cardId, symbol, size]);

  const textSize =
    variant === 'back'
      ? size === 'md'
        ? 'text-[4.5px] leading-[1.0]'
        : 'text-[3.8px] leading-[1.0]'
      : size === 'md'
        ? 'text-[4.6px] leading-[0.98]'
        : size === 'sm'
          ? 'text-[4.0px] leading-[0.98]'
          : 'text-[3.8px] leading-[0.98]';

  const colorClass =
    variant === 'back'
      ? theme === 'moonlit'
        ? 'text-amber-200'
        : 'text-amber-100'
      : theme === 'moonlit'
        ? 'text-amber-200'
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
