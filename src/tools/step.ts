/** The step of a board he means: by its name or a part of it, by its number ("to one", "step three"), by where it lies ("the first", "the last one", "one further", "back"), or by what it is ("done", "won", "lost"). */
import { num } from '@/assistant/num';
import { sound } from '@/assistant/people';
import type { Stage } from '@/types';

const flat = (w: string) => w.toLowerCase().replace(/[\u2019`]/g, "'").replace(/[^\p{L}\p{N}' ]/gu, ' ').replace(/\s+/g, ' ').trim(), SMALL = /\b(the|a|an|to|into|in|on|under|step|stage|column|row|list|lane|spot|place|part|one called|called|named|number|no|please|now|again|over|it|them|all|just)\b/g;
const NTH: Record<string, number> = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8 };
/** Where the lost ones stand, in the words of every trade. */
export const LOST = /lost|else|\bno\b|cancel|stayed|didn'?t|doesn'?t|not (?:this|now)|fell/i;
const stem = (w: string) => w.replace(/(ing|ed|es|s)$/, '');
export function stepMeant(all: Stage[], words: string, from?: string): Stage | undefined {
  const l = [...all].sort((a, b) => a.order - b.order), w = flat(words), i = l.findIndex((x) => x.id === from), id = all.find((x) => x.id === words); if (id) return id; if (!w) return undefined;
  const name = l.find((x) => flat(x.name) === w) ?? l.find((x) => flat(x.name) === flat(w.replace(SMALL, ' '))); if (name) return name;
  if (i >= 0 && /\b(next|further|forward|ahead|on|one more|one up)\b/.test(w) && !/last/.test(w)) return l[Math.min(l.length - 1, i + 1)]; if (i >= 0 && /\b(back|before|previous|one down|earlier)\b/.test(w) && !/first|start|beginning/.test(w)) return l[Math.max(0, i - 1)];
  const nth = Object.keys(NTH).find((k) => new RegExp(`\\b${k}\\b`).test(w)); if (nth && l[NTH[nth] - 1]) return l[NTH[nth] - 1]; if (/\b(start|beginning|front|very first)\b/.test(w)) return l[0]; if (/\b(last|end)\b/.test(w)) return [...l].reverse().find((x) => !LOST.test(x.name)) ?? l[l.length - 1]; // "all of them to the last step": the one where they paid, never the one of the lost
  const b = w.replace(SMALL, ' ').replace(/\s+/g, ' ').trim(), part = b && (l.find((x) => ` ${flat(x.name)} `.includes(` ${b} `)) ?? l.find((x) => ` ${b} `.includes(` ${flat(x.name)} `))); if (part) return part;
  const n = /^(one|two|three|four|five|six|seven|eight|\d)( one)?$/.test(b || w) ? num(b || w) : undefined; if (n && l[n - 1]) return l[n - 1];
  const has = b.split(' ').filter((x) => x.length > 2), near = l.map((x) => { const his = flat(x.name).split(' '); return { x, n: has.filter((h) => his.some((y) => stem(y) === stem(h) || (h.length > 4 && y.startsWith(h.slice(0, 5))) || (h.length > 3 && sound(y) === sound(h)))).length }; }).sort((p, q) => q.n - p.n)[0]; if (near?.n && near.n >= has.length / 2) return near.x;
  const by = (r: RegExp) => l.find((x) => r.test(x.name)); if (/\b(won|yes|sold|agreed|signed|approved|accepted|closed)\b/.test(w)) return by(/won|signed|said yes|\byes\b|closed|approved|under contract|bound/i) ?? l[l.length - 2];
  if (/\b(done|finished|complete|completed|paid|ready)\b/.test(w)) return by(/paid|done|finished|picked up|held|filed/i) ?? l[l.length - 2]; if (/\b(lost|no|gone|cancel\w*|dead|didn'?t (?:take|want|work))\b/.test(w)) return by(/lost|else|\bno\b|cancel|stayed|didn'?t|fell|doesn'?t|not this/i) ?? l[l.length - 1];
  if (/\b(new|open|fresh)\b/.test(w)) return l[0]; if (/\b(quote|price|estimate|offer|proposal|sent)\b/.test(w)) return by(/price|estimate|quote|offer|letter|sheet|plan is out/i); if (/\b(work|working|progress|started|doing)\b/.test(w)) return by(/work|lift|started|progress/i);
  return undefined;
}
