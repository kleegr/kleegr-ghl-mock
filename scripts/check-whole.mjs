/**
 * Lane 7. Is a trade whole? Every page of Kleegr, every state a thing can be in: is there something of it, and enough? One line for each hole.
 * `T=staffing node scripts/check-whole.mjs` looks at one trade, MADE=shelf the ones on the shelf, MADE=1 the ones nobody prepared (lib/made.mjs), MADE="I fix clocks" that one, SAY=1 prints the numbers of every page side by side.
 */
import { load, ok, end } from './lib/load.mjs';
import { ODD, SAID } from './lib/made.mjs';
const only = process.env.T, say = !!process.env.SAY;
const m = await load(`import {setClock} from './src/data/clock.ts'; export * from './src/data/seed.ts'; export * from './src/data/industries/index.ts'; export {setClock}; export {putMade, madeOf} from './src/data/industries/made/now.ts'; export {whole} from './src/data/industries/made/pack.ts'; export {SHELF} from './src/data/industries/made/shelf.ts';`);
const base = new Date(2026, 11, 30, 11, 20); m.setClock(+base); const now = +base, DAY = 864e5, day = (iso) => Math.floor((+new Date(iso) - +new Date(2026, 11, 30)) / DAY);
const count = (l, f) => l.reduce((o, x) => { const k = String(f(x)); o[k] = (o[k] ?? 0) + 1; return o; }, {}), table = [];
const made = process.env.MADE === 'shelf' ? Object.keys(m.SHELF).map((k) => m.madeOf(`own-${k}`).industry) : process.env.MADE === '1' ? [...SAID, ...ODD].map((t) => Object.assign(m.putMade(m.whole({}, t)).industry, { said: t })) : process.env.MADE ? [m.putMade(m.whole({}, process.env.MADE)).industry] : undefined;
for (const x of (made ?? m.INDUSTRIES).filter((i) => !only || i.key === only)) {
  const d = m.generateDemoData(m.planOf(x)), n = {}, need = (page, what, has, least, more = '') => { n[`${page}: ${what}`] = has; ok(`${x.key}, ${page}: ${what} ${has}, needs ${least}`, has >= least, more); };
  const each = (page, l, f, states, least = 1) => { const c = count(l, f); for (const s of states) need(page, s, c[s] ?? 0, least); };
  // people
  need('Contacts', 'people', d.contacts.length, 40); need('Contacts', 'companies', d.companies.length, 4); need('Contacts', 'new in 30 days', d.contacts.filter((c) => day(c.createdAt) > -30).length, 6); need('Contacts', 'tags', new Set(d.contacts.flatMap((c) => c.tags)).size, 6); need('Contacts', 'sources', new Set(d.contacts.map((c) => c.source)).size, 4);
  // talks
  need('Conversations', 'talks', d.conversations.length, 12); each('Conversations', d.conversations, (c) => c.channel, ['sms', 'whatsapp', 'email', 'webchat']); need('Conversations', 'not read', d.conversations.filter((c) => c.unread).length, 3); need('Conversations', 'three or more messages', d.conversations.filter((c) => c.messageIds.length > 2).length, 8);
  // boards: something on every step
  for (const p of d.pipelines) { const c = count(d.opportunities.filter((o) => o.pipelineId === p.id), (o) => o.stageId), empty = p.stages.filter((s) => !c[s.id]).map((s) => s.name); n[`Board ${d.pipelines.indexOf(p) + 1}`] = d.opportunities.filter((o) => o.pipelineId === p.id).length; ok(`${x.key}, Opportunities: something on every step of "${p.name}"`, !empty.length, empty.join(', ')); }
  need('Opportunities', 'boards', d.pipelines.length, 2);
  // calendars: today, this week, behind him, and free hours
  const a = d.appointments.filter((y) => !y.blocked); need('Calendars', 'calendars', d.calendars.length, 3); need('Calendars', 'today', a.filter((y) => day(y.startTime) === 0).length, 3); need('Calendars', 'next 7 days', a.filter((y) => day(y.startTime) > 0 && day(y.startTime) <= 7).length, 7); need('Calendars', 'the week after', a.filter((y) => day(y.startTime) > 7 && day(y.startTime) <= 14).length, 2); need('Calendars', 'last 30 days', a.filter((y) => day(y.startTime) < 0 && day(y.startTime) >= -30).length, 8);
  each('Calendars', a, (y) => y.status, ['confirmed', 'showed', 'no_show', 'cancelled']); each('Calendars', d.calendars, (c) => c.id, d.calendars.map((c) => c.id), 1); for (const c of d.calendars) { const k = a.filter((y) => y.calendarId === c.id).length; if (!k) ok(`${x.key}, Calendars: something on "${c.name}"`, false); }
  // money
  each('Invoices', d.invoices, (v) => v.status, ['draft', 'sent', 'paid', 'overdue']); need('Invoices', 'overdue ', d.invoices.filter((v) => v.status === 'overdue').length, 3); need('Invoices', 'paid in 30 days', d.invoices.filter((v) => v.paidAt && day(v.paidAt) >= -30).length, 5); need('Invoices', 'every month', d.invoices.filter((v) => v.recurring ?? v.monthly ?? v.schedule).length, 1);
  need('Payments', 'months with money in', new Set(d.invoices.filter((v) => v.paidAt).map((v) => v.paidAt.slice(0, 7))).size, 6); each('Estimates', d.estimates, (v) => v.status, ['draft', 'sent', 'accepted', 'declined', 'invoiced']); need('Products', 'products', d.products.length, 6); need('Coupons', 'coupons', d.coupons.length, 1); each('Documents', d.papers, (v) => v.status, ['draft', 'waiting', 'completed']);
  // work
  each('Tickets', d.tickets, (t) => t.stage, ['open', 'progress', 'hold', 'resolved']); each('Tasks', d.tasks, (t) => t.column, ['todo', 'doing', 'done']); need('Tasks', 'late', d.tasks.filter((t) => t.column !== 'done' && t.dueDate && day(t.dueDate) < 0).length, 1); need('Tasks', 'projects', d.projects.length, 2); need('Tasks', 'of each project', Math.min(...d.projects.map((p) => d.tasks.filter((t) => t.projectId === p.id).length)), 1);
  // by itself
  need('Automations', 'on', d.workflows.filter((w) => w.status === 'published').length, 8); need('Automations', 'off', d.workflows.filter((w) => w.status === 'draft').length, 1); need('Automations', 'on, without a customer in it', -d.workflows.filter((w) => w.status === 'published' && !d.runs.some((r) => r.workflowId === w.id)).length, 0, d.workflows.filter((w) => w.status === 'published' && !d.runs.some((r) => r.workflowId === w.id)).map((w) => w.name).join(', ')); need('Automations', 'runs', d.runs.length, 20);
  // people find him
  need('Forms', 'forms', d.forms.length, 2); need('Forms', 'answers in the emptiest', Math.min(...d.forms.map((f) => f.rows?.length ?? f.answers?.length ?? d.sent?.filter?.((s) => s.formId === f.id).length ?? 0)), 2); need('Sites', 'pages', d.pages.length, 2); need('Reviews', 'reviews', d.reviews.length, 6); need('Reviews', 'one that isn\'t happy', d.reviews.filter((r) => r.rating < 4).length, 1); need('Reviews', 'without an answer', d.reviews.filter((r) => !r.reply && !r.response).length, 1); each('Review requests', d.reviewRequests, (r) => r.status, ['sent', 'opened', 'reviewed']);
  each('Campaigns', d.campaigns, (c) => c.status, ['sent', 'scheduled', 'draft']); each('Campaigns', d.campaigns, (c) => c.type ?? c.how ?? c.channel, ['email', 'sms']); need('WhatsApp', 'statuses', d.statuses.length, 3);
  // phone and AI
  each('Phone', d.calls, (c) => (c.voicemailTranscript ? 'voicemail' : c.by === 'ai' || c.ai ? 'ai' : c.direction === 'outbound' ? 'outbound' : c.status === 'missed' || c.outcome === 'missed' ? 'missed' : 'inbound'), ['voicemail', 'ai', 'outbound', 'inbound']); need('Phone', 'calls', d.calls.length, 8);
  need('AI', 'knowledge', d.knowledge.length, 1); need('AI', 'questions it couldn\'t answer', d.gaps.length, 1); need('AI', 'talks it had', d.sessions.length, 4); need('Own lists', 'lists', d.lists.length, 3); need('Own lists', 'lines in the emptiest', Math.min(...d.lists.map((l) => l.rows.length)), 3, d.lists.map((l) => `${l.many} ${l.rows.length}`).join(', '));
  need('Field', 'jobs', d.jobs.length, x.away.includes('field') ? 0 : 5); need('Bell', 'new', d.notifications.length, 4);
  table.push([x.key, n]);
}
if (say) { const rows = [...new Set(table.flatMap(([, n]) => Object.keys(n)))].filter((r) => !/cal_|calendar_/.test(r)); console.log(''.padEnd(44) + table.map(([k]) => k.slice(0, 8).padStart(9)).join('')); for (const r of rows) console.log(r.slice(0, 43).padEnd(44) + table.map(([, n]) => String(n[r] ?? '').padStart(9)).join('')); }
end('every page of every trade');
