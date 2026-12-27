/**
 * Lane 7. Puts a trade's own people, boards, papers, calls and numbers over the account that
 * seed.ts made. It runs at the end of seed.ts, so it also holds when the visitor changes his
 * name, his steps or his services later on.
 */
import { madeOf } from './made/now';
import { cameBy, everyMonth, heardOf, onto, vips } from './onto';
import { pastMoney } from './deep/past';
import type {
  Appointment, Call, Campaign, Company, DemoData, Estimate, FormDef, Invoice, InvoiceLineItem, Job, Message, Opportunity, Paper, Pipeline, Project, SitePage, Task, Ticket, TimeEntry, Visit, VisitStatus,
} from '@/types';
import type { BusinessPlan } from '../business';
import { addDays, at, awake, beforeRest, DAY, dayEnd, dueBy, HOUR, MIN, minuteOf, overRest, startOfDay, weekday } from '../hours';
import { COLORS } from '../people';
import { STEP_LABEL } from '../rules';
import { ASKS } from './asks';
import { industryOf } from './index';
import { P, whenFrom, whoIs, type KitChat, type KitList, type KitRule, type Line } from './kit';
import { siteOf } from '../addresses';
import { anyTown } from '../general';
import { fill } from './fill';
import { helloIn } from '../hello';

const iso = (t: number) => new Date(t).toISOString();
const cents = (n: number) => Math.round(n * 100) / 100;
const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0 });
/** What a rule said back then: the name in it, and what nobody can know any more left out, the whole sentence. */
const bare = (text: string, first: string) => { const s = text.replace(/\{first\}/g, first); return s.split(/(?<=[.!?])\s+/).filter((x) => !/\{[\w ]+\}/.test(x)).join(' ').trim() || s.replace(/[\s:,]*\{[\w ]+\}/g, '').trim(); };
const pad = (x: number) => String(x).padStart(6, '0');

/** What each kind of person of a trade wants, in his own words. */
export const wantsOf = (kit?: string) => industryOf(kit)?.kit(whenFrom(Date.now())).wants;

export function dress(d: DemoData, plan: BusinessPlan): DemoData {
  const trade = industryOf(plan.kit, plan.size ?? '', plan.told?.places, plan.told?.how); if (!trade) return d;
  if (plan.kit === 'solo-contractor') d = { ...d, users: d.users.map((u) => (u.isCurrentUser ? { ...u, field: true } : u)), areas: d.areas.map((a) => (a.userIds.length ? a : { ...a, userIds: d.users.filter((u) => u.isCurrentUser).map((u) => u.id) })) }; // one man alone goes out himself: his day stands on the schedule, and he drives to every town
  const now = Date.now(), today = startOfDay(now), when = whenFrom(now), k = trade.kit(when), me = d.account; if (k.jobs) d = { ...d, products: d.products.map((p) => ((p.minutes ?? 0) > 540 ? { ...p, minutes: 480 } : p)) }; // a foundation takes days, and it starts with one whole day: longer than a day never fits anywhere
  const C = (first: string) => d.contacts[P(first)], id = (first: string) => C(first).id, whole = (first: string) => `${C(first).firstName} ${C(first).lastName}`;
  /** So many days back, at an hour people work, never in the future. */
  const back = (ago: number, seed: number) => Math.min(now - 9 * MIN, weekday(at(addDays(today, -ago), 560 + ((seed * 137) % 460))));
  const hours = (ago: number) => weekday(now - Math.max(0.15, ago) * HOUR);
  /** The hour a trade asks for, or the nearest one that works: nobody at two places, nothing on Friday after one, nothing on Saturday. */
  const busy: Record<string, [number, number][]> = {}, place = (who: number, on: number, minute: number, len: number): number => {
    for (let n = 0; n < 8; n++) {
      const day = addDays(today, on + n), wd = new Date(day).getDay(), close = wd === 5 ? 780 : minute >= 1020 ? 1410 : 1260; if (wd === 6) continue;
      const free = (m: number) => m + len <= close && !(busy[who] ??= []).some(([a, b]) => at(day, m) < b && at(day, m + len) > a), m = free(minute) ? minute : [540, 570, 600, 630, 660, 690, 720, 750, 780, 810, 840, 870, 900, 930, 960, 990, 1020, ...(minute >= 1020 ? [1080, 1140, 1200] : [])].sort((a, b) => Math.abs(a - minute) - Math.abs(b - minute)).find((x) => free(x) && (minute < 1020 || wd === 5 || x > 900));
      if (m !== undefined) { busy[who].push([at(day, m), at(day, m + len)]); return at(day, m); }
    }
    return at(addDays(today, on), minute);
  };
  const user = (i: number) => (d.users[i] ?? d.users[0]).id, day = (n: number) => addDays(today, n);

  // ── who is who ─────────────────────────────────────────────────────────
  const companies: Company[] = k.companies.map(([name, industry], i) => ({ ...(d.companies[i] ?? d.companies[0]), id: `co_${i + 1}`, name, industry, website: `https://${siteOf(name)}`, phone: `(845) 555-02${10 + i}`, contactIds: [] }));
  const firms = new Map(companies.map((c) => [c.name, c])), kind = new Map<string, string>();
  const contacts = d.contacts.map((c) => {
    const [role, firm, fields, tags, note] = whoIs(k, c.firstName), co = firm ? firms.get(firm) : undefined; kind.set(c.id, role); co?.contactIds.push(c.id);
    const fresh = !!tags?.includes('new'), was = +new Date(c.createdAt), made = fresh ? back(P(c.firstName) % 6, P(c.firstName)) : was > now - 45 * DAY ? was - (90 + (P(c.firstName) % 7) * 41) * DAY : was, chat = (plan.chats as KitChat[]).find((x) => x.who === c.firstName);
    return { ...c, dnd: !!tags?.includes('no texts'), createdAt: iso(weekday(made)), lastActivityAt: iso(chat?.ago !== undefined ? hours(chat.ago) : Math.max(weekday(made), Math.min(now - HOUR, +new Date(c.lastActivityAt)))), companyId: co?.id, tags: Array.from(new Set([role.toLowerCase(), ...(tags ?? [])])), customFields: { ...(k.roles.length > 1 ? { type: role } : {}), ...(fields ?? {}) }, notes: note ? [{ id: `note_${c.id}`, body: note, at: iso(back(6 + (P(c.firstName) % 40), P(c.firstName))), by: user(1) }] : [] };
  });
  const payers = contacts.filter((c) => kind.get(c.id) === k.roles[0]), payer = (i: number) => payers[i % payers.length].id;
  /** Records of the ready part keep their customer when he's one who pays, otherwise the next one who does. */
  const toPayer = (contactId: string, i: number) => (kind.get(contactId) === k.roles[0] ? contactId : payer(i));

  // ── the inbox ──────────────────────────────────────────────────────────
  const chats = plan.chats as KitChat[], whose = new Map<string, string>(), moved = new Map<string, number>();
  const conversations = d.conversations.map((v) => {
    const i = Number(v.id.slice(5)) - 1, chat = chats[i]; if (!chat?.who) return v; const last = weekday(awake(chat.ago === undefined ? +new Date(v.lastMessageAt) : hours(chat.ago))), mine = chat.us?.includes(chat.words.filter(Boolean).length - 1); whose.set(v.id, id(chat.who)); moved.set(v.id, last - +new Date(v.lastMessageAt));
    return { ...v, contactId: id(chat.who), lastMessageAt: iso(last), ...(chat.us ? { unread: !mine } : {}) };
  }).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt));
  let before = 0, talk = '';
  const messages: Message[] = d.messages.map((m) => {
    if (m.conversationId !== talk) { talk = m.conversationId; before = 0; } const by = moved.get(m.conversationId); if (by === undefined) return m; const n = Number(m.id.split('_').pop()), chat = chats[Number(m.conversationId.slice(5)) - 1], long = chat?.earlier?.[n];
    const t = Math.max(weekday(long === undefined ? +new Date(m.createdAt) + by : awake(hours((chat.ago ?? 0) + long))), before + 60_000); before = t; const ours = chat?.us ? chat.us.includes(n) : m.direction === 'outbound', turned = ours !== (m.direction === 'outbound');
    return { ...m, createdAt: iso(Math.min(t, now - 60_000)), ...(turned ? (ours ? { direction: 'outbound' as const, status: 'read' as const, by: user(1) } : { direction: 'inbound' as const, status: undefined, by: undefined, auto: undefined }) : {}) };
  });

  // ── WhatsApp: the group of the team, Status, ready answers ─────────────
  const group = conversations.find((c) => c.id === 'conv_group'); if (group) { group.group = { name: k.group.name, members: Array.from(new Set(k.group.words.map(([w]) => d.users[w]?.name ?? me.owner))) }; let n = 0; const t0 = hours(1.6); messages.forEach((m, i) => { if (m.conversationId !== 'conv_group') return; const x = k.group.words[n]; messages[i] = { ...m, body: x?.[1] ?? m.body, from: d.users[x?.[0] ?? 1]?.name ?? m.from, createdAt: iso(t0 - (k.group.words.length - n++) * 4 * MIN) }; }); for (; n < k.group.words.length; n++) { const id = `msg_group_${n}`, x = k.group.words[n]; messages.push({ id, conversationId: 'conv_group', direction: 'inbound', channel: 'whatsapp', body: x[1], from: d.users[x[0]]?.name, createdAt: iso(t0 - (k.group.words.length - n) * 4 * MIN) }); group.messageIds.push(id); } group.lastMessageAt = iso(t0 - 4 * MIN); }
  const statuses = d.statuses.map((x) => ({ ...x, replies: x.replies.map((r) => { const m = messages.find((y) => y.status_ === x.id), who = m && whose.get(m.conversationId); return who ? { ...r, contactId: who, at: m.createdAt } : r; }) }));
  const snippets = k.snippets.map(([name, body], i) => ({ id: `snip_${i + 1}`, name, body }));

  // ── his own lists ──────────────────────────────────────────────────────
  const lists = d.lists.map((l, i) => {
    const own = plan.lists[i] as KitList | undefined; if (!own || own.many !== l.many) return l;
    const fields = l.fields.map((f, j) => ({ ...f, ...(own.fields[j]?.sum ? { sum: own.fields[j].sum } : {}) })), tell = own.tell && fields.find((f) => f.name === own.tell!.field);
    return { ...l, fields, ...(tell ? { tell: { fieldId: tell.id, days: own.tell!.days, to: own.tell!.to, text: own.tell!.text } } : {}) };
  });
  const rowId = (tie?: string) => { const [many, first] = (tie ?? '').split('/'), l = lists.find((x) => x.many === many); return first?.startsWith('#') ? l?.rows[Number(first.slice(1))]?.id : l?.rows.find((r) => String(r.values[l.fields[0].id]) === first)?.id; };

  // ── the boards ─────────────────────────────────────────────────────────
  const pipelines: Pipeline[] = [], opportunities: Opportunity[] = [];
  k.boards.forEach((b, bi) => {
    const pipe: Pipeline = bi === 0 ? d.pipelines[0] : { id: `pipe_${bi + 1}`, name: b.name!, stages: b.steps!.map((name, order) => ({ id: `st_${bi + 1}_${order}`, name, order })) }, n = pipe.stages.length; pipelines.push(pipe);
    b.cards.forEach(([who, what, amount, step, days, tie], i) => {
      const s = Math.min(n, Math.max(1, step)) - 1, c = contacts[P(who)], q = bi * 40 + i, status = s === n - 2 ? 'won' : s === n - 1 ? 'lost' : 'open', touched = back(days ?? (status === 'open' ? (i * 3) % 6 : 4 + ((i * 7) % 24)), q), row = rowId(tie);
      opportunities.push({
        id: `opp_${opportunities.length + 1}`, name: what, contactId: c.id, businessName: companies.find((x) => x.id === c.companyId)?.name, pipelineId: pipe.id, stageId: pipe.stages[s].id, monetaryValue: cents(amount), status, ownerId: c.ownerId, followers: [], source: c.source, tags: [],
        activity: { calls: q % 3, sms: (q * 2) % 5, emails: q % 2, notes: (q * 5) % 3, tasks: q % 4 === 1 ? 1 : 0, appointments: s ? 1 : 0 }, lastActivityAt: iso(touched), createdBy: q % 3 === 0 ? 'By itself' : d.users[1]?.name ?? me.owner, createdAt: iso(Math.min(touched, back((days ?? 3) + 4 + s * 3, q + 3))), updatedAt: iso(touched), ...(row ? { customFields: { row } } : {}),
      });
    });
  });

  // ── the calendar ───────────────────────────────────────────────────────
  const appointments: Appointment[] = k.dates.map(([cal, who, title, on, minute, len, staff, status], i) => {
    const start = place(staff, on, minute, len), c = contacts[P(who)], done = start + len * MIN < now;
    return { id: `appt_${i + 1}`, calendarId: d.calendars[Math.min(cal, d.calendars.length - 1)].id, contactId: c.id, title, startTime: iso(start), endTime: iso(start + len * MIN), status: status ?? (done ? 'showed' : 'confirmed'), location: companies.find((x) => x.id === c.companyId)?.name ?? `${c.street}, ${c.town}`, userId: user(staff), createdAt: iso(Math.min(now - HOUR, weekday(start - (2 + (i % 6)) * DAY))) } as Appointment;
  }).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime));

  // ── money ──────────────────────────────────────────────────────────────
  const product = (name: string) => d.products.find((x) => name === x.name)?.id ?? d.products.find((x) => name.toLowerCase().includes(x.name.toLowerCase().split(',')[0]))?.id ?? '';
  /** Nobody sends a bill for one case: a wholesaler sells them by the ten, a factory by the hundred. */ const many = (name: string, qty: number, price: number, i: number) => (qty > 4 || price > 1000 || /half|sample|broken open/i.test(name) ? qty : /, (?:a case\b|case of\b|\d+ pounds\b)/i.test(name) ? [24, 12, 40, 18, 30, 10, 60, 16, 20][i % 9] : /, a hundred\b/i.test(name) ? [6, 12, 4, 10, 8][i % 5] : qty);
  const items = (l: Line[], i = 0): InvoiceLineItem[] => l.map(([name, n, unitPrice]) => [name, many(name, n, unitPrice, i + name.length), unitPrice] as const).map(([name, qty, unitPrice]) => ({ productId: product(name), name, qty, unitPrice })), sum = (l: InvoiceLineItem[]) => cents(l.reduce((t, x) => t + x.qty * x.unitPrice, 0));
  const invoices: Invoice[] = k.bills.map(([who, lines, status, ago, more], i) => {
    const l = items(lines, i), total = sum(l), issued = back(ago, i);
    return { id: `inv_${i + 1}`, number: `INV-${1001 + i}`, name: more?.name ?? l[0].name, contactId: id(who), status, issuedAt: iso(issued), dueAt: iso(status === 'overdue' ? beforeRest(Math.min(issued + 14 * DAY, now - DAY)) : overRest(issued + 14 * DAY)), lineItems: l, subtotal: total, tax: 0, total, ...(status === 'draft' ? {} : { sentAt: iso(Math.min(now, issued + 5 * MIN)) }), ...(status === 'paid' ? { paidAt: iso(Math.min(now, Math.max(issued + 5 * MIN, Math.min(now - HOUR / 2, weekday(issued + (1 + (i % 7)) * DAY))))), paidBy: (['card', 'bank', 'check'] as const)[i % 3] } : {}), ...(more?.monthly ? { recurring: 'monthly' } : {}) } as Invoice;
  });
  const estimates: Estimate[] = k.prices.map(([who, lines, status, ago, name], i) => {
    const l = items(lines, i), issued = back(ago, i + 5), yes = status === 'accepted' || status === 'invoiced';
    return { id: `est_${i + 1}`, number: `EST-${i + 1}`, name: name ?? l[0].name, contactId: id(who), status, issuedAt: iso(issued), validUntil: iso(overRest(issued + 30 * DAY)), lineItems: l, subtotal: sum(l), tax: 0, total: sum(l), sentAt: status === 'draft' ? undefined : iso(Math.min(now, issued + 5 * MIN)), acceptedAt: yes ? iso(Math.min(now - HOUR / 2, weekday(issued + 2 * DAY))) : undefined } as Estimate;
  });
  const papers: Paper[] = k.papers.map((x, i) => {
    const made = back(x.ago, i + 9), signed = x.status === 'completed' || x.status === 'archived';
    return { id: `doc_${i + 1}`, title: x.title, contactId: id(x.who), status: x.status, body: x.body, value: x.value, createdAt: iso(made), updatedAt: iso(made), sentAt: x.status === 'draft' ? undefined : iso(made), signedAt: signed ? iso(Math.min(now - HOUR / 2, weekday(made + 5 * HOUR))) : undefined, signedName: signed ? whole(x.who) : undefined } as Paper;
  });

  // ── jobs out in the field ──────────────────────────────────────────────
  const jobs: Job[] = [], visits: Visit[] = [], timeEntries: TimeEntry[] = [];
  (k.jobs ?? []).forEach((x, i) => {
    const n = i + 1, made = back(x.ago, i + 2); jobs.push({ id: `job_${n}`, number: `JOB-${pad(n)}`, title: x.lines[0][0], contactId: id(x.who), lines: x.lines.map(([name, qty, rate], j) => ({ id: `jl_${n}_${j}`, productId: product(name) || undefined, name, kind: 'service' as const, qty, rate })), createdAt: iso(weekday(made)), createdBy: user(1), notes: x.note ? [{ id: `jn_${n}`, body: x.note, at: iso(made), by: user(1) }] : [], invoiceIds: [], ...(x.closed ? { closed: true } : {}), ...(x.action ? { action: x.action } : {}) });
    x.visits.forEach(([staff, on, minute, len]) => {
      const v = visits.length + 1, same = appointments.find((a) => a.userId === user(staff) && a.contactId === id(x.who) && +new Date(a.startTime) === at(day(on), minute)), start = same ? +new Date(same.startTime) : place(staff, on, minute, len), end = start + len * MIN, status: VisitStatus = end < now ? 'completed' : start <= now ? 'checkedin' : start - 25 * MIN < now ? 'onway' : 'pending';
      visits.push({ id: `vis_${v}`, jobId: `job_${n}`, title: x.lines[0][0], start: iso(start), end: iso(end), userIds: [user(staff)], status, notes: [], checklist: (x.check ?? ['Took a picture before', 'Work done and tried out', 'Place left clean', 'Told the customer what was done']).map((title, j) => ({ id: `ck_${v}_${j}`, title, done: status === 'completed' || (status === 'checkedin' && j === 0), must: j === 1 })) });
      if (status === 'completed' || status === 'checkedin') timeEntries.push({ id: `te_${v}`, visitId: `vis_${v}`, userId: user(staff), start: iso(start + ((v * 3) % 9) * MIN), end: status === 'completed' ? iso(end - ((v * 5) % 14) * MIN) : undefined });
    });
  });

  // Whatever else stands on the calendar of somebody who goes out is a visit too, and a bill for work belongs to the job it was for.
  if (k.jobs) {
    const steps = ['Took a picture before', 'Work done and tried out', 'Place left clean', 'Told the customer what was done'], goesOut = new Set(d.users.filter((u) => u.field).map((u) => u.id)), services = d.products.filter((x) => x.kind === 'service'), words = (w: string): string[] => w.toLowerCase().match(/[a-z]{4,}/g) ?? [];
    const serviceFor = (title: string) => { const w = words(title), looks = services.find((x) => /comes and looks|comes out|come and look|walk-through|first look/i.test(x.name)); if (/^(look|measure|walk)/i.test(title) && looks) return looks; const best = services.map((x) => ({ x, n: words(x.name).filter((y) => w.includes(y)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n)[0]?.x; return best && best.price > 1000 && looks && !/new|goes in|put in/i.test(title) ? looks : best ?? looks; };
    const add = (title: string, contactId: string, made: number, start: number, end: number, who: string, lines: { name: string; qty: number; rate: number; productId?: string }[], more: Partial<Job> = {}, status?: VisitStatus) => {
      const n = jobs.length + 1, v = visits.length + 1, st: VisitStatus = status ?? (end < now ? 'completed' : start <= now ? 'checkedin' : start - 25 * MIN < now ? 'onway' : 'pending');
      jobs.push({ id: `job_${n}`, number: `JOB-${pad(n)}`, title, contactId, lines: lines.map((l, j) => ({ id: `jl_${n}_${j}`, kind: 'service' as const, ...l })), createdAt: iso(weekday(made)), createdBy: user(1), notes: [], invoiceIds: [], ...more });
      visits.push({ id: `vis_${v}`, jobId: `job_${n}`, title, start: iso(start), end: iso(end), userIds: [who], status: st, notes: [], checklist: steps.map((t, j) => ({ id: `ck_${v}_${j}`, title: t, done: st === 'completed' || (st === 'checkedin' && j === 0), must: j === 1 })) });
      if (st === 'completed' || st === 'checkedin') timeEntries.push({ id: `te_${v}`, visitId: `vis_${v}`, userId: who, start: iso(start + ((v * 3) % 9) * MIN), end: st === 'completed' ? iso(end - ((v * 5) % 14) * MIN) : undefined });
      return jobs[n - 1];
    };
    const free = (who: string, a: number, b: number) => !visits.some((v) => v.userIds.includes(who) && +new Date(v.start) < b && +new Date(v.end) > a);
    const jobOf = new Map<string, string>(jobs.map((j) => [j.id, j.contactId]));
    appointments.filter((x) => goesOut.has(x.userId ?? '') && x.status !== 'cancelled' && !/gives back|gets the key/i.test(x.title)).forEach((x) => {
      const start = +new Date(x.startTime), end = +new Date(x.endTime ?? x.startTime); if (visits.some((v) => jobOf.get(v.jobId) === x.contactId && Math.abs(+new Date(v.start) - start) < 14 * HOUR) || !free(x.userId!, start, end)) return;
      const p = serviceFor(x.title), j = add(x.title.split(', ')[0], x.contactId, Math.min(+new Date(x.createdAt ?? x.startTime), start - HOUR), start, end, x.userId!, [{ name: p?.name ?? x.title, qty: 1, rate: /inspect/i.test(x.title) ? 0 : p?.price ?? 0, ...(p ? { productId: p.id } : {}) }], x.status !== 'no_show' && (end < now - 2 * DAY || (end < now && /inspect/i.test(x.title))) ? { closed: true } : {}, x.status === 'no_show' ? 'noshow' : undefined); jobOf.set(j.id, x.contactId);
    });
    if (!trade.exact) invoices.filter((v) => !v.recurring && v.status !== 'draft' && !/half|third|deposit|to start|first payment|\brent\b|management/i.test(`${v.name} ${v.lineItems[0]?.name}`)).forEach((v, i) => {
      const name = v.lineItems[0]?.name ?? '', mine = jobs.filter((j) => j.contactId === v.contactId && !j.invoiceIds.length && visits.some((y) => y.jobId === j.id && +new Date(y.start) < now && Math.abs(+new Date(y.start) - +new Date(v.issuedAt)) < 6 * DAY)), who = [...goesOut][i % Math.max(1, goesOut.size)] ?? user(0), then = startOfDay(weekday(+new Date(v.issuedAt) - DAY)), start = [540, 630, 480, 660, 420].map((m) => at(then, m)).find((t) => free(who, t, t + 80 * MIN));
      const j = mine.find((x) => x.lines.some((l) => l.name === name)) ?? (serviceFor(name) && start && v.total < 12000 ? add(name, v.contactId, start - 2 * DAY, start, start + 80 * MIN, who, v.lineItems.map((l) => ({ name: l.name, qty: l.qty, rate: l.unitPrice, ...(l.productId ? { productId: l.productId } : {}) })), { closed: true }) : undefined);
      if (j) { v.jobId = j.id; j.invoiceIds.push(v.id); }
    });
    // A day out there is full: whoever goes out has his next house, at whatever hour somebody looks. Short work, for people who were customers before.
    const short = services.filter((x) => x.price > 0 && x.price <= 900 && (x.minutes ?? 60) <= 120 && (x.minutes ?? 60) >= 30 && !/plan|month|year|deposit|plus|\bfee\b|application/i.test(x.name)), today = startOfDay(now), last = new Date(now).getDay() === 5 ? 780 : Math.min(1230, Math.max(1050, minuteOf(now) + 170)), seen = new Set(visits.filter((v) => Math.abs(+new Date(v.start) - now) < 3 * DAY).map((v) => jobOf.get(v.jobId) ?? jobs.find((j) => j.id === v.jobId)?.contactId));
    const known = Array.from(new Set([...invoices.map((v) => v.contactId), ...estimates.map((v) => v.contactId), ...jobs.map((j) => j.contactId)])).filter((c) => !seen.has(c)); let turn = 0;
    if (!trade.exact && short.length > 2 && new Date(now).getDay() !== 6) [...goesOut].forEach((who, w) => {
      const now0 = minuteOf(now), late = now0 > 900; if (late && w > 1 && now0 > 1050) return; // in the evening two of them are still out
      for (let m = late ? Math.floor((now0 - 330) / 15) * 15 + w * 30 : 480 + w * 30, left = late ? 4 : 3; m < last && left && known.length;) {
        const p = short[turn % short.length], len = Math.ceil((p.minutes ?? 60) / 15) * 15, start = at(today, m); if (m + len > (last === 780 ? 780 : last + 30) || !free(who, start - 25 * MIN, start + (len + 25) * MIN)) { m += 15; continue; }
        const c = known.shift()!, j = add(p.name.split(',')[0], c, weekday(now - DAY - (turn % 3) * DAY), start, start + len * MIN, who, [{ name: p.name, qty: 1, rate: p.price, productId: p.id }]); jobOf.set(j.id, c); turn++; left--; m += len + 45;
      }
    });
    // The days before today were full too, so the hours of a week look like a week.
    if (!trade.exact && short.length) for (let b = 1, full = 0; full < 7 && b < 12; b++) {
      const t = addDays(today, -b), wd = new Date(t).getDay(); if (wd === 6) continue; full++; const slots = wd === 5 ? [540, 660] : [495, 615, 780, 900];
      [...goesOut].forEach((who, w) => slots.forEach((m, i) => {
        const p = short[(b * 5 + w * 3 + i) % short.length], len = Math.ceil((p.minutes ?? 60) / 15) * 15, start = at(t, m + w * 15); if ((b + w + i) % 6 === 0 || (wd === 5 && m + w * 15 + len > 780) || !free(who, start - 10 * MIN, start + (len + 10) * MIN)) return;
        const c = payers[(b * 11 + w * 7 + i * 3) % payers.length].id, j = add(p.name.split(',')[0], c, weekday(start - 2 * DAY), start, start + len * MIN, who, [{ name: p.name, qty: 1, rate: p.price, productId: p.id }], { closed: true }, 'completed'); jobOf.set(j.id, c);
      }));
    }
    // The next whole working day one of them drives all over the place, the way a day looks when jobs go in as the phone rings: for that day the shortest way is worth something.
    const small = services.filter((x) => x.price <= 900 && (x.minutes ?? 60) <= 90 && (x.minutes ?? 60) >= 30 && !/plan|month|year|deposit|plus|\bfee\b|application/i.test(x.name)), ahead = [1, 2, 3, 4, 5, 6].map((n) => addDays(today, n)).filter((t) => new Date(t).getDay() < 5).slice(0, 3);
    const spot = (c?: string) => contacts.find((x) => x.id === c)?.spot, of = (who: string, t: number) => visits.filter((v) => v.userIds.includes(who) && startOfDay(+new Date(v.start)) === t), crossing = ahead.flatMap((next, k) => [...goesOut].map((who, i) => ({ who, next, n: of(who, next).length, i: (of(who, next).some((v) => +new Date(v.end) - +new Date(v.start) > 3 * HOUR) ? 9 : of(who, next).length > 2 ? 3 : 0) + k * 1.2 + ((i + 1) % goesOut.size) / 10 }))).sort((a, b) => a.n + a.i - b.n - b.i)[0];
    if (!trade.exact && small.length && crossing && crossing.n < 4) {
      const { who, next } = crossing, home = d.users.find((u) => u.id === who)?.home, busy = new Set(visits.filter((v) => +new Date(v.start) > now - DAY).map((v) => jobOf.get(v.jobId) ?? jobs.find((j) => j.id === v.jobId)?.contactId)), can = [...known, ...payers.map((c) => c.id)].filter((c, i, l) => !busy.has(c) && l.indexOf(c) === i && !contacts.find((x) => x.id === c)?.dnd); let n = crossing.n, was = home; const round = [home, ...of(who, next).map((v) => spot(jobs.find((j) => j.id === v.jobId)?.contactId))].filter((p): p is { x: number; y: number } => !!p); // no two of them on top of each other
      for (const m of [540, 675, 810, 945]) {
        const mine = of(who, next).find((v) => +new Date(v.end) > at(next, m - 30) && +new Date(v.start) < at(next, m + 120)); if (mine) { was = spot(jobs.find((j) => j.id === mine.jobId)?.contactId) ?? was; continue; } if (n > 3) break;
        const p = small[turn % small.length], far = (x: string) => { const p = spot(x)!, d = Math.hypot(p.x - was!.x, p.y - was!.y); return d - (round.some((r) => Math.hypot(p.x - r.x, p.y - r.y) < 13) ? 100 : 0); }, c = can.filter((x) => spot(x) && was && Math.hypot(spot(x)!.x - was.x, spot(x)!.y - was.y) < 62).sort((a, b) => far(b) - far(a))[0]; if (!c) break; round.push(spot(c)!);
        const len = Math.ceil((p.minutes ?? 60) / 15) * 15, start = at(next, m), j = add(p.name.split(',')[0], c, weekday(now - DAY - (turn % 3) * DAY), start, start + len * MIN, who, [{ name: p.name, qty: 1, rate: p.price, productId: p.id }]); jobOf.set(j.id, c); can.splice(can.indexOf(c), 1); was = spot(c); turn++; n++;
      }
    }
    // What a worker has to know before he rings: every second house that's still to come has it on it.
    const KNOW = ['Side door. Beware of the dog.', 'Third floor, the bell at the side.', 'Park on the street, the driveway is new.', 'Go in through the back, the front door sticks.', 'Call when you leave, somebody has to open.'];
    jobs.filter((j) => !j.notes.length && visits.some((v) => v.jobId === j.id && v.status === 'pending')).forEach((j, i) => { if (i % 2 === 0) j.notes = [{ id: `jn_${j.id}`, body: KNOW[(i / 2) % KNOW.length], at: j.createdAt, by: j.createdBy ?? user(1) }]; });
  }

  // ── calls ──────────────────────────────────────────────────────────────
  const calls = k.calls.map((x, i): Call => {
    const base = { id: `call_${i + 1}`, contactId: id(x.who), createdAt: iso(hours(x.ago)) };
    if (x.kind === 'missed') return { ...base, direction: 'missed', durationSec: x.voicemail ? 18 : 0, did: x.did ?? ['Text went out by itself'], ...(x.voicemail ? { voicemailTranscript: x.voicemail } : {}) };
    const lines = x.lines?.map((text, j) => ({ who: (x.kind === 'outbound' ? j % 2 : (j + 1) % 2) ? ('us' as const) : ('caller' as const), text }));
    return { ...base, direction: x.kind === 'outbound' ? 'outbound' : 'inbound', durationSec: x.sec ?? 90 + ((i * 61) % 240), summary: x.about, did: x.did, lines, ...(x.kind === 'ai' ? { ai: true, answeredBy: 'va_1' } : { answeredBy: user(1 + (i % Math.max(1, Math.min(2, d.users.length - 1)))) }) };
  }).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  // ── tasks, projects, tickets ───────────────────────────────────────────
  const projects: Project[] = plan.projects.slice(0, 4).map((name, i) => { const x = k.projects?.[i]; return { id: `proj_${i + 1}`, name, color: COLORS[(i + 3) % COLORS.length], ownerId: user(x?.[1] ?? i % 3), dueAt: iso(dayEnd(weekday(day(x?.[2] ?? 14 + i * 12)))), ...(x?.[0] ? { contactId: id(x[0]) } : {}), ...(x?.[3] ? { about: x[3] } : {}) }; });
  const tasks: Task[] = k.tasks.map(([title, who, project, staff, column, on, how, steps], i) => ({ id: `task_${i + 1}`, title, dueDate: iso(dueBy(weekday(day(on)))), assigneeId: user(staff), contactId: who ? id(who) : undefined, priority: how ?? 'medium', status: column === 'done' ? 'completed' : 'open', column, projectId: projects[project]?.id, steps: (steps ?? []).map((t, j) => ({ id: `ts_${i}_${j}`, title: t.replace(/^✓ ?/, ''), done: t.startsWith('✓') })), comments: [], createdAt: iso(back(3 + (i % 12), i)) } as Task));
  const tickets: Ticket[] = k.tickets.map((x, i) => {
    const last = x.words.length - 1, created = back(x.ago, i + 4) - last * 25 * MIN;
    return { id: `tick_${i + 1}`, number: `${{ email: 'EM', whatsapp: 'WA', internal: 'IN' }[x.via]}-${702301 + i}`, title: x.title, contactId: id(x.who), channel: x.via, stage: x.stage, priority: x.how, assigneeId: x.staff === undefined ? undefined : user(x.staff), topic: x.topic, unread: last % 2 === 0, createdAt: iso(created), dueAt: iso(weekday(created + 2 * DAY)), thread: x.words.map((body, j) => ({ id: `tt_${i}_${j}`, from: j % 2 ? ('us' as const) : ('customer' as const), body, at: iso(Math.min(now - 6 * MIN, created + j * 25 * MIN)), ...(j % 2 ? { by: user(x.staff ?? 1) } : {}) })), notes: x.note ? [{ id: `tn_${i}`, body: x.note, at: iso(Math.min(now - 5 * MIN, created + HOUR)), by: user(1) }] : [] } as Ticket;
  });

  // ── forms, page, campaigns ─────────────────────────────────────────────
  const forms: FormDef[] = k.forms.map((f, i) => ({ id: i ? `form_${i + 2}` : 'form_1', name: f.name, createdAt: iso(back(90 + i * 20, i)), thanks: f.thanks, fields: f.fields.map((x, j) => ({ id: `ff_${i + 1}_${j}`, name: x.name, type: x.type, options: x.options, must: x.must })), rows: f.rows.map(([who, ago, ...values], r) => ({ id: `fr_${i + 1}_${r}`, at: iso(back(ago, r + i)), contactId: id(who), values: Object.fromEntries(f.fields.map((_, j) => [`ff_${i + 1}_${j}`, j === 0 ? whole(who) : j === 1 ? C(who).phone : values[j - 2] ?? ''])) })) }));
  const up = d.forms.find((f) => f.id === 'form_2'); // the sign-up page stands in every trade
  if (up) forms.unshift({ ...up, rows: k.signed.map(([who, ago, picked], r) => ({ id: `fu_${r + 1}`, at: iso(back(ago, r)), contactId: id(who), values: { [up.fields[0].id]: whole(who), [up.fields[1].id]: C(who).phone, [up.fields[2].id]: picked } })) });
  const pages: SitePage[] = d.pages.map((p, i) => (i ? p : { ...p, blocks: [{ id: 'pb_1', kind: 'top', title: k.page.title, text: anyTown(k.page.text, d.account.town), button: k.page.button }, { id: 'pb_2', kind: 'services', title: k.page.what }, { id: 'pb_3', kind: 'reviews', title: 'What people say' }, { id: 'pb_4', kind: 'form', title: k.page.form, formId: forms.find((f) => f.name === k.page.form)?.id ?? forms[0]?.id }, { id: 'pb_5', kind: 'hours', title: "When we're open" }, { id: 'pb_6', kind: 'foot' }] }));
  /** One email and one text went out in every trade, so nobody opens the numbers and reads 0. */
  const own = plan.office, town = (x: string) => x.replace(/\{town\}/g, d.account.town), went = (how: 'sms' | 'email') => k.campaigns.some((x) => x.how === how && x.status === 'sent');
  const mailed: typeof k.campaigns = !own ? [] : [...(went('email') ? [] : [{ how: 'email' as const, name: town(own.blog[0][0]), status: 'sent' as const, to: 'Everybody', day: -12, subject: town(own.blog[0][0]), words: `Hi {first},\n\n${town(own.blog[0][1])}\n\n${d.account.name}` }]), ...(went('sms') ? [] : [{ how: 'sms' as const, name: town(own.posts[0]).split(/[:.?!]/)[0], status: 'sent' as const, to: 'Everybody', day: -9, words: `Hi {first}! ${town(own.posts[0])} ${d.account.name}` }])];
  const campaigns: Campaign[] = [...k.campaigns, ...mailed].map((x, i) => {
    const to = contacts.filter((c) => !c.dnd && (x.to === 'Everybody' || c.tags.includes(x.to.toLowerCase()))).length, sent = x.status === 'sent', on = x.day < 0 ? back(-x.day, i + 1) : at(startOfDay(weekday(day(x.day))), 600);
    return { id: `cmp_${i + 1}`, type: x.how, name: x.name, status: x.status, audience: x.to === 'Everybody' ? 'Everybody' : `Tag: ${x.to.toLowerCase()}`, audienceSize: to, ...(sent ? { sentAt: iso(on) } : x.status === 'scheduled' ? { sendAt: iso(on) } : {}), metrics: !sent ? {} : x.how === 'email' ? { delivered: to, openRate: 0.5 + (i % 3) * 0.08, clickRate: 0.12, bounceRate: 0 } : { delivered: to, replyRate: 0.2 + (i % 3) * 0.1, optOutRate: 0 }, content: { subject: x.subject, body: x.words } } as Campaign;
  });

  // ── what runs by itself ────────────────────────────────────────────────
  const rules = plan.rules as KitRule[], workflows = d.workflows.filter((w) => !k.without?.includes(w.name)).map((w): typeof w => ({ ...w, status: w.status === 'draft' || (w.id.startsWith('wf_own_') && rules[Number(w.id.slice(7)) - 1]?.on === false) ? 'draft' : 'published' })).map((w) => { const r = w.id.startsWith('wf_own_') ? rules[Number(w.id.slice(7)) - 1] : undefined; return r?.minutes !== undefined ? { ...w, triggers: w.triggers?.map((t) => ({ ...t, minutes: r.minutes })) } : w; }), kept = new Set(workflows.map((w) => w.id));
  /** Who an automation is about: the workers when it talks of them, otherwise the ones who pay. */
  const about = (text: string) => k.roles.slice(1).find((r) => new RegExp(`\\b${r}`, 'i').test(text));
  const runs = d.runs.filter((r) => kept.has(r.workflowId)).map((r, i) => { const w = workflows.find((x) => x.id === r.workflowId)!, role = about(`${w.name} ${w.trigger}`), pool = role ? contacts.filter((c) => kind.get(c.id) === role) : payers; return { ...r, contactId: pool[(i * 3) % pool.length].id, log: r.log.map((l) => { const s = w.steps?.find((x) => STEP_LABEL[x.kind] === l.step && x.text); return l.did === 'Done' && s?.text ? { ...l, did: bare(s.text, pool[(i * 3) % pool.length].firstName) } : l; }) }; });

  // ── the AI at the desk ─────────────────────────────────────────────────
  const chatAgents = d.chatAgents.map((a, i) => (i ? a : { ...a, role: k.desk.chat, goals: k.desk.goals, rules: k.desk.chatRules, examples: k.desk.examples }));
  const voiceAgents = d.voiceAgents.map((a, i) => (i ? a : { ...a, greeting: helloIn(me.name, plan.kit, d.account.trade), job: k.desk.job.split(trade.plan(when).name).join(me.name), rules: k.desk.rules }));
  const sessions = [
    ...calls.filter((c) => c.ai).map((c, i) => ({ id: `ses_c${i + 1}`, agentId: 'va_1', contactId: c.contactId, channel: 'call' as const, at: c.createdAt, minutes: Math.max(1, Math.round(c.durationSec / 60)), messages: c.lines?.length ?? 0, did: c.did ?? [], callId: c.id })),
    ...conversations.filter((c) => c.channel === 'webchat').map((c, i) => ({ id: `ses_m${i + 1}`, agentId: 'ca_1', contactId: c.contactId, channel: 'webchat' as const, at: c.lastMessageAt, minutes: 6 + i, messages: c.messageIds.length, did: i ? ['Handed over to a person'] : ['Booked an appointment'], conversationId: c.id })),
  ].sort((a, b) => +new Date(b.at) - +new Date(a.at));
  const gaps = d.gaps.map((g) => g);
  const officeAgents = d.officeAgents.map((o) => (o.id === 'oa_2' ? { ...o, runs: o.runs.map((r, i) => ({ ...r, did: `Wrote you about ${opportunities[i * 3 + 1]?.name ?? 'a new one'}` })) } : o));

  // ── reviews and what's new ─────────────────────────────────────────────
  const reviews = d.reviews.map((r, i) => { const who = r.contactId ? toPayer(r.contactId, i * 2 + 1) : payer(i), c = contacts.find((x) => x.id === who)!; const was = r.author.split(' ')[0]; return { ...r, contactId: who, author: `${c.firstName} ${c.lastName}`, ...(r.replyText ? { replyText: r.replyText.replace(new RegExp(`\\b${was}\\b`, 'g'), c.firstName) } : {}) }; });
  const reviewRequests = d.reviewRequests.map((r, i) => ({ ...r, contactId: toPayer(r.contactId, i * 2 + 1) }));
  const say = (contactId?: string) => { const c = contacts.find((x) => x.id === contactId); return c ? `${c.firstName} ${c.lastName}` : 'Somebody'; }, miss = calls.find((c) => c.direction === 'missed'), got = invoices.find((v) => v.status === 'paid'), late = invoices.find((v) => v.status === 'overdue'), wrote = conversations.find((c) => c.unread), next = appointments.find((a) => +new Date(a.startTime) > now), row = forms[0]?.rows[0];
  const notifications = [
    miss && { type: 'missed_call' as const, title: 'Missed call', body: `${say(miss.contactId)} called. The text went out by itself.`, createdAt: miss.createdAt, read: false, link: '/conversations' },
    row && { type: 'new_lead' as const, title: 'New from the website', body: `${say(row.contactId)} sent in "${forms[0].name}".`, createdAt: row.at, read: false, link: '/contacts' },
    got && { type: 'payment' as const, title: 'Payment came in', body: `${say(got.contactId)} paid ${usd(got.total)}.`, createdAt: got.paidAt!, read: true, link: '/payments' },
    late && { type: 'payment' as const, title: 'An invoice is late', body: `${say(late.contactId)}, ${usd(late.total)}.`, createdAt: iso(back(1, 3)), read: true, link: '/payments' },
    wrote && { type: 'ticket' as const, title: 'Waits for an answer', body: `${say(wrote.contactId)} wrote.`, createdAt: wrote.lastMessageAt, read: false, link: '/conversations' },
    next && { type: 'appointment' as const, title: 'Coming up', body: `${next.title}, ${say(next.contactId)}.`, createdAt: iso(back(1, 8)), read: true, link: '/calendars' },
  ].flatMap((x, i) => (x ? [{ ...x, id: `n_${i + 1}` }] : [])).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

  const done = fill({
    ...d, companies, contacts, conversations, messages, lists, pipelines, opportunities, appointments, invoices, estimates, papers, calls, projects, tasks, tickets, forms, pages, campaigns, workflows, runs, chatAgents, voiceAgents, sessions, gaps, officeAgents, reviews, reviewRequests, notifications, statuses, snippets, phoneRules: { ...d.phoneRules, voicemailWords: k.voicemail },
    jobs, visits, timeEntries, requests: k.jobs ? d.requests.map((r, i) => { const ask = ASKS[plan.kit ?? '']?.[i], p = ask && d.products.find((x) => x.name === ask[0]); return { ...r, contactId: toPayer(r.contactId, i + 3), ...(r.jobId ? { jobId: jobs[0]?.id } : {}), ...(p ? { title: p.name, serviceIds: [p.id], about: ask[1], from: ask[2] } : {}) }; }) : [], areas: k.jobs ? d.areas : [],
  }, d, trade, k, when, now);
  // what his own lists say stands on the customer too, and where each one heard of him (onto.ts)
  const people = vips(heardOf(onto(done.contacts, done.lists), trade.key, madeOf(trade.key)?.pack.kind), done.invoices, trade.key);
  const all = { ...done, contacts: people, invoices: everyMonth(done.invoices, done.lists, d.products, now) };
  return { ...(trade.size === 'big' ? pastMoney(all, now) : all), opportunities: cameBy(done.opportunities, people, done.pipelines, done.users.filter((u) => !u.isCurrentUser && u.name)), leadSources: [...new Set(people.map((c) => c.source))].map((source) => ({ source, value: people.filter((c) => c.source === source).length })) };
}
