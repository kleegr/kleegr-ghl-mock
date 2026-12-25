/** The questions written on the page go to the assistant's head (src/assistant/ask), which looks everything up. Without it, or when the line is down, it's counted here. */
import type { Answer, AskTalk, AskTurn, Deed, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { askHead, canAsk, Hands, type Told, type Turned } from '@/assistant/ask/head';
import { say as cell, type Kind } from '@/assistant/ask/sql';
import { fromLists } from '@/modules/whatsapp/app/lists';
import { answer, nearestList, unheard } from './ask';
import { doDeed, waits } from './deeds';
import { nameOf, plain, read, type State } from './askRead';

export { canAsk };
const up = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w);
/** What was said and shown before, so "them" and "and last week?" mean something. */
export function told(t: Pick<AskTalk, 'turns'> | undefined, s: State): Turned[] {
  return (t?.turns ?? []).flatMap((x, i): Turned[] => {
    if (x.who === 'you') return [{ who: 'he', text: `${x.text}${x.with?.length ? ` (about ${x.with.join(', ')})` : ''}` }]; if (x.busy !== undefined) return [];
    const a = x.answer ?? (!x.text && !x.deed ? answer(t!.turns[i - 1]?.text ?? '', s) : undefined), rows = a?.table?.rows ?? [];
    if (a) return [{ who: 'you', text: [a.say, ...(a.lines ?? []), rows.length ? `[shown: ${a.table!.head.join(', ')}: ${rows.slice(0, 12).map((r) => r.cells.filter(Boolean).join(', ')).join('; ')}${rows.length > 12 ? ` and ${rows.length - 12} more` : ''}]` : ''].filter(Boolean).join(' ') }];
    if (x.deed) return [{ who: 'you', text: `[${x.deed.title}${x.deed.to.length ? `, to ${x.deed.to.map((id) => nameOf(s, id)).join(', ')}` : ''}${x.deed.words ? `: "${x.deed.words}"` : ''}. ${x.state === 'waiting' ? 'It waits for his yes' : x.state === 'done' ? `He said yes, it's done: ${x.text}` : 'He said no'}]` }];
    return x.text ? [{ who: 'you', text: x.text }] : [];
  });
}
export function toAnswer(x: Told): Answer {
  const r = x.result, full = r ? r.cols.map((_c, i) => i).filter((i) => r.rows.some((y) => y.cells[i] !== null && y.cells[i] !== '')) : [], own = r && r.rows.length > 2 ? full.filter((i) => r.rows.some((y) => y.cells[i] !== r.rows[0].cells[i])) : full, /* what's the same on every line says nothing */ keep = (own.length ? own : full).slice(0, 6), num = (k: Kind) => k === 'money' || k === 'number', t = x.table;
  return { topic: 'looked', say: x.say, lines: x.points.length ? x.points : undefined, next: x.next, ...(r && keep.length && (r.rows.length > 1 || keep.length > 1) ? { table: { head: keep.map((i) => up(r.cols[i].name)), right: keep.map((i, n) => (num(r.cols[i].kind) ? n : -1)).filter((n) => n >= 0), rows: r.rows.map((y) => ({ id: y.id, go: y.go, cells: keep.map((i) => cell(y.cells[i], r.cols[i].kind)) })) } } : {}), ...(t?.path ? { open: { label: `Open ${t.name.toLowerCase() === t.name ? t.name : t.name}`, path: t.path } } : {}) };
}
/** A call rings right away, and what only looks needs no yes. The rest asks first, the way he set it. */
const asks = (d: Deed, s: State) => !(d.kind === 'do' && (d.run?.name === 'phone.call' || Hands.commands?.().find((c) => c.name === d.run?.name)?.looks)) && waits(d, s.askMode);

export async function look(talkId: ID, turnId: ID, words: string, before: Turned[], other: () => void): Promise<void> {
  const S = useStore.getState, put = (p: Partial<AskTurn>) => S().updateAskTurn(talkId, turnId, p), rev = S().demoRevision;
  try {
    const x = await askHead(words, { before, onLook: (w) => put({ busy: w }) }); if (S().demoRevision !== rev) return;
    (window as unknown as { klAsked?: unknown[] }).klAsked?.push({ words, ...x, table: x.table?.key });
    put({ busy: undefined, text: x.say, answer: toAnswer(x) });
    for (const d of x.deeds) { const id = S().addAskTurns(S().askTalks.find((t) => t.id === talkId), [{ who: 'ai', text: '', deed: d, state: 'waiting' }]), t = S().askTalks.find((y) => y.id === id)?.turns.slice(-1)[0]; if (t && !asks(d, S())) carryOut(talkId, t.id, d); }
  } catch { if (S().demoRevision === rev) other(); }
}
/** Asked out loud: it stands on the page the same way, and what it offers waits for his yes, pressed or said. */
export async function lookAloud(words: string, signal?: AbortSignal): Promise<{ say: string; behind: string } | null> {
  const S = useStore.getState, rev = S().demoRevision, id = S().addAskTurns(undefined, [{ who: 'you', text: words }, { who: 'ai', text: '', busy: 'Looking' }]), turn = S().askTalks.find((t) => t.id === id)!.turns.slice(-1)[0].id, put = (p: Partial<AskTurn>) => S().updateAskTurn(id, turn, p); Hands.offer = null;
  try {
    const x = await askHead(words, { before: Hands.talk?.() ?? [], onLook: (w) => put({ busy: w }), signal }); if (S().demoRevision !== rev || signal?.aborted) { S().removeAskTalk(id); return null; } const a = toAnswer(x); put({ busy: undefined, text: x.say, answer: a });
    const cards = x.deeds.map((d) => { S().addAskTurns(S().askTalks.find((t) => t.id === id), [{ who: 'ai', text: '', deed: d, state: 'waiting' }]); return { d, turn: S().askTalks.find((t) => t.id === id)!.turns.slice(-1)[0].id }; });
    if (cards.length) Hands.offer = { at: Date.now(), yes: async () => { const did: string[] = []; for (const c of cards) { if (S().askTalks.find((t) => t.id === id)?.turns.find((t) => t.id === c.turn)?.state !== 'waiting') continue; did.push(await carried(id, c.turn, c.d)); } return did.filter(Boolean).join('. '); } };
    return { say: [x.say, ...x.points].join(' '), behind: a.table && a.table.rows.length > 1 ? a.table.rows.slice(0, 8).map((r) => r.cells.filter(Boolean).join(', ')).join('; ') : '' };
  } catch (e) { S().removeAskTalk(id); if (signal?.aborted) throw e; return null; }
}
/** The yes was there: what the store does itself is done at once, a command of the assistant happens on the screen in front of him. */
export function carryOut(talkId: ID, turnId: ID, deed: Deed): string { let now = ''; void carried(talkId, turnId, deed, (x) => { now = x; }); return now; }
async function carried(talkId: ID, turnId: ID, deed: Deed, first?: (said: string) => void): Promise<string> {
  const S = useStore.getState; if (deed.kind !== 'do') { const d = doDeed(deed, S); S().updateAskTurn(talkId, turnId, { deed, state: 'done', text: d.did, go: d.go }); first?.(d.did); return d.did; }
  if (!Hands.run || !deed.run) { S().updateAskTurn(talkId, turnId, { state: 'dropped', text: 'That didn\'t work just now. Nothing was changed.' }); return ''; }
  S().updateAskTurn(talkId, turnId, { deed, busy: 'Doing it' }); first?.(deed.title); const c = Hands.commands?.().find((x) => x.name === deed.run!.name), args = { ...deed.run.args, ...(c?.needs && 'sure?' in c.needs ? { sure: true } : {}) };
  const r = await Hands.run(deed.run.name, args), text = r.ok ? up(r.did) : r.say || 'That didn\'t work. Nothing was changed.'; S().updateAskTurn(talkId, turnId, { busy: undefined, state: r.ok ? 'done' : 'dropped', text }); return text;
}

/** What an answer out of the lists understands besides the list's own words. */
const HEARD = /^(broken|fix|fixed|repairs?|leaks?|empty|vacant|missing|ends?|ending|expires?|runs?|running|renews?|renewals?|due|soon|open|waiting|waits?|late|behind|only|insures?|insured|cars?|auto|homes?|houses?|sooner|earlier|free|work|works|orders?|shifts?|people|workers?|short|stop|go|happens|happening|papers?|didn't|haven't|hasn't|sent|send|paid|pay|rent)$/;
/** Counted without the head. A word of the question that the answer didn't use means it would answer something else, so it says that it can't right now, and names the place only when it's a list he named. */
export function counted(said: string, s: State, before?: string, topics?: string[]): Answer {
  const q = plain(said), words = q.trim().split(' '), not = / (isn't|aren't|not|never|didn't|doesn't|don't|hasn't|haven't|without|no|nobody) /.test(q);
  const l = fromLists(said, s), at = l && s.lists.find((x) => l.go?.path.endsWith(x.id));
  if (l && (!not || / (rent|papers?) /.test(q))) {
    const his = new Set([at?.one, at?.many, ...(at?.fields ?? []).flatMap((f) => [f.name, ...(f.options ?? [])]), l.body].flatMap((x) => plain(x ?? '').trim().split(' '))), left = unheard(said, '', s).filter((w) => !his.has(w) && !his.has(w.replace(/s$/, '')) && !HEARD.test(w) && !/^(today|tomorrow|week|month|next|this|(sun|mon|tues|wednes|thurs|fri)day)$/.test(w));
    if (!left.length) { const [first, ...rest] = l.body.split('\n').map((x) => x.replace(/[*•]/g, '').trim()).filter(Boolean); return { topic: 'list', say: first, lines: rest.length ? rest : undefined, open: l.go ? { ...l.go, label: `Open ${at?.many ?? 'it'}` } : undefined, next: l.picks ?? [] }; }
  }
  // A tag, a worker's name in a list or what sells best answer another question than these, where he has lists of his own.
  const other = (id: string) => !!s.lists.length && ((id === 'which' && !!read(said, s).tag && !/ (tag|tagged|customers?|clients?) /.test(q)) || (id === 'list' && !!read(said, s).staff && !s.lists.some((x) => q.includes(` ${x.many.toLowerCase()} `))) || (id === 'sells' && / who /.test(q)));
  const a = answer(said, s, before, topics), short = !!before && words.length < 6; if (a.topic === 'help' || (!a.topic && !s.lists.length)) return a;
  if (a.topic && !other(a.topic) && !unheard(said, a.topic, s).length) return a; if (a.topic && !other(a.topic) && short && !unheard(said, a.topic, s).filter((w) => !/^(and|only|without|over|\d+)$/.test(w)).length) return a;
  const near = nearestList(said, s); return near ? { topic: '', say: `Ask me that in a minute. Until then, it stands in ${near.many}.`, open: { label: `Open ${near.many}`, path: `/lists/${near.id}` }, next: [] } : { topic: '', say: 'Ask me that in a minute.', next: [] };
}
