/**
 * "Show me the numbers for the boss", "how do we stand": a big business has a page of its own for that (store/sized.ts, "For the boss"), and one sentence with the two numbers that count, added up
 * from what stands on it. A small one has none, there it stays the dashboard. (Lane DATA)
 */
import { shortMoney } from '@/modules/dashboard/charts';
import { ownMetric, ownMetrics } from '@/modules/dashboard/custom';
import type { X } from '@/modules/dashboard/gallery';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { listLine } from './finds';

const PAGE = 'dash_boss', S = useStore.getState;
const ASKS = /\bfor the boss\b|\bwhat (?:does|do|can|will) (?:the |a )?(?:boss|owner) (?:sees?|get)\b|\bboss(?:'s|es)? (?:page|numbers|report|dashboard|screen)\b|\b(?:my|the|all (?:the |my )?) ?(?:big )?numbers\b(?! (?:of|for|from|on|in) (?!the (?:company|business|month|boss)))|\bbig picture\b|\bwhole (?:company|business|picture)\b.{0,20}\b(?:page|look|screen|once|glance)\b|\bhow (?:do|are) we (?:stand|doing)\b|\bwhere (?:do|are) we (?:stand|holding|standing)\b|\bhow(?:'s| is) (?:the )?(?:business|company) doing\b/i;
const NOT = /\b(?:phone|tracking|order|account|ticket|serial|card|wrong|yossi|every (?:morning|day|week|sunday)|email me|send me|text me|don'?t|not|never|without|hide|can'?t|nobody|workers?|employees?)\b/i;
/** Opens it, and what it comes to in one sentence. undefined: that's no question for this page, or he has none. */
export function forBoss(words: string): (() => string) | undefined {
  const x = nowIndustry(), w = words.replace(/[\u2019`]/g, "'").trim(); if (!x?.deep || w.split(/\s+/).length > 14 || !ASKS.test(w) || NOT.test(w) || !S().dashboards.some((d) => d.id === PAGE)) return undefined;
  return () => {
    S().openDashboard(PAGE); const s = S(), said = ownMetrics(s).filter((o) => o.id.startsWith('boss_') && o.draw === 'number' && o.op === 'sum').map((o) => ({ name: o.name, ...ownMetric(o).of({ s } as X) })).flatMap((m) => ('n' in m && m.n && m.as === 'money' ? [{ name: m.name, n: m.n }] : []));
    const late = said.find((m, i) => i && /owe|late|open/i.test(m.name)); if (!said[0]) return 'This page is only for you.';
    return `${said[0].name}: ${shortMoney(said[0].n)}.${late ? ` ${late.name}: ${shortMoney(late.n)}.` : ''}`;
  };
}
/** "Show me the bills at the insurance": when he says the whole name of one of his lists, it's that list, and never the page that only shares a word with it. */
export function forList(words: string): { path: string; line: string } | undefined {
  const w = words.replace(/[\u2019`]/g, "'").trim().replace(/^(?:(?:ok(?:ay)?|so|and|now|please|yeah|yes|hey)[, ]+)*(?:(?:can|could|would) (?:you|i) (?:please )?)?(?:show (?:me|us)|open(?: up)?|let (?:me|us) see|let'?s see|see|go to|pull up|take me to|bring up|where are|i(?:'d like to| want to| need to) see)\s+/i, '').replace(/^(?:(?:all(?: of)?|the|my|our)\s+)+/i, '').replace(/(?:\s+(?:page|screen|list|please|now|again))*[.!? ]*$/i, '').toLowerCase();
  if (w === words.trim().toLowerCase() && !/\s/.test(w)) return undefined; const l = /\s/.test(w) ? S().lists.find((x) => x.rows.length && x.many.toLowerCase().replace(/^(?:all|our|my|the) /, '') === w) : undefined; return l && { path: `/lists/${l.id}`, line: /^needs your yes$/i.test(l.many) ? `${l.rows.length} things came to you for a yes or a no. The rest runs without you.` : listLine(l.many, l.rows.length) };
}
