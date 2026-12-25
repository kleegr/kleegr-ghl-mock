/** What's sold in kinds, and a mailing that waits, is put away, has two versions or is tried on himself first. */
import { focus } from '@/assistant/hands/screen';
import { num } from '@/assistant/num';
import { Big, cut, str, tiny } from '@/assistant/rows';
import type { Command } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { each, names, which } from '@/assistant/which';
import { mailings } from '@/modules/marketing/those';
import { newId } from '@/store/base';
import type { Product } from '@/types';
import { thing } from '../things';
import { choose } from '../which';

const usd = (n: number) => `$${n.toLocaleString('en-US')}`, MAIL = '/marketing/email?tab=emails';
type Do = 'back' | 'away' | 'wait' | 'on';
const DO: [RegExp, Do][] = [[/back|again|out of|un/, 'back'], [/archiv|away|aside|hide/, 'away'], [/pause|hold|wait|stop|call off|cancel|don'?t/, 'wait'], [/go|send|on\b|start/, 'on']];
const ONE: Record<Do, string> = { wait: 'waits, it keeps its day', on: 'goes out on its day', away: 'is put away', back: 'is back in the list' };
const MANY: Record<Do, string> = { wait: 'wait, they keep their days', on: 'go out on their days', away: 'are put away', back: 'are back in the list' };

export const commands: Command[] = [
  { name: 'price.kinds', does: 'the kinds of one product or service, sizes or colors, each with its own price: "small 120, large 200". Puts them in, or takes them out', needs: { which: 'which product or service', kinds: 'name and price, with ; between, or none', 'add?': 'yes = beside the ones that are there' }, screen: '/payments?tab=products',
    async run(a, c) {
      const t = thing('price')!, l = choose(t, str(a.which), c).rows as unknown as Product[], none = /^(no|none|off|one|without)\b/i.test(str(a.kinds)), more = /^y/i.test(str(a.add));
      const of = (p: Product) => cut(a.kinds).map((x) => { const m = x.match(/^(.*?)[\s:]*\$?\s*(\d[\d,.]*\s*k?)\s*(?:dollars?|bucks)?$/i); return { id: newId('sz'), name: Big((m?.[1] || x).replace(/\b(is|for|costs?|at)\s*$/i, '').trim() || 'Usual'), price: m ? num(m[2]) ?? p.price : p.price }; });
      if (!none && !cut(a.kinds).length) throw new Problem('Which kinds, and what does each one cost?');
      await each(l, (p) => { const k = of(p), was = p.sizes ?? [], next = none ? undefined : more ? [...was.filter((x) => !k.some((y) => y.name.toLowerCase() === x.name.toLowerCase())), ...k] : k; c.store().updateProduct(p.id, { sizes: next, ...(next?.length ? { price: Math.min(...next.map((x) => x.price)) } : {}), updatedAt: new Date().toISOString() }); });
      await focus(c, 'product', `list:${l[0].id}`, { id: l[0].id, text: l[0].name });
      const now = c.store().products.find((p) => p.id === l[0].id)?.sizes ?? [], who = names(l.map((p) => p.name));
      return { did: none ? `${who} ${l.length === 1 ? 'has' : 'have'} one price again` : `${who}: ${names(now.map((x) => `${x.name} ${usd(x.price)}`), 6)}`, point: { id: l[0].id } };
    } },
  { name: 'mailing.hold', does: 'an email or text to many waits, goes on, is put away out of the list, or comes back: one, some or all', needs: { which: '', do: 'wait, go on, put away, or back' }, screen: MAIL,
    run(a, c) {
      const l = which(mailings(c.store()), a.which), d = DO.find(([r]) => r.test(str(a.do).toLowerCase()))?.[1]; if (!d) throw new Problem('Should it wait, go on, or be put away?');
      const fit = l.filter((x) => (d === 'wait' ? x.status === 'scheduled' : d === 'on' ? x.status === 'draft' && !!x.sendAt : d === 'away' ? !x.away : !!x.away));
      if (!fit.length) throw new Problem(d === 'wait' ? (l.every((x) => x.status === 'sent') ? 'That one is out already, it can\'t be held back.' : 'That one waits already, it has no day to go out.') : d === 'on' ? 'That one has no day yet. When should it go out?' : d === 'away' ? 'That one is put away already.' : 'That one isn\'t put away.');
      fit.forEach((x) => c.store().updateCampaign(x.id, d === 'wait' ? { status: 'draft' } : d === 'on' ? { status: 'scheduled' } : { away: d === 'away' }));
      const left = l.length - fit.length; return { did: `${names(fit.map((x) => `"${x.name}"`))} ${(fit.length === 1 ? ONE : MANY)[d]}${left ? `. ${left} stayed as they are` : ''}`, point: { id: fit[0].id } };
    } },
  { name: 'mailing.versions', does: 'two first lines for one email: half the people get the one, half the other, and the rest get the better one', needs: { which: '', second: 'the other first line, or none' }, screen: MAIL,
    async run(a, c) {
      const l = which(mailings(c.store()), a.which), x = l[0], v = str(a.second), none = /^(no|none|off|one)$/i.test(v); if (l.length > 1) throw new Problem(`Which one: ${names(l.map((y) => y.name))}?`);
      if (x.type !== 'email') throw new Problem('A text has no line on top. With an email it works.'); if (x.status === 'sent') throw new Problem('That one is out already. A copy of it can go out in two versions.', { name: 'mailing.copy', args: { which: x.name } });
      c.store().updateCampaign(x.id, { content: { ...x.content, other: none ? undefined : v } }); await focus(c, 'campaign', x.id, { text: x.name });
      return { did: none ? `"${x.name}" has one first line again` : `"${x.name}" goes out two ways: "${tiny(x.content.subject ?? x.name, 50)}" and "${tiny(v, 50)}". The one more people open goes to the rest`, point: { id: x.id } };
    } },
  { name: 'mailing.try', does: 'sends an email or text to himself first, to see how it looks', needs: { which: '', 'to?': 'whose email, his own if he said nothing' }, screen: MAIL,
    async run(a, c) {
      const x = which(mailings(c.store()), a.which)[0], s = c.store(), to = str(a.to) || (x.type === 'email' ? s.account.email : s.account.phone); s.setPref(`tried.${x.id}`, `${to}, ${new Date().toISOString()}`); await focus(c, 'campaign', x.id, { text: x.name });
      return { did: `"${x.name}" went to ${to} to look at. Nobody else got it`, point: { id: x.id } };
    } },
];
