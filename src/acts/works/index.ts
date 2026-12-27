/** ACT 4, NOW WATCH IT WORK. Only a stand-in, so that the page runs: BUILDER (the thread REAL) puts the run through what was built in its place. */
import type { Act } from '@/director/types';
export const act: Act = { id: 'works', title: 'Now watch it work', stops: () => [{ id: 'comes', name: 'A customer writes', page: '/conversations', light: 'phone', say: 'Now one of your customers writes. Watch.', do: async (c) => { await c.run('message.comes-in', {}); } }] };
