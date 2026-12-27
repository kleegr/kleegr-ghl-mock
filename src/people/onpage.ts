/** Lane 7. Whose talk stands on the page itself right now (a trade's own page shows it in the card that was pressed): then no list and no small message comes up for them. */
import { create } from 'zustand';
import type { ID } from '@/types';

export const useOnPage = create<{ ids: ID[] }>(() => ({ ids: [] }));
export const onPage = (id: ID) => useOnPage.getState().ids.includes(id);
