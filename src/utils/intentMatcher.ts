import { CARDS, FORTUNES } from '../data/oracleData';
import type { Fortune, Mood, OracleCard } from '../types/oracle';

export interface IntentReading {
  card: OracleCard;
  fortune: Fortune;
  resonanceNote: string;
}

interface ThemeRule {
  keywords: string[];
  cardIds: string[];
  note: string;
}

const THEME_RULES: ThemeRule[] = [
  {
    keywords: ['tired', 'exhausted', 'sleep', 'nap', 'rest', 'burnout', 'burnt', 'lazy', 'overwhelmed', 'stress', 'stressed', 'anxious', 'anxiety', 'panic', 'worry', 'worried', 'scared', 'afraid', 'nervous', 'fear'],
    cardIds: ['sleepy-dragon', 'still-water', 'overfull-cup', 'drifting-cloud', 'fallen-leaf', 'singing-bowl', 'bodhi-leaf', 'cold-mountain', 'temple-cat'],
    note: 'The pond senses heaviness in your shoulders — this current invites gentle rest.',
  },
  {
    keywords: ['love', 'crush', 'heart', 'miss', 'friend', 'relationship', 'lonely', 'alone', 'kind', 'family', 'care'],
    cardIds: ['lotus-root', 'crane', 'drifting-petal', 'empty-bowl', 'still-water', 'tea-whisk', 'prayer-flag', 'jade-flute'],
    note: 'The water answers matters of the heart with softness and metta (loving-kindness).',
  },
  {
    keywords: ['lost', 'confused', 'stuck', 'unsure', 'decision', 'choose', 'choice', 'path', 'direction', 'future', 'career', 'job', 'school', 'exam', 'study', 'focus', 'discipline', 'fight', 'battle', 'strategy'],
    cardIds: ['lantern', 'shrouded-path', 'tangled-thread', 'ink-moon', 'river-stone', 'wooden-sword', 'iron-bell', 'bamboo-brush', 'dharma-wheel', 'narrow-bridge'],
    note: 'When the path feels foggy, stillness and clarity light the next steady step.',
  },
  {
    keywords: ['luck', 'lucky', 'good', 'hope', 'dream', 'wish', 'happy', 'joy', 'money', 'success', 'win', 'new', 'start', 'begin'],
    cardIds: ['golden-fish', 'painted-sky', 'hidden-star', 'rising-kite', 'paper-boat', 'bodhi-leaf', 'mountain-pine', 'clever-magpie', 'plum-blossom', 'jade-flute'],
    note: 'A bright current rises to meet your wish.',
  },
  {
    keywords: ['sad', 'hurt', 'pain', 'cry', 'broken', 'fail', 'failed', 'mistake', 'regret', 'let go', 'forgive', 'heal', 'healing', 'grief'],
    cardIds: ['cracked-vessel', 'fallen-leaf', 'lotus-root', 'drifting-petal', 'river-stone', 'snow-bridge', 'uncarved-block', 'stone-lantern', 'incense-ash'],
    note: 'Like kintsugi and the lotus, what aches is already becoming part of your strength.',
  },
  {
    keywords: ['funny', 'bored', 'snack', 'food', 'eat', 'chaos', 'weird', 'procrastinate', 'coffee', 'tea', 'matcha', 'frog', 'butterfly', 'cat', 'snail'],
    cardIds: ['confused-frog', 'runaway-cart', 'lost-sandal', 'bubble-koi', 'overfull-cup', 'butterfly-dream', 'laughing-monk', 'clever-magpie', 'stubborn-snail', 'temple-cat', 'teapot-moon'],
    note: 'The koi splashed playfully at your question.',
  },
];

// Whole-word match (plus common endings) so "career" doesn't hit "care",
// "interested" doesn't hit "rest", and "great" doesn't hit "eat".
const escapeRe = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RULE_PATTERNS = THEME_RULES.map(
  (rule) =>
    new RegExp(
      `\\b(?:${rule.keywords.map(escapeRe).join('|')})(?:s|es|ed|d|ing|ful|y|ly)?\\b`,
      'i'
    )
);

export function keywordRuleIndex(text: string): number {
  return RULE_PATTERNS.findIndex((re) => re.test(text));
}

export function matchIntentionToReading(
  rawText: string,
  moodFilter: Mood | 'all'
): IntentReading {
  const text = rawText.trim().toLowerCase();
  const eligible = moodFilter === 'all' ? CARDS : CARDS.filter((c) => c.mood === moodFilter);

  const ruleIdx = keywordRuleIndex(text);
  if (ruleIdx !== -1) {
    const rule = THEME_RULES[ruleIdx];
    const matchingCards = eligible.filter((c) => rule.cardIds.includes(c.id));
    const pool = matchingCards.length > 0 ? matchingCards : eligible;
    const card = pool[Math.floor(Math.random() * pool.length)];
    const fPool = FORTUNES[card.mood];
    const fortune = fPool[Math.floor(Math.random() * fPool.length)];
    return { card, fortune, resonanceNote: rule.note };
  }

  // Open-ended question: pick a fresh card from the active current
  const card = eligible[Math.floor(Math.random() * eligible.length)];
  const fPool = FORTUNES[card.mood];
  const fortune = fPool[Math.floor(Math.random() * fPool.length)];
  return {
    card,
    fortune,
    resonanceNote: 'The water listened quietly and surfaced this card for your question.',
  };
}
