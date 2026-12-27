/** What's outside Kleegr and hangs on it: his own mail, the accountant's program, the AI app he already has. */
import { Problem, type Command } from '@/assistant/types';
import { programOf } from '@/data/industries/programs';
import { BOOKS, GOES } from '@/modules/payments/lib/billing';
import { person } from '@/modules/settings/commands';
import { and } from '@/store/calendars';
import type { Mailbox } from '@/store/settings';
import { dueOf } from '@/store/money';
import { askedFor, questions } from './asked';
import { KIND, addressOf, boxFor } from './cards';
import { APPS } from '@/modules/settings/Apps';
import { play, useBoth } from '@/modules/settings/Both';
import { books_on, SCENES } from '@/modules/settings/bothSides';

const str = (v: unknown) => String(v ?? '').trim();
const ALL = /every ?(body|one)|\ball\b|whole|the (team|office)/i, ONLY = /only me|just me|nobody|no ?one|myself|\bprivate\b/i;
const seen = (m: Mailbox, names: string[]) => (m.who === 'all' ? 'the whole office sees it' : names.length ? `only he and ${and(names)} see it` : 'only he sees it');

export const commands: Command[] = [
  { name: 'mail.connect', does: 'his own Gmail or Outlook inside Kleegr ("does it work with my Gmail?"): what customers write there stands on that customer here too, and he answers from here with his own address', needs: { 'kind?': 'gmail or outlook', 'address?': 'only when he says his address' }, screen: '/mail',
    run(a, c) {
      const s = c.store(), kind: Mailbox['kind'] = /outlook|office|microsoft|hotmail|365/i.test(`${str(a.kind)} ${str(a.address)}`) ? 'outlook' : 'gmail', address = str(a.address).toLowerCase(), there = s.mailboxes.find((m) => (address ? addressOf(m, s).toLowerCase() === address : m.kind === kind)), plain = !address && s.mailboxes.find((m) => !m.address);
      const m = there ?? (plain ? (s.updateMailbox(plain.id, { kind }), { ...plain, kind }) : s.addMailbox({ kind, address: address || s.account.email }));
      return { did: `${KIND[m.kind].name} is connected, ${addressOf(m, s)}: every mail stands on its customer. Who in the office may see it is his to say, everybody or only some`, point: { id: m.id } };
    } },
  { name: 'mail.who', does: 'who in the office may see the mails of his own address: everybody, or only the ones he picks. Nobody else finds them, not in the search either', needs: { who: '"everybody", "only me", or names with ; between', 'which?': 'gmail or outlook, when there are two' }, screen: '/mail',
    run(a, c) {
      const s = c.store(), m = boxFor(s, a.which); if (!m) throw new Problem('No mail is connected yet. Gmail or Outlook?'); const w = str(a.who); if (!w) throw new Problem('Who may see it, everybody or only some?');
      const l = ALL.test(w) && !/only|not|except|but/i.test(w) ? undefined : ONLY.test(w) ? [] : w.replace(/^only\s+/i, '').split(/\s*(?:;|,|&|\band\b)\s*/i).filter((x) => x && !/^(me|i|myself)$/i.test(x)).map((x) => person(c, x)), who: Mailbox['who'] = l ? l.map((u) => u.id) : 'all'; s.updateMailbox(m.id, { who });
      return { did: `${KIND[m.kind].name}: ${seen({ ...m, who }, (l ?? []).map((u) => u.name))}`, point: { id: m.id } };
    } },
  { name: 'books.on', does: 'his accountant\'s program ("does it go to my accountant?", "I have QuickBooks"): every bill he sends goes over by itself, to QuickBooks also what gets paid on it here. Not the other way', needs: { 'to?': 'QuickBooks, Xero or Wave, the way he said it (QuickBooks on his own computer is another one, not ready)', 'off?': 'yes, to stop it' }, screen: '/payments?tab=books',
    run(a, c) {
      const s = c.store(), now = s.account.billing?.books, other = str(a.to) ? programOf(str(a.to)) : undefined; if (other && !/^(?:QuickBooks Online|Xero|Wave)$/.test(other.name)) throw new Problem(`${other.name}: ${other.line}`); const said = BOOKS.find((b) => str(a.to).toLowerCase().replace(/\s/g, '').includes(b.toLowerCase())); if (/^(y|true|off|stop)/i.test(str(a.off))) { if (!now) return { did: 'nothing goes over, it wasn\'t on' }; s.setAccount({ billing: { ...s.account.billing, books: undefined } }); return { did: `nothing goes to ${now.to} any more. What's there stays there` }; }
      if (str(a.to) && !said && !/account|book/i.test(str(a.to))) throw new Problem(`${str(a.to)} isn't one of the three it goes to by itself: ${and(BOOKS)}. If another one lets others in, our team can build it.`);
      const to = said ?? now?.to ?? BOOKS[0], l = s.invoices.filter((v) => v.status !== 'draft'); s.setAccount({ billing: { ...s.account.billing, books: { to, since: now?.to === to ? now.since : new Date().toISOString() } } });
      return { did: `${to} is connected: ${GOES[to]}. ${l.length} bills are there now${l.filter((v) => !dueOf(v)).length ? `, ${l.filter((v) => !dueOf(v)).length} of them paid` : ''}` };
    } },
  { name: 'app.ask', does: 'Kleegr inside the AI app he already has, Claude or ChatGPT ("can I ask it from ChatGPT?"): he asks there about his own customers, and it can put somebody into the calendar. It can\'t send, delete or move money there', needs: { 'app?': 'Claude or ChatGPT', 'ask?': 'what he\'d ask there, in his words: who didn\'t answer, who owes me, what\'s tomorrow, put Klein in' }, screen: '/settings/integrations', looks: true,
    run(a, c) { const l = questions(c.store()), q = askedFor(str(a.ask), l) ?? l[0]; if (!q) throw new Problem('There\'s nobody in here yet to ask about.'); const app = /gpt|open ?ai/i.test(str(a.app)) ? 'ChatGPT' : 'Claude'; return { did: `one sees ${app} with his question in it, "${q.ask}", and the answer with his own customers comes. The next question stands below it, to press` }; } },
  { name: 'connect.try', does: 'SHOWS what goes between Kleegr and a program he uses, on both sides at once, with a bill, a booking, an order or a customer of his own: "does it work with QuickBooks?", "show me", "what happens in my calendar then?". QuickBooks, Xero, Wave, Google Calendar, Outlook, Gmail, Zoom, Calendly, Facebook, Instagram, TikTok, Slack, Google Sheets, Shopify, WooCommerce, forms and more. After it he can press the next thing himself', needs: { program: 'its name, the way he said it', 'what?': 'what should happen, in his words: "send a bill", "somebody pays", "somebody books", "a mail comes in"' }, screen: '/settings/integrations',
    async run(a, c) {
      const w = str(a.program), x = programOf(w), low = (x?.name ?? w).toLowerCase(), app = APPS.find((p) => p.name.toLowerCase() === low || p.is?.some((n) => n.toLowerCase() === low)) ?? APPS.find((p) => w && p.name.toLowerCase().includes(w.toLowerCase()));
      if (!app || !SCENES[app.id]) throw new Problem(x ? `${x.name}: ${x.line}` : w ? `${w} isn't in the list. If that program lets others in, our team can build it.` : 'Which program is it?');
      const s = c.store(), had = s.connections.some((y) => y.id === app.id && y.on); if (!had) s.setConnection(app.id, true); books_on(app.id, true); useBoth.setState({ app: app.id, did: '', fresh: [], held: [], way: null, busy: false });
      const said = str(a.what).toLowerCase(), l = SCENES[app.id].tries, hit = said ? [...l].map((t) => ({ t, n: said.split(/[^a-z]+/).filter((y) => y.length > 2 && `${t.id} ${t.say}`.toLowerCase().includes(y.replace(/s$/, ''))).length })).sort((p, q) => q.n - p.n)[0] : undefined, did = await play(app.id, hit?.n ? hit.t.id : undefined), team = programOf(app.is?.[0] ?? app.name)?.state === 'team';
      return { did: `one sees both sides, Kleegr and ${app.name}. ${did}${team ? ' Our team switches it on with him' : ''}`, point: { id: app.id } };
    } },
];
