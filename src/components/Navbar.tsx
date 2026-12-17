import { useEffect, useState } from 'react';
import {
  BookHeart,
  Command,
  Grid2x2,
  Layers,
  Moon,
  Sparkles,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ActiveTab, ThemeMode } from '../types/oracle';
import {
  OriginAwareMenu,
  SquashToggle,
  TapPillGlide,
  type OriginMenuItem,
  type PillOption,
} from './motion/TactilePrimitives';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  asciiMode: boolean;
  onToggleAscii: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  discoveredCount: number;
  totalCards: number;
  journalCount: number;
}

export function Navbar({
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  asciiMode,
  onToggleAscii,
  soundEnabled,
  onToggleSound,
  discoveredCount,
  totalCards,
  journalCount,
}: NavbarProps) {
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  const workspaceOptions: PillOption<ActiveTab>[] = [
    {
      id: 'draw',
      label: '1:draw',
      prefix: asciiMode ? (
        <span className="font-mono text-[10px]">[*]</span>
      ) : (
        <Sparkles className="h-3 w-3" />
      ),
    },
    {
      id: 'spread',
      label: '2:spread',
      prefix: asciiMode ? (
        <span className="font-mono text-[10px]">[|||]</span>
      ) : (
        <Layers className="h-3 w-3" />
      ),
    },
    {
      id: 'gallery',
      label: '3:deck',
      prefix: asciiMode ? (
        <span className="font-mono text-[10px]">[###]</span>
      ) : (
        <Grid2x2 className="h-3 w-3" />
      ),
      badge: `${discoveredCount}/${totalCards}`,
    },
    {
      id: 'journal',
      label: '4:log',
      prefix: asciiMode ? (
        <span className="font-mono text-[10px]">[=]</span>
      ) : (
        <BookHeart className="h-3 w-3" />
      ),
      badge: journalCount > 0 ? String(journalCount) : undefined,
    },
  ];

  const menuItems: OriginMenuItem[] = [
    {
      id: 'ws-draw',
      label: 'Workspace 1 · Draw',
      shortcut: '1',
      icon: asciiMode ? <span className="font-mono">[*]</span> : <Sparkles className="h-3.5 w-3.5" />,
      onSelect: () => onTabChange('draw'),
    },
    {
      id: 'ws-spread',
      label: 'Workspace 2 · 3-Card Spread',
      shortcut: '2',
      icon: asciiMode ? <span className="font-mono">[|||]</span> : <Layers className="h-3.5 w-3.5" />,
      onSelect: () => onTabChange('spread'),
    },
    {
      id: 'ws-deck',
      label: 'Workspace 3 · Grimoire',
      shortcut: '3',
      icon: asciiMode ? <span className="font-mono">[###]</span> : <Grid2x2 className="h-3.5 w-3.5" />,
      onSelect: () => onTabChange('gallery'),
    },
    {
      id: 'ws-log',
      label: 'Workspace 4 · Journal',
      shortcut: '4',
      icon: asciiMode ? <span className="font-mono">[=]</span> : <BookHeart className="h-3.5 w-3.5" />,
      onSelect: () => onTabChange('journal'),
    },
    {
      id: 'toggle-ascii',
      label: asciiMode ? 'Disable ASCII Mode' : 'Enable ASCII Mode',
      shortcut: 'A',
      icon: asciiMode ? <span className="font-mono">&gt;_</span> : <Terminal className="h-3.5 w-3.5" />,
      onSelect: onToggleAscii,
    },
    {
      id: 'toggle-theme',
      label: theme === 'sunlit' ? 'Switch to Moonlit' : 'Switch to Sunlit',
      shortcut: 'T',
      icon: asciiMode ? (
        <span className="font-mono">{theme === 'sunlit' ? '(c)' : '(*)'}</span>
      ) : theme === 'sunlit' ? (
        <Moon className="h-3.5 w-3.5" />
      ) : (
        <Sun className="h-3.5 w-3.5" />
      ),
      onSelect: onToggleTheme,
    },
    {
      id: 'toggle-sound',
      label: soundEnabled ? 'Mute Wind Chimes' : 'Enable Wind Chimes',
      shortcut: 'M',
      icon: asciiMode ? (
        <span className="font-mono">{soundEnabled ? '[x]' : '[~]'}</span>
      ) : soundEnabled ? (
        <VolumeX className="h-3.5 w-3.5" />
      ) : (
        <Volume2 className="h-3.5 w-3.5" />
      ),
      onSelect: onToggleSound,
    },
  ];

  const pillClass = asciiMode
    ? theme === 'moonlit'
      ? 'bg-amber-300/20 ring-1 ring-amber-200/50'
      : 'bg-[#223699]/12 ring-1 ring-[#223699]/40'
    : theme === 'moonlit'
      ? 'bg-gradient-to-r from-amber-300/20 via-rose-300/20 to-amber-200/20 ring-1 ring-amber-200/35'
      : 'bg-gradient-to-r from-amber-200/80 via-orange-100/85 to-rose-100/80 ring-1 ring-amber-400/40 shadow-sm';

  return (
    <header className="relative z-30 mx-auto w-full max-w-6xl px-3 pt-3 sm:px-5 sm:pt-4">
      {/* Hyprland / Waybar modular floating status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* LEFT MODULE: Host + Tap-Pill-Glide Workspaces */}
        <div className="oracle-glass flex flex-wrap items-center gap-2 rounded-full px-3 py-1.5">
          <button
            type="button"
            onClick={() => onTabChange('draw')}
            className="flex cursor-pointer items-center gap-1.5 pr-1 font-mono text-[11px] font-bold tracking-wide"
            style={{ color: 'var(--text-primary)' }}
          >
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/15 text-xs">
              {asciiMode ? '><>' : '🐠'}
            </span>
            <span className="hidden sm:inline">oracle@wm</span>
          </button>

          <span className="hidden h-3.5 w-[1px] bg-current opacity-15 sm:inline-block" />

          <TapPillGlide
            options={workspaceOptions}
            value={activeTab}
            onChange={onTabChange}
            layoutId="waybarWorkspacePill"
            pillClassName={pillClass}
            activeTextClass={theme === 'moonlit' ? 'font-bold text-amber-100' : 'font-bold text-amber-950'}
            inactiveTextClass={
              theme === 'moonlit'
                ? 'font-medium text-purple-200/75 hover:text-purple-100'
                : 'font-medium text-[#7a5c49] hover:text-[#463125]'
            }
            compact
          />
        </div>

        {/* CENTER MODULE: Waybar Clock + Mini Cava Visualizer */}
        <div className="oracle-glass hidden items-center gap-3 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold lg:flex">
          <span className="opacity-85">{clock}</span>
          <span className="h-3 w-[1px] bg-current opacity-20" />
          <div
            className="flex h-3 items-end gap-[2px]"
            title={soundEnabled ? 'Chimes active' : 'Chimes muted'}
            aria-hidden="true"
          >
            {[0.8, 1.15, 0.95, 1.3, 0.85].map((dur, idx) => (
              <span
                key={idx}
                className={`w-[2.5px] rounded-full ${
                  soundEnabled ? 'cava-bar h-full' : 'h-1 opacity-30'
                } ${
                  asciiMode
                    ? 'bg-[#39c5bb]'
                    : theme === 'moonlit'
                      ? 'bg-amber-200/80'
                      : 'bg-[#b57452]/80'
                }`}
                style={
                  {
                    '--cava-dur': `${dur}s`,
                    '--cava-delay': `${idx * 0.14}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
          <span className="text-[10px] opacity-65">
            {asciiMode ? 'ASCII' : theme === 'moonlit' ? 'DUSK' : 'SUNLIT'}
          </span>
        </div>

        {/* RIGHT MODULE: Toggle-to-Squash switches + Origin-Aware Menu */}
        <div className="oracle-glass flex items-center gap-2.5 rounded-full px-3 py-1.5">
          <SquashToggle
            checked={asciiMode}
            onChange={onToggleAscii}
            label="ASCII"
            activeColorClass={
              theme === 'moonlit'
                ? 'bg-amber-300/25 border-amber-200/60'
                : 'bg-[#223699]/15 border-[#223699]/45'
            }
            leftGlyph={asciiMode ? '>' : <Terminal className="h-2.5 w-2.5" />}
            rightGlyph="·"
            title="Toggle Full ASCII Art Mode (Shortcut: A)"
          />

          <SquashToggle
            checked={theme === 'moonlit'}
            onChange={onToggleTheme}
            label="Dusk"
            activeColorClass="bg-indigo-500/30 border-purple-300/50"
            leftGlyph={asciiMode ? 'c' : <Moon className="h-2.5 w-2.5" />}
            rightGlyph={asciiMode ? '*' : <Sun className="h-2.5 w-2.5" />}
            title="Toggle Moonlit / Sunlit Theme (Shortcut: T)"
          />

          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute chimes (M)' : 'Enable chimes (M)'}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-current/15 text-[10px] opacity-80 transition hover:opacity-100"
          >
            {asciiMode ? (
              <span className="font-mono font-bold">{soundEnabled ? '~' : 'x'}</span>
            ) : soundEnabled ? (
              <Volume2 className="h-3 w-3" />
            ) : (
              <VolumeX className="h-3 w-3 opacity-60" />
            )}
          </button>

          {/* Origin-Aware Menu blooming directly from this trigger */}
          <OriginAwareMenu
            title="OracleWM Launcher"
            align="right"
            direction="down"
            items={menuItems}
            trigger={
              <span
                className={`flex h-6 items-center gap-1 rounded-full border px-2 font-mono text-[10px] font-bold transition hover:brightness-105 ${
                  asciiMode
                    ? theme === 'moonlit'
                      ? 'border-amber-200/45 bg-amber-300/20 text-amber-100'
                      : 'border-[#223699]/40 bg-[#223699]/10 text-[#223699]'
                    : theme === 'moonlit'
                      ? 'border-amber-200/30 bg-white/10 text-amber-100'
                      : 'border-amber-900/20 bg-amber-100/80 text-amber-950'
                }`}
              >
                {asciiMode ? '[>]' : <Command className="h-3 w-3" />}
                <span>Menu</span>
              </span>
            }
          />
        </div>
      </div>
    </header>
  );
}
