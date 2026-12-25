/** Affiliate Manager by talking: "make Weiss a partner", "ten percent for whoever sends us a customer", "Brach came over Weiss", "pay all the partners", "who brings us the most?" */
import { num } from '@/assistant/num';
import { Big, plainKind, rows, str, yes } from '@/assistant/rows';
import { Problem, type Command } from '@/assistant/types';
import { counted, names, ruled, which, type Kind } from '@/assistant/which';
import { whom } from '@/assistant/whom';
import type { Partner, PartnerCampaign, Payout } from '@/data/office-more';
import { nowIso } from '@/store/base';
import type { StoreState } from '@/store/useStore';
import type { Contact } from '@/types';
import { fullName } from '@/utils';
import { addPartner, bring, payOut, putIn } from './do';
import { partWords, salesOf, sumsOf } from './math';

const AT = '/marketing/affiliates', PARTNERS = `${AT}?tab=affiliates`, CAMPS = `${AT}?tab=campaigns`, PAY = `${AT}?tab=payouts`, usd = (n: number) => `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
export const partners = (s: StoreState): Kind<Partner> => plainKind<Partner>('partner', 'partners', s.partners, (x) => x.name, { also: (x) => x.code, size: (x) => sumsOf(s, x.id).earned, came: (x) => +new Date(x.at), hint: 'Say his name, or "whoever has money coming".', rule: (w) => ruled<Partner>(s.partners, w, [[/\b(money (coming|waiting|due)|to be paid|not paid|we owe|have something coming)\b/, () => (x) => sumsOf(s, x.id).ready > 0], [/\b(brought nobody|nobody yet|nothing yet)\b/, () => (x) => !x.brought.length]], (x) => x.name, undefined, /^(partners?|affiliates?|referr?ers?|people|everybody|whoever)$/) });
const camps = (s: StoreState): Kind<PartnerCampaign> => plainKind<PartnerCampaign>('campaign for partners', 'campaigns for partners', s.partnerCampaigns, (x) => x.name, { rule: (w) => ruled<PartnerCampaign>(s.partnerCampaigns, w, [[/\b(on|running|live)\b/, () => (x) => x.on], [/\b(off|stopped)\b/, () => (x) => !x.on]], (x) => x.name, undefined, /^(campaigns?|partners?|affiliates?)$/) });
const line = (x: Partner, s: StoreState) => { const n = sumsOf(s, x.id); return `${x.name} brought ${n.leads}, ${n.customers} of them paid, ${usd(n.earned)} earned${n.ready ? `, ${usd(n.ready)} can go out now` : n.paidOut ? `, ${usd(n.paidOut)} paid out` : ''}`; };
/** "10%", "$50", "fifty dollars for every bill". */
function gets(v: string): Pick<PartnerCampaign, 'kind' | 'amount' | 'every'> { const n = Number(v.match(/\d+(\.\d+)?/)?.[0] ?? num(v.replace(/%|percent|\$|dollars?/gi, ' ')) ?? NaN); if (!n) throw new Problem('What do they get for a customer?'); return { kind: /\$|dollar/i.test(v) || (!/%|percent/i.test(v) && n > 40) ? 'flat' : 'percent', amount: n, every: /\b(every|each|always|all)\b/i.test(v) }; }
const howOf = (v: string): Payout['how'] => (/zelle/i.test(v) ? 'Zelle' : /bank|wire|transfer|ach/i.test(v) ? 'Bank' : /credit/i.test(v) ? 'Credit' : 'Check');

export const partnerOrders: Command[] = [
  { name: 'partner.make', does: 'makes somebody a partner who brings customers: he gets his own link and a part of what they pay', needs: { who: 'customers of his, or a new name', 'phone?': '', 'gets?': '"10%", "$50"' }, screen: PARTNERS,
    async run(a, c) {
      let l: (Contact | string)[]; try { l = whom(c, str(a.who)); } catch (e) { if (!str(a.who) || /\b(all|every\w*)\b/i.test(str(a.who))) throw e; l = [Big(str(a.who))]; }
      const g = str(a.gets) ? gets(str(a.gets)) : undefined, s = c.store(), same = g && s.partnerCampaigns.find((x) => x.kind === g.kind && x.amount === g.amount && x.every === g.every), camp = same ?? (g ? (s.addTo('partnerCampaigns', { name: `${g.kind === 'percent' ? `${g.amount}%` : `$${g.amount}`} for a customer`, ...g, days: 14, on: true, at: nowIso(), page: '/', about: '' }) as PartnerCampaign) : s.partnerCampaigns.find((x) => x.on)); if (!camp) throw new Problem('What do they get for a customer?');
      const made = l.map((x) => addPartner({ ...(typeof x === 'string' ? { name: x, phone: str(a.phone) } : { contact: x }), campaign: camp.id })); await c.hand.ring({ id: made[0].id, text: made[0].name });
      return { did: `${names(made.map((x) => x.name), 3)} ${made.length === 1 ? 'has a link of their own' : 'have links of their own'} and ${made.length === 1 ? 'gets' : 'get'} ${partWords(camp)}`, point: { id: made[0].id, text: made[0].name } };
    } },
  { name: 'partner.from', does: 'says which partner sent a customer, so his part counts by itself when they pay', needs: { who: 'the customers', from: 'the partner' }, screen: PARTNERS,
    async run(a, c) {
      const l = whom(c, str(a.who)); let p = c.store().partners.find((x) => x.name.toLowerCase().includes(str(a.from).toLowerCase()) || str(a.from).toLowerCase().includes(x.name.split(' ').pop()!.toLowerCase())); if (!p) p = addPartner({ contact: c.find(str(a.from)) });
      const got = l.filter((x) => bring(p!.id, x.id)); if (!got.length) throw new Problem('Somebody else sent them already.'); await c.hand.ring({ id: p.id, text: p.name }); return { did: `${names(got.map(fullName), 3)} came over ${p.name}`, point: { id: p.id, text: p.name } };
    } },
  { name: 'partner.pay', does: 'pays partners what they have coming, and writes them so', needs: { which: 'one, some or all', 'how?': 'check, Zelle, bank, credit' }, screen: PAY,
    async run(a, c) { const l = which(partners(c.store()), a.which), out = payOut(l.map((x) => x.id), howOf(str(a.how))); if (!out.length) { const w = l.reduce((t, x) => t + sumsOf(c.store(), x.id).waits, 0); throw new Problem(w ? `Nothing is ready yet. ${usd(w)} waits until the days are over.` : 'Nobody has money coming.'); } return { did: `${out.length === 1 ? `${usd(out[0].amount)} to ${out[0].partner.name}` : `${usd(out.reduce((t, x) => t + x.amount, 0))} to ${counted(out.length, { one: 'partner', many: 'partners' })}`}, and they know`, point: { text: out[0].partner.name } }; } },
  { name: 'partner.best', does: 'says who brings the most customers and what came in through partners', needs: {}, screen: AT, looks: true,
    async run(_, c) { const s = c.store(), n = sumsOf(s), l = [...s.partners].sort((x, y) => sumsOf(s, y.id).sold - sumsOf(s, x.id).sold), top = l[0]; if (!top || !n.leads) return { did: 'nobody brought a customer yet' }; return { did: `${line(top, s)}. All partners together: ${n.leads} new people, ${usd(n.sold)} came in from ${n.customers} of them, and ${usd(n.ready)} can be paid out now`, point: { id: top.id, text: top.name } }; } },
  { name: 'partner.campaign', does: 'makes a new campaign for partners: what they get for a customer', needs: { name: '', gets: '"10%", "$50 for every bill"', 'days?': 'paid out so many days after the bill is paid', 'who?': 'partners who are in it' }, screen: CAMPS,
    async run(a, c) { const x = c.store().addTo('partnerCampaigns', { name: Big(str(a.name) || 'Send us a customer'), ...gets(str(a.gets)), days: Number(str(a.days).match(/\d+/)?.[0] ?? 14), on: true, at: nowIso(), page: '/', about: '' }) as PartnerCampaign; if (str(a.who)) which(partners(c.store()), a.who).forEach((p) => putIn(p.id, x.id)); await c.hand.ring({ id: x.id, text: x.name }); return { did: `"${x.name}" is open: ${partWords(x)}`, point: { id: x.id, text: x.name } }; } },
  ...rows<Partner>({ area: 'partner', kind: partners, screen: PARTNERS, like: 'by name', line, put: (c, id, p) => c.store().changeIn('partners', id, p), drop: (c, id) => c.store().dropFrom('partners', id), set: { name: ['', (v) => ({ name: Big(v) })], phone: ['', (v) => ({ phone: v })], on: ['no = his link stops counting', (v) => ({ off: !yes(v) })], campaign: ['which campaign he is in', (v, _x, c) => ({ in: which(camps(c.store()), v).map((y) => y.id) })] } }),
  ...rows<PartnerCampaign>({ area: 'partnercamp', kind: camps, screen: CAMPS, like: '"the one that is off"', line: (x, s) => `"${x.name}", ${partWords(x)}, ${x.on ? 'on' : 'off'}, ${s.partners.filter((p) => p.in.includes(x.id)).length} partners, ${salesOf(s).filter((y) => y.campaign.id === x.id).length} sales`, put: (c, id, p) => c.store().changeIn('partnerCampaigns', id, p), drop: (c, id) => c.store().dropFrom('partnerCampaigns', id), set: { name: ['', (v) => ({ name: Big(v) })], gets: ['"10%", "$50"', (v) => gets(v)], days: ['', (v) => ({ days: Number(v.match(/\d+/)?.[0] ?? 14) })], on: ['', (v) => ({ on: yes(v) })] } }),
];
