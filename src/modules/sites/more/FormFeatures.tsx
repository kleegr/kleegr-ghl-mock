/** "Form features": what a form can do besides asking, each with a switch for the form one picks. And his own forms kept as a template. */
import { useState } from 'react';
import { CreditCard, FileText, LayoutTemplate, Mail, PenLine, Save, ShieldCheck, SquareCheck, UserRoundCheck, X } from 'lucide-react';
import type { FormDef, ID, ListField } from '@/types';
import { useStore } from '@/store/useStore';
import { newId } from '@/store/base';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { Drawer, INPUT, say, Switch } from '../../office/kit';
import type { Kind } from '../Forms';

const field = (f: FormDef, hit: (q: ListField) => boolean, on: boolean, x: Omit<ListField, 'id'>): Partial<FormDef> => ({ fields: on ? (f.fields.some(hit) ? f.fields : [...f.fields, { ...x, id: newId('ff') }]) : f.fields.filter((q) => !hit(q)) });
const pay = (q: ListField) => q.look === 'pay', sign = (q: ListField) => q.type === 'signature', robot = (q: ListField) => q.look === 'terms' && /robot/i.test(q.name), terms = (q: ListField) => q.look === 'terms' && !/robot/i.test(q.name);
export interface Feature { id: string; name: string; line: string; hears: RegExp; I: typeof FileText; on: (f: FormDef) => boolean; put: (f: FormDef, on: boolean) => Partial<FormDef> }
export const FEATURES: Feature[] = [
  { id: 'pdf', name: 'Submission PDF', line: 'Every answer as a PDF with the customer\'s papers', hears: /pdf|document/i, I: FileText, on: (f) => !!f.pdf, put: (_, on) => ({ pdf: on || undefined }) },
  { id: 'sticky', name: 'Sticky contact', line: 'Whoever comes back finds his name in it', hears: /sticky|remember|come?s? back|know/i, I: UserRoundCheck, on: (f) => !!f.sticky, put: (_, on) => ({ sticky: on || undefined }) },
  { id: 'resume', name: 'Save progress', line: 'He stops halfway, and goes on where he was', hears: /half|progress|resume|go on|save/i, I: Save, on: (f) => !!f.resume, put: (_, on) => ({ resume: on || undefined }) },
  { id: 'reply', name: 'An email goes back', line: 'He gets a thank you by itself', hears: /mail|thank|reply|confirm/i, I: Mail, on: (f) => !!f.reply?.on, put: (f, on) => ({ reply: { subject: f.reply?.subject || 'We got it', text: f.reply?.text || 'Hi {first}, thank you. We got what you wrote, and call you soon.', on } }) },
  { id: 'pay', name: 'Take a payment', line: 'He pays right in the form', hears: /pay|deposit|card|money/i, I: CreditCard, on: (f) => f.fields.some(pay), put: (f, on) => field(f, pay, on, { name: 'Deposit', type: 'money', look: 'pay', start: '100' }) },
  { id: 'sign', name: 'Signature', line: 'He signs with the finger at the end', hears: /sign/i, I: PenLine, on: (f) => f.fields.some(sign), put: (f, on) => field(f, sign, on, { name: 'Sign here', type: 'signature', must: true }) },
  { id: 'robot', name: 'Captcha', line: 'Keeps robots out', hears: /captcha|robot|spam/i, I: ShieldCheck, on: (f) => f.fields.some(robot), put: (f, on) => field(f, robot, on, { name: 'I\'m not a robot', type: 'yesno', look: 'terms', must: true }) },
  { id: 'terms', name: 'Terms and conditions', line: 'He has to say yes to your terms', hears: /terms|agree|conditions|consent/i, I: SquareCheck, on: (f) => f.fields.some(terms), put: (f, on) => field(f, terms, on, { name: 'I agree to get texts and emails. I can stop them any time.', type: 'yesno', look: 'terms', must: true }) },
];
export const putForm = (kind: Kind, id: ID, p: Partial<FormDef>) => { const s = useStore.getState(); if (kind === 'forms') s.updateForm(id, p); else s.changeIn(kind, id, p); };
export function Features({ kind, onClose, onOpen }: { kind: Kind; onClose: () => void; onOpen: (id: ID) => void }) {
  const l = useStore((s) => s[kind]), [id, setId] = useState<ID>(l[0]?.id ?? ''), f = l.find((x) => x.id === id);
  return <Drawer open width={460} onClose={onClose} title="Form features" foot={<><Button variant="secondary" onClick={onClose}>Done</Button><Button disabled={!f} onClick={() => f && onOpen(f.id)}>Open the form</Button></>}>{f ? <div data-tour="forms.features"><select aria-label="Which form" value={id} onChange={(e) => setId(e.target.value)} className={cx(INPUT, 'mb-3')}>{l.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select><div className="divide-y divide-line rounded-lg border border-line">{FEATURES.map((x) => { const on = x.on(f); return <div key={x.id} data-id={`feature_${x.id}`} className="flex min-h-[62px] items-center gap-3 px-3.5 py-2.5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-brand-soft text-brand"><x.I size={17} /></span><span className="min-w-0 flex-1"><b className="block text-sm font-semibold text-ink">{x.name}</b><span className="block text-13 text-ink-gray">{x.line}</span></span><Switch label={x.name} on={on} onChange={(v) => { putForm(kind, f.id, x.put(f, v)); say(v ? `${x.name} is on` : `${x.name} is off`, f.name); }} /></div>; })}</div></div> : <p className="py-14 text-center text-sm text-ink-gray">Make a form first, then you switch these on for it.</p>}</Drawer>;
}

/* ── his own forms to start from ── */
export interface KeptForm { name: string; kind: Kind; fields: ListField[]; button?: string; thanks?: string; look?: FormDef['look']; results?: FormDef['results'] }
const KEY = 'forms.templates';
export const keptForms = (prefs: { id: string; value: unknown }[]): KeptForm[] => { try { return JSON.parse(String(prefs.find((p) => p.id === KEY)?.value ?? '[]')) as KeptForm[]; } catch { return []; } };
const write = (l: KeptForm[]) => useStore.getState().setPref(KEY, JSON.stringify(l));
export function keepForm(kind: Kind, f: FormDef): void { const x: KeptForm = { name: f.name, kind, fields: f.fields, button: f.button, thanks: f.thanks, look: f.look, results: f.results }; write([x, ...keptForms(useStore.getState().prefs).filter((y) => y.name !== f.name || y.kind !== kind)]); }
/** A new one, the same as what was kept then. */
export function fromKept(x: KeptForm): ID {
  const s = useStore.getState(), names = s[x.kind].map((f) => f.name); let name = `${x.name}, new`, i = 2; while (names.includes(name)) name = `${x.name}, new ${i++}`; const fields = x.fields.map((q) => ({ ...q }));
  if (x.kind !== 'forms') return s.addTo(x.kind, { name, fields, button: x.button, thanks: x.thanks ?? 'Thank you!', look: x.look, results: x.results, rows: [], createdAt: new Date().toISOString() }).id;
  const f = s.addForm({ name, fields, thanks: x.thanks, button: x.button }); s.updateForm(f.id, { look: x.look }); return f.id;
}
export function MyForms({ kind, onPick }: { kind: Kind; onPick: (id: ID) => void }) {
  const l = keptForms(useStore((s) => s.prefs)).filter((x) => x.kind === kind); if (!l.length) return null;
  return <div className="mb-5" data-tour="forms.mine"><p className="mb-2 text-13 font-medium text-ink-gray">My templates</p><div className="space-y-2.5">{l.map((x) => <div key={x.name} className="flex items-center rounded-lg border border-line hover:border-brand"><button type="button" onClick={() => onPick(fromKept(x))} className="flex min-w-0 flex-1 items-center gap-3 p-3.5 text-left"><LayoutTemplate size={18} className="shrink-0 text-brand" /><span className="min-w-0"><b className="block truncate text-sm font-semibold text-ink">{x.name}</b><span className="text-13 text-ink-gray">{x.fields.length} questions</span></span></button><button type="button" aria-label={`Delete the template ${x.name}`} onClick={() => write(keptForms(useStore.getState().prefs).filter((y) => y.name !== x.name || y.kind !== kind))} className="grid h-11 w-11 shrink-0 place-items-center text-ink-gray hover:text-ink"><X size={15} /></button></div>)}</div><p className="mt-5 text-13 font-medium text-ink-gray">Ready ones</p></div>;
}
