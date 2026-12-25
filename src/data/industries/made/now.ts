/**
 * Lane 12. The businesses that stand next to the prepared ones: the ones written ahead (shelf.ts), and the ones made on the spot out of his words.
 * `industryOf`, `troublesOf` and her offers (visit/offers.ts) ask here when it isn't one of theirs, so everything works on them the same way.
 */
import type { Sell } from '@/data/sell';
import { whenFrom, type Industry } from '../kit';
import { learn } from '../hears';
import type { Troubles, Want } from '../troubles';
import { dueOf, full, industryFrom, linesOf } from './build';
import { read, whole, type Pack } from './pack';
import { sellOf } from './sell';
import { SHELF } from './shelf';
import { KINDS } from './kinds';
import { storyOf } from './story';

export interface Made {
  key: string; /** What he said, when it was made out of that. */ said: string; pack: Pack; industry: Industry; troubles: () => Troubles; sell: () => Sell; /** What it is, for the offers. */ letters: string;
  /** It's written to the end: nothing better comes any more. */ done: boolean;
  /** While it's still being written: comes back when that story is his own. */ soon?: (want?: Want) => Promise<unknown>;
}
const all = new Map<string, Made>(), heard = new Map<string, string>(), plain = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); let n = 0;
/** Puts a business in, or a better version of the same one in its place. The people in its stories stay who they are. */
export function putMade(pack: Pack, key = `own-${++n}`, said = ''): Made {
  const was = all.get(key); pack.cast = was?.pack.cast ?? pack.cast ?? [...(said || pack.trade)].reduce((a, b) => a + b.charCodeAt(0), 0); let story: Troubles | undefined, sell: Sell | undefined;
  const x = Object.assign(was ?? ({ key, said, done: true } as Made), { pack, industry: industryFrom(pack, key), letters: KINDS[pack.kind].letters, troubles: () => (story ??= tell(pack)), sell: () => (sell ??= sellOf(pack)) }); all.set(key, x); for (const w of [said, pack.trade]) if (w && !heard.has(plain(w))) heard.set(plain(w), key); return x;
}
/** Out of the same lines his page has: the one the message is about, and the one that's late. */
function tell(p: Pack): Troubles { const l = linesOf(p, whenFrom()), due = p.columns.findIndex((x) => x.name === dueOf(p)), last = p.stands[p.stands.length - 1], mine = l[p.mess.row - 1], late = l.find((x) => x !== mine && x.stands !== last && Number(x.values[due]) < 0); return storyOf(p, late && { title: late.title, who: full(late.who) }, { title: mine.title }); }

const onShelf = (key: string): Made | undefined => { const t = SHELF[key.slice(4)]; return t ? putMade(whole(read(t)), key) : undefined; };
export const madeOf = (key?: string): Made | undefined => (key?.startsWith('own-') ? all.get(key) ?? onShelf(key) : undefined);
/** The one that was made out of these very words. */
export const madeBy = (words: string): Made | undefined => madeOf(heard.get(plain(words)));
/** A business out of his own words, at once and without anybody's help: his thing, his prices, what goes wrong. The AI makes it better while the talk goes on (assistant/fit.ts). */
export function madeFrom(said: string): Made { const was = madeBy(said); if (was) return was; const x = putMade(whole({}, said), undefined, said); x.done = false; return x; }

/** How people say the ones on the shelf. Without the internet the words that only make it likely count too: better a business close to his than a thin one. */
const words = (name: string, i: 0 | 1) => (SHELF[name].match(/^HEARS: (.+)$/m)?.[1].split('|')[i] ?? '').split(',').map(plain).filter(Boolean);
for (const name of Object.keys(SHELF)) learn(`own-${name}`, { strong: words(name, 0).join('|') }, true);
export function likely(said: string): Made | undefined { if (/\b(polish|rent|supply|buy|refinish|lease|wholesale|manufacture)(s|ing)?\b/i.test(said)) return undefined; /* he does something else with it: his own words then, never somebody else's shop (CHECK 348) */ const t = ` ${plain(said)} `; let best = '', len = 0; for (const name of Object.keys(SHELF)) for (const w of words(name, 1)) if (w.length > len && t.includes(` ${w} `)) { best = name; len = w.length; } return best ? madeOf(`own-${best}`) : undefined; }
