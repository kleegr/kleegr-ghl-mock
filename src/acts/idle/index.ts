/** ACT 0, NOBODY THERE. Only a stand-in, so that the page runs: ACT 0 (the thread CREATIVE) puts its six scenes in its place. */
import type { Act } from '@/director/types';
export const act: Act = { id: 'idle', title: 'Nobody there', loop: true, stops: () => [
  { id: 'call', name: 'A call at night', view: 'light', light: 'phone', say: 'Somebody calls at night. It\u2019s answered.', least: 5000 },
  { id: 'inbox', name: 'WhatsApp', page: '/conversations', light: 'message', say: 'Every message in one place.', least: 5500 },
  { id: 'day', name: 'The calendar', page: '/calendars', light: 'calendar', say: 'The day fills up by itself.', least: 5500 },
  { id: 'board', name: 'The board', page: '/opportunities', say: 'You see every job, and where it stands.', least: 5500 },
  { id: 'paid', name: 'Paid', page: '/payments', light: 'coin', say: 'And you get paid.', least: 5500 },
  { id: 'come', name: 'Come here', view: 'light', say: 'Talk to me. I\u2019ll show you yours.', least: 4500 },
] };
