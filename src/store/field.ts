import type { Appointment, FieldRequest, ID, Invoice, Job, JobLine, ServiceArea, TimeEntry, Visit, VisitStatus } from '@/types';
import { dayKey, MIN, nextOpen } from '@/data/hours';
import { MOST_PHOTOS, nextShot, SITE_LIST, siteJob } from '@/data/more/field';
import { newId, nowIso, replace, spoken, type Get, type Set } from './base';
import { areaOf, bestRoute, coverFor, isCrew, jobMinutes, jobTotal, live, money, over, servicesOf, townsOf, zipAreaOf, type Plan } from './fieldMath';
import { depositOn } from './money';
import { fillNote, labelsOf, onJob, PLAIN_RULES, rulesOf, STATUSES, usualLabel, VISIT_WORDS, type Checklist, type FieldRules, type Label, type OfficeNote } from './fieldRules';

export { VISIT_WORDS };

type Line = { productId?: ID; name: string; qty?: number; rate?: number; minutes?: number; kind?: JobLine['kind'] };
/** The same hour stands in his calendar and in Field Services. Moved or cancelled in the calendar, the visit goes along: until Dec 25 "Move Katz to Sunday" was answered with "Luis sees Katz tomorrow at 9 AM". */
export function along(s: { visits: Visit[]; jobs: Job[] }, was: Appointment, now: { startTime?: string; endTime?: string; userId?: ID; status?: Appointment['status'] }): Visit[] {
  if (was.blocked || !was.userId || (!now.startTime && !now.userId && !now.status)) return s.visits; const twin = s.visits.find((v) => v.start === was.startTime && v.userIds.includes(was.userId!) && (v.status === 'pending' || v.status === 'onway') && s.jobs.find((j) => j.id === v.jobId)?.contactId === was.contactId); if (!twin) return s.visits;
  const start = now.startTime ?? twin.start, len = +new Date(twin.end) - +new Date(twin.start), status = now.status === 'cancelled' ? 'cancelled' as const : now.status === 'no_show' ? 'noshow' as const : now.startTime && twin.status === 'onway' ? 'pending' as const : twin.status;
  return s.visits.map((v) => (v.id === twin.id ? { ...v, start, end: new Date(+new Date(start) + len).toISOString(), status, ...(now.userId ? { userIds: [now.userId, ...v.userIds.filter((u) => u !== was.userId && u !== now.userId)] } : {}) } : v));
}
export interface FieldSlice {
  addRequest: (x: { contactId: ID; title: string; about?: string; serviceIds?: ID[]; goodIds?: ID[]; photos?: string[]; notes?: FieldRequest['notes']; from?: string }) => FieldRequest;
  updateRequest: (id: ID, patch: Partial<FieldRequest>) => void;
  removeRequest: (id: ID) => void;
  jobFromRequest: (id: ID) => Job | undefined;
  /** The customer said yes: the same lines as a job. A bill that's made already hangs on it. */
  jobFromEstimate: (id: ID) => Job | undefined;
  /** The same once more, new and without a visit or a job. */
  copyRequest: (id: ID) => FieldRequest | undefined;
  /** One more picture on it: his own, or the next made-up one. False when ten stand there. */
  addPhoto: (id: ID, photo?: string) => boolean;
  addRequestNote: (id: ID, body: string) => void;
  /** Somebody comes and looks before there's a price. Once more = the visit that's there moves. */
  bookSite: (x: { requestId: ID; start: number; minutes?: number; userIds: ID[]; tell?: boolean }) => Visit | undefined;

  addJob: (x: { contactId: ID; title?: string; lines?: Line[]; requestId?: ID; estimateId?: ID }) => Job;
  updateJob: (id: ID, patch: Partial<Job>) => void;
  addJobLine: (id: ID, line: Line) => void;
  updateJobLine: (id: ID, lineId: ID, patch: Partial<JobLine>) => void;
  removeJobLine: (id: ID, lineId: ID) => void;
  addJobNote: (id: ID, body: string) => void;
  /** Takes the visits that didn't happen yet away and keeps the ones that did. */
  cancelJob: (id: ID) => void;
  removeJob: (id: ID) => void;
  /** Everything on the job, or only what isn't billed yet. */
  invoiceJob: (id: ID, /** Only so much of it now, the rest later. */ part?: number) => Invoice | undefined;

  /** said = the time in the words the customer picked: "Tuesday between 9 AM and 12 PM". */
  addVisit: (x: { jobId: ID; start: number; minutes?: number; userIds: ID[]; title?: string; anytime?: boolean; tell?: boolean; said?: string }) => Visit;
  updateVisit: (id: ID, patch: Partial<Visit>) => void;
  /** Another hour, another person (null = nobody yet), or both. The customer hears it when tell is on. */
  moveVisit: (id: ID, to: { start?: number; userId?: ID | null; tell?: boolean }) => void;
  /** Writes the customer the time as it stands now. False when he doesn't want messages. */
  tellVisit: (id: ID) => boolean;
  /** label = the team's own word for it, when it isn't the usual one. */
  setVisitStatus: (id: ID, status: VisitStatus, label?: ID) => void;
  tickVisit: (id: ID, itemId: ID) => void;
  /** Writes, picks or dates a point of the checklist. Nothing = open again. */
  fillVisit: (id: ID, itemId: ID, value: string) => void;
  addVisitNote: (id: ID, body: string) => void;
  removeVisit: (id: ID) => void;

  startTimer: (visitId: ID, userId: ID) => void;
  stopTimer: (visitId: ID, userId: ID) => void;
  addTime: (x: Omit<TimeEntry, 'id'>) => void;
  updateTime: (id: ID, patch: Partial<TimeEntry>) => void;
  removeTime: (id: ID) => void;

  planRoute: (userId: ID, day: number, unlocked: ID[]) => Plan | undefined;
  applyRoute: (plan: Plan, o?: { tell?: boolean }) => void;
  /** "Yossi isn't coming today": the day is off, his visits go to who's free. tell = whose hour changes gets a text. What nobody can take stands without a name. Returns what changed. */
  coverDay: (userId: ID, day: number, o?: { tell?: boolean }) => { visitId: ID; userId?: ID; start?: number; sameDay: boolean }[];

  /** Goes out to customers from now on, or not any more. Counts for every area. */
  putOnSchedule: (userId: ID, on: boolean) => void;

  /** He goes to these ZIP codes and nowhere else. None = he goes everywhere again. */
  onlyZips: (userId: ID, zips: string[]) => void;

  addArea: (x: Omit<ServiceArea, 'id'>) => ServiceArea;
  updateArea: (id: ID, patch: Partial<ServiceArea>) => void;
  removeArea: (id: ID) => void;

  fieldRules: FieldRules;
  setFieldRules: (patch: Partial<Omit<FieldRules, 'rev'>>) => void;
  /** The words for the states, in their order. The first of a state is the usual one; a visit keeps the word it had. */
  setLabels: (list: Label[]) => void;
  /** Makes or changes a checklist. Visits that are still to come get it at once. */
  putChecklist: (c: Omit<Checklist, 'id'> & { id?: ID }) => Checklist;
  dropChecklist: (id: ID) => void;
  /** Puts a list on this one job too. */
  attachChecklist: (jobId: ID, listId: ID) => void;
}

export const fieldSlice = (set: Set, get: Get): FieldSlice => {
  const next = (list: { number: string }[]) => String(Math.max(0, ...list.map((x) => Number(x.number.replace(/\D/g, '')) || 0)) + 1).padStart(6, '0');
  const line = (l: Line): JobLine => { const p = get().products.find((x) => (l.productId ? x.id === l.productId : x.name.toLowerCase() === l.name.toLowerCase())); return { id: newId('jl'), productId: p?.id, name: l.name || p?.name || 'Work', kind: l.kind ?? p?.kind ?? 'service', qty: l.qty ?? 1, rate: l.rate ?? p?.price ?? 0, ...(l.minutes ? { minutes: l.minutes } : {}) }; };
  const jobOf = (v?: Visit) => get().jobs.find((j) => j.id === v?.jobId);
  const clockOf = (t: number) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  /** "Tuesday at 2:00 PM", or with an arrival window "Tuesday between 2:00 PM and 2:30 PM". */
  const day = (t: number) => spoken(t).replace(/ at .*$/, '');
  const promised = (t: number) => { const w = rulesOf(get()).window; return w ? `${spoken(t).replace(/ at .*$/, '')} between ${clockOf(t)} and ${clockOf(t + w * MIN)}` : spoken(t); };
  const items = (j?: Job): Visit['checklist'] => rulesOf(get()).checklists.filter((l) => onJob(l, j)).flatMap(fresh);
  const fresh = (l: Checklist): Visit['checklist'] => l.items.map((x) => ({ ...x, id: newId('ck'), done: false, list: l.id }));
  /** A list as it is now on a visit that's still to come: what was done already stays done. */
  const renew = (v: Visit, l: Checklist, was: Checklist | undefined, on: boolean): Visit => {
    const mine = (c: Visit['checklist'][number]) => c.list === l.id || (!c.list && !!was?.items.some((i) => i.title === c.title)), old = v.checklist.filter(mine), at = v.checklist.findIndex(mine); if (!on && !old.length) return v;
    const now = on ? fresh(l).map((x, i) => { const had = old.find((c) => c.title === l.items[i].title) ?? old.find((c) => c.title === was?.items.find((y) => y.id === l.items[i].id)?.title); return had ? { ...x, id: had.id, done: had.done, value: had.value } : x; }) : old.filter((c) => c.done), rest = v.checklist.filter((c) => !mine(c));
    return { ...v, checklist: at < 0 ? [...rest, ...now] : [...rest.slice(0, at), ...now, ...rest.slice(at)] };
  };
  const ahead = (v: Visit) => v.status === 'pending' || v.status === 'onway' || v.status === 'checkedin';
  const office = (kind: OfficeNote, j: Job, title: string, body: string) => { if (rulesOf(get()).office[kind]) get().tell({ type: 'job', title, body: `${body}, ${nameOf(j.contactId)}`, link: '/field-services/jobs' }); };
  const nameOf = (id: ID) => { const c = get().contacts.find((x) => x.id === id); return c ? `${c.firstName} ${c.lastName}`.trim() : 'somebody'; };
  const wants = (contactId?: ID) => { const c = get().contacts.find((x) => x.id === contactId); return !!c && !c.dnd; };
  const names = (ids: ID[]) => ids.map((i) => get().users.find((u) => u.id === i)?.name.split(' ')[0]).filter(Boolean).join(' and ');
  return {
    addRequest: (x) => { const r: FieldRequest = { id: newId('req'), number: `REQ-${next(get().requests)}`, about: '', serviceIds: [], status: 'new', createdAt: nowIso(), ...x }; set((s) => ({ requests: [r, ...s.requests] })); if (rulesOf(get()).office.request) get().tell({ type: 'job', title: 'New request', body: x.title, link: '/field-services/requests' }); get().emit('request.created', { contactId: x.contactId, ref: { kind: 'request', id: r.id } }); return r; },
    updateRequest: (id, patch) => set((s) => ({ requests: replace(s.requests, id, patch) })),
    removeRequest: (id) => set((s) => { const looks = s.jobs.filter((j) => j.siteOf === id).map((j) => j.id); return { requests: s.requests.filter((r) => r.id !== id), ...(looks.length ? { jobs: s.jobs.filter((j) => !looks.includes(j.id)), visits: s.visits.filter((v) => !looks.includes(v.jobId)) } : {}) }; }),
    jobFromRequest: (id) => { const r = get().requests.find((x) => x.id === id); if (!r) return undefined; const j = get().addJob({ contactId: r.contactId, title: r.title, lines: [...r.serviceIds, ...(r.goodIds ?? [])].map((p) => ({ productId: p, name: '' })), requestId: id }); [...(r.notes ?? [])].reverse().forEach((n) => get().addJobNote(j.id, n.body)); set((s) => ({ requests: replace(s.requests, id, { status: 'converted', jobId: j.id }) })); return j; },
    jobFromEstimate: (id) => {
      const e = get().estimates.find((x) => x.id === id); if (!e) return undefined; const there = get().jobs.find((j) => j.id === e.jobId); if (there) return there;
      const j = get().addJob({ contactId: e.contactId, title: e.name, estimateId: id, requestId: e.requestId, lines: e.lineItems.map((l) => ({ productId: l.productId || undefined, name: l.name, qty: l.qty, rate: l.unitPrice })) }), bill = get().invoices.find((v) => v.id === e.invoiceId) ?? depositOn(get().invoices, id);
      set((s) => ({ estimates: replace(s.estimates, id, { jobId: j.id }), ...(e.requestId ? { requests: replace(s.requests, e.requestId, { jobId: j.id }) } : {}), ...(bill ? { invoices: replace(s.invoices, bill.id, { jobId: j.id }), jobs: replace(s.jobs, j.id, { invoiceIds: [bill.id] }) } : {}) }));
      // the hour he was told when he said yes is the job's first visit
      const told = get().appointments.find((a) => a.contactId === e.contactId && a.title === e.name && a.status === 'confirmed' && +new Date(a.startTime) > Date.now()); if (told) get().addVisit({ jobId: j.id, start: +new Date(told.startTime), minutes: Math.max(jobMinutes(get(), j), (+new Date(told.endTime) - +new Date(told.startTime)) / MIN), userIds: get().users.some((u) => u.id === told.userId && isCrew(u)) ? [told.userId!] : [] });
      return get().jobs.find((x) => x.id === j.id);
    },
    copyRequest: (id) => { const r = get().requests.find((x) => x.id === id); if (!r) return undefined; const n: FieldRequest = { ...r, id: newId('req'), number: `REQ-${next(get().requests)}`, status: 'new', createdAt: nowIso(), siteVisitId: undefined, jobId: undefined, estimateId: undefined, reason: undefined }; set((s) => ({ requests: [n, ...s.requests] })); return n; },
    addPhoto: (id, photo) => { const l = get().requests.find((x) => x.id === id)?.photos ?? []; if (l.length >= MOST_PHOTOS || !get().requests.some((x) => x.id === id)) return false; set((s) => ({ requests: replace(s.requests, id, { photos: [...l, photo ?? nextShot(l)] }) })); return true; },
    addRequestNote: (id, body) => { if (body.trim()) set((s) => ({ requests: s.requests.map((r) => (r.id === id ? { ...r, notes: [{ id: newId('note'), body: body.trim(), at: nowIso(), by: 'u_me' }, ...(r.notes ?? [])] } : r)) })); },
    bookSite: (x) => {
      const r = get().requests.find((y) => y.id === x.requestId), was = get().visits.find((v) => v.id === r?.siteVisitId && ahead(v)); if (!r) return undefined;
      if (was) { get().updateVisit(was.id, { start: new Date(x.start).toISOString(), end: new Date(x.start + (x.minutes ?? 45) * MIN).toISOString(), userIds: x.userIds, status: 'pending', anytime: undefined }); if (x.tell) get().tellVisit(was.id); return get().visits.find((v) => v.id === was.id); }
      const j = siteJob(r, newId('job')); set((s) => ({ jobs: [...s.jobs, j] })); const v = get().addVisit({ jobId: j.id, start: x.start, minutes: x.minutes ?? 45, userIds: x.userIds, tell: x.tell }); get().updateVisit(v.id, { checklist: SITE_LIST.map((title) => ({ id: newId('ck'), title, done: false, list: 'site' })) });
      set((s) => ({ requests: replace(s.requests, r.id, { siteVisitId: v.id, ...(r.status === 'new' || r.status === 'action' ? { status: 'scheduled' as const } : {}) }) })); return get().visits.find((y) => y.id === v.id);
    },

    addJob: (x) => { const fee = areaOf(get(), get().contacts.find((c) => c.id === x.contactId))?.fee, lines = [...(x.lines ?? []), ...(fee && x.lines?.length ? [{ name: 'Travel fee', kind: 'product' as const, rate: fee }] : [])].map(line), j: Job = { id: newId('job'), number: `JOB-${next(get().jobs)}`, title: x.title?.trim() || lines[0]?.name || get().account.work.one, contactId: x.contactId, lines, createdAt: nowIso(), createdBy: 'u_me', notes: [], invoiceIds: [], requestId: x.requestId, estimateId: x.estimateId }; set((s) => ({ jobs: [j, ...s.jobs] })); return j; },
    updateJob: (id, patch) => { const was = get().jobs.find((j) => j.id === id); set((s) => ({ jobs: replace(s.jobs, id, patch) })); if (was && patch.closed && !was.closed) get().emit('job.status', { contactId: was.contactId, only: 'closed', ref: { kind: 'job', id }, vars: { service: was.title } }); },
    addJobLine: (id, l) => set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, lines: [...j.lines, line(l)] } : j)) })),
    updateJobLine: (id, lineId, patch) => set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, lines: replace(j.lines, lineId, patch) } : j)) })),
    removeJobLine: (id, lineId) => set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, lines: j.lines.filter((l) => l.id !== lineId) } : j)) })),
    addJobNote: (id, body) => { if (body.trim()) set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, notes: [{ id: newId('note'), body: body.trim(), at: nowIso(), by: 'u_me' }, ...j.notes] } : j)) })); },
    cancelJob: (id) => set((s) => ({ jobs: replace(s.jobs, id, { cancelled: true }), visits: s.visits.map((v) => (v.jobId === id && v.status === 'pending' ? { ...v, status: 'cancelled' } : v)) })),
    removeJob: (id) => set((s) => ({ jobs: s.jobs.filter((j) => j.id !== id), visits: s.visits.filter((v) => v.jobId !== id) })),
    invoiceJob: (id, part) => { const j = get().jobs.find((x) => x.id === id); const m = j && money(get(), j); if (!j || !m || !j.lines.length || (m.invoiced && !m.left)) return undefined; const tax = j.lines.every((l) => !l.rate || get().products.find((p) => p.id === l.productId)?.noTax) ? { tax: null } : {}, dep = get().invoices.find((v) => v.depositOf && !v.voidAt && j.invoiceIds.includes(v.id)); if (part && part > 0 && part < m.left - 0.004) { const n = j.invoiceIds.filter((x) => get().invoices.some((v) => v.id === x && v.jobPart)).length + 1, v = get().addInvoice({ contactId: j.contactId, name: `${j.title}, part ${n}`, items: [{ name: `${j.title}, part ${n}`, unitPrice: part }], jobId: id, ...tax }); get().updateInvoice(v.id, { jobPart: true }); return get().invoices.find((x) => x.id === v.id); }
      if (dep) return get().fromDeposit(dep.id, { contactId: j.contactId, name: j.title, jobId: id, items: j.lines.map((l) => ({ productId: l.productId, name: l.name, qty: l.qty, unitPrice: l.rate })), ...tax }); return get().addInvoice({ contactId: j.contactId, name: j.title, items: m.invoiced ? [{ name: `${j.title}, what's left`, unitPrice: m.left }] : j.lines.map((l) => ({ productId: l.productId, name: l.name, qty: l.qty, unitPrice: l.rate })), jobId: id, ...tax }); },

    addVisit: (x) => {
      const j = get().jobs.find((y) => y.id === x.jobId), minutes = x.minutes ?? (j ? jobMinutes(get(), j) : 60), v: Visit = { id: newId('vis'), jobId: x.jobId, title: x.title ?? j?.title ?? 'Visit', start: new Date(x.start).toISOString(), end: new Date(x.start + minutes * MIN).toISOString(), anytime: x.anytime, userIds: x.userIds, status: 'pending', notes: [], checklist: items(j) };
      set((s) => ({ visits: [...s.visits, v], jobs: j?.action ? replace(s.jobs, j.id, { action: undefined }) : s.jobs })); if (j) { get().happened(j.contactId, 'job', `${v.title}, ${spoken(x.start)}${x.userIds.length ? `, with ${names(x.userIds)}` : ''}`, { kind: 'visit', id: v.id }); const note = rulesOf(get()).notes.scheduled, when = x.said ?? (x.anytime ? day(x.start) : promised(x.start)); if (x.tell && note.on && wants(j.contactId) && !get().workflows.some((w) => w.status === 'published' && w.triggers?.some((t) => t.kind === 'visit.scheduled'))) get().write(j.contactId, fillNote(note.text, { when, worker: names(x.userIds), service: v.title, first: get().contacts.find((c) => c.id === j.contactId)?.firstName }), { auto: 'Field services', channel: note.by, subject: `Your visit: ${v.title}` }); get().emit('visit.scheduled', { contactId: j.contactId, ref: { kind: 'visit', id: v.id }, vars: { when: x.said ?? (x.anytime ? day(x.start) : spoken(x.start)), worker: names(x.userIds), service: v.title } }); } return v;
    },
    updateVisit: (id, patch) => set((s) => ({ visits: replace(s.visits, id, patch) })),
    moveVisit: (id, to) => {
      const v = get().visits.find((x) => x.id === id); if (!v) return; const len = +new Date(v.end) - +new Date(v.start), start = to.start ?? +new Date(v.start), users = to.userId === null ? [] : to.userId ? [to.userId, ...v.userIds.slice(1).filter((u) => u !== to.userId)] : v.userIds;
      const who = jobOf(v)?.contactId, twin = get().appointments.find((a) => a.startTime === v.start && a.contactId === who && a.status !== 'cancelled' && !!a.userId && v.userIds.includes(a.userId)); /* the same thing in the calendar goes along */
      set((s) => ({ visits: replace(s.visits, id, { start: new Date(start).toISOString(), end: new Date(start + len).toISOString(), userIds: users, ...(v.status === 'onway' ? { status: 'pending' as const } : {}), ...(to.start !== undefined ? { anytime: undefined } : {}) }), ...(twin ? { appointments: replace(s.appointments, twin.id, { startTime: new Date(start).toISOString(), endTime: new Date(start + +new Date(twin.endTime) - +new Date(twin.startTime)).toISOString(), userId: users[0] ?? twin.userId }) } : {}) })); if (to.tell) get().tellVisit(id);
    },
    tellVisit: (id) => { const v = get().visits.find((x) => x.id === id), j = jobOf(v), note = rulesOf(get()).notes.moved; if (!v || !j || !note.on || !wants(j.contactId)) return false; get().write(j.contactId, fillNote(note.text, { when: v.anytime ? day(+new Date(v.start)) : promised(+new Date(v.start)), worker: names(v.userIds), service: v.title, first: get().contacts.find((c) => c.id === j.contactId)?.firstName }), { auto: 'Field services', channel: note.by, subject: `Your visit: ${v.title}` }); return true; },
    setVisitStatus: (id, status, word) => {
      const v = get().visits.find((x) => x.id === id), j = jobOf(v), rules = rulesOf(get()), label = word && word !== usualLabel(rules, status).id ? word : undefined; if (!v || (v.status === status && v.label === label)) return; set((s) => ({ visits: replace(s.visits, id, { status, label }), ...(status === 'cancelled' && j ? { appointments: s.appointments.map((a) => (a.startTime === v.start && a.contactId === j.contactId && a.status === 'confirmed' && !!a.userId && v.userIds.includes(a.userId) ? { ...a, status: 'cancelled' as const } : a)) } : {}) })); if (v.status === status) return;
      if (status === 'checkedin' && rules.clock) v.userIds.forEach((u) => get().startTimer(id, u)); if (status === 'completed' || status === 'noshow') v.userIds.forEach((u) => get().stopTimer(id, u));
      if (j) { if (status === 'completed') get().happened(j.contactId, 'job', `${v.title}: done`, { kind: 'visit', id }); get().emit('visit.status', { contactId: j.contactId, only: status, ref: { kind: 'visit', id }, vars: { worker: names(v.userIds), when: spoken(v.start), service: v.title } }); if (status === 'completed') get().emit('appointment.done', { contactId: j.contactId, ref: { kind: 'visit', id } }); }
      if (j?.siteOf) { const r = get().requests.find((x) => x.id === j.siteOf); if (r && (r.status === 'scheduled' || r.status === 'new' || r.status === 'action')) set((s) => ({ requests: replace(s.requests, r.id, { status: over({ ...v, status }) ? 'action' : 'scheduled' }) })); if (status !== 'onway') return; } // he looked: now it needs a price
      if (j && status === 'completed') { office('completed', j, 'Visit completed', v.title); const mine = get().visits.filter((x) => x.jobId === j.id && live(x)); if (rules.billDone && jobTotal(j) > 0 && mine.every(over)) get().invoiceJob(j.id); }
      if (j && status === 'noshow') office('noshow', j, 'Nobody was there', v.title); if (j && status === 'cancelled') office('cancelled', j, 'Visit cancelled', v.title);
      // "On my way" is pressed by a person, now. Tomorrow morning it wouldn't be true any more, so it doesn't wait for the quiet hours to end.
      if (j && status === 'onway' && nextOpen(Date.now(), get().account.hours) > Date.now()) { const late = get().runs.filter((r) => !r.endedAt && r.ref?.id === id && r.left.length === 1 && r.at > Date.now()); if (late.length) { set((s) => ({ runs: s.runs.map((r) => (late.some((l) => l.id === r.id) ? { ...r, at: Date.now(), rush: true } : r)) })); get().tick(); } }
    },
    tickVisit: (id, item) => set((s) => ({ visits: s.visits.map((v) => (v.id === id ? { ...v, checklist: v.checklist.map((c) => (c.id === item ? { ...c, done: !c.done } : c)) } : v)) })),
    fillVisit: (id, item, value) => set((s) => ({ visits: s.visits.map((v) => (v.id === id ? { ...v, checklist: v.checklist.map((c) => (c.id === item ? { ...c, value: value.trim() ? value : undefined, done: !!value.trim() } : c)) } : v)) })),
    addVisitNote: (id, body) => { if (body.trim()) set((s) => ({ visits: s.visits.map((v) => (v.id === id ? { ...v, notes: [{ id: newId('note'), body: body.trim(), at: nowIso(), by: 'u_me' }, ...v.notes] } : v)) })); },
    removeVisit: (id) => set((s) => { const site = s.requests.find((r) => r.siteVisitId === id), j = s.visits.find((v) => v.id === id)?.jobId; return { visits: s.visits.filter((v) => v.id !== id), timeEntries: s.timeEntries.filter((t) => t.visitId !== id), ...(site ? { jobs: s.jobs.filter((x) => x.id !== j || !x.siteOf), requests: replace(s.requests, site.id, { siteVisitId: undefined, ...(site.status === 'scheduled' ? { status: 'new' as const } : {}) }) } : {}) }; }),

    startTimer: (visitId, userId) => set((s) => (s.timeEntries.some((t) => t.visitId === visitId && t.userId === userId && !t.end) ? {} : { timeEntries: [{ id: newId('te'), visitId, userId, start: nowIso() }, ...s.timeEntries] })),
    stopTimer: (visitId, userId) => set((s) => ({ timeEntries: s.timeEntries.map((t) => (t.visitId === visitId && t.userId === userId && !t.end ? { ...t, end: nowIso() } : t)) })),
    addTime: (x) => set((s) => ({ timeEntries: [{ ...x, id: newId('te') }, ...s.timeEntries] })),
    updateTime: (id, patch) => set((s) => ({ timeEntries: replace(s.timeEntries, id, { ...patch, edited: nowIso() }) })),
    removeTime: (id) => set((s) => ({ timeEntries: s.timeEntries.filter((t) => t.id !== id) })),

    planRoute: (userId, day, unlocked) => { const u = get().users.find((x) => x.id === userId); return u ? bestRoute(get(), u, day, unlocked) : undefined; },
    applyRoute: (p, o) => { set((s) => ({ visits: s.visits.map((v) => { const m = p.moves.find((x) => x.visitId === v.id); return m ? { ...v, start: new Date(m.start).toISOString(), end: new Date(m.end).toISOString() } : v; }) })); if (o?.tell) p.moves.forEach((m) => get().tellVisit(m.visitId)); },
    coverDay: (userId, day, o) => {
      const l = coverFor(get(), userId, day), k = dayKey(day); set((s) => ({ users: s.users.map((u) => (u.id === userId && !u.daysOff?.includes(k) ? { ...u, daysOff: [...(u.daysOff ?? []), k] } : u)) }));
      l.forEach((x) => { const was = get().visits.find((v) => v.id === x.visitId); get().moveVisit(x.visitId, x.slot ? { start: x.slot.start, userId: x.slot.userId, tell: o?.tell && +new Date(was!.start) !== x.slot.start } : { userId: null }); });
      return l.map((x) => ({ visitId: x.visitId, userId: x.slot?.userId, start: x.slot?.start, sameDay: x.sameDay }));
    },

    putOnSchedule: (id, on) => set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, field: on, home: u.home ?? { x: 50, y: 50 } } : u)), areas: on ? s.areas.map((a) => (a.userIds.includes(id) || (a.zips?.length && a.userIds.length === 1) ? a : { ...a, userIds: [...a.userIds, id] })) : s.areas })),

    onlyZips: (id, zips) => set((s) => {
      const own = zipAreaOf(s, id), u = s.users.find((x) => x.id === id), l = [...new Set(zips.map((z) => z.trim().slice(0, 5)).filter(Boolean))]; if (!u) return {};
      if (!l.length) return { areas: s.areas.filter((a) => a.id !== own?.id).map((a) => (own && !a.userIds.includes(id) ? { ...a, userIds: [...a.userIds, id] } : a)) };
      const area: ServiceArea = { ...(own ?? { id: newId('area'), name: `${u.name.split(' ')[0]}'s ZIP codes`, radius: 5, spot: u.home ?? { x: 50, y: 50 }, userIds: [id] }), zips: l, towns: [] }, full = { ...area, towns: townsOf(area) };
      return { areas: own ? s.areas.map((a) => (a.id === own.id ? full : a)) : [...s.areas.map((a) => (a.userIds.includes(id) ? { ...a, userIds: a.userIds.filter((x) => x !== id) } : a)), full] };
    }),

    addArea: (x) => { const a: ServiceArea = { ...x, id: newId('area') }; set((s) => ({ areas: [...s.areas, a] })); return a; },
    updateArea: (id, patch) => set((s) => ({ areas: replace(s.areas, id, patch) })),
    removeArea: (id) => set((s) => ({ areas: s.areas.filter((a) => a.id !== id) })),

    fieldRules: PLAIN_RULES,
    setFieldRules: (patch) => set((s) => ({ fieldRules: { ...rulesOf(s), ...patch, rev: s.demoRevision } })),
    setLabels: (list) => {
      const was = rulesOf(get()), l = labelsOf({ words: was.words, labels: list }).map((x) => ({ ...x, name: (list.find((y) => y.id === x.id)?.name ?? x.name).trim() || VISIT_WORDS[x.of] })), words = { ...was.words }; STATUSES.forEach((of) => { words[of] = l.find((x) => x.of === of)!.name; });
      const now = { ...was, words, labels: l, rev: get().demoRevision };
      set((s) => ({ fieldRules: now, visits: s.visits.map((v) => { const id = v.label ?? usualLabel(was, v.status).id, there = l.some((x) => x.id === id && x.of === v.status), label = there && id !== usualLabel(now, v.status).id ? id : undefined; return label === v.label ? v : { ...v, label }; }) }));
    },
    putChecklist: (c) => {
      const rules = rulesOf(get()), was = rules.checklists.find((x) => x.id === c.id), l: Checklist = { ...c, id: c.id || newId('cl') }; get().setFieldRules({ checklists: was ? rules.checklists.map((x) => (x.id === l.id ? l : x)) : [...rules.checklists, l] });
      set((s) => ({ visits: s.visits.map((v) => (ahead(v) ? renew(v, l, was, onJob(l, s.jobs.find((j) => j.id === v.jobId))) : v)) })); return l;
    },
    dropChecklist: (id) => { get().setFieldRules({ checklists: rulesOf(get()).checklists.filter((x) => x.id !== id) }); set((s) => ({ jobs: s.jobs.map((j) => (j.lists?.includes(id) ? { ...j, lists: j.lists.filter((x) => x !== id) } : j)) })); },
    attachChecklist: (jobId, listId) => { const l = rulesOf(get()).checklists.find((x) => x.id === listId), j = get().jobs.find((x) => x.id === jobId); if (!l || !j || onJob(l, j)) return; set((s) => ({ jobs: replace(s.jobs, jobId, { lists: [...(j.lists ?? []), listId] }), visits: s.visits.map((v) => (v.jobId === jobId && ahead(v) ? renew(v, l, undefined, true) : v)) })); },
  };
};
