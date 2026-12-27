/** What the agents do by themselves, for real: a field, a tag, a to do, an automation, keeping quiet. And the first word of a chat, when something happened. */
import type { StarterWhen } from '@/data/more/ai';
import type { Reply } from '@/data/answers';
import { dayEnd, workday } from '@/data/hours';
import { isMade, nowIso, type Get } from '@/store/base';
import type { StoreState } from '@/store/useStore';
import type { ID } from '@/types';

const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w);
/** Does what was found in the customer's words, and says what it did. */
export function doActs(get: Get, contactId: ID, agentId: ID, acts: NonNullable<Reply['acts']>): string[] {
  const did: string[] = [];
  for (const x of acts) {
    const s = get(), c = s.contacts.find((y) => y.id === contactId); if (!c) return did; let done = '';
    if (x.kind === 'field' && x.value) done = fill(get, contactId, x.what, x.value) ? `Filled in ${x.what}` : '';
    else if (x.kind === 'tag' && !c.tags.includes(x.what)) { s.updateContact(contactId, { tags: [...c.tags, x.what] }); done = `Tag: ${x.what}`; }
    else if (x.kind === 'task' && !s.tasks.some((t) => t.contactId === contactId && t.status === 'open' && t.title === cap(x.what))) { s.addTask({ title: cap(x.what), contactId, dueDate: new Date(dayEnd(workday(0))).toISOString() }); done = `To do: ${cap(x.what)}`; }
    else if (x.kind === 'automation') { const w = s.workflows.find((y) => y.id === x.what); if (w && !s.runs.some((r) => r.workflowId === w.id && r.contactId === contactId && !r.endedAt)) { s.tryWorkflow(w.id, contactId, { real: true }); done = `Started "${w.name}"`; } }
    else if (x.kind === 'stop' && !s.botStops.some((b) => b.contactId === contactId)) { s.addTo('botStops', { contactId, agentId, at: nowIso(), why: 'Wrote "stop"' }); done = 'Stopped, handed over to a person'; }
    if (!done) continue; did.push(done); const a = get().agentActs.find((y) => y.id === x.id); if (a) get().changeIn('agentActs', a.id, { used: a.used + 1 });
  }
  return did;
}
/** Writes it where it belongs on his card. An address that's there already stays, and the other one becomes a note. */
export function fill(get: Get, contactId: ID, field: string, value: string): boolean {
  const s = get(), c = s.contacts.find((y) => y.id === contactId), f = field.toLowerCase(), v = value.trim(); if (!c || !v) return false;
  if (/address|street/.test(f)) { const [street, town] = v.split(/,\s*(?:in )?| in (?=[A-Z])/).map((x) => x.trim()); if (c.street === street) return false; if (!c.street) s.updateContact(contactId, { street, ...(town && !c.town ? { town } : {}) }); else if (!(c.notes ?? []).some((n) => n.body.includes(v))) s.addContactNote(contactId, `Another address: ${v}`); else return false; return true; }
  if (/e-?mail/.test(f)) { if (c.email === v) return false; s.updateContact(contactId, { email: v }); return true; }
  if (/phone|cell/.test(f)) { const d = (w: string) => w.replace(/\D/g, ''); if (d(c.phone) === d(v)) return false; s.updateContact(contactId, c.phone ? { customFields: { ...c.customFields, second_phone: v } } : { phone: v }); return true; }
  const key = Object.keys(c.customFields).find((k) => k.toLowerCase() === f) ?? cap(field); if (String(c.customFields[key] ?? '') === v) return false; s.updateContact(contactId, { customFields: { ...c.customFields, [key]: v } }); return true;
}
/** Something happened with this customer: whoever has a first word for that writes it. On "Suggestive" it waits in the inbox. */
export function begin(get: Get, when: StarterWhen, contactId: ID): string | undefined {
  const s = get(), c = s.contacts.find((x) => x.id === contactId), x = s.starters.find((y) => y.when === when && y.on && s.chatAgents.some((a) => a.id === y.agentId && a.mode !== 'off')), a = x && s.chatAgents.find((y) => y.id === x.agentId); if (!c || c.dnd || !x || !a || s.botStops.some((b) => b.contactId === contactId)) return undefined;
  const words = x.say.replace(/ ?\{first\}/g, c.firstName ? ` ${c.firstName}` : ''), w = s.write(contactId, words, { auto: a.name, draft: a.mode === 'suggest', channel: 'sms' }); if (!w) return undefined; get().changeIn('starters', x.id, { used: x.used + 1 }); s.spendAi('Chats', 0.03); return words;
}
/** What came in since a moment ago, that a first word can be about. */
export function happened(s: StoreState, was: StoreState): [StarterWhen, ID][] {
  const out: [StarterWhen, ID][] = [];
  if (s.forms !== was.forms) s.forms.forEach((f) => { const old = was.forms.find((x) => x.id === f.id); if (old && old !== f) f.rows.forEach((r) => { if (r.contactId && isMade(r.id) && !old.rows.some((x) => x.id === r.id)) out.push(['form', r.contactId]); }); });
  if (s.appointments !== was.appointments) { const old = new Map(was.appointments.map((x) => [x.id, x.status])); s.appointments.forEach((x) => { if (x.contactId && x.status === 'no_show' && old.has(x.id) && old.get(x.id) !== 'no_show') out.push(['noshow', x.contactId]); }); }
  if (s.invoices !== was.invoices) { const old = new Map(was.invoices.map((x) => [x.id, x.status])); s.invoices.forEach((x) => { if (x.status === 'overdue' && old.has(x.id) && old.get(x.id) !== 'overdue') out.push(['late', x.contactId]); }); }
  if (s.contacts !== was.contacts && s.contacts.length > was.contacts.length) { const old = new Set(was.contacts.map((x) => x.id)); s.contacts.forEach((x) => { if (!old.has(x.id) && isMade(x.id)) out.push(['new', x.id]); }); }
  if (s.calls !== was.calls && s.calls.length > was.calls.length) { const old = new Set(was.calls.map((x) => x.id)); s.calls.forEach((x) => { if (!old.has(x.id) && x.direction === 'missed') out.push(['missed', x.contactId]); }); }
  return out;
}
