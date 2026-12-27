/**
 * HE PUTS HIS BUSINESS RIGHT: "not foundations, the whole house", "we're not a store, we're wholesale", "no no, we only sell them". What stands above him was guessed out of half a sentence, and everything he sees turns around in the same second (PLAYED 45:
 * footings on every page for three minutes). Strict: something of the business that stands there has to be in what he throws out, or he says "we're not a ...", and what he says instead has to be a business by its own words.
 */
import { tradeOf } from '@/assistant/ready';
import { madeOf } from '@/data/industries/made/now';
import { nowIndustry } from '@/store/industry';
import { kindOf } from './kinds';

const LEAD = /^\W*(?:(?:no|nope|sorry|wait|actually|listen|look|but|well|so|um+|uh+|oh|yeah|yes|and)\b[\s,.!]*)*/i, WE = "(?:(?:i|we)(?:'m|'re| am| are| do| build| make| sell| have| run)?|it'?s|this is|that'?s)";
/* what he throws out: up to five words, till a comma, a "but" or the word that begins the right one */ const NOT = new RegExp(`^(?:${WE} )?(?:not|don'?t (?:do|sell|make|build|have)|never do|isn'?t|aren'?t) (?:just |only |really |doing |in )?((?:[\\w'&-]+ ){0,4}?[\\w'&-]+?)s?(?:\\s*[,.;]+\\s*(?:but |it'?s |just |only )*|\\s+(?=(?:but|we|i|it'?s|the whole|a whole|whole|the entire|only|just|full)\\b)(?:but |it'?s |just |only )*)(.+)$`, 'i');
const SMALL = new Set('the a an and or of for in on with we i it is are do does just only new old big small company business work works job jobs guys people kind that this whole thing things stuff'.split(' ')), stems = (t: string): string[] => (t.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((x) => !SMALL.has(x)).map((x) => x.replace(/(?:ings?|ers?|es|s|e)$/, ''));
/** The words of the business that stands there: what it's called, what it does, what it sells. */
function standing(does: string): string { const x = nowIndustry(); if (!x) return does; const p = madeOf(x.key)?.pack; return [does, x.label, p?.trade, p?.does, JSON.stringify(p?.prices ?? '')].filter(Boolean).join(' '); }

let last: { words: string; does: string } | null = null;
/** What he does since he put it right, when these were the words. */ export const rightDoes = (words: string): string | undefined => (last && last.words === words.trim() ? last.does : undefined);
/** undefined = he puts nothing right. `does`: what he does, in his words. `key`: the trade it is. */
export function putRight(words: string, does = ''): { does: string; key: string } | undefined {
  const w = words.replace(/[\u2018\u2019`]/g, "'").replace(LEAD, '').replace(/\s+/g, ' ').replace(/[.!\s]+$/, ''), here = nowIndustry(); if (!here || /\?$/.test(w) || w.split(' ').length > 18 || /^(?:it'?s|this is|that'?s) not /i.test(w) /* that's a job on his board, and not his business */) return undefined; const m = w.match(NOT); if (!m) return undefined;
  const out = stems(m[1]), is = new Set(stems(standing(does))), said = m[2].trim().replace(/^(?:(?:the|a) )?(?:entire|full|whole) (house|home|building|job|thing)s?$/i, 'whole $1s'), plain = said.replace(new RegExp(`^${WE} `, 'i'), '').replace(/^(?:an?|the) /i, ''); if (!out.length || !(out.some((x) => is.has(x)) || new RegExp(`^${WE} not (?:an? )`, 'i').test(w))) return undefined;
  const t = /^whole (?:house|home|building|job|thing)s?$/i.test(plain) ? tradeOf('we build houses') : [said, `we do ${plain}`, `we build ${plain}`, plain].reduce<ReturnType<typeof tradeOf>>((a, x) => a ?? tradeOf(x), undefined); if (!t || t.key === here.key) return undefined; const now = /^whole /i.test(plain) ? `we build ${plain.replace(/s?$/, 's')}` : said.slice(0, 160); last = { words: words.trim(), does: now }; return { does: now, key: t.key };
}

/** "I am from Rosen Builders" (tools/company.ts hears the name): it says what they do as well. undefined = a name that says nothing about it. */
export function doesByName(name: string): { does: string; trade?: string } | undefined { const key = tradeOf(name)?.key ?? ''; return key || !/^(?:|office)$/.test(kindOf({ does: name, trade: '', said: [] })) ? { does: name, ...(key ? { trade: key } : {}) } : undefined; }
