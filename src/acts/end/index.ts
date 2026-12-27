/** ACT 5, THE END. Words: TALK. Nothing is booked for real here, and no message goes out to anybody: that's Chaim's yes, later. */
import type { Act } from '@/director/types';
export const act: Act = { id: 'end', title: 'The end', stops: () => [{ id: 'yours', name: 'Yours', view: 'light', say: 'That\u2019s yours. Want one of our people to call you?', least: 3000 }] };
