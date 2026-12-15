import { motion } from 'framer-motion';
import { BookHeart, Grid2x2, Layers, Moon, Sparkles, Sun, Volume2, VolumeX } from 'lucide-react';
import type { ActiveTab, ThemeMode } from '../types/oracle';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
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
  soundEnabled,
  onToggleSound,
  discoveredCount,
  totalCards,
  journalCount,
}: NavbarProps) {
  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'draw', label: 'Draw', icon: <Sparkles className="h-3.5 w-3.5" /> },
    { id: 'spread', label: '3-Card Spread', icon: <Layers className="h-3.5 w-3.5" /> },
    {
      id: 'gallery',
      label: 'Deck',
      icon: <Grid2x2 className="h-3.5 w-3.5" />,
      badge: `${discoveredCount}/${totalCards}`,
    },
    {
      id: 'journal',
      label: 'Journal',
      icon: <BookHeart className="h-3.5 w-3.5" />,
      badge: journalCount > 0 ? String(journalCount) : undefined,
    },
  ];

  return (
    <header className="relative z-20 mx-auto w-full max-w-5xl px-4 pt-4 sm:pt-6">
      <div className="oracle-glass flex flex-wrap items-center justify-between gap-3 rounded-full px-4 py-2.5 sm:px-5">
        {/* Brand */}
        <button
          onClick={() => onTabChange('draw')}
          className="group flex cursor-pointer items-center gap-2.5 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-200/90 via-orange-200/80 to-rose-200/80 text-base shadow-sm transition-transform duration-300 group-hover:rotate-12 group-hover:scale-105">
            🐠
          </span>
          <div className="leading-tight">
            <span
              className="block text-xs font-semibold tracking-[0.26em] uppercase"
              style={{ fontFamily: 'var(--font-serif-caps)', color: 'var(--text-primary)' }}
            >
              Oracle
            </span>
            <span
              className="hidden text-[11px] italic sm:block"
              style={{ fontFamily: 'var(--font-serif-display)', color: 'var(--text-muted)' }}
            >
              water fortune cards
            </span>
          </div>
        </button>

        {/* Navigation pills */}
        <nav className="order-3 flex w-full items-center justify-center gap-1 sm:order-2 sm:w-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`relative flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:px-3.5 ${
                  isActive
                    ? theme === 'moonlit'
                      ? 'text-amber-100'
                      : 'text-amber-950'
                    : theme === 'moonlit'
                      ? 'text-purple-200/75 hover:text-purple-100'
                      : 'text-[#7a5c49] hover:text-[#463125]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className={`absolute inset-0 -z-10 rounded-full ${
                      theme === 'moonlit'
                        ? 'bg-gradient-to-r from-purple-400/25 via-amber-300/20 to-rose-300/25 ring-1 ring-amber-200/30'
                        : 'bg-gradient-to-r from-amber-200/75 via-orange-100/85 to-rose-100/80 ring-1 ring-amber-400/35 shadow-sm'
                    }`}
                  />
                )}
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                      theme === 'moonlit'
                        ? 'bg-white/10 text-amber-200'
                        : 'bg-amber-900/10 text-amber-900'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right utility toggles */}
        <div className="order-2 flex items-center gap-1.5 sm:order-3">
          <button
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute wind chimes' : 'Enable gentle wind chimes'}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-all hover:scale-105 active:scale-95 ${
              theme === 'moonlit'
                ? 'border-purple-300/20 bg-white/5 text-purple-100 hover:bg-white/15'
                : 'border-amber-900/15 bg-white/60 text-amber-900 hover:bg-white'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 opacity-60" />}
          </button>

          <button
            onClick={onToggleTheme}
            title={theme === 'sunlit' ? 'Switch to Moonlit Pond' : 'Switch to Sunlit Watercolor'}
            aria-label="Toggle theme"
            className={`flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold transition-all hover:scale-105 active:scale-95 ${
              theme === 'moonlit'
                ? 'border-amber-200/30 bg-indigo-950/60 text-amber-200 hover:bg-indigo-900/70'
                : 'border-amber-900/15 bg-white/60 text-amber-900 hover:bg-white'
            }`}
          >
            {theme === 'sunlit' ? (
              <>
                <Moon className="h-3.5 w-3.5 text-indigo-500" />
                <span className="hidden md:inline">Moonlit</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-300" />
                <span className="hidden md:inline">Sunlit</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
