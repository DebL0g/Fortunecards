import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookHeart, Copy, Sparkles, Trash2 } from 'lucide-react';
import { MOOD_META } from '../data/oracleData';
import type { ReadingEntry, ThemeMode } from '../types/oracle';
import { playSoftPop } from '../utils/sound';
import { MagneticButton } from './motion/TactilePrimitives';
import { TileWindow } from './TileWindow';

interface JournalViewProps {
  theme: ThemeMode;
  asciiMode: boolean;
  soundEnabled: boolean;
  entries: ReadingEntry[];
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
  onGoDraw: () => void;
  onToast: (msg: string) => void;
}

export function JournalView({
  theme,
  asciiMode,
  soundEnabled,
  entries,
  onDeleteEntry,
  onClearAll,
  onGoDraw,
  onToast,
}: JournalViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const handleCopy = async (entry: ReadingEntry) => {
    const text = `✦ ${entry.card.name} (${entry.card.symbol} ${entry.card.word})\n"${entry.fortune.text}" — ${entry.fortune.author}`;
    try {
      await navigator.clipboard.writeText(text);
      playSoftPop(soundEnabled);
      onToast('Copied journal entry 🫧');
    } catch {
      onToast('Could not copy entry');
    }
  };

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-3 pb-10 pt-3 sm:px-5 sm:pt-4">
      <TileWindow
        title="~/oracle/journal.log"
        badge={`${entries.length} SAVED`}
        theme={theme}
        asciiMode={asciiMode}
        className="flex-1"
        bodyClassName="p-5 sm:p-6"
      >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            className="text-2xl italic sm:text-3xl"
            style={{ fontFamily: 'var(--font-serif-display)', color: 'var(--text-primary)' }}
          >
            Water Journal
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Keep the fortunes that spoke softly to your heart
          </p>
        </div>

        {entries.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <button
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                    onToast('Journal cleared 🫧');
                  }}
                  className="cursor-pointer rounded-full bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-600"
                >
                  Yes, clear all
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="cursor-pointer rounded-full border border-amber-500/25 px-3 py-1.5 text-xs font-semibold"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                className="flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-400/30 px-3.5 py-1.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10"
              >
                {asciiMode ? <span className="font-mono">[x]</span> : <Trash2 className="h-3.5 w-3.5" />}
                <span>Clear Journal</span>
              </button>
            )}
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="oracle-glass mx-auto my-8 flex max-w-md flex-col items-center rounded-[30px] px-8 py-12 text-center"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-200">
            {asciiMode ? <span className="font-mono text-base font-bold">[=]</span> : <BookHeart className="h-6 w-6" />}
          </div>
          <h3
            className="mb-2 text-xl italic"
            style={{ fontFamily: 'var(--font-serif-display)', color: 'var(--text-primary)' }}
          >
            Your pages are still blank
          </h3>
          <p className="mb-6 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Draw a fortune card and click <strong>Save</strong> to tuck your favorite readings safely into your journal.
          </p>
          <MagneticButton
            onClick={onGoDraw}
            className="cursor-pointer rounded-full bg-gradient-to-r from-[#a66746] to-[#cc8563] px-5 py-2.5 text-xs font-bold tracking-[0.16em] text-amber-50 uppercase shadow-md"
            style={{ fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-caps)' }}
          >
            {asciiMode ? <span className="font-mono">[*]</span> : <Sparkles className="h-3.5 w-3.5" />}
            <span>Draw a Card</span>
          </MagneticButton>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AnimatePresence>
            {entries.map((entry) => (
              <motion.article
                key={entry.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94 }}
                className="oracle-glass-strong flex flex-col justify-between rounded-[26px] p-5"
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-500/20 bg-amber-50/75 text-xl dark:bg-indigo-950/60">
                        {asciiMode ? (
                          <span className="font-mono text-xs font-bold">[{entry.card.numeral}]</span>
                        ) : (
                          entry.card.symbol
                        )}
                      </span>
                      <div>
                        <h3
                          className="text-xs font-semibold tracking-[0.15em] uppercase"
                          style={{ fontFamily: 'var(--font-serif-caps)', color: 'var(--text-primary)' }}
                        >
                          {entry.card.name}
                        </h3>
                        <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {new Date(entry.timestamp).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[9px] font-bold tracking-[0.15em] uppercase ${
                        theme === 'moonlit'
                          ? 'border-amber-200/30 bg-amber-200/15 text-amber-200'
                          : MOOD_META[entry.card.mood].pillClass
                      }`}
                    >
                      {MOOD_META[entry.card.mood].shortLabel}
                    </span>
                  </div>

                  {entry.intention && (
                    <p className="mb-2 inline-block rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] italic">
                      {asciiMode ? '>_ ' : '✦ '}
                      {entry.intention}
                    </p>
                  )}

                  <blockquote
                    className="mb-1.5 text-base italic leading-relaxed"
                    style={{ fontFamily: 'var(--font-serif-display)', color: 'var(--text-primary)' }}
                  >
                    “{entry.fortune.text}”
                  </blockquote>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    — {entry.fortune.author}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-amber-500/15 pt-3">
                  <span className="text-[11px] italic opacity-75">{entry.card.word}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleCopy(entry)}
                      title="Copy fortune"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-amber-500/20 opacity-75 transition hover:opacity-100"
                    >
                      {asciiMode ? <span className="font-mono text-[10px]">[=]</span> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      onClick={() => {
                        playSoftPop(soundEnabled);
                        onDeleteEntry(entry.id);
                      }}
                      title="Delete entry"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-rose-400/25 text-rose-500 opacity-75 transition hover:bg-rose-500/10 hover:opacity-100"
                    >
                      {asciiMode ? <span className="font-mono text-[10px]">[x]</span> : <Trash2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}
      </TileWindow>
    </section>
  );
}
