/**
 * Makes a whole account out of one business plan (business.ts). The same plan always gives the
 * same account, and record number 7 stays record number 7 when the plan changes, so what a
 * visitor sees changes in place, line by line.
 *
 * Everything is made up. Nothing stands on a Friday afternoon or a Saturday.
 */
import { anyTown, NOWHERE } from './general';
import { withSite } from './more/field';
import { settingsData } from './settings';
import type { Calendar } from '@/types';
import type {
  Account, AgentSession, Appointment, Call, Campaign, ChatAgent, Company, Contact, Conversation, DemoData, Estimate, FieldRequest, FormDef,
  Gap, Invoice, InvoiceLineItem, Job, JobLine, Message, Notification, Opportunity, OwnList, Paper, Pipeline, Product, Project, Review, ReviewRequest,
  Run, SitePage, Step, Task, Ticket, TimeEntry, Trigger, TriggerKind, User, Visit, VisitStatus, VoiceAgent, Workflow,
} from '@/types';
import { completePlan, HOME_PLAN, signUpFor, type BusinessPlan, type PlanRule } from './business';
import { dress, wantsOf } from './industries/dress';
import { addDays, at, beforeRest, DAY, dayEnd, HOUR, isOpen, MIN, OPEN, overRest, startOfDay, weekday, workday } from './hours';
import { officeData } from './office';
import { ALL_PEOPLE, COLORS, COMPANIES, PEOPLE, SOURCES, STREETS, TOWNS } from './people';
import { chance, int, pick, roll } from './rand';
import { phoneData } from '@/store/phone';
import { withWhatsApp } from './whatsapp';
import { STEP_LABEL, stepsOf, triggerFromWords, pastRuns } from './rules';
import { withTalks } from './aiTalks';
import { mailOf, siteOf, workMailOf } from './addresses';
import { isFresh } from './which';
import { thanks } from '@/modules/office/write';
import { withOrders } from '@/modules/payments/lib/made';

const iso = (t: number) => new Date(t).toISOString();
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const sum = (l: InvoiceLineItem[]) => Math.round(l.reduce((t, x) => t + x.qty * x.unitPrice, 0) * 100) / 100;
const usd = (n: number) => '$' + n.toLocaleString('en-US');

/** Quiet times most owners here want: Sunday to Thursday until 6, Friday until 1. */
export const QUIET = OPEN;

export function makeAccount(p: BusinessPlan): Account {
  const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'mybusiness', t = TOWNS.find((x) => x[0] === p.town) ?? [p.town, p.town === NOWHERE ? '' : '10977', 52, 50];
  return {
    name: p.name, owner: p.owner, trade: anyTown(p.trade, p.town), logoText: p.name.split(/\s+/).filter((w) => /^[A-Z0-9]/i.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase(),
    phone: '(845) 555-0100', email: `office@${siteOf(p.name)}`, website: `www.${siteOf(p.name)}`, street: p.town === NOWHERE ? 'Your street' : '20 Union Road', town: String(t[0]), state: p.town === NOWHERE ? '' : 'NY', zip: String(t[1]), hours: OPEN, timezone: 'America/New_York', color: p.color, work: p.work,
  };
}

export function generateDemoData(plan: Partial<BusinessPlan> = HOME_PLAN): DemoData {
  const p = plan === HOME_PLAN ? HOME_PLAN : completePlan(plan), now = Date.now(), today = startOfDay(now), account = makeAccount(p);
  const past = (key: string, from: number, to: number) => iso(Math.min(now - 5 * MIN, weekday(at(addDays(today, -int(key, from, to)), int(key + 't', 545, 1070)))));

  // ── the team ──────────────────────────────────────────────────────────
  const users: User[] = [
    { id: 'u_me', name: p.owner, email: account.email, avatarColor: '#344054', role: 'admin', phone: account.phone, isCurrentUser: true, title: 'Owner', status: 'active', home: { x: 52, y: 50 } },
    ...p.staff.map((s, i): User => ({ id: `u_${i + 2}`, name: s.name, email: workMailOf(s.name, p.name), avatarColor: COLORS[(i + 7) % 8 === 7 && !s.field ? 3 : i % 8], role: 'user', phone: `(845) 555-01${10 + i}`, title: s.title, status: 'active', field: s.field, home: [{ x: 40, y: 46 }, { x: 58, y: 40 }, { x: 46, y: 64 }, { x: 64, y: 56 }][i % 4], sees: s.sees ?? (s.field ? 'no-money' : 'all') })),
  ];
  const field = users.filter((u) => u.field), office = users.filter((u) => !u.field);
  field.forEach((u, i) => { u.avatarColor = COLORS[i % COLORS.length]; });

  // ── services and products ────────────────────────────────────────────
  const products: Product[] = [
    ...p.services.map((s, i): Product => ({ id: `prod_${i + 1}`, name: s.name, price: s.price, type: 'one_time', kind: 'service', minutes: s.minutes, category: s.category ?? 'Services', about: s.about, color: COLORS[i % COLORS.length], createdAt: past(`pr${i}`, 60, 300) })),
    ...p.products.map((s, i): Product => ({ id: `prod_p${i + 1}`, name: s.name, price: s.price, type: /month|every|plan/i.test(`${s.name} ${s.about ?? ''}`) ? 'recurring' : 'one_time', kind: 'product', about: s.about, category: 'Products', createdAt: past(`pp${i}`, 30, 200) })),
  ];
  const S = products.filter((x) => x.kind === 'service'), svc = (i: number) => S[i % S.length], paid = S.filter((x) => x.price > 0), sold = (i: number) => (paid.length ? paid : S)[i % (paid.length || S.length)];

  // ── customers ─────────────────────────────────────────────────────────
  const companies: Company[] = COMPANIES.map(([name, industry], i) => ({ id: `co_${i + 1}`, name, industry, website: `https://${siteOf(name)}`, phone: `(${[845, 201][i % 2]}) 555-01${70 + i}`, street: `${int(`cs${i}`, 12, 340)} ${pick(`ca${i}`, STREETS)}`, town: TOWNS[i % TOWNS.length][0], zip: TOWNS[i % TOWNS.length][1], state: 'NY', contactIds: [], createdAt: past(`co${i}`, 120, 700) }));
  const TAGS = ['regular', 'new', 'vip', 'referred', 'price sent', 'quiet'];
  const contacts: Contact[] = (p.size === 'big' ? ALL_PEOPLE : PEOPLE).map(([firstName, lastName], i) => {
    const id = `c_${i + 1}`, town = TOWNS[int(`tw${i}`, 0, TOWNS.length - 1)], co = i % 5 === 3 ? companies[(i * 3) % companies.length] : undefined, made = i < 6 ? int(`cr${i}`, 0, 6) : int(`cr${i}`, 7, 420), createdAt = iso(Math.min(now - 40 * MIN, weekday(at(addDays(today, -made), int(`ct${i}`, 545, 1070)))));
    co?.contactIds.push(id);
    return {
      id, firstName, lastName, email: mailOf(`${firstName} ${lastName}`), phone: `(${(i < PEOPLE.length ? [845, 845, 718, 845, 347, 929] : [914, 732, 973, 201, 516, 631])[i % 6]}) 555-01${String(20 + ((i * 7) % 79)).padStart(2, '0')}`, companyId: co?.id, tags: made < 7 ? ['new'] : Array.from(new Set([pick(`tg${i}`, TAGS.filter((t) => t !== 'new')), ...(chance(`tg2${i}`, 0.3) ? ['regular'] : [])])),
      source: pick(`so${i}`, SOURCES), ownerId: pick(`ow${i}`, office).id, dnd: i === 28, createdAt, lastActivityAt: iso(Math.min(now - 10 * MIN, Math.max(+new Date(createdAt), +new Date(past(`la${i}`, 0, i % 7 === 5 ? 380 : 60))))),
      customFields: {}, street: `${int(`st${i}`, 2, 148)} ${pick(`sn${i}`, STREETS)}`, town: town[0], zip: town[1], spot: { x: town[2] + int(`sx${i}`, -5, 5), y: town[3] + int(`sy${i}`, -5, 5) },
      notes: chance(`nt${i}`, 0.3) ? [{ id: `note_${id}`, body: pick(`nb${i}`, ['Call only after 10.', 'Prefers a text, not a call.', 'Side door. The bell is broken.', 'Ask for a price in writing first.', 'Came through a neighbor.']), at: past(`na${i}`, 3, 90), by: office[1]?.id ?? 'u_me' }] : [],
    };
  });
  const C = (i: number) => contacts[((i % contacts.length) + contacts.length) % contacts.length];

  // ── the inbox ─────────────────────────────────────────────────────────
  const conversations: Conversation[] = [], messages: Message[] = [];
  p.chats.slice(0, p.size === 'big' ? 24 : 14).forEach((chat, i) => {
    const id = `conv_${i + 1}`, contact = C(i), channel = chat.channel ?? (['sms', 'whatsapp', 'email', 'webchat'] as const)[i % 4], end = i < 3 ? now - (12 + i * 47) * MIN : +new Date(past(`cv${i}`, 0, Math.min(9, i))), last = weekday(end), words = chat.words.filter(Boolean), agent = channel === 'webchat';
    let t = last - words.length * 9 * MIN; const ids: string[] = [];
    words.forEach((body, k) => {
      const mid = `msg_${id}_${k}`, out = k % 2 === 1; t = k === words.length - 1 ? last : t + int(`mm${i}${k}`, 2, 12) * MIN;
      messages.push({ id: mid, conversationId: id, direction: out ? 'outbound' : 'inbound', channel, subject: channel === 'email' ? `${k ? 'Re: ' : ''}${chat.subject ?? 'A question'}` : undefined, body, createdAt: iso(Math.min(t, last)), status: out ? (k < words.length - 2 ? 'read' : 'delivered') : undefined, ...(out ? (agent ? { auto: 'Front desk' } : { by: pick(`mb${i}`, office).id }) : {}) });
      ids.push(mid);
    });
    conversations.push({ id, contactId: contact.id, channel, unread: words.length % 2 === 1, starred: i === 1 || i === 6, lastMessageAt: iso(last), assignedTo: pick(`ca${i}`, office).id, messageIds: ids });
  });
  conversations.sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt));

  // ── the boards ────────────────────────────────────────────────────────
  const steps = p.board.steps, pipelines: Pipeline[] = [
    { id: 'pipe_sales', name: p.board.name, stages: steps.map((name, order) => ({ id: `st_1_${order}`, name, order })) },
    { id: 'pipe_back', name: 'Bring them back', stages: ['Quiet for a year', 'Wrote to them', 'Answered', 'Won', 'Lost'].map((name, order) => ({ id: `st_2_${order}`, name, order })) },
  ];
  const opportunities: Opportunity[] = [];
  const deal = (n: number, pipe: Pipeline, step: number, contact: Contact, what: string, amount: number) => {
    const all = pipe.stages.length, status = step === all - 2 ? 'won' : step === all - 1 ? 'lost' : 'open', created = +new Date(past(`oc${n}`, 2 + step * 3, 12 + step * 9)), touched = Math.max(created, +new Date(past(`ou${n}`, 0, status === 'open' ? 9 : 30)));
    opportunities.push({
      id: `opp_${n + 1}`, name: `${contact.firstName} ${contact.lastName}, ${low(what)}`, contactId: contact.id, businessName: companies.find((c) => c.id === contact.companyId)?.name, pipelineId: pipe.id, stageId: pipe.stages[step].id, monetaryValue: amount, status, ownerId: pick(`oo${n}`, office).id, followers: [], source: contact.source, tags: chance(`ot${n}`, 0.3) ? ['in a hurry'] : [],
      activity: { calls: int(`o1${n}`, 0, 3), sms: int(`o2${n}`, 0, 5), emails: int(`o3${n}`, 0, 3), notes: int(`o4${n}`, 0, 2), tasks: int(`o5${n}`, 0, 1), appointments: step ? 1 : 0 }, lastActivityAt: iso(touched), createdBy: chance(`ob${n}`, 0.4) ? 'By itself' : pick(`od${n}`, office).name, createdAt: iso(created), updatedAt: iso(touched),
    });
  };
  const main = pipelines[0], n = main.stages.length, spread = Array.from({ length: 22 }, (_, i) => (i < 4 ? n - 2 : i < 6 ? n - 1 : (i - 6) % (n - 2)));
  spread.forEach((step, i) => {
    const own = p.deals[i], s = sold(int(`os${i}`, 0, 30)), q = own ? undefined : s, st = own?.step ? Math.min(n, Math.max(1, own.step)) - 1 : step;
    deal(i, main, st, C(i * 2 + 1), own?.what ?? q!.name, own?.amount ?? q!.price * (q!.price < 60 ? 5 : 1));
  });
  [0, 0, 1, 1, 2, 3].forEach((step, i) => deal(22 + i, pipelines[1], step, C(i * 7 + 5), sold(i).name, sold(i).price));

  let late = 0; opportunities.filter((o) => o.status === 'open').forEach((o, i) => { if (i % 4 === 3) return; const past = i % 5 === 1 && late++ < 4; o.nextFollowUpAt = iso(at(workday(past ? -1 - (i % 3) : 1 + int(`nf${i}`, 0, 24), now), 600)); });

  // ── the calendar ──────────────────────────────────────────────────────
  const calendars = p.calendars.slice(0, 4).map((name, i) => ({ id: ['cal_discovery', 'cal_demo', 'cal_consult', 'cal_4'][i], name, color: ['#039be5', '#7b61ff', '#0e9384', '#c4320a'][i] }));
  const appointments: Appointment[] = [], HOURS = [600, 690, 840, 930, 1020], taken = new Set<string>();
  for (let i = 0; i < 26; i++) {
    const day = workday(i < 8 ? -(i % 5) - 1 : i < 12 ? 0 : 1 + ((i - 12) % 8), now), fri = new Date(day).getDay() === 5, who = i % 3 === 2 && office[1] ? office[1] : users[0]; let m = HOURS[(i * 2 + (i > 11 ? 1 : 0)) % HOURS.length]; if (fri) m = [570, 660, 720][i % 3];
    let key = `${day}-${who.id}-${m}`, k = 0; while (taken.has(key) && k++ < 6) { m = fri ? [570, 630, 690, 735][k % 4] : HOURS[k % HOURS.length]; key = `${day}-${who.id}-${m}`; } if (taken.has(key)) continue; taken.add(key);
    const contact = C(i * 3 + 2), start = at(day, m), s = svc(i % 3 ? 0 : i), len = Math.min(60, Math.max(30, s.minutes ?? 45)), done = start < now;
    appointments.push({ id: `appt_${i + 1}`, calendarId: calendars[i % Math.max(1, calendars.length - 1)].id, contactId: contact.id, title: p.visits[i % Math.max(1, p.visits.length)] || s.name, startTime: iso(start), endTime: iso(start + len * MIN), status: done ? (i % 7 === 3 ? 'no_show' : i % 9 === 5 ? 'cancelled' : 'showed') : 'confirmed', location: `${contact.street}, ${contact.town}`, userId: who.id, createdAt: iso(Math.min(now - HOUR, start - int(`ap${i}`, 1, 9) * DAY)) });
  }
  for (let i = 0; i < 30; i++) {
    const day = workday(-6 - Math.floor(i * 0.7), now), fri = new Date(day).getDay() === 5, who = i % 3 === 2 && office[1] ? office[1] : users[0], m = fri ? [570, 660, 720][i % 3] : HOURS[(i * 3 + 1) % HOURS.length], key = `${day}-${who.id}-${m}`; if (taken.has(key)) continue; taken.add(key);
    const contact = C(i * 5 + 4), start = at(day, m), s = svc(i), len = Math.min(60, Math.max(30, s.minutes ?? 45));
    appointments.push({ id: `appt_old_${i + 1}`, calendarId: calendars[i % Math.max(1, calendars.length - 1)].id, contactId: contact.id, title: p.visits[i % Math.max(1, p.visits.length)] || s.name, startTime: iso(start), endTime: iso(start + len * MIN), status: i % 9 === 4 ? 'no_show' : i % 11 === 7 ? 'cancelled' : 'showed', location: `${contact.street}, ${contact.town}`, userId: who.id, createdAt: iso(weekday(start - int(`ao${i}`, 2, 9) * DAY)) });
  }
  appointments.forEach((a) => { const own = calendars.find((c) => c.name.toLowerCase() === a.title.toLowerCase()); if (own) a.calendarId = own.id; });
  appointments.sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime));

  // ── field services: request, job, visit, bill ─────────────────────────
  const jobs: Job[] = [], visits: Visit[] = [], timeEntries: TimeEntry[] = [], requests: FieldRequest[] = [], invoices: Invoice[] = [], estimates: Estimate[] = [];
  const CHECK = ['Took a picture before', 'Work done and tried out', 'Place left clean', 'Told the customer what was done'];
  const pad = (x: number) => String(x).padStart(6, '0'), jobLine = (s: Product, k: string, qty = 1): JobLine => ({ id: `jl_${k}`, productId: s.id, name: s.name, kind: s.kind ?? 'service', qty, rate: s.price });
  let jn = 0, vn = 0, inv = 1000;
  const newJob = (contact: Contact, lines: Product[], created: number, extra: Partial<Job> = {}): Job => { const k = ++jn, j: Job = { id: `job_${k}`, number: `JOB-${pad(k)}`, title: lines[0].name, contactId: contact.id, lines: lines.map((s, i) => jobLine(s, `${k}_${i}`)), createdAt: iso(weekday(created)), createdBy: office[1]?.id ?? 'u_me', notes: [], invoiceIds: [], ...extra }; jobs.push(j); return j; };
  const newVisit = (j: Job, u: User, start: number, minutes: number, status: VisitStatus) => { const k = ++vn; visits.push({ id: `vis_${k}`, jobId: j.id, title: j.title, start: iso(start), end: iso(start + minutes * MIN), userIds: [u.id], status, notes: [], checklist: CHECK.map((title, i) => ({ id: `ck_${k}_${i}`, title, done: status === 'completed' || (status === 'checkedin' && i === 0), must: i === 1 })) }); if (status === 'completed' || status === 'checkedin') timeEntries.push({ id: `te_${k}`, visitId: `vis_${k}`, userId: u.id, start: iso(start + int(`te${k}`, -4, 6) * MIN), end: status === 'completed' ? iso(start + (minutes + int(`tf${k}`, -12, 14)) * MIN) : undefined }); };
  const last = workday(-1, now), paidOn = (issued: number, k: string) => { const t = weekday(at(addDays(issued, int(k, 0, 9)), int(`${k}m`, 545, 1050))); return t < now - 20 * MIN && t > issued ? t : issued < last ? at(last, int(`${k}l`, 560, 730)) : Math.min(now - 7 * MIN, issued + int(`${k}s`, 15, 50) * MIN); };
  const newInvoice = (contact: Contact, items: InvoiceLineItem[], status: Invoice['status'], issued: number, extra: Partial<Invoice> = {}): Invoice => { const total = sum(items), v: Invoice = { id: `inv_${++inv - 1000}`, number: `INV-${inv}`, name: items[0].name, contactId: contact.id, status, issuedAt: iso(issued), dueAt: iso(overRest(issued + 14 * DAY)), lineItems: items, subtotal: total, tax: 0, total, ...(status === 'draft' ? {} : { sentAt: iso(issued + 20 * MIN) }), ...(status === 'paid' ? { paidAt: iso(paidOn(issued, `pd${inv}`)), paidBy: pick(`pw${inv}`, ['card', 'card', 'check', 'bank'] as const) } : {}), ...extra }; invoices.push(v); return v; };
  const asItems = (j: Job): InvoiceLineItem[] => j.lines.map((l) => ({ productId: l.productId ?? '', name: l.name, qty: l.qty, unitPrice: l.rate }));
  const SLOT = [540, 675, 810, 930], FRI = [540, 660], KNOW = ['Third floor, the bell at the side.', 'Park on the street, the driveway is new.', 'Call when you leave, somebody has to open.', 'Go in through the back, the front door sticks.'];
  if (field.length) {
    let c = 0;
    for (let d = -4; d <= 5; d++) {
      const day = workday(d, now), fri = new Date(day).getDay() === 5;
      field.forEach((u, ui) => {
        const slots = fri ? FRI : SLOT; let free = slots[0];
        slots.forEach((m, k) => {
          if (d !== 0 && roll(`fs${d}${ui}${k}`) > (d < 0 ? 0.55 : d < 3 ? 0.62 : 0.35)) return; if (d === 0 && k === 3 && ui !== 1) return; if (m < free) return;
          const s = svc(int(`fv${d}${ui}${k}`, 0, 5) + (S.length > 5 && ui ? ui : 0)), room = (fri ? 780 : 1080) - m, minutes = Math.min(room, fri ? 100 : 180, Math.max(45, s.minutes ?? 60)), start = at(day, m), end = start + minutes * MIN; free = m + minutes + 15;
          const status: VisitStatus = end < now ? (d < 0 && roll(`ns${d}${ui}${k}`) > 0.94 ? 'noshow' : 'completed') : start - 20 * MIN < now && now < start ? 'onway' : start <= now ? 'checkedin' : 'pending';
          const contact = C(10 + c++ * 3), extra = products.find((x) => x.kind === 'product' && x.type === 'one_time'), j = newJob(contact, [s, ...(extra && c % 4 === 1 ? [extra] : [])], Math.min(start - int(`jc${c}`, 1, 6) * DAY, now - (3 + c * 5) * HOUR));
          if (c % 2) j.notes.push({ id: `jn_f${c}`, body: KNOW[((c - 1) / 2) % KNOW.length], at: j.createdAt, by: j.createdBy }); // what the worker has to know
          newVisit(j, u, start, minutes, status);
          if (status === 'completed' && sum(asItems(j)) > 0 && d < -1) { const v = newInvoice(contact, asItems(j), c % 6 === 0 ? 'overdue' : c % 4 === 0 ? 'sent' : 'paid', end + 10 * MIN, { jobId: j.id, ...(c % 6 === 0 ? { dueAt: iso(beforeRest(end + DAY)) } : {}) }); j.invoiceIds.push(v.id); j.closed = true; }
          if (status === 'completed' && sum(asItems(j)) === 0) j.closed = true;
        });
      });
    }
    newJob(C(8), [sold(sold.length + 6)], now - 2 * DAY); newJob(C(16), [svc(1)], now - DAY); newJob(C(21), [svc(4)], now - 6 * DAY, { action: 'The part is here. Call to set a day.' });
  }
  [['new', 'It started yesterday. Mornings are best.', 'Website'], ['new', 'Two of them, if there\'s a better price for two.', 'Google'], ['scheduled', 'Come and look first, please.', 'Phone'], ['action', 'Asked for a weekday after 4.', 'Website'], ['converted', 'As soon as possible.', 'Referral'], ['archived', 'Only wanted a price over the phone.', 'Facebook']].forEach(([status, about, from], i) => {
    const s = svc(i + 1), c = C(i * 4 + 3); requests.push({ id: `req_${i + 1}`, number: `REQ-${pad(i + 1)}`, title: s.name, contactId: c.id, about, status: status as FieldRequest['status'], createdAt: i < 2 ? iso(weekday(now - (50 + i * 190) * MIN)) : past(`rq${i}`, 1, 12), serviceIds: [s.id], from, reason: status === 'archived' ? 'Went with somebody else' : undefined, jobId: status === 'converted' ? jobs[0]?.id : undefined });
  });

  // ── money ─────────────────────────────────────────────────────────────
  const item = (s: Product, qty = 1): InvoiceLineItem => ({ productId: s.id, name: s.name, qty, unitPrice: s.price });
  (['paid', 'sent', 'overdue', 'draft', 'paid', 'paid', 'sent', 'overdue', 'draft', 'paid'] as const).forEach((status, i) => newInvoice(C(i * 5 + 1), [item(sold(i * 2 + 1)), ...(i % 3 === 0 ? [item(sold(i + 2))] : [])], status, +new Date(status === 'overdue' ? past(`iv${i}`, 24, 48) : status === 'paid' ? past(`iv${i}`, 12, 150) : past(`iv${i}`, 0, 8))));
  // what was sold and paid before: half a year, more of it lately, only to people who were customers by then
  for (let i = 0; i < 44; i++) { const old = Math.round(4 + 170 * (i / 44) ** 1.4), t = +new Date(past(`hb${i}`, old, old + 3)), had = contacts.filter((x) => +new Date(x.createdAt) < t); if (had.length) newInvoice(had[(i * 7 + 2) % had.length], [item(sold(i * 3 + 1)), ...(i % 4 === 0 ? [item(sold(i + 5))] : [])], 'paid', t); }
  const monthly = products.find((x) => x.type === 'recurring'); if (monthly) [4, 11, 19].forEach((i, k) => newInvoice(C(i), [item(monthly, k + 1)], k === 1 ? 'sent' : 'paid', +new Date(past(`rc${k}`, 2, 20)), { recurring: 'monthly', name: `${monthly.name}, ${new Date(now).toLocaleDateString('en-US', { month: 'long' })}` }));
  invoices.sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt));
  (['sent', 'accepted', 'draft', 'sent', 'declined', 'invoiced'] as const).forEach((status, i) => { const l = [item(sold(i + 3)), ...(i % 2 ? [item(sold(i))] : [])], issued = +new Date(past(`es${i}`, i, 4 + i * 4)); estimates.push({ id: `est_${i + 1}`, number: `EST-${i + 1}`, name: l[0].name, contactId: C(i * 6 + 2).id, status, issuedAt: iso(issued), validUntil: iso(overRest(issued + 30 * DAY)), lineItems: l, subtotal: sum(l), tax: 0, total: sum(l), sentAt: status === 'draft' ? undefined : iso(issued + 30 * MIN), acceptedAt: status === 'accepted' || status === 'invoiced' ? iso(Math.min(now - HOUR, issued + 2 * DAY)) : undefined }); });
  const terms = (s: Product) => `${account.name} does the following for you: ${low(s.name)}.\n\nThe price is ${usd(s.price)}. Half is due when you sign, the rest when the work is done.\n\nIf something comes up that wasn't agreed on, we ask you first.`;
  const papers: Paper[] = (['waiting', 'completed', 'draft', 'waiting', 'completed', 'archived'] as const).map((status, i) => { const s = sold(i + 5), c = C(i * 7 + 4), made = +new Date(past(`pa${i}`, 1 + i, 6 + i * 6)); return { id: `doc_${i + 1}`, title: `Agreement, ${low(s.name)}`, contactId: c.id, status, body: terms(s), value: s.price, createdAt: iso(made), updatedAt: iso(made + HOUR), sentAt: status === 'draft' ? undefined : iso(made + HOUR), signedAt: status === 'completed' || status === 'archived' ? iso(Math.min(now - HOUR, made + DAY)) : undefined, signedName: status === 'completed' || status === 'archived' ? `${c.firstName} ${c.lastName}` : undefined }; });

  // ── calls ─────────────────────────────────────────────────────────────
  const front = `${account.name}, how can I help?`;
  const calls: Call[] = Array.from({ length: 14 }, (_, i) => {
    const c = C(i * 3 + 1), kind = (['inbound', 'missed', 'outbound', 'ai', 'missed', 'inbound'] as const)[i % 6], s = svc(i), id = `call_${i + 1}`, createdAt = i < 2 ? iso(weekday(now - (35 + i * 130) * MIN)) : past(`cl${i}`, 0, 10), who = `${c.firstName} ${c.lastName}`;
    if (kind === 'missed') return { id, contactId: c.id, direction: 'missed', durationSec: 0, createdAt, did: ['Text went out by itself'] };
    if (kind === 'ai') return { id, contactId: c.id, direction: 'inbound', durationSec: int(`cd${i}`, 70, 150), createdAt, ai: true, answeredBy: 'va_1', summary: `${who} needs ${low(s.name)} and asked about the price. Booked for the next free morning.`, did: ['Booked an appointment', 'Sent a text with the time'], lines: [{ who: 'us', text: front }, { who: 'caller', text: `Hi, I need ${low(s.name)}. How much is that?` }, { who: 'us', text: 'You\'ll get the exact price from the office today. When can we see you, tomorrow at 9 or at 11?' }, { who: 'caller', text: 'Nine is good.' }, { who: 'us', text: `Tomorrow at 9, ${c.street}. You'll get a text in a minute. Anything else?` }, { who: 'caller', text: 'No, thank you.' }] };
    return { id, contactId: c.id, direction: kind, durationSec: int(`cd${i}`, 60, 480), createdAt, answeredBy: pick(`cw${i}`, office).id, summary: kind === 'inbound' ? `${who} asked about ${low(s.name)}. Wants a price in writing.` : `Called ${who} back. Will think it over until next week.` };
  }).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)) as Call[];

  // ── rules that run by themselves ─────────────────────────────────────
  type R = { name: string; on: boolean; trigger: [TriggerKind, string, Partial<Trigger>?]; steps: PlanRule['steps']; ran: number; always?: boolean; show?: PlanRule['show'] };
  /** The calendar the work itself stands on: never the one for talks, looks or the office. */
  const works = [calendars[1], ...calendars].find((x) => x && !/\b(look|price|estimate|quote|talk|meet|call(s)? (with|to)|first|office|court|closing|deadline|tasting|interview|appointment|coffee|claims)/i.test(x.name));
  const sent = main.stages[Math.min(2, n - 3)]?.name ?? 'Price sent', first = office[1]?.name.split(' ')[0] ?? 'the office', yes = p.board.yes ?? (main.stages.find((x) => /^(he |she )?(said )?yes$|^signed$|^bound$|approved|accepted|agreed/i.test(x.name)) ?? (p.kit || n < 5 ? undefined : main.stages[n - 3]))?.name;
  const READY: R[] = [
    { name: 'Missed call, text back', on: true, trigger: ['call.missed', 'Somebody calls and nobody picks up'], steps: ['Text: Sorry we missed you, this is {business}. What can we do for you?', 'Wait for an answer, 1 hour', `If he didn't answer, make a task: Call {first} back`], ran: 148 },
    { name: 'Reminder the day before', on: true, trigger: ['appointment.before', '1 day before an appointment', { minutes: 1440 }], steps: ['Text: Hi {first}, see you {when}. Reply C to confirm, or tell us if it doesn\'t work.'], ran: 312 },
    { name: "Didn't show up", on: true, trigger: ['appointment.noshow', "Somebody doesn't show up"], steps: ['Wait 1 hour', 'Text: Hi {first}, we missed you. Want another time?', 'Wait for an answer, 2 days', `If he didn't answer, make a task: Call {first}`], ran: 23 },
    { name: 'Price sent, no answer', on: true, trigger: ['deal.stage', `A deal moves to ${sent}`, { only: sent }], steps: ['Wait for an answer, 2 days', 'Text: Hi {first}, did you get a chance to look at the price? Any question, just write.', 'Wait for an answer, 4 days', 'Make a task: Call {first} about the price'], ran: 87 },
    { name: "Invoice isn't paid", on: true, trigger: ['invoice.overdue', 'An invoice is late', { minutes: 0 }], steps: ['Text: Hi {first}, the bill for {amount} is still open. You can pay right here: {pay}', 'Wait 5 days', 'If it\'s paid, stop', 'Text: Hi {first}, just a reminder about {amount}. If something isn\'t right, tell us.'], ran: 41 },
    { name: 'Thank you and a review', on: true, trigger: ['appointment.done', 'After an appointment'], steps: ['Wait 2 hours', ...(works || !p.kit ? [] : ['Text: Hi {first}, thank you for your time today. Did we forget something? Just write back.', 'Wait 1 week']), 'Ask for a review: Hi {first}, how did we do? Two words from you help us a lot.'], ran: 205 },
    { name: 'New from the website', on: true, always: true, trigger: ['form.submitted', 'Somebody signs up on the website'], steps: ['Add a tag: website', 'Start a deal: {wants}', `Book an appointment: ${calendars[0].name}`, 'Text: Hi {first}, thanks for signing up with {business}! You\'re in for {when}. Doesn\'t work? Just write back.', ...(n > 3 ? [`Move the deal to ${main.stages[1].name}`] : []), `Make a task: ${first}, get ready for {first}: {wants}`, 'Tell the owner: signed up on the website, {wants}'], ran: 64 },
    { name: 'Somebody new writes', on: true, always: true, trigger: ['message.in', 'Somebody new writes that he needs something', { fresh: true, says: 'need, looking for, how much, price, quote, do you, can you, could you, i want, we want, interested, available' }], steps: ['Add a tag: new', 'Start a deal: {wants}', 'Text: Hi {first}, thanks for writing to {business}. We got it, and you\'ll hear from us today.', `Give it to ${first}`, `Make a task: ${first}, call {first}: {wants}`, 'Write a note: Wrote us: {said}', 'Tell the owner: somebody new wrote, {wants}'], ran: 118 },
    // the step of the board that means yes; when something of his own starts right there, that one does the rest
    { name: 'He said yes to the price', on: true, always: true, trigger: ['estimate.accepted', 'Somebody says yes to an estimate'], steps: [...(yes ? [`Move the deal to ${yes}`] : []), ...(p.rules.some((r) => r.kind === 'deal.stage' && r.only === yes) ? [] : [...(works ? [`Book an appointment: ${works.name}, for {service}`] : []), { kind: 'invoice' as const, what: 'Deposit, 30%', text: `Thank you, {first}! ${works ? 'You\'re in for {when}.' : 'We start on it, and you hear from us today.'} Here\'s the deposit, {sum}. You can pay right from your phone.` }, `Email: Hi {first}, here it is in writing. {service}: {amount} in all${works ? ', {when}' : ''}. Something isn\'t right? Just write back.`, `Make a task: ${first}, order what's needed for {first}`]), 'Write a note: Said yes to {amount}', 'Tell the owner: said yes to {amount}'], ran: 52 },
    { name: 'Paid, thank you', on: true, always: true, trigger: ['invoice.paid', 'Somebody pays a bill'], steps: ['Text: Thank you, {first}! {amount} came in. Your receipt is on its way.', 'Add a tag: regular', ...(n > 4 && !p.kit ? [`Move the deal to ${main.stages[n - 2].name}`] : []), 'Write a note: Paid {amount}', 'Tell the owner: paid {amount}', 'Wait 1 day', 'Ask for a review: Hi {first}, how did we do? Two words from you help us a lot.'], ran: 131 },
    ...(field.length || p.kit === 'solo-contractor' ? [{ name: 'On the way', on: true, trigger: ['visit.status', 'A worker presses "On my way"', { only: 'onway' }] as R['trigger'], steps: ['Text: Hi {first}, {worker} is on the way.'], ran: 96 }] : []),
    { name: 'Quiet for a year', on: false, trigger: ['tag.added', 'Tag "quiet" is added', { only: 'quiet' }], steps: ['Text: Hi {first}, it\'s been a while! Can we do something for you?', 'Wait for an answer, 1 week', 'Take the tag off: quiet'], ran: 0 },
  ];
  const redo = (l: Step[], k: string): Step[] => l.map((s, i) => ({ ...s, id: `${k}_${i}`, ...(s.yes ? { yes: redo(s.yes, `${k}_${i}y`) } : {}), ...(s.no ? { no: redo(s.no, `${k}_${i}n`) } : {}), ...(s.then ? { then: redo(s.then, `${k}_${i}t`) } : {}) }));
  /** Somebody did something this second: the answer goes out at any hour. What comes days later waits for the day anyway. */
  const ATONCE = new Set<TriggerKind>(['form.submitted', 'message.in', 'call.missed', 'estimate.accepted', 'invoice.paid', 'document.signed']);
  const made = (x: R, i: number, id: string): Workflow => ({ id, name: x.name, status: x.on ? 'published' : 'draft', enrolled: x.ran, activeEnrolled: x.on ? int(`wa${i}`, 0, 5) : 0, trigger: x.trigger[1], triggers: [{ id: `${id}_t`, kind: x.trigger[0], label: x.trigger[1], ...x.trigger[2] }], steps: redo(stepsOf(x.steps), `${id}_s`), stopOnReply: !x.always, hours: x.always || ATONCE.has(x.trigger[0]) ? undefined : QUIET, show: x.show, createdAt: past(`wc${i}`, 60, 300), lastUpdatedAt: past(`wu${i}`, 1, 50) });
  const own = p.rules.map((r, i): Workflow => { const t: Trigger = { ...triggerFromWords(r.when), ...(r.kind ? { kind: r.kind } : {}), ...(r.only ? { only: r.only } : {}), ...(r.says ? { says: r.says } : {}), ...(r.fresh ? { fresh: true } : {}) }, id = `wf_own_${i + 1}`; /* Who signs up always lands on the board, whatever else the rule does. */ const lands = (l: PlanRule['steps']): boolean => l.some((x) => (typeof x === 'string' ? /(start|make|open|new).*(deal|job|order)/i.test(x.split(':')[0]) : x.kind === 'deal.add' || lands([...(x.yes ?? []), ...(x.no ?? [])]))), steps = t.kind === 'form.submitted' && !lands(r.steps) ? ['Start a deal: {wants}', ...r.steps] : r.steps; return { ...made({ name: r.name, on: r.on ?? true, trigger: [t.kind, r.when, t], steps, always: r.always, show: r.show, ran: int(`wr${i}`, 8, 90) }, 20 + i, id), triggers: [{ ...t, id: `${id}_t` }] }; });
  const workflows = [...own, ...READY.filter((x) => !own.some((o) => o.triggers![0].kind === x.trigger[0] && !!o.triggers![0].fresh === !!x.trigger[2]?.fresh)).map((x, i) => made(x, i, `wf_${READY.indexOf(x) + 1}`))];
  const runs: Run[] = workflows.flatMap((w, i) => (w.status === 'published' ? pastRuns(w, (k) => C(i * 5 + k * 3).id, now, i) : []));
  workflows.forEach((w) => { w.activeEnrolled = runs.filter((r) => r.workflowId === w.id && !r.endedAt).length; });

  // ── reviews, campaigns ───────────────────────────────────────────────
  const reviews: Review[] = p.reviews.slice(0, 12).map((r, i) => { const c = C(i * 3 + 7), rating = Math.min(5, Math.max(1, Math.round(r.stars))) as Review['rating']; return { id: `rev_${i + 1}`, source: i % 4 === 3 ? 'facebook' : 'google', rating, author: `${c.firstName} ${c.lastName}`, contactId: c.id, text: r.words, createdAt: past(`rv${i}`, i * 14, i * 19 + 4), replied: rating >= 4 && i % 3 !== 1, replyText: undefined as string | undefined }; }); reviews.forEach((r) => { if (r.replied) r.replyText = thanks(r, account); });
  const reviewRequests: ReviewRequest[] = Array.from({ length: 9 }, (_, i) => ({ id: `rr_${i + 1}`, contactId: C(i * 3 + 7).id, channel: i % 4 ? 'sms' : 'email', at: past(`rs${i}`, i, i * 3 + 3), auto: 'Thank you and a review', status: (['reviewed', 'sent', 'opened'] as const)[i % 3] }));
  const everyone = contacts.filter((c) => !c.dnd).length, regular = contacts.filter((c) => c.tags.includes('regular')).length, quiet = contacts.filter((c) => c.tags.includes('quiet')).length;
  const campaigns: Campaign[] = [
    { id: 'cmp_1', type: 'email', name: `Time for ${low(svc(1).name)}`, status: 'sent', audience: 'Everybody', audienceSize: everyone, sentAt: past('cp1', 5, 8), metrics: { delivered: everyone - 1, openRate: 0.55, clickRate: 0.14, bounceRate: 0.02 }, content: { subject: `Time for ${low(svc(1).name)}?`, body: `Hi {first},\n\nthis is the season for ${low(svc(1).name)}. Pick a time that's good for you, it takes a minute.\n\n${account.owner}` } },
    ...([['Before the cold days', 48, 0.49, 0.11], ['Three questions before you decide', 76, 0.52, 0.17], ['Open on the holidays', 91, 0.66, 0.2], ['Thank you for this year', 103, 0.61, 0.09]] as const).map(([name, days, openRate, clickRate], k) => ({ id: `cmp_o${k}`, type: 'email' as const, name, status: 'sent' as const, audience: 'Everybody', audienceSize: everyone, sentAt: past(`cpo${k}`, days, days + 2), metrics: { delivered: everyone - k, openRate, clickRate, bounceRate: 0.02, optOutRate: k === 1 ? 0.02 : 0 }, content: { subject: name, body: `Hi {first},\n\n${low(name)}: a short word from us, and a time that's kept for you if you want it.\n\n${account.owner}` } })),
    { id: 'cmp_2', type: 'sms', name: 'For our regulars', status: 'sent', audience: 'Tag: regular', audienceSize: regular, sentAt: past('cp2', 12, 16), metrics: { delivered: regular, replyRate: 0.18, optOutRate: 0 }, content: { body: `Hi {first}, you get ${low(svc(2).name)} first. Want a time this week?` } },
    { id: 'cmp_3', type: 'email', name: 'News from the shop', status: 'scheduled', audience: 'Everybody', audienceSize: everyone, sendAt: iso(at(workday(3, now), 600)), metrics: {}, content: { subject: `News from ${account.name}`, body: 'Hi {first},\n\ntwo things that are new with us this month...' } },
    { id: 'cmp_4', type: 'sms', name: 'We didn\'t see you for a while', status: 'draft', audience: 'Tag: quiet', audienceSize: quiet, metrics: {}, content: { body: 'Hi {first}, it\'s been a while! Can we do something for you?' } },
  ];

  // ── tasks, projects, tickets ─────────────────────────────────────────
  const projects: Project[] = p.projects.slice(0, 4).map((name, i) => ({ id: `proj_${i + 1}`, name, color: COLORS[(i + 3) % COLORS.length], ownerId: office[i % office.length].id, dueAt: iso(dayEnd(workday(14 + i * 12, now))) }));
  const COL = ['todo', 'doing', 'todo', 'review', 'backlog', 'todo', 'done', 'doing', 'backlog', 'done'] as const;
  const tasks: Task[] = Array.from({ length: Math.max(10, p.tasks.length) }, (_, i) => { const title = p.tasks[i % p.tasks.length], column = COL[i % COL.length]; return { id: `task_${i + 1}`, title: i < p.tasks.length ? title : `${title}, ${C(i).lastName}`, dueDate: iso(dayEnd(workday([1, 0, 2, -1, 9, 0, -3, 3, 14, -5][i % 10], now))), assigneeId: users[(i * 2) % users.length].id, contactId: i % 2 ? C(i * 2 + 1).id : undefined, priority: (['high', 'medium', 'medium', 'low'] as const)[i % 4], status: column === 'done' ? 'completed' : 'open', column, projectId: i % 3 === 1 ? projects[i % Math.max(1, projects.length)]?.id : undefined, steps: i % 4 === 0 ? [{ id: `ts_${i}_1`, title: 'Ask for the price', done: true }, { id: `ts_${i}_2`, title: 'Order it', done: false }, { id: `ts_${i}_3`, title: 'Tell the customer', done: false }] : [], comments: [], createdAt: past(`tk${i}`, 1, 20) }; });
  // every project has its own six tasks, some of them done
  const PLANS: [RegExp, string[]][] = [
    [/truck|van\b|car\b/i, ['List what it has to carry', 'Look at three used ones', 'Ask the bank about the monthly payment', 'Insurance and plates', 'Shelves inside', 'Our name on the doors']],
    [/apartment|building|hous|hallway|kitchen|paint|roof|place|office|store|yard/i, ['Walk through and write down everything', 'Ask two suppliers for a price', 'Get the yes in writing', 'Order the material', 'Start with the first room', 'Walk through with the owner']],
    [/worker|people|man\b|men\b|hire|team|somebody/i, ['Write down what the job is', 'Ask the people we have', 'Put the job online', 'Talk to the first five', 'One day of trying out', 'Papers and a first day']],
    [/paper|file|list|system|record|book/i, ['Decide what goes where', 'The first drawer', 'Look for doubles', 'The rest of the drawers', 'Check ten of them by hand', 'Show everybody where it is']],
    [/website|page|picture|photo|online|sign\b/i, ['Collect ten good pictures', 'Write the first page', 'Ask two customers what is missing', 'Prices and phone number', 'Look at it on a phone', 'Send the link to everybody']],
    [/price|plan|service|season|winter|summer|spring|offer/i, ['Write down what is in it', 'Decide the monthly price', 'One page that explains it', 'Call the twenty best customers', 'Set the reminder texts', 'Count who said yes']],
  ], partsOf = (n: string) => PLANS.find(([r]) => r.test(n))?.[1] ?? ['Write down how it should look in the end', 'Ask two people who did it already', 'Set what it may cost', 'Start with the first part', 'Look at it together on Sunday', 'Finish the rest'];
  projects.forEach((q, k) => partsOf(q.name).forEach((title, i) => { const done = i < [3, 1, 4, 2][k], column = done ? 'done' as const : i === [3, 1, 4, 2][k] ? 'doing' as const : i === [3, 1, 4, 2][k] + 1 ? 'todo' as const : 'backlog' as const; tasks.push({ id: `task_p${k}_${i}`, title, dueDate: iso(dayEnd(workday(done ? -9 + i * 2 : 3 + k * 2 + i * 3, now))), assigneeId: office[(i + k) % office.length].id, priority: i === [3, 1, 4, 2][k] ? 'high' : 'medium', status: done ? 'completed' : 'open', column, projectId: q.id, steps: [], comments: i === [3, 1, 4, 2][k] ? [{ id: `tc_${k}`, body: ['I have two answers already. The third one comes tomorrow.', 'Started this morning, I think it takes two more days.', 'He called back, it\'s cheaper than we thought.', 'Can somebody look at it with me on Sunday?'][k], at: past(`tc${k}`, 0, 2), by: office[(i + k + 1) % office.length].id }] : [], createdAt: past(`tq${k}${i}`, done ? 14 : Math.max(2, 9 - i), done ? 24 : 12) }); }));
  // the new board has more columns: one that's begun, one that's in the middle
  if (isFresh()) tasks.filter((t) => !t.projectId && t.column === 'todo').forEach((t, i) => { if (i === 1) Object.assign(t, { column: 'doing', state: 'started' }); if (i === 3) t.column = 'doing'; });
  const ALSO = ['Please send me the bill again', 'My address changed', 'Can I come in the evening?', 'A copy of the agreement', 'Question about the price', 'Thank you, all good now'], T = [...p.tickets.slice(0, 7), ...ALSO];
  const SAID = (t: string, i: number) => [`Hi, I'm writing about this: ${low(t)}. Can somebody look at it?`, `Hello! ${t}. What can we do?`, `Hi, ${low(t)}${/[.!?]$/.test(t) ? '' : '.'} Please let me know, thank you.`][i % 3];
  const tickets: Ticket[] = T.map((title, i) => { const c = C(i * 5 + 2), created = +new Date(past(`ti${i}`, i / 2, i + 1)), stage = i >= T.length - 1 ? 'resolved' as const : (['open', 'open', 'progress', 'hold', 'resolved', 'progress', 'open'] as const)[i % 7], us = office[i % office.length].id, soon = (m: number) => iso(Math.min(now - (9 + (i % 5)) * MIN, created + m * MIN)); return { id: `tick_${i + 1}`, number: `${i % 3 === 1 ? 'WA' : 'EM'}-${702300 + T.length - i}`, title, contactId: c.id, channel: i % 3 === 1 ? 'whatsapp' : 'email', stage, priority: (['urgent', 'high', 'medium', 'low'] as const)[(i * 3 + (i ? 1 : 0)) % 4], assigneeId: i === 0 ? undefined : us, topic: ['Money', 'Work', 'Question'][i % 3], tags: i % 4 === 2 ? ['call back'] : i % 5 === 3 ? ['good customer'] : [], unread: i < 2, createdAt: iso(created), dueAt: iso(dayEnd(workday(i % 5 === 3 ? -1 : 1 + (i % 4), now))), thread: [{ id: `tt_${i}_0`, from: 'customer', body: SAID(title, i), at: iso(created) }, ...(stage === 'open' ? [] : [{ id: `tt_${i}_1`, from: 'us' as const, body: 'Hi, thanks for writing. I\'m on it and you\'ll hear from me today.', at: soon(40), by: us }]), ...(stage === 'resolved' ? [{ id: `tt_${i}_2`, from: 'customer' as const, body: 'Got it, thank you so much!', at: soon(190) }] : [])], notes: i % 3 === 2 ? [{ id: `tn_${i}`, body: 'Called, no answer. I\'ll try again before five.', at: soon(120), by: us }] : [] }; });

  // ── AI ────────────────────────────────────────────────────────────────
  const chatAgents: ChatAgent[] = [
    { id: 'ca_1', name: 'Front desk', channels: ['webchat', 'sms', 'instagram', 'facebook'], mode: 'suggest', calendarId: calendars[0].id, handoverTo: office[1]?.id ?? 'u_me', delay: 5, role: `You answer for ${account.name}. ${p.trade}. Short, friendly, one question at a time.`, goals: ['Find out what the customer needs', `Offer a time for ${low(svc(0).name)}`, 'Take the name, the phone number and the address'], rules: ['Never give a price that isn\'t on the list', 'Somebody is angry: give it to a person right away', 'On Friday after one: say that we answer on Sunday morning'], examples: ['Sure! Is tomorrow at 9 or at 11 better?'], updatedAt: past('ag1', 1, 9),
      talk: [{ who: 'you', text: 'It should answer people who write from the website and make appointments.' }, { who: 'ai', text: 'Which calendar should it book on?', picks: calendars.map((c) => c.name) }, { who: 'you', text: calendars[0].name }, { who: 'ai', text: 'And who gets the ones it can\'t answer?', picks: users.map((u) => u.name) }, { who: 'you', text: office[1]?.name ?? p.owner }, { who: 'ai', text: `Done. It answers common questions and books on ${calendars[0].name}. Complaints and prices go to ${office[1]?.name ?? p.owner}. For now it only writes the answer, and you press send.` }] },
  ];
  const voiceAgents: VoiceAgent[] = [
    { id: 'va_1', name: 'Phone, when nobody picks up', voice: 'Jessica', greeting: `Thanks for calling ${account.name}. Everybody's with a customer right now, and I can help. This is the office's AI.`, job: `You answer the phone for ${account.name}. ${p.trade}. Take the caller's name, the address and what it's about. Then offer a time on the calendar "${calendars[0].name}".`, rules: ['Never promise a price or an exact arrival time', 'Somebody asks for a person: take a message and say who calls back', 'Water, gas or fire: pass the call on right away'], published: true, answers: 'backup', hours: undefined, calendarId: calendars[0].id, passTo: 'u_me', textAfter: true, updatedAt: past('va1', 1, 12) },
  ];
  if (!/plumb|heat|electric|home serv/i.test(p.trade)) voiceAgents[0].rules[2] = 'Something can\'t wait: pass the call on right away';
  const knowledge = p.faq.map((f, i) => ({ id: `kn_${i + 1}`, q: f.q, a: f.a, from: (i > 2 ? 'website' : 'faq') as 'website' | 'faq' }));
  const gaps: Gap[] = p.gaps.map((q, i) => ({ id: `gap_${i + 1}`, q, at: past(`gp${i}`, 1, 6), from: i % 2 ? 'Phone call' : 'Website chat', agentId: i % 2 ? 'va_1' : 'ca_1' }));
  const sessions: AgentSession[] = [
    ...calls.filter((c) => c.ai).map((c, i): AgentSession => ({ id: `ses_c${i + 1}`, agentId: 'va_1', contactId: c.contactId, channel: 'call', at: c.createdAt, minutes: Math.max(1, Math.round(c.durationSec / 60)), messages: c.lines?.length ?? 0, did: c.did ?? [], callId: c.id })),
    ...conversations.filter((c) => c.channel === 'webchat').map((c, i): AgentSession => ({ id: `ses_m${i + 1}`, agentId: 'ca_1', contactId: c.contactId, channel: 'webchat', at: c.lastMessageAt, minutes: 6 + i, messages: c.messageIds.length, did: i ? ['Handed over to a person'] : ['Booked an appointment'], conversationId: c.id })),
  ].sort((a, b) => +new Date(b.at) - +new Date(a.at));
  const officeAgents = [
    { id: 'oa_1', name: 'Review request', about: 'Asks for a review when the work is done.', starts: 'A job is marked complete', on: false, runs: [] },
    { id: 'oa_2', name: 'New deal brief', about: 'Tells you about every new deal: who it is, what they had before, what comes next.', starts: 'A new deal', on: true, runs: [{ at: past('of1', 0, 2), did: `Wrote you about ${opportunities[8]?.name}` }, { at: past('of2', 2, 5), did: `Wrote you about ${opportunities[12]?.name}` }] },
    { id: 'oa_3', name: 'Morning mail', about: 'Every weekday at 8: today\'s appointments, who waits for an answer, who owes.', starts: 'Every weekday, 8:00 AM', on: true, runs: [{ at: iso(at(workday(-1, now), 480)), did: 'Sent you the morning mail' }] },
    { id: 'oa_4', name: 'Social media posting', about: 'Writes a post a week and leaves it for you to look at.', starts: 'Every Sunday, 9:00 AM', on: false, runs: [] },
    { id: 'oa_5', name: 'Email campaign', about: 'Every two weeks: writes the email, you press send.', starts: 'Every 2 weeks', on: false, runs: [] },
  ];

  // ── own lists, forms, pages ──────────────────────────────────────────
  const lists: OwnList[] = p.lists.slice(0, p.size === 'big' ? 22 : 10).map((l, i) => { const fields = l.fields.map((f, k) => ({ id: `lf_${i + 1}_${k}`, name: f.name, type: f.type ?? 'text', options: f.options })); return { id: `list_${i + 1}`, one: l.one, many: l.many, icon: l.icon ?? 'list', fields, rows: l.rows.map((r, k) => ({ id: `lr_${i + 1}_${k}`, createdAt: past(`lr${i}${k}`, 1, 200), values: Object.fromEntries(fields.map((f, j) => [f.id, f.type === 'customer' && typeof r[j] === 'number' ? C(r[j] as number).id : f.type === 'date' && typeof r[j] === 'number' ? iso(addDays(today, (r[j] as number) + (new Date(addDays(today, r[j] as number)).getDay() === 6 ? ((r[j] as number) > 0 ? 1 : -1) : 0))) : r[j] ?? ''])) })) }; });
  const forms: FormDef[] = [{ id: 'form_1', name: 'Ask for a price', createdAt: past('fm1', 60, 200), thanks: 'Thank you! You\'ll hear from us today.', fields: [{ id: 'ff_1', name: 'Name', type: 'text', must: true }, { id: 'ff_2', name: 'Phone', type: 'text', must: true }, { id: 'ff_3', name: 'What do you need?', type: 'choice', options: S.slice(0, 6).map((x) => x.name) }, { id: 'ff_4', name: 'Tell us more', type: 'text' }], rows: [0, 1, 2, 3].map((i) => { const c = C(i * 4 + 1); return { id: `fr_${i + 1}`, at: past(`fr${i}`, i, i * 3 + 1), contactId: c.id, values: { ff_1: `${c.firstName} ${c.lastName}`, ff_2: c.phone, ff_3: svc(i + 1).name, ff_4: ['Mornings are best', 'For two', 'Is there parking?', ''][i] } }; }) }];
  const up = p.signUp ?? signUpFor(p);
  forms.unshift({ id: 'form_2', name: 'Sign up', createdAt: past('fm2', 60, 200), thanks: up.thanks ?? 'You\'ll get a text in a minute, and we\'ll call you today.', button: up.button ?? 'Sign up', fields: [{ id: 'fs_1', name: 'Your name', type: 'text', must: true }, { id: 'fs_2', name: 'Phone', type: 'text', must: true }, { id: 'fs_3', name: up.question, type: 'choice', options: up.options, must: true }, ...(up.more ?? [{ name: 'Anything we should know?', type: 'text' as const }]).map((f, i) => ({ type: 'text' as const, ...f, id: `fs_${i + 4}` }))], rows: [0, 1, 2, 3, 4].map((i) => { const c = C(i * 6 + 3); return { id: `fu_${i + 1}`, at: past(`fu${i}`, i, i * 2 + 1), contactId: c.id, values: { fs_1: `${c.firstName} ${c.lastName}`, fs_2: c.phone, fs_3: up.options[i % up.options.length] } }; }) });
  const pages: SitePage[] = [{ id: 'page_1', name: 'Home', slug: '/', published: true, color: p.color, updatedAt: past('pg1', 4, 40), versions: [], blocks: [{ id: 'pb_1', kind: 'top', title: account.name, text: p.trade, button: 'Pick a time' }, { id: 'pb_2', kind: 'services', title: 'What we do' }, { id: 'pb_3', kind: 'reviews', title: 'What people say' }, { id: 'pb_4', kind: 'form', title: 'Ask for a price', formId: 'form_1' }, { id: 'pb_5', kind: 'hours', title: 'When we\'re open' }, { id: 'pb_6', kind: 'foot' }] },
    { id: 'page_2', name: 'Sign up', slug: '/sign-up', published: true, color: p.color, updatedAt: past('pg2', 2, 30), versions: [], blocks: [{ id: 'pb_7', kind: 'form', title: up.title, text: up.text, formId: 'form_2' }, { id: 'pb_8', kind: 'hours', title: 'When we\'re open' }, { id: 'pb_9', kind: 'foot' }] },
    { id: 'page_3', name: 'Services', slug: '/services', published: true, color: p.color, updatedAt: past('pg3', 5, 60), versions: [], blocks: [{ id: 'pb_10', kind: 'top', title: 'What we do', text: `Everything ${account.name} does.`, button: 'Pick a time' }, { id: 'pb_11', kind: 'services', title: 'Services and prices', prices: true }, { id: 'pb_12', kind: 'foot' }] },
    { id: 'page_4', name: 'About us', slug: '/about', published: true, color: p.color, updatedAt: past('pg4', 6, 70), versions: [], blocks: [{ id: 'pb_13', kind: 'top', title: `This is ${account.name}`, text: `${p.trade} in ${account.town} and around.`, button: 'Pick a time' }, { id: 'pb_14', kind: 'photo' }, { id: 'pb_15', kind: 'reviews', title: 'What people say' }, { id: 'pb_16', kind: 'foot' }] },
    { id: 'page_5', name: 'Contact', slug: '/contact', published: true, color: p.color, updatedAt: past('pg5', 6, 70), versions: [], blocks: [{ id: 'pb_17', kind: 'top', title: 'Talk to us', text: `Call ${account.phone}, or pick a time.`, button: 'Pick a time' }, { id: 'pb_18', kind: 'hours', title: 'When we\'re open' }, { id: 'pb_19', kind: 'foot' }] }];

  // ── what's new ────────────────────────────────────────────────────────
  const who = (c: { contactId?: string }) => { const x = contacts.find((y) => y.id === c.contactId); return x ? `${x.firstName} ${x.lastName}` : 'Somebody'; }, miss = calls.find((c) => c.direction === 'missed')!, got = invoices.find((v) => v.status === 'paid')!, lateBill = invoices.find((v) => v.status === 'overdue')!;
  const notifications: Notification[] = ([
    ['missed_call', 'Missed call', `${who(miss)} called. The text went out by itself.`, miss.createdAt, false, '/conversations'], ['new_lead', 'New from the website', `${who(requests[0])} asks for ${low(requests[0].title)}.`, requests[0].createdAt, false, '/field-services/requests'],
    ['payment', 'Payment came in', `${who(got)} paid ${usd(got.total)}.`, got.paidAt ?? got.issuedAt, true, '/payments'], ['review', 'New review', `${reviews[0].author} gave you ${reviews[0].rating} stars.`, reviews[0].createdAt, true, '/reputation'], ['payment', 'An invoice is late', `${who(lateBill)}, ${usd(lateBill.total)}.`, past('nf5', 1, 2), true, '/payments'],
    ['appointment', 'Appointment booked', `${who(appointments[appointments.length - 1])} picked a time online.`, past('nf6', 1, 3), true, '/calendars'],
  ] as const).map(([type, title, body, createdAt, read, link], i) => ({ id: `n_${i + 1}`, type, title, body, createdAt, read, link })).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  const all: DemoData = {
    account, users, companies, contacts, conversations, messages, pipelines, opportunities, calendars, appointments, workflows, runs, crowds: [], campaigns, tasks, projects, tickets, reviews, reviewRequests, calls, products, invoices, estimates, papers, notifications,
    leadSources: SOURCES.map((source) => ({ source, value: contacts.filter((c) => c.source === source).length })),
    phoneNumbers: [{ id: 'ph_1', number: account.phone, label: 'Office', type: 'local', status: 'active', forward: 'Everybody in the office', timeout: 20 }, { id: 'ph_2', number: '(845) 555-0101', label: 'WhatsApp', type: 'local', status: 'active', timeout: 20 }], ...phoneData(p, { contacts, conversations, messages, calls, staff: office }),
    requests, jobs, visits, timeEntries, areas: [{ id: 'area_1', name: 'Rockland County', radius: 15, spot: { x: 48, y: 48 }, towns: TOWNS.map((t) => t[0]), userIds: field.map((u) => u.id) }],
    chatAgents, voiceAgents, officeAgents, knowledge, gaps, sessions, aiUsage: { limit: 60, used: [{ name: 'Phone', amount: 11.4 }, { name: 'Chats', amount: 4.15 }, { name: 'Ask AI', amount: 3.6 }, { name: 'Writing', amount: 0.85 }] },
    lists, forms, pages, coupons: [], giftCards: [], checkouts: [], waNotes: [], ...officeData(p, { contacts, users, products, projects }), ...settingsData(),
  };
  // orders, coupons and gift cards come last: they're made out of the customers and products that are there by then
  return withSite(withTeams(withOrders(withWhatsApp(p.kit ? withTalks(dress(all, p), wantsOf(p.kit)) : withTalks(all), p.kit), p)));
}
/** Who is on a calendar: the ones who stand on it anyway, and not somebody who did it once. The cleanings are hers, the houses are shown by three. */
function withTeams(d: DemoData): DemoData {
  return { ...d, calendars: d.calendars.map((c) => {
    const n = new Map<string, number>(); d.appointments.forEach((a) => { if (a.calendarId === c.id && a.userId && !a.blocked) n.set(a.userId, (n.get(a.userId) ?? 0) + 1); });
    const most = Math.max(0, ...n.values()), userIds = d.users.filter((u) => (n.get(u.id) ?? 0) * 3 >= most && n.has(u.id)).map((u) => u.id); const many = /^(tables?|dinner|lanes?|open play)$/i.test(c.name) ? { together: 12, hours: d.account.hours.map((h, i) => (h && i < 5 ? [Math.min(h[0], 660), 1320] : h)) as Calendar['hours'] } : {}; return { ...c, ...(userIds.length ? { userIds } : {}), ...many };
  }) };
}
export { cap, isOpen };
