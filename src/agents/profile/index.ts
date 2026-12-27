/**
 * THE PROFILER, the second of the four agents (Chaim, Dec 27, 1:22 PM: "That lane will always take the information from the first lane and will create a profile for this user ... What is it that this user needs to see in the Kleegr platform in order for it to be a wow for him").
 * With every sentence of his the first picture stands in the same moment (read.ts), and a few seconds later a better one (deep.ts). Nobody waits for it: it only writes `profile`, and whoever needs it reads what stands there. What he says while the deep model still thinks
 * is in the picture at once, on top of what was thought before; and when he turns out to be somebody else, everything thought before is gone.
 */
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { useVisitor, visitor, type Need, type Notes, type Profile } from '../index';
import { everyOf } from '../builder/decide';
import { helps } from '../builder/helps';
import { canOf } from './can';
import { deeper } from './deep';
import { head } from './heads';
import { deaf, listens, sameWords } from './heard';
import { passes } from './lately';
import { QUESTIONS } from './question';
import { doesByName, rightDoes } from './right';
import { alone, apart, cameBack, friendDoes, keeps } from './two';
import { tradeOf } from '@/assistant/ready';
import { count, learnsSize } from '@/assistant/size';
import { kindOf } from './kinds';
import { askedAlready, noes, picture, speaksOfCalls, three } from './read';

/** Where it stands in HIS Kleegr: the list, the board or the rule of his own business that ends that headache. */
export function onHis(p: Profile, n: Notes): Profile {
  const s = useStore.getState(); if (!nowIndustry() || (!s.lists.length && !s.pipelines.length)) return p; /* his isn't open yet */ let l: ReturnType<typeof everyOf> = []; try { l = everyOf(n); } catch { return p; } const used = new Set<string>();
  return { ...p, sees: p.sees.map((x): Need => { const c = canOf(x.id), like = head(x.ends)?.like ?? head(c?.ends[0] ?? '')?.like; if (!like || !c || !/^(?:board|lists|rules|papers|money|tickets|calendar|numbers|forms|team)$/.test(c.area)) return x; const kinds: Record<string, string[]> = { board: ['pipeline', 'object'], lists: ['object', 'pipeline'], rules: ['automation'], papers: ['object', 'pipeline'], forms: ['object'], team: ['sees'], money: ['bill', 'object'], tickets: ['pipeline', 'object'], calendar: ['calendar'], numbers: ['report', 'object'] }; const b = l.filter((y) => kinds[c.area].includes(y.kind) && !used.has(y.id)).map((y) => ({ y, p: helps(like, y) })).sort((a, z) => z.p - a.p)[0]; if (!b || b.p < 6) return x; used.add(b.y.id); return { ...x, his: { page: b.y.page, name: b.y.name, ...(b.y.from ? { from: b.y.from } : {}) } }; }) };
}
/** What was thought before, held against what he said since: a new headache comes on top, a no goes out, and a question that was asked is gone. */
export function onTop(now: Profile, mind: Profile, n: Notes): Profile {
  const no = noes(n), told = (p: Profile) => p.hurts.filter((h) => h.sure === 'said'), fresh = told(now).filter((h) => !told(mind).some((x) => (h.id ? x.id === h.id : x.words === h.words))), top = now.sees.filter((s) => s.sure === 'said' && fresh.some((h) => h.id === s.ends)).slice(0, 2), old = mind.sees.filter((s) => !no.includes(canOf(s.id)?.area ?? '') && !top.some((x) => x.id === s.id));
  const hurts = [...told(mind), ...fresh, ...mind.hurts.filter((h) => h.sure === 'likely' && !fresh.some((x) => x.id === h.id))]; return { ...now, kind: mind.kind || now.kind, hurts: hurts.slice(0, 7), sees: three([...old.slice(0, 1), ...top, ...old.slice(1)].slice(0, now.size === 'alone' ? 4 : 6), speaksOfCalls(hurts)), not: [...now.not.filter((x) => x.said), ...mind.not.filter((x) => !now.not.some((y) => y.said && y.id === x.id))].slice(0, 6), ask: mind.ask && !askedAlready(mind.ask.q, n) && !fresh.length && !(now.ask && QUESTIONS[now.ask.what]?.q === now.ask.q) ? mind.ask : now.ask, line: fresh.length || !mind.line ? now.line : mind.line };
}

/** Not his own: his friend's, his brother's. */ const HISFRIEND = /\b(?:do|show|make|build|open) (?:his|hers|him|her|theirs)\b|\b(?:he|she|my (?:friend|brother|cousin|partner|father|son|wife|husband|uncle|neighbou?r|boss)(?:[- ]in[- ]law)?) (?:has|does|is|owns|runs|sells|makes|works)\b/i;
/** How many they are, out of just that sentence. */ const said_ = (t: string): Notes['size'] => { const x = learnsSize(t), k = (w?: string) => { const n = w ? Math.round(count(String(w).toLowerCase())) : NaN; return Number.isFinite(n) && n > 0 ? n : undefined; }, jobs = k(x.jobs), places = k(x.places); return { ...(jobs ? { jobs } : {}), ...(places ? { places } : {}) }; };
/** How long he has to be quiet before the deep model begins. */ const QUIET = 650;
export function start(): () => void {
  let was: Notes | null = null, seen = '', mind: Profile | null = null, who = '', since = 0, saw: string[] = [], t: ReturnType<typeof setTimeout> | undefined, stop = new AbortController();
  const what = (n: Notes) => JSON.stringify([n.does, n.trade, n.name, n.size, n.people, n.today, n.hurts, n.yes, n.no, n.steps, n.waits, n.keeps, n.tried, n.runs, n.asked, n.said.filter((x) => x.who === 'he').map((x) => x.text)]);
  const first = (n: Notes): Profile => { const v = visitor.get(), p = picture(n, v.rev, v.learned, since); return onHis(mind ? onTop(p, mind, n) : p, n); };
  const write = (n: Notes) => { try { visitor.profile(first(n)); } catch (e) { console.warn('profile', e); } };
  /** Of the newest notes, once: the builder writes the same notes down again in the same moment, and the picture of the ones before got lost. */ let due = false; const soon = () => { if (due) return; due = true; setTimeout(() => { due = false; if (was && (was.does || was.said.length || was.hurts.length)) write(was); }, 0); };
  async function thinks(n: Notes, signal: AbortSignal): Promise<void> { const v = visitor.get(), base = picture(n, v.rev, v.learned, since), p = await deeper(n, base, v.learned, signal); if (!p || signal.aborted) return; mind = p; visitor.profile(onHis({ ...p, rev: visitor.get().rev }, n)); }
  /** The small model names the headache in whatever words, about a second later: it goes into the notes, so that the builder begins on it, too; and what only sounded like one goes out of the picture. */
  function hears(n: Notes): void { void listens(n).then((l) => { if (!l || !was || !was.said.length) return; const fresh = l.filter((h) => !was!.hurts.some((x) => sameWords(x, h.words))).map((h) => h.words); if (fresh.length) visitor.note({ hurts: fresh }); else write(was); }); }
  const off = useVisitor.subscribe((s) => {
    if (s.profile?.sees.length) saw = s.profile.sees.slice(0, 3).map((x) => x.id);
    if (s.notes === was) return; const before = was; was = s.notes; if (!s.rev && !s.notes.said.length) { stop.abort(); clearTimeout(t); mind = null; seen = who = ''; since = 0; deaf(); alone(); if (saw.length) passes(saw); saw = []; return; }
    if (before?.said !== s.notes.said) hears(s.notes);
    keeps(s.notes); if (before?.trade && s.notes.trade && before.trade !== s.notes.trade) { const t = [...s.notes.said].reverse().find((x) => x.who === 'he')?.text ?? '', was_ = cameBack(t); /* "back to me, the parties": as he left it */ if (was_ && was_.trade === s.notes.trade) { mind = null; since = 0; who = `${was_.trade}|${kindOf({ ...s.notes, does: was_.does })}`; useVisitor.setState((v) => ({ rev: v.rev + 1, notes: { ...v.notes, does: was_.does || v.notes.does, name: was_.name, size: { ...was_.size }, hurts: [...was_.hurts] } })); return; }
      /* his friend's: neither the first one's name nor how many they are nor what bothers him */ if ((HISFRIEND.test(t) || friendDoes(t)) && (s.notes.name || s.notes.hurts.length || Object.keys(s.notes.size).length)) { const own = said_(t), does = friendDoes(t) ?? (tradeOf(t)?.key === s.notes.trade ? t.slice(0, 160) : ''); useVisitor.setState((v) => ({ rev: v.rev + 1, notes: { ...v.notes, ...(does && v.notes.does === before.does ? { does } : {}), name: '', size: own, hurts: [] } })); return; } }
    /* "I am from Rosen Builders": the name says what they do, till he says it himself */ if (s.notes.name && s.notes.name !== before?.name && !s.notes.does) { const d = doesByName(s.notes.name); if (d) { visitor.note(d); return; } }
    /* he turned out to be another business, and what he does still says the old one: his own last sentence stands there till the notes know better */ if (before?.trade && s.notes.trade && before.trade !== s.notes.trade && before.does && s.notes.does === before.does) { const t = [...s.notes.said].reverse().find((x) => x.who === 'he')?.text ?? '', does = friendDoes(t) ?? rightDoes(t) ?? (tradeOf(t)?.key === s.notes.trade ? t.slice(0, 160) : ''); if (does) { visitor.note({ does }); return; } }
    const n = s.notes, now = what(n); if (now === seen) { /* only the question it asked is new: it isn't asked twice */ if (before && s.profile?.ask && askedAlready(s.profile.ask.q, n)) soon(); return; } seen = now;
    const k = `${n.trade}|${kindOf(n)}`; if (k !== who) { /* he turns out to be somebody else */ if (who && who.split('|')[1] && who.split('|')[1] !== k.split('|')[1]) { mind = null; since = apart() ? 0 : Math.max(0, n.said.filter((x) => x.who === 'he').length - 1); } who = k; }
    stop.abort(); clearTimeout(t); soon(); if (!n.does && n.said.filter((x) => x.who === 'he').length < 2) return; const mine = (stop = new AbortController()); t = setTimeout(() => void thinks(n, mine.signal), QUIET);
  });
  return () => { off(); stop.abort(); clearTimeout(t); };
}
/** His Kleegr was opened, or another one: the pages stand somewhere else now. */
export const again = (): void => { const { notes, profile } = visitor.get(); if (profile) useVisitor.setState({ profile: onHis({ ...profile, sees: profile.sees.map(({ his: _, ...s }) => s) }, notes) }); };
