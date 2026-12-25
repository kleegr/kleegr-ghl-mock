import type { BusinessPlan, PlanChat, PlanList } from '@/data/business';
import type { Channel } from '@/types';
import { ask } from './brain';
import { clean, make } from './mind';
import type { Host } from './types';
import { num } from './num';
import { PEOPLE } from '@/data/people';

/* The system becomes his. A trade that stands ready is taken whole, at once. For every other one the AI makes it up out of what he said, and it changes in three or four goes while the talk goes on. */
export interface Fit { biz: string; does: string; notes: string[] }
const up = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);
const NAMES = /^[\s*#>-]*(NAME|SERVICE|OWN|ROW|ASK|KNOW|BOARD|CALENDAR|STEP|JOB|VISIT|CHAT|TASK|REVIEW|RULE)\**\s*(?:\[\d+\])?\s*:\s*(.+)$/i;
/** "380 to 450" is 380, never 380450; "20%" is 20. */
const sum = (s: string) => { const w = String(s ?? '').replace(/(\d)\s*(?:-|–|—|\bto\b).*$/, '$1'); return num(w) ?? Number(w.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(\.\d+)?/)?.[0].slice(0, 7) ?? 0); };
const money = (s: string) => Math.max(0, Math.round(sum(s)));
const CHANNEL: Record<string, Channel> = { sms: 'sms', text: 'sms', whatsapp: 'whatsapp', email: 'email', webchat: 'webchat', website: 'webchat', facebook: 'facebook', instagram: 'instagram' };
const one = (w: string) => (/ies$/i.test(w) ? w.replace(/ies$/i, 'y') : /(ss|x|ch)es$/i.test(w) ? w.replace(/es$/i, '') : w.replace(/([^s])s$/i, '$1'));

/** "3", "in 3 days", "tomorrow" and even a whole date: days from today. What makes no sense gets a day that does. */
const days = (v: string, at: number) => { const t = v.trim().toLowerCase(), n = /^\D{0,8}-?\d{1,3}(\s*days?.*)?$/.test(t) ? Number(t.match(/-?\d+/)![0]) : NaN; return /^today|^tonight/.test(t) ? 0 : /^tomorrow/.test(t) ? 1 : /^yesterday/.test(t) ? -1 : Number.isFinite(n) && Math.abs(n) < 400 ? n : [1, 0, 3, 5, 2, 7, -1, 12, 4][at % 9]; };

/** Shabbos, a kiddush, challah: that's never Kevin Howard's order. The numbers are the customers' places in people.ts. */
const HIS = /shabb|kiddush|mitzvah|\bbris|\bshul\b|purim|pesach|passover|sukk|chanuk|hanuk|torah|hebrew|yahrz|challah|kugel|rabbi|yeshiva|cheder|kosher|simcha|siddur|sheva|\b(chaya|moish\w+|rivk\w+|dovid|duvid|yoss\w*|menachem|mendy|shloim\w+|yank\w+|esti|esty|malk\w+|devor\w+|chan[iy]|berger|rosen\w*|klein|weiss|levy|cohen|katz|stern|stein|feld\w*|adler|roth|gold\w*|schwartz|friedman|rubin)\b/i, JEWS = [1, 7, 12, 3, 9, 15, 6, 13, 19], OTHERS = [11, 2, 5, 8, 14, 17];
/** "Klein Shabbos dinner" in Shmuel Weiss's line is his: "Weiss Shabbos dinner". */
const LAST = /\b(Adler|Rosen|Klein|Weiss|Katz|Stein|Stern|Berger|Friedman|Feld|Feldman|Rubin|Gold|Goldberg|Goldstein|Greenfield|Greenberg|Cohen|Levy|Levi|Roth|Schwartz|Hirsch|Rosenberg|Horowitz|Moskowitz|Lefkowitz|Kaplan|Brown|Smith|Johnson|Miller|Davis|Lopez|Garcia|Murphy|Sullivan|Rivera|Russo)(?='s\b|\b)(?! (?:Street|Road|Avenue|Lane|Court|Drive|Place))/g;
const his = (what: string, last: string) => what.replace(LAST, last);
/** The first lines go to customers one after the other: the ones with a Jewish word trade places with a plain one where the customer isn't. */
const seat = <T,>(l: T[] | undefined, words: (x: T) => string, not: number[]): T[] | undefined => { if (!l) return l; const r = [...l]; for (const i of not) if (r[i] && HIS.test(words(r[i]))) { const j = r.findIndex((x, k) => !not.includes(k) && !HIS.test(words(x))); if (j >= 0) [r[i], r[j]] = [r[j], r[i]]; } return r; };

export class Fitter {
  p: Partial<BusinessPlan>; private from = 0; private last = ''; private put: (p: Partial<BusinessPlan>) => void; private new = false; private own: PlanList | null = null; /** where each column stands in his lines */ private at: number[] = []; private named: boolean;
  constructor(base: Partial<BusinessPlan>, put: (p: Partial<BusinessPlan>) => void, named = false) { this.p = { ...base }; this.put = put; this.named = !!named; }
  read(text: string, done: boolean) {
    const all = text.split('\n'), end = done ? all.length : all.length - 1;
    for (; this.from < end; this.from++) { const m = all[this.from].match(NAMES); if (!m) continue; const k = m[1].toUpperCase(); if (k !== this.last && /^(JOB|ROW|VISIT|TASK)$/.test(this.last) && this.new) { this.new = false; this.put(this.p); } this.last = k; this.line(k, m[2].split('|').map((x) => clean(x, k === 'OWN' ? 400 : 160).replace(/Shabbat/g, 'Shabbos').replace(/shabbat/g, 'Shabbos'))); }
    if (done && this.new) this.put(this.p);
  }
  private line(k: string, w: string[]) {
    const p = this.p; if (!w[0]) return; this.new = true;
    if (k === 'NAME') { if (!this.named) p.name = w[0].replace(/["“”.]/g, '').slice(0, 40); }
    else if (k === 'OWN') {
      const none = (x?: string) => !x || /^\W*$|^(none|no)$/i.test(x), at = w.findIndex((x, i) => i > 2 && x.includes('/')), stands = at > 0 ? w[at] : 'New/Open/Done', name = (i: number) => (i < (at > 0 ? at : w.length) ? w[i] : ''), single = (none(w[1]) ? one(w[0]) : w[1]).slice(0, 24);
      const all: [PlanList['fields'][number], number][] = [[{ name: none(w[2]) || /customer|client/i.test(w[2]) ? (/customer|client/i.test(single) ? 'What' : single) : w[2], type: 'text' }, 0], [{ name: 'Customer', type: 'customer' }, -1], [{ name: name(3), type: 'date' }, 1], [{ name: /\bwords?\b/i.test(name(4)) ? 'Kind' : name(4), type: 'text' }, 2], [{ name: name(5), type: 'number' }, 3], [{ name: name(6), type: 'money' }, 4], [{ name: 'Stands at', type: 'choice', options: stands.replace(/^[^:/]*:/, '').split('/').map((o) => o.trim()).filter(Boolean).slice(0, 6) }, 5]];
      const kept = all.filter(([f]) => !none(f.name) && !/phone/i.test(f.name)); this.at = kept.map(([, i]) => i); this.own = { many: w[0].slice(0, 24), one: single, icon: 'list', fields: kept.map(([f]) => ({ ...f, name: f.name.slice(0, 24) })), rows: [] };
    } else if (k === 'ROW' && this.own) {
      const own = this.own, n = own.rows.length, seat_ = HIS.test(w[0]) || n % 3 !== 1 ? JEWS[n % JEWS.length] : OTHERS[n % OTHERS.length], what = (w[0] = his(w[0], PEOPLE[seat_][1])), stand = own.fields[own.fields.length - 1].options!, last = w.findIndex((x, i) => i > 0 && stand.some((o) => o.toLowerCase() === x.toLowerCase()));
      own.rows.push(own.fields.map((f, i): string | number => { const at = this.at[i], v = w[at > 1 && w.length > 6 ? w.length - 6 + at : at] ?? '', x = sum(v); return f.type === 'customer' ? seat_ : f.type === 'date' ? days(v, n) : f.type === 'choice' ? stand.find((o) => o.toLowerCase() === (w[last] ?? v).toLowerCase()) ?? stand[n % stand.length] : f.type === 'text' ? (i ? up(v.replace(/^\W+$/, '')) : /[a-z]{2}/i.test(v) ? up(v) : this.p.services?.[n % (this.p.services.length || 1)]?.name ?? v) : x; })); p.lists = [own];
    } else if (k === 'ASK') p.asks = w[0]; else if (k === 'KNOW') { if (w[1]) p.faq = [...(p.faq || []), { q: w[0], a: w[1] }]; }
    else if (k === 'SERVICE') p.services = [...(p.services || []), { name: w[0], price: money(w[1]), minutes: 60 }];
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

const seated = (p: Partial<BusinessPlan>): Partial<BusinessPlan> => ({ ...p, deals: seat(p.deals, (x) => x.what, [2, 5, 8]), chats: seat(p.chats, (x) => x.words.join(' '), [2]) });
const whole = (p: Partial<BusinessPlan>) => (p.services?.length || 0) > 3 && (p.board?.steps.length || 0) > 4 && (p.deals?.length || 0) > 5 && (p.lists?.[0]?.rows.length || 0) > 4 && (p.faq?.length || 0) > 2;
let running: AbortController | null = null;
/** Runs beside the talk, never waited for. `open` says when nothing else is changing data, so "take that back" never takes back a piece of this. The first go is the next business with nothing old in it. */
export function fit(f: Fit, h: Pick<Host, 'store'>, o: { base?: Partial<BusinessPlan>; onDone?: (ok: boolean) => void; open?: () => boolean; /** something of his stands there now: 1 = his board, 2 = everything */ step?: (n: 1 | 2) => void } = {}): void {
  running?.abort(); const ctl = (running = new AbortController()), open = o.open || (() => true); let first = true;
  const w = new Fitter({ trade: f.does, ...(f.biz ? { name: f.biz } : {}), ...o.base }, (p) => { p = seated(p); if ((p.board?.steps.length || 0) < 5) p = { ...p, board: undefined }; h.store().fitBusiness(p, { anew: first && !h.store().contacts.some((c) => /_new_/.test(c.id)) }); if (first) setTimeout(() => o.step?.(1), 60); first = false; }, !!f.biz);
  const free = async () => { while (!open() && !ctl.signal.aborted) await new Promise((r) => setTimeout(r, 40)); return !ctl.signal.aborted; };
  // Now and then it writes one line of each kind instead of all: then it's asked once more, and what's there stays until the full one is.
  const go = (again: boolean): Promise<void> => { const r = again ? new Fitter({ ...w.p, services: undefined, calendars: undefined, board: undefined, deals: undefined, visits: undefined, chats: undefined, tasks: undefined, reviews: undefined, rules: undefined, faq: undefined, lists: undefined }, (p) => { if (whole(p)) h.store().fitBusiness(seated(p)); }, true) : w;
    return ask(make(f.biz || (again && w.p.name) || '', f.does, f.notes, 7, again), { kind: 'office', signal: ctl.signal, first: 20000, all: 60000, onText: (t) => { if (!ctl.signal.aborted && open()) r.read(t, false); } }).then(async (x) => { if (!(await free())) return; r.read(x.text, true); if (!whole(r.p) && !again) return go(true); o.step?.(2); o.onDone?.(true); }); };
  go(false).catch(() => { if (!ctl.signal.aborted) o.onDone?.(false); });
}
export const stopFit = () => running?.abort();
