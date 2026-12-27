/** The thinking part looks something up: when no card that came along fits, or he wants the real steps. */
import { Problem, type Command } from '@/assistant/types';
import { card, cards, count } from './index';

export const commands: Command[] = [
  { name: 'know.card', does: 'reads everything about a feature of Kleegr: what it is, its limits, the steps with the real buttons, and an order that shows it. For a "how do I" nothing ready fits, or when he wants to know it exactly. Then LOOK', needs: { what: 'area.name out of the list of features (money.parts), several with ; between, or his question' },
    run: async (a) => {
      const w = typeof a.what === 'string' ? a.what.trim() : '', l = w.split(/\s*;\s*/).filter((x) => card(x)), t = l.length ? l.slice(0, 4).map((x) => cards(x)).join('\n') : cards(w, 3);
      if (!count()) throw new Problem('It isn\'t here yet. The team at the booth knows it.'); if (!t) throw new Problem('There\'s nothing about that. The team at the booth knows it.'); return { did: t }; } },
];
