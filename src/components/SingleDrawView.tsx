import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  BookmarkCheck,
  CalendarHeart,
  Check,
  Copy,
  RefreshCw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { CARDS, FORTUNES, MOOD_META } from '../data/oracleData';
import type { Fortune, Mood, OracleCard, ReadingEntry, ThemeMode } from '../types/oracle';
import { getDailyReading } from '../utils/daily';
import { playCardFlip, playShuffleChime, playSoftPop, playSparkleSound } from '../utils/sound';
import { OracleCardView } from './OracleCardView';
import { SparkleBurst } from './SparkleBurst';

interface SingleDrawViewProps {
  theme: ThemeMode;
  asciiMode: boolean;
  soundEnabled: boolean;
  onDiscoverCard: (cardId: string) => void;
  onSaveEntry: (entry: ReadingEntry) => void;
  onToast: (message: string) => void;
}

const INTENTION_PROMPTS = [
  'What does my heart need to hear today?',
  'Should I take a cozy rest or chase the spark?',
  'What gentle shift is swimming toward me?',
  'Whisper a wish or question to the water...',
];

export function SingleDrawView({
  theme,
  asciiMode,
  soundEnabled,
  onDiscoverCard,
  onSaveEntry,
  onToast,
}: SingleDrawViewProps) {
  const [moodFilter, setMoodFilter] = useState<Mood | 'all'>('all');
  const [intention, setIntention] = useState('');
  const [placeholderIdx] = useState(() => Math.floor(Math.random() * INTENTION_PROMPTS.length));

  const [currentCard, setCurrentCard] = useState<OracleCard | null>(null);
  const [currentFortune, setCurrentFortune] = useState<Fortune | null>(null);
  const [isDaily, setIsDaily] = useState(false);
  const [dailyDateLabel, setDailyDateLabel] = useState('');
  const [flipped, setFlipped] = useState(false);
  const [shuffling, setShuffling] = useState(false);
  const [sparkleKey, setSparkleKey] = useState(0);
  const [savedCurrent, setSavedCurrent] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShuffle = () => {
    if (shuffling) return;
    playShuffleChime(soundEnabled);
    setFlipped(false);
    setSavedCurrent(false);
    setShuffling(true);
    setTimeout(() => {
      setShuffling(false);
    }, 680);
  };

  const handleDraw = () => {
    if (shuffling) return;
    if (flipped) {
      handleReset();
      return;
    }

    const eligible =
      moodFilter === 'all' ? CARDS : CARDS.filter((c) => c.mood === moodFilter);
    const chosen = eligible[Math.floor(Math.random() * eligible.length)];
    const pool = FORTUNES[chosen.mood];
    const fortune = pool[Math.floor(Math.random() * pool.length)];

    setCurrentCard(chosen);
    setCurrentFortune(fortune);
    setIsDaily(false);
    setSavedCurrent(false);
    setCopied(false);
    setFlipped(true);
    setSparkleKey((k) => k + 1);
    playCardFlip(soundEnabled);
    onDiscoverCard(chosen.id);
  };

  const handleDailyDraw = () => {
    if (shuffling) return;
    const { card, fortune, dateLabel } = getDailyReading();
    setCurrentCard(card);
    setCurrentFortune(fortune);
    setIsDaily(true);
    setDailyDateLabel(dateLabel);
    setSavedCurrent(false);
    setCopied(false);
    setFlipped(true);
    setSparkleKey((k) => k + 1);
    playCardFlip(soundEnabled);
    onDiscoverCard(card.id);
    onToast(`Revealed today's fortune (${dateLabel}) ✦`);
  };

  const handleReset = () => {
    playSoftPop(soundEnabled);
    setFlipped(false);
    setSavedCurrent(false);
    setCopied(false);
  };

  const handleSave = () => {
    if (!currentCard || !currentFortune || savedCurrent) return;
    const entry: ReadingEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      intention: intention.trim() || undefined,
      isDaily,
      card: currentCard,
      fortune: currentFortune,
    };
    onSaveEntry(entry);
    setSavedCurrent(true);
    playSparkleSound(soundEnabled);
    onToast('Saved to your Water Journal ✿');
  };

  const handleCopy = async () => {
    if (!currentCard || !currentFortune) return;
    const text = `✦ ${currentCard.name} (${currentCard.symbol} ${currentCard.word})\n"${currentFortune.text}" — ${currentFortune.author}\nWater's Whisper: ${currentCard.whisper}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      playSoftPop(soundEnabled);
      onToast('Fortune copied to clipboard 🫧');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast('Could not copy automatically');
    }
  };

  const filterChips: { id: Mood | 'all'; label: string; icon: string; asciiIcon: string }[] = [
    { id: 'all', label: 'All Currents', icon: '🌊', asciiIcon: '[~]' },
    { id: 'good', label: 'Auspicious', icon: '✨', asciiIcon: '[*]' },
    { id: 'neutral', label: 'Contemplative', icon: '🌙', asciiIcon: '(c)' },
    { id: 'bad', label: 'Growth', icon: '🌸', asciiIcon: '(@)' },
    { id: 'funny', label: 'Whimsical', icon: '🫧', asciiIcon: '(:3)' },
  ];

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 pb-10 pt-4 sm:pt-6">
      {/* Top poetic heading */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="mb-5 text-center"
      >
        <div className="mb-1.5 flex items-center justify-center gap-3 opacity-70">
          <span className="h-[1px] w-12 bg-gradient-to-r from-transparent via-amber-500/70 to-transparent" />
          <span className="text-xs text-amber-500">{asciiMode ? '*' : '✦'}</span>
          <span className="h-[1px] w-12 bg-gradient-to-r from-transparent via-amber-500/70 to-transparent" />
        </div>
        <h1
          className="text-2xl italic tracking-wide sm:text-3xl"
          style={{
            fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-display)',
            color: 'var(--text-primary)',
          }}
        >
          {asciiMode ? '~* let the water tell you something true *~ (｡•̀ᴗ-)✧' : 'let the water tell you something true'}
        </h1>
        <p
          className="mt-1 text-[10px] tracking-[0.28em] uppercase"
          style={{ fontFamily: 'var(--font-serif-caps)', color: 'var(--text-muted)' }}
        >
          draw a card · receive what you need · release what you don&apos;t
        </p>
      </motion.div>

      {/* Intention input + Mood filter bar */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="mb-7 flex w-full max-w-2xl flex-col items-center gap-3"
      >
        <div className="oracle-glass flex w-full items-center gap-2 rounded-full px-4 py-2 transition-all focus-within:ring-2 focus-within:ring-amber-300/60">
          <span className="font-mono text-sm opacity-75">{asciiMode ? '>_ ' : '🫧'}</span>
          <input
            type="text"
            value={intention}
            onChange={(e) => setIntention(e.target.value)}
            maxLength={120}
            placeholder={INTENTION_PROMPTS[placeholderIdx]}
            className="w-full bg-transparent text-xs font-medium outline-none placeholder:opacity-55 sm:text-sm"
            style={{ color: 'var(--text-primary)' }}
          />
          {intention && (
            <button
              onClick={() => setIntention('')}
              className="cursor-pointer rounded-full px-2 py-0.5 text-[11px] opacity-60 hover:opacity-100"
            >
              clear
            </button>
          )}
        </div>

        {/* Mood filter pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {filterChips.map((chip) => {
            const active = moodFilter === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => {
                  setMoodFilter(chip.id);
                  playSoftPop(soundEnabled);
                }}
                className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-all hover:-translate-y-0.5 ${
                  active
                    ? theme === 'moonlit'
                      ? 'border-amber-200/50 bg-amber-200/20 text-amber-100 shadow-sm'
                      : 'border-amber-500/40 bg-amber-100/90 text-amber-950 shadow-sm'
                    : theme === 'moonlit'
                      ? 'border-purple-200/15 bg-white/5 text-purple-200/75 hover:bg-white/10'
                      : 'border-amber-900/10 bg-white/50 text-[#7a5c49] hover:bg-white/80'
                }`}
              >
                <span>{asciiMode ? chip.asciiIcon : chip.icon}</span>
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Main two-column Sanctuary */}
      <div className="grid w-full max-w-4xl grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10">
        {/* LEFT PANEL: Placeholder or Fortune Reading */}
        <div className="order-2 md:order-1 md:col-span-7">
          <AnimatePresence mode="wait">
            {!flipped || !currentCard || !currentFortune ? (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.45 }}
                className="oracle-glass rounded-[30px] px-7 py-9 text-center sm:px-9 sm:py-11"
              >
                <div className="mb-4 flex items-baseline justify-center gap-2 text-amber-500/80">
                  <motion.span
                    animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.15, 0.9] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="text-xl"
                  >
                    {asciiMode ? '*' : '✦'}
                  </motion.span>
                  <motion.span
                    animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.15, 0.9] }}
                    transition={{ duration: 3, delay: 0.8, repeat: Infinity }}
                    className="text-sm"
                  >
                    {asciiMode ? '+' : '✧'}
                  </motion.span>
                  <motion.span
                    animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.15, 0.9] }}
                    transition={{ duration: 3, delay: 1.6, repeat: Infinity }}
                    className="text-xs"
                  >
                    {asciiMode ? 'o' : '🫧'}
                  </motion.span>
                </div>

                <h2
                  className="mb-3 text-2xl italic leading-relaxed sm:text-[1.7rem]"
                  style={{ fontFamily: 'var(--font-serif-display)', color: 'var(--text-primary)' }}
                >
                  What does the water
                  <br />
                  hold for you today?
                </h2>

                <div className="mx-auto my-4 h-[1px] w-12 bg-amber-600/30" />

                <p
                  className="mx-auto mb-5 max-w-sm text-base italic leading-relaxed"
                  style={{ fontFamily: 'var(--font-serif-body)', color: 'var(--text-secondary)' }}
                >
                  Shuffle your intentions, choose a current above, and touch the deck when your heart feels ready to receive.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span
                    className="rounded-full border border-amber-500/20 px-3 py-1 text-[10px] tracking-[0.22em] uppercase"
                    style={{ fontFamily: 'var(--font-serif-caps)', color: 'var(--text-muted)' }}
                  >
                    24 watercolor cards
                  </span>
                  <span
                    className="rounded-full border border-amber-500/20 px-3 py-1 text-[10px] tracking-[0.22em] uppercase"
                    style={{ fontFamily: 'var(--font-serif-caps)', color: 'var(--text-muted)' }}
                  >
                    each carries a current
                  </span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`reading-${currentCard.id}-${sparkleKey}`}
                initial={{ opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.97 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="oracle-glass-strong relative overflow-hidden rounded-[30px] px-7 py-7 text-center sm:px-9 sm:py-8"
              >
                {/* Top stars & badges */}
                <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-[10px] font-bold tracking-[0.18em] uppercase ${
                      theme === 'moonlit'
                        ? 'border-amber-200/35 bg-amber-200/15 text-amber-200'
                        : MOOD_META[currentCard.mood].pillClass
                    }`}
                    style={{ fontFamily: 'var(--font-serif-caps)' }}
                  >
                    {MOOD_META[currentCard.mood].label}
                  </span>

                  {isDaily && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-200/30 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-200">
                      {asciiMode ? '[#]' : <CalendarHeart className="h-3 w-3" />}
                      Daily · {dailyDateLabel}
                    </span>
                  )}
                </div>

                <p
                  className="mb-2 text-xs font-semibold tracking-[0.26em] uppercase"
                  style={{ fontFamily: 'var(--font-serif-caps)', color: 'var(--text-muted)' }}
                >
                  {currentCard.numeral} · {currentCard.name}
                </p>

                {intention.trim() && (
                  <p className="mx-auto mb-3 inline-block rounded-full bg-amber-500/10 px-3 py-1 text-xs italic opacity-85">
                    “{intention.trim()}”
                  </p>
                )}

                {/* Main Fortune Quote */}
                <blockquote
                  className="mb-2.5 text-xl italic leading-relaxed sm:text-[1.42rem]"
                  style={{ fontFamily: 'var(--font-serif-display)', color: 'var(--text-primary)' }}
                >
                  “{currentFortune.text}”
                </blockquote>

                <p
                  className="mb-5 text-sm font-medium"
                  style={{ fontFamily: 'var(--font-serif-body)', color: 'var(--text-muted)' }}
                >
                  — {currentFortune.author}
                </p>

                {/* Cute Water's Whisper box */}
                <div
                  className={`mb-5 rounded-2xl border px-4 py-3 text-left text-xs leading-relaxed sm:text-[13px] ${
                    theme === 'moonlit'
                      ? 'border-purple-300/20 bg-purple-950/35 text-purple-100'
                      : 'border-amber-800/10 bg-amber-50/75 text-[#614635]'
                  }`}
                >
                  <span className="mb-0.5 block text-[10px] font-bold tracking-[0.2em] uppercase opacity-75">
                    {asciiMode ? '>_ ' : '🫧 '}Water&apos;s Gentle Advice · {currentCard.word}
                  </span>
                  {currentCard.whisper}
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={handleSave}
                    disabled={savedCurrent}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all hover:-translate-y-0.5 active:scale-95 ${
                      savedCurrent
                        ? 'border-rose-300/60 bg-rose-100/80 text-rose-700'
                        : theme === 'moonlit'
                          ? 'border-amber-200/30 bg-white/10 text-amber-100 hover:bg-white/15'
                          : 'border-amber-800/20 bg-white/75 text-[#5c3e2c] hover:bg-white'
                    }`}
                  >
                    {savedCurrent ? (
                      <>
                        {asciiMode ? <span className="font-mono">[v]</span> : <BookmarkCheck className="h-3.5 w-3.5" />}
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        {asciiMode ? <span className="font-mono">[^]</span> : <Bookmark className="h-3.5 w-3.5" />}
                        <span>Save</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleCopy}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all hover:-translate-y-0.5 active:scale-95 ${
                      theme === 'moonlit'
                        ? 'border-purple-200/25 bg-white/10 text-purple-100 hover:bg-white/15'
                        : 'border-amber-800/20 bg-white/75 text-[#5c3e2c] hover:bg-white'
                    }`}
                  >
                    {asciiMode ? (
                      <span className="font-mono">{copied ? '[v]' : '[=]'}</span>
                    ) : copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copied ? 'Copied' : 'Share'}</span>
                  </button>

                  <button
                    onClick={handleReset}
                    className="flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#b57452] to-[#cc8460] px-4 py-2 text-xs font-semibold text-amber-50 shadow-md shadow-amber-900/15 transition-all hover:-translate-y-0.5 hover:brightness-105 active:scale-95"
                  >
                    {asciiMode ? <span className="font-mono">[&lt;]</span> : <RefreshCw className="h-3.5 w-3.5" />}
                    <span>Draw Again</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT PANEL: Interactive Card Deck */}
        <div className="order-1 flex flex-col items-center gap-5 md:order-2 md:col-span-5">
          <div className="relative">
            {/* Layered deck cards underneath */}
            <motion.div
              animate={
                shuffling
                  ? { x: [-6, -24, -6], rotate: [-2.5, -10, -2.5] }
                  : { x: -7, y: -5, rotate: -2.6 }
              }
              transition={{ duration: 0.6 }}
              className={`pointer-events-none absolute inset-0 rounded-[22px] border opacity-30 ${
                theme === 'moonlit'
                  ? 'border-purple-300/30 bg-[#2c2447]'
                  : 'border-amber-200/40 bg-[#966544]'
              }`}
            />
            <motion.div
              animate={
                shuffling
                  ? { x: [4, 22, 4], rotate: [1.5, 9, 1.5] }
                  : { x: -3.5, y: -2.5, rotate: -1.1 }
              }
              transition={{ duration: 0.6 }}
              className={`pointer-events-none absolute inset-0 rounded-[22px] border opacity-55 ${
                theme === 'moonlit'
                  ? 'border-purple-300/35 bg-[#312850]'
                  : 'border-amber-200/45 bg-[#9a6948]'
              }`}
            />

            <SparkleBurst triggerKey={sparkleKey} asciiMode={asciiMode} />

            <OracleCardView
              card={currentCard}
              flipped={flipped}
              shuffling={shuffling}
              onClick={handleDraw}
              theme={theme}
              asciiMode={asciiMode}
              size="md"
              backLabel={shuffling ? 'Shuffling...' : 'Touch to draw'}
            />
          </div>

          {/* Primary Deck Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              onClick={handleDraw}
              disabled={shuffling}
              className="group flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#a66746] via-[#bf7956] to-[#d28b69] px-6 py-2.5 text-xs font-bold tracking-[0.18em] text-amber-50 uppercase shadow-lg shadow-amber-900/20 transition-all hover:-translate-y-0.5 hover:shadow-xl active:scale-95 disabled:opacity-50"
              style={{ fontFamily: 'var(--font-serif-caps)' }}
            >
              {asciiMode ? (
                <span className="font-mono">[*]</span>
              ) : (
                <Sparkles className="h-3.5 w-3.5 transition-transform group-hover:rotate-12" />
              )}
              <span>{flipped ? 'Reset Deck' : 'Draw Fortune'}</span>
            </button>

            <button
              onClick={handleShuffle}
              disabled={shuffling}
              title="Shuffle the deck"
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2.5 text-xs font-semibold transition-all hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 ${
                theme === 'moonlit'
                  ? 'border-purple-300/25 bg-white/10 text-purple-100 hover:bg-white/15'
                  : 'border-amber-900/20 bg-white/75 text-[#644432] hover:bg-white'
              }`}
            >
              {asciiMode ? (
                <span className="font-mono">[~]</span>
              ) : (
                <Shuffle className={`h-3.5 w-3.5 ${shuffling ? 'animate-spin' : ''}`} />
              )}
              <span>Shuffle</span>
            </button>

            <button
              onClick={handleDailyDraw}
              disabled={shuffling}
              title="Draw your deterministic Card of the Day"
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2.5 text-xs font-semibold transition-all hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 ${
                theme === 'moonlit'
                  ? 'border-amber-200/30 bg-amber-300/15 text-amber-100 hover:bg-amber-300/25'
                  : 'border-amber-500/35 bg-amber-100/80 text-amber-950 hover:bg-amber-100'
              }`}
            >
              {asciiMode ? <span className="font-mono">[#]</span> : <CalendarHeart className="h-3.5 w-3.5" />}
              <span>Daily</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
