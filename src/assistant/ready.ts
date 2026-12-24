import type { BusinessPlan } from '@/data/business';

/* The trades that stand ready, each a whole business. They come from src/data/industries: `trades`, and `findTrade(words)` for the one he means. */
export interface Trade { id: string; name: string; plan: Partial<BusinessPlan>; /** goes on the first screen, to pick with a finger */ first?: boolean; /** an offer or two that fits: "one doesn't come. want to see it?" */ offers?: string[] }
interface Shelf { trades?: Trade[]; findTrade?: (words: string) => Trade | null | undefined }
const shelf = Object.values(import.meta.glob('../data/industries/index.ts', { eager: true }))[0] as Shelf | undefined;
export const trades = (): Trade[] => shelf?.trades || [];
export const tradeOf = (words: string): Trade | null => { try { return shelf?.findTrade?.(words) || null; } catch { return null; } };
