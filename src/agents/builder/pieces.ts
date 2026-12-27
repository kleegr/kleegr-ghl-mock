/**
 * HOW A PIECE COMES INTO HIS KLEEGR, on the real page, in three to eight seconds (acts/build/up.ts knows how each kind of page builds itself). He talks or presses: it throws, and all of it stands there at once, so nothing is ever half built.
 * Only when it really stands there it goes into his menu and gives back what's there now; '' = it didn't work, and nobody says a word about it.
 */
import { upOf, type Up } from '@/acts/build/up';
import { all, bare, glow, leaves, nth, rise, there, veil } from '@/acts/build/raise';
import type { Part } from '@/assistant/plan';
import type { Ctx } from '@/director/types';
import { useStore } from '@/store/useStore';
import { visitor, type Hands, type Notes, type Piece } from '../index';
import { small, useSmall } from '../small';
import type { Choice, Decision } from './decide';
import { readsOf, saysOf } from './decide';
import { BASE } from './less';
import { makes, menuOfMake } from './make';
import { called, low, up } from './words';

const S = useStore.getState;
/** What an up of the show asks for, out of the hands of an agent. `quick`: how much of its own time it takes. */
const ctxOf = (h: Hands, quick: number): Ctx => ({ trade: h.notes.trade, knows: {}, voice: false, again: h.again, store: S, keep: {}, signal: h.signal, go: (p) => h.go(p), point: async () => true, press: async () => true, type: async () => true, run: async () => ({ ok: true, did: '' }), say: async () => undefined, wait: (ms) => h.wait(Math.round(ms * quick)) });
/** So long each word of it takes, and how much of its own time (an automation was made for somebody who explains it meanwhile). */
const PACE: Partial<Record<Choice['kind'], [number, number]>> = { automation: [420, 0.45], pipeline: [330, 0.7], object: [280, 0.7], calendar: [340, 0.8], form: [330, 0.8], agent: [380, 0.7], bill: [420, 0.8], sees: [380, 0.7], report: [330, 0.8] };

/** One inbox: his conversations come in, one line after the other, from every side. */
const inbox = (): Up => {
  const rows = () => all('[data-tour="conversations.threadItem"]').slice(0, 9); let its = 0;
  return { opens() { veil('talks'); its = nth(); return '/conversations'; }, async begins(c) { await c.wait(500); }, async brings(c, i) { const l = rows(), n = Math.ceil(l.length / 4); for (const e of l.slice(i * n, (i + 1) * n)) { there(e); rise(e, 0, 22); glow(e, 40, '124 58 237', 900); await c.wait(190); } }, async ends(c) { for (const e of rows()) if (!e.hasAttribute('data-bwin')) { there(e); rise(e); } await c.wait(700); bare(its); } };
};
const howOf = (c: Choice): Up | undefined => (c.kind === 'inbox' ? inbox() : upOf({ id: c.id, kind: c.kind as Part['kind'], name: c.name, words: c.words, say: c.say, page: c.page, from: c.from }));

/** Is it really there? */
const stands = (c: Choice): boolean => { const s = S(); switch (c.kind) { case 'pipeline': return s.pipelines.some((x) => x.id === c.from); case 'object': return s.lists.some((x) => x.id === c.from); case 'automation': return s.workflows.some((x) => x.id === c.from); case 'form': return s.forms.some((x) => x.id === c.from); case 'inbox': return s.conversations.length > 0; case 'agent': return s.voiceAgents.length > 0; default: return true; } };
/** What stands there now, in one short sentence that's true. */
export function didOf(c: Choice, n: Notes): string {
  const { t, many } = called(c, n), s = S(); switch (c.kind) {
    case 'inbox': return 'Everything that comes in lands here now.'; case 'automation': return s.workflows.find((x) => x.id === c.from)?.status === 'published' ? `${t} is switched on. It works from now on.` : `${t} is ready.`; case 'agent': return 'Your phone gets an answer now, day and night.'; case 'report': return 'Your own page is ready.'; case 'sees': return 'Everybody sees what\'s his, and you see everything.'; case 'bill': return 'Your bills go out from here now.'; case 'calendar': return 'Your calendar is ready.';
    default: return `${up(t)} ${many ? 'are' : 'is'} in.`;
  }
}
export const pieceOf = (c: Choice, say: string, reads?: string): Omit<Piece, 'state' | 'did'> => ({ id: c.id, reads, first: c.first, name: c.kind === 'inbox' ? 'One inbox' : c.idea.name.split(' ').length < 6 ? c.idea.name : c.name, way: 'in', say, page: c.page, menu: c.menu, async do(h) {
  if (c.make) { if (!(await makes(c.make, h))) return ''; c.make.flatMap(menuOfMake).forEach(small.add); await h.wait(900); return c.make.length > 1 || c.kind !== 'automation' ? didOf(c, h.notes) : `${called(c, h.notes).t} is switched on. It works from now on.`; }
  if (!stands(c)) return ''; small.shows(c.from); const how = howOf(c), [pace, quick] = PACE[c.kind] ?? [350, 0.8]; if (!how) { await h.go(c.page); return didOf(c, h.notes); }
  const x = ctxOf(h, quick), to = how.opens(x), its = nth(), stop = () => bare(its); h.signal.addEventListener('abort', stop, { once: true });
  try {
    await h.go(to); const first = how.begins(x); first.catch(() => undefined); await h.wait(300);
    /* he cut in before: then it doesn't make him wait for it once more */ if (!h.again) for (let i = 0; i < Math.min(6, c.words.length); i++) { await how.brings(x, i); await h.wait(pace); } await how.ends(x); await first;
  } finally { h.signal.removeEventListener('abort', stop); bare(its); how.settles?.(); }
  return didOf(c, h.notes);
} });

/** The boards and rules nobody built for him yet don't stand in his lists either. */
const rest = (): void => { const s = useStore.getState(), built = visitor.get().pieces.filter((p) => p.way === 'in' && p.state !== 'waits').map((p) => p.id.split(':')[1]); small.hides([...s.pipelines, ...s.workflows].map((x) => x.id).filter((x) => !built.includes(x))); };
/** All of Kleegr stands there for a moment, and then only what he needs. */
export const lessPiece = (d: Decision): Omit<Piece, 'state' | 'did'> => ({ id: 'less', name: 'Only what you need', way: 'out', say: d.less.say, page: '/', menu: [], async do(h) {
  const nav = '[data-tour="sidebar.nav"]', w = (e: HTMLElement) => (e.textContent ?? '').trim(), stay = [...new Set([...BASE, ...visitor.get().pieces.filter((p) => p.way === 'in' && p.state === 'stands').flatMap((p) => p.menu ?? []), ...(useSmall.getState().fresh ? [useSmall.getState().fresh] : [])])]; await h.go('/');
  if (!h.again) { const mine = ['Dashboard', 'Contacts', ...all(`${nav} nav button`).map(w)]; small.whole(true); await h.wait(1100); /* all of Kleegr, and then line after line of what he doesn't need goes */ const l = all(`${nav} nav button, ${nav} [data-tour="topbar.search"]`).filter((e) => !mine.includes(w(e))); l.forEach((e, i) => leaves(e, i * 60)); await h.wait(Math.min(28, l.length) * 60 + 420); }
  small.only(stay); rest(); await h.wait(900); return 'Only what you need is in your menu now. The rest waits under All of Kleegr.';
} });
/** He doesn't want it any more: its line leaves the menu again, and nothing of his is lost. */
export const outPiece = (c: Choice, keep: string[], n: Notes): Omit<Piece, 'state' | 'did'> => ({ id: `out:${c.id}`, name: `Without ${low(c.idea.name)}`, way: 'out', say: `You don't need ${called(c, n).t}. I'm taking it out.`, page: '/', menu: c.menu.filter((m) => !keep.includes(m)), async do(h) { await h.go('/'); if (c.from) small.hides([...useSmall.getState().hides, c.from]); await h.wait(900); return 'It\'s out. Say the word, and it\'s back.'; } });
export const piecesOf = (d: Decision, n: Notes): Omit<Piece, 'state' | 'did'>[] => { const says = saysOf(d.in, n), reads = readsOf(d.in, n); return [lessPiece(d), ...d.in.map((c, i) => pieceOf(c, says[i], c.whole ? undefined : reads[i]))]; };
