/** The questions written on the page go to the assistant's head (src/assistant/ask), which looks everything up. Without it, or when the line is down, it's counted here. */
import type { Answer, AskTalk, AskTurn, Deed, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { askHead, canAsk, Hands, type Told, type Turned } from '@/assistant/ask/head';
import { say as cell, type Kind } from '@/assistant/ask/sql';
import { fromLists } from '@/modules/whatsapp/app/lists';
import { answer } from './ask';
import { doDeed, waits } from './deeds';
import { nameOf, plain, type State } from './askRead';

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
  const r = x.result, keep = r ? r.cols.map((_c, i) => i).filter((i) => r.rows.some((y) => y.cells[i] !== null && y.cells[i] !== '')).slice(0, 6) : [], num = (k: Kind) => k === 'money' || k === 'number', t = x.table;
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
/** The yes was there: what the store does itself is done at once, a command of the assistant happens on the screen in front of him. */
export function carryOut(talkId: ID, turnId: ID, deed: Deed): string {
  const S = useStore.getState; if (deed.kind !== 'do') { const d = doDeed(deed, S); S().updateAskTurn(talkId, turnId, { deed, state: 'done', text: d.did, go: d.go }); return d.did; }
  if (!Hands.run || !deed.run) { S().updateAskTurn(talkId, turnId, { state: 'dropped', text: 'That didn\'t work just now. Nothing was changed.' }); return ''; }
  S().updateAskTurn(talkId, turnId, { deed, busy: 'Doing it' }); const c = Hands.commands?.().find((x) => x.name === deed.run!.name), args = { ...deed.run.args, ...(c?.needs && 'sure?' in c.needs ? { sure: true } : {}) };
  void Hands.run(deed.run.name, args).then((r) => S().updateAskTurn(talkId, turnId, { busy: undefined, state: r.ok ? 'done' : 'dropped', text: r.ok ? up(r.did) : r.say || 'That didn\'t work. Nothing was changed.' }));
  return deed.title;
}

/** Counted without the head. It would rather say that it can't than answer something else. */
export function counted(said: string, s: State, before?: string, topics?: string[]): Answer {
  const l = fromLists(said, s); if (l) { const [first, ...rest] = l.body.split('\n').map((x) => x.replace(/[*•]/g, '').trim()).filter(Boolean); return { topic: 'list', say: first, lines: rest.length ? rest : undefined, open: l.go ? { ...l.go, label: `Open ${s.lists.find((x) => l.go!.path.endsWith(x.id))?.many ?? 'it'}` } : undefined, next: l.picks ?? [] }; }
  const q = plain(said), his = s.lists.find((x) => [x.many, x.one].some((w) => q.includes(` ${w.toLowerCase()} `))), a = answer(said, s, before, topics), money = / (how much|price|prices|charge|cost|costs|services|products|sell) /.test(q);
  if (his || (a.topic === 'price' && !money) || (a.topic && / (isn't|aren't|not|didn't|doesn't|no|without) /.test(q) && !['owe', 'silent', 'noshow', 'unplanned', 'gaps', 'quiet', 'papers'].includes(a.topic))) { const at = his ?? s.lists[0]; return { topic: '', say: at ? `That one I can't look up this second. It stands in ${at.many}.` : 'That one I can\'t look up this second.', open: at ? { label: `Open ${at.many}`, path: `/lists/${at.id}` } : undefined, next: a.next }; }
  return a;
}
