import type { Scene } from '@/show/scenes';
import { useStore } from '@/store/useStore';
import { useWatch, watch } from '@/modules/watch';
import { callIn } from '@/people/call';
import { guest, useLive } from '@/people/live';
import { nowIndustry } from '@/store/industry';
import { hoursOf, openHour } from './day';
import type { Design } from './state';

/** The trade's own automation, started while the page that's open stays open. */
/** The house, the order of the one who writes: open on the page, so one sees where it lands. */
export const atHis = () => { const s = useStore.getState(), who = useWatch.getState().contactId, many = nowIndustry()?.special.uses.sites, row = many && who ? s.lists.find((l) => l.many === many)?.rows.find((r) => Object.values(r.values).includes(who)) : undefined; if (row) s.setFocus('row', row.id); };
export const its = async () => {
  const s = useStore.getState(), w = s.workflows.find((x) => x.show); if (!w) return;
  watch.pick(w.id); atHis();
  await watch.start({ workflowId: w.id });
};
export const price = () => { const w = useWatch.getState(), p = useStore.getState().workflows.find((x) => x.id === w.workflowId)?.show?.price; if (p) watch.price(p[1]); };
const ASKS: Record<string, string> = { construction: 'Hi, we want to finish our basement. When can somebody come look?', 'home-services': 'Hi, the heat is off since this morning. When can somebody come?', electricians: 'Hi, half of our kitchen has no power. When can somebody come?' };
/** A new customer calls, Kleegr picks up, and the hour lands in the calendar. */
const oneCalls = () => { const s = useStore.getState(); s.setPhoneRules?.({ menu: [] }); const c = s.addContact({ firstName: 'Yoel', lastName: 'Kahan', email: '', phone: '(845) 555-0173', source: 'Phone', tags: [] }); void callIn(c.id, { answered: 'ai', why: ASKS[nowIndustry()?.key ?? ''] }); };
/** The visitor presses the green button: he's the customer. */
export const callHim = () => { useStore.getState().setPhoneRules?.({ menu: [] }); const id = useLive.getState().mine ?? guest('New caller').id; return callIn(id, { guest: true, answered: 'ai' }); };
/** What plays while nobody's there. Same stories in all three, each on the pages that design shows. */
/** Version B has no phone: what the customer writes and gets is seen in Kleegr itself. */
const B: Scene[] = [
  { name: 'the change', trade: 'construction', title: 'Contractors', under: '', at: '/conversations', beats: [{ line: 'A customer writes on WhatsApp' }, { hold: 1 }, { do: 'message.comes-in', with: { who: 'Shmuel Weiss', words: 'We thought about it again. Can the sink go into the island, in the middle?', channel: 'whatsapp' } }, { line: 'He has an answer already' }, { hold: 5 }, { line: 'The change gets its own paper, with the price' }, { do: 'house.change', with: { job: 'Weiss', what: 'Sink into the island, in the middle', price: 1900 } }, { hold: 4 }, { line: 'The cabinets are in, so the bill goes out' }, { do: 'house.done', with: { job: 'Weiss', step: 'cabinets' } }, { hold: 6 }] },
  { name: 'staffing', trade: 'staffing', title: 'Staffing', under: '', at: '/special', beats: [{ line: 'A worker can\'t come tomorrow' }, { hold: 2 }, { call: its }, { hold: 14 }] },
  { name: 'heat', trade: 'home-services', title: 'Home services', under: '', at: '/special', beats: [{ line: 'Somebody needs help today' }, { hold: 2 }, { call: its }, { hold: 14 }] },
];
export const scenesFor = (d: Design): Scene[] => d === 8 ? B : d === 5 ? [{ name: 'a whole day', trade: 'construction', title: 'Contractors', under: 'One day, 7 AM to 9 PM', at: '/special', beats: [{ hold: 1.5 }, ...hoursOf('construction').map((_, i) => ({ call: () => openHour(i), hold: 6.5 })), { hold: 10 }] }] : d === 7 ? (['construction', 'home-services', 'electricians'] as const).map((trade) => ({ name: `a call, ${trade}`, trade, title: { construction: 'Contractors', 'home-services': 'Home services', electricians: 'Electricians' }[trade], under: 'A customer calls', at: '/calendars', beats: [{ hold: 1.5 }, { call: oneCalls }, { hold: 40 }, { hold: 20 }] })) : [
  { name: 'the change', trade: 'construction', title: 'Contractors', under: '', at: d === 4 ? '/watch' : '/special', beats: d === 4 ? [{ hold: 2 }, { call: its }, { until: 'What does it cost?', most: 16, hold: 2.5 }, { press: '$1,900', hold: 12 }] : [{ hold: 2 }, { call: its }, { hold: 10 }, { call: price }, { hold: 14 }] },
  { name: 'staffing', trade: 'staffing', title: 'Staffing', under: 'Monday, 6:10 AM', at: d === 4 ? '/watch' : '/special', beats: [{ hold: 2 }, { call: its }, { hold: 14 }] },
  { name: 'heat', trade: 'home-services', title: 'Home services', under: '', at: d === 4 ? '/watch' : '/special', beats: [{ hold: 2 }, { call: its }, { hold: 14 }] },
];
