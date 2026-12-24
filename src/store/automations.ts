import type { Contact, FocusKind, ID, Message, Run, Step, Trigger, TriggerKind, Workflow } from '@/types';
import { DAY, MIN, nextOpen, OPEN } from '@/data/hours';
import { allSteps, mapSteps, spell, STEP_LABEL, stepsFromWords, triggerFromWords } from '@/data/rules';
import { newId, nowIso, replace, spoken, usd, type Get, type Set } from './base';
import type { StoreState } from './useStore';

export interface Happening { contactId: ID; only?: string; ref?: { kind: FocusKind; id: ID }; vars?: Record<string, string> }
/** Where a step goes in. */
export interface Where { after?: ID; inside?: ID; branch?: 'yes' | 'no'; first?: boolean }
export interface AutomationSlice {
  lastTick: number;
  /** The run that's being tried by hand, box by box. The clock leaves it alone. */
  held: ID | null;
  addWorkflow: (input: { name: string; when?: string; triggers?: Trigger[]; steps?: Step[] | string[] | string; on?: boolean }) => Workflow;
  updateWorkflow: (id: ID, patch: Partial<Workflow>) => void;
  removeWorkflow: (id: ID) => void;
  copyWorkflow: (id: ID) => Workflow | undefined;
  switchWorkflow: (id: ID, on: boolean) => void;
  /** Puts a step in: after that step, inside its yes or no (first = in front there), in front of everything, or at the end. */
  addStep: (workflowId: ID, step: Step | string, where?: Where) => Step;
  /** The same step once more, right below. */
  copyStep: (workflowId: ID, stepId: ID) => Step | undefined;
  updateStep: (workflowId: ID, stepId: ID, patch: Partial<Step>) => void;
  removeStep: (workflowId: ID, stepId: ID) => void;
  moveStep: (workflowId: ID, stepId: ID, by: 1 | -1) => void;

  /** Something happened. Every automation that's on and waits for exactly this starts. */
  emit: (kind: TriggerKind, x: Happening) => void;
  /** The customer wrote: what waits for an answer goes on or stops, and the AI in the chats has its turn. */
  heard: (contactId: ID, m: Message) => void;
  /** Sends one customer through an automation now, also when it's off. slow = nothing happens yet: each `stepRun` does one step, waits are real and end when the clock gets there. */
  tryWorkflow: (workflowId: ID, contactId: ID, o?: { slow?: boolean }) => Run | undefined;
  /** Does the next step of a run, only this one, when it's due. */
  stepRun: (runId: ID) => void;
  letGo: () => void;
  /** The words as this customer gets them: {first}, {amount} and so on filled in. */
  wordsFor: (contactId: ID, words: string, workflowId?: ID) => string;
  stopRun: (runId: ID, why?: string) => void;
  /** Does everything that's due by now. Runs by itself once a second. */
  tick: () => void;
  /** The next moment something falls due, for moving the clock. */
  nextDue: () => number | undefined;
  /** Lets time go by, like `moveClock`, and remembers how everything stood before. */
  goAhead: (to: number) => void;
  /** Back to today: what only happened in the days ahead hasn't happened. Automations changed on the way stay changed, and so do the runs named here. */
  backToNow: (keep?: ID[]) => void;
}

/** What days going by can change. */
const MOVES = ['contacts', 'conversations', 'messages', 'opportunities', 'appointments', 'runs', 'tasks', 'tickets', 'invoices', 'estimates', 'papers', 'reviews', 'reviewRequests', 'calls', 'notifications', 'campaigns', 'requests', 'jobs', 'visits', 'timeEntries', 'forms', 'lists', 'sessions', 'gaps'] as const;
const freshIds = (l: Step[]): Step[] => l.map((s) => ({ ...s, id: newId('st'), ...(s.yes ? { yes: freshIds(s.yes) } : {}), ...(s.no ? { no: freshIds(s.no) } : {}) }));
const same = (a?: string, b?: string) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();

export const automationSlice = (set: Set, get: Get): AutomationSlice => {
  const edit = (id: ID, f: (l: Step[]) => Step[]) => set((s) => ({ workflows: s.workflows.map((w) => (w.id === id ? { ...w, steps: f(w.steps ?? []), lastUpdatedAt: nowIso() } : w)) }));
  const patchRun = (id: ID, patch: Partial<Run>) => set((s) => ({ runs: replace(s.runs, id, patch) }));
  const open = (r: Run) => !r.endedAt;
  const count = (id: ID) => set((s) => ({ workflows: s.workflows.map((w) => (w.id === id ? { ...w, activeEnrolled: s.runs.filter((r) => r.workflowId === id && open(r)).length } : w)) }));
  const finish = (r: Run, why?: string) => { patchRun(r.id, { endedAt: nowIso(), left: [], waitsForReply: false, ended: why }); count(r.workflowId); };

  function start(w: Workflow, x: Happening, rush?: boolean, slow?: boolean): Run {
    const r: Run = { id: newId('run'), workflowId: w.id, contactId: x.contactId, startedAt: nowIso(), left: w.steps ?? [], at: Date.now(), log: [], ref: x.ref, vars: x.vars, rush };
    set((s) => ({ runs: [r, ...s.runs], workflows: replace(s.workflows, w.id, { enrolled: w.enrolled + 1 }) })); count(w.id); if (slow) set({ held: r.id }); else go(r.id); return get().runs.find((y) => y.id === r.id)!;
  }
  /** Runs the steps that are due, until it has to wait. */
  function go(id: ID) { for (let i = 0; i < 60 && one(id); i++); }
  /** One step. True when there may be more to do right now. */
  function one(id: ID): boolean {
    const s = get(), r = s.runs.find((x) => x.id === id), w = r && s.workflows.find((x) => x.id === r.workflowId), c = r && s.contacts.find((x) => x.id === r.contactId);
    if (!r || r.endedAt) return false; if (!w || !c) { finish(r, 'Gone'); return false; } if (r.at > Date.now()) return false;
    const step = r.left[0], rush = r.rush && s.held !== id, log = (name: string, did: string) => [...r.log, { at: nowIso(), step: name, did }]; if (!step) { finish(r); return false; }
    const opens = nextOpen(Date.now(), w.hours ?? undefined), later = Date.now() + (step.minutes ?? 1440) * MIN;
    if (!['wait', 'wait.reply', 'if', 'stop'].includes(step.kind) && w.hours && !rush && opens > Date.now()) { patchRun(id, { at: opens, log: log('Quiet time', `Waits until ${spoken(opens)}`) }); return false; }
    if (rush && (step.kind === 'wait' || step.kind === 'wait.reply')) { patchRun(id, { left: r.left.slice(1), log: log(STEP_LABEL[step.kind], `Here it waits ${spell(step.minutes ?? 1440)}. Skipped in a try.`) }); return true; }
    if (step.kind === 'wait') { patchRun(id, { left: r.left.slice(1), at: later, log: log(step.label, `Until ${spoken(later)}`) }); return false; }
    if (step.kind === 'wait.reply') {
      if (r.waitsForReply) { patchRun(id, { waitsForReply: false, left: r.left.slice(1), log: log(step.label, 'No answer') }); return true; }
      patchRun(id, { waitsForReply: true, at: later, log: log(step.label, `Up to ${spoken(later)}`) }); return false;
    }
    if (step.kind === 'if') { const yes = test(step, r, c), next = (yes ? step.yes : step.no) ?? []; patchRun(id, { left: [...next, ...r.left.slice(1)], log: log(step.label, yes ? 'Yes' : 'No') }); return true; }
    if (step.kind === 'stop') { finish(r, 'Reached the end'); return false; }
    const did = act(step, r, w, c); patchRun(id, { left: r.left.slice(1), log: log(STEP_LABEL[step.kind], did) }); return true;
  }
  function test(step: Step, r: Run, c: Contact): boolean {
    const s = get(), t = step.test, since = +new Date(r.startedAt); if (!t) return true;
    const mine = new Set(s.conversations.filter((x) => x.contactId === c.id).map((x) => x.id)), wrote = s.messages.filter((m) => mine.has(m.conversationId) && m.direction === 'inbound' && m.channel !== 'call' && +new Date(m.createdAt) > since);
    const v = (t.value ?? '').toLowerCase(), yes = t.of === 'answered' ? wrote.length > 0 : t.of === 'paid' ? (r.ref?.kind === 'invoice' ? s.invoices.find((x) => x.id === r.ref!.id)?.status === 'paid' : !s.invoices.some((x) => x.contactId === c.id && (x.status === 'overdue' || x.status === 'sent'))) : t.of === 'tag' ? c.tags.some((x) => x.toLowerCase() === v) : t.of === 'source' ? c.source.toLowerCase() === v : t.of === 'says' ? wrote.some((m) => m.body.toLowerCase().includes(v)) : [...c.tags, ...Object.values(c.customFields).map(String), ...(c.notes ?? []).map((n) => n.body)].some((x) => v && x.toLowerCase().includes(v));
    return t.not ? !yes : yes;
  }
  function fill(words: string, r: Run, c: Contact): string {
    const s = get(), next = s.appointments.filter((a) => a.contactId === c.id && a.status === 'confirmed' && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0], bill = r.ref?.kind === 'invoice' ? s.invoices.find((x) => x.id === r.ref!.id) : s.invoices.find((x) => x.contactId === c.id && x.status !== 'paid' && x.status !== 'draft');
    const v: Record<string, string> = { first: c.firstName || c.lastName, name: `${c.firstName} ${c.lastName}`.trim(), business: s.account.name, owner: s.account.owner, when: next ? spoken(next.startTime) : 'soon', amount: bill ? usd(bill.total) : '', pay: `${s.account.website}/pay`, service: next?.title.toLowerCase() ?? '', worker: s.users.find((u) => u.field)?.name.split(' ')[0] ?? 'Somebody', ...r.vars };
    return words.replace(/\{(\w+)\}/g, (all, k: string) => v[k] ?? all);
  }
  function act(step: Step, r: Run, w: Workflow, c: Contact): string {
    const s = get(), text = fill(step.text ?? '', r, c), person = s.users.find((u) => step.userId === u.id) ?? s.users.find((u) => u.name.toLowerCase().split(' ').some((n) => n.length > 2 && `${step.label} ${text}`.toLowerCase().includes(n))), auto = w.name;
    switch (step.kind) {
      case 'sms': case 'email': case 'whatsapp': if (c.dnd) return "Doesn't want messages, left out"; s.write(c.id, text || `Hi ${c.firstName}, this is ${s.account.name}. What can we do for you?`, { channel: step.kind, auto, subject: step.kind === 'email' ? s.account.name : undefined }); return text;
      case 'review': if (c.dnd) return "Doesn't want messages, left out"; s.requestReview(c.id, { words: text || undefined, auto }); return text || 'Asked for a review';
      case 'book': if (c.dnd) return "Doesn't want messages, left out"; s.write(c.id, text || `Hi ${c.firstName}, pick a time that's good for you: ${s.account.website}/book`, { auto, ref: { kind: 'day', id: 'book' } }); return text || 'Sent the booking link';
      case 'invoice': { const v = s.invoices.find((x) => x.contactId === c.id && x.status !== 'paid'); if (!v) return 'No open invoice'; s.sendInvoice(v.id, text ? { words: text } : undefined); return `Sent ${v.number}`; }
      case 'estimate': { const e = s.estimates.find((x) => x.contactId === c.id && (x.status === 'draft' || x.status === 'sent')); if (!e) return 'No open estimate'; s.sendEstimate(e.id, text ? { words: text } : undefined); return `Sent ${e.number}`; }
      case 'document': { const d = s.papers.find((x) => x.contactId === c.id && x.status !== 'completed'); if (!d) return 'No paper to sign'; s.sendPaper(d.id, text ? { words: text } : undefined); return `Sent "${d.title}"`; }
      case 'notify': s.tell({ type: 'task', title: w.name, body: `${c.firstName} ${c.lastName}: ${text}`, link: '/conversations' }); return person ? `${person.name.split(' ')[0]} hears: ${text}` : text;
      case 'task': { const t = s.addTask({ title: text || `Call ${c.firstName} ${c.lastName}`, dueDate: new Date(nextOpen(Date.now() + 60 * MIN, OPEN)).toISOString(), contactId: c.id, assigneeId: person?.id ?? c.ownerId }); return t.title; }
      case 'assign': if (!person) return `Nobody called ${text}`; s.updateContact(c.id, { ownerId: person.id }); set((x) => ({ conversations: x.conversations.map((v) => (v.contactId === c.id ? { ...v, assignedTo: person.id } : v)) })); return `Goes to ${person.name}`;
      case 'tag': s.addTagToContacts([c.id], text); return `Tag "${text}"`;
      case 'untag': s.removeTagFromContacts([c.id], text); return `Took off "${text}"`;
      case 'note': s.addContactNote(c.id, text); return text;
      case 'deal.add': { const p = s.pipelines[0], o = s.addOpportunity({ name: `${c.firstName} ${c.lastName}${text ? `, ${text}` : ''}`, contactId: c.id, pipelineId: p.id, stageId: p.stages[0].id, source: c.source }); return o.name; }
      case 'deal.move': { const o = s.opportunities.find((x) => x.contactId === c.id && x.status === 'open'), to = s.pipelines.find((p) => p.id === o?.pipelineId)?.stages.find((x) => same(x.name, text) || x.name.toLowerCase().includes(text.toLowerCase())); if (!o || !to) return 'No deal to move'; s.moveOpportunity(o.id, to.id); return `To ${to.name}`; }
      case 'ticket': return s.addTicket({ title: text || `${c.firstName} ${c.lastName}`, contactId: c.id }).number;
      case 'ai': s.write(c.id, s.answerFor(c.id) ?? `Hi ${c.firstName}, thanks for writing. Somebody gets back to you today.`, { auto: 'AI', draft: true }); return 'Wrote an answer, waits for you';
      default: return '';
    }
  }
  /** Things that fall due by the clock alone, between two moments. */
  function* clocked(from: number, to: number): Generator<{ at: number; run: () => void }> {
    const s = get(), on = s.workflows.filter((w) => w.status === 'published'), before = on.flatMap((w) => (w.triggers ?? []).filter((t) => t.kind === 'appointment.before').map((t) => ({ w, m: (t.minutes ?? 1440) * MIN })));
    const inside = (t: number) => t > from && t <= to;
    for (const a of s.appointments) {
      if (a.status !== 'confirmed' || a.blocked) continue; const st = +new Date(a.startTime), en = +new Date(a.endTime);
      for (const { w, m } of before) if (inside(st - m) && (!a.createdAt || +new Date(a.createdAt) < st - m)) yield { at: st - m, run: () => { start(w, { contactId: a.contactId, ref: { kind: 'appointment', id: a.id }, vars: { when: spoken(a.startTime), service: a.title } }); } };
      if (inside(en)) yield { at: en, run: () => get().updateAppointment(a.id, { status: 'showed' }) };
    }
    for (const v of s.invoices) if (v.status === 'sent' && inside(+new Date(v.dueAt))) yield { at: +new Date(v.dueAt), run: () => { set((x) => ({ invoices: replace(x.invoices, v.id, { status: 'overdue' }) })); get().emit('invoice.overdue', { contactId: v.contactId, ref: { kind: 'invoice', id: v.id }, vars: { amount: usd(v.total) } }); } };
    for (const w of on) for (const t of w.triggers ?? []) {
      if (t.kind === 'invoice.overdue' && t.minutes) for (const v of s.invoices) { const at = +new Date(v.dueAt) + t.minutes * MIN; if ((v.status === 'sent' || v.status === 'overdue') && inside(at)) yield { at, run: () => { if (get().invoices.find((x) => x.id === v.id)?.status !== 'paid') start(w, { contactId: v.contactId, ref: { kind: 'invoice', id: v.id }, vars: { amount: usd(v.total) } }); } }; }
      if (t.kind === 'birthday') for (const c of s.contacts) { const b = new Date(String(c.customFields.Birthday ?? '')), at = +new Date(new Date(to).getFullYear(), b.getMonth(), b.getDate(), 10); if (at && inside(at)) yield { at, run: () => { start(w, { contactId: c.id }); } }; }
      if (t.kind === 'deal.still') for (const o of s.opportunities) { const at = +new Date(o.updatedAt) + (t.minutes ?? 10080) * MIN; if (o.status === 'open' && inside(at)) yield { at, run: () => { start(w, { contactId: o.contactId, ref: { kind: 'opportunity', id: o.id } }); } }; }
      if (t.kind === 'list.date') for (const l of s.lists) for (const f of l.fields.filter((x) => x.type === 'date' && (!t.only || same(x.name, t.only)))) for (const r of l.rows) { const at = +new Date(String(r.values[f.id])) - (t.minutes ?? 30 * 1440) * MIN, who = l.fields.find((x) => x.type === 'customer'); if (at && inside(at) && who && r.values[who.id]) yield { at, run: () => { start(w, { contactId: String(r.values[who.id]), ref: { kind: 'row', id: r.id }, vars: { when: new Date(String(r.values[f.id])).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) } }); } }; }
    }
    for (const l of s.lists) if (l.tell) for (const r of l.rows) { const at = +new Date(String(r.values[l.tell.fieldId])) - l.tell.days * DAY, tell = l.tell, who = l.fields.find((x) => x.type === 'customer'), id = who && String(r.values[who.id]); if (at && inside(at)) yield { at, run: () => { const c = get().contacts.find((x) => x.id === id), words = tell.text.replace(/\{first\}/g, c?.firstName ?? '').replace(/\{when\}/g, new Date(String(r.values[tell.fieldId])).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })); if (tell.to === 'customer' && c) get().write(c.id, words, { auto: l.many }); else get().tell({ type: 'task', title: l.many, body: words, link: `/lists/${l.id}` }); } }; }
    for (const c of s.campaigns) if (c.status === 'scheduled' && c.sendAt && inside(+new Date(c.sendAt))) yield { at: +new Date(c.sendAt), run: () => { get().sendCampaign(c.id); } };
  }

  /** What a try is about: the customer's own bill, appointment or deal, as if it had just happened. */
  function about(w: Workflow, contactId: ID): Pick<Happening, 'ref' | 'vars'> {
    const s = get(), kind = w.triggers?.[0]?.kind ?? '', mine = <T extends { contactId: ID }>(l: T[]) => l.filter((x) => x.contactId === contactId), price = s.products.find((p) => p.price > 0)?.price ?? 100;
    if (kind.startsWith('invoice')) { const v = mine(s.invoices).find((x) => x.status === 'overdue' || x.status === 'sent') ?? mine(s.invoices)[0]; return { ref: v && { kind: 'invoice', id: v.id }, vars: { amount: usd(v?.total ?? price) } }; }
    if (kind.startsWith('estimate')) { const e = mine(s.estimates)[0]; return { ref: e && { kind: 'estimate', id: e.id }, vars: { amount: usd(e?.total ?? price) } }; }
    if (kind.startsWith('appointment') || kind.startsWith('visit')) { const l = mine(s.appointments), a = l.find((x) => +new Date(x.startTime) > Date.now() && x.status === 'confirmed') ?? l[0]; return a ? { ref: { kind: 'appointment', id: a.id }, vars: { when: spoken(a.startTime), service: a.title } } : { vars: { when: spoken(nextOpen(Date.now() + DAY, OPEN)), service: s.calendars[0]?.name ?? '' } }; }
    if (kind.startsWith('deal')) { const o = mine(s.opportunities)[0]; return { ref: o && { kind: 'opportunity', id: o.id } }; }
    return {};
  }
  let before: Partial<StoreState> | null = null;

  return {
    lastTick: Date.now(),
    held: null,
    addWorkflow: (x) => {
      const steps = !x.steps ? [] : typeof x.steps === 'string' ? stepsFromWords(x.steps) : (x.steps as (Step | string)[]).map((s) => (typeof s === 'string' ? stepsFromWords([s])[0] : s)).filter(Boolean), triggers = x.triggers ?? (x.when ? [triggerFromWords(x.when)] : []);
      const w: Workflow = { id: newId('wf'), name: x.name, status: x.on ? 'published' : 'draft', enrolled: 0, activeEnrolled: 0, trigger: triggers[0]?.label ?? '', triggers, steps, stopOnReply: true, hours: OPEN, createdAt: nowIso(), lastUpdatedAt: nowIso() };
      set((s) => ({ workflows: [w, ...s.workflows] })); return w;
    },
    updateWorkflow: (id, patch) => set((s) => ({ workflows: s.workflows.map((w) => (w.id === id ? { ...w, ...patch, id, trigger: patch.triggers ? patch.triggers[0]?.label ?? '' : patch.trigger ?? w.trigger, lastUpdatedAt: nowIso() } : w)) })),
    removeWorkflow: (id) => set((s) => ({ workflows: s.workflows.filter((w) => w.id !== id), runs: s.runs.filter((r) => r.workflowId !== id) })),
    copyWorkflow: (id) => { const w = get().workflows.find((x) => x.id === id); if (!w) return undefined; const c: Workflow = { ...w, id: newId('wf'), name: `${w.name}, copy`, status: 'draft', enrolled: 0, activeEnrolled: 0, steps: freshIds(w.steps ?? []), createdAt: nowIso(), lastUpdatedAt: nowIso() }; set((s) => ({ workflows: [c, ...s.workflows] })); return c; },
    switchWorkflow: (id, on) => { set((s) => ({ workflows: replace(s.workflows, id, { status: on ? 'published' : 'draft', lastUpdatedAt: nowIso() }) })); if (!on) get().runs.filter((r) => r.workflowId === id && open(r)).forEach((r) => finish(r, 'Switched off')); },
    addStep: (id, x, where = {}) => {
      const step: Step = typeof x === 'string' ? stepsFromWords([x])[0] ?? { id: newId('st'), kind: 'stop', label: STEP_LABEL.stop } : { ...x, id: x.id || newId('st') };
      edit(id, (l) => { if (where.first && !where.inside) return [step, ...l]; const b = where.branch ?? 'yes'; if (where.inside) return mapSteps(l, (s) => (s.id === where.inside ? { ...s, [b]: where.first ? [step, ...(s[b] ?? [])] : [...(s[b] ?? []), step] } : s)); if (where.after && allSteps(l).some((s) => s.id === where.after)) return mapSteps(l, (s) => (s.id === where.after ? [s, step] : s)); return [...l, step]; }); return step;
    },
    copyStep: (id, stepId) => { const s = allSteps(get().workflows.find((w) => w.id === id)?.steps).find((x) => x.id === stepId); return s && get().addStep(id, freshIds([s])[0], { after: stepId }); },
    updateStep: (id, stepId, patch) => edit(id, (l) => mapSteps(l, (s) => (s.id === stepId ? { ...s, ...patch, id: stepId } : s))),
    removeStep: (id, stepId) => edit(id, (l) => mapSteps(l, (s) => (s.id === stepId ? null : s))),
    moveStep: (id, stepId, by) => { const swap = (l: Step[]): Step[] => { const i = l.findIndex((s) => s.id === stepId), j = i + by; if (i < 0) return l.map((s) => ({ ...s, ...(s.yes ? { yes: swap(s.yes) } : {}), ...(s.no ? { no: swap(s.no) } : {}) })); if (j < 0 || j >= l.length) return l; const n = [...l]; [n[i], n[j]] = [n[j], n[i]]; return n; }; edit(id, swap); },

    emit: (kind, x) => {
      if (!get().contacts.some((c) => c.id === x.contactId)) return;
      for (const w of get().workflows) { if (w.status !== 'published') continue; const t = w.triggers?.find((y) => y.kind === kind && !(kind === 'invoice.overdue' && y.minutes) && (!y.only || !x.only || same(y.only, x.only) || x.only.toLowerCase().includes(y.only.toLowerCase()))); if (!t || get().runs.some((r) => r.workflowId === w.id && r.contactId === x.contactId && open(r) && (!x.ref || !r.ref || r.ref.id === x.ref.id || x.ref.kind === 'call'))) continue; start(w, x); }
    },
    heard: (contactId, m) => {
      const s = get(), waiting = s.runs.filter((r) => r.contactId === contactId && open(r));
      for (const r of waiting) { const w = s.workflows.find((x) => x.id === r.workflowId); if (r.waitsForReply && !w?.stopOnReply) { patchRun(r.id, { waitsForReply: false, left: r.left.slice(1), at: Date.now(), log: [...r.log, { at: nowIso(), step: 'Answer', did: m.body.slice(0, 80) }] }); if (s.held !== r.id) go(r.id); } else if (w?.stopOnReply && (r.log.some((l) => /text|email|whatsapp|review|link/i.test(l.step)) || r.waitsForReply)) { patchRun(r.id, { log: [...r.log, { at: nowIso(), step: 'Answer', did: m.body.slice(0, 80) }] }); finish(get().runs.find((x) => x.id === r.id)!, 'Customer answered'); } }
      get().emit('message.in', { contactId, only: m.channel, ref: { kind: 'conversation', id: m.conversationId } }); get().agentTurn(contactId, m);
    },
    tryWorkflow: (id, contactId, o) => { const w = get().workflows.find((x) => x.id === id); return w ? start(w, { contactId, ...about(w, contactId) }, true, o?.slow) : undefined; },
    stepRun: (id) => { one(id); },
    letGo: () => { const r = get().runs.find((x) => x.id === get().held); if (r && open(r)) finish(r, 'Test closed'); set({ held: null }); },
    wordsFor: (contactId, words, workflowId) => { const s = get(), c = s.contacts.find((x) => x.id === contactId), w = s.workflows.find((x) => x.id === workflowId); return c ? fill(words, { ...(w ? about(w, contactId) : {}) } as Run, c) : words; },
    stopRun: (id, why) => { const r = get().runs.find((x) => x.id === id); if (r && open(r)) finish(r, why ?? 'Stopped by hand'); },
    tick: () => {
      const now = Date.now(), from = get().lastTick; if (now < from) { set({ lastTick: now }); return; }
      const due = now > from ? [...clocked(from, now)].sort((a, b) => a.at - b.at) : []; if (now > from) (get() as { lastTick: number }).lastTick = now; /* on purpose without set: a second going by is no reason to draw anything again */ due.forEach((d) => d.run());
      get().runs.filter((r) => open(r) && r.at <= now && r.id !== get().held).sort((a, b) => a.at - b.at).forEach((r) => go(r.id));
    },
    nextDue: () => {
      const now = Date.now(), runs = get().runs.filter((r) => open(r) && r.id !== get().held).map((r) => r.at), later = [...clocked(Math.max(now, get().lastTick), now + 120 * DAY)].map((d) => d.at), all = [...runs, ...later]; return all.length ? Math.max(now, Math.min(...all)) : undefined;
    },
    goAhead: (to) => { const s = get(); if (!s.clock || !before) before = Object.fromEntries([...MOVES, 'plan' as const].map((k) => [k, s[k]])); s.moveClock(to); },
    backToNow: (keep = []) => {
      const s = get(), was = before; before = null; if (!s.clock) return;
      if (was?.plan === s.plan) { const runs = [...s.runs.filter((r) => keep.includes(r.id)), ...was.runs!.filter((r) => !keep.includes(r.id))]; set({ ...was, runs, workflows: s.workflows.map((w) => ({ ...w, activeEnrolled: runs.filter((r) => r.workflowId === w.id && open(r)).length })), held: null }); }
      get().moveClock();
    },
  };
};
