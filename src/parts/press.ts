/** A made button is pressed: what it does, it really does. */
import { useStore } from '@/store/useStore';
import type { MadePart } from '@/store/parts';
import { dayEnd, workday } from '@/data/hours';
import { fullName } from '@/utils';
import { pointer, pointing, source } from './source';

/** Whom a record is about. */
function person(record?: { source: string; id: string }) {
  const s = useStore.getState(); if (!record) return undefined; const id = record.source === 'customers' ? record.id : source(s, record.source)?.rows.find((r) => r.id === record.id)?.contactId; return s.contacts.find((c) => c.id === id);
}
export function run(part: MadePart, record: { source: string; id: string } | undefined, go: (path: string) => void) {
  const s = useStore.getState(), d = part.does, who = person(record), told = (title: string, description?: string) => s.pushToast({ title, description, variant: 'success' }); if (!d) return;
  switch (d.do) {
    case 'open': return go(d.path);
    case 'row': { const l = s.lists.find((x) => x.id === d.listId); if (!l) return; const v = Object.fromEntries([...l.fields.filter((f) => f.type === 'customer' && who).map((f) => [f.id, who!.id]), ...(record ? pointing(s, l, record.source).map((f) => [f.id, pointer(s, f, record.source, record.id)]) : [])]), r = s.addRow(l.id, v); return go(`/lists/${l.id}?row=${r.id}`); }
    case 'text': { if (!who) return go('/conversations'); const words = d.words.replace(/\{first\}/g, who.firstName).replace(/\{business\}/g, s.account.name); s.write(who.id, words, { channel: 'sms', auto: part.name }); return told(`Text to ${fullName(who)}`, words); }
    case 'rule': { const w = s.workflows.find((x) => x.id === d.ruleId); if (!w) return; if (who) s.tryWorkflow(w.id, who.id); else return go(`/automations/workflow/${w.id}`); return told(`${w.name} is running`, fullName(who)); }
    case 'set': { const l = s.lists.find((x) => x.id === d.listId); if (!l || record?.source !== d.listId) return go(`/lists/${d.listId}`); s.updateRow(l.id, record.id, { [d.field]: d.value }); return told(`${l.fields.find((f) => f.id === d.field)?.name}: ${d.value}`); }
    case 'task': { s.addTask({ title: who ? `${d.title}, ${fullName(who)}` : d.title, dueDate: new Date(dayEnd(workday(1))).toISOString(), contactId: who?.id }); return told('On the to do list', d.title); }
  }
}
