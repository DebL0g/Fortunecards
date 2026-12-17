import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { GalleryView } from './components/GalleryView';
import { IndieShrineBar } from './components/IndieShrineBar';
import { JournalView } from './components/JournalView';
import { KoiPondCanvas } from './components/KoiPondCanvas';
import { Navbar } from './components/Navbar';
import { SingleDrawView } from './components/SingleDrawView';
import { SpreadView } from './components/SpreadView';
import { CARDS } from './data/oracleData';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { ActiveTab, ReadingEntry, ThemeMode } from './types/oracle';
import { playSoftPop, playSparkleSound, playTempleBell } from './utils/sound';
import { getTodayKey } from './utils/daily';

interface DailyStreak {
  last: string | null;
  streak: number;
}

function dayKeyOffset(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('draw');
  const [theme, setTheme] = useLocalStorage<ThemeMode>('oracle-theme', 'sunlit');
  const [asciiMode, setAsciiMode] = useLocalStorage<boolean>('oracle-ascii', false);
  const [soundEnabled, setSoundEnabled] = useLocalStorage<boolean>('oracle-sound', true);
  const [discoveredIds, setDiscoveredIds] = useLocalStorage<string[]>('oracle-discovered', []);
  const [journal, setJournal] = useLocalStorage<ReadingEntry[]>('oracle-journal', []);
  const [drawCount, setDrawCount] = useLocalStorage<number>('oracle-draw-count', 0);
  const [daily, setDaily] = useLocalStorage<DailyStreak>('oracle-daily-streak', { last: null, streak: 0 });
  const [toast, setToast] = useState<string | null>(null);

  // A streak only counts while it's unbroken: if yesterday was missed, show nothing
  const today = getTodayKey();
  const liveStreak =
    daily.last === today || daily.last === dayKeyOffset(today, -1) ? daily.streak : 0;

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'moonlit') {
      root.classList.add('theme-moonlit');
    } else {
      root.classList.remove('theme-moonlit');
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    if (asciiMode) {
      root.classList.add('mode-ascii');
    } else {
      root.classList.remove('mode-ascii');
    }
  }, [asciiMode]);

  // Hyprland-style keyboard shortcuts (1-4 workspaces, A ascii, T theme, M mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === '1') {
        playSoftPop(soundEnabled);
        setActiveTab('draw');
      } else if (key === '2') {
        playSoftPop(soundEnabled);
        setActiveTab('spread');
      } else if (key === '3') {
        playSoftPop(soundEnabled);
        setActiveTab('gallery');
      } else if (key === '4') {
        playSoftPop(soundEnabled);
        setActiveTab('journal');
      } else if (key === 'a') {
        playSoftPop(soundEnabled);
        setAsciiMode((prev) => {
          const next = !prev;
          setToast(next ? 'ASCII Art Mode ON [>_]' : 'Watercolor Mode ON');
          return next;
        });
      } else if (key === 't') {
        playSoftPop(soundEnabled);
        setTheme((prev) => (prev === 'sunlit' ? 'moonlit' : 'sunlit'));
      } else if (key === 'm') {
        setSoundEnabled((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [soundEnabled, setAsciiMode, setTheme, setSoundEnabled]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const handleDiscoverCard = (cardId: string, opts?: { daily?: boolean; shared?: boolean }) => {
    setDiscoveredIds((prev) => (prev.includes(cardId) ? prev : [...prev, cardId]));
    if (opts?.shared) return; // opening a shared link isn't one of your own draws

    if (!opts?.daily) {
      setDrawCount((c) => c + 1);
      return;
    }

    // The Card of the Day counts once per day, and extends the visit streak
    const key = getTodayKey();
    if (daily.last === key) {
      showToast(`Today's card is already drawn · ${daily.streak} day streak`);
      return;
    }
    const streak = daily.last === dayKeyOffset(key, -1) ? daily.streak + 1 : 1;
    setDaily({ last: key, streak });
    setDrawCount((c) => c + 1);
    showToast(
      streak > 1
        ? `Card of the Day · ${streak} days at the pond in a row`
        : 'Card of the Day revealed · come back tomorrow'
    );
  };

  const handleFeedKoi = () => {
    playSparkleSound(soundEnabled);
    const rx = window.innerWidth * (0.25 + Math.random() * 0.5);
    const ry = window.innerHeight * (0.25 + Math.random() * 0.5);
    window.dispatchEvent(new CustomEvent('oracle:ripple', { detail: { x: rx, y: ry } }));
    setToast(asciiMode ? '[><>] tossed ripples into the lotus pond' : '🪷 Tossed gentle ripples for the koi');
  };

  const handleRingBell = () => {
    playTempleBell(soundEnabled);
    window.dispatchEvent(
      new CustomEvent('oracle:ripple', {
        detail: { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 },
      })
    );
    setToast(asciiMode ? '[(o)] singing bowl resonates across the water...' : '🔔 A calm resonance ripples across the pond');
  };

  const handleSaveEntry = (entry: ReadingEntry) => {
    setJournal((prev) => [entry, ...prev]);
  };

  const handleDeleteEntry = (id: string) => {
    setJournal((prev) => prev.filter((e) => e.id !== id));
  };

  const handleClearJournal = () => {
    setJournal([]);
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <AmbientBackdrop theme={theme} asciiMode={asciiMode} />
      <KoiPondCanvas theme={theme} asciiMode={asciiMode} />

      <Navbar
        activeTab={activeTab}
        onTabChange={(tab) => {
          playSoftPop(soundEnabled);
          setActiveTab(tab);
        }}
        theme={theme}
        onToggleTheme={() => {
          playSoftPop(soundEnabled);
          setTheme((prev) => (prev === 'sunlit' ? 'moonlit' : 'sunlit'));
        }}
        asciiMode={asciiMode}
        onToggleAscii={() => {
          playSoftPop(soundEnabled);
          setAsciiMode((prev) => {
            const next = !prev;
            showToast(next ? 'ASCII Art Mode ON (｡•̀ᴗ-)✧' : 'Watercolor Mode ON 🫧');
            return next;
          });
        }}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        discoveredCount={discoveredIds.length}
        totalCards={CARDS.length}
        journalCount={journal.length}
      />

      <main className="relative z-10 flex flex-1 flex-col">
        <AnimatePresence mode="wait">
          {activeTab === 'draw' && (
            <motion.div
              key="draw"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex flex-1 flex-col"
            >
              <SingleDrawView
                theme={theme}
                asciiMode={asciiMode}
                soundEnabled={soundEnabled}
                onDiscoverCard={handleDiscoverCard}
                onSaveEntry={handleSaveEntry}
                onToast={showToast}
              />
            </motion.div>
          )}

          {activeTab === 'spread' && (
            <motion.div
              key="spread"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex flex-1 flex-col"
            >
              <SpreadView
                theme={theme}
                asciiMode={asciiMode}
                soundEnabled={soundEnabled}
                onDiscoverCard={handleDiscoverCard}
                onSaveEntry={handleSaveEntry}
                onToast={showToast}
              />
            </motion.div>
          )}

          {activeTab === 'gallery' && (
            <motion.div
              key="gallery"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex flex-1 flex-col"
            >
              <GalleryView
                theme={theme}
                asciiMode={asciiMode}
                soundEnabled={soundEnabled}
                discoveredIds={discoveredIds}
              />
            </motion.div>
          )}

          {activeTab === 'journal' && (
            <motion.div
              key="journal"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex flex-1 flex-col"
            >
              <JournalView
                theme={theme}
                asciiMode={asciiMode}
                soundEnabled={soundEnabled}
                entries={journal}
                onDeleteEntry={handleDeleteEntry}
                onClearAll={handleClearJournal}
                onGoDraw={() => setActiveTab('draw')}
                onToast={showToast}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <IndieShrineBar
        theme={theme}
        asciiMode={asciiMode}
        drawCount={drawCount}
        dailyStreak={liveStreak}
        onFeedKoi={handleFeedKoi}
        onRingBell={handleRingBell}
      />

      {/* Cute floating toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            className="oracle-glass-strong fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-2.5 text-xs font-semibold shadow-xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
