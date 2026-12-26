import type { Account, Product } from '@/types';
import { usd } from '@/store/base';

/** Ways to start a paper. The words are made out of his own business, services and prices. */
export interface Start { id: string; label: string; title: (p?: Product) => string; body: (a: Account, p?: Product, amount?: number) => string; /** stands on a service */ service?: boolean }
const low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

export const STARTS: Start[] = [
  { id: 'agreement', label: 'Agreement', service: true, title: (p) => `Agreement${p ? `, ${low(p.name)}` : ''}`, body: (a, p, n = p?.price) => `${a.name} does the following for you: ${p ? low(p.name) : 'what we agreed on'}.${p?.about ? ` ${p.about}` : ''}\n\n${n ? `The price is ${usd(n)}. Half is due when you sign, the rest when it's done.` : p && !n ? 'There\'s no charge for this.' : 'The price is the one we agreed on.'}\n\nIf something comes up that wasn't agreed on, we ask you first.` },
  { id: 'extra', label: 'Something extra', service: true, title: (p) => `Extra${p ? `, ${low(p.name)}` : ''}`, body: (_a, p, n = p?.price) => `This comes on top of what we agreed on: ${p ? low(p.name) : 'the extra you asked for'}.\n\n${n ? `It's ${usd(n)} more. ` : ''}We start on it once you sign here.` },
  { id: 'approval', label: 'Approval before it\'s made', title: () => 'Please look it over', body: () => 'I looked everything over: the names, the spelling, the dates and the sizes. It\'s right the way it is.\n\nAfter I sign, it gets made exactly like this.' },
  { id: 'blank', label: 'Empty page', title: () => '', body: () => '' },
];
