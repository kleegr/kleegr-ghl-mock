/** Which calls he only tried out: they stand beside the live ones, not among them. */
import { useStore, type StoreState } from '@/store/useStore';
import type { ID } from '@/types';

const read = (s: Pick<StoreState, 'prefs'>) => String(s.prefs.find((p) => p.id === 'ai.tests')?.value ?? '');
export const isTest = (s: Pick<StoreState, 'prefs'>, id?: ID) => !!id && read(s).split(' ').includes(id);
export const noteTest = (id: ID) => { const s = useStore.getState(); s.setPref('ai.tests', `${id} ${read(s)}`.trim().split(' ').slice(0, 80).join(' ')); };
