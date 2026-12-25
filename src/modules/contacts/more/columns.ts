/** Which columns the list of customers shows and how it's sorted: the smart list he has open keeps it (../list), so the AI and the page mean the same. */
import { lookNow, useList } from '../list';

export { aiKey } from './key';
export const USUAL = ['phone', 'email', 'company', 'created', 'lastActivity', 'tags'];
export const columnsOf = (): string[] => lookNow().columns;
export const setColumns = (columns: string[]) => useList.getState().set({ columns });
/** Right behind the name, so that one sees it come. */
export const showColumn = (id: string) => { const l = columnsOf(); if (!l.includes(id)) setColumns([id, ...l]); };
export const hideColumn = (id: string) => setColumns(columnsOf().filter((x) => x !== id));
export type SortedBy = 'score' | 'activity' | 'created' | 'name';
/** The points and the days with the highest on top, names from A. */
export const sortBy = (by: SortedBy) => useList.getState().set({ sorts: [{ field: by === 'activity' ? 'lastActivity' : by, down: by !== 'name' }] });
