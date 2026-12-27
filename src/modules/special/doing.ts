/** Lane 7. Does what a button on a trade's own page says, one thing after the other, on the store: texts go out, bills are made, lists change. What waits for a signature, a payment or a yes goes on when it comes. */
import { create } from 'zustand';
import { answersWith, askMany, onAnswer, useLive } from '@/people/live';
import { callOut } from '@/people/call';
import { rowsOf, type Card, type Do, type Page, type Press } from '@/data/industries/kit';
import { DAY, startOfDay } from '@/data/hours';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { begin, goesOn } from './begin';
import type { ID } from '@/types';

const S = () => useStore.getState(), listCalled = (many: string) => S().lists.find((l) => l.many.toLowerCase() === many.toLowerCase());
export const pageNow = (): Page | undefined => nowIndustry()?.special.page?.(rowsOf(S()));
export const cardsOf = (p: Page): Card[] => [...(p.groups ?? []).flatMap((g) => g.cards), ...(p.grid?.rows ?? []).flatMap((r) => [{ id: r.id, title: r.title, under: r.under }, ...r.cells.filter((c) => c.id).map((c) => ({ id: c.id!, title: `${c.words ?? ''}`.trim(), under: [r.title, c.under].filter(Boolean).join(', ') }))])];
/** Where he wrote last, today or yesterday: there he gets his answer. */
const wroteOn = (id: ID): 'sms' | 'whatsapp' => { const s = S(), c = new Set(s.conversations.filter((v) => v.contactId === id).map((v) => v.id)), m = s.messages.filter((x) => c.has(x.conversationId) && x.direction === 'inbound' && !x.event).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0]; return m?.channel === 'whatsapp' && Date.now() - +new Date(m.createdAt) < 48 * 36e5 ? 'whatsapp' : 'sms'; };
/** One line of what stands below his list: a building, a lease that ends. */
const lineOf = (id: ID, p?: Page) => p?.below?.flatMap((x) => x.rows).find((r) => r.id === id);
/** Every button that belongs to one thing: the big ones, and the small ones in its lists. */
export const pressesOf = (id: ID, p = pageNow()): Press[] => { const b = p?.beside(id); if (!b) return (lineOf(id, p)?.press ?? []).filter((x) => !x.off); return b ? [...(b.press ?? []), ...b.parts.flatMap((x) => x.rows.flatMap((r) => (r.press ?? []).map((y) => ({ ...y, label: b.press?.some((z) => z.label === y.label) || b.parts.flatMap((q) => q.rows).filter((q) => q.press?.some((z) => z.label === y.label)).length > 1 ? `${y.label}, ${r.title}` : y.label }))))].filter((x) => !x.off).flatMap((x) => (x.pick ? x.pick.map((w) => ({ ...x, pick: undefined, label: `${x.label}: ${w.toLowerCase()}`, does: picked(x.does, w) })) : [x])) : []; };
/** What he tapped, put into the words. */
export const picked = (l: Do[], w: string): Do[] => JSON.parse(JSON.stringify(l).replace(/\{pick\}/g, w.replace(/"/g, '')).replace(/\{pick low\}/g, w.toLowerCase())) as Do[];

/** What goes on when a paper is signed, a bill is paid, or when somebody wrote back. */
const waits = new Map<ID, Do[]>(), hears = new Map<ID, { then: Do[]; card?: ID }>(); let crowd: { ids: ID[]; then: Do[]; card?: ID } | null = null;
/** What on the page waits for an answer, and from whom. Its other buttons rest until then: two presses never tell two truths. */
export const useWaiting = create<{ on: Record<ID, ID[]> }>(() => ({ on: {} }));
const rests = (card: ID, ids: ID[]) => { useWaiting.setState((s) => ({ on: { ...s.on, [card]: ids } })); setTimeout(() => wakes(card), 45_000); };
const wakes = (card?: ID) => { if (card && useWaiting.getState().on[card]) useWaiting.setState((s) => { const on = { ...s.on }; delete on[card]; return { on }; }); };
const fill = (l: Do[], id: ID): Do[] => l.map((x) => JSON.parse(JSON.stringify(x).replace(/"taken"/g, JSON.stringify(id))) as Do);
/** `card`: the thing on the page the button belongs to. `goes`: it's what comes after an answer, not a new press. */
export function run(l: Do[], card?: ID, goes?: boolean) {
  follow(); if (!goes) begin(card, true); else goesOn();
  l = [...l];
  // a new press on the same thing: an answer to the one before doesn't change anything any more
  if (card && !goes) { hears.forEach((x, id) => { if (x.card === card) hears.delete(id); }); if (crowd?.card === card) crowd = null; }
  for (let i = 0; i < l.length; i++) {
    const x = l[i];
    const s = S(), first = (id: unknown) => s.contacts.find((c) => c.id === id)?.firstName ?? '', say = (w: string, id: unknown) => w.replace(/\{first\}/g, first(id));
    if ('text' in x && 'to' in x && !('sign' in x) && !('bill' in x) && !('price' in x)) { if (x.back) answersWith.set(String(x.to), x.back); s.write(String(x.to), say(x.text, x.to), { channel: x.how ?? wroteOn(String(x.to)), subject: x.subject, draft: x.draft }); if (x.then) { hears.set(String(x.to), { then: x.then, card }); if (card && !x.draft) rests(card, [String(x.to)]); } }
    else if ('ask' in x) { const ids = x.all.slice(0, 8); if (!ids.length) continue; crowd = x.then ? { ids, then: x.then, card } : null; if (card && x.then) rests(card, ids); askMany(ids, x.ask, 'sms', x.every ? 'Who comes?' : 'Who wants it?', undefined, x.every); }
    else if ('set' in x) { const li = listCalled(x.in); const his = li?.fields.filter((f) => f.type === 'customer').map((f) => f.id) ?? [], line = li?.rows.find((r) => r.id === x.row) ?? li?.rows.find((r) => his.some((f) => r.values[f] === x.row) && Object.entries(x.where ?? {}).every(([k, v]) => r.values[li.fields.find((f) => f.name === k)?.id ?? ''] === v)); if (li && line) s.updateRow(li.id, line.id, byName(li.fields, x.set)); }
    else if ('add' in x) { const li = listCalled(x.in); if (li) { const made = s.addRow(li.id, { ...Object.fromEntries(li.fields.map((f) => [f.id, ''])), ...byName(li.fields, x.add) }); for (let k = i + 1; k < l.length && !('add' in l[k]); k++) l[k] = JSON.parse(JSON.stringify(l[k]).replace(/"row":"new"/g, `"row":"${made.id}"`)) as Do; } }
    else if ('off' in x) { const li = listCalled(x.in); if (li) s.removeRow(li.id, x.off); }
    else if ('free' in x) { const a = s.appointments.find((y) => y.id === x.free) ?? s.appointments.filter((y) => y.contactId === x.free && y.status === 'confirmed' && +new Date(y.startTime) > (x.after ?? Date.now())).sort((p, q) => +new Date(p.startTime) - +new Date(q.startTime))[0]; if (a) s.updateAppointment(a.id, { status: 'cancelled' }); }
    else if ('sign' in x) { const p = s.addPaper({ contactId: String(x.to), title: x.sign, body: x.body, value: x.value }); if (x.then) waits.set(p.id, x.then); S().sendPaper(p.id, { words: say(x.text, x.to) }); }
    else if ('bill' in x) { if (x.instead) s.invoices.filter((v) => v.contactId === x.to && (v.status === 'sent' || v.status === 'overdue')).forEach((v) => S().removeInvoice(v.id)); const v = s.addInvoice({ contactId: String(x.to), name: x.bill, items: x.lines.map(([name, qty, unitPrice]) => ({ name, qty, unitPrice })) }); if (x.then) waits.set(v.id, x.then); S().sendInvoice(v.id, { words: say(x.text, x.to) }); }
    else if ('price' in x) { const e = s.addEstimate({ contactId: String(x.to), name: x.price, items: x.lines.map(([name, qty, unitPrice]) => ({ name, qty, unitPrice })) }); S().sendEstimate(e.id, { words: say(x.text, x.to) }); }
    else if ('book' in x) { const cal = s.calendars[Math.min(x.calendar, s.calendars.length - 1)]; const goes = x.who && s.users.find((u) => u.name.startsWith(`${x.who} `)); s.addAppointment({ ...(goes ? { userId: goes.id } : {}), calendarId: cal.id, contactId: String(x.to), title: x.book, startTime: new Date(x.at).toISOString(), endTime: new Date(x.at + x.minutes * 60_000).toISOString(), location: s.account.town }); }
    else if ('task' in x) { const p = x.who ? s.users.find((u) => u.name.startsWith(`${x.who} `)) : undefined; if (p) s.tell({ type: 'task', title: `For ${x.who}`, body: x.task, link: '/tasks' }), s.conversations.some((c) => c.id === 'conv_group') && s.sendMessage('conv_group', `${x.who}, for you: ${x.task}`, { channel: 'whatsapp' }); s.addTask({ title: x.task, assigneeId: p?.id, contactId: x.about ? String(x.about) : undefined, dueDate: new Date(startOfDay(Date.now()) + (x.day ?? 0) * DAY + 17 * 3_600_000).toISOString() } as Parameters<typeof s.addTask>[0]); }
    else if ('stage' in x) { const to = s.pipelines.flatMap((p) => p.stages.filter((y) => y.name.toLowerCase() === x.stage.toLowerCase()).map((y) => ({ y, p: p.id }))), o = s.opportunities.find((y) => y.contactId === x.of && to.some((t) => t.p === y.pipelineId)), t = to.find((y) => y.p === o?.pipelineId); if (o && t) s.moveOpportunity(o.id, t.y.id); }
    else if ('tell' in x) s.tell({ type: 'task', title: x.from ?? s.account.name, body: x.tell, link: '/special' });
    else if ('tag' in x) s.addTagToContacts([String(x.on)], x.tag);
    else if ('call' in x) void callOut(String(x.call), { about: x.about });
  }
}
const byName = (fields: { id: ID; name: string }[], set: Record<string, string | number | boolean>) => Object.fromEntries(Object.entries(set).flatMap(([k, v]) => { const f = fields.find((y) => y.name.toLowerCase() === k.toLowerCase()); return f ? [[f.id, v === 'today' ? new Date().toISOString() : v]] : []; }));

/** What comes later belongs to the business it was pressed in: when somebody opens another one, it doesn't land there. */
const later = (f: () => void, ms = 0) => { const was = S(); setTimeout(() => { const s = S(); if (s.demoRevision === was.demoRevision && s.visitor === was.visitor) f(); }, ms); };
let on = false;
function follow() {
  if (on) return; on = true;
  useStore.subscribe((s, was) => {
    if (s.plan !== was.plan) { if (s.visitor !== was.visitor || s.demoRevision !== was.demoRevision) { waits.clear(); hears.clear(); answersWith.clear(); crowd = null; useWaiting.setState({ on: {} }); } return; }
    const go = (id: ID) => { const l = waits.get(id); if (l) { waits.delete(id); later(() => run(l)); } };
    if (s.papers !== was.papers) s.papers.filter((p) => p.status === 'completed').forEach((p) => go(p.id));
    if (s.invoices !== was.invoices) s.invoices.filter((v) => v.status === 'paid').forEach((v) => { go(v.id); if (s.demoRevision === was.demoRevision && was.invoices.some((o) => o.id === v.id && o.status !== 'paid')) { const more = nowIndustry()?.special.paid?.(rowsOf(S()), v); if (more?.length) later(() => run(more)); } });
  });
  onAnswer(({ contactId, words }) => { const h = hears.get(contactId); if (h) { const l = h.then; hears.delete(contactId); later(() => wakes(h.card), 2600); if (!/^(no\b|sorry\b|not (now|yet|this)|i can'?t|can'?t)/i.test(words.trim())) later(() => run(l, h.card, true), 2600); } });
  useLive.subscribe((s, was) => { const c = s.crowd; if (crowd && c?.taken && !was.crowd?.taken && crowd.ids.includes(c.taken)) { const l = fill(crowd.then, c.taken), k = crowd.card; crowd = null; wakes(k); later(() => run(l, k, true)); }
    if (crowd && !c && was.crowd) wakes(crowd.card);
    // everybody who said yes can come, not only one
    if (crowd && c?.every && c.said !== was.crowd?.said) for (const id of crowd.ids) if (c.said[id] === 'yes' && was.crowd?.said[id] !== 'yes') { const l = fill(crowd.then, id), k = crowd.card; later(() => run(l, k, true), 900); wakes(k); } });
}
