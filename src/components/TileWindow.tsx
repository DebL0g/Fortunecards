import { motion } from 'framer-motion';
import type { ThemeMode } from '../types/oracle';

interface TileWindowProps {
  title: string;
  badge?: string;
  theme: ThemeMode;
  asciiMode?: boolean;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
  delay?: number;
}

export function TileWindow({
  title,
  badge,
  theme,
  asciiMode = false,
  className = '',
  bodyClassName = '',
  children,
  delay = 0,
}: TileWindowProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`oracle-glass-strong hypr-tile flex flex-col overflow-hidden rounded-[22px] transition-colors ${className}`}
    >
      {/* Hyprland / unixporn window titlebar */}
      <div
        className={`flex items-center justify-between border-b px-4 py-2 text-[10px] font-semibold tracking-wider ${
          theme === 'moonlit'
            ? 'border-purple-300/15 bg-white/[0.03] text-purple-200/75'
            : 'border-amber-900/10 bg-amber-900/[0.03] text-[#7a5c49]'
        }`}
      >
        <div className="flex items-center gap-2">
          {asciiMode ? (
            <span className="font-mono text-[10px] opacity-75">[o]</span>
          ) : (
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-rose-400/80" />
              <span className="h-2 w-2 rounded-full bg-amber-400/80" />
              <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
            </span>
          )}
          <span className="font-mono lowercase opacity-90">{title}</span>
        </div>

        {badge && (
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
              asciiMode
                ? theme === 'moonlit'
                  ? 'bg-amber-300/20 text-amber-200'
                  : 'bg-[#223699]/12 text-[#223699]'
                : theme === 'moonlit'
                  ? 'bg-amber-200/15 text-amber-200'
                  : 'bg-amber-900/10 text-amber-900'
            }`}
          >
            {badge}
          </span>
        )}
      </div>

      {/* Tile body */}
      <div className={`flex-1 ${bodyClassName}`}>{children}</div>
    </motion.div>
  );
}
