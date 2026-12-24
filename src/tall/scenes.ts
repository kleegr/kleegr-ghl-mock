import type { Scene } from '@/show/scenes';
import { useStore } from '@/store/useStore';
import { useWatch, watch } from '@/modules/watch';
import type { Design } from './state';

/** The trade's own automation, started while the page that's open stays open. */
const its = async () => { const w = useStore.getState().workflows.find((x) => x.show); if (w) await watch.start({ workflowId: w.id }); };
const price = () => { const w = useWatch.getState(), p = useStore.getState().workflows.find((x) => x.id === w.workflowId)?.show?.price; if (p) watch.price(p[1]); };
/** What plays while nobody's there. Same stories in all three, each on the pages that design shows. */
export const scenesFor = (d: Design): Scene[] => [
  { name: 'the change', trade: 'construction', title: 'Contractors', under: 'Sunday, 9:20 PM', at: d === 4 ? '/watch' : '/special', beats: d === 4 ? [{ hold: 2 }, { call: its }, { hold: 7 }, { press: '$1,900', hold: 9 }] : [{ hold: 2 }, { call: its }, { hold: 9 }, { call: price }, { hold: 12 }] },
  { name: 'staffing', trade: 'staffing', title: 'Staffing', under: 'Monday, 6:10 AM', at: d === 4 ? '/watch' : '/special', beats: [{ hold: 2 }, { call: its }, { hold: 14 }] },
  { name: 'heat', trade: 'home-services', title: 'Home services', under: '', at: d === 4 ? '/watch' : '/special', beats: [{ hold: 2 }, { call: its }, { hold: 14 }] },
];
