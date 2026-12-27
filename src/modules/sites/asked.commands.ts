/** What people ask to see around a website and nothing did yet: the window on the way out, the page on a phone, a site from somebody else, prices for one group only, a form that opens and closes by itself, WordPress. */
import { focus } from '@/assistant/hands/screen';
import { Big, cut, str } from '@/assistant/rows';
import { num } from '@/assistant/num';
import { readDay, readTime } from '@/assistant/time';
import { Problem, type Command, type Ctx } from '@/assistant/types';
import { startOfDay, workday } from '@/data/hours';
import { newId, usd } from '@/store/base';
import { nowIndustry } from '@/store/industry';
import type { FormDef, ListField, SitePage } from '@/types';
import { fullName } from '@/utils';
import { mailOf } from '@/data/addresses';
import { popStart } from './build/Popup';
import { slugOf } from './LivePage';
import { wpSite, type WpSite } from './more/wp';

const off = (v: unknown) => /^(y|true|off)/i.test(str(v)), saved = <T>(c: Ctx, id: string, usual: T[]): T[] => { const v = c.store().prefs.find((p) => p.id === id)?.value; try { return v ? (JSON.parse(String(v)) as T[]) : usual; } catch { return usual; } };
/** The page he names, or the first one people come to. */
const pageFor = (c: Ctx, w: unknown): SitePage => { const l = c.store().pages, q = str(w).toLowerCase().replace(/^(the|my|our) | page$/g, ''), p = (q && (l.find((x) => x.name.toLowerCase() === q) ?? l.find((x) => `${x.name} ${x.slug}`.toLowerCase().includes(q)))) || l.find((x) => x.slug === '/') || l[0]; if (!p) throw new Problem('There\'s no page yet. Should I make one?', { name: 'page.make', args: { words: 'a home page' } }); return p; };
const host = (c: Ctx) => c.store().account.website.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, ''), when = (iso: string) => new Date(iso).toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }).replace(/, (?=\d+:\d\d)/, ' at ');
/** "Tuesday at ten": the day and the hour. No hour said: the usual one. */
const moment = (w: string, hour: number): string | undefined => { const d = readDay(w), m = readTime(w); if (!d && m === undefined) return undefined; const x = new Date(d ?? startOfDay(Date.now())); x.setHours(0, m ?? hour, 0, 0); return x.toISOString(); };

export const asked: Command[] = [
  { name: 'page.popup', does: 'a small window over a page of the website, with a form in it: when somebody wants to leave, or after some seconds. Opens the page with it on, or takes it off', needs: { 'which?': 'the page, the home page when he says nothing', 'title?': 'the big line in it', 'words?': 'what stands under it', 'when?': 'leaving (the usual) or so many seconds', 'off?': 'yes = no window any more' },
    async run(a, c) {
      const p = pageFor(c, a.which); if (off(a.off)) { if (!p.popup?.on) throw new Problem(`There's no window on "${p.name}".`); c.store().changePage(p.id, { popup: { ...p.popup, on: false } }); await c.go(`/sites/${slugOf(p.slug)}`); return { did: `no window comes up on "${p.name}" any more` }; }
      const secs = num(a.when), title = Big(str(a.title)) || 'Before you go', words = str(a.words) || 'Leave your number, and we call you back today.'; c.store().changePage(p.id, { published: true, popup: { on: true, when: secs ? 'after' : 'leave', n: secs ?? 5, width: 480, rows: popStart(title, words) } }); await c.go(`/sites/${slugOf(p.slug)}?popup=on`);
      return { did: `"${p.name}" has a small window now: "${title}. ${words}" It comes up ${secs ? `after ${secs} seconds` : 'when somebody is about to close the page'}, and whoever leaves a number stands in your customers`, point: 'site.popup' };
    } },
  { name: 'page.phone', does: 'opens a page of the website the way it looks on a phone', needs: { 'which?': 'the page, the home page when he says nothing' }, looks: true,
    async run(a, c) { const p = pageFor(c, a.which); await c.go(`/sites/${slugOf(p.slug)}?as=phone`); return { did: `this is "${p.name}" on a phone. The two signs on top go between the phone and the computer`, point: 'site.live' }; } },
  { name: 'page.outside', does: 'a website that wasn\'t built here (his old one, one from somebody else): it\'s counted here too, and somebody who fills in the form there stands in his customers with where he came from and what he looked at', needs: { 'site?': 'its address', 'who?': 'first and last name of the one who fills it in' }, screen: '/sites?tab=external-tracking',
    async run(a, c) {
      const s = c.store(), own = host(c), site = str(a.site).toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '') || `${own.split(/[-.]/)[0]}.example`, usual = [{ id: 'own', name: own, live: true, forms: 2, type: 'HTML' as const, views: true, look: true, send: true }], l = saved(c, 'track.sites', usual), has = l.find((x) => x.name === site);
      s.setPref('track.sites', JSON.stringify(has ? l.map((x) => (x === has ? { ...x, live: true, forms: x.forms + 1 } : x)) : [...l, { id: newId('site'), name: site, live: true, forms: 1, type: 'HTML', views: true, look: true, send: true }]));
      const f = s.forms[0], name = str(a.who) || 'Berish Halpern'; if (!f) return { did: `${site} is counted here now. The site itself stays as it is` }; const v = Object.fromEntries(f.fields.map((q) => [q.id, /name/i.test(q.name) ? name : /phone|cell/i.test(q.name) ? '(845) 555-0188' : /mail/i.test(q.name) ? mailOf(name) : q.type === 'choice' ? q.options?.[0] ?? '' : q.type === 'yesno' ? 'Yes' : '']));
      const id = s.submitForm(f.id, v), seen = ['the first page', 'the prices', 'the page with the phone number']; c.store().updateContact(id, { source: 'Google ad' }); c.store().addContactNote(id, `Filled in the form on ${site}. Came over a Google ad, looked at ${seen.join(', ')}.`); const p = c.store().contacts.find((x) => x.id === id)!; await c.go('/contacts'); await focus(c, 'contact', id, { text: fullName(p) });
      return { did: `${site} stays where it is, with one line of code from here on it. ${fullName(p)} filled in the form there and stands in your customers: he came over a Google ad and looked at ${seen.length} pages before he wrote`, point: { id } };
    } },
  { name: 'shop.prices-for', does: 'other prices for one group, on a page of its own with his things: stores, one school, dealers. Only whoever has the link sees them, the store keeps its prices', needs: { 'who?': 'for whom: stores, the school', 'less?': 'how many percent less, 30 when he says nothing', 'which?': 'which things, with ; between' }, screen: '/sites?tab=forms',
    async run(a, c) {
      const s = c.store(), said = cut(a.which).map((x) => x.toLowerCase()), sold = s.products.filter((p) => p.price > 0 && !/gift card|deposit|copy of|\bfee\b/i.test(p.name)), pool = said.length ? sold.filter((p) => said.some((w) => p.name.toLowerCase().includes(w))) : sold; if (!pool.length) throw new Problem('There\'s nothing with a price on your list yet. What do you sell?');
      const less = Math.max(1, Math.min(90, num(a.less) ?? 30)), price = (n: number) => { const x = n * (1 - less / 100); return n >= 20 ? Math.round(x) : Math.round(x * 100) / 100; }, whom = str(a.who).replace(/^for /i, '') || (/^(?:retail|e-commerce|restaurant)$/.test(nowIndustry()?.key ?? '') ? 'stores' : 'regulars'), l = pool.slice(0, 8), q = (name: string, x: Partial<ListField> = {}): ListField => ({ id: newId('ff'), name, type: 'text', ...x });
      const f = c.store().addForm({ name: `Prices for ${whom}`, button: 'Order', thanks: 'We have your order. The bill is on its way to you.', fields: [q('What would you like?', { type: 'choice', look: 'sell', options: l.map((p) => `${p.name.replace(/, /g, ' ')} (${usd(price(p.price))})`), must: true }), q('Your name', { must: true }), q('Phone', { must: true, look: 'phone' })] }); await c.go(`/sites/form-${f.id}`);
      return { did: `"${f.name}" is a page of its own: ${l.slice(0, 2).map((p) => `${p.name} is ${usd(price(p.price))} there and ${usd(p.price)} everywhere else`).join(', ')}. Only whoever has the link sees it`, point: { id: f.id } };
    } },
  { name: 'form.hours', does: 'a form opens and closes by itself: from when until when it takes answers, and what people read before and after', needs: { 'which?': 'the form', 'from?': 'when it opens: Sunday at 10 pm', 'to?': 'when it closes', 'before?': 'what stands there before', 'after?': 'what stands there after', 'off?': 'yes = it\'s always open again' }, screen: '/sites?tab=forms',
    async run(a, c) {
      const s = c.store(), w = str(a.which).toLowerCase(), f: FormDef | undefined = (w ? s.forms.find((x) => x.name.toLowerCase().includes(w)) : undefined) ?? s.forms[0]; if (!f) throw new Problem('There\'s no form yet. Should I make one?', { name: 'form.make', args: { about: 'new customers' } });
      if (off(a.off)) { if (!f.hours) throw new Problem(`"${f.name}" is always open.`); c.store().updateForm(f.id, { hours: undefined }); await c.go(`/sites/form-${f.id}`); return { did: `"${f.name}" is always open again` }; }
      const said = !!str(a.from) || !!str(a.to), from = moment(str(a.from), 600) ?? (said ? undefined : new Date(workday(1) + 10 * 36e5).toISOString()), to = moment(str(a.to), 22 * 60) ?? (said ? undefined : (() => { const d = new Date(workday(1) + 7 * 864e5); while (d.getDay() > 4) d.setDate(d.getDate() - 1); return new Date(startOfDay(+d) + 22 * 36e5).toISOString(); })());
      if (said && !from && !to) throw new Problem('From when, and until when? Say a day and an hour.'); if (from && to && from >= to) throw new Problem('It closes before it opens. Until when should it be open?');
      c.store().updateForm(f.id, { hours: { from, to, ...(str(a.before) ? { before: str(a.before) } : {}), ...(str(a.after) ? { after: str(a.after) } : {}) } }); await c.go(`/sites/form-${f.id}`); const shut = from && +new Date(from) > Date.now();
      return { did: `"${f.name}" ${[from && `opens on ${when(from)}`, to && `closes on ${when(to)}`].filter(Boolean).join(' and ')}, by itself. ${shut ? 'This is what people see until then' : 'After that people read your words in place of the form'}`, point: { id: f.id } };
    } },
  { name: 'page.wordpress', does: 'his WordPress site lives here too: brings it over from where it stands, with a copy every night. It costs extra each month, our team tells the price', needs: { 'site?': 'its address' }, screen: '/sites?tab=wordpress',
    run(a, c) { const l = saved<WpSite>(c, 'wp.sites', []), x = wpSite('move', str(a.site).replace(/^https?:\/\//, '').replace(/\/.*$/, '') || host(c), host(c)); if (l.some((y) => y.web === x.web)) throw new Problem(`${x.web} is here already.`); c.store().setPref('wp.sites', JSON.stringify([x, ...l])); return { did: `${x.web} lives here now, with a copy every night, and the old one stayed on until then. This one costs extra each month, our team tells you the price and moves it with you` }; } },
];
