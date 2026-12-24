import type { Appointment, Channel, Conversation, Invoice, Message, Opportunity, Pipeline, Product, Review, Task, Workflow } from '@/types';
import { ask } from './brain';
import { clean, make } from './mind';
import type { Host, Store } from './types';

/* The system becomes his: made by the AI out of what he said, and it changes line by line while the talk goes on. Nothing ready-made is loaded. */
export interface Fit { biz: string; does: string; notes: string[] }
type Line = [string, string[]];
const NAMES = /^[\s*#>-]*(SERVICE|BOARD|CALENDAR|STEP|JOB|VISIT|CHAT|TASK|REVIEW|RULE)\**\s*:\s*(.+)$/i;
const money = (s: string) => Math.max(0, Math.round(Number(String(s).replace(/[^\d.]/g, '')) || 0));
/** Made during this talk, by him or for him: that stays as it is. */
const made = (id: string) => /_new_|_\d{12,}/.test(id);
const CHANNEL: Record<string, Channel> = { sms: 'sms', text: 'sms', whatsapp: 'whatsapp', email: 'email', webchat: 'webchat', website: 'webchat', facebook: 'facebook', instagram: 'instagram' };

export class Fitter {
  private n: Record<string, number> = {}; private rows: number[] = []; private steps: string[] = []; private from = 0; private patch: Host['patch']; private store: () => Store;
  /** The first words of the data that was there before, so nothing old stays. */
  constructor(h: Pick<Host, 'patch' | 'store'>) { this.patch = h.patch; this.store = h.store; }
  private next(k: string) { const i = this.n[k] || 0; this.n[k] = i + 1; return i; }
  read(text: string, done: boolean) {
    const all = text.split('\n'), end = done ? all.length : all.length - 1;
    for (; this.from < end; this.from++) { const m = all[this.from].match(NAMES); if (m) this.line([m[1].toUpperCase(), m[2].split('|').map((x) => clean(x, 160))]); }
    if (done) this.close();
  }
  private line([k, p]: Line) {
    const s = this.store(); if (!p[0]) return;
    if (k === 'SERVICE') {
      const i = this.next(k), o = s.products[i], q: Product = { id: o?.id || `prod_fit_${i}`, type: o?.type || 'one_time', name: p[0], price: money(p[1]) || o?.price || 100 };
      const products = [...s.products]; products[i] = q; this.patch({ products, invoices: s.invoices.map((v, j) => (j % 6 === i && !made(v.id) ? bill(v, q) : v)) });
    } else if (k === 'CALENDAR') { const i = this.next(k), c = [...s.calendars]; if (c[i]) { c[i] = { ...c[i], name: p[0] }; this.patch({ calendars: c }); }
    } else if (k === 'BOARD') { const f = s.pipelines[0]; if (f) this.patch({ pipelines: s.pipelines.map((x) => (x.id === f.id ? { ...x, name: p[0].slice(0, 24) } : x)) as Pipeline[] });
    } else if (k === 'STEP') this.steps.push(p[0]);
    else if (k === 'JOB') {
      if (!this.rows.length) this.board(); const i = this.next(k), pipe = this.store().pipelines[0]; if (!pipe) return; const mine = this.store().opportunities.filter((o) => o.pipelineId === pipe.id && !made(o.id)), o = mine[i]; if (!o) return; this.rows.push(i);
      const st = pipe.stages[Math.min(pipe.stages.length, Math.max(1, Number(p[2]) || 1)) - 1], c = s.contacts.find((x) => x.id === o.contactId);
      this.patch({ opportunities: this.store().opportunities.map((x) => (x.id === o.id ? { ...x, name: `${c ? c.lastName + ', ' : ''}${p[0]}`, monetaryValue: money(p[1]), stageId: st.id, status: state(pipe.stages, st.id) } : x)) });
    } else if (k === 'VISIT') { const i = this.next(k); this.patch({ appointments: s.appointments.map((a, j) => (j % 8 === i && !made(a.id) ? { ...a, title: p[0] } : a)) as Appointment[] });
    } else if (k === 'CHAT') this.chat(p);
    else if (k === 'TASK') { const i = this.next(k); this.patch({ tasks: s.tasks.map((t, j) => (j % 5 === i && !made(t.id) ? { ...t, title: p[0], description: undefined } : t)) as Task[] });
    } else if (k === 'REVIEW') { const i = this.next(k), r = Math.min(5, Math.max(1, Number(p[0]) || 5)) as Review['rating']; if (p[1]) this.patch({ reviews: s.reviews.map((x, j) => (j % 3 === i ? { ...x, rating: r, text: p[1], replied: false, replyText: undefined } : x)) });
    } else if (k === 'RULE') { const i = this.next(k), w = s.workflows[i]; if (w) this.patch({ workflows: s.workflows.map((x) => (x.id === w.id ? { ...x, name: p[0], trigger: p[1] || x.trigger, explanation: (p[2] || '').replace(/;\s*/g, ', then '), category: undefined, needsReview: false, lastError: undefined } : x)) as Workflow[] }); }
  }
  /** His steps on the first board. The deals keep their place as near as they can. */
  private board() {
    const s = this.store(), p = s.pipelines[0]; if (!p || this.steps.length < 3) return; const l = this.steps.slice(0, 12); if (l.length < 5) l.push('Won', 'Lost');      // the last two are always won and lost, in his words
    const old = p.stages, stages = l.map((name, i) => ({ id: old[i]?.id || `st_fit_${i}`, name, order: i })), to = (id: string) => { const i = Math.max(0, old.findIndex((x) => x.id === id)); return stages[Math.round((i / Math.max(1, old.length - 1)) * (stages.length - 1))]; };
    this.patch({ pipelines: s.pipelines.map((x) => (x.id === p.id ? { ...x, stages } : x)) as Pipeline[], opportunities: s.opportunities.map((o) => { if (o.pipelineId !== p.id) return o; const t = to(o.stageId); return { ...o, stageId: t.id, status: made(o.id) ? o.status : state(stages, t.id) }; }) as Opportunity[] });
  }
  private chat(p: string[]) {
    const s = this.store(), own = new Set(s.messages.filter((m) => made(m.id)).map((m) => m.conversationId)), i = this.next('CHAT'), c = s.conversations.filter((x) => !own.has(x.id) && !made(x.id))[i]; if (!c || !p[1]) return; const channel = CHANNEL[p[0].toLowerCase().split(' ')[0]] || c.channel, last = +new Date(c.lastMessageAt), words = p.slice(1).filter(Boolean);
    const list = words.map((body, k): Message => ({ id: `msg_fit_${i}_${k}`, conversationId: c.id, direction: k % 2 ? 'outbound' : 'inbound', channel, body, subject: channel === 'email' && !k ? words[0].slice(0, 40) : undefined, createdAt: new Date(last - (words.length - 1 - k) * 7 * 6e4).toISOString(), status: k % 2 ? 'read' : undefined }));
    this.patch({ messages: [...s.messages.filter((m) => m.conversationId !== c.id), ...list], conversations: s.conversations.map((x) => (x.id === c.id ? { ...x, channel, messageIds: list.map((m) => m.id), unread: words.length % 2 === 1 } : x)) as Conversation[] });
  }
  /** What the AI had no line for must not stand there from the old business. */
  private close() {
    const s = this.store(), pipe = s.pipelines[0], names = s.products.slice(0, this.n.SERVICE || 0).map((x) => x.name); if (!names.length) return; if (!this.rows.length) this.board();
    const N = this.n, turn = <T,>(l: T[], per: number, n: number, f: (x: T, from: T) => T) => (n ? l.map((x, j) => (j % per >= n && !made((x as { id: string }).id) ? f(x, l[(j % per) % n]) : x)) : l);
    const mine = s.opportunities.filter((o) => o.pipelineId === pipe?.id && !made(o.id)), own = new Set(s.messages.filter((m) => made(m.id)).map((m) => m.conversationId)), left = new Set(mine.slice(this.rows.length).map((o) => o.id)); let k = 0;
    this.patch({
      products: s.products.slice(0, Math.max(names.length, 1)), calendars: s.calendars.slice(0, Math.max(1, N.CALENDAR || s.calendars.length)),
      appointments: turn(s.appointments, 8, N.VISIT || 0, (x, y) => ({ ...x, title: y.title })).map((a) => (N.CALENDAR && !s.calendars.slice(0, N.CALENDAR).some((c) => c.id === a.calendarId) ? { ...a, calendarId: s.calendars[0].id } : a)),
      tasks: s.tasks.filter((x, j) => made(x.id) || !N.TASK || j < N.TASK),
      pipelines: s.pipelines.slice(0, 1), opportunities: this.store().opportunities.filter((o) => o.pipelineId === pipe?.id).map((o) => { if (!left.has(o.id)) return o; const c = s.contacts.find((x) => x.id === o.contactId), q = s.products[k++ % names.length]; return { ...o, name: `${c ? c.lastName + ', ' : ''}${q.name}`, monetaryValue: q.price }; }),
      conversations: this.store().conversations.filter((x) => own.has(x.id) || made(x.id) || s.messages.some((m) => m.conversationId === x.id && /^msg_fit/.test(m.id))), workflows: s.workflows.filter((w, i) => made(w.id) || i < Math.max(this.n.RULE || 0, 1)), reviews: s.reviews.slice(0, Math.max(3, this.n.REVIEW || 0)),
    });
  }
}
const state = (l: { id: string }[], id: string): Opportunity['status'] => { const i = l.findIndex((x) => x.id === id); return i === l.length - 1 ? 'lost' : i === l.length - 2 ? 'won' : 'open'; };
const bill = (v: Invoice, q: Product): Invoice => { const l = v.lineItems[0], qty = l?.qty || 1, sub = q.price * qty; return { ...v, lineItems: [{ productId: q.id, name: q.name, qty, unitPrice: q.price }], subtotal: sub, tax: 0, total: sub }; };

let running: AbortController | null = null;
/** Runs beside the talk, never waited for. `open` says when nothing else is changing data, so "take that back" never takes back a piece of this. */
export function fit(f: Fit, h: Pick<Host, 'patch' | 'store'>, o: { onDone?: (ok: boolean) => void; open?: () => boolean; /** just before the first line: the old business goes */ first?: () => void } = {}): void {
  running?.abort(); const ctl = (running = new AbortController()), w = new Fitter(h); let clean = false; const go = (t: string, end: boolean) => { if (!clean && /\n/.test(t)) { clean = true; o.first?.(); } if (clean || end) w.read(t, end); }, open = o.open || (() => true);
  const free = async () => { while (!open() && !ctl.signal.aborted) await new Promise((r) => setTimeout(r, 40)); return !ctl.signal.aborted; };
  ask(make(f.biz, f.does, f.notes, 7), { kind: 'office', signal: ctl.signal, first: 20000, all: 60000, onText: (t) => { if (!ctl.signal.aborted && open()) go(t, false); } }).then(async (r) => { if (await free()) { go(r.text, true); o.onDone?.(true); } }, () => { if (!ctl.signal.aborted) o.onDone?.(false); });
}
export const stopFit = () => running?.abort();
