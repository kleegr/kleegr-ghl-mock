import type { Contact, Estimate, Invoice, Paper, Payment } from '@/types';
import { ask } from '@/assistant/hands/more';
import { focus } from '@/assistant/hands/screen';
import { num } from '@/assistant/num';
import { fullName } from '@/assistant/people';
import { readDay } from '@/assistant/time';
import { Problem, type Args, type Command, type Ctx, type Target } from '@/assistant/types';
import { weekday } from '@/data/hours';
import { cameIn, dueOf, type NewInvoice, type SendBy } from '@/store/money';
import { STARTS } from './lib/papers';
import { day, EVERY, HOW, isLate, isOpen, VIA } from './lib/words';

/* Money by talking: the same store actions as the buttons, so chats, automations and notifications follow by themselves. */
const str = (v: unknown) => String(v ?? '').trim();
const yes = (v: unknown) => /^(y|true|sure|ok)/i.test(str(v));
const dollars = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const Up = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const cents = (n: number) => Math.round(n * 100) / 100;
const age = (v: Invoice) => Math.max(0, Math.round((Date.now() - +new Date(v.issuedAt)) / 864e5));
const person = (c: Ctx, id: string) => c.store().contacts.find((x) => x.id === id);
const named = (c: Ctx, id: string) => { const p = person(c, id); return p ? fullName(p) : 'no customer'; };
const at = (id: string): Target => ({ id });
const by = (v: unknown): SendBy | undefined => (/whats/i.test(str(v)) ? 'whatsapp' : /mail/i.test(str(v)) ? 'email' : /text|sms/i.test(str(v)) ? 'sms' : undefined);
/** How the last word about it really went out. */
const via = (c: Ctx, id: string) => { const m = c.store().messages.filter((x) => x.ref?.id === id && !x.event).at(-1); return m ? VIA[m.channel] : ''; };

const what = (l: { name: string; qty: number }[]) => l.map((x) => (x.qty > 1 ? `${x.qty} x ` : '') + x.name).join(' and ');
const invoice = (c: Ctx, id: string) => c.store().invoices.find((x) => x.id === id)!;
const line = (c: Ctx, id: string) => { const v = invoice(c, id), came = cameIn(v); return `${v.number}, ${named(c, v.contactId)}, ${what(v.lineItems)}, ${dollars(v.total)}, ${v.status === 'paid' ? 'paid' : `${v.status === 'draft' ? 'a draft' : isLate(v) ? 'overdue' : 'sent'}${came ? `, ${dollars(came)} came in, ${dollars(dueOf(v))} still open` : ''}, due ${day(v.dueAt)}`}${v.recurring && !v.stoppedAt ? `, ${EVERY[v.recurring].toLowerCase()}` : ''}`; };
const estimate = (c: Ctx, id: string) => c.store().estimates.find((x) => x.id === id)!;
const offer = (c: Ctx, id: string) => { const e = estimate(c, id); return `${e.number}, ${named(c, e.contactId)}, ${what(e.lineItems)}, ${dollars(e.total)}, ${e.status === 'draft' ? 'a draft' : e.status === 'sent' ? 'sent, no answer yet' : e.status === 'invoiced' ? 'accepted, the invoice is made' : e.status}`; };
const paperLine = (c: Ctx, id: string) => { const d = c.store().papers.find((x) => x.id === id)!; return `"${d.title}" for ${named(c, d.contactId)}, ${d.signedAt ? `signed ${day(d.signedAt)}` : d.status === 'waiting' ? 'sent, waiting for the signature' : d.status === 'archived' ? 'in the archive' : 'a draft'}`; };

/** "spring 280, remote 60" or what + amount. A name from the price list brings its price; sums are made in the store, never by the AI. */
function items(c: Ctx, a: Args): NewInvoice['items'] {
  const products = c.store().products, list = str(a.lines || a.items).split(/;|\n|,(?=\s*\D)/).map((x) => x.trim()).filter(Boolean), out: NewInvoice['items'] = [];
  const known = (name: string) => { const w = name.toLowerCase(); return products.find((x) => x.name.toLowerCase() === w) || (w.length > 3 ? products.find((x) => x.name.toLowerCase().includes(w) || w.includes(x.name.toLowerCase())) : undefined); };
  const add = (words: string, n?: number) => { const q = words.match(/^(\d+)\s*(?:x|times)?\s+(.+)$/i), name = (q ? q[2] : words).trim(), p = known(name), price = n ?? p?.price; if (price === undefined) throw new Problem(`How much is ${name}?`); out.push({ productId: p?.id, name: n === undefined && p ? p.name : Up(name), qty: q ? Number(q[1]) : 1, unitPrice: price }); };
  const words = /^(.*?)[\s:]+((?:(?:a|an|half|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|\w+ty|hundred|thousand|million|and)[\s-]*)+)$/i;
  if (list.length > 1 || (list.length && !a.what)) for (const l of list) { const m = l.match(/^(.*?)[\s:]*\$?\s*(\d[\d,.]*\s*(?:k|thousand|hundred|million)?)\s*$/i), k = l.match(words); if (m && m[1]) add(m[1], num(m[2])); else if (k && num(k[2]) !== undefined) add(k[1], num(k[2])); else add(l); }
  else add(str(a.what) || 'the work', num(a.amount));
  return out;
}
const dayless = (v: string) => { const n = num(v.match(/(\d+|\w+)\s*day/i)?.[1]); return n ?? (/week/i.test(v) ? (num(v) ?? 1) * 7 : /month/i.test(v) ? (num(v) ?? 1) * 30 : /today|now|right away/i.test(v) ? 0 : undefined); };
/** "in 30 days", "a week", "Tuesday": when it has to be paid. */
function due(v: unknown): number | undefined { const w = str(v); if (!w) return undefined; const n = dayless(w); if (n !== undefined) return n; const day = readDay(w); if (!day) throw new Problem(`Which day is that, ${w}?`); return Math.max(0, (day.setHours(17) - Date.now()) / 864e5); }
const every = (v: unknown): Invoice['recurring'] => (/week/i.test(str(v)) ? 'weekly' : /year/i.test(str(v)) ? 'yearly' : /month|^y/i.test(str(v)) ? 'monthly' : undefined);
const how = (v: unknown): Payment['how'] => (/check|cheque/i.test(str(v)) ? 'check' : /cash/i.test(str(v)) ? 'cash' : /bank|zelle|wire|transfer/i.test(str(v)) ? 'bank' : 'card');

/** The one he means: by number, by words out of it, the one that's open on the screen, or that customer's newest. */
function mine<T extends { id: string; contactId: string }>(c: Ctx, a: Args, all: T[], o: { number: (x: T) => string; words: (x: T) => string; none: (p?: Contact) => Problem }): T {
  const n = str(a.number || a.which || a.who).match(/\d{1,6}\b/)?.[0], low = str(a.which || a.what).toLowerCase(), focused = c.store().focus?.id; if (n) { const x = all.find((y) => Number(o.number(y).replace(/\D/g, '')) === Number(n)); if (x) return x; }
  const p = a.who && !/^\D{0,5}\d+$/.test(str(a.who)) ? c.find(str(a.who)) : undefined, l = p ? all.filter((x) => x.contactId === p.id) : [], q = low && (p ? l : all).find((x) => o.words(x).toLowerCase().includes(low)); if (q) return q;
  const seen = (p ? l : all).find((x) => x.id === focused); if (seen) return seen; if (!l.length) throw o.none(p); return l[0];
}
const theirs = (c: Ctx, a: Args, open = true): Invoice => mine(c, a, c.store().invoices.filter((v) => !open || v.status !== 'paid'), { number: (v) => v.number, words: (v) => `${v.name} ${v.part?.label ?? ''} ${what(v.lineItems)}`, none: (p) => (p ? new Problem(`${fullName(p)} has no ${open ? 'open ' : ''}invoice. Should I make one?`) : new Problem('Which invoice?')) });
const theirOffer = (c: Ctx, a: Args, ok: (e: Estimate) => boolean = () => true) => mine(c, a, c.store().estimates.filter(ok), { number: (e) => e.number, words: (e) => `${e.name} ${what(e.lineItems)}`, none: (p) => new Problem(p ? `${fullName(p)} has no estimate waiting. Should I make one?` : 'Which estimate?') });
const theirPaper = (c: Ctx, a: Args, ok: (d: Paper) => boolean = () => true) => mine(c, { ...a, number: '', which: a.which || a.what }, c.store().papers.filter(ok), { number: () => '', words: (d) => d.title, none: (p) => new Problem(p ? `There's no paper to sign for ${fullName(p)}. Should I write one?` : 'Which paper?') });
/** Whoever said "no messages" gets none, not from here either. */
const mayGet = (c: Ctx, id: string) => { const p = person(c, id); if (p?.dnd) throw new Problem(`${fullName(p)} asked not to get messages.`); };

export const commands: Command[] = [
  { name: 'invoice.make', does: 'makes an invoice', needs: { who: 'name', 'what?': 'what for, his words, or a name from the price list', 'amount?': "when it's one thing", 'lines?': 'several things: "spring 280, remote 60"', 'due?': 'when to pay: "in 30 days", "Tuesday"', 'every?': 'week, month or year when it repeats by itself' }, screen: '/payments',
    async run(a, c) { const l = items(c, a), days = due(a.due), p = c.make(str(a.who)), v = c.store().addInvoice({ contactId: p.id, items: l, name: a.what && l.length > 1 ? Up(str(a.what)) : undefined, dueInDays: days, recurring: every(a.every) }); await focus(c, 'invoice', v.id, at(v.id)); return { did: line(c, v.id), point: 'payments.sheet' }; } },
  { name: 'invoice.change', does: 'changes the amount, the day, or puts something more on it', needs: { who: 'name', 'amount?': 'new amount', 'what?': 'new words, or what comes on top', 'more?': 'yes, when it comes on top', 'off?': 'an amount to take off', 'due?': 'another day to pay' }, screen: '/payments',
    async run(a, c) {
      const v = theirs(c, a), first = v.lineItems[0], off = num(a.off), days = due(a.due), old = v.lineItems.map((x) => ({ ...x })), n = num(a.amount);
      const l = a.more ? [...old, ...items(c, { ...a, lines: a.lines })] : off ? [...old, { name: 'Discount', qty: 1, unitPrice: -Math.min(off, v.total), productId: '' }] : n !== undefined ? [{ productId: first.productId, name: a.what ? Up(str(a.what)) : v.lineItems.length > 1 ? v.name ?? first.name : first.name, qty: 1, unitPrice: n }] : a.what ? [{ ...first, name: Up(str(a.what)) }, ...old.slice(1)] : old;
      if (cents(l.reduce((t, x) => t + (x.qty ?? 1) * x.unitPrice, 0)) + v.tax < cameIn(v)) throw new Problem(`${dollars(cameIn(v))} came in on that one already.`);
      c.store().updateInvoice(v.id, { items: l, ...(a.what && !a.more && l.length === 1 ? { name: l[0].name } : {}), ...(days !== undefined ? { dueAt: new Date(weekday(Date.now() + days * 864e5)).toISOString(), ...(v.status === 'overdue' && days > 0 ? { status: 'sent' as const } : {}) } : {}) }); await focus(c, 'invoice', v.id, at(v.id)); return { did: line(c, v.id), point: 'payments.sheet' };
    } },
  { name: 'invoice.send', does: 'sends the invoice with a button to pay. The customer pays on the phone himself', needs: { who: 'name', 'words?': 'the text that goes with it', 'how?': 'text, email or whatsapp' }, screen: '/payments',
    async run(a, c) { const w = theirs(c, a), v = w.status !== 'draft' && c.store().focus?.id !== w.id && !a.which && !a.number ? c.store().invoices.find((x) => x.contactId === w.contactId && x.status === 'draft') ?? w : w, was = v.status; mayGet(c, v.contactId); c.store().sendInvoice(v.id, { channel: by(a.how), words: a.words ? `${str(a.words)} ${v.number}, ${dollars(dueOf(v))}. Tap here to pay.` : undefined }); await focus(c, 'invoice', v.id, at(v.id)); return { did: `${line(c, v.id)}, ${was === 'draft' ? 'went out' : 'sent once more'} ${via(c, v.id)} with a button to pay`, point: 'payments.happened' }; } },
  { name: 'invoice.parts', does: 'one price in several bills that add up to it: "a third, a third, a third", "half now, half at the end"', needs: { who: 'name', 'amount?': 'the whole price, none when there\'s an estimate with it', 'what?': 'what for', 'parts?': 'like "third, third, third" or "50%, 25%, 25%", equal ones when he said only how many', 'names?': 'what each is for, with ; between: "deposit; cabinets come; finished"' }, screen: '/payments',
    async run(a, c) {
      const all = num(a.amount), from = all ? undefined : c.store().estimates.find((e) => e.contactId === c.find(str(a.who)).id && e.status !== 'invoiced' && e.status !== 'declined'), price = all ?? from?.total; if (!price) throw new Problem('How much is it all together?');
      const F: Record<string, number> = { half: 1 / 2, third: 1 / 3, quarter: 1 / 4, fifth: 1 / 5 }, w = str(a.parts || 'third, third, third').toLowerCase(), n = num(w) && !/%|half|third|quarter|fifth|,/.test(w) ? Math.min(12, num(w)!) : 0;
      let f = n ? Array<number>(n).fill(1 / n) : w.split(/[,;]| and /).map((x) => { const k = Object.keys(F).find((y) => x.includes(y)), q = Number((x.match(/([\d.]+)\s*%?/) || [])[1]); return k ? F[k] * (/two|2/.test(x) ? 2 : /three|3/.test(x) ? 3 : 1) : q ? q / 100 : 0; }).filter(Boolean); if (f.length < 2) f = [1 / 3, 1 / 3, 1 / 3];
      const t = f.reduce((x, y) => x + y, 0); if (Math.abs(t - 1) > 0.02) throw new Problem(`Those parts make ${Math.round(t * 100)}%. What's the rest?`);
      const p = c.make(str(a.who)), label = str(a.names).split(/\s*;\s*/).filter(Boolean), made = c.store().splitInvoice({ contactId: p.id, name: a.what ? Up(str(a.what)) : from?.name ?? 'The work', total: price, parts: f.map((share, i) => ({ share, label: label[i] })), jobId: from?.jobId }); if (from) c.store().updateEstimate(from.id, { status: 'invoiced', invoiceId: made[0].id });
      await focus(c, 'invoice', made[0].id, at(made[0].id)); return { did: `${made.length} bills for ${fullName(p)}: ${made.map((x) => `${x.part?.label ?? `part ${x.part?.no}`} ${dollars(x.total)}`).join('; ')}, together ${dollars(cents(made.reduce((s, x) => s + x.total, 0)))}, drafts`, point: 'payments.partList' };
    } },
  { name: 'invoice.paid', does: 'the customer paid, all of it or a part', needs: { who: 'name', 'how?': 'card, check, cash or bank', 'amount?': 'only when it wasn\'t all of it: "200", "half"' }, screen: '/payments',
    async run(a, c) { const v = theirs(c, a), w = str(a.amount).toLowerCase(), part = /^(a |one )?half$/.test(w) ? cents(v.total / 2) : /^(a |one )?third$/.test(w) ? cents(v.total / 3) : num(a.amount), open = dueOf(v); if (part && part > open + 0.001) throw new Problem(`Only ${dollars(open)} is open on that one.`); c.store().payInvoice(v.id, how(a.how), part); await focus(c, 'invoice', v.id, at(v.id)); return { did: `${line(c, v.id)}, by ${HOW[how(a.how)].toLowerCase()}`, point: 'payments.due' }; } },
  { name: 'invoice.remind', does: 'writes a reminder about money, to one customer or to everybody invoice.owing shows', needs: { 'who?': 'name, none means everybody who owes', 'days?': 'only later than so many days', 'without?': 'whom to leave out', 'words?': 'the text, friendly', 'sure?': 'yes, only after he heard how many and said yes' }, screen: '/payments',
    async run(a, c) {
      const not = a.without ? c.find(str(a.without)).id : '', l = (a.who ? c.store().invoices.filter((v) => v.contactId === theirs(c, a).contactId && isOpen(v)) : c.store().invoices.filter((v) => isOpen(v) && v.contactId !== not && age(v) >= (num(a.days) || 0))).filter((v) => !person(c, v.contactId)?.dnd); if (!l.length) throw new Problem(a.who ? 'Nothing is open there.' : 'Nobody owes anything.');
      const people = [...new Set(l.map((v) => v.contactId))].map((id) => person(c, id)).filter((p): p is Contact => !!p); ask(people, 'That goes to', a.sure); await focus(c, 'invoice', 'owing', at(l[0].id));
      const out = people.map((p) => { const his = l.filter((v) => v.contactId === p.id), all = cents(his.reduce((t, v) => t + dueOf(v), 0)); his.slice(1).forEach((v) => c.store().updateInvoice(v.id, { reminders: [...(v.reminders ?? []), new Date().toISOString()] })); c.store().sendInvoice(his[0].id, { words: `${str(a.words) || `Hi ${p.firstName || p.lastName}, just a friendly reminder.`} ${his.map((v) => (his.length > 1 ? `${v.number} ${dollars(dueOf(v))}` : v.number)).join(', ')}, ${his.length > 1 ? 'together ' : ''}${dollars(all)}. Tap here to pay.` }); return `${fullName(p)} ${dollars(all)}`; });
      return { did: `reminder to ${out.length}: ${out.join(', ')}`, point: at(l[0].id) };
    } },
  { name: 'invoice.owing', does: 'shows who owes money, how much and how long', needs: { 'days?': 'only later than so many days', 'without?': 'whom to leave out' }, screen: '/payments', looks: true,
    async run(a, c) { const min = num(a.days) || 0, not = a.without ? c.find(str(a.without)).id : '', l = c.store().invoices.filter((v) => isOpen(v) && v.contactId !== not && age(v) >= min).sort((x, y) => +new Date(x.issuedAt) - +new Date(y.issuedAt)); await focus(c, 'invoice', 'owing', 'payments.invoiceList'); return { did: l.length ? `${l.length} owe together ${dollars(cents(l.reduce((t, v) => t + dueOf(v), 0)))}: ${l.slice(0, 6).map((v) => `${named(c, v.contactId)} ${dollars(dueOf(v))}, ${age(v)} days`).join('; ')}` : 'nobody owes', point: 'payments.summary' }; } },
  { name: 'invoice.open', does: 'opens an invoice, an estimate or a paper, or shows what the customer sees of it on the phone', needs: { who: 'name', 'what?': 'invoice, estimate or paper', 'which?': 'its number or words out of it', 'phone?': 'yes, to see it as the customer does' }, screen: '/payments', looks: true,
    async run(a, c) {
      const w = str(a.what).toLowerCase(), q = { who: a.who, which: a.which }, kind = /estim|quote|offer/.test(w) ? 'estimate' : /paper|contract|agree|docu|sign/.test(w) ? 'document' : 'invoice', id = kind === 'estimate' ? theirOffer(c, q).id : kind === 'document' ? theirPaper(c, q).id : (() => { try { return theirs(c, q); } catch { return theirs(c, q, false); } })().id;
      await focus(c, yes(a.phone) ? 'phone' : kind, id, at(id)); const says = kind === 'estimate' ? offer(c, id) : kind === 'document' ? paperLine(c, id) : line(c, id); return { did: yes(a.phone) ? `the customer's phone is open: ${says}` : `open: ${says}`, point: yes(a.phone) ? 'payments.phone' : undefined };
    } },

  { name: 'estimate.make', does: 'makes an estimate, a price before the work starts', needs: { who: 'name', 'what?': 'what for', 'amount?': "when it's one thing", 'lines?': 'several things: "cabinets 30000, counter 8000"' }, screen: '/payments',
    async run(a, c) { const l = items(c, a), p = c.make(str(a.who)), e = c.store().addEstimate({ contactId: p.id, items: l, name: a.what && l.length > 1 ? Up(str(a.what)) : undefined }); await focus(c, 'estimate', e.id, at(e.id)); return { did: offer(c, e.id), point: 'payments.sheet' }; } },
  { name: 'estimate.send', does: 'sends the estimate, the customer says yes or no on the phone', needs: { who: 'name', 'words?': 'the text that goes with it', 'how?': 'text, email or whatsapp' }, screen: '/payments',
    async run(a, c) { const e = theirOffer(c, a, (x) => x.status === 'draft' || x.status === 'sent'); mayGet(c, e.contactId); c.store().sendEstimate(e.id, { channel: by(a.how), words: a.words ? `${str(a.words)} ${e.number}, ${dollars(e.total)}. Tap here to look it over.` : undefined }); await focus(c, 'estimate', e.id, at(e.id)); return { did: `${offer(c, e.id)}, went out ${via(c, e.id)}`, point: 'payments.happened' }; } },
  { name: 'estimate.yes', does: 'the customer said yes to the estimate, or no', needs: { who: 'name', 'answer?': 'no, when he said no' }, screen: '/payments',
    async run(a, c) { const e = theirOffer(c, a, (x) => x.status === 'draft' || x.status === 'sent'); c.store().answerEstimate(e.id, !/^n/i.test(str(a.answer))); await focus(c, 'estimate', e.id, at(e.id)); return { did: offer(c, e.id), point: 'payments.happened' }; } },
  { name: 'estimate.invoice', does: 'turns the estimate into an invoice of the same amount', needs: { who: 'name' }, screen: '/payments',
    async run(a, c) { const p = a.who ? c.find(str(a.who)) : undefined, said = c.store().estimates.some((x) => x.status === 'accepted' && x.contactId === p?.id), e = theirOffer(c, a, (x) => (said ? x.status === 'accepted' : x.status === 'accepted' || x.status === 'sent' || x.status === 'draft')), v = c.store().invoiceFromEstimate(e.id)!; await focus(c, 'invoice', v.id, at(v.id)); return { did: `${e.number} became ${line(c, v.id)}`, point: 'payments.sheet' }; } },

  { name: 'paper.make', does: 'writes a paper to sign: an agreement, something extra, or an approval before it\'s made', needs: { who: 'name', 'what?': 'which service or what it\'s about', 'kind?': 'agreement, extra or approval', 'words?': 'the whole text, when he said what has to stand there', 'amount?': 'the price in it' }, screen: '/documents',
    async run(a, c) {
      const s = c.store(), w = str(a.what), low = w.toLowerCase(), n = num(a.amount), known = low ? s.products.find((x) => x.name.toLowerCase() === low) || s.products.find((x) => x.name.toLowerCase().includes(low) || low.includes(x.name.toLowerCase())) : undefined, start = STARTS.find((x) => x.id === (/extra|change|on top|more/i.test(str(a.kind)) ? 'extra' : /approv|proof|spell|look/i.test(str(a.kind)) ? 'approval' : 'agreement'))!;
      const about = known ?? (w ? { id: '', name: w, price: n ?? 0, type: 'one_time' as const } : undefined), p = c.make(str(a.who)), d = s.addPaper({ contactId: p.id, title: start.title(about), body: str(a.words) || start.body(s.account, about, n), value: start.service ? n ?? known?.price : undefined }); await focus(c, 'document', d.id, at(d.id)); return { did: `${paperLine(c, d.id)}: ${d.body.replace(/\s+/g, ' ').slice(0, 160)}`, point: 'payments.paperSheet' };
    } },
  { name: 'paper.sign', does: 'sends the paper if it didn\'t go out yet and opens the customer\'s phone, so he can sign it himself with his finger', needs: { who: 'name', 'what?': 'words out of its title', 'signed?': 'yes, only when he says the customer signed already' }, screen: '/documents',
    async run(a, c) {
      const d = theirPaper(c, a, (x) => !x.signedAt && x.status !== 'archived'); if (yes(a.signed)) { c.store().signPaper(d.id); await focus(c, 'document', d.id, at(d.id)); return { did: paperLine(c, d.id), point: 'payments.signature' }; }
      if (d.status === 'draft') { mayGet(c, d.contactId); c.store().sendPaper(d.id); } await focus(c, 'phone', d.id, at(d.id)); return { did: `${paperLine(c, d.id)}. The customer's phone is open, there's a place to sign with the finger`, point: 'payments.signPad' };
    } },

  { name: 'price.change', does: 'changes a price or a name on the list of services and products, or puts a new one on it', needs: { what: 'which service or product', 'price?': 'new price', 'name?': 'new name', 'minutes?': 'how long it takes', 'new?': 'yes, when it isn\'t on the list yet' }, screen: '/payments',
    async run(a, c) {
      const s = c.store(), w = str(a.what).toLowerCase(), price = num(a.price), minutes = num(a.minutes), fit = s.products.filter((x) => x.name.toLowerCase().includes(w) || w.includes(x.name.toLowerCase())), p = s.products.find((x) => x.name.toLowerCase() === w) ?? fit[0]; if (!w) throw new Problem('Which one on the price list?');
      const show = async (id: string) => { await focus(c, 'product', `list:${id}`, at(id)); const x = c.store().products.find((y) => y.id === id)!; return { did: `${x.name} is ${dollars(x.price)}${x.minutes ? `, ${x.minutes} minutes` : ''}`, point: at(id) }; };
      if (!p || yes(a.new)) { if (price === undefined) throw new Problem(yes(a.new) ? `What does ${str(a.what)} cost?` : `${str(a.what)} isn't on the price list. What does it cost?`); return show(s.addProduct({ name: Up(str(a.name) || str(a.what)), price, minutes: minutes ?? 60 }).id); }
      if (fit.length > 1 && p.name.toLowerCase() !== w) throw new Problem(`Which one: ${fit.slice(0, 4).map((x) => x.name).join(', ')}?`); if (price === undefined && !a.name && !minutes) throw new Problem(`${p.name} is ${dollars(p.price)}. What should it be?`);
      s.updateProduct(p.id, { ...(price !== undefined ? { price } : {}), ...(a.name ? { name: Up(str(a.name)) } : {}), ...(minutes ? { minutes } : {}), updatedAt: new Date().toISOString() }); return show(p.id);
    } },
];
