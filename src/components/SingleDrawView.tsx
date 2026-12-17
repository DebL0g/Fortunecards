import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bookmark,
  BookmarkCheck,
  CalendarHeart,
  Check,
  Copy,
  MoreHorizontal,
  RefreshCw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { CARDS, FORTUNES, MOOD_META } from '../data/oracleData';
import type { Fortune, Mood, OracleCard, ReadingEntry, ThemeMode } from '../types/oracle';
import { getDailyReading } from '../utils/daily';
import { matchIntentionToReading } from '../utils/intentMatcher';
import {
  playCardFlip,
  playShuffleChime,
  playSoftPop,
  playSparkleSound,
  playTempleBell,
} from '../utils/sound';
import {
  MagneticButton,
  OriginAwareMenu,
  SkeletonHandoff,
  TapPillGlide,
  type OriginMenuItem,
  type PillOption,
} from './motion/TactilePrimitives';
import { OracleCardView } from './OracleCardView';
import { SparkleBurst } from './SparkleBurst';
import { TileWindow } from './TileWindow';

interface SingleDrawViewProps {
  theme: ThemeMode;
  asciiMode: boolean;
  soundEnabled: boolean;
  onDiscoverCard: (cardId: string, opts?: { daily?: boolean; shared?: boolean }) => void;
  onSaveEntry: (entry: ReadingEntry) => void;
  onToast: (message: string) => void;
}

// Shared readings live in the URL hash: #card=<id>&q=<quote index within the card's mood>
function readingFromHash(): { card: OracleCard; fortune: Fortune } | null {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const card = CARDS.find((c) => c.id === params.get('card'));
  if (!card) return null;
  const pool = FORTUNES[card.mood];
  const idx = Number(params.get('q'));
  const fortune = Number.isInteger(idx) && pool[idx] ? pool[idx] : pool[0];
  return { card, fortune };
}

function shareLinkFor(card: OracleCard, fortune: Fortune): string {
  const idx = FORTUNES[card.mood].findIndex((f) => f.text === fortune.text);
  const q = idx >= 0 ? `&q=${idx}` : '';
  return `${window.location.origin}${window.location.pathname}#card=${card.id}${q}`;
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
  const [resonanceNote, setResonanceNote] = useState<string | null>(null);
  // The question as it was asked — frozen at draw time so later typing doesn't rewrite the reading
  const [askedQuestion, setAskedQuestion] = useState<string | null>(null);
  const [releasedWorry, setReleasedWorry] = useState<string | null>(null);
  const [isDaily, setIsDaily] = useState(false);
  const [dailyDateLabel, setDailyDateLabel] = useState('');
  const [flipped, setFlipped] = useState(false);
  const [shuffling, setShuffling] = useState(false);
  const [readingLoading, setReadingLoading] = useState(false);
  const [sparkleKey, setSparkleKey] = useState(0);
  const [savedCurrent, setSavedCurrent] = useState(false);
  const [copied, setCopied] = useState(false);
  const handoffTimer = useRef<number | undefined>(undefined);
  const redrawTimer = useRef<number | undefined>(undefined);

  // Open a reading someone shared with you
  useEffect(() => {
    const shared = readingFromHash();
    if (!shared) return;
    setCurrentCard(shared.card);
    setCurrentFortune(shared.fortune);
    setResonanceNote('A reading someone shared with you from the pond.');
    setFlipped(true);
    onDiscoverCard(shared.card.id, { shared: true });
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }, []);

  const triggerSkeletonHandoff = (onComplete: () => void) => {
    window.clearTimeout(handoffTimer.current);
    setReadingLoading(true);
    handoffTimer.current = window.setTimeout(() => {
      onComplete();
      setReadingLoading(false);
    }, 380);
  };

  const handleShuffle = () => {
    if (shuffling) return;
    playShuffleChime(soundEnabled);
    setFlipped(false);
    setReadingLoading(false);
    setSavedCurrent(false);
    setShuffling(true);
    window.setTimeout(() => {
      setShuffling(false);
    }, 680);
  };

  const performDraw = (overrideMood?: Mood | 'all', customQuestion?: string) => {
    if (shuffling) return;
    const activeMood = overrideMood ?? moodFilter;
    const query = (customQuestion ?? intention).trim();

    let chosen: OracleCard;
    let fortune: Fortune;
    let note: string | null = null;

    if (query) {
      const matched = matchIntentionToReading(query, activeMood);
      chosen = matched.card;
      fortune = matched.fortune;
      note = matched.resonanceNote;
    } else {
      const eligible =
        activeMood === 'all' ? CARDS : CARDS.filter((c) => c.mood === activeMood);
      chosen = eligible[Math.floor(Math.random() * eligible.length)];
      const pool = FORTUNES[chosen.mood];
      fortune = pool[Math.floor(Math.random() * pool.length)];
    }

    setCurrentCard(chosen);
    setCurrentFortune(null);
    setAskedQuestion(query || null);
    setResonanceNote(note);
    setIsDaily(false);
    setSavedCurrent(false);
    setCopied(false);
    setFlipped(true);
    setSparkleKey((k) => k + 1);
    playCardFlip(soundEnabled);
    onDiscoverCard(chosen.id);
    window.dispatchEvent(new CustomEvent('oracle:ripple'));

    // Skeleton Handoff: shimmer reading skeleton morphs smoothly into the fortune
    triggerSkeletonHandoff(() => {
      setCurrentFortune(fortune);
    });
  };

  const handleIntentSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const raw = intention.trim();
    if (!raw) {
      performDraw();
      return;
    }

    // Fun unixporn / shrine slash commands
    const cmd = raw.toLowerCase();
    if (cmd === '/bell') {
      playTempleBell(soundEnabled);
      window.dispatchEvent(new CustomEvent('oracle:ripple'));
      setIntention('');
      onToast('Singing bowl resonates across the pond');
      return;
    }
    if (cmd === '/feed') {
      playSparkleSound(soundEnabled);
      window.dispatchEvent(new CustomEvent('oracle:ripple'));
      setIntention('');
      onToast('Tossed ripples for the koi');
      return;
    }
    if (cmd === '/daily') {
      setIntention('');
      handleDailyDraw();
      return;
    }
    if (cmd === '/shuffle') {
      setIntention('');
      handleShuffle();
      return;
    }
    if (cmd === '/clear' || cmd === '/reset') {
      setIntention('');
      handleReset();
      return;
    }

    // Ask the water: draw a card matched to the user's question/feeling
    performDraw(undefined, raw);
  };

  const handleReleaseWorry = () => {
    const raw = intention.trim();
    if (!raw) return;
    playTempleBell(soundEnabled);
    window.dispatchEvent(new CustomEvent('oracle:ripple'));
    setReleasedWorry(raw);
    setIntention('');
    onToast('Released into the pond — let it drift away');
    window.setTimeout(() => setReleasedWorry(null), 3200);
  };

  const handleDraw = () => {
    if (shuffling) return;
    if (flipped) {
      handleReset();
      return;
    }
    performDraw();
  };

  const handleDailyDraw = () => {
    if (shuffling) return;
    const { card, fortune, dateLabel } = getDailyReading();
    setCurrentCard(card);
    setCurrentFortune(null);
    setAskedQuestion(null);
    setResonanceNote('Today’s steady current, shared by everyone who visits the pond today.');
    setIsDaily(true);
    setDailyDateLabel(dateLabel);
    setSavedCurrent(false);
    setCopied(false);
    setFlipped(true);
    setSparkleKey((k) => k + 1);
    playCardFlip(soundEnabled);
    onDiscoverCard(card.id, { daily: true });
    window.dispatchEvent(new CustomEvent('oracle:ripple'));

    triggerSkeletonHandoff(() => {
      setCurrentFortune(fortune);
    });
  };

  const handleReset = () => {
    window.clearTimeout(handoffTimer.current);
    window.clearTimeout(redrawTimer.current);
    playSoftPop(soundEnabled);
    setFlipped(false);
    setReadingLoading(false);
    setSavedCurrent(false);
    setCopied(false);
  };

  // Flip the card face-down, then draw a fresh one once the flip settles
  const handleDrawAgain = () => {
    handleReset();
    redrawTimer.current = window.setTimeout(() => performDraw(), 420);
  };

  const handleSave = () => {
    if (!currentCard || !currentFortune || savedCurrent || readingLoading) return;
    const entry: ReadingEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      intention: askedQuestion ?? undefined,
      isDaily,
      card: currentCard,
      fortune: currentFortune,
    };
    onSaveEntry(entry);
    setSavedCurrent(true);
    playSparkleSound(soundEnabled);
    onToast('Saved to ~/oracle/journal.log');
  };

  const handleCopy = async () => {
    if (!currentCard || !currentFortune || readingLoading) return;
    const text = `✦ ${currentCard.name} (${currentCard.word})\n"${currentFortune.text}" — ${currentFortune.author}\nWater's Whisper: ${currentCard.whisper}\n\n${shareLinkFor(currentCard, currentFortune)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      playSoftPop(soundEnabled);
      onToast('Copied your fortune + a link to this reading');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast('Could not copy automatically');
    }
  };

  const moodOptions: PillOption<Mood | 'all'>[] = [
    { id: 'all', label: 'All', prefix: <span>{asciiMode ? '[~]' : '🌊'}</span> },
    { id: 'good', label: 'Auspicious', prefix: <span>{asciiMode ? '[*]' : '✨'}</span> },
    { id: 'neutral', label: 'Contemplative', prefix: <span>{asciiMode ? '(c)' : '🌙'}</span> },
    { id: 'bad', label: 'Growth', prefix: <span>{asciiMode ? '(@)' : '🌸'}</span> },
    { id: 'funny', label: 'Whimsical', prefix: <span>{asciiMode ? '(:3)' : '🫧'}</span> },
  ];

  const ritualMenuItems: OriginMenuItem[] = [
    {
      id: 'ritual-auspicious',
      label: 'Pull Auspicious Current',
      icon: <span>{asciiMode ? '[*]' : '✨'}</span>,
      onSelect: () => {
        setMoodFilter('good');
        performDraw('good');
      },
    },
    {
      id: 'ritual-whimsical',
      label: 'Pull Whimsical Current',
      icon: <span>{asciiMode ? '(:3)' : '🫧'}</span>,
      onSelect: () => {
        setMoodFilter('funny');
        performDraw('funny');
      },
    },
    {
      id: 'ritual-daily',
      label: 'Card of the Day',
      icon: <span>{asciiMode ? '[#]' : '📅'}</span>,
      onSelect: handleDailyDraw,
    },
    {
      id: 'ritual-shuffle',
      label: 'Shuffle Deck',
      icon: <span>{asciiMode ? '[~]' : '🔀'}</span>,
      onSelect: handleShuffle,
    },
  ];

  const pillClass = asciiMode
    ? theme === 'moonlit'
      ? 'bg-amber-300/20 ring-1 ring-amber-200/50'
      : 'bg-[#223699]/12 ring-1 ring-[#223699]/40'
    : theme === 'moonlit'
      ? 'bg-amber-200/20 ring-1 ring-amber-200/45'
      : 'bg-amber-100/95 ring-1 ring-amber-500/40 shadow-sm';

  // Reading Skeleton used by SkeletonHandoff
  const readingSkeleton = (
    <div className="flex flex-col items-center gap-3.5 py-5 text-center">
      <div className="skeleton-bar h-5 w-28 rounded-full" />
      <div className="skeleton-bar h-3 w-40 rounded-full" />
      <div className="mt-2 flex w-full max-w-md flex-col items-center gap-2.5">
        <div className="skeleton-bar h-5 w-11/12 rounded-lg" />
        <div className="skeleton-bar h-5 w-4/5 rounded-lg" />
        <div className="skeleton-bar h-3.5 w-32 rounded-full" />
      </div>
      <div className="skeleton-bar mt-3 h-16 w-full rounded-2xl" />
      <span className="font-mono text-[10px] tracking-[0.2em] uppercase opacity-60">
        reading the water currents...
      </span>
    </div>
  );

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-3 pb-8 pt-3 sm:px-5 sm:pt-4">
      {/* Hyprland Asymmetric Bento Tiling Grid */}
      <div className="grid w-full grid-cols-1 gap-3.5 lg:grid-cols-12">
        {/* LEFT COLUMN (7 cols): Intent Tile + Reading Log Tile */}
        <div className="order-2 flex flex-col gap-3.5 lg:order-1 lg:col-span-7">
          {/* TILE 1: ~/oracle/intent.sh */}
          <TileWindow
            title="~/oracle/intent.sh"
            badge={moodFilter === 'all' ? 'ALL CURRENTS' : moodFilter}
            theme={theme}
            asciiMode={asciiMode}
            bodyClassName="p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h1
                className={`${
                  asciiMode ? 'text-sm sm:text-base' : 'text-lg sm:text-xl'
                } italic tracking-wide`}
                style={{
                  fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-display)',
                  color: 'var(--text-primary)',
                }}
              >
                {asciiMode
                  ? '~* let the water tell you something true *~'
                  : 'let the water tell you something true'}
              </h1>
              <span className="hidden shrink-0 whitespace-nowrap font-mono text-[10px] opacity-60 sm:inline">
                {asciiMode ? `\\(|)/ ${CARDS.length} cards` : `🪷 ${CARDS.length} cards`}
              </span>
            </div>

            {asciiMode && (
              <pre
                className={`overflow-x-auto rounded-lg border border-dashed px-3 py-1.5 text-center font-mono text-[9px] leading-[1.15] ${
                  theme === 'moonlit'
                    ? 'border-amber-200/30 bg-black/20 text-amber-200/85'
                    : 'border-[#223699]/25 bg-white/60 text-[#223699]/80'
                }`}
                aria-hidden="true"
              >
                {`   .  *  \\(|)/  ~  STILL WATER TEMPLE SHRINE  ~  \\(|)/  *  .\n  ~~~~~~ (====) ~~~~~ ><(((º> ~~~~~ (====) ~~~~~~`}
              </pre>
            )}

            {/* Interactive Ask-the-Water & Worry-Release form */}
            <form
              onSubmit={handleIntentSubmit}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 transition focus-within:ring-2 focus-within:ring-amber-400/50 ${
                theme === 'moonlit'
                  ? 'border-amber-200/20 bg-black/25'
                  : 'border-amber-900/15 bg-white/75'
              }`}
            >
              <span className="font-mono text-xs font-bold opacity-75">
                {asciiMode ? '>_ ' : '🪷'}
              </span>
              <input
                type="text"
                value={intention}
                onChange={(e) => setIntention(e.target.value)}
                maxLength={120}
                placeholder={INTENTION_PROMPTS[placeholderIdx]}
                className="w-full bg-transparent py-1 text-xs font-medium outline-none placeholder:opacity-55 sm:text-sm"
                style={{ color: 'var(--text-primary)' }}
              />

              {intention.trim() && (
                <button
                  type="button"
                  onClick={handleReleaseWorry}
                  title="Dissolve this worry into the koi pond"
                  className={`shrink-0 cursor-pointer rounded-lg border px-2 py-1 font-mono text-[10px] font-bold transition hover:brightness-105 ${
                    theme === 'moonlit'
                      ? 'border-rose-300/30 bg-rose-400/15 text-rose-200'
                      : 'border-rose-400/35 bg-rose-50 text-rose-800'
                  }`}
                >
                  {asciiMode ? '[~] Release' : 'Release'}
                </button>
              )}

              <button
                type="submit"
                title="Ask the water and draw a matched card (Enter)"
                className="shrink-0 cursor-pointer rounded-lg bg-gradient-to-r from-[#a66746] to-[#cc8460] px-2.5 py-1 font-mono text-[10px] font-bold text-amber-50 shadow-sm transition hover:brightness-105 active:scale-95"
              >
                {asciiMode ? '[↵] Ask' : 'Ask ↵'}
              </button>
            </form>

            {releasedWorry ? (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="font-mono text-[11px] italic opacity-80"
              >
                ~ “{releasedWorry}” drifted gently into the pond ~
              </motion.p>
            ) : (
              <p className="font-mono text-[10px] opacity-55">
                Press Enter to draw a question-matched card · click Release to let a worry go · try /bell, /feed, /daily
              </p>
            )}

            {/* Tap Pill Glide Mood Selector */}
            <div className="flex items-center justify-between gap-2">
              <TapPillGlide
                options={moodOptions}
                value={moodFilter}
                onChange={(m) => {
                  setMoodFilter(m);
                  playSoftPop(soundEnabled);
                }}
                layoutId="moodFilterPill"
                pillClassName={pillClass}
                activeTextClass={theme === 'moonlit' ? 'font-bold text-amber-100' : 'font-bold text-amber-950'}
                inactiveTextClass="font-medium opacity-70 hover:opacity-100"
                compact
              />
            </div>
          </TileWindow>

          {/* TILE 2: ~/oracle/reading.log with SKELETON HANDOFF */}
          <TileWindow
            title="~/oracle/reading.log"
            badge={readingLoading ? 'SYNCING...' : flipped ? 'REVEALED' : 'IDLE'}
            theme={theme}
            asciiMode={asciiMode}
            delay={0.05}
            className="flex-1"
            bodyClassName="p-6 sm:p-7 flex flex-col justify-center"
          >
            <SkeletonHandoff
              loading={readingLoading}
              skeleton={readingSkeleton}
              contentKey={
                flipped && currentCard && currentFortune
                  ? `reading-${currentCard.id}-${sparkleKey}`
                  : 'idle'
              }
            >
              {!flipped || !currentCard || !currentFortune ? (
                <div className="py-4 text-center">
                  <div className="mb-3 flex items-baseline justify-center gap-2 text-amber-500/80">
                    <span className="text-lg">{asciiMode ? '*' : '✦'}</span>
                    <span className="text-sm">{asciiMode ? '+' : '✧'}</span>
                    <span className="text-xs">{asciiMode ? 'o' : '🫧'}</span>
                  </div>

                  <h2
                    className="mb-2.5 text-2xl italic leading-relaxed"
                    style={{
                      fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-display)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    What does the water hold for you today?
                  </h2>

                  <p
                    className="mx-auto mb-5 max-w-md text-sm italic leading-relaxed sm:text-base"
                    style={{
                      fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-body)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    Sweep across the deck to feel it tilt, then touch it when you&apos;re ready to draw.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[10px] opacity-65">
                    <span className="rounded-full border border-current/20 px-2.5 py-0.5">
                      [1-4] workspaces
                    </span>
                    <span className="rounded-full border border-current/20 px-2.5 py-0.5">
                      [A] ascii mode
                    </span>
                    <span className="rounded-full border border-current/20 px-2.5 py-0.5">
                      [T] dusk/sunlit
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-[10px] font-bold tracking-[0.18em] uppercase ${
                        theme === 'moonlit'
                          ? 'border-amber-200/35 bg-amber-200/15 text-amber-200'
                          : MOOD_META[currentCard.mood].pillClass
                      }`}
                      style={{ fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-caps)' }}
                    >
                      {asciiMode
                        ? `[${currentCard.mood === 'good' ? '*' : currentCard.mood === 'neutral' ? 'c' : currentCard.mood === 'bad' ? '@' : ':3'}] ${MOOD_META[currentCard.mood].shortLabel}`
                        : MOOD_META[currentCard.mood].label}
                    </span>

                    {isDaily && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-200/30 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-200">
                        {asciiMode ? '[#]' : <CalendarHeart className="h-3 w-3" />}
                        Daily · {dailyDateLabel}
                      </span>
                    )}
                  </div>

                  <p
                    className="mb-2 text-xs font-semibold tracking-[0.24em] uppercase"
                    style={{
                      fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-caps)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {currentCard.numeral} · {currentCard.name}
                  </p>

                  {askedQuestion && (
                    <p className="mx-auto mb-2 inline-block rounded-full bg-amber-500/10 px-3 py-1 text-xs italic opacity-85">
                      “{askedQuestion}”
                    </p>
                  )}

                  {resonanceNote && (
                    <p className="mx-auto mb-3 max-w-md font-mono text-[11px] opacity-75">
                      {asciiMode ? `> ${resonanceNote}` : `🪷 ${resonanceNote}`}
                    </p>
                  )}

                  <blockquote
                    className="mb-2 text-xl italic leading-relaxed sm:text-[1.38rem]"
                    style={{
                      fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-display)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    “{currentFortune.text}”
                  </blockquote>

                  <p
                    className="mb-4 text-sm font-medium"
                    style={{
                      fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-body)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    — {currentFortune.author}
                  </p>

                  <div
                    className={`mb-5 rounded-2xl border px-4 py-3 text-left text-xs leading-relaxed sm:text-[13px] ${
                      theme === 'moonlit'
                        ? 'border-amber-200/15 bg-[#3a2630]/60 text-amber-50'
                        : 'border-amber-800/10 bg-amber-50/75 text-[#614635]'
                    }`}
                  >
                    <span className="mb-0.5 block text-[10px] font-bold tracking-[0.2em] uppercase opacity-75">
                      {asciiMode ? '>_ ' : '🫧 '}Water&apos;s Gentle Advice · {currentCard.word}
                    </span>
                    {currentCard.whisper}
                  </div>

                  {/* Magnetic Action Buttons */}
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <MagneticButton
                      onClick={handleSave}
                      disabled={savedCurrent}
                      className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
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
                    </MagneticButton>

                    <MagneticButton
                      onClick={handleCopy}
                      className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                        theme === 'moonlit'
                          ? 'border-amber-200/25 bg-white/10 text-amber-100 hover:bg-white/15'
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
                    </MagneticButton>

                    <MagneticButton
                      onClick={handleDrawAgain}
                      className="cursor-pointer rounded-full bg-gradient-to-r from-[#b57452] to-[#cc8460] px-4 py-2 text-xs font-semibold text-amber-50 shadow-md shadow-amber-900/15 hover:brightness-105"
                    >
                      {asciiMode ? <span className="font-mono">[&lt;]</span> : <RefreshCw className="h-3.5 w-3.5" />}
                      <span>Draw Again</span>
                    </MagneticButton>
                  </div>
                </div>
              )}
            </SkeletonHandoff>
          </TileWindow>
        </div>

        {/* RIGHT COLUMN (5 cols): ~/oracle/deck.card with VELOCITY TILT + MAGNETIC BUTTONS */}
        <TileWindow
          title="~/oracle/deck.card"
          badge={shuffling ? 'SHUFFLING' : flipped ? 'DRAWN' : 'VELOCITY TILT'}
          theme={theme}
          asciiMode={asciiMode}
          delay={0.08}
          className="order-1 lg:order-2 lg:col-span-5"
          bodyClassName="p-6 flex flex-col items-center justify-between gap-6"
        >
          <div className="relative mt-2">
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
                  ? 'border-amber-200/25 bg-[#3a2630]'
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
                  ? 'border-amber-200/30 bg-[#46303a]'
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

          {/* Magnetic Deck Controls + Origin-Aware Ritual Menu */}
          <div className="flex w-full flex-wrap items-center justify-center gap-2">
            <MagneticButton
              onClick={handleDraw}
              disabled={shuffling}
              strength={0.34}
              className="cursor-pointer rounded-full bg-gradient-to-r from-[#a66746] via-[#bf7956] to-[#d28b69] px-5 py-2.5 text-xs font-bold tracking-[0.16em] text-amber-50 uppercase shadow-lg shadow-amber-900/20 hover:shadow-xl disabled:opacity-50"
              style={{ fontFamily: asciiMode ? 'var(--font-cute)' : 'var(--font-serif-caps)' }}
            >
              {asciiMode ? <span className="font-mono">[*]</span> : <Sparkles className="h-3.5 w-3.5" />}
              <span>{flipped ? 'Reset Deck' : 'Draw Fortune'}</span>
            </MagneticButton>

            <MagneticButton
              onClick={handleShuffle}
              disabled={shuffling}
              title="Shuffle the deck"
              className={`cursor-pointer rounded-full border px-3.5 py-2.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                theme === 'moonlit'
                  ? 'border-amber-200/25 bg-white/10 text-amber-100 hover:bg-white/15'
                  : 'border-amber-900/20 bg-white/75 text-[#644432] hover:bg-white'
              }`}
            >
              {asciiMode ? (
                <span className="font-mono">[~]</span>
              ) : (
                <Shuffle className={`h-3.5 w-3.5 ${shuffling ? 'animate-spin' : ''}`} />
              )}
              <span>Shuffle</span>
            </MagneticButton>

            <MagneticButton
              onClick={handleDailyDraw}
              disabled={shuffling}
              title="Draw your deterministic Card of the Day"
              className={`cursor-pointer rounded-full border px-3.5 py-2.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                theme === 'moonlit'
                  ? 'border-amber-200/30 bg-amber-300/15 text-amber-100 hover:bg-amber-300/25'
                  : 'border-amber-500/35 bg-amber-100/80 text-amber-950 hover:bg-amber-100'
              }`}
            >
              {asciiMode ? <span className="font-mono">[#]</span> : <CalendarHeart className="h-3.5 w-3.5" />}
              <span>Daily</span>
            </MagneticButton>

            {/* Origin-Aware Menu blooming UPWARD from this button */}
            <OriginAwareMenu
              title="Deck Rituals"
              align="right"
              direction="up"
              items={ritualMenuItems}
              trigger={
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full border transition hover:scale-105 ${
                    theme === 'moonlit'
                      ? 'border-amber-200/25 bg-white/10 text-amber-100'
                      : 'border-amber-900/20 bg-white/75 text-[#644432]'
                  }`}
                  title="Deck Rituals Menu"
                >
                  {asciiMode ? <span className="font-mono text-xs">...</span> : <MoreHorizontal className="h-4 w-4" />}
                </span>
              }
            />
          </div>
        </TileWindow>
      </div>
    </section>
  );
}
