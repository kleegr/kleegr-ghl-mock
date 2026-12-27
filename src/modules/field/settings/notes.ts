/** The messages field services sends: what stands in the settings, and what a switch there really changes. */
import type { StoreState } from '@/store/useStore';
import type { TriggerKind, Workflow } from '@/types';
import { PLAIN_NOTES, rulesOf, type OfficeNote, type SendBy } from '@/store/fieldRules';

export interface CustomerNote { id: string; name: string; about: string; kind?: TriggerKind; only?: string; /** One field services sends itself. An automation for the same thing goes first. */ own?: 'scheduled' | 'moved'; auto: string; label: string; words: string }
/** To the customer. All but two are automations, and so they also stand under Automations. */
export const CUSTOMER: CustomerNote[] = [
  { id: 'request', kind: 'request.created', name: 'Request submitted', about: 'Right after a customer asks for something', auto: 'Request came in', label: 'A new request', words: 'Hi {first}, we got your request. You hear from us today.' },
  { id: 'scheduled', kind: 'visit.scheduled', own: 'scheduled', name: 'Visit scheduled', about: 'When a visit gets its day and hour', auto: 'Visit scheduled', label: 'A visit is scheduled', words: PLAIN_NOTES.scheduled.text },
  { id: 'moved', own: 'moved', name: 'Visit rescheduled', about: 'When a visit gets another hour or somebody else comes', auto: 'Visit rescheduled', label: 'A visit is moved', words: PLAIN_NOTES.moved.text },
  { id: 'onway', kind: 'visit.status', only: 'onway', name: 'Staff en route', about: 'When somebody presses "On my way"', auto: 'On the way', label: 'A worker presses "On my way"', words: 'Hi {first}, {worker} is on the way.' },
  { id: 'completed', kind: 'visit.status', only: 'completed', name: 'Visit completed', about: 'When the work is done', auto: 'Visit completed', label: 'A visit is completed', words: 'Hi {first}, all done. Thank you for having us!' },
  { id: 'cancelled', kind: 'visit.status', only: 'cancelled', name: 'Visit cancelled', about: "When a visit won't happen", auto: 'Visit cancelled', label: 'A visit is cancelled', words: 'Hi {first}, your visit is cancelled. Answer this and we find another day.' },
];
/** To the office: a line under the bell. */
export const OFFICE: { id: OfficeNote; name: string; about: string }[] = [
  { id: 'request', name: 'New request', about: 'Somebody asks for something, on the booking page or by phone' }, { id: 'completed', name: 'Visit completed', about: 'The work at a customer is done' },
  { id: 'noshow', name: 'Nobody was there', about: 'A visit needs another day' }, { id: 'cancelled', name: 'Visit cancelled', about: "A visit won't happen" },
];
export const BY: { value: SendBy | ''; label: string }[] = [{ value: '', label: 'The way they write' }, { value: 'sms', label: 'Text' }, { value: 'email', label: 'Email' }, { value: 'whatsapp', label: 'WhatsApp' }];

export const autoOf = (s: Pick<StoreState, 'workflows'>, n: CustomerNote): Workflow | undefined => { const l = n.kind ? s.workflows.filter((w) => w.triggers?.some((x) => x.kind === n.kind && (x.only ?? '') === (n.only ?? ''))) : []; return l.find((w) => w.status === 'published') ?? l[0]; };
const said = (w?: Workflow) => w?.steps?.find((s) => s.kind === 'sms' || s.kind === 'whatsapp' || s.kind === 'email');
/** How one stands now: on or off, its words and the way it goes out. */
export function noteNow(s: StoreState, n: CustomerNote): { on: boolean; text: string; by: SendBy | ''; auto?: Workflow } {
  const w = autoOf(s, n), step = said(w), own = n.own && rulesOf(s).notes[n.own]; if (own && !(w && w.status === 'published')) return { on: own.on, text: own.text, by: own.by ?? '' };
  return { on: w?.status === 'published', text: step?.text ?? n.words, by: w ? ((step?.kind ?? 'sms') as SendBy) : 'sms', auto: w };
}
export function switchNote(s: StoreState, n: CustomerNote, on: boolean): void {
  const w = autoOf(s, n); if (n.own) { s.setFieldRules({ notes: { ...rulesOf(s).notes, [n.own]: { ...rulesOf(s).notes[n.own], on } } }); if (w && !on) s.switchWorkflow(w.id, false); return; }
  if (w) s.switchWorkflow(w.id, on); else if (on) s.addWorkflow({ name: n.auto, triggers: [{ id: `tr_${n.kind}_${n.only ?? ''}`, kind: n.kind!, label: n.label, only: n.only }], steps: [`Text: ${n.words}`], on: true });
}
export function wordNote(s: StoreState, n: CustomerNote, text: string, by?: SendBy | ''): void {
  const now = noteNow(s, n), step = said(now.auto); if (now.auto && step) { s.updateStep(now.auto.id, step.id, { text, ...(by ? { kind: by } : {}) }); return; }
  if (n.own) s.setFieldRules({ notes: { ...rulesOf(s).notes, [n.own]: { ...rulesOf(s).notes[n.own], text, by: by || undefined } } });
  else s.addWorkflow({ name: n.auto, triggers: [{ id: `tr_${n.kind}_${n.only ?? ''}`, kind: n.kind!, label: n.label, only: n.only }], steps: [{ id: `st_${n.id}`, kind: (by || 'sms') as SendBy, label: 'Text', text }], on: false });
}
