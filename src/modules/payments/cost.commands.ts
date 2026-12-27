/** What a thing costs him, beside its price, and what stays with him on each one. Customers never see it. */
import { Problem, type Command } from '@/assistant/types';
import { focus } from '@/assistant/hands/screen';
import { num } from '@/assistant/num';
import { str } from '@/assistant/rows';
import { thingOf } from '@/data/thing';
import { usd } from '@/store/base';

export const cost: Command[] = [
  { name: 'price.cost', does: 'what one of his things or services costs him himself, beside its price, and what stays with him on each one. "I pay 40 for it". The customer never sees it', needs: { 'what?': 'which one, a good one of his own when he says nothing', 'cost?': 'what he pays for it, also "60%" of the price' }, screen: '/payments',
    async run(a, c) {
      const s = c.store(), p = thingOf(s, str(a.what)); if (!p) throw new Problem(str(a.what) ? `${str(a.what)} isn't on your price list. You have ${s.products.slice(0, 3).map((x) => x.name).join(', ')}.` : 'There\'s nothing on your price list yet.');
      const said = str(a.cost), n = num(said), own = said ? (n === undefined ? undefined : /%|percent/i.test(said) ? Math.round(p.price * n) / 100 : n) : p.cost ?? Math.round(p.price * 0.55); if (own === undefined || own < 0) throw new Problem(`What do you pay for ${p.name}?`);
      s.updateProduct(p.id, { cost: own }); await focus(c, 'product', p.id, 'payments.productCost'); const left = p.price - own, pct = p.price ? Math.round((left / p.price) * 100) : 0;
      return { did: left > 0 ? `${p.name} sells for ${usd(p.price)}. ${said || p.cost !== undefined ? 'It costs you' : 'Say it costs you'} ${usd(own)}, so ${usd(left)} stays with you on each one, ${pct}%. With ten percent off it's ${usd(left - p.price / 10)}. The customer never sees that` : `${p.name} sells for ${usd(p.price)} and costs you ${usd(own)}. You lose ${usd(-left)} on each one`, point: 'payments.productCost' };
    } },
];
