import type { FieldRequest, ID, Invoice, Job, JobLine, ServiceArea, TimeEntry, Visit, VisitStatus } from '@/types';
import { dayKey, MIN, nextOpen } from '@/data/hours';
import { newId, nowIso, replace, spoken, type Get, type Set } from './base';
import { areaOf, bestRoute, coverFor, jobMinutes, money, PLAIN_RULES, rulesOf, servicesOf, VISIT_WORDS, type FieldRules, type Plan } from './fieldMath';

export { VISIT_WORDS };

type Line = { productId?: ID; name: string; qty?: number; rate?: number; kind?: JobLine['kind'] };
export interface FieldSlice {
  addRequest: (x: { contactId: ID; title: string; about?: string; serviceIds?: ID[]; from?: string }) => FieldRequest;
  updateRequest: (id: ID, patch: Partial<FieldRequest>) => void;
  removeRequest: (id: ID) => void;
  jobFromRequest: (id: ID) => Job | undefined;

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
  invoiceJob: (id: ID) => Invoice | undefined;

  addVisit: (x: { jobId: ID; start: number; minutes?: number; userIds: ID[]; title?: string; anytime?: boolean; tell?: boolean }) => Visit;
  updateVisit: (id: ID, patch: Partial<Visit>) => void;
  /** Another hour, another person (null = nobody yet), or both. The customer hears it when tell is on. */
  moveVisit: (id: ID, to: { start?: number; userId?: ID | null; tell?: boolean }) => void;
  /** Writes the customer the time as it stands now. False when he doesn't want messages. */
  tellVisit: (id: ID) => boolean;
  setVisitStatus: (id: ID, status: VisitStatus) => void;
  tickVisit: (id: ID, itemId: ID) => void;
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

  addArea: (x: Omit<ServiceArea, 'id'>) => void;
  updateArea: (id: ID, patch: Partial<ServiceArea>) => void;
  removeArea: (id: ID) => void;

  fieldRules: FieldRules;
  setFieldRules: (patch: Partial<Omit<FieldRules, 'rev'>>) => void;
}

export const fieldSlice = (set: Set, get: Get): FieldSlice => {
  const next = (list: { number: string }[]) => String(Math.max(0, ...list.map((x) => Number(x.number.replace(/\D/g, '')) || 0)) + 1).padStart(6, '0');
  const line = (l: Line): JobLine => { const p = get().products.find((x) => (l.productId ? x.id === l.productId : x.name.toLowerCase() === l.name.toLowerCase())); return { id: newId('jl'), productId: p?.id, name: l.name || p?.name || 'Work', kind: l.kind ?? p?.kind ?? 'service', qty: l.qty ?? 1, rate: l.rate ?? p?.price ?? 0 }; };
  const jobOf = (v?: Visit) => get().jobs.find((j) => j.id === v?.jobId);
  const clockOf = (t: number) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  /** "Tuesday at 2:00 PM", or with an arrival window "Tuesday between 2:00 PM and 2:30 PM". */
  const promised = (t: number) => { const w = rulesOf(get()).window; return w ? `${spoken(t).replace(/ at .*$/, '')} between ${clockOf(t)} and ${clockOf(t + w * MIN)}` : spoken(t); };
  const items = (j?: Job): Visit['checklist'] => { const mine = servicesOf(j); return rulesOf(get()).checklists.filter((l) => l.for === 'all' || l.for.some((p) => mine.includes(p))).flatMap((l) => l.items.map((x) => ({ id: newId('ck'), title: x.title, done: false, must: x.must }))); };
  const wants = (contactId?: ID) => { const c = get().contacts.find((x) => x.id === contactId); return !!c && !c.dnd; };
  const names = (ids: ID[]) => ids.map((i) => get().users.find((u) => u.id === i)?.name.split(' ')[0]).filter(Boolean).join(' and ');
  return {
    addRequest: (x) => { const r: FieldRequest = { id: newId('req'), number: `REQ-${next(get().requests)}`, about: '', serviceIds: [], status: 'new', createdAt: nowIso(), ...x }; set((s) => ({ requests: [r, ...s.requests] })); get().tell({ type: 'job', title: 'New request', body: x.title, link: '/field-services/requests' }); get().emit('request.created', { contactId: x.contactId, ref: { kind: 'request', id: r.id } }); return r; },
    updateRequest: (id, patch) => set((s) => ({ requests: replace(s.requests, id, patch) })),
    removeRequest: (id) => set((s) => ({ requests: s.requests.filter((r) => r.id !== id) })),
    jobFromRequest: (id) => { const r = get().requests.find((x) => x.id === id); if (!r) return undefined; const j = get().addJob({ contactId: r.contactId, title: r.title, lines: r.serviceIds.map((p) => ({ productId: p, name: '' })), requestId: id }); set((s) => ({ requests: replace(s.requests, id, { status: 'converted', jobId: j.id }) })); return j; },

    addJob: (x) => { const fee = areaOf(get(), get().contacts.find((c) => c.id === x.contactId))?.fee, lines = [...(x.lines ?? []), ...(fee && x.lines?.length ? [{ name: 'Travel fee', kind: 'product' as const, rate: fee }] : [])].map(line), j: Job = { id: newId('job'), number: `JOB-${next(get().jobs)}`, title: x.title?.trim() || lines[0]?.name || get().account.work.one, contactId: x.contactId, lines, createdAt: nowIso(), createdBy: 'u_me', notes: [], invoiceIds: [], requestId: x.requestId, estimateId: x.estimateId }; set((s) => ({ jobs: [j, ...s.jobs] })); return j; },
    updateJob: (id, patch) => { const was = get().jobs.find((j) => j.id === id); set((s) => ({ jobs: replace(s.jobs, id, patch) })); if (was && patch.closed && !was.closed) get().emit('job.status', { contactId: was.contactId, only: 'closed', ref: { kind: 'job', id } }); },
    addJobLine: (id, l) => set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, lines: [...j.lines, line(l)] } : j)) })),
    updateJobLine: (id, lineId, patch) => set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, lines: replace(j.lines, lineId, patch) } : j)) })),
    removeJobLine: (id, lineId) => set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, lines: j.lines.filter((l) => l.id !== lineId) } : j)) })),
    addJobNote: (id, body) => { if (body.trim()) set((s) => ({ jobs: s.jobs.map((j) => (j.id === id ? { ...j, notes: [{ id: newId('note'), body: body.trim(), at: nowIso(), by: 'u_me' }, ...j.notes] } : j)) })); },
    cancelJob: (id) => set((s) => ({ jobs: replace(s.jobs, id, { cancelled: true }), visits: s.visits.map((v) => (v.jobId === id && v.status === 'pending' ? { ...v, status: 'cancelled' } : v)) })),
    removeJob: (id) => set((s) => ({ jobs: s.jobs.filter((j) => j.id !== id), visits: s.visits.filter((v) => v.jobId !== id) })),
    invoiceJob: (id) => { const j = get().jobs.find((x) => x.id === id); const m = j && money(get(), j); if (!j || !m || !j.lines.length || (m.invoiced && !m.left)) return undefined; return get().addInvoice({ contactId: j.contactId, name: j.title, items: m.invoiced ? [{ name: `${j.title}, what's left`, unitPrice: m.left }] : j.lines.map((l) => ({ productId: l.productId, name: l.name, qty: l.qty, unitPrice: l.rate })), jobId: id }); },

    addVisit: (x) => {
      const j = get().jobs.find((y) => y.id === x.jobId), minutes = x.minutes ?? (j ? jobMinutes(get(), j) : 60), v: Visit = { id: newId('vis'), jobId: x.jobId, title: x.title ?? j?.title ?? 'Visit', start: new Date(x.start).toISOString(), end: new Date(x.start + minutes * MIN).toISOString(), anytime: x.anytime, userIds: x.userIds, status: 'pending', notes: [], checklist: items(j) };
      set((s) => ({ visits: [...s.visits, v], jobs: j?.action ? replace(s.jobs, j.id, { action: undefined }) : s.jobs })); if (j) { get().happened(j.contactId, 'job', `${v.title}, ${spoken(x.start)}${x.userIds.length ? `, with ${names(x.userIds)}` : ''}`, { kind: 'visit', id: v.id }); if (x.tell && wants(j.contactId) && !get().workflows.some((w) => w.status === 'published' && w.triggers?.some((t) => t.kind === 'visit.scheduled'))) get().write(j.contactId, `You're in for ${promised(x.start)}${x.userIds.length ? `, ${names(x.userIds)} is coming` : ''}. You'll get a text when we're on the way.`, { auto: 'Field services' }); get().emit('visit.scheduled', { contactId: j.contactId, ref: { kind: 'visit', id: v.id }, vars: { when: spoken(x.start), worker: names(x.userIds), service: v.title } }); } return v;
    },
    updateVisit: (id, patch) => set((s) => ({ visits: replace(s.visits, id, patch) })),
    moveVisit: (id, to) => {
      const v = get().visits.find((x) => x.id === id); if (!v) return; const len = +new Date(v.end) - +new Date(v.start), start = to.start ?? +new Date(v.start), users = to.userId === null ? [] : to.userId ? [to.userId, ...v.userIds.slice(1).filter((u) => u !== to.userId)] : v.userIds;
      set((s) => ({ visits: replace(s.visits, id, { start: new Date(start).toISOString(), end: new Date(start + len).toISOString(), userIds: users, ...(v.status === 'onway' ? { status: 'pending' as const } : {}), ...(to.start !== undefined ? { anytime: undefined } : {}) }) })); if (to.tell) get().tellVisit(id);
    },
    tellVisit: (id) => { const v = get().visits.find((x) => x.id === id), j = jobOf(v); if (!v || !j || !wants(j.contactId)) return false; get().write(j.contactId, `Small change: ${names(v.userIds) || 'we'} will be there ${promised(+new Date(v.start))}. Is that all right?`, { auto: 'Field services' }); return true; },
    setVisitStatus: (id, status) => {
      const v = get().visits.find((x) => x.id === id), j = jobOf(v); if (!v || v.status === status) return; set((s) => ({ visits: replace(s.visits, id, { status }) }));
      if (status === 'checkedin') v.userIds.forEach((u) => get().startTimer(id, u)); if (status === 'completed' || status === 'noshow') v.userIds.forEach((u) => get().stopTimer(id, u));
      if (j) { if (status === 'completed') get().happened(j.contactId, 'job', `${v.title}: done`, { kind: 'visit', id }); get().emit('visit.status', { contactId: j.contactId, only: status, ref: { kind: 'visit', id }, vars: { worker: names(v.userIds), when: spoken(v.start), service: v.title } }); if (status === 'completed') get().emit('appointment.done', { contactId: j.contactId, ref: { kind: 'visit', id } }); }
      // "On my way" is pressed by a person, now. Tomorrow morning it wouldn't be true any more, so it doesn't wait for the quiet hours to end.
      if (j && status === 'onway' && nextOpen(Date.now(), get().account.hours) > Date.now()) { const late = get().runs.filter((r) => !r.endedAt && r.ref?.id === id && r.left.length === 1 && r.at > Date.now()); if (late.length) { set((s) => ({ runs: s.runs.map((r) => (late.some((l) => l.id === r.id) ? { ...r, at: Date.now(), rush: true } : r)) })); get().tick(); } }
    },
    tickVisit: (id, item) => set((s) => ({ visits: s.visits.map((v) => (v.id === id ? { ...v, checklist: v.checklist.map((c) => (c.id === item ? { ...c, done: !c.done } : c)) } : v)) })),
    addVisitNote: (id, body) => { if (body.trim()) set((s) => ({ visits: s.visits.map((v) => (v.id === id ? { ...v, notes: [{ id: newId('note'), body: body.trim(), at: nowIso(), by: 'u_me' }, ...v.notes] } : v)) })); },
    removeVisit: (id) => set((s) => ({ visits: s.visits.filter((v) => v.id !== id), timeEntries: s.timeEntries.filter((t) => t.visitId !== id) })),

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

    putOnSchedule: (id, on) => set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, field: on, home: u.home ?? { x: 50, y: 50 } } : u)), areas: on ? s.areas.map((a) => (a.userIds.includes(id) ? a : { ...a, userIds: [...a.userIds, id] })) : s.areas })),

    addArea: (x) => set((s) => ({ areas: [...s.areas, { ...x, id: newId('area') }] })),
    updateArea: (id, patch) => set((s) => ({ areas: replace(s.areas, id, patch) })),
    removeArea: (id) => set((s) => ({ areas: s.areas.filter((a) => a.id !== id) })),

    fieldRules: PLAIN_RULES,
    setFieldRules: (patch) => set((s) => ({ fieldRules: { ...rulesOf(s), ...patch, rev: s.demoRevision } })),
  };
};
