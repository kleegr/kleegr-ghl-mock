/**
 * THE DEEP MODEL THINKS ABOUT THE SAME (Chaim, Dec 27: "Try to be really sharp ... maybe we should use a deeper model for this"). It gets all that's known about him, what stands in the Kleegr of his trade, and what was decided in the first second.
 * It gives back a better one: which pieces, in which order, why in his own words, a list or a rule nobody has ready, and what else he could want. Its words stand on the server (words/deep-builder.txt), never in here.
 * Nothing it says is taken as it is: what doesn't exist, numbers he never said and words nobody uses fall out, and with less than two good pieces left all of it does.
 */
import { deep } from '@/assistant/server';
import { linesOf } from '@/modules/automations/words';
import { useStore } from '@/store/useStore';
import type { Notes, Piece } from '../index';
import { TAKES_BACK } from '../profile/back';
import { latest } from '../profile/lately';
import { allOf, everyOf, type Choice, type Decision, type Make } from './decide';
import { thereIs } from './make';

interface Said { use?: string; make?: string; name?: string; say?: string; because?: string; fields?: string; rows?: string; when?: string; steps?: string; cards?: string; why?: string }
interface Answer { why?: string; less?: string; pieces?: Said[]; ideas?: Said[] }
const str = (x: unknown, n = 400): string => (typeof x === 'string' ? x.replace(/\s+/g, ' ').replace(/[\u2013\u2014]/g, ',').trim().slice(0, n) : '');

/** What it may use, by a short name each: "l2 Changes: Number, Job, Customer". */
export function mayOf(n: Notes): { may: string; by: Map<string, Choice> } {
  const s = useStore.getState(), by = new Map<string, Choice>(), lines: string[] = [], no: Partial<Record<Choice['kind'], number>> = {}; const LETTER: Partial<Record<Choice['kind'], string>> = { object: 'l', pipeline: 'b', automation: 'r' };
  for (const c of everyOf(n)) { const k = LETTER[c.kind], ref = k ? `${k}${(no[c.kind] = (no[c.kind] ?? 0) + 1)}` : c.kind; if (by.has(ref)) continue; by.set(ref, c); const w = c.kind === 'automation' ? linesOf(s.workflows.find((x) => x.id === c.from)!, s).slice(0, 5).map((x) => x.replace(/\s*".*$/, '')) : c.words; lines.push(`${ref} ${c.name}${w.length ? `: ${w.join(c.kind === 'object' ? ', ' : ' > ')}` : ''}${c.kind === 'object' || c.kind === 'pipeline' ? `. ${c.say}` : ''}`); }
  return { may: lines.join('\n'), by };
}
const BAD = /\b(?:synergy|leverage|optimi[sz]e|streamline|solutions?|seamless|robust|empower|CRM|High ?Level|GoHigh\w*|GHL|LeadConnector|module|undefined|null)\b|[{}<>]/i, WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** A sentence he may hear: plain, short, and no number in it that he didn't say. */
export function sound(t: string, n: Notes, most = 44): boolean { const all = `${allOf(n)} ${JSON.stringify(n.size)}`.toLowerCase(), bare = t.replace(/["\u201c][^"\u201d]*["\u201d]/g, ''); return !!t && !BAD.test(t) && !TAKES_BACK.test(t.replace(/[\u2018\u2019]/g, "'").replace(/"[^"]*"/g, '')) && t.split(' ').length <= most && [...bare.matchAll(/\$?\d[\d,.]*/g)].every((x) => all.includes(x[0].replace(/[$,.]/g, ''))) && [...bare.matchAll(/\byour (\w+) \w+s\b/gi)].every((x) => { const k = WORD.indexOf(x[1].toLowerCase()); return k < 1 || all.includes(String(k)) || all.includes(WORD[k]); }); }
const cut = (t: string, n: number) => t.split(' ').length <= n;

function made(x: Said, n: Notes): Choice | undefined {
  const name = str(x.name, 48), say = str(x.say || x.why), kind = ({ list: 'object', rule: 'automation', board: 'pipeline' } as const)[str(x.make) as 'list']; if (!kind || !name || BAD.test(name) || !cut(name, 8)) return undefined;
  const make: Make | undefined = kind === 'object' ? (str(x.fields) && str(x.rows, 1600) ? { run: 'part.make', kind, name, args: { name, kind: 'list', fields: str(x.fields), rows: str(x.rows, 1600) } } : undefined) : kind === 'automation' ? (str(x.when) && str(x.steps, 1600) ? { run: 'automation.make', kind, name, args: { name, when: str(x.when), steps: str(x.steps, 1600), on: 'yes' } } : undefined) : str(x.steps) ? { run: 'board.add', kind, name, args: { name, steps: str(x.steps), /* without them the board puts his own customers on */ ...(str(x.cards, 900) ? { cards: str(x.cards, 900) } : {}) } } : undefined;
  if (!make || thereIs(make)) return undefined; const why = str(x.why) || say.split(/(?<=[.!?])\s+/)[0]; return { id: `make:${name}`, kind, name, say, page: kind === 'object' ? '/' : kind === 'automation' ? '/automations?tab=workflows' : '/opportunities', menu: [], words: str(x.fields || x.steps).split(';').map((y) => y.split(':')[0].trim()).slice(0, 6), make: [make], whole: true, idea: { name, why: sound(why, n, 14) ? why : say } };
}
/** Its answer, held against what there is and what he said. */
export function read(a: Answer | undefined, d: Decision, n: Notes, by: Map<string, Choice>, stands: Piece[]): Decision | undefined {
  if (!a || !Array.isArray(a.pieces)) return undefined; const seen = new Set(stands.map((p) => p.id)), his = n.hurts.map((h) => h.toLowerCase()), take = (x: Said): Choice | undefined => { const c = x.use ? by.get(str(x.use, 20)) : made(x, n); if (!c || seen.has(c.id)) return undefined; seen.add(c.id); return c; };
  const l = a.pieces.slice(0, 8).flatMap((x): Choice[] => { const say = str(x.say), c = take(x); if (!c) return []; const q = str(x.because, 120), because = q && his.some((h) => h.includes(q.toLowerCase()) || q.toLowerCase().includes(h)) ? q : undefined; return sound(say, n) ? [{ ...c, say, because, whole: true }] : c.make ? [] : [{ ...c, because }]; });
  const built = stands.filter((p) => p.way === 'in').length, first = d.in.find((c) => c.kind === 'inbox'), at = d.in.findIndex((c) => c.kind === 'inbox'), box = l.find((c) => c.kind === 'inbox') ?? (first && !seen.has('inbox') ? first : undefined), rest = l.filter((c) => c.kind !== 'inbox'), /* where the first look put it: in front only when messages are his trouble */ all = box ? [...rest.slice(0, Math.max(0, at)), box, ...rest.slice(Math.max(0, at))] : l; if (all.length + built < 3 || (n.size.people !== 1 && all.length + built < 4)) return undefined;
  const last = all.filter((c) => c.kind === 'report'), list = [...all.filter((c) => c.kind !== 'report').slice(0, Math.max(1, 6 - built - last.length)), ...last]; const ids = new Set(list.map((c) => c.id)), ideas = (a.ideas ?? []).slice(0, 6).flatMap((x): Choice[] => { const c = take(x); if (!c) return []; const name = str(x.name, 48), why = str(x.why); return [{ ...c, idea: { name: name && !BAD.test(name) && cut(name, 7) ? name : c.idea.name, why: sound(why, n, 14) ? why : c.idea.why } }]; }), more = [...d.in, ...d.ideas].filter((c) => !ids.has(c.id) && !ideas.some((y) => y.id === c.id) && !stands.some((p) => p.id === c.id));
  const less = str(a.less); return { less: { ...d.less, say: sound(less, n, 34) ? less : d.less.say }, in: list, ideas: [...ideas, ...more].slice(0, 6), why: sound(str(a.why), n, 40) ? str(a.why) : d.why };
}
/** undefined = nobody there, or nothing better: what was decided stays. */
export async function deeper(n: Notes, d: Decision, stands: Piece[], signal: AbortSignal): Promise<Decision | undefined> {
  const { may, by } = mayOf(n), ref = (id: string) => [...by].find(([, c]) => c.id === id)?.[0] ?? id;
  try { const a = await deep<Answer>('builder', { notes: { ...n, asked: undefined, said: n.said.slice(-14) }, may, first: d.in.map((c) => ({ use: ref(c.id), ...(c.because ? { because: c.because } : {}) })), stands: stands.map((p) => p.name), ...(latest(true).length ? { lately: latest(true) } : {}) }, signal); return signal.aborted ? undefined : read(a, d, n, by, stands); } catch { return undefined; }
}
