import { memo, useEffect, useRef } from 'react';
import type { ThemeMode } from '../types/oracle';

interface KoiPondCanvasProps {
  theme: ThemeMode;
  asciiMode: boolean;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  golden?: boolean;
}

interface Koi {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  speed: number;
  size: number;
  phase: number;
  hue: 'goldfish' | 'calico' | 'pearl';
  spineX: Float32Array;
  spineY: Float32Array;
}

interface LotusPad {
  nx: number; // normalized viewport x
  ny: number; // normalized viewport y
  radius: number;
  rot: number;
  hasBloom: boolean;
  bobPhase: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  asciiChar: string;
}

const SEGMENTS = 9;

const LOTUS_PADS: LotusPad[] = [
  { nx: 0.08, ny: 0.22, radius: 26, rot: 0.4, hasBloom: true, bobPhase: 0 },
  { nx: 0.13, ny: 0.27, radius: 18, rot: 2.1, hasBloom: false, bobPhase: 1.4 },
  { nx: 0.91, ny: 0.2, radius: 24, rot: 3.6, hasBloom: true, bobPhase: 2.2 },
  { nx: 0.09, ny: 0.78, radius: 28, rot: 1.2, hasBloom: true, bobPhase: 3.5 },
  { nx: 0.89, ny: 0.77, radius: 25, rot: 4.9, hasBloom: true, bobPhase: 4.7 },
  { nx: 0.84, ny: 0.83, radius: 17, rot: 0.9, hasBloom: false, bobPhase: 5.4 },
];

function createKoi(w: number, h: number, idx: number): Koi {
  const x = Math.random() * w;
  const y = Math.random() * h;
  const angle = Math.random() * Math.PI * 2;
  const speed = 0.72 + Math.random() * 0.5;
  const spineX = new Float32Array(SEGMENTS);
  const spineY = new Float32Array(SEGMENTS);
  for (let i = 0; i < SEGMENTS; i++) {
    spineX[i] = x - Math.cos(angle) * i * 6;
    spineY[i] = y - Math.sin(angle) * i * 6;
  }
  const hues: Koi['hue'][] = ['goldfish', 'calico', 'pearl'];
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    angle,
    speed,
    size: 7.5 + (idx % 3) * 2.1,
    phase: Math.random() * Math.PI * 2,
    hue: hues[idx % hues.length],
    spineX,
    spineY,
  };
}

function createPetal(w: number, h: number, idx: number): Petal {
  const chars = ['*', '+', '.', '~', 'o'];
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    vx: 0.16 + Math.random() * 0.24,
    vy: 0.14 + Math.random() * 0.22,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 0.015,
    size: 3.5 + (idx % 3) * 1.4,
    asciiChar: chars[idx % chars.length],
  };
}

export const KoiPondCanvas = memo(function KoiPondCanvas({
  theme,
  asciiMode,
}: KoiPondCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme);
  const asciiRef = useRef(asciiMode);

  themeRef.current = theme;
  asciiRef.current = asciiMode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const koiList: Koi[] = Array.from({ length: 6 }, (_, i) => createKoi(width, height, i));
    const petals: Petal[] = Array.from({ length: 12 }, (_, i) => createPetal(width, height, i));
    const ripples: Ripple[] = [];

    let target: { x: number; y: number; until: number } | null = null;
    let lastTrailTime = 0;
    let lastFrame = 0;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const spawnRipple = (x: number, y: number, golden = false) => {
      if (ripples.length > 14) ripples.shift();
      ripples.push({
        x,
        y,
        r: 4,
        maxR: golden ? 150 : 90,
        alpha: golden ? 0.78 : 0.45,
        golden,
      });
      target = { x, y, until: performance.now() + (golden ? 4500 : 2800) };
    };

    const onPointerDown = (e: PointerEvent) => {
      spawnRipple(e.clientX, e.clientY, false);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (motionQuery.matches) return;
      const now = performance.now();
      if (now - lastTrailTime > 260) {
        lastTrailTime = now;
        if (ripples.length < 10) {
          ripples.push({
            x: e.clientX,
            y: e.clientY,
            r: 2,
            maxR: 38,
            alpha: 0.22,
          });
        }
      }
    };

    const onOracleRipple = (e: Event) => {
      const detail = (e as CustomEvent<{ x?: number; y?: number }>).detail;
      const rx = detail?.x ?? width * 0.5;
      const ry = detail?.y ?? height * 0.48;
      spawnRipple(rx, ry, true);
      window.setTimeout(() => spawnRipple(rx, ry, true), 200);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('oracle:ripple', onOracleRipple);

    const drawLotusOrganic = (pad: LotusPad, tSec: number, isDusk: boolean) => {
      const px = pad.nx * width + Math.sin(tSec * 0.6 + pad.bobPhase) * 3;
      const py = pad.ny * height + Math.cos(tSec * 0.5 + pad.bobPhase) * 2.5;
      const r = pad.radius;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(pad.rot + Math.sin(tSec * 0.4 + pad.bobPhase) * 0.05);

      // Lily pad with classic V-notch
      ctx.fillStyle = isDusk ? 'rgba(98, 126, 98, 0.34)' : 'rgba(128, 166, 122, 0.32)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, 0.28, Math.PI * 2 - 0.28);
      ctx.closePath();
      ctx.fill();

      // Subtle pad veins
      ctx.strokeStyle = isDusk ? 'rgba(170, 200, 160, 0.16)' : 'rgba(84, 120, 80, 0.16)';
      ctx.lineWidth = 0.8;
      for (let v = 0; v < 5; v++) {
        const a = 0.6 + v * 1.05;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82);
        ctx.stroke();
      }

      // Blooming sacred lotus flower on top
      if (pad.hasBloom) {
        const petalCount = 7;
        const pLen = r * 0.56;
        ctx.fillStyle = isDusk ? 'rgba(244, 182, 186, 0.58)' : 'rgba(248, 196, 202, 0.65)';
        for (let i = 0; i < petalCount; i++) {
          const a = (i / petalCount) * Math.PI * 2;
          ctx.save();
          ctx.rotate(a);
          ctx.beginPath();
          ctx.ellipse(pLen * 0.52, 0, pLen * 0.55, pLen * 0.24, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        // Warm golden temple stamen center
        ctx.fillStyle = isDusk ? 'rgba(250, 204, 120, 0.8)' : 'rgba(226, 174, 82, 0.75)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawLotusAscii = (pad: LotusPad, tSec: number, isDusk: boolean) => {
      const px = pad.nx * width + Math.sin(tSec * 0.6 + pad.bobPhase) * 3;
      const py = pad.ny * height + Math.cos(tSec * 0.5 + pad.bobPhase) * 2.5;

      ctx.save();
      ctx.translate(px, py);
      ctx.font = '600 9px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (pad.hasBloom) {
        ctx.fillStyle = isDusk ? 'rgba(244, 188, 152, 0.72)' : 'rgba(156, 68, 86, 0.56)';
        ctx.fillText('\\(|)/', 0, -9);
        ctx.fillStyle = isDusk ? 'rgba(248, 212, 140, 0.78)' : 'rgba(34, 54, 153, 0.55)';
        ctx.fillText('-(*)-', 0, 0);
      }
      ctx.fillStyle = isDusk ? 'rgba(152, 194, 150, 0.55)' : 'rgba(66, 114, 78, 0.5)';
      ctx.fillText('(====)', 0, 10);
      ctx.restore();
    };

    const drawKoiOrganic = (k: Koi, isDusk: boolean) => {
      const baseColor =
        k.hue === 'goldfish'
          ? isDusk
            ? 'rgba(248, 156, 108, 0.58)'
            : 'rgba(232, 118, 72, 0.48)'
          : k.hue === 'calico'
            ? isDusk
              ? 'rgba(246, 204, 160, 0.48)'
              : 'rgba(218, 152, 92, 0.42)'
            : isDusk
              ? 'rgba(232, 178, 198, 0.46)'
              : 'rgba(135, 168, 212, 0.42)';

      // Soft shadow beneath koi (zero shadowBlur cost)
      ctx.fillStyle = isDusk ? 'rgba(14, 8, 12, 0.28)' : 'rgba(92, 66, 46, 0.08)';
      ctx.beginPath();
      ctx.ellipse(
        k.spineX[1] + 5,
        k.spineY[1] + 7,
        k.size * 1.4,
        k.size * 0.65,
        k.angle,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Pectoral fins
      const finAngle = Math.sin(k.phase * 1.4) * 0.22;
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.ellipse(
        k.spineX[2] + Math.cos(k.angle + 1.4) * (k.size * 0.8),
        k.spineY[2] + Math.sin(k.angle + 1.4) * (k.size * 0.8),
        k.size * 0.9,
        k.size * 0.32,
        k.angle + 0.9 + finAngle,
        0,
        Math.PI * 2
      );
      ctx.ellipse(
        k.spineX[2] + Math.cos(k.angle - 1.4) * (k.size * 0.8),
        k.spineY[2] + Math.sin(k.angle - 1.4) * (k.size * 0.8),
        k.size * 0.9,
        k.size * 0.32,
        k.angle - 0.9 - finAngle,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Articulated undulating spine segments
      for (let i = 0; i < SEGMENTS; i++) {
        const t = i / (SEGMENTS - 1);
        const radius = k.size * (1 - t * 0.82) * (i === 0 ? 0.88 : 1);
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.arc(k.spineX[i], k.spineY[i], Math.max(1.4, radius), 0, Math.PI * 2);
        ctx.fill();
      }

      // Flowing tail fin
      const tailX = k.spineX[SEGMENTS - 1];
      const tailY = k.spineY[SEGMENTS - 1];
      const tailDir = Math.atan2(
        tailY - k.spineY[SEGMENTS - 2],
        tailX - k.spineX[SEGMENTS - 2]
      );
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(
        tailX + Math.cos(tailDir + 0.45) * (k.size * 1.5),
        tailY + Math.sin(tailDir + 0.45) * (k.size * 1.5)
      );
      ctx.lineTo(
        tailX + Math.cos(tailDir - 0.45) * (k.size * 1.5),
        tailY + Math.sin(tailDir - 0.45) * (k.size * 1.5)
      );
      ctx.closePath();
      ctx.fill();
    };

    // ASCII koi: shaded glyphs laid along the IK spine so the body bends as it swims
    const KOI_BODY = ['@', '@', '#', '%', '*', '+', '=', ':', '~'];
    const drawKoiAscii = (k: Koi, isDusk: boolean) => {
      ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const body = isDusk ? 'rgba(246, 198, 138, 0.82)' : 'rgba(34, 54, 153, 0.68)';
      const accent = isDusk ? 'rgba(240, 160, 150, 0.85)' : 'rgba(196, 84, 60, 0.7)';

      // pectoral fins flick out to either side of the shoulders
      const flick = Math.sin(k.phase * 1.4) > 0;
      const fx = Math.cos(k.angle + Math.PI / 2) * k.size * 1.1;
      const fy = Math.sin(k.angle + Math.PI / 2) * k.size * 1.1;
      ctx.fillStyle = body;
      ctx.fillText(flick ? '/' : '-', k.spineX[2] + fx, k.spineY[2] + fy);
      ctx.fillText(flick ? '\\' : '-', k.spineX[2] - fx, k.spineY[2] - fy);

      for (let i = SEGMENTS - 1; i >= 0; i--) {
        ctx.fillStyle = k.hue === 'calico' && (i === 2 || i === 4) ? accent : body;
        ctx.fillText(KOI_BODY[i], k.spineX[i], k.spineY[i]);
      }

      // eye + forked tail
      ctx.fillStyle = accent;
      ctx.fillText('o', k.spineX[0] + Math.cos(k.angle) * 5, k.spineY[0] + Math.sin(k.angle) * 5);
      const tx = k.spineX[SEGMENTS - 1];
      const ty = k.spineY[SEGMENTS - 1];
      const td = Math.atan2(ty - k.spineY[SEGMENTS - 2], tx - k.spineX[SEGMENTS - 2]);
      ctx.fillStyle = body;
      ctx.fillText('<', tx + Math.cos(td + 0.5) * 7, ty + Math.sin(td + 0.5) * 7);
      ctx.fillText('<', tx + Math.cos(td - 0.5) * 7, ty + Math.sin(td - 0.5) * 7);
    };

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) {
        lastFrame = 0;
        return;
      }

      // Normalise motion to a 60fps step so 120/144Hz screens don't swim faster
      const rawStep = lastFrame ? (now - lastFrame) / 16.667 : 1;
      lastFrame = now;
      const step = Math.min(3, rawStep) * (motionQuery.matches ? 0.3 : 1);

      ctx.clearRect(0, 0, width, height);

      const tSec = now * 0.001;
      const isDusk = themeRef.current === 'moonlit';
      const isAscii = asciiRef.current;

      // 1. Draw floating sacred lotus pads & blooms
      for (let i = 0; i < LOTUS_PADS.length; i++) {
        if (isAscii) drawLotusAscii(LOTUS_PADS[i], tSec, isDusk);
        else drawLotusOrganic(LOTUS_PADS[i], tSec, isDusk);
      }

      // 2. Update & draw ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += (rp.golden ? 1.5 : 1.08) * step;
        rp.alpha *= Math.pow(0.972, step);

        if (rp.r >= rp.maxR || rp.alpha < 0.02) {
          ripples.splice(i, 1);
          continue;
        }

        if (isAscii) {
          // Expanding ring of real ASCII dots/characters!
          const count = Math.max(8, Math.floor(rp.r * 0.42));
          ctx.font = '600 9px "JetBrains Mono", ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = rp.golden
            ? isDusk
              ? `rgba(252, 211, 128, ${rp.alpha.toFixed(2)})`
              : `rgba(196, 118, 52, ${rp.alpha.toFixed(2)})`
            : isDusk
              ? `rgba(242, 184, 148, ${rp.alpha.toFixed(2)})`
              : `rgba(34, 54, 153, ${rp.alpha.toFixed(2)})`;
          const ch = rp.r < 28 ? 'o' : rp.r < 64 ? '·' : '.';
          for (let c = 0; c < count; c++) {
            const a = (c / count) * Math.PI * 2;
            ctx.fillText(ch, rp.x + Math.cos(a) * rp.r, rp.y + Math.sin(a) * rp.r);
          }
        } else {
          const stroke = rp.golden
            ? isDusk
              ? `rgba(252, 206, 128, ${rp.alpha.toFixed(2)})`
              : `rgba(212, 138, 62, ${rp.alpha.toFixed(2)})`
            : isDusk
              ? `rgba(242, 188, 158, ${rp.alpha.toFixed(2)})`
              : `rgba(180, 128, 86, ${rp.alpha.toFixed(2)})`;

          ctx.strokeStyle = stroke;
          ctx.lineWidth = rp.golden ? 1.6 : 1;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 3. Update & draw swimming koi
      const activeTarget = target && now < target.until ? target : null;

      for (let idx = 0; idx < koiList.length; idx++) {
        const k = koiList[idx];
        k.phase += 0.085 * k.speed * step;

        const fieldAngle =
          Math.sin(k.x * 0.0028 + now * 0.00025) * Math.cos(k.y * 0.0028) * Math.PI;
        let desiredAngle = k.angle + Math.sin(fieldAngle - k.angle) * 0.025 * step;

        if (activeTarget) {
          const dx = activeTarget.x - k.x;
          const dy = activeTarget.y - k.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 36 && dist < 440) {
            const toTarget = Math.atan2(dy, dx);
            let diff = toTarget - desiredAngle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            desiredAngle += diff * 0.035 * step;
          }
        }

        k.angle = desiredAngle + Math.sin(k.phase) * 0.022;
        k.vx = Math.cos(k.angle) * k.speed;
        k.vy = Math.sin(k.angle) * k.speed;
        k.x += k.vx * step;
        k.y += k.vy * step;

        const pad = 60;
        if (k.x < -pad) k.x = width + pad;
        if (k.x > width + pad) k.x = -pad;
        if (k.y < -pad) k.y = height + pad;
        if (k.y > height + pad) k.y = -pad;

        k.spineX[0] = k.x;
        k.spineY[0] = k.y;
        const segLen = k.size * 0.65;
        for (let s = 1; s < SEGMENTS; s++) {
          const dx = k.spineX[s] - k.spineX[s - 1];
          const dy = k.spineY[s] - k.spineY[s - 1];
          const d = Math.hypot(dx, dy) || 1;
          const wiggle = Math.sin(k.phase - s * 0.65) * 0.42;
          const nx = dx / d;
          const ny = dy / d;
          k.spineX[s] = k.spineX[s - 1] + nx * segLen - ny * wiggle;
          k.spineY[s] = k.spineY[s - 1] + ny * segLen + nx * wiggle;
        }

        if (isAscii) drawKoiAscii(k, isDusk);
        else drawKoiOrganic(k, isDusk);
      }

      // 4. Gently drifting lotus petals (or ASCII blossoms)
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.x += (p.vx + Math.sin(tSec * 0.8 + i) * 0.12) * step;
        p.y += p.vy * step;
        p.rot += p.vrot * step;

        if (p.x > width + 20) p.x = -20;
        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        }

        if (isAscii) {
          ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
          ctx.fillStyle = isDusk ? 'rgba(244, 186, 168, 0.55)' : 'rgba(156, 78, 96, 0.45)';
          ctx.fillText(p.asciiChar, p.x, p.y);
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = isDusk ? 'rgba(248, 196, 198, 0.46)' : 'rgba(242, 174, 186, 0.55)';
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('oracle:ripple', onOracleRipple);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[1] select-none"
      aria-hidden="true"
    />
  );
});
