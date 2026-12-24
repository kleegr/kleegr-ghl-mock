import type { BusinessPlan, PlanChat } from '@/data/business';
import type { Channel } from '@/types';
import { ask } from './brain';
import { clean, make } from './mind';
import type { Host } from './types';

/* The system becomes his. A trade that stands ready is taken whole, at once. For every other one the AI makes it up out of what he said, and it changes in three or four goes while the talk goes on. */
export interface Fit { biz: string; does: string; notes: string[] }
const NAMES = /^[\s*#>-]*(SERVICE|BOARD|CALENDAR|STEP|JOB|VISIT|CHAT|TASK|REVIEW|RULE)\**\s*:\s*(.+)$/i;
const money = (s: string) => Math.max(0, Math.round(Number(String(s).replace(/[^\d.]/g, '')) || 0));
const CHANNEL: Record<string, Channel> = { sms: 'sms', text: 'sms', whatsapp: 'whatsapp', email: 'email', webchat: 'webchat', website: 'webchat', facebook: 'facebook', instagram: 'instagram' };
const one = (w: string) => (/ies$/i.test(w) ? w.replace(/ies$/i, 'y') : /(ss|x|ch)es$/i.test(w) ? w.replace(/es$/i, '') : w.replace(/([^s])s$/i, '$1'));

export class Fitter {
  private p: Partial<BusinessPlan>; private from = 0; private last = ''; private put: (p: Partial<BusinessPlan>) => void; private new = false;
  constructor(base: Partial<BusinessPlan>, put: (p: Partial<BusinessPlan>) => void) { this.p = { ...base }; this.put = put; }
  read(text: string, done: boolean) {
    const all = text.split('\n'), end = done ? all.length : all.length - 1;
    for (; this.from < end; this.from++) { const m = all[this.from].match(NAMES); if (!m) continue; const k = m[1].toUpperCase(); if (k !== this.last && /^(STEP|JOB|VISIT|TASK)$/.test(this.last) && this.new) { this.new = false; this.put(this.p); } this.last = k; this.line(k, m[2].split('|').map((x) => clean(x, 160))); }
    if (done && this.new) this.put(this.p);
  }
  private line(k: string, w: string[]) {
    const p = this.p; if (!w[0]) return; this.new = true;
    if (k === 'SERVICE') p.services = [...(p.services || []), { name: w[0], price: money(w[1]), minutes: 60 }];
    else if (k === 'BOARD') { p.work = { one: one(w[0].slice(0, 24)), many: w[0].slice(0, 24) }; p.board = { name: w[0].slice(0, 24), steps: p.board?.steps || [] }; }
    else if (k === 'CALENDAR') p.calendars = [...(p.calendars || []), w[0]];
    else if (k === 'STEP') p.board = { name: p.board?.name || 'Jobs', steps: [...(p.board?.steps || []), w[0]].slice(0, 12) };
    else if (k === 'JOB') p.deals = [...(p.deals || []), { what: w[0], amount: money(w[1]), step: Math.max(1, Number(w[2]) || 1) }];
    else if (k === 'VISIT') p.visits = [...(p.visits || []), w[0]];
    else if (k === 'CHAT') { const c: PlanChat = { channel: CHANNEL[w[0].toLowerCase().split(' ')[0]] || 'sms', words: w.slice(1).filter(Boolean) }; if (c.words.length) p.chats = [...(p.chats || []), c.channel === 'email' ? { ...c, subject: c.words[0].slice(0, 40) } : c]; }
    else if (k === 'TASK') p.tasks = [...(p.tasks || []), w[0]];
    else if (k === 'REVIEW') { if (w[1]) p.reviews = [...(p.reviews || []), { stars: Math.min(5, Math.max(1, Number(w[0]) || 5)), words: w[1] }]; }
    else if (k === 'RULE' && w[2]) p.rules = [...(p.rules || []), { name: w[0], when: w[1], steps: w[2].split(/;\s*/).filter(Boolean), on: true }];
  }
}

let running: AbortController | null = null;
/** Runs beside the talk, never waited for. `open` says when nothing else is changing data, so "take that back" never takes back a piece of this. The first go is the next business with nothing old in it. */
export function fit(f: Fit, h: Pick<Host, 'store'>, o: { base?: Partial<BusinessPlan>; onDone?: (ok: boolean) => void; open?: () => boolean } = {}): void {
  running?.abort(); const ctl = (running = new AbortController()), open = o.open || (() => true); let first = true;
  const w = new Fitter({ trade: f.does, ...(f.biz ? { name: f.biz } : {}), ...o.base }, (p) => { if ((p.board?.steps.length || 0) < 5) p = { ...p, board: undefined }; h.store().fitBusiness(p, { anew: first && !h.store().contacts.some((c) => /_new_/.test(c.id)) }); first = false; });
  const free = async () => { while (!open() && !ctl.signal.aborted) await new Promise((r) => setTimeout(r, 40)); return !ctl.signal.aborted; };
  ask(make(f.biz, f.does, f.notes, 7), { kind: 'office', signal: ctl.signal, first: 20000, all: 60000, onText: (t) => { if (!ctl.signal.aborted && open()) w.read(t, false); } }).then(async (r) => { if (await free()) { w.read(r.text, true); o.onDone?.(true); } }, () => { if (!ctl.signal.aborted) o.onDone?.(false); });
}
export const stopFit = () => running?.abort();
