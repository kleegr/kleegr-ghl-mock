import { OWN } from './askOwn';
/** What people in his trade ask first, by the key of the trade: they stand under "What's on your mind" and with the templates, and every one has its answer (askOwn.ts). */
export const TRADE_ASKS: Record<string, string[]> = Object.fromEntries(Object.entries(OWN).map(([k, l]) => [k, l.slice(0, 5).map((x) => x.q)]));
