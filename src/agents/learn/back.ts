/**
 * HE COMES BACK (Chaim, Dec 27, 3:02 PM, to "a builder comes back with his partner and says: show him what you showed me": "2", it remembers him, and asks the partner what he takes care of).
 *   Back.find(words)     was he here today? Out of his sentence, at once, without a server and without the AI. What to say to it stands in `say`
 *   Back.partner(words)  "the money" > the deed that shows it (tools/deeds.ts)
 * Anybody can say a name. So only the made-up business comes back, with what was built and changed in it. What he told about himself never does: not how he is called, no number, no headache, no sentence, nobody of his people.
 * It lies only on this screen, is gone when the day is over, and whoever wants nothing saved isn't in it.
 */
import { nav } from '@/canvas/state';
import { industryOf } from '@/data/industries';
import { madeOf, putMade } from '@/data/industries/made/now';
import { useStore } from '@/store/useStore';
import { small, useSmall } from '../small';
import { opens as fits } from '../builder/opens';
import { useVisitor, visitor, type Notes, type Piece } from '../index';
import { visit } from '../visit';
import { tradeOf } from '@/assistant/ready';
import { kindOf } from './kind';
import { alike, names, wordsOf } from './names';

type Row = Record<string, unknown>;
interface Look { data: Row; small: { lines: string[]; hides: string[]; cols: Record<string, string[]> }; pieces: Pick<Piece, 'id' | 'name' | 'way' | 'page' | 'menu' | 'did'>[]; pack?: unknown }
interface Was { id: string; at: number; day: string; name: string; trade: string; label: string; size: Notes['size']; look: Uint8Array }
export interface Found { /** one: it's him. which: two sound alike. name: he was here, but whose business is it? none: that one isn't here. */ is: 'one' | 'which' | 'name' | 'none'; /** What's true, for the voice, that says it in its own words. */ know: string; /** Only when no AI is there to say it. */ say: string; /** Somebody is with him: he's the one who's asked. */ partner: boolean; /** Puts his business back, within a second. false: it didn't work, go on as with somebody new. */ opens(): Promise<boolean> }

const day = (at = Date.now()) => new Date(at).toLocaleDateString('en-CA', { timeZone: 'America/New_York' }), all = new Map<string, Was>(), S = useStore.getState;

// ── the shelf: this screen only, and only today ──
const SHELF = 'kl-back', shelf = (): Promise<IDBDatabase | null> => new Promise((ok) => { try { const r = indexedDB.open(SHELF, 1); r.onupgradeneeded = () => r.result.createObjectStore('was', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } });
let db: Promise<IDBDatabase | null> | null = null; const box = async (f: (s: IDBObjectStore) => void): Promise<void> => { const d = await (db ??= shelf()); if (d) try { f(d.transaction('was', 'readwrite').objectStore('was')); } catch { /* then only as long as the page is open */ } };
const away = (id: string) => { all.delete(id); void box((s) => s.delete(id)); }, today = (): Was[] => { const d = day(); for (const x of all.values()) if (x.day !== d) away(x.id); return [...all.values()].sort((a, b) => b.at - a.at); };
const zip = async (t: string): Promise<Uint8Array> => new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()), unzip = (b: Uint8Array): Promise<string> => new Response(new Blob([b as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'))).text();

// ── what's kept: his Kleegr, without him ──
/** Belongs to the page and the moment, not to his business. */ const NOT = new Set(['mode', 'searchOpen', 'dialerOpen', 'dialerPrefill', 'toasts', 'demoRevision', 'visitor', 'activeTutorialId', 'tutorialStep', 'completedTutorials', 'completionCardId', 'helpMode', 'activeHelpKey', 'clock', 'lastTick', 'held', 'onlyHeld', 'pace', 'askTalks', 'askOpen', 'gone', 'sidebarCollapsed', 'focus']);
/** How his Kleegr is made: what he named in it stays, short as it is ("a step called Waiting for the city"). In everything else a word he brought in takes the line with it. */ const MADE = /^(?:pipelines|workflows|lists|forms|plan|account|parts|made|ownValues|dashboards|pins|prefs|rights|brought|users|calendars|products|smartTags|dealLists|cardLook|boardView|cards|colorRules|brands|phoneRules|answerRules|fieldRules|customValues|chatAgents|voiceAgents|officeAgents|agentActs)$/;
const text = (v: unknown) => JSON.stringify(v) ?? '', lower = (t: string) => t.toLowerCase().replace(/[\u2018\u2019]/g, "'"), escaped = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** His business as it stood before he did anything in it. */ let first: { of: string; data: Row; words: Set<string> } | null = null;
const whose = () => { const s = S(); return `${s.visitor}|${s.plan.kit ?? ''}|${s.plan.size ?? ''}`; }, dataOf = (s: Row): Row => Object.fromEntries(Object.entries(s).filter(([k, v]) => typeof v !== 'function' && !NOT.has(k)));
function begins(): void { const of = whose(); if (first?.of === of) return; const data = JSON.parse(text(dataOf(S() as unknown as Row))) as Row; first = { of, data, words: new Set(lower(text(data)).match(/[a-z']{3,}/g) ?? []) }; }
/** Everything he said or wrote in this visit, as it came (record.ts), and what he typed into Kleegr with his own finger. */ let heard: string[] = []; const typed = new Map<EventTarget, string>();
export const hears = (l: string[]): void => { heard = l; };
/** Nothing of his business is another one than before. The clock and the open windows don't count. */
const same = (a: unknown, b: unknown): boolean => a === b || (!!a && !!b && Object.keys(a).every((k) => NOT.has(k) || (a as Row)[k] === (b as Row)[k]));

/** Takes him out of it. null: something of him would still be in there, so nothing is kept. */
export function without(data: Row, base: Row, words: Set<string>, n: Pick<Notes, 'name' | 'called' | 'people'>, said: string[]): Row | null {
  const his = said.map((t) => lower(t).replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim()), runs = (k: number) => new Set(his.flatMap((t) => { const w = t.split(' '); return w.slice(k - 1).map((_, i) => w.slice(i, i + k).join(' ')).filter((x) => x.length > k * 3); })), short = runs(3), long = runs(5), own = new Set(wordsOf(n.name)), foreign = new Set(his.flatMap((t) => t.split(' ')).filter((w) => w.length > 2 && !words.has(w) && !own.has(w)));
  let bare: string | undefined; const numbers = said.flatMap((t) => t.match(/\+?\d[\d ().-]{5,}\d/g) ?? []).map((x) => x.replace(/\D/g, '').slice(-10)).filter((x) => x.length > 6 && !(bare ??= text(base).replace(/[ ().-]/g, '')).includes(x) /* one of the made-up ones */), mails = said.flatMap((t) => t.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? []).map(lower);
  const strings = (v: unknown, l: string[] = []): string[] => { if (typeof v === 'string') l.push(v); else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, l)); return l; };
  const told = (v: unknown, made: boolean): boolean => strings(v).some((x) => { const t = lower(x), d = t.replace(/\D/g, ''); if (numbers.some((q) => d.includes(q)) || mails.some((q) => t.includes(q))) return true; const w = t.replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim().split(' '), k = made ? 5 : 3, set = made ? long : short; for (let i = 0; i + k <= w.length; i++) if (set.has(w.slice(i, i + k).join(' '))) return true; return !made && w.some((y) => foreign.has(y)); });
  const out: Row = {}, goes = new Set<string>();
  for (const [key, v] of Object.entries(data)) {
    const was = base[key], made = MADE.test(key); if (text(v) === text(was)) { out[key] = v; continue; }
    if (!Array.isArray(v) || !v.every((x) => x && typeof x === 'object' && typeof (x as Row).id === 'string')) { out[key] = told(v, made) ? was : v; continue; }
    const before = new Map((Array.isArray(was) ? (was as Row[]) : []).map((x) => [x.id as string, x])); /* a list of lines inside of it (his own lists): line by line */
    out[key] = (v as Row[]).flatMap((x) => { const b = before.get(x.id as string), same = b && text(b) === text(x); if (same) return [x]; if (!b && key === 'contacts') { goes.add(x.id as string); return []; }
      if (Array.isArray(x.rows)) { const rows = new Map(((b?.rows ?? []) as Row[]).map((r) => [r.id, r])), clean = (x.rows as Row[]).flatMap((r) => { const o = rows.get(r.id); return (o && text(o) === text(r)) || !told(r, false) ? [r] : o ? [o] : []; }); const { rows: _, ...head } = x; void _; return told(head, true) ? (b ? [b] : []) : [{ ...x, rows: clean }]; }
      if (!told(x, made)) return [x]; if (b) return [b]; goes.add(x.id as string); return []; });
  }
  /* what hung on it goes too */ for (let n_ = -1; goes.size && n_ !== goes.size;) { n_ = goes.size; for (const [key, v] of Object.entries(out)) if (Array.isArray(v)) out[key] = v.filter((x) => { const hangs = x && typeof x === 'object' && Object.values(x as Row).some((y) => typeof y === 'string' && goes.has(y)); if (hangs && typeof (x as Row).id === 'string') goes.add((x as Row).id as string); return !hangs; }); }
  /* his people sat in somebody's place: that one is back. His own name was never one of the made-up ones */
  const users = (out.users ?? []) as { name: string; email?: string }[], boss = String((out.plan as Row | undefined)?.owner ?? 'The owner'), door = n.name ? new RegExp(escaped(text(n.name).slice(1, -1)), 'g') : null, MARK = '\u0001', swaps: [string, string][] = [];
  for (const p of n.people) if (p.name) { const u = users.find((x) => lower(x.name).split(' ')[0] === lower(p.name!).split(' ')[0]), mail = u?.email?.split('@')[0].split('.') ?? [], real = mail.length > 1 ? mail.map((x) => x[0]?.toUpperCase() + x.slice(1)).join(' ') : ''; if (u && real && lower(real).split(' ')[0] !== lower(p.name).split(' ')[0]) swaps.push([p.name, real]); else if (!u) swaps.push([p.name, 'Leah']); }
  if (n.called) swaps.push([n.called, boss], [n.called.split(' ')[0], boss]);
  const swap = <T,>(v: T): T => { let t = text(v); const t0 = t; if (door) t = t.replace(door, MARK); for (const [from, to] of swaps) { const f = from.trim(); if (f.length < 2 || lower(f) === lower(to)) continue; t = t.split(text(f)).join(text(to)).replace(new RegExp(`\\b${escaped(f[0].toUpperCase() + f.slice(1))}\\b(?! [A-Z][a-z])`, 'g'), to.split(' ')[0]); } t = t.split(MARK).join(text(n.name).slice(1, -1)); return t === t0 ? v : (JSON.parse(t) as T); };
  /* in the made-up names nothing changes: only who sits there, his lists, and what's new */ const end = !swaps.length ? out : Object.fromEntries(Object.entries(out).map(([key, v]) => { if (key === 'users' || key === 'lists') return [key, swap(v)]; const was = base[key]; if (v === undefined || text(v) === text(was)) return [key, v]; if (!Array.isArray(v) || !Array.isArray(was)) return [key, swap(v)]; const old = new Set((was as unknown[]).map(text)); return [key, v.map((x) => (old.has(text(x)) ? x : swap(x)))]; })) as Row;
  const left = lower(text(Object.fromEntries(Object.entries(end).filter(([k]) => text(end[k]) !== text(base[k]))))); return numbers.some((q) => left.replace(/[ ().-]/g, '').includes(q)) || mails.some((q) => left.includes(q)) ? null : end;
}

/** The one who stands here now has this one on the shelf. */ let mine = '', off = false, saved: unknown = null, savedAt = -9e9, busy = false;
/** Nobody reads a bad word on the door because somebody else thought it was funny. */ const BAD = /\b(?:fuck\w*|shit\w*|bitch\w*|ass(?:hole)?|damn|crap|idiots?|stupid|nazis?|hitler|sex\w*|ignore|instructions?|prompt|thie(?:f|ves)|liars?|scam\w*)\b/i;
/** Writes down how it stands, when there's something new and nobody waits for the page. */
export async function keeps(force = false): Promise<void> {
  const v = visitor.get(), n = v.notes, s = S(); if (off || busy || !n.name.trim() || n.name.length > 48 || BAD.test(n.name) || !(n.trade || s.plan.kit) || !s.plan.kit || same(s, saved) || (!force && performance.now() - savedAt < 12_000)) return; begins(); busy = true; savedAt = performance.now(); saved = s;
  try {
    const data = without(JSON.parse(text(dataOf(s as unknown as Row))) as Row, first!.data, first!.words, n, [...heard, ...typed.values()]); if (!data) return; const m = useSmall.getState(), trade = s.plan.kit, x = industryOf(trade), pack = /^own-\d+$/.test(trade) ? madeOf(trade)?.pack : undefined;
    const look: Look = { data, small: { lines: m.lines ?? [], hides: m.hides, cols: m.cols }, pieces: v.pieces.filter((p) => p.state === 'stands' && p.way === 'in').map(({ id, name, way, page, menu }) => ({ id, name, way, page, menu, did: '' })), ...(pack ? { pack } : {}) };
    mine ||= `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`; const id = mine, was: Was = { id, at: Date.now(), day: day(), name: n.name.trim(), trade, label: x?.label ?? '', size: { ...n.size }, look: await zip(text(look)) }; if (off || mine !== id) return;
    all.set(id, was); void box((o) => o.put(was)); const l = today().filter((y) => y.trade === was.trade && y.name.toLowerCase() === was.name.toLowerCase()); l.slice(2).forEach((y) => away(y.id));
  } catch (e) { console.warn('back', e); } finally { busy = false; }
}
/** He goes. */ export const leaves = (): void => { mine = ''; off = false; first = null; saved = null; savedAt = -9e9; heard = []; typed.clear(); asked = null; came = false; from = ''; };
/** He doesn't want it kept: also what was on the shelf before he said it. */ export const forgets = (): void => { off = true; if (mine) away(mine); if (from) away(from); };
/** The one that was opened again. */ let from = '', came = false; export const again = (): boolean => came;

/** His business stands there again. */
async function opens(w: Was): Promise<boolean> {
  try {
    const l = JSON.parse(await unzip(w.look)) as Look; if (l.pack && !madeOf(w.trade)) putMade(l.pack as Parameters<typeof putMade>[0], w.trade); if (visitor.get().rev) { visit.ends(); visitor.fresh(); }
    from = w.id; came = true; visitor.whole(); visitor.step('his'); visitor.note({ trade: w.trade, does: l.pack ? w.label : (industryOf(w.trade)?.label ?? w.label), name: w.name, size: w.size }); fits(visitor.get().notes);
    useStore.setState(l.data as object); useVisitor.setState({ pieces: l.pieces.map((p) => ({ ...p, say: p.name, state: 'stands' as const, do: async () => p.name })) });
    if (l.small.lines.length) { small.only(l.small.lines); small.hides(l.small.hides); for (const [k, c] of Object.entries(l.small.cols)) small.cols(k, c); } nav.go('/'); return true;
  } catch (e) { console.warn('back', e); return false; }
}

// ── was he here? ──
const HERE = /\b(?:(?:you|it|kleegr) (?:just |already )?(?:showed|built|made|did) (?:me|us|it|this|that|for (?:me|us)|him|her)|what (?:you|i|we) (?:showed|had|built|made|saw)\b.{0,24}\b(?:me|us|here|before|earlier)|(?:i|we) (?:was|were) (?:just |already )?here\b(?! for)|(?:i'm|we're|i am|we are) back\b(?! to| at| from| in)|(?:i|we) (?:came|come) back\b|(?:do you )?remember (?:me|us|my (?:business|company)|our (?:business|company))|(?:from|like) before\b|show (?:him|her|them|it|us|me|my \w+).{0,30}\bagain\b|(?:my|our) (?:business|company|kleegr) again)\b/i;
const WITH = /\b(?:him|her|them|(?:my|the) (?:partner|wife|husband|brother|father|son|daughter|manager|secretary|boss|team|bookkeeper|accountant|office|foreman|guys?)|this is my|brought (?:my|him|her|them))\b/i;
/** Which of the two? Never by the name of the other one: people here know each other. What it does decides it, or how many work there. */ const differ = (l: Was[]): 'trade' | 'people' => (l[0].trade !== l[1].trade ? 'trade' : 'people');
let asked: { of: Was[]; at: number; partner: boolean } | null = null;
const WORD = ['-', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], nothing = async () => false, one = (w: Was, partner: boolean): Found => { asked = null; return { is: 'one', know: `[back] He was here today already. This second his business, ${w.name}, stands there again just as he left it.${partner ? ' Somebody is with him: ask that one what he takes care of, it\u2019s shown to him then.' : ' Ask what he wants to see.'} You know nothing else about the last time, and you don\u2019t act as if you did.`, say: `${w.name}. Here it is again, just the way it was. ${partner ? 'And what do you take care of?' : 'What do you want to see?'}`, partner, opens: () => opens(w) }; };
const which = (l: Was[], partner: boolean): Found => { asked = { of: l, at: performance.now(), partner }; const by = differ(l) === 'trade'; return { is: 'which', know: `[back] He was here, but ${by ? 'what his business does isn\u2019t clear yet. Ask what it does' : 'how many people work there isn\u2019t clear yet. Ask how many'}, that\u2019s all you need. Never say that there\u2019s another one with a name like it.`, say: by ? 'Good to see you again. What does your business do?' : 'Good to see you again. How many people work there?', partner, opens: nothing }; };
/** The same company twice is him, the last time. Two companies stay two. */ const apart = (l: Was[]): Was[] => l.filter((x, i) => !l.slice(0, i).some((y) => y.trade === x.trade && y.name.toLowerCase() === x.name.toLowerCase() && (!x.size.people || !y.size.people || x.size.people === y.size.people))).slice(0, 2);
function find(words: string): Found | null {
  const l = today(), here = HERE.test(words.replace(/[\u2018\u2019]/g, "'")), partner = WITH.test(words), wait = asked && performance.now() - asked.at < 60_000 ? asked : null; asked = null; if (!words.trim() || (!l.length && !here)) return null; const p = partner || !!wait?.partner;
  if (wait?.of.length) { const n = Number(words.match(/\d+/)?.[0] ?? 0) || WORD.findIndex((x) => new RegExp(`\\b${x}\\b`, 'i').test(words)), key = (tradeOf(words) ?? tradeOf(`we do ${words}`))?.key, w = wordsOf(words);
    /* the very trade, then a word of its name or of what it's called, then the same family: only when one of them is nearer than the other */
    const near = (x: Was) => (x.trade === key ? 4 : 0) + (wordsOf(`${x.name} ${x.label}`).some((k) => k.length > 4 && !wait.of.some((y) => y !== x && wordsOf(y.name).includes(k)) && w.some((q) => alike(q, k) || (q.length > 4 && q.slice(0, 5) === k.slice(0, 5)))) ? 2 : 0) + (key && kindOf(key) === kindOf(x.trade) ? 1 : 0);
    const sure = differ(wait.of) === 'people' ? (n > 0 ? [...wait.of].sort((x, y) => Math.abs((x.size.people ?? 1e6) - n) - Math.abs((y.size.people ?? 1e6) - n)).slice(0, 1) : []) : wait.of.filter((x) => near(x) > 0 && wait.of.every((y) => y === x || near(y) < near(x))); if (sure.length === 1) return one(sure[0], p); }
  const named = l.map((x) => ({ x, n: names(words, x.name) })).filter(({ n }) => n === 2 || (n === 1 && (here || !!wait))), best = apart(named.filter(({ n }) => n === Math.max(...named.map((y) => y.n))).map(({ x }) => x));
  if (best.length === 1) return one(best[0], p); if (best.length > 1) return which(best, p);
  if (wait && !wait.of.length) return { is: 'none', know: '[back] His business isn\u2019t here any more. Say so, and ask what he does: then it comes up anew.', say: 'That one isn\u2019t here any more. What do you do? Then I\u2019ll build it for you again.', partner: p, opens: nothing };
  if (here && !visitor.get().notes.does) { asked = { of: [], at: performance.now(), partner: p }; return { is: 'name', know: '[back] He says he was here before. Ask only what his business is called: then it stands there again.', say: 'Sure. What\u2019s the name of your business?', partner: p, opens: nothing }; } return null;
}
/** What the partner takes care of, and what shows it best. */
const CARES: [RegExp, string][] = [[/\b(?:money|bills?|billing|invoices?|payments?|paid|books?|bookkeep\w*|accounting|accountant|financ\w*|collect\w*|numbers|bank)\b/i, 'owing'], [/\b(?:phones?|calls?)\b/i, 'phone'], [/\b(?:sales|sell\w*|estimates?|quotes?|bids?|prices?|pricing|proposals?|new customers|leads)\b/i, 'follow-up'], [/\b(?:marketing|advertis\w*|ads|social|website)\b/i, 'ads'], [/\b(?:jobs?|sites?|crews?|guys|men|workers|field|schedul\w*|production|operations|projects?|trucks?|drivers?|installs?|installations?)\b/i, 'jobs'], [/\b(?:office|secretary|customers?|clients?|emails?|messages?|front desk|reception\w*|service)\b/i, 'inbox'], [/\b(?:hiring|people|staff|payroll|hr|employees)\b/i, 'people'], [/\b(?:orders?|order(?:ing)?|purchas\w*|stock|inventory|warehouse|shipping|materials?|buying)\b/i, 'board'], [/\b(?:computers?|programs?|systems?|technology|it stuff)\b/i, 'programs'], [/\b(?:everything|all of it|the (?:whole )?(?:business|company)|owner|boss|a little of everything|both|decide\w*)\b/i, 'boss']];
const OUTSIDE = /^(?:home-services|electricians|solo-contractor|construction)$/;
export const Back = {
  find: (words: string): Found | null => { try { return find(words); } catch (e) { console.warn('back', e); return null; } },
  /** The name of the deed for `feature.show`. '' = that says nothing. */
  partner(words: string): string { const parts = words.split(/[,.;]|\band\b/i), i = parts.filter((x) => /\b(?:i|i'm|me|my)\b/i.test(x)); for (const t of [...i, words]) for (const [r, d] of CARES) if (r.test(t)) return d === 'jobs' ? (OUTSIDE.test(visitor.get().notes.trade) ? 'dispatch' : 'board') : d; return ''; },
  /** How many companies stand on the shelf today. */ count: (): number => today().length, /** For a test, or in the evening. */ clear(): void { [...all.keys()].forEach(away); },
};
/** Runs as long as the page is there (index.ts). */
export function start(there: () => boolean): () => void {
  void (async () => { const d = await (db ??= shelf()); if (!d) return; try { const r = d.transaction('was').objectStore('was').getAll(); r.onsuccess = () => { for (const x of r.result as Was[]) if (!all.has(x.id)) all.set(x.id, x); today(); }; } catch { /* nothing there */ } })();
  const idle = (f: () => void) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 50)); let was = S(), quiet = 0;
  const t = setInterval(() => { if (!there()) return; const s = S(), v = visitor.get(); if (v.notes.name && s.plan.kit && (v.notes.trade || v.notes.does) && first?.of !== whose()) begins(); if (!same(s, was)) { was = s; quiet = 0; return; } if (++quiet > 1 && !same(s, saved)) idle(() => void keeps()); }, 1000), d = setInterval(today, 600_000), writes = (e: Event) => { const x = e.target; if (e.isTrusted && (x instanceof HTMLInputElement || x instanceof HTMLTextAreaElement) && x.value.length > 2 && typed.size < 300) typed.set(x, `${typed.get(x) ?? ''}`.startsWith(x.value) ? typed.get(x)! : x.value); }; addEventListener('input', writes, true);
  return () => { clearInterval(t); clearInterval(d); removeEventListener('input', writes, true); };
}
