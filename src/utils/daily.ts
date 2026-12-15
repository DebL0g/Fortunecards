import { CARDS, FORTUNES } from '../data/oracleData';
import type { Fortune, OracleCard } from '../types/oracle';

function hashString(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyReading(): { card: OracleCard; fortune: Fortune; dateLabel: string } {
  const key = getTodayKey();
  const cardIndex = hashString(`oracle-card-${key}`) % CARDS.length;
  const card = CARDS[cardIndex];
  const pool = FORTUNES[card.mood];
  const fortuneIndex = hashString(`oracle-fortune-${key}`) % pool.length;
  const fortune = pool[fortuneIndex];

  const dateLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return { card, fortune, dateLabel };
}
