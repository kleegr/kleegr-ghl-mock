/** ACT 2, THE TOUR. Only a stand-in, so that the page runs: TOUR (the thread TOOLS) puts the way of one customer in its place. */
import type { Act } from '@/director/types';
export const act: Act = { id: 'tour', title: 'The way of one customer', stops: () => [
  { id: 'inbox', name: 'The first message', page: '/conversations', light: 'message', say: 'Somebody writes to you, and he has his answer right away.' },
  { id: 'team', name: 'Your team', say: '', ask: { key: 'team', q: 'Do you have a team?', answers: ['Just me', 'A few people', 'More than ten'] }, least: 0 },
  { id: 'person', name: 'The customer', page: '/contacts', light: 'person', say: 'Now he stands here, with everything he ever said.' },
  { id: 'day', name: 'The calendar', page: '/calendars', light: 'calendar', say: 'He picked a time by himself, and nobody forgets it.' },
  { id: 'board', name: 'The board', page: '/opportunities', say: 'Every job is a card. You see where it stands.' },
  { id: 'runs', name: 'By itself', page: '/automations', light: 'gear', say: 'The reminders go out by themselves.' },
  { id: 'paid', name: 'Paid', page: '/payments', light: 'coin', say: 'And he pays from his phone.' },
] };
