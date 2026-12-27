import type { ID, ListField, ListRow, OwnList, PageBlock, Project, SitePage, Ticket } from '@/types';
import { DAY, dayEnd, workday } from '@/data/hours';
import { newId, nowIso, replace, type Get, type Set } from './base';

type NewField = Omit<ListField, 'id'>;
export interface DeskSlice {
  addTicket: (x: Partial<Ticket> & { title: string }) => Ticket;
  updateTicket: (id: ID, patch: Partial<Ticket>) => void;
  replyTicket: (id: ID, body: string) => void;
  noteTicket: (id: ID, body: string) => void;
  removeTicket: (id: ID) => void;
  addProject: (x: Partial<Project> & { name: string }) => Project;
  updateProject: (id: ID, patch: Partial<Project>) => void;
  removeProject: (id: ID) => void;

  /** His own list: wigs in boxes, leases, permits. Ten per account, like in real life. */
  addList: (x: { one: string; many?: string; icon?: string; fields: NewField[]; rows?: (string | number | boolean)[][] }) => OwnList | undefined;
  updateList: (id: ID, patch: Partial<OwnList>) => void;
  removeList: (id: ID) => void;
  addListField: (listId: ID, f: NewField, at?: number) => ListField;
  updateListField: (listId: ID, fieldId: ID, patch: Partial<ListField>) => void;
  moveListField: (listId: ID, fieldId: ID, to: number) => void;
  removeListField: (listId: ID, fieldId: ID) => void;
  addRow: (listId: ID, values: Record<ID, string | number | boolean>) => ListRow;
  updateRow: (listId: ID, rowId: ID, values: Record<ID, string | number | boolean>) => void;
  removeRow: (listId: ID, rowId: ID) => void;

  addPage: (x: { name: string; blocks: Omit<PageBlock, 'id'>[]; color?: string; dark?: boolean; /** Which website it's a page of; nothing = the main one. */ site?: string }) => SitePage;
  /** words = what was asked for; it stands in the history and can be gone back to. */
  changePage: (id: ID, patch: Partial<SitePage>, words?: string) => void;
  changeBlock: (pageId: ID, blockId: ID, patch: Partial<PageBlock>) => void;
  addBlock: (pageId: ID, b: Omit<PageBlock, 'id'>, at?: number) => PageBlock;
  moveBlock: (pageId: ID, blockId: ID, to: number) => void;
  removeBlock: (pageId: ID, blockId: ID) => void;
  pageBack: (id: ID, version: number) => void;
  removePage: (id: ID) => void;
}

export const deskSlice = (set: Set, get: Get): DeskSlice => {
  const list = (id: ID, f: (l: OwnList) => Partial<OwnList>) => set((s) => ({ lists: s.lists.map((l) => (l.id === id ? { ...l, ...f(l) } : l)) }));
  const page = (id: ID, f: (p: SitePage) => Partial<SitePage>, words: string) => set((s) => ({ pages: s.pages.map((p) => (p.id === id ? { ...p, versions: [{ at: nowIso(), words, blocks: p.blocks, color: p.color, dark: p.dark }, ...p.versions].slice(0, 30), ...f(p), updatedAt: nowIso() } : p)) }));
  const put = <T,>(l: T[], x: T, at?: number) => { const n = [...l]; n.splice(at === undefined ? n.length : Math.max(0, Math.min(at, n.length)), 0, x); return n; };
  return {
    addTicket: (x) => { const no = Math.max(702300, ...get().tickets.map((t) => Number(t.number.replace(/\D/g, '')) || 0)) + 1, channel = x.channel ?? 'internal', t: Ticket = { number: `${{ email: 'EM', whatsapp: 'WA', internal: 'IN' }[channel]}-${no}`, channel, stage: 'open', priority: 'medium', unread: true, createdAt: nowIso(), dueAt: new Date(dayEnd(workday(2))).toISOString(), thread: [], notes: [], ...x, id: newId('tick') }; set((s) => ({ tickets: [t, ...s.tickets] })); if (t.contactId) { get().tell({ type: 'ticket', title: 'New ticket', body: t.title, link: '/tickets' }); get().emit('ticket.created', { contactId: t.contactId, ref: { kind: 'ticket', id: t.id } }); } return t; },
    updateTicket: (id, patch) => set((s) => ({ tickets: replace(s.tickets, id, patch) })),
    replyTicket: (id, body) => { const t = get().tickets.find((x) => x.id === id); if (!t || !body.trim()) return; set((s) => ({ tickets: replace(s.tickets, id, { unread: false, stage: t.stage === 'open' ? 'progress' : t.stage, thread: [...t.thread, { id: newId('tt'), from: 'us', body: body.trim(), at: nowIso(), by: 'u_me' }] }) })); if (t.contactId && t.channel !== 'internal') get().write(t.contactId, body, { channel: t.channel === 'whatsapp' ? 'whatsapp' : 'email', subject: `${t.number}: ${t.title}` }); },
    noteTicket: (id, body) => { if (body.trim()) set((s) => ({ tickets: s.tickets.map((t) => (t.id === id ? { ...t, notes: [...t.notes, { id: newId('note'), body: body.trim(), at: nowIso(), by: 'u_me' }] } : t)) })); },
    removeTicket: (id) => set((s) => ({ tickets: s.tickets.filter((t) => t.id !== id) })),
    addProject: (x) => { const p: Project = { color: '#166cbf', ownerId: 'u_me', ...x, id: newId('proj') }; set((s) => ({ projects: [p, ...s.projects] })); return p; },
    updateProject: (id, patch) => set((s) => ({ projects: replace(s.projects, id, patch) })),
    removeProject: (id) => set((s) => ({ projects: s.projects.filter((p) => p.id !== id), tasks: s.tasks.map((t) => (t.projectId === id ? { ...t, projectId: undefined } : t)) })),

    addList: (x) => { if (get().lists.length >= 14) return undefined; /* a big company comes with ten of its own here, and he still has to be able to say "every file has nine papers" */ const fields = x.fields.map((f) => ({ ...f, id: newId('lf') })), l: OwnList = { id: newId('list'), one: x.one, many: x.many ?? `${x.one}s`, icon: x.icon ?? 'list', fields, rows: (x.rows ?? []).map((r) => ({ id: newId('lr'), createdAt: nowIso(), values: Object.fromEntries(fields.map((f, i) => [f.id, r[i] ?? ''])) })), createdAt: nowIso() }; set((s) => ({ lists: [...s.lists, l] })); return l; },
    updateList: (id, patch) => list(id, () => patch),
    removeList: (id) => set((s) => ({ lists: s.lists.filter((l) => l.id !== id) })),
    addListField: (listId, f, at) => { const n = { ...f, id: newId('lf') }; list(listId, (l) => ({ fields: put(l.fields, n, at) })); return n; },
    updateListField: (listId, fieldId, patch) => list(listId, (l) => ({ fields: replace(l.fields, fieldId, patch) })),
    moveListField: (listId, fieldId, to) => list(listId, (l) => { const f = l.fields.find((x) => x.id === fieldId); return f ? { fields: put(l.fields.filter((x) => x.id !== fieldId), f, to) } : {}; }),
    removeListField: (listId, fieldId) => list(listId, (l) => ({ fields: l.fields.filter((x) => x.id !== fieldId) })),
    addRow: (listId, values) => { const r: ListRow = { id: newId('lr'), values, createdAt: nowIso() }; list(listId, (l) => ({ rows: [r, ...l.rows] })); return r; },
    updateRow: (listId, rowId, values) => list(listId, (l) => ({ rows: l.rows.map((r) => (r.id === rowId ? { ...r, values: { ...r.values, ...values } } : r)) })),
    removeRow: (listId, rowId) => list(listId, (l) => ({ rows: l.rows.filter((r) => r.id !== rowId) })),

    addPage: (x) => { const p: SitePage = { id: newId('page'), name: x.name, slug: `/${x.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, published: false, color: x.color ?? get().account.color, dark: x.dark, ...(x.site ? { site: x.site } : {}), blocks: x.blocks.map((b) => ({ ...b, id: newId('pb') })), versions: [], updatedAt: nowIso() }; set((s) => ({ pages: [p, ...s.pages] })); return p; },
    changePage: (id, patch, words) => (words ? page(id, () => patch, words) : set((s) => ({ pages: replace(s.pages, id, { ...patch, updatedAt: nowIso() }) }))),
    changeBlock: (id, blockId, patch) => page(id, (p) => ({ blocks: replace(p.blocks, blockId, patch) }), 'Changed by hand'),
    addBlock: (id, b, at) => { const n = { ...b, id: newId('pb') }; page(id, (p) => ({ blocks: put(p.blocks, n, at) }), 'Something added'); return n; },
    moveBlock: (id, blockId, to) => page(id, (p) => { const b = p.blocks.find((x) => x.id === blockId); return b ? { blocks: put(p.blocks.filter((x) => x.id !== blockId), b, to) } : {}; }, 'Moved'),
    removeBlock: (id, blockId) => page(id, (p) => ({ blocks: p.blocks.filter((b) => b.id !== blockId) }), 'Something taken out'),
    pageBack: (id, i) => { const v = get().pages.find((p) => p.id === id)?.versions[i]; if (v) page(id, () => ({ blocks: v.blocks, color: v.color, dark: v.dark }), 'Went back'); },
    removePage: (id) => set((s) => ({ pages: s.pages.filter((p) => p.id !== id) })),
  };
};
