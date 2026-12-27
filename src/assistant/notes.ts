/**
 * What the one who talks learns about him, onto the page the three agents share (agents/index.ts; demo-system/ONE.md). Only his own words: what he didn't say stays empty, and nobody's business is guessed out of "I'm here by the show"
 * (Chaim, Dec 27, 8:46 AM: that sentence became a door repair company).
 * Twice, for each of his sentences: at once, what plain words say (how many people, how many projects), and a second later what the thinking part read out of the whole of it (server/deep, `notes`). The second one only adds.
 */
import { visitor, type Notes } from '@/agents';
import { corrected, count, learnsSize, manyOf } from './size';
import { deep } from './server';

/** Hello, can you hear me, what is this, what am I seeing here, I'm at the show, just looking: he told nothing about his business. */
const NOTHING = /^\W*(?:(?:hi|hello|hey|yes|yeah|no|ok(?:ay)?|so|um+|uh+|well|good (?:morning|evening|afternoon)|shalom(?: aleichem)?|testing|test)[\s,.!?]*)*(?:(?:can|do|did) you hear(?: me)?.*|(?:what|who|how|where|why|when|can|could|is|are|does|do) .*|(?:i'?m|i am|we'?re|we are) (?:(?:just|only|still) )*(?:here|at (?:the|a|this|your)|by (?:the|a|this|your)|from|in (?:the|a|this) (?:show|hall|expo|booth|middle)|on (?:the|my|a)|with (?:my|the|him|her|them)|standing|visiting|walking|looking|trying|checking|pressing|testing|waiting|good|fine|okay)\b.*|(?:just |only )?(?:looking|testing|trying|checking)(?: around| it| it out)?)?\W*$/i;
export const saysNothing = (w: string): boolean => NOTHING.test(w.replace(/[\u2019]/g, "'"));

type Read = Partial<Omit<Notes, 'said' | 'trade'>>;
const str = (v: unknown, n = 160): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : ''), list = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => str(x)).filter(Boolean).slice(0, 8) : []), num = (v: unknown): number | undefined => { const n = Number(v); return Number.isFinite(n) && n > 0 && n < 100_000 ? Math.round(n) : undefined; };
/** What came back, only what's really a note. A number he never said isn't one, nor is a name. */
export function cleanNotes(v: unknown, said: string): Read {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>, out: Read = {}, low = said.toLowerCase(), has = (w: string) => w.toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 2).some((x) => low.includes(x)), ws = low.match(/[a-z']+|\d[\d,]*/g) ?? [], spelled = (n: number) => ws.some((_, i) => [1, 2, 3].some((k) => Math.round(count(ws.slice(i, i + k).join(' '))) === n)), all = (w: string) => { const l = w.toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 1); return !!l.length && l.every((x) => low.includes(x)); };
  const does = str(o.does), name = str(o.name, 60); if (does && has(does) && !saysNothing(does)) out.does = does; if (name && all(name)) out.name = name;
  const s = (o.size ?? {}) as Record<string, unknown>, size: Notes['size'] = {}; for (const k of ['people', 'jobs', 'places'] as const) { const n = num(s[k]); if (n && spelled(n)) size[k] = n; } if (Object.keys(size).length) out.size = size;
  const people = (Array.isArray(o.people) ? o.people : []).map((p) => { const x = (p ?? {}) as Record<string, unknown>, many = num(x.many), nm = str(x.name, 40); return { role: str(x.role, 40), ...(nm && all(nm) ? { name: nm } : {}), ...(many && many > 1 ? { many } : {}) }; }).filter((p) => p.role).slice(0, 8); if (people.length) out.people = people;
  for (const k of ['today', 'hurts', 'yes', 'no', 'steps', 'waits', 'keeps', 'tried', 'asked'] as const) { const l = list(o[k]).filter(has); if (l.length) out[k] = l; }
  const runs = str(o.runs, 40); if (runs && has(runs)) out.runs = runs;
  return out;
}
const many = (trade: string) => manyOf(trade, true);
/** "Nine" behind "How many projects?" is no team of nine. */ let notTeam = ''; const NUMBER = /^\W*(?:(?:about|around|maybe|like|we have|just|only|over|more than|almost)\s+)*[\w,-]+(?:\s+(?:hundred|thousand|dozen))?\W*$/i;
let last = '', stop: AbortController | null = null, timer: ReturnType<typeof setTimeout> | undefined;
/** How many people, projects and places plainly stand in his words, only what's new. */
export function sizesIn(w: string, team: string, was: Notes['size'] = {}): Notes['size'] { const s = learnsSize(w), size: Notes['size'] = {}; for (const [k, v] of [['people', team], ['jobs', s.jobs], ['places', s.places]] as const) { const x = v ? Math.round(count(String(v).toLowerCase())) : NaN; if (Number.isFinite(x) && x > 0 && x !== was[k]) size[k] = x; } return size; }
/** He said something. `trade`: the key of his business when it plainly stands in his words. `team`: how many they are, out of all he said so far (plan.ts). */
export function noted(words: string, trade = '', team = '', log: (what: string, d?: unknown) => void = () => undefined, /** what it asked him */ asked = visitor.get().asks): void {
  const w = words.trim(); if (!w || w === last) return; last = w; const n = visitor.get().notes, was = n.said[n.said.length - 1];
  if (was?.who === 'he' && w.startsWith(was.text)) was.text = w; else visitor.said('he', w); if (saysNothing(w)) return;
  if (team && /\bhow many\b/i.test(asked) && !/\bpeople (?:work|do)|\bwork(?:s|ing)? with you\b/i.test(asked) && NUMBER.test(w)) notTeam = team; const size = sizesIn(w, team === notTeam ? '' : team, n.size);
  if (Object.keys(size).length || (trade && trade !== n.trade)) visitor.note({ ...(Object.keys(size).length ? { size } : {}), ...(trade && trade !== n.trade ? { trade, ...(n.does ? {} : { does: w.slice(0, 160) }) } : {}) });
  clearTimeout(timer); timer = setTimeout(() => void reads(log), 450);
}
async function reads(log: (what: string, d?: unknown) => void): Promise<void> {
  stop?.abort(); const my = (stop = new AbortController()), n = visitor.get().notes, said = n.said.filter((x) => x.who === 'he').map((x) => x.text).join(' ');
  const r = await deep('notes', { known: { does: n.does, name: n.name, size: n.size, people: n.people, today: n.today, hurts: n.hurts, yes: n.yes, no: n.no, steps: n.steps, waits: n.waits, keeps: n.keeps, tried: n.tried, runs: n.runs, asked: n.asked }, talk: n.said.slice(-8) }, my.signal).catch(() => undefined); if (my.signal.aborted || !r) return;
  const x = cleanNotes(r, said); if (!Object.keys(x).length) return; log('notes', x); visitor.note(x);
}
/** Somebody new. */ export const forgets = (): void => { last = ''; notTeam = ''; stop?.abort(); clearTimeout(timer); };
/** One thing that isn't known yet, and the question for it. `key`: where the answer goes. */
export interface Open { what: string; q: string; key: 'does' | 'sells' | 'people' | 'jobs' | 'places' | 'hurts' | 'today' }
/** "We have a chain of stores, six stores": how many, and not one word about what's in them. */
const PLAIN = /\b(?:we're|we|i'm|i|it's|have|has|got|own|owns|run|runs|runing|do|are|is|am|be|a|an|the|of|in|on|with|and|at|for|about|around|over|like|some|few|couple|several|many|all|different|big|small|little|large|family|chain|retail|stores?|shops?|business|company|branches|locations|places|outlets|people|workers|employees|guys|working|work|there|it's|its|my|our|us|me|total|hundred|dozen|thousand|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|yes|yeah|so|well|ok|okay|hi|hello|new|york|brooklyn|monroe|monsey|jersey|\d[\d,]*)\b/gi;
/** He makes things, and didn't say which. */ const makesUnknown = (n: Notes): boolean => n.trade === 'own-factory' && !/, (?:makes|sells) /.test(n.does);
const sellsUnknown = (n: Notes): boolean => (/^own-(?:store|wholesale|online)$/.test(n.trade) && !/, sells /.test(n.does)) || /\b(?:stores?|shops?|retail|chain)\b/i.test(n.does) && !/\bsells?\b|\bselling\b/i.test(n.does) && !n.does.replace(/[\u2019]/g, "'").replace(PLAIN, ' ').replace(/[^a-z]+/gi, ' ').trim();
/** What isn't known yet and is worth one short question, the most useful first: what's in his stores, how many of what his business has many of (size.ts), what bothers him, what he keeps it in today. */
export function open(n: Notes = visitor.get().notes): Open[] {
  if (!n.does) return [{ what: 'what he does', q: 'What do you do?', key: 'does' }]; const l: Open[] = [], m = many(n.trade), sized = !!(n.size.people || n.size.jobs || n.size.places || n.people.length);
  if (makesUnknown(n)) l.push({ what: 'what he makes', q: 'What do you make?', key: 'sells' }); else if (sellsUnknown(n)) l.push({ what: 'what he sells', q: 'What do you sell?', key: 'sells' });
  if (m && !n.size[m.key]) l.push({ what: `how many ${m.many}`, q: m.key === 'places' ? `How many ${m.many} do you have?` : m.q, key: m.key }); else if (!sized) l.push({ what: 'how many people work with him', q: 'How many people work with you?', key: 'people' });
  if (!n.hurts.length) l.push({ what: 'what bothers him the most', q: 'What bothers you the most in your week?', key: 'hurts' }); if (!n.today.length) l.push({ what: 'what he keeps it in today', q: 'What do you keep it in today?', key: 'today' }); return l;
}
/** He answers a question it just asked, with nothing but the answer: "Six." "Clothing." Where that goes. Also with the voice, whatever words it asked in. */
/** "Around ninety." */ export const onlyNumber = (t: string) => /^\W*(?:(?:about|around|maybe|over|almost|nearly|we(?:'re| are)|like|some)\s+)*(?:\d+|(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|a hundred|two hundred)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?)(?: people| workers| of us)?\W*$/i.test(t.replace(/[.!]+$/, ''));
const MEN = /\b(?:people|guys|men|workers|employees|of us)\b/i;
export function answered(asked: string, w_: string): Read {
  const w = corrected(w_).replace(/\b(?:um+|uh+)\b[, ]*/gi, ''), x = w.trim().replace(/[.!]+$/, ''), n = visitor.get().notes, short = x.split(/\s+/).length < 9; if (!short || /\?\s*$/.test(w) || /^\W*(?:skip|i don'?t know|no idea|nothing|no|yes)\b/i.test(x)) return {};
  if (/\bwhat do you make\b/i.test(asked)) return /, makes /.test(n.does) ? {} : { does: `${n.does.replace(/[.\s]+$/, '')}, makes ${x.replace(/^\W*(?:we|i) make\s+/i, '').replace(/^(?:mostly|only|just)\s+/i, '')}` };
  if (/\bwhat (?:do|are) you (?:sell|selling)\b|\bwhat(?:'|\u2019)?s in (?:your|the) stores?\b/i.test(asked)) return /, (?:sells|makes) /.test(n.does) ? {} : { does: `${n.does.replace(/[.\s]+$/, '')}, sells ${x.replace(/^\W*(?:we|i) sell\s+/i, '').replace(/^(?:mostly|only|just)\s+/i, '')}` };
  /* "Around ninety", behind another question: that's how many they are */ if (!n.size.people && !/\bhow many\b/i.test(asked) && onlyNumber(x)) { const p = Math.round(count(x)); if (p > 1) return { size: { people: p } }; }
  const what = asked.match(/\bhow many ([a-z' ]+)/i)?.[1] ?? '', k = what ? Math.round(count(x)) : NaN; if (Number.isFinite(k) && k > 0) return { size: { [MEN.test(x) || /^(?:people|workers|employees|guys|men|of you)\b/i.test(what) ? 'people' : /^(?:stores|shops|offices|places|locations|branches|buildings)\b/i.test(what) ? 'places' : 'jobs']: k } };
  return {};
}
