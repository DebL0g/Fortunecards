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

const SEGMENTS = 9;

function createKoi(w: number, h: number, idx: number): Koi {
  const x = Math.random() * w;
  const y = Math.random() * h;
  const angle = Math.random() * Math.PI * 2;
  const speed = 0.75 + Math.random() * 0.55;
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
    size: 7.5 + (idx % 3) * 2.2,
    phase: Math.random() * Math.PI * 2,
    hue: hues[idx % hues.length],
    spineX,
    spineY,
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
    const ripples: Ripple[] = [];

    let target: { x: number; y: number; until: number } | null = null;
    let lastTrailTime = 0;

    const spawnRipple = (x: number, y: number, golden = false) => {
      if (ripples.length > 14) ripples.shift();
      ripples.push({
        x,
        y,
        r: 4,
        maxR: golden ? 135 : 88,
        alpha: golden ? 0.72 : 0.45,
        golden,
      });
      target = { x, y, until: performance.now() + (golden ? 4200 : 2800) };
    };

    const onPointerDown = (e: PointerEvent) => {
      // Spawn a pond ripple on any click anywhere!
      spawnRipple(e.clientX, e.clientY, false);
    };

    const onPointerMove = (e: PointerEvent) => {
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
      window.setTimeout(() => spawnRipple(rx, ry, true), 180);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('oracle:ripple', onOracleRipple);

    const drawKoiOrganic = (k: Koi, isMoonlit: boolean) => {
      const baseColor =
        k.hue === 'goldfish'
          ? isMoonlit
            ? 'rgba(244, 146, 108, 0.52)'
            : 'rgba(232, 118, 72, 0.46)'
          : k.hue === 'calico'
            ? isMoonlit
              ? 'rgba(230, 198, 255, 0.44)'
              : 'rgba(218, 152, 92, 0.42)'
            : isMoonlit
              ? 'rgba(130, 224, 218, 0.46)'
              : 'rgba(135, 168, 212, 0.42)';

      // Soft shadow beneath koi (zero shadowBlur cost — just offset ellipse)
      ctx.fillStyle = isMoonlit ? 'rgba(6, 5, 18, 0.28)' : 'rgba(92, 66, 46, 0.08)';
      ctx.beginPath();
      ctx.ellipse(k.spineX[1] + 5, k.spineY[1] + 7, k.size * 1.4, k.size * 0.65, k.angle, 0, Math.PI * 2);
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

    const drawKoiAscii = (k: Koi, isMoonlit: boolean) => {
      ctx.save();
      ctx.translate(k.x, k.y);
      ctx.rotate(k.angle);
      ctx.font = '700 11px "JetBrains Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isMoonlit ? 'rgba(110, 242, 232, 0.72)' : 'rgba(34, 54, 153, 0.58)';
      ctx.fillText('><(((º>', 0, 0);
      ctx.restore();
    };

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) return;

      ctx.clearRect(0, 0, width, height);

      const isMoonlit = themeRef.current === 'moonlit';
      const isAscii = asciiRef.current;

      // 1. Update & draw ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += rp.golden ? 1.55 : 1.1;
        rp.alpha *= 0.972;

        if (rp.r >= rp.maxR || rp.alpha < 0.02) {
          ripples.splice(i, 1);
          continue;
        }

        const stroke = rp.golden
          ? isMoonlit
            ? `rgba(252, 211, 77, ${rp.alpha.toFixed(2)})`
            : `rgba(212, 138, 62, ${rp.alpha.toFixed(2)})`
          : isAscii
            ? isMoonlit
              ? `rgba(57, 197, 187, ${rp.alpha.toFixed(2)})`
              : `rgba(34, 54, 153, ${rp.alpha.toFixed(2)})`
            : isMoonlit
              ? `rgba(216, 180, 254, ${rp.alpha.toFixed(2)})`
              : `rgba(180, 128, 86, ${rp.alpha.toFixed(2)})`;

        ctx.strokeStyle = stroke;
        ctx.lineWidth = rp.golden ? 1.6 : 1;
        if (isAscii) ctx.setLineDash([4, 4]);
        else ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // 2. Update & draw swimming koi
      const activeTarget = target && now < target.until ? target : null;

      for (let idx = 0; idx < koiList.length; idx++) {
        const k = koiList[idx];
        k.phase += 0.085 * k.speed;

        // Subtle trigonometric flow field steering
        const fieldAngle =
          Math.sin(k.x * 0.0028 + now * 0.00025) * Math.cos(k.y * 0.0028) * Math.PI;
        let desiredAngle = k.angle + Math.sin(fieldAngle - k.angle) * 0.025;

        // Steer gently toward recent click/wish ripple!
        if (activeTarget) {
          const dx = activeTarget.x - k.x;
          const dy = activeTarget.y - k.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 36 && dist < 440) {
            const toTarget = Math.atan2(dy, dx);
            let diff = toTarget - desiredAngle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            desiredAngle += diff * 0.035;
          }
        }

        // Gentle swim wiggle
        k.angle = desiredAngle + Math.sin(k.phase) * 0.022;
        k.vx = Math.cos(k.angle) * k.speed;
        k.vy = Math.sin(k.angle) * k.speed;
        k.x += k.vx;
        k.y += k.vy;

        // Soft wrap around viewport edges
        const pad = 60;
        if (k.x < -pad) k.x = width + pad;
        if (k.x > width + pad) k.x = -pad;
        if (k.y < -pad) k.y = height + pad;
        if (k.y > height + pad) k.y = -pad;

        // Inverse-kinematics spine follow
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

        if (isAscii) {
          drawKoiAscii(k, isMoonlit);
        } else {
          drawKoiOrganic(k, isMoonlit);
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
