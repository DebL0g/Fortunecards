import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';

/* -------------------------------------------------------------------------- */
/* 1. TOGGLE TO SQUASH — Elastic pill switch with press & flight squash       */
/* -------------------------------------------------------------------------- */
interface SquashToggleProps {
  checked: boolean;
  onChange: () => void;
  label: string;
  activeColorClass?: string;
  inactiveColorClass?: string;
  leftGlyph?: React.ReactNode;
  rightGlyph?: React.ReactNode;
  title?: string;
}

export function SquashToggle({
  checked,
  onChange,
  label,
  activeColorClass = 'bg-[#39c5bb]/30 border-[#39c5bb]/70',
  inactiveColorClass = 'bg-black/5 border-amber-900/15 dark:bg-white/10 dark:border-purple-300/20',
  leftGlyph,
  rightGlyph,
  title,
}: SquashToggleProps) {
  const [pressing, setPressing] = useState(false);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={title ?? label}
      onClick={onChange}
      onPointerDown={() => setPressing(true)}
      onPointerUp={() => setPressing(false)}
      onPointerLeave={() => setPressing(false)}
      className="group inline-flex cursor-pointer items-center gap-1.5 select-none"
    >
      <span className="hidden text-[11px] font-semibold opacity-80 xl:inline">{label}</span>
      <motion.span
        animate={{
          scaleX: pressing ? 1.12 : 1,
          scaleY: pressing ? 0.88 : 1,
        }}
        transition={{ type: 'spring', stiffness: 520, damping: 24 }}
        className={`relative flex h-6 w-11 items-center rounded-full border p-0.5 transition-colors duration-200 ${
          checked ? activeColorClass : inactiveColorClass
        }`}
      >
        {/* Background hint glyphs */}
        <span className="pointer-events-none flex w-full items-center justify-between px-1 text-[9px] opacity-60">
          <span>{leftGlyph}</span>
          <span>{rightGlyph}</span>
        </span>

        {/* Elastic squashing thumb */}
        <motion.span
          layout
          animate={{
            x: checked ? 18 : 0,
            width: pressing ? 22 : 18,
            scaleY: pressing ? 0.82 : 1,
          }}
          transition={{
            type: 'spring',
            stiffness: 560,
            damping: 26,
            mass: 0.7,
          }}
          className={`absolute left-0.5 h-[18px] rounded-full shadow-sm ${
            checked
              ? 'bg-[#39c5bb] shadow-[#39c5bb]/40'
              : 'bg-[#b57452] dark:bg-amber-200'
          }`}
        />
      </motion.span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. MAGNETIC BUTTON — Cursor-attracted spring physics + inner parallax      */
/* -------------------------------------------------------------------------- */
interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  strength?: number;
  title?: string;
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  onClick,
  disabled = false,
  className = '',
  style,
  strength = 0.28,
  title,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness: 320, damping: 18, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 320, damping: 18, mass: 0.5 });

  // Inner content moves slightly more for a tactile 3D magnetic feel
  const innerX = useTransform(x, (v) => v * 0.35);
  const innerY = useTransform(y, (v) => v * 0.35);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      rawX.set(Math.max(-14, Math.min(14, dx * strength)));
      rawY.set(Math.max(-10, Math.min(10, dy * strength)));
    },
    [disabled, strength, rawX, rawY]
  );

  const handleMouseLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x, y, ...style }}
      whileTap={disabled ? undefined : { scaleX: 1.05, scaleY: 0.93 }}
      transition={{ type: 'spring', stiffness: 450, damping: 24 }}
      className={`will-change-transform ${className}`}
    >
      <motion.span
        style={{ x: innerX, y: innerY }}
        className="inline-flex items-center justify-center gap-1.5"
      >
        {children}
      </motion.span>
    </motion.button>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. TAP PILL GLIDE — Sliding spring indicator with press-squash feedback    */
/* -------------------------------------------------------------------------- */
export interface PillOption<T extends string> {
  id: T;
  label: string;
  prefix?: React.ReactNode;
  badge?: string;
}

interface TapPillGlideProps<T extends string> {
  options: PillOption<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
  pillClassName: string;
  activeTextClass?: string;
  inactiveTextClass?: string;
  compact?: boolean;
}

export function TapPillGlide<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  pillClassName,
  activeTextClass = 'font-bold',
  inactiveTextClass = 'opacity-75 hover:opacity-100',
  compact = false,
}: TapPillGlideProps<T>) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1">
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <motion.button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            whileTap={{ scaleX: 1.09, scaleY: 0.9 }}
            transition={{ type: 'spring', stiffness: 520, damping: 26 }}
            className={`relative flex cursor-pointer items-center gap-1.5 rounded-full transition-colors ${
              compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
            } ${active ? activeTextClass : inactiveTextClass}`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{
                  type: 'spring',
                  stiffness: 420,
                  damping: 29,
                  mass: 0.75,
                }}
                className={`absolute inset-0 -z-10 rounded-full ${pillClassName}`}
              />
            )}
            {opt.prefix}
            <span>{opt.label}</span>
            {opt.badge && (
              <span className="rounded-full bg-current/10 px-1.5 py-0.5 text-[9px] font-bold leading-none">
                {opt.badge}
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. VELOCITY TILT — Cursor sweep velocity + position 3D momentum tilt       */
/* -------------------------------------------------------------------------- */
interface VelocityTiltProps {
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  maxTilt?: number;
}

export function VelocityTilt({
  children,
  className = '',
  disabled = false,
  maxTilt = 14,
}: VelocityTiltProps) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const posTiltX = useMotionValue(0);
  const posTiltY = useMotionValue(0);

  // Measure real-time cursor velocity in px/sec
  const velX = useVelocity(pointerX);
  const velY = useVelocity(pointerY);

  // Convert velocity into extra dynamic lean + slight Z twist
  const velTiltY = useTransform(velX, [-1600, 0, 1600], [-10, 0, 10]);
  const velTiltX = useTransform(velY, [-1600, 0, 1600], [8, 0, -8]);
  const velTwistZ = useTransform(velX, [-1800, 0, 1800], [-3.5, 0, 3.5]);

  const combinedX = useTransform([posTiltX, velTiltX], ([p, v]: number[]) =>
    Math.max(-maxTilt, Math.min(maxTilt, p + v))
  );
  const combinedY = useTransform([posTiltY, velTiltY], ([p, v]: number[]) =>
    Math.max(-maxTilt, Math.min(maxTilt, p + v))
  );

  const smoothRotateX = useSpring(combinedX, { stiffness: 210, damping: 18, mass: 0.65 });
  const smoothRotateY = useSpring(combinedY, { stiffness: 210, damping: 18, mass: 0.65 });
  const smoothRotateZ = useSpring(velTwistZ, { stiffness: 240, damping: 20, mass: 0.6 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (disabled) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      pointerX.set(e.clientX);
      pointerY.set(e.clientY);
      posTiltX.set(-py * 11);
      posTiltY.set(px * 11);
    },
    [disabled, pointerX, pointerY, posTiltX, posTiltY]
  );

  const handleMouseLeave = useCallback(() => {
    posTiltX.set(0);
    posTiltY.set(0);
  }, [posTiltX, posTiltY]);

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`perspective-1200 ${className}`}
    >
      <motion.div
        style={{
          rotateX: smoothRotateX,
          rotateY: smoothRotateY,
          rotateZ: smoothRotateZ,
        }}
        className="preserve-3d h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. SKELETON HANDOFF — Smooth morph from shimmer skeleton to live content   */
/* -------------------------------------------------------------------------- */
interface SkeletonHandoffProps {
  loading: boolean;
  skeleton: React.ReactNode;
  children: React.ReactNode;
  contentKey: string;
}

export function SkeletonHandoff({
  loading,
  skeleton,
  children,
  contentKey,
}: SkeletonHandoffProps) {
  return (
    <AnimatePresence mode="wait">
      {loading ? (
        <motion.div
          key="skeleton"
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.015, filter: 'blur(4px)' }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          {skeleton}
        </motion.div>
      ) : (
        <motion.div
          key={contentKey}
          initial={{ opacity: 0, y: 8, scale: 0.985, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -6, scale: 0.99 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. ORIGIN-AWARE MENU — Scales & blooms directly from its trigger's corner  */
/* -------------------------------------------------------------------------- */
export interface OriginMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  icon?: React.ReactNode;
  onSelect: () => void;
}

interface OriginAwareMenuProps {
  trigger: React.ReactNode;
  items: OriginMenuItem[];
  title?: string;
  align?: 'left' | 'right';
  direction?: 'down' | 'up';
  themeClass?: string;
}

export function OriginAwareMenu({
  trigger,
  items,
  title = 'Quick Actions',
  align = 'right',
  direction = 'down',
  themeClass = '',
}: OriginAwareMenuProps) {
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState<string>('top right');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const horiz = rect.left > window.innerWidth / 2 || align === 'right' ? 'right' : 'left';
    const vert = direction === 'up' || rect.bottom > window.innerHeight - 240 ? 'bottom' : 'top';
    setOrigin(`${vert} ${horiz}`);
  }, [open, align, direction]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const posClasses = `${direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'} ${
    align === 'right' ? 'right-0' : 'left-0'
  }`;

  return (
    <div ref={containerRef} className="relative inline-block">
      <motion.button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        whileTap={{ scale: 0.92 }}
        aria-expanded={open}
        aria-haspopup="menu"
        className="cursor-pointer"
      >
        {trigger}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, scale: 0.65, filter: 'blur(6px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.72, filter: 'blur(4px)' }}
            transition={{ type: 'spring', stiffness: 460, damping: 28, mass: 0.7 }}
            style={{ transformOrigin: origin }}
            className={`oracle-glass-strong absolute z-50 w-56 overflow-hidden rounded-2xl p-1.5 shadow-2xl ${posClasses} ${themeClass}`}
          >
            <div className="flex items-center justify-between px-2.5 py-1.5 text-[10px] font-bold tracking-[0.2em] uppercase opacity-60">
              <span>{title}</span>
              <span className="font-mono text-[9px]">ESC</span>
            </div>
            <div className="flex flex-col gap-0.5">
              {items.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  initial={{ opacity: 0, x: align === 'right' ? 8 : -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.028, duration: 0.18 }}
                  onClick={() => {
                    item.onSelect();
                    setOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors hover:bg-amber-500/15"
                >
                  <span className="flex items-center gap-2">
                    {item.icon && <span className="opacity-80">{item.icon}</span>}
                    <span>{item.label}</span>
                  </span>
                  {item.shortcut && (
                    <kbd className="rounded-md border border-current/20 px-1.5 py-0.5 font-mono text-[9px] opacity-65">
                      {item.shortcut}
                    </kbd>
                  )}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
