/** Orders for the marketplace: put something in, take it off, ask its maker. */
import { yes } from '@/assistant/rows';
import { Problem, type Command } from '@/assistant/types';
import { askMaker, itemFor, items } from './Market';

const str = (v: unknown) => String(v ?? '').trim(), SHOP = '/settings/apps';
export const market: Command[] = [
  { name: 'app.install', does: 'the app marketplace: puts in an app, a ready AI agent (receptionist, sales agent, greeter) or a template (booking page, price list), takes it off again, or asks its maker a question', needs: { which: 'its name, or what it does', 'on?': 'no to take it off', 'question?': 'for a support ticket' }, screen: SHOP,
    async run(a, c) {
      const x = itemFor(str(a.which)); if (!x) throw new Problem(`There's nothing like that in the marketplace. There's ${items().slice(0, 3).map((y) => y.name).join(', ')}, ready agents like the ${items().find((y) => y.id === 'desk')!.name}, and templates like a booking page.`); await c.go(SHOP);
      if (str(a.question)) { const t = askMaker(x.name, str(a.question)); await c.hand.click({ text: 'Support Tickets' }); return { did: `the question about ${x.name} is in, ${t.id}. In his own Kleegr our team answers it there`, point: 'apps.asked' }; }
      const at = x.at(c.store()), off = str(a.on) && !yes(a.on); if (off) { if (!at) throw new Problem(`${x.name} isn't in.`); x.off(); return { did: `${x.name} is taken off`, point: { id: x.id } }; }
      if (at) { await c.go(at); return { did: `${x.name} was in already, here it is` }; } const to = x.put(); await c.go(to); return { did: `${x.name} is in and open. ${x.more}` };
    } },
];
