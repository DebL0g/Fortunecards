import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Eye, RefreshCw, Sparkles } from 'lucide-react';
import { CARDS, FORTUNES, MOOD_META } from '../data/oracleData';
import type { OracleCard, ReadingEntry, SpreadSlot, ThemeMode } from '../types/oracle';
import { playCardFlip, playShuffleChime, playSoftPop, playSparkleSound } from '../utils/sound';
import { MagneticButton } from './motion/TactilePrimitives';
import { OracleCardView } from './OracleCardView';
import { TileWindow } from './TileWindow';

interface SpreadViewProps {
  theme: ThemeMode;
  asciiMode: boolean;
  soundEnabled: boolean;
  onDiscoverCard: (cardId: string) => void;
  onSaveEntry: (entry: ReadingEntry) => void;
  onToast: (message: string) => void;
}

const POSITIONS: { position: SpreadSlot['position']; subtitle: string }[] = [
  { position: 'Past', subtitle: 'What ripples brought you here' },
  { position: 'Present', subtitle: 'The current holding you now' },
  { position: 'Future', subtitle: 'Where the stream is curving' },
];

function pickShuffledSample(count: number): OracleCard[] {
  const copy = [...CARDS];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export function SpreadView({
  theme,
  asciiMode,
  soundEnabled,
  onDiscoverCard,
  onSaveEntry,
  onToast,
}: SpreadViewProps) {
  const [fanCards, setFanCards] = useState<OracleCard[]>(() => pickShuffledSample(7));
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [slots, setSlots] = useState<SpreadSlot[] | null>(null);
  const [savedPositions, setSavedPositions] = useState<SpreadSlot['position'][]>([]);

  const buildSpread = (chosen: OracleCard[]) => {
    const built: SpreadSlot[] = POSITIONS.map((pos, idx) => {
      const card = chosen[idx];
      const pool = FORTUNES[card.mood];
      const fortune = pool[Math.floor(Math.random() * pool.length)];
      return {
        position: pos.position,
        subtitle: pos.subtitle,
        card,
        fortune,
        revealed: false,
      };
    });
    setSlots(built);
    setSavedPositions([]);
  };

  const handlePickFromFan = (card: OracleCard) => {
    if (selectedIds.includes(card.id) || selectedIds.length >= 3) return;
    playSoftPop(soundEnabled);
    const next = [...selectedIds, card.id];
    setSelectedIds(next);

    if (next.length === 3) {
      const chosenCards = next
        .map((id) => fanCards.find((c) => c.id === id))
        .filter((c): c is OracleCard => Boolean(c));
      setTimeout(() => {
        playShuffleChime(soundEnabled);
        buildSpread(chosenCards);
      }, 320);
    }
  };

  const handleQuickDraw = () => {
    playShuffleChime(soundEnabled);
    const chosen = pickShuffledSample(3);
    buildSpread(chosen);
  };

  const handleRevealSlot = (idx: number) => {
    if (!slots || slots[idx].revealed) return;
    playCardFlip(soundEnabled);
    onDiscoverCard(slots[idx].card.id);
    setSlots((prev) =>
      prev ? prev.map((s, i) => (i === idx ? { ...s, revealed: true } : s)) : prev
    );
  };

  const handleRevealAll = () => {
    if (!slots) return;
    playCardFlip(soundEnabled);
    slots.filter((s) => !s.revealed).forEach((s) => onDiscoverCard(s.card.id));
    setSlots((prev) => (prev ? prev.map((s) => ({ ...s, revealed: true })) : prev));
  };

  const handleReset = () => {
    playShuffleChime(soundEnabled);
    setFanCards(pickShuffledSample(7));
    setSelectedIds([]);
    setSlots(null);
    setSavedPositions([]);
  };

  const allRevealed = Boolean(slots && slots.every((s) => s.revealed));

  const saveSpreadCard = (slot: SpreadSlot) => {
    if (savedPositions.includes(slot.position)) return;
    setSavedPositions((prev) => [...prev, slot.position]);
    onSaveEntry({
      id: `${Date.now()}-${slot.position}`,
      timestamp: Date.now(),
      intention: `3-Card Spread · ${slot.position}`,
      card: slot.card,
      fortune: slot.fortune,
    });
    playSparkleSound(soundEnabled);
    onToast(`Saved your ${slot.position} card to Journal ✿`);
  };

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-3 pb-10 pt-3 sm:px-5 sm:pt-4">
      <TileWindow
        title="~/oracle/spread.wm"
        badge={slots ? (allRevealed ? '3/3 REVEALED' : 'READY TO FLIP') : `PICK ${3 - selectedIds.length}`}
        theme={theme}
        asciiMode={asciiMode}
        className="flex-1"
        bodyClassName="p-5 sm:p-7 flex flex-col items-center justify-center"
      >
      <div className="mb-6 text-center">
        <h2
          className="text-2xl italic sm:text-3xl"
          style={{ fontFamily: 'var(--font-serif-display)', color: 'var(--text-primary)' }}
        >
          Three-Card Water Spread
        </h2>
        <p
          className="mt-1 text-xs"
          style={{ color: 'var(--text-muted)' }}
        >
          {!slots
            ? `Choose ${3 - selectedIds.length} more card${3 - selectedIds.length === 1 ? '' : 's'} from the fan for Past, Present & Future`
            : allRevealed
              ? 'Your three currents have surfaced ✦'
              : 'Tap each card to flip and read its current'}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!slots ? (
          <motion.div
            key="fan-picker"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="flex w-full flex-col items-center gap-8"
          >
            {/* Interactive 7-card fan */}
            <div className="flex flex-wrap items-center justify-center gap-3 py-4 sm:flex-nowrap sm:gap-0">
              {fanCards.map((card, i) => {
                const pickOrder = selectedIds.indexOf(card.id);
                const isPicked = pickOrder !== -1;
                const centerOffset = i - 3;
                return (
                  <motion.button
                    key={card.id}
                    onClick={() => handlePickFromFan(card)}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{
                      opacity: 1,
                      y: isPicked ? -26 : Math.abs(centerOffset) * 7,
                      rotate: centerOffset * 5,
                      scale: isPicked ? 1.06 : 1,
                    }}
                    whileHover={{ y: isPicked ? -28 : -16, scale: 1.07, zIndex: 20 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                    className={`relative -mx-3 flex h-44 w-28 cursor-pointer flex-col items-center justify-between rounded-[18px] border p-3 shadow-xl sm:-mx-4 sm:h-52 sm:w-32 ${
                      theme === 'moonlit'
                        ? 'border-amber-200/35 bg-gradient-to-br from-[#4a2f38] to-[#2e1f27] text-amber-100'
                        : 'border-amber-200/50 bg-gradient-to-br from-[#9f6e4c] to-[#87583b] text-amber-100'
                    } ${isPicked ? 'ring-2 ring-amber-300' : ''}`}
                    style={{ zIndex: isPicked ? 25 : i + 1 }}
                  >
                    <span className="text-[10px] opacity-70">{asciiMode ? '+ * +' : '✧ ✦ ✧'}</span>
                    <span className="font-mono text-2xl opacity-90">
                      {asciiMode ? (isPicked ? '(*)' : '(c)') : isPicked ? '🫧' : '☽'}
                    </span>
                    <span
                      className="rounded-full bg-black/20 px-2 py-0.5 text-[9px] tracking-[0.2em] uppercase"
                      style={{ fontFamily: 'var(--font-serif-caps)' }}
                    >
                      {isPicked ? POSITIONS[pickOrder].position : 'Pick'}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <MagneticButton
              onClick={handleQuickDraw}
              strength={0.32}
              className="cursor-pointer rounded-full bg-gradient-to-r from-[#a66746] to-[#cc8563] px-6 py-2.5 text-xs font-bold tracking-[0.18em] text-amber-50 uppercase shadow-lg"
              style={{ fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-caps)' }}
            >
              {asciiMode ? <span className="font-mono">[*]</span> : <Sparkles className="h-3.5 w-3.5" />}
              <span>Quick Draw 3 Cards</span>
            </MagneticButton>
          </motion.div>
        ) : (
          <motion.div
            key="spread-board"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex w-full flex-col items-center gap-6"
          >
            {/* Three slots */}
            <div className="grid w-full grid-cols-1 gap-6 md:grid-cols-3">
              {slots.map((slot, idx) => (
                <motion.div
                  key={slot.position}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="oracle-glass flex flex-col items-center rounded-[28px] p-5 text-center"
                >
                  <span
                    className="mb-0.5 text-[11px] font-bold tracking-[0.26em] uppercase"
                    style={{ fontFamily: 'var(--font-serif-caps)', color: 'var(--text-primary)' }}
                  >
                    {slot.position}
                  </span>
                  <span className="mb-4 text-[11px] italic" style={{ color: 'var(--text-muted)' }}>
                    {slot.subtitle}
                  </span>

                  <OracleCardView
                    card={slot.card}
                    flipped={slot.revealed}
                    onClick={() => handleRevealSlot(idx)}
                    theme={theme}
                    asciiMode={asciiMode}
                    size="sm"
                    backLabel={`Reveal ${slot.position}`}
                  />

                  <AnimatePresence>
                    {slot.revealed && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 flex w-full flex-col items-center gap-2"
                      >
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[9px] font-bold tracking-[0.16em] uppercase ${
                            theme === 'moonlit'
                              ? 'border-amber-200/30 bg-amber-200/10 text-amber-200'
                              : MOOD_META[slot.card.mood].pillClass
                          }`}
                        >
                          {MOOD_META[slot.card.mood].shortLabel}
                        </span>
                        <p
                          className="text-sm italic leading-relaxed"
                          style={{ fontFamily: 'var(--font-serif-display)', color: 'var(--text-primary)' }}
                        >
                          “{slot.fortune.text}”
                        </p>
                        <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          — {slot.fortune.author}
                        </p>
                        <button
                          onClick={() => saveSpreadCard(slot)}
                          disabled={savedPositions.includes(slot.position)}
                          className="mt-1 inline-flex cursor-pointer items-center gap-1 rounded-full border border-amber-500/25 px-3 py-1 text-[11px] font-semibold opacity-80 transition hover:opacity-100 disabled:cursor-default disabled:opacity-50"
                        >
                          {asciiMode ? <span className="font-mono">{savedPositions.includes(slot.position) ? '[v]' : '[^]'}</span> : <Bookmark className="h-3 w-3" />}
                          <span>{savedPositions.includes(slot.position) ? 'Saved' : 'Save'}</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>

            {/* Spread controls */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {!allRevealed && (
                <MagneticButton
                  onClick={handleRevealAll}
                  className="cursor-pointer rounded-full bg-gradient-to-r from-[#a66746] to-[#cc8563] px-5 py-2 text-xs font-bold tracking-[0.16em] text-amber-50 uppercase shadow-md"
                  style={{ fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-caps)' }}
                >
                  {asciiMode ? <span className="font-mono">[o]</span> : <Eye className="h-3.5 w-3.5" />}
                  <span>Reveal All</span>
                </MagneticButton>
              )}

              <MagneticButton
                onClick={handleReset}
                className={`cursor-pointer rounded-full border px-5 py-2 text-xs font-semibold ${
                  theme === 'moonlit'
                    ? 'border-amber-200/25 bg-white/10 text-amber-100'
                    : 'border-amber-900/20 bg-white/80 text-[#5c3e2c]'
                }`}
              >
                {asciiMode ? <span className="font-mono">[&lt;]</span> : <RefreshCw className="h-3.5 w-3.5" />}
                <span>New Spread</span>
              </MagneticButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </TileWindow>
    </section>
  );
}
