import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Lock, X } from 'lucide-react';
import { CARDS, FORTUNES, MOOD_META } from '../data/oracleData';
import type { Mood, OracleCard, ThemeMode } from '../types/oracle';
import { playSoftPop } from '../utils/sound';
import { AsciiCardGraphic } from './AsciiCardGraphic';
import { TapPillGlide, type PillOption } from './motion/TactilePrimitives';
import { TileWindow } from './TileWindow';

interface GalleryViewProps {
  theme: ThemeMode;
  asciiMode: boolean;
  soundEnabled: boolean;
  discoveredIds: string[];
}

export function GalleryView({ theme, asciiMode, soundEnabled, discoveredIds }: GalleryViewProps) {
  const [filter, setFilter] = useState<Mood | 'all'>('all');
  const [peekAll, setPeekAll] = useState(false);
  const [selectedCard, setSelectedCard] = useState<OracleCard | null>(null);

  const visibleCards =
    filter === 'all' ? CARDS : CARDS.filter((card) => card.mood === filter);

  const progress = Math.round((discoveredIds.length / CARDS.length) * 100);

  const filterOptions: PillOption<Mood | 'all'>[] = (['all', 'good', 'neutral', 'bad', 'funny'] as const).map(
    (m) => ({
      id: m,
      label: m === 'all' ? 'All' : MOOD_META[m].shortLabel,
      prefix: (
        <span>
          {m === 'all'
            ? asciiMode
              ? '[~]'
              : '🌊'
            : asciiMode
              ? `[${m === 'good' ? '*' : m === 'neutral' ? 'c' : m === 'bad' ? '@' : ':3'}]`
              : MOOD_META[m].icon}
        </span>
      ),
    })
  );

  const pillClass = asciiMode
    ? theme === 'moonlit'
      ? 'bg-amber-300/20 ring-1 ring-amber-200/50'
      : 'bg-[#223699]/12 ring-1 ring-[#223699]/40'
    : theme === 'moonlit'
      ? 'bg-amber-200/20 ring-1 ring-amber-200/45'
      : 'bg-amber-100/95 ring-1 ring-amber-500/45';

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-3 pb-10 pt-3 sm:px-5 sm:pt-4">
      <TileWindow
        title="~/oracle/grimoire.db"
        badge={`${discoveredIds.length}/${CARDS.length} (${progress}%)`}
        theme={theme}
        asciiMode={asciiMode}
        bodyClassName="p-5 sm:p-6"
      >
      {/* Header + Progress */}
      <div className="mb-6 flex flex-col items-center text-center">
        <h2
          className="text-2xl italic sm:text-3xl"
          style={{ fontFamily: 'var(--font-serif-display)', color: 'var(--text-primary)' }}
        >
          Deck Grimoire
        </h2>
        <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
          Collect all {CARDS.length} watercolor currents by drawing cards in the sanctuary
        </p>

        {/* Cute progress pill */}
        <div className="oracle-glass mt-4 flex w-full max-w-md flex-col gap-2 rounded-2xl px-4 py-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>
              {asciiMode ? '[*] ' : '✦ '}Discovered: {discoveredIds.length} / {CARDS.length}
            </span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-amber-900/10 dark:bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-300 to-rose-400"
            />
          </div>
        </div>

        {/* Tap-Pill-Glide Filters + Peek toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <TapPillGlide
            options={filterOptions}
            value={filter}
            onChange={(m) => {
              setFilter(m);
              playSoftPop(soundEnabled);
            }}
            layoutId="galleryFilterPill"
            pillClassName={pillClass}
            activeTextClass={theme === 'moonlit' ? 'font-bold text-amber-100' : 'font-bold text-amber-950'}
            inactiveTextClass="font-medium opacity-70 hover:opacity-100"
            compact
          />

          <button
            onClick={() => {
              setPeekAll((p) => !p);
              playSoftPop(soundEnabled);
            }}
            className={`ml-1 flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
              theme === 'moonlit'
                ? 'border-purple-200/20 bg-white/5 text-purple-100 hover:bg-white/15'
                : 'border-amber-900/15 bg-white/70 text-[#664938] hover:bg-white'
            }`}
          >
            {asciiMode ? (
              <span className="font-mono">{peekAll ? '[-]' : '[o]'}</span>
            ) : peekAll ? (
              <EyeOff className="h-3 w-3" />
            ) : (
              <Eye className="h-3 w-3" />
            )}
            <span>{peekAll ? 'Hide Undiscovered' : 'Peek All'}</span>
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4">
        {visibleCards.map((card, idx) => {
          const isUnlocked = peekAll || discoveredIds.includes(card.id);
          return (
            <motion.button
              key={card.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.025 }}
              whileHover={isUnlocked ? { y: -4, scale: 1.02 } : undefined}
              onClick={() => {
                if (isUnlocked) {
                  playSoftPop(soundEnabled);
                  setSelectedCard(card);
                }
              }}
              className={`group relative flex flex-col items-center justify-between rounded-[22px] border p-4 text-center shadow-sm transition-transform duration-200 ${
                isUnlocked
                  ? theme === 'moonlit'
                    ? 'cursor-pointer border-purple-300/20 bg-[#252140]/92 hover:-translate-y-1 hover:shadow-lg'
                    : 'cursor-pointer border-amber-900/15 bg-[#fffbf5]/92 hover:-translate-y-1 hover:shadow-lg'
                  : theme === 'moonlit'
                    ? 'cursor-default border-purple-300/15 bg-[#1e1b33]/75 opacity-65'
                    : 'cursor-default border-amber-900/10 bg-[#fffaf3]/75 opacity-65'
              }`}
            >
              <span
                className="text-[10px] font-semibold tracking-[0.22em] opacity-60"
                style={{ fontFamily: 'var(--font-serif-caps)' }}
              >
                {card.numeral}
              </span>

              {isUnlocked && asciiMode ? (
                <div
                  className={`my-2 rounded-lg border border-dashed px-2 py-1 ${
                    theme === 'moonlit'
                      ? 'border-amber-200/35 bg-black/25'
                      : 'border-[#223699]/25 bg-white/85'
                  }`}
                >
                  <AsciiCardGraphic
                    variant="front"
                    cardId={card.id}
                    symbol={card.symbol}
                    theme={theme}
                    size="xs"
                  />
                </div>
              ) : (
                <div
                  className={`my-3 flex h-14 w-14 items-center justify-center rounded-full border text-3xl ${
                    isUnlocked
                      ? theme === 'moonlit'
                        ? 'border-amber-200/30 bg-indigo-950/60'
                        : 'border-amber-800/15 bg-amber-50/90'
                      : 'border-dashed border-amber-500/30 bg-amber-500/5 text-base opacity-60'
                  }`}
                >
                  {isUnlocked ? (
                    card.symbol
                  ) : asciiMode ? (
                    <span className="font-mono text-xs font-bold">[?]</span>
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                </div>
              )}

              <div>
                <h3
                  className="text-[11px] font-semibold tracking-[0.12em] uppercase"
                  style={{ fontFamily: 'var(--font-serif-caps)', color: 'var(--text-primary)' }}
                >
                  {isUnlocked ? card.name : 'Undiscovered'}
                </h3>
                <p
                  className="mt-0.5 text-sm italic"
                  style={{ fontFamily: 'var(--font-serif-display)', color: 'var(--text-muted)' }}
                >
                  {isUnlocked ? card.word : card.element}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCard(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="oracle-glass-strong relative w-full max-w-md rounded-[30px] p-7 text-center"
            >
              <button
                onClick={() => setSelectedCard(null)}
                aria-label="Close card details"
                className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-amber-500/20 opacity-75 hover:opacity-100"
              >
                {asciiMode ? <span className="font-mono text-xs font-bold">[x]</span> : <X className="h-4 w-4" />}
              </button>

              <span
                className="text-[10px] font-bold tracking-[0.25em] uppercase opacity-65"
                style={{ fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-caps)' }}
              >
                Card {selectedCard.numeral} · {selectedCard.element}
              </span>

              {asciiMode ? (
                <div
                  className={`mx-auto my-4 inline-block rounded-2xl border border-dashed px-4 py-2 ${
                    theme === 'moonlit'
                      ? 'border-amber-200/40 bg-black/25'
                      : 'border-[#223699]/25 bg-white/85'
                  }`}
                >
                  <AsciiCardGraphic
                    variant="front"
                    cardId={selectedCard.id}
                    symbol={selectedCard.symbol}
                    theme={theme}
                    size="md"
                  />
                </div>
              ) : (
                <div className="mx-auto my-4 flex h-20 w-20 items-center justify-center rounded-full border border-amber-500/25 bg-amber-50/70 text-5xl shadow-inner dark:bg-indigo-950/60">
                  {selectedCard.symbol}
                </div>
              )}

              <h3
                className="text-lg font-semibold tracking-[0.16em] uppercase"
                style={{ fontFamily: 'var(--font-serif-caps)', color: 'var(--text-primary)' }}
              >
                {selectedCard.name}
              </h3>

              <p
                className="mt-1 text-lg italic"
                style={{ fontFamily: 'var(--font-serif-display)', color: 'var(--text-secondary)' }}
              >
                {selectedCard.word}
              </p>

              <span
                className={`mt-3 inline-block rounded-full border px-3 py-0.5 text-[10px] font-bold tracking-[0.18em] uppercase ${
                  theme === 'moonlit'
                    ? 'border-amber-200/35 bg-amber-200/15 text-amber-200'
                    : MOOD_META[selectedCard.mood].pillClass
                }`}
              >
                {MOOD_META[selectedCard.mood].label}
              </span>

              <div className="mt-5 rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-4 text-xs leading-relaxed">
                <span className="mb-1 block text-[10px] font-bold tracking-[0.18em] uppercase opacity-70">
                  {asciiMode ? '>_ ' : '🫧 '}Water&apos;s Whisper
                </span>
                {selectedCard.whisper}
              </div>

              <p
                className="mt-4 text-sm italic opacity-80"
                style={{ fontFamily: 'var(--font-serif-display)' }}
              >
                “{FORTUNES[selectedCard.mood][0].text}”
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      </TileWindow>
    </section>
  );
}
