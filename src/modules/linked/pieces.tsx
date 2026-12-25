/** What's outside and belongs to him all the same, as pieces (BUILD-SYSTEM.md, "Blank start and pieces"). */
import type { Piece } from '@/canvas/types';
import { AskedCard, BooksCard, MailCard } from './cards';

export const pieces: Piece[] = [
  { name: 'own.mail', shows: 'his own Gmail or Outlook, connected, and who in the office may see it', needs: { 'which?': 'gmail or outlook' }, at: '/mail', wide: 360, high: 372,
    draw: (a) => <MailCard which={a.which ?? a.kind} />, try: 'press a name, and that one doesn\'t see his mail any more', for: ['mail.*'], next: ['talk', 'own.who', 'own.menu'] },
  { name: 'own.books', shows: 'his bills on their way into his accountant\'s program', needs: { 'to?': 'QuickBooks, Xero or Wave' }, at: '/payments?tab=books', wide: 360, high: 386,
    draw: (a) => <BooksCard to={a.to} />, try: 'press the switch, and every bill gets its check mark over there', for: ['books.*'], next: ['invoice.owing', 'own.menu'] },
  { name: 'own.claude', shows: 'the AI app he already has, with a question about his customers and the answer', needs: { 'app?': 'Claude or ChatGPT', 'ask?': 'his question' }, at: '/settings/integrations', wide: 360, high: 404,
    draw: (a) => <AskedCard key={`${String(a.app ?? '')} ${String(a.ask ?? '')}`} app={/gpt|open ?ai/i.test(String(a.app ?? '')) ? 'ChatGPT' : 'Claude'} words={String(a.ask ?? '')} />, try: 'press the next question, the answer comes', for: ['app.ask'], next: ['calendar.day', 'talk'] },
];
