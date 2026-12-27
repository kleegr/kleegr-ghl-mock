/**
 * Lane DATA. The other end: a man alone, or a few. The trade's own file with only what he'd open: his own page and what it needs, his first board, and nobody at work he doesn't have (store/industry.ts, haveTeam).
 */
import { whenFrom, type Industry } from '../kit';

/** What stands in his Kleegr when he's this small: these lists and that many boards. Everything else goes, nothing gets made over. */
export function little(x: Industry, people?: number): { lists: string[]; boards: number; why: string } {
  const who = x.names?.Contacts && !/^people$/i.test(x.names.Contacts) ? x.names.Contacts.toLowerCase() : 'customers', at = (o: { opens: string }) => (o.opens.startsWith('/lists/') ? [decodeURIComponent(o.opens.slice(7).split('?')[0])] : []), own = x.plan(whenFrom()).lists.map((l) => l.many), lists = [...new Set([own[0], ...Object.values(x.special.uses).slice(0, 2), ...x.offers.slice(0, 2).flatMap(at)])].filter((l) => own.includes(l)).slice(0, 4);
  return { lists, boards: people === 1 ? 1 : 2, why: !people ? `So it stays small: what's to do today, your ${who}, your bills. Nothing you'd never open.` : people <= 1 ? `It's only you, so it stays small: your ${who}, your day, your bills. Nothing you'd never open.` : `It's ${['', '', 'two', 'three', 'four', 'five'][people] ?? 'a few'} of you, so it stays small: who does what today, your ${who}, your bills. Nothing you'd never open.` };
}
