/** What he made or switches on: rules, agents, forms, pages, his own lists, posts, campaigns, reviews, files. */
import type { Campaign, ChatAgent, FormDef, Knowledge, ListRow, OwnList, Review, SitePage, Snippet, Workflow } from '@/types';
import type { Ctx, Store } from '@/assistant/types';
import type { Thing } from '../types';
import { allSteps } from '@/data/rules';
import { out, put, twin } from './put';

type Lists = Parameters<typeof put>[1];
/** The usual shape: a name, a list in the store, maybe a switch. */
const simple = (key: string, says: RegExp, one: string, many: string, page: string, list: Lists, title: string, more: Partial<Thing> = {}, on?: [string, unknown, unknown]): Thing => ({
  key, says, one, many, page, rows: (c) => c.store()[list] as unknown[], title: (r) => String(r[title] ?? ''),
  fields: [{ name: title === 'name' ? 'name' : title, says: /\b(name|title)\b/, kind: 'words', get: (r) => r[title], set: (r, v, c) => put(c, list, r.id, { [title]: String(v) }) }, ...(on ? [{ name: 'on', says: /\b(on|off)\b/, kind: 'yes' as const, get: (r: Record<string, unknown>) => r[on[0]] === on[1], set: (r: { id: string }, v: unknown, c: Ctx) => put(c, list, r.id, { [on[0]]: v ? on[1] : on[2] }) }] : [])],
  ...(on ? { states: [[/(?:switched |turned )?off|drafts?|asleep|paused/, (r) => r[on[0]] !== on[1]], [/(?:switched |turned )?on|running|published|live|active/, (r) => r[on[0]] === on[1]]] as Thing['states'] } : {}),
  copy: (r, n, c) => twin(c, list, r, { [title]: n || `${r[title]} (copy)` }), remove: (l, c) => out(c, list, l.map((r) => r.id)), ...more,
});
const rule = simple('rule', /\b(rules?|automations?|workflows?|flows?)\b/, 'automation', 'automations', '/automations', 'workflows', 'name', { when: (w: Workflow) => w.createdAt, states: [[/(?:switched |turned )?off|drafts?|asleep|sleeping|paused/, (w: Workflow) => w.status !== 'published'], [/(?:goes?|going|sent?|sends?) (?:something |anything )?(?:out )?to (?:my |the |our )?customers?|(?:text|write|message)s? (?:my |the |our )?customers?/, (w: Workflow) => allSteps(w.steps).some((x) => x.kind === 'sms' || x.kind === 'whatsapp' || x.kind === 'email')], [/(?:switched |turned )?on|running|published|live|active/, (w: Workflow) => w.status === 'published']], text: (w: Workflow) => `${w.explanation ?? ''} ${w.trigger}`, copy: (w: Workflow, n, c) => { const x = c.store().copyWorkflow(w.id); if (x && n) c.store().updateWorkflow(x.id, { name: n }); return x; }, remove: (l, c) => l.forEach((w) => c.store().removeWorkflow(w.id)) }, ['status', 'published', 'draft']);
const agent = simple('agent', /\b(agents?|bots?|assistants?)\b/, 'agent', 'agents', '/ai/conversation?tab=agents', 'chatAgents', 'name', { rows: (c) => c.store().chatAgents as ChatAgent[], text: (a) => JSON.stringify(a.channels ?? '') });
const office = simple('office', /\b(office jobs?|jobs? of the ai|ai jobs?)\b/, 'office job', 'office jobs', '/ai/managed', 'officeAgents', 'name', { text: (a) => a.about }, ['on', true, false]);
const form = simple('form', /\b(forms?|sign.?ups?|surveys?)\b/, 'form', 'forms', '/sites?tab=forms', 'forms', 'name', { text: (f: FormDef) => f.fields.map((x) => x.name).join(' ') });
const site = simple('page', /\b(pages?|web ?sites?|sites?|landing pages?|funnels?)\b/, 'page', 'pages', '/sites?tab=websites', 'pages', 'name', { text: (p: SitePage) => p.slug }, ['published', true, false]);
const campaign = simple('campaign', /\b(campaigns?|news ?letters?|blasts?|broadcasts?)\b/, 'campaign', 'campaigns', '/marketing/email?tab=emails', 'campaigns', 'name', { when: (x: Campaign) => x.sentAt ?? x.sendAt, states: [[/sent|out/, (x) => x.status === 'sent'], [/planned|scheduled/, (x) => x.status === 'scheduled'], [/drafts?/, (x) => x.status === 'draft']] });
const post = simple('post', /\b(posts?)\b/, 'post', 'posts', '/marketing/email?tab=social', 'posts', 'text', { when: (p) => p.at, states: [[/planned|scheduled/, (p) => p.status === 'planned'], [/drafts?/, (p) => p.status === 'draft'], [/posted|out|published/, (p) => p.status === 'posted' || p.status === 'out']] });
const ad = simple('ad', /\b(ads?|adverts?|advertisements?)\b/, 'ad', 'ads', '/marketing/email?tab=ads', 'ads', 'name', { text: (a) => a.place, amount: (a) => a.budget }, ['on', true, false]);
const answer = simple('answer', /\b(ready answers?|snippets?|templates?)\b/, 'ready answer', 'ready answers', '/marketing/email?tab=snippets', 'snippets', 'name', { text: (x: Snippet) => x.body });
const fact = simple('fact', /\b(knowledge|facts?|answers? it knows|questions? it knows)\b/, 'answer it knows', 'answers it knows', '/ai/knowledge', 'knowledge', 'q', { text: (k: Knowledge) => k.a });
const file = simple('file', /\b(files?|pictures?|photos?|images?)\b/, 'file', 'files', '/media', 'files' as Lists, 'name', { text: (f) => f.folder, when: (f) => f.at });
const doc = simple('doc', /\b(docs?|how.?tos?|procedures?|sops?)\b/, 'page of the handbook', 'pages of the handbook', '/productivity?tab=docs', 'docs' as Lists, 'title', { text: (d) => d.body, when: (d) => d.updatedAt });
const course = simple('course', /\bcourses?\b/, 'course', 'courses', '/memberships?tab=courses', 'courses' as Lists, 'name');
const event = simple('event', /\bevents?\b/, 'event', 'events', '/memberships?tab=events', 'events' as Lists, 'name', { when: (e) => e.at ?? e.start });
const report = simple('report', /\breports?\b/, 'report', 'reports', '/reporting', 'reports' as Lists, 'name');
const link = simple('link', /\b(links?|trigger links?)\b/, 'link', 'links', '/marketing/email?tab=trigger-links', 'links' as Lists, 'name', { text: (l) => l.to });
const review: Thing = {
  key: 'review', says: /\b(reviews?|ratings?)\b/, one: 'review', many: 'reviews', page: '/reputation', rows: (c) => c.store().reviews, title: (r: Review) => `${r.author}, ${r.rating} stars`, text: (r: Review) => `${r.text} ${r.source}`, when: (r) => r.createdAt, amount: (r) => r.rating,
  states: [[/bad|angry|low|not happy|unhappy/, (r) => r.rating <= 3], [/good|happy|nice/, (r) => r.rating >= 4], [/without an answer|not answered(?: yet)?|unanswered|open|waiting/, (r) => !r.replied], [/answered/, (r) => r.replied], ...['one', 'two', 'three', 'four', 'five'].map((w, i): [RegExp, (r: Review) => boolean] => [new RegExp(`(?:with )?(?:${w}|${i + 1})[- ]?stars?`), (r) => r.rating === i + 1])],
  fields: [{ name: 'answer', says: /\b(answer|reply|words)\b/, kind: 'words', get: (r) => r.replyText, set: (r, v, c) => put(c, 'reviews', r.id, { replied: !!String(v).trim(), replyText: String(v).trim() || undefined }) }], remove: (l, c) => out(c, 'reviews', l.map((r) => r.id)),
};
/** His own lists: the list itself, and the lines in the one that's open or named. */
export const listMeant = (words: string, s: Store): OwnList | undefined => { const w = words.toLowerCase(); return s.lists.find((l) => [l.many, l.one].some((n) => n && new RegExp(`(?<![\\w])${n.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w])`).test(w))); };
const own: Thing = { key: 'list', says: /\blists?\b/, one: 'list', many: 'lists', page: '/', rows: (c) => c.store().lists, title: (l: OwnList) => l.many, fields: [{ name: 'name', says: /\bname\b/, kind: 'words', get: (l) => l.many, set: (l, v, c) => put(c, 'lists', l.id, { many: String(v) }) }], remove: (l, c) => l.forEach((x) => c.store().removeList(x.id)) };
const line: Thing = {
  key: 'line', says: /\b(lines?|rows?|entries|entry)\b/, one: 'line', many: 'lines', page: '/', rows: (c) => c.store().lists.flatMap((l) => l.rows), title: (r: ListRow, c) => { const l = c.store().lists.find((x) => x.rows.some((y) => y.id === r.id)); const v = l && r.values[l.fields[0].id], p = c.store().contacts.find((x) => x.id === v); return p ? `${p.firstName} ${p.lastName}`.trim() : String(v ?? ''); }, text: (r: ListRow, c) => { const s = c.store(); return Object.values(r.values).map((v) => { const p = s.contacts.find((x) => x.id === v); return p ? `${p.firstName} ${p.lastName}` : String(v); }).join(' '); }, when: (r) => r.createdAt,
  remove: (l, c) => l.forEach((r) => { const x = c.store().lists.find((y) => y.rows.some((z) => z.id === r.id)); if (x) c.store().removeRow(x.id, r.id); }),
};
export const things: Thing[] = [rule, agent, office, form, site, campaign, post, ad, answer, fact, file, doc, course, event, report, link, review, own, line];
