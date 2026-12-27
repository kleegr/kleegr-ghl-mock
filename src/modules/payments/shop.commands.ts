/** The card reader, what comes in from Stripe, printed things, and the products on Google. */
import { focus } from '@/assistant/hands/screen';
import { num } from '@/assistant/num';
import { fullName } from '@/assistant/people';
import { Problem, type Command } from '@/assistant/types';
import { dueOf } from '@/store/money';
import { colorOf } from '@/modules/sites/builder';
import { bringStripe, stripeList } from './lib/bring';
import { connectedOf } from './lib/billing';
import { BLANKS, makePrinted, PRINTERS, printerOf } from './lib/printed';
import { openReader, READERS, readerOf, setReader, takeIt, useReader } from './lib/reader';
import { isLate } from './lib/words';

const str = (v: unknown) => String(v ?? '').trim(), usd = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`, rest = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const shop: Command[] = [
  { name: 'card.reader', does: 'takes a card on an open bill with the card reader: the customer taps, it\'s paid. Also pairs a reader or takes it off', needs: { 'who?': 'whose bill, or its number', 'amount?': 'only when it isn\'t all', 'do?': 'pair, off, or try = on any open bill' }, screen: '/payments',
    async run(a, c) {
      const s = c.store(), d = str(a.do).toLowerCase(), was = readerOf(s), any = !str(a.who) && /try|show/.test(d); if (/off|remove|unpair|disconnect/.test(d)) { if (!was) throw new Problem('No card reader is paired.'); setReader(''); await c.go('/payments?tab=integrations'); return { did: `the ${was} is off`, point: 'payments.reader' }; }
      if (!was) { setReader(READERS[0].id); if (!connectedOf(s.account).length) s.setAccount({ billing: { ...s.account.billing, connected: ['Stripe'], processor: 'Stripe' } }); } const name = readerOf(c.store());
      if (/pair|connect|add|set ?up/.test(d) || (!any && !str(a.who) && !s.invoices.some((v) => v.id === s.focus?.id && v.status !== 'paid'))) { await c.go('/payments?tab=integrations'); return { did: `the card reader ${name} is paired, on an open bill one presses "Take a card with the reader"`, point: 'payments.reader' }; }
      const  n = str(a.who).match(/\d{3,6}/)?.[0], p = str(a.who) && !n && !any ? c.find(str(a.who)) : undefined, open = s.invoices.filter((v) => v.status !== 'paid' && !v.voidAt && dueOf(v) > 0 && !(v.status === 'draft' && v.repeat?.from)), l = n ? open.filter((v) => v.number.endsWith(n)) : p ? open.filter((v) => v.contactId === p.id) : any ? open.filter((v) => v.status !== 'draft') : open.filter((v) => v.id === s.focus?.id), v = l.find(isLate) ?? l[0]; if (!v) throw new Problem(p ? `${fullName(p)} has nothing open. Should I make a bill?` : 'Which bill should the card go on?');
      const part = num(a.amount); if (part && part > dueOf(v) + 0.001) throw new Problem(`Only ${usd(dueOf(v))} is open on that one.`); await focus(c, 'invoice', v.id, { id: v.id }); openReader(v, part); await rest(900); if (c.signal.aborted) throw new Problem('Stopped, nothing was charged.'); useReader.setState({ at: 'busy' }); await rest(500); takeIt(); const now = c.store().invoices.find((x) => x.id === v.id)!, r = (now.payments ?? [])[(now.payments ?? []).length - 1]?.receipt, who = c.store().contacts.find((x) => x.id === v.contactId)!;
      return { did: `approved on the ${name}: ${fullName(who)}, ${v.number}, ${usd(useReader.getState().came ?? 0)}${now.status === 'paid' ? ', paid' : `, ${usd(dueOf(now))} still open`}${r && who.email && !who.dnd ? `. The receipt ${r} went out` : ''}`, point: 'payments.readerWindow' };
    } },
  { name: 'price.bring', does: 'brings in what stands on the product list in his Stripe, with price and picture', needs: { 'which?': 'words out of some of the names; none = all' }, screen: '/payments?tab=products',
    async run(a, c) { const s = c.store(), w = str(a.which).toLowerCase(), all = stripeList(s.products), l = !w || /^(all|every)/.test(w) ? all : all.filter((x) => w.split(/\s*[;,]\s*/).some((y) => x.name.toLowerCase().includes(y))); if (!all.length) throw new Problem('Everything from Stripe is here already.'); if (!l.length) throw new Problem(`That isn't in Stripe. There is: ${all.map((x) => x.name).join('; ')}.`); if (!connectedOf(s.account).includes('Stripe')) s.setAccount({ billing: { ...s.account.billing, connected: [...connectedOf(s.account), 'Stripe'] } }); const made = bringStripe(c.store, l); c.store().setFocus('product', `list:${made[0].id}`); return { did: `${made.length} came in from Stripe: ${made.map((p) => `${p.name} ${usd(p.price)}`).join('; ')}`, point: { id: made[0].id } }; } },
  { name: 'print.make', does: 'puts something with his print into the store that Printful or Printify makes and sends: a shirt, sweatshirt, mug, cap or bag', needs: { 'what?': 'shirt, sweatshirt, mug, cap or bag', 'words?': 'what\'s printed on it; none = his name', 'price?': '', 'color?': 'of the thing', 'by?': 'Printful or Printify' }, screen: '/sites?tab=stores&part=shop&in=print',
    async run(a, c) {
      const s = c.store(), w = str(a.what).toLowerCase(), b = BLANKS.find((x) => new RegExp(x.id === 'sweat' ? 'sweat|hood' : x.id === 'tote' ? 'tote|\\bbag' : x.id === 'cap' ? '\\bcaps?\\b|\\bhat' : x.id === 'shirt' ? '(?<!sweat)shirt' : x.id).test(w)) ?? (w ? undefined : BLANKS[0]); if (!b) throw new Problem(`They print on ${BLANKS.map((x) => x.name.toLowerCase()).join(', ')}. Which one?`);
      if (str(a.by) || !printerOf(s)) s.setPref('print.by', PRINTERS.find((x) => new RegExp(x.id, 'i').test(str(a.by)))?.id ?? PRINTERS[0].id); const price = num(a.price) ?? b.usual, p = makePrinted(c.store, { blank: b.id, words: str(a.words) || s.account.name, color: (str(a.color) && colorOf(str(a.color))) || '#ffffff', price }); await c.go('/sites?tab=stores&part=shop&in=print');
      return { did: `in the store: ${b.name} with "${p.words}", ${usd(price)}. ${printerOf(c.store())} makes it for ${usd(b.cost)}, he keeps ${usd(Math.round((price - b.cost) * 100) / 100)}. An order goes there by itself`, point: 'shop.print' };
    } },
];
