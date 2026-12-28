/** Three more office jobs: a new lead looked up and scored, a week of posts and mails made ready, and how the marketing did. */
import { int } from '@/data/rand';
import { isMade, nowIso } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { Go, ID, OfficeAgent } from '@/types';
import { mail, post } from '../../office/write';
import { answer } from '../ask';
import { nameOf, type State } from '../askRead';
import { bits } from './mind';
import { buyers, find, hello, KINDS, listOf, reportOf, towns } from '../../marketing/find/prospects';
import { othersOf } from './rivals';

export type MoreJob = 'leads' | 'week' | 'report' | 'find' | 'rivals';
export const jobIn = (w: string): MoreJob | undefined => (/competit|rivals?\b|others in town/i.test(w) ? 'rivals' : /prospect|find (me )?(\w+ )?(new |possible )?(businesses|customers|companies|leads)/i.test(w) ? 'find' : /score|lead research|research .*(lead|customer)|how (good|hot|warm) .*(lead|customer)/i.test(w) ? 'leads' : /creative studio|(post|email|picture).*for the (whole )?week\b/i.test(w) ? 'week' : /marketing.*report|report.*marketing|how (the|our|my) marketing/i.test(w) ? 'report' : undefined);
export const JOB_NAME: Record<MoreJob, string> = { leads: 'Lead research & scoring', week: 'Weekly creative studio', report: 'Marketing performance report', find: 'Prospect finder', rivals: 'Competitor watch' };
export const MORE_READY = [
  { name: 'Lead Research & Scoring', line: 'Looks up every new lead, gives it a score out of 100 and says why.', words: 'When there is a new customer, research and score the lead' },
  { name: 'Weekly Creative Studio', line: 'Gets a post, an email and a picture ready for the week, every Sunday.', words: 'Every Sunday make a post, an email and a picture for the week' },
  { name: 'Marketing Performance Report', line: 'Tells you every Monday what your marketing brought in.', words: 'Every Monday send me the marketing report' },
  { name: 'Prospect Finder', line: 'Finds five possible customers near you, looks each one up, and puts them on your list under Prospecting.', words: 'Every Monday find five new prospects near us' },
  { name: 'Competitor Watch', line: 'Looks at the others in town every week: their stars, their new reviews, and where you stand.', words: 'Every Sunday look at our competitors and tell me what changed' },
];

/** How good this lead is, and why. Everything out of what stands in here. */
export function scoreOf(s: State, id: ID): { n: number; why: string[] } {
  const c = s.contacts.find((x) => x.id === id), why: [number, string][] = []; if (!c) return { n: 0, why: [] };
  const talks = s.conversations.filter((v) => v.contactId === id).map((v) => v.id), said = [...s.messages.filter((m) => talks.includes(m.conversationId) && m.direction === 'inbound').map((m) => m.body), ...(c.notes ?? []).map((n) => n.body)].join(' '), deal = s.opportunities.filter((o) => o.contactId === id && o.status === 'open').sort((a, b) => b.monetaryValue - a.monetaryValue)[0], near = c.town ? s.contacts.filter((x) => x.id !== id && x.town === c.town && s.invoices.some((v) => v.contactId === x.id && v.status === 'paid')).length : 0, had = new Set(bits(said)), wants = s.products.find((p) => { const b = bits(p.name); return b.length > 0 && b.every((x) => had.has(x)); });
  if (/friend|refer|recommend|customer/i.test(c.source)) why.push([22, 'came by a recommendation']); else if (/google|website|form|call/i.test(c.source)) why.push([14, `came through ${c.source}`]); else why.push([6, c.source ? `came through ${c.source}` : 'nobody wrote down where they came from']);
  if (/how much|price|cost|estimate/i.test(said)) why.push([18, 'asked for a price']); if (/today|this week|asap|soon|right away|urgent/i.test(said)) why.push([16, 'needs it soon']); if (wants) why.push([10, `wants ${wants.name.toLowerCase()}`]); if (deal) why.push([Math.min(20, 8 + Math.round(deal.monetaryValue / 2500)), `a deal of $${Math.round(deal.monetaryValue).toLocaleString('en-US')} is open`]);
  if (near > 1) why.push([12, `${near} others in ${c.town} paid you already`]); if (c.phone && c.email) why.push([8, 'left a phone number and an email']); if (s.appointments.some((a) => a.contactId === id && a.status !== 'cancelled')) why.push([14, 'has an appointment with you']); if (c.dnd) why.push([-30, 'doesn\'t want to be written to']);
  return { n: Math.max(5, Math.min(98, 30 + int(`ls${id}`, 0, 6) + why.reduce((n, [x]) => n + x, 0))), why: why.sort((a, b) => b[0] - a[0]).slice(0, 4).map(([, w]) => w) };
}
export const heat = (n: number) => (n >= 70 ? 'hot' : n >= 45 ? 'warm' : 'cold');
const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w);

function leads(s: State, ref?: ID): { did: string; text?: string; go?: Go } {
  const paid = new Set(s.invoices.filter((v) => v.status === 'paid').map((v) => v.contactId)), newest = [...s.contacts].filter((c) => !paid.has(c.id) && !c.tags.includes('team')).sort((x, y) => +isMade(y.id) - +isMade(x.id) || +new Date(y.createdAt) - +new Date(x.createdAt)).slice(0, 5), l = ref ? s.contacts.filter((c) => c.id === ref) : newest; if (!l.length) return { did: 'Looked, no new lead' };
  const done = l.map((c) => ({ id: c.id, ...scoreOf(s, c.id) })).sort((x, y) => y.n - x.n), best = done[0];
  for (const x of done) { const n = useStore.getState(), c = n.contacts.find((y) => y.id === x.id); if (!c) continue; n.updateContact(c.id, { tags: [...c.tags.filter((t) => !/^(hot|warm|cold)$/.test(t)), heat(x.n)], customFields: { ...c.customFields, 'Lead score': `${x.n} of 100` } }); if (ref) n.addContactNote(c.id, `Lead score ${x.n} of 100: ${x.why.join(', ')}.`); }
  useStore.getState().tell({ type: 'new_lead', title: `${nameOf(s, best.id)}: ${best.n} of 100`, body: cap(best.why.join(', ')), link: '/contacts' });
  return { did: ref ? `${nameOf(s, best.id)} is ${heat(best.n)}: ${best.n} of 100` : `Scored ${done.length} new leads, the best is ${nameOf(s, best.id)} with ${best.n}`, text: done.map((x) => `${x.n}  ${nameOf(s, x.id)}: ${x.why.join(', ')}.`).join('\n'), go: { path: '/contacts', focus: ['contact', best.id] } };
}
function week(s: State, k: number): { did: string; text?: string; go?: Go } {
  const services = s.products.filter((p) => p.kind === 'service'), l = services.length ? services : s.products, x = l[k % l.length], y = l[(k + 1) % l.length], p = post(x.name, (['warm', 'offer', 'short'] as const)[k % 3], s.account, s.products, k), m = mail(y.name, s.account, s.products, k), at = nowIso();
  s.addTo('written', { type: 'picture', for: 'post', ask: `A picture for ${x.name}`, text: x.name, at, ways: 1 }); s.addTo('written', { type: 'text', for: 'email', ask: `This week's email, about ${y.name}`, text: `${m.subject}\n\n${m.body}`, at, ways: 1 }); s.addTo('written', { type: 'text', for: 'post', ask: `This week's post, about ${x.name}`, text: p, at, ways: 1 });
  return { did: `A post about ${x.name}, an email about ${y.name} and a picture are ready`, text: `The post:\n${p}\n\nThe email:\n${m.subject}\n${m.body.split('\n\n')[1] ?? ''}`, go: { path: '/ai/content' } };
}
function report(s: State): { did: string; text?: string; go?: Go } {
  const says = ['How many new customers this month?', 'Where do my customers come from?', 'How did the last emails do?', 'What do they say about us?'].map((q) => answer(q, s)).filter((r) => r.topic).map((r) => r.say), out = s.posts.filter((x) => x.status !== 'draft' && +new Date(x.at) <= Date.now()).length, sent = s.campaigns.filter((x) => x.status === 'sent').length;
  s.tell({ type: 'task', title: 'Marketing performance report', body: says[0] ?? '', link: '/ai/managed' }); return { did: says[0] ?? 'The report is ready', text: [...says, `${out} posts and ${sent} emails and texts to many are out.`].join('\n'), go: { path: '/reporting' } };
}
/** Five new ones of the kind he named, else of the kind that's on his list the least. Really on the list under Prospecting. */
function finder(s: State, a: OfficeAgent): { did: string; text?: string; go?: Go } {
  const w = a.about.toLowerCase(), list = listOf(s), kind = KINDS.find((k) => w.includes(k.toLowerCase().slice(0, -2))) ?? buyers(s).sort((x, y) => list.filter((p) => p.kind === x).length - list.filter((p) => p.kind === y).length)[0], town = towns(s).find((t) => w.includes(t.toLowerCase())) ?? towns(s)[a.runs.length % Math.max(1, towns(s).length)] ?? s.account.town, l = find(kind, town, 5).map((p) => ({ p, r: reportOf(p) })).sort((x, y) => x.r.all - y.r.all); if (!l.length) return { did: `Looked for ${kind.toLowerCase()} around ${town}, nobody new` };
  s.tell({ type: 'new_lead', title: `${l.length} new prospects`, body: `${kind} around ${town}. The first one: ${l[0].p.name}.`, link: '/marketing/prospecting' });
  return { did: `Found ${l.length} ${kind.toLowerCase()} around ${town}, they stand under Prospecting`, text: `${l.map(({ p, r }) => { const weak = [...r.parts].sort((x, y) => x.n - y.n)[0]; return `${p.name}, ${p.phone}. ${r.all} out of 100. ${weak.line}`; }).join('\n')}\n\nWrite to ${l[0].p.name} first: ${hello(useStore.getState(), l[0].p)}`, go: { path: '/marketing/prospecting' } };
}
function rivals(s: State): { did: string; text?: string; go?: Go } {
  const l = othersOf(s), me = l.findIndex((x) => x.me), own = l[me], top = l.find((x) => !x.me), quick = l.filter((x) => !x.me).sort((x, y) => y.month - x.month)[0]; if (!top || !quick) return { did: 'There\'s nobody on the list of the others in town yet', go: { path: '/reputation?tab=others' } };
  const place = ['first', 'second', 'third', 'fourth', 'fifth'][me] ?? `number ${me + 1}`, need = own.month < quick.month ? `${quick.name} got ${quick.month} reviews in the last 30 days, you got ${own.month}. Ask ${Math.max(3, quick.month - own.month + 2)} happy customers this week, and you pass them.` : `Nobody got more reviews than you in the last 30 days: ${own.month}. Keep asking.`;
  s.tell({ type: 'task', title: 'Competitor watch', body: `You're ${place} of ${l.length} by stars.`, link: '/reputation?tab=others' }); return { did: `You're ${place} of ${l.length} in ${s.account.town} by stars`, text: `${l.map((x) => `${x.me ? 'You' : x.name}: ${x.stars} stars, ${x.n} reviews, ${x.month} in the last 30 days, ${x.back}% answered`).join('\n')}\n\n${need}`, go: { path: '/reputation?tab=others' } };
}
/** One run of it. ref: the customer it's about, when it started by one. */
export const runMore = (job: MoreJob, a: OfficeAgent, ref?: ID): { did: string; text?: string; go?: Go } => { const s = useStore.getState(); return job === 'leads' ? leads(s, ref) : job === 'find' ? finder(s, a) : job === 'rivals' ? rivals(s) : job === 'week' ? week(s, a.runs.length) : report(s); };
