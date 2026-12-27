/** The one customer the show follows while nobody is there (index.ts), and how his Kleegr gets back to what it was before the next round. Nobody real; the business is the demo's own. */
import type { Ctx } from '@/director/types';
import { useStore, type StoreState } from '@/store/useStore';
import { her, letGo, type Kept } from '../tour/her';
import type { Way } from '../tour/ways';

export const BRIAN: Way = {
  first: 'Brian', last: 'Foster', she: false, trouble: '', says: 'Hi, I manage a building with twelve apartments. The heating has to be replaced.', call: 'New heating for twelve apartments', text: 'The building is on Ridge Road', whatsapp: 'How fast can you do it? It gets cold at night.',
  mail: ['Twelve apartments', 'Can you give us one price for the whole building?'], smart: 'Hi Brian! One week for the whole building. Can we come and look {when}?', yes: 'That works. The super will let you in', day: [2, 'Look at the building', 60], about: { Building: 'Twelve apartments' }, thing: 'his building', note: 'Twelve apartments on Ridge Road, new heating. The super lets us in.',
  card: 'Ridge Road, new heating', worth: 38400, steps: [0, 1, 2, 3], sum: [['New heating, twelve apartments', 38400]], stars: 'Twelve apartments, one week, and nobody was cold. I always knew what comes next.',
};
/** One round's customer. He comes in when the first page stands there. */
export const guest = (c: Ctx): Kept => her(c, BRIAN);

let was: { visitor: number; data: Partial<StoreState> } | null = null;
/** Everything in Kleegr as it stands now, without what it can do. */
const data = (): Partial<StoreState> => Object.fromEntries(Object.entries(useStore.getState()).filter(([, v]) => typeof v !== 'function')) as Partial<StoreState>;
export const keeps = (): void => { const { visitor } = useStore.getState(); if (was?.visitor !== visitor) was = { visitor, data: data() }; };
/** The next round begins with the same Kleegr as this one. Only while nobody is there: whoever touches it keeps what he sees. */
export function anew(c: Ctx): void { delete c.keep.her; letGo(); if (was && was.visitor === useStore.getState().visitor) useStore.setState(was.data); }
