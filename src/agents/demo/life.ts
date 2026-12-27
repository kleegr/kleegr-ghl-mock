/**
 * HE ONLY LOOKS, AND HIS KLEEGR LIVES (Chaim: "Shouldn't stand still either"), without a word and without an offer (3:04 PM: "Don't continue talking about our system if someone is not trying to continue"). On the page he's looking at
 * something happens as it would on a real morning: on his first page and with the bills somebody pays, on the board a card goes on, in the calendar a time gets booked, in the inbox somebody writes, on a page of his own a line changes.
 * Everything really happens in his Kleegr. The phone rings only by whoever told that he can't pick up: that was the one example everybody got (3:03 PM). The first touch, key or word ends it. acts/plays/lives.ts runs it.
 */
import { his } from '../his';
import { outside } from '@/store/outside';
import { all, counts, glow } from '@/acts/build/raise';
import { quietly } from '@/acts/tour/her';
import { useCall } from '@/people/call';
import { payWay } from '@/store/payWay';
import type { Contact, ID } from '@/types';
import { visitor } from '../index';
import { at, calm, S } from './stage';
import { storiesOf } from './stories';

const nap = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), usd = (x: number) => `$${Math.round(x).toLocaleString('en-US')}`;
const RING = 'day_life', used = new Set<ID>(); let n = 0, last = 0, runs = 0, busy = false;
/** Whom one can name in a line: a person with a name. Never the same one twice. */
const nameOf = (c?: Contact): string => (!c ? '' : c.firstName && c.lastName ? `${c.firstName} ${c.lastName}` : '');
const known = (id: ID): Contact | undefined => { const c = S().contacts.find((x) => x.id === id); return c && !used.has(id) && !outside.has(id) && !c.dnd && nameOf(c).length > 2 && nameOf(c).length < 24 ? c : undefined; };
const seenOn = (id: ID): boolean => { const e = at(id); if (!e) return false; const r = e.getBoundingClientRect(), m = document.querySelector('[data-shell] main')?.getBoundingClientRect(); return !!m && r.height > 0 && r.top >= m.top - 4 && r.bottom <= m.bottom + 4 && r.left >= m.left - 4 && r.right <= m.right + 4; };
const lit = async (id: ID | undefined) => { await nap(90); const e = at(id); if (e) glow(e, 0, '109 61 245', 1700); };
/** The numbers of his first page that changed with it, and only these. */
const boxes = () => all('[data-shell] main section[data-widget]'), words = () => boxes().map((e) => e.textContent ?? '');
async function changed(was: string[]): Promise<void> { await nap(120); boxes().forEach((e, i) => { if ((e.textContent ?? '') === was[i]) return; const b = all('p', e).find((x) => /text-\[(?:28|30|32)px\]/.test(x.className)); if (b) counts(b, 700, 0); glow(e, 0, '109 61 245', 1700); }); }

/** What can happen. '' = not here, not now: the next one is tried. */
type Does = () => Promise<string>;
const paid: Does = async () => {
  const l = S().invoices.filter((x) => (x.status === 'sent' || x.status === 'overdue') && x.total >= 40 && x.total < 60_000 && known(x.contactId)), v = l.find((x) => seenOn(x.id)) ?? l[0], c = v && known(v.contactId); if (!v || !c) return ''; const was = words(); used.add(c.id);
  quietly(() => S().payInvoice(v.id, payWay(v.id))); if (S().invoices.find((x) => x.id === v.id)?.status !== 'paid') return ''; void changed(was); void lit(v.id); return `${nameOf(c)} just paid. ${usd(v.total)}.`;
};
const WRITES = ['Perfect, thank you!', 'Yes, that works for me', 'Can I call you in ten minutes?', 'Got it. See you then', 'My brother needs the same. Can he call you?'];
const writes: Does = async () => {
  const l = S().conversations.filter((x) => known(x.contactId)), x = l.find((y) => seenOn(y.id)) ?? l[3] ?? l[0], c = x && known(x.contactId); if (!x || !c) return ''; used.add(c.id); const body = WRITES[n % WRITES.length];
  quietly(() => S().hear(c.id, body, { channel: 'whatsapp' })); void lit(x.id); return `${nameOf(c)} just wrote on WhatsApp.`;
};
const moves: Does = async () => {
  for (const o of S().opportunities) {
    const p = S().pipelines.find((x) => x.id === o.pipelineId), i = p?.stages.findIndex((x) => x.id === o.stageId) ?? -1, to = p?.stages[i + 1]; if (!p || !to || i < 0 || i + 2 >= p.stages.length || o.status !== 'open' || !known(o.contactId) || !seenOn(o.id)) continue;
    const c = known(o.contactId); used.add(o.contactId); quietly(() => S().moveOpportunity(o.id, to.id)); if (S().opportunities.find((x) => x.id === o.id)?.stageId !== to.id) continue; void lit(o.id); return `${nameOf(c)} goes on: ${to.name}.`;
  } return '';
};
const books: Does = async () => {
  const s = S(), cal = s.calendars[0], was = s.appointments.filter((x) => x.calendarId === cal?.id), c = s.contacts.find((x) => known(x.id)), t = cal && s.freeTimes(cal.id, 6, 60)[n % 3]; if (!cal || !c || !t) return ''; used.add(c.id); const title = was[0]?.title ?? cal.name; let id: ID = '';
  quietly(() => { id = S().addAppointment({ calendarId: cal.id, contactId: c.id, title, startTime: new Date(t).toISOString(), endTime: new Date(t + 36e5).toISOString() }).id; }); if (!id) return ''; void lit(id); return `${nameOf(c)} just picked a time.`;
};
const hangs = () => { if (useCall.getState().call?.id === RING) useCall.setState({ call: null, open: false }); };
/** The phone rings and Kleegr picks up, on whatever page he is. Then the call stands in the inbox. */
const rings: Does = async () => {
  if (useCall.getState().call) return ''; const c = S().contacts.find((x) => x.phone && known(x.id)); if (!c) return ''; used.add(c.id); const my = runs, says = 'Hi, are you open on Sunday?';
  useCall.setState({ call: { id: RING, at: Date.now(), contactId: c.id, way: 'in', by: 'ai', state: 'rings', lines: [], voice: false, muted: false, held: false, guest: false, did: [], about: '' } });
  void (async () => {
    await nap(1700); if (my !== runs) return; useCall.setState((s) => (s.call?.id === RING ? { call: { ...s.call, state: 'talks', since: performance.now(), lines: [{ who: 'caller', text: says }] } } : {}));
    await nap(3600); hangs(); if (my === runs) quietly(() => S().addCall({ contactId: c.id, direction: 'inbound', ai: true, answeredBy: S().voiceAgents[0]?.id, durationSec: 41, summary: 'Asked if you\u2019re open on Sunday', lines: [{ who: 'caller', text: says }], did: ['Answered'] }));
  })();
  return 'Your phone rings. Kleegr picks up.';
};
/** On one of his own pages: what waited is done. Another answer of the same column, the one that's good there. */
const GOOD = /^(?:good|done|paid|signed|comes|is there|ready|all in|delivered|on time|got a word|came in|said yes|asked|on the truck|ordered|is packed|yes|bought it|went out|came back)$/i;
const line: Does = async () => {
  const id = decodeURIComponent(location.pathname.split('/lists/')[1] ?? '').split(/[/?]/)[0] || decodeURIComponent((document.querySelector('[data-shell] [data-path^="/lists/"]') as HTMLElement | null)?.dataset.path?.split('/lists/')[1] ?? ''), l = S().lists.find((x) => x.id === id) ?? S().lists.find((x) => x.rows.some((r) => seenOn(r.id))); if (!l) return '';
  const f = l.fields.find((x) => x.type === 'choice' && (x.options ?? []).some((o) => GOOD.test(o))), good = f?.options?.find((o) => GOOD.test(o)); if (!f || !good) return ''; /* two of them, and not all of it: it isn't evening yet */ if (l.rows.filter((x) => used.has(x.id)).length > 1) return ''; const r = l.rows.find((x) => seenOn(x.id) && String(x.values[f.id] ?? '') && !GOOD.test(String(x.values[f.id])) && !used.has(x.id)); if (!r) return ''; used.add(r.id); quietly(() => S().updateRow(l.id, r.id, { [f.id]: good })); void lit(r.id); return 'A line changed.';
};
/** What belongs on which page, one after the other. */
const HERE: [RegExp, Does[]][] = [[/^\/$/, [paid]], [/^\/conversations/, [writes]], [/^\/opportunities/, [moves]], [/^\/calendars/, [books]], [/^\/payments/, [paid]], [/^\/lists/, [line]]];
/** He told that he can't pick up. */ const phone = () => storiesOf(visitor.get().notes).some((s) => /^(?:missed|many)$/.test(s.id));

export const life = {
  /** Called again and again while he only looks. `quiet`: so long nobody did anything (ms). What happened, for the log; '' = nothing. */
  async tick(page: string, quiet: number, k: number): Promise<string> {
    if (busy || quiet < 7000 * k || performance.now() - last < (last ? 10_500 : 0) * k || useCall.getState().call || his.asked() || document.querySelector('[role=dialog]')) return ''; busy = true; last = performance.now(); calm();
    try { const own = HERE.find(([r]) => r.test(page))?.[1] ?? [], l = phone() ? [...own, rings] : own; for (let i = 0; i < l.length; i++) { const did = await l[(n + i) % l.length](); if (did) { n += i + 1; return did; } } return ''; } finally { busy = false; }
  },
  /** He's there again: nothing goes on by itself. */
  stops(): void { runs++; hangs(); },
  fresh(): void { life.stops(); used.clear(); n = last = 0; },
};
