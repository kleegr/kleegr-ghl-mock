/**
 * WHAT'S HIS OWN, under his finished company (Chaim, Dec 27, 3:03 PM: "you keep on always bringing back people to the same example ... This has to be more dynamic"). Nobody gets a button that everybody gets: it's a question an owner of just
 * his trade asks, picked by what he told, and his own lists really answer it, with names and sums (modules/ai/askOwn.ts). Pressed, it's asked as if he had written it. He asked it already, or saw it: the next one stands there.
 * The call of his own company is for whoever spoke about calls.
 */
import { OWN } from '@/modules/ai/askOwn';
import { counts } from '@/visit/counts';
import { useStore } from '@/store/useStore';
import { useVisitor } from '@/agents';
import { saysCalls } from '@/agents/builder/words';

const S = () => useStore.getState();
/** Goes up with every visitor: two of the same trade, one after the other, don't get the same one. */
let at = Math.floor(Math.random() * 97), whose = -1; export const turnOf = (): number => { const v = S().visitor; if (v !== whose) { whose = v; at++; } return at; };
/** Questions any business can ask. Each only stands there when there's an answer to it in his own Kleegr. */
const OWES = 'Who owes me the most?', PRICE = 'Who didn\u2019t answer my price?', COMES = 'Who comes tomorrow?', WORKS = 'Who works tomorrow?', WROTE = 'Who wrote me today?', SELLS = 'What sells the most?', IN = 'How much came in this month?', SIGN = 'What isn\u2019t signed yet?', SOLD = 'Who sold the most?', ANY = [OWES, PRICE, COMES, SELLS, WROTE, IN, WORKS, SIGN, SOLD];
/** What bothers him (agents/profile/heads.ts): which of his trade's own questions speak of it, and which one does where his trade has none. */
const HEAD: Record<string, [RegExp | null, string?]> = {
  cost: [/loses|the most\b|spend|price/i, SELLS], extras: [/chang|extra|not bill|aren\u2019t billed|small/i, SIGN], spend: [/spend|yes/i], outside: [/\bwait|town|bank|permit|inspector|\blab/i], sign: [/sign|yes/i, SIGN], hours: [/hours/i, WORKS], hire: [/who can work|card/i], crew: [/works\b|can work|didn\u2019t come/i, WORKS], double: [/free|room/i, COMES],
  noshow: [/sooner|cancel/i, COMES], home: [/inspector|next/i, COMES], repairs: [/broken|repair/i], onway: [/on the way|parcels|go out|coming/i], who: [/works|go next|chair|inspector/i, WORKS], returns: [/return|came back|broken/i], sells: [/most|sold/i, SELLS], stock: [/running|don\u2019t have|coming|parts/i, SELLS], orders: [/order|go out/i, WROTE], service: [/\bdue\b|service|old\b|wash|checkup/i],
  runsout: [/runs? out|\bends?\b|renew|warranty|license|sticker|insurance/i], papers: [/paper|form\b|letter/i, SIGN], cash: [/paid|\bpay\b|deposit|bill/i, IN], billing: [/bill|paid/i, OWES], owed: [/paid|\bpay\b|\bowes?\b|\brent\b|deposit/i, OWES], quiet: [/say yes|thinking|offer|liked/i, PRICE], pricing: [/price|offer/i, PRICE], callback: [/hear from us/i, WROTE], first: [/looking|liked|left without/i, WROTE],
  lost: [/overdue|\bdue\b|left without/i], sales: [/sold|most/i, SOLD], tasks: [/\bopen\b|promise/i], asks: [/hear from us|ready/i, WROTE], everywhere: [/hear from us/i, WROTE], where: [/late|behind|bank|lift|ready|closes|\bopen\b/i, COMES], numbers: [/most/i, IN], sees: [null, WORKS], system: [null, IN], twice: [null, WROTE], head: [null, COMES],
};
/** Somebody he told about, best first: out of his own mouth only. */
const heads = (): string[] => (useVisitor.getState().profile?.hurts ?? []).filter((h) => h.sure === 'said').map((h) => h.id);
const CALLS = ['phone', 'night', 'many'];
/** He spoke about calls himself. */
export const ofCalls = (): boolean => heads().some((h) => CALLS.includes(h)) || saysCalls(useVisitor.getState().notes);
/** So long a question fits beside the other button. */ const MOST = 32;
const nice = (q: string) => q.replace(/'/g, '\u2019');
/** It has an answer, out of what stands in his Kleegr right now, and not "nothing". */
const answers = (q: string): boolean => { const x = counts(q)?.line; return !!x && !/^(?:Nothing|Nobody|No |None|Every|All )/.test(x); };
/** The questions for just him, the one that fits what he told first. `not`: what he asked or pressed already. */
export function asksOf(not: ReadonlySet<string> = new Set()): string[] {
  const s = S(), all = (OWN[s.plan.kit ?? ''] ?? []).map((x) => nice(x.q)).filter((q) => q.length <= MOST), out: string[] = [], add = (q?: string) => { if (q && !out.includes(q) && !not.has(q) && answers(q)) out.push(q); };
  for (const h of heads()) { const x = HEAD[h]; if (!x) continue; if (x[0]) all.filter((q) => x[0]!.test(q)).slice(0, 2).forEach(add); add(x[1]); if (out.length > 1) return out; }
  const turn = turnOf(), from = turn % Math.max(1, all.length); for (let i = 0; i < all.length && out.length < 2; i++) add(all[(from + i) % all.length]); for (let i = 0; i < ANY.length && out.length < 2; i++) add(ANY[(turn + i) % ANY.length]); return out;
}
