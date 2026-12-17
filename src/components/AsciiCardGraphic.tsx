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

  const intensityAt = (x: number, y: number): number => {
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

    return Math.min(1, Math.max(0, intensity));
  };

  // 2x2 supersampling per character smooths the rings and starburst edges
  const offsets = [-0.25, 0.25];
  for (let y = 0; y < rows; y++) {
    let row = '';
    for (let x = 0; x < cols; x++) {
      let sum = 0;
      let peak = 0;
      for (const oy of offsets) {
        for (const ox of offsets) {
          const v = intensityAt(x + ox, y + oy);
          sum += v;
          if (v > peak) peak = v;
        }
      }
      // Blend peak + average: thin rings stay visible, edges get softer in-between glyphs
      const idx = Math.round((peak * 0.6 + (sum / 4) * 0.4) * (RAMP.length - 1));
      row += RAMP[idx];
    }
    lines.push(row);
  }
  return lines.join('\n');
}

// Long ramp (sparse -> dense) for smooth tonal steps at tiny font sizes
const FRONT_RAMP = " .'`^,:;!i><~+?]}1)|/tjxnuczXUJCLQ0OZmwqpdbkhao*#MW&8%B@";
// Monospace cells are ~0.6 as wide as they are tall; correct for it so emblems aren't stretched
const CELL_ASPECT = 0.6;
// Each character cell is sampled from an SxS block for anti-aliased edges
const SUPERSAMPLE = 4;

// High-resolution ASCII halftone renderer for each card's emblem
function buildHighResCardFront(symbol: string, seedStr: string, cols: number, rows: number): string {
  if (typeof document === 'undefined') return '';
  const S = SUPERSAMPLE;
  const W = cols * S;
  const H = rows * S;
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return '';

  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
  }
  const ringStyle = Math.abs(hash) % 3;

  // Frame ring (drawn in cell space so it hugs the card's window)
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = S * 0.9;
  ctx.beginPath();
  if (ringStyle === 0) {
    ctx.ellipse(W / 2, H / 2, W * 0.46, H * 0.44, 0, 0, Math.PI * 2);
  } else if (ringStyle === 1) {
    ctx.ellipse(W / 2, H / 2, W * 0.46, H * 0.38, 0.12, 0, Math.PI * 2);
  } else {
    ctx.moveTo(W / 2, S);
    ctx.lineTo(W - S * 2, H / 2);
    ctx.lineTo(W / 2, H - S);
    ctx.lineTo(S * 2, H / 2);
    ctx.closePath();
  }
  ctx.stroke();

  // Emblem, squashed vertically by the cell aspect so it reads true-to-shape as text
  ctx.save();
  ctx.translate(W / 2, H / 2 + S * 0.5);
  ctx.scale(1, CELL_ASPECT);
  const fontSize = Math.floor(Math.min(W * 0.6, (H * 0.78) / CELL_ASPECT));
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${fontSize}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
  ctx.fillText(symbol, 0, 0);
  ctx.restore();

  const data = ctx.getImageData(0, 0, W, H).data;
  const lines: string[] = [];
  const maxIdx = FRONT_RAMP.length - 1;
  const block = S * S;

  for (let y = 0; y < rows; y++) {
    let line = '';
    for (let x = 0; x < cols; x++) {
      let cover = 0;
      let lumSum = 0;
      for (let sy = 0; sy < S; sy++) {
        for (let sx = 0; sx < S; sx++) {
          const i = ((y * S + sy) * W + (x * S + sx)) * 4;
          const a = data[i + 3] / 255;
          cover += a;
          lumSum += a * ((0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255);
        }
      }
      const coverage = cover / block;
      if (coverage < 0.06) {
        line += ' ';
        continue;
      }
      const lum = cover > 0 ? lumSum / cover : 0;
      // Dense where the emblem is solid and bright; lighter glyphs trace soft edges
      const tone = Math.min(1, Math.max(0.12, coverage * (0.38 + lum * 0.62) * 1.08));
      line += FRONT_RAMP[Math.round(tone * maxIdx)];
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
