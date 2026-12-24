/** Design 5: one day in his business, hour by hour. Every hour is really carried out in the store at that hour of the demo's own clock; what stands beside it is read back out of the store. */
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import { spoken } from '@/store/base';
import { people } from '@/people/think';
import { callIn, useCall } from '@/people/call';
import { useLive, writes } from '@/people/live';
import { follow, moveStep, site, stepDone, whoHasToKnow, wouldMove } from '@/modules/special/acts';

const S = () => useStore.getState();
const who = (first: string) => S().contacts.find((c) => c.firstName === first);
const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const talkOf = (id?: string) => S().conversations.find((c) => c.contactId === id && !c.group)?.id ?? '';

/** What one hour leaves behind: the words beside it, the page it's on, and the thing to look at there. */
export interface Left { says: string; page: string; focus?: ['row' | 'conversation' | 'invoice' | 'opportunity', string]; mark?: string }
export interface Hour { h: number; m: number; what: string; run: () => Promise<Left> | Left }

const signs = (): Left => {
  const c = who('Burich'), p = S().papers.find((x) => x.contactId === c?.id && x.status === 'waiting');
  if (p && c) S().signPaper(p.id, { name: `${c.firstName} ${c.lastName}` });
  return { says: 'Frank, the plumber, knows. It is on the last bill.', page: '/special', focus: ['row', site('Union')?.id ?? ''], mark: site('Union')?.id };
};
const changes = async (): Promise<Left> => {
  const c = who('Shmuel');
  if (c) await writes(c.id, 'We thought about it again. Can the sink go into the island, in the middle?', { channel: 'whatsapp', at_once: true });
  return { says: 'He has an answer already.', page: '/conversations', focus: ['conversation', talkOf(c?.id)] };
};
const cabinets = (): Left => {
  const r = stepDone('Weiss, kitchen', 'Cabinets'), v = S().invoices[0], next = r.next?.split(' ')[0];
  return { says: `The bill went out, ${usd(v.total)}.${next ? ` ${next} can come for the tile.` : ''}`, page: '/payments', focus: ['invoice', v.id] };
};
const calls = async (): Promise<Left> => {
  const c = S().addContact({ firstName: 'Yoel', lastName: 'Kahan', email: '', phone: '(845) 555-0173', source: 'Phone', tags: [] }), was = people.pace;
  S().setPhoneRules?.({ menu: [] });
  people.pace = 0;
  void callIn(c.id, { answered: 'ai', why: 'Hi, we want to finish our basement. When can somebody come look?' });
  for (let i = 0; i < 40 && (useCall.getState().call?.state ?? 'over') !== 'over'; i++) await sleep(50);
  people.pace = was;
  await sleep(60);
  const a = S().appointments.find((x) => x.contactId === c.id);
  return { says: a ? `The AI picked up. He is in for ${spoken(a.startTime)}.` : 'The AI picked up and wrote it all down.', page: '/calendars', mark: a?.id };
};
const pays = (): Left => {
  const c = who('Avrumy'), v = S().invoices.find((x) => x.contactId === c?.id && x.status !== 'paid');
  if (v) S().payInvoice(v.id, 'card');
  return { says: `${usd(v?.total ?? 0)} is in. The receipt is out.`, page: '/payments', focus: ['invoice', v?.id ?? ''] };
};
const moves = (): Left => {
  const l = wouldMove('Moskowitz, basement', 'Close the walls', 2), n = whoHasToKnow(l).length;
  moveStep('Moskowitz, basement', 'Close the walls', 2);
  return { says: `${l.length} steps moved along, and ${n === 2 ? 'both' : `all ${n}`} people on them know.`, page: '/special', focus: ['row', site('Moskowitz')?.id ?? ''], mark: site('Moskowitz')?.id };
};
const saysYes = (): Left => {
  const c = who('Rachel'), e = S().estimates.find((x) => x.contactId === c?.id && x.status === 'sent'), had = S().invoices.length;
  if (e) S().answerEstimate(e.id, true);
  const v = S().invoices.length > had ? S().invoices[0] : undefined, d = S().opportunities.find((o) => o.contactId === c?.id);
  return { says: v ? `The first bill is out, ${usd(v.total)}.` : 'The job moved to Signed.', page: '/opportunities', mark: d?.id };
};
const finds = (): Left => {
  const f = S().forms.find((x) => /build/i.test(x.name)) ?? S().forms[0], v: Record<string, string> = {};
  for (const q of f.fields) v[q.id] = /name/i.test(q.name) ? 'Malka Berger' : /phone/i.test(q.name) ? '(845) 555-0188' : q.type === 'choice' ? q.options?.[1] ?? '' : q.type === 'yesno' ? 'Yes' : '';
  const id = S().submitForm(f.id, v), a = S().appointments.find((x) => x.contactId === id);
  return { says: a ? `Answered and booked: ${spoken(a.startTime).replace(/^./, (x) => x.toUpperCase())}.` : 'Answered right away.', page: '/calendars', mark: a?.id };
};

/** Written per trade, like the scenes. So far: the contractor. */
const HOURS: Record<string, Hour[]> = {
  construction: [
    { h: 7, m: 5, what: 'Burich signs for a second sink', run: signs },
    { h: 8, m: 20, what: 'Shmuel changes his mind', run: changes },
    { h: 10, m: 10, what: 'The cabinets are in at Weiss', run: cabinets },
    { h: 11, m: 30, what: 'Yoel calls, everybody is on a job', run: calls },
    { h: 13, m: 15, what: 'Avrumy pays on his phone', run: pays },
    { h: 15, m: 0, what: 'The town\'s inspection is late', run: moves },
    { h: 17, m: 40, what: 'Rachel says yes to her kitchen', run: saysYes },
    { h: 21, m: 0, what: 'Somebody finds you on the website', run: finds },
  ],
};
export const hoursOf = (kit?: string): Hour[] => HOURS[kit ?? ''] ?? [];
export const clockOf = (x: Hour) => `${x.h % 12 || 12}:${String(x.m).padStart(2, '0')}`;

interface DayState { /** the hour that's open */ at: number; left: Left[]; /** things done by themselves so far */ n: number; busy: boolean }
export const useDay = create<DayState>(() => ({ at: -1, left: [], n: 0, busy: false }));
useStore.subscribe((s, was) => { if (s.visitor !== was.visitor) useDay.setState({ at: -1, left: [], n: 0, busy: false }); });

/** Everything that exists because Kleegr did it: texts that went out, bills, papers, tasks, hours in the calendar. */
const made = () => { const s = S(); return s.messages.filter((m) => m.direction === 'outbound' && !m.draft).length + s.invoices.length + s.appointments.length + s.tasks.length + s.papers.length; };
let midnight = 0;
/** Opens an hour. The ones before it happen on the way, in their order. */
export async function openHour(i: number) {
  const l = hoursOf(S().plan.kit), mine = S().visitor, go = (window as unknown as { kleegrGo: (p: string) => void }).kleegrGo, D = useDay.getState;
  if (D().busy || !l[i]) return;
  follow();
  useDay.setState({ busy: true });
  if (!D().left.length) { const d = new Date(); d.setHours(0, 0, 0, 0); midnight = +d; }
  try {
    for (let k = D().left.length; k <= i; k++) {
      useLive.setState({ stage: true });
      S().moveClock(midnight + (l[k].h * 60 + l[k].m) * 60_000);
      const had = made(), x = await l[k].run();
      await sleep(30);
      if (S().visitor !== mine) return;
      useDay.setState((d) => ({ left: [...d.left, x], n: d.n + Math.max(0, made() - had) }));
    }
    const x = D().left[i];
    useDay.setState({ at: i });
    go(x.page);
    await sleep(300);
    if (S().visitor !== mine) return;
    if (x.focus?.[1]) S().setFocus(x.focus[0], x.focus[1]);
  } finally { useDay.setState({ busy: false }); }
}
