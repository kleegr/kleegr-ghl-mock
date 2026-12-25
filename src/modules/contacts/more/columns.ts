/** Which columns the list of customers shows, in which order: kept, so the AI and the page mean the same. */
import type { ID } from '@/types';
import { useStore, type StoreState } from '@/store/useStore';

export const USUAL = ['phone', 'email', 'company', 'created', 'lastActivity', 'tags'];
export const COLS = 'contacts.columns', SORTING = 'contacts.sort';
export const columnsOf = (s: Pick<StoreState, 'prefs'>): string[] => { const v = s.prefs.find((p) => p.id === COLS)?.value; return typeof v === 'string' ? v.split(',').filter(Boolean) : USUAL; };
export const setColumns = (l: string[]) => useStore.getState().setPref(COLS, l.join(','));
/** Right behind the name, so that one sees it come. */
export const showColumn = (id: string) => { const l = columnsOf(useStore.getState()); if (!l.includes(id)) setColumns([id, ...l]); };
export const hideColumn = (id: string) => setColumns(columnsOf(useStore.getState()).filter((x) => x !== id));
/** What an AI column is called among the others. */
export const aiKey = (id: ID) => `ai:${id}`;
