import { untouched } from './first';
import type { Account, DemoData, Focus, FocusKind, ID, Look, Notification, Pipeline, Product, User } from '@/types';
import { completePlan, HOME_PLAN, type BusinessPlan } from '@/data/business';
import { clockOffset, realNow, setClock } from '@/data/clock';
import { COLORS } from '@/data/people';
import { industryOf, lookOf, planOf } from '@/data/industries';
import { saidBy, swaps } from './called';
import { overRest } from '@/data/hours';
import { generateDemoData } from '@/data/seed';
import { partsFor, shapeNow, shapeOf, wordPart } from './parts';
import { settingsFor } from './settings';
import { cardsFor } from './cards';
import { teamOf } from '@/data/team';
import { madeAhead, makeAhead } from './ahead';
import { isMade, newId, nowIso, replace, type Get, type Set } from './base';
import { workMailOf } from '@/data/addresses';

/** What doesn't hold his name: the plan makes it new each time, the parts are his own words. */
const ASIDE = new Set(['plan', 'account', 'parts', 'made', 'brought', 'pins', 'focus']);

export interface AccountSlice {
  /** The business everything is made out of. */
  plan: BusinessPlan;
  /** What a screen should open, by hand and by the assistant alike. n goes up each time, so the same record can be asked for twice. */
  focus: Focus | null;
  /** How far the demo's clock stands from the real one, in ms. 0 = real time. */
  clock: number;

  /** Turns the whole account into this business in one go. Call it again with more of the plan and it changes in place. What the visitor made himself stays, unless anew. */
  fitBusiness: (plan: Partial<BusinessPlan>, o?: { anew?: boolean }) => void;
  setAccount: (patch: Partial<Account>) => void;
  /** His words, what isn't in his menu and what's pinned, in one go. All of it lands in `parts` and `pins` (src/store/parts.ts). */
  setLook: (look: Partial<Look>) => void;
  /** "Call it Jobs, not Opportunities." */
  callIt: (word: string, his: string) => void;
  setFocus: (kind: FocusKind, id?: ID) => void;
  clearFocus: () => void;
  /** Moves the demo's clock. Everything that falls due on the way really happens. Nothing = back to now. */
  moveClock: (to?: number) => void;

  addStaff: (input: Partial<User> & { name: string }) => User;
  updateStaff: (id: ID, patch: Partial<User>) => void;
  removeStaff: (id: ID) => void;
  /** Everything that's with one of them goes to another: customers, talks, open jobs, what's ahead in the calendar, tasks, tickets. */
  handOver: (from: ID, to: ID) => void;

  addPipeline: (name: string, steps: string[]) => Pipeline;
  updatePipeline: (id: ID, patch: Partial<Pipeline>) => void;
  removePipeline: (id: ID) => void;
  addStage: (pipelineId: ID, name: string, at?: number) => ID;
  renameStage: (pipelineId: ID, stageId: ID, name: string) => void;
  moveStage: (pipelineId: ID, stageId: ID, to: number) => void;
  /** The cards of that step go to the one before it. */
  removeStage: (pipelineId: ID, stageId: ID) => void;

  addProduct: (input: Partial<Product> & { name: string }) => Product;
  updateProduct: (id: ID, patch: Partial<Product>) => void;
  removeProduct: (id: ID) => void;

  tell: (n: Pick<Notification, 'type' | 'title' | 'body'> & { link?: string }) => void;
  readNotification: (id: ID) => void;
}

let n = 0;

/** Everything a business has, out of its plan, with his name in it. */
const dataOf = (plan: BusinessPlan) => { const kit = industryOf(plan.kit, plan.size ?? '', plan.told?.places, plan.told?.how), ours = kit && planOf(kit), d = saidBy(generateDemoData(plan) as unknown as Record<string, unknown>, ours ? swaps(ours, plan, { name: true, owner: true }) : []); return plan.way ? { ...d, ...teamOf(d, plan.way).patch } : d; };
const aheadName = (p: BusinessPlan) => `${p.kit}|${p.size ?? ''}|${p.told?.places ?? ''}|${p.told?.how ?? ''}|${p.name}|${p.owner}|${p.town}|${p.trade}`;
export const planAhead = (part: () => Partial<BusinessPlan>) => makeAhead(() => { const plan = completePlan(part()); return { of: aheadName(plan), data: dataOf(plan) }; });

export const accountSlice = (set: Set, get: Get): AccountSlice => {
  /** The steps he changed by hand belong to his business from now on. */
  const keepBoard = (p?: Pipeline) => (p && p.id === get().pipelines[0]?.id ? { plan: { ...get().plan, board: { name: p.name, steps: p.stages.map((s) => s.name) } } } : {});
  const stages = (id: ID, f: (p: Pipeline) => Pipeline['stages']) => {
    set((s) => ({ pipelines: s.pipelines.map((p) => (p.id === id ? { ...p, stages: f(p).map((x, order) => ({ ...x, order })) } : p)) }));
    set(keepBoard(get().pipelines.find((p) => p.id === id)));
  };
  return {
    plan: HOME_PLAN,
    focus: null,
    clock: 0,

    fitBusiness: (part, o) => {
      if (o?.anew) setClock();
      const was = get(), plan = completePlan(o?.anew || was.plan === HOME_PLAN ? part : { ...was.plan, ...part }), kit = industryOf(plan.kit, plan.size ?? '', plan.told?.places, plan.told?.how), ours = kit && planOf(kit),
        next = ((o?.anew && madeAhead(aheadName(plan))) || dataOf(plan)) as Record<string, unknown>;      // a ready trade says his name, not ours
      if (!o?.anew) {
        const old = was as unknown as Record<string, unknown>;
        for (const [key, list] of Object.entries(next)) {
          const before = old[key]; if (!Array.isArray(list) || !Array.isArray(before)) continue;
          const have = new Set((list as { id?: string }[]).map((x) => x.id)), mine = (before as { id?: string }[]).filter((x) => x.id && isMade(x.id) && !have.has(x.id)); if (mine.length) next[key] = key === 'messages' || key === 'waNotes' ? [...list, ...mine] : [...mine, ...list];
        }
        const d = next as unknown as ReturnType<typeof generateDemoData>;
        d.conversations = d.conversations.map((c) => { const add = d.messages.filter((m) => m.conversationId === c.id && isMade(m.id) && !c.messageIds.includes(m.id)); if (!add.length) return c; const last = add[add.length - 1]; return { ...c, messageIds: [...c.messageIds, ...add.map((m) => m.id)], lastMessageAt: last.createdAt, channel: last.channel, unread: last.direction === 'inbound' }; }).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt));
        d.calendars = d.calendars.map((c) => { const mine = was.calendars.find((x) => x.id === c.id && x.name === c.name); return mine?.updatedAt ? { ...c, ...mine } : c; }); // how he set it up stays
        const at = new Map(d.pipelines.flatMap((p) => p.stages.map((s) => [s.id, p] as const))), old1 = was.pipelines;
        d.opportunities = d.opportunities.map((x) => { if (at.has(x.stageId)) return x; const from = old1.find((p) => p.id === x.pipelineId), i = from?.stages.findIndex((s) => s.id === x.stageId) ?? 0, to = d.pipelines.find((p) => p.id === x.pipelineId) ?? d.pipelines[0], name = from?.stages[i]?.name; return { ...x, pipelineId: to.id, stageId: (to.stages.find((s) => s.name === name) ?? to.stages[Math.min(Math.max(0, i), to.stages.length - 1)]).id }; });
        d.account = { ...d.account, ...(part.color ? {} : { color: was.account.color }) };
      }
      set({ ...(o?.anew ? untouched() : {}), ...(next as object), plan, ...partsFor(was, shapeNow(plan, was.plan, !!o?.anew, (key) => { const x = industryOf(key, plan.size ?? '', plan.told?.places, plan.told?.how); return x && lookOf(x); }), !!o?.anew, (next as unknown as { lists: { id: ID; many: string }[] }).lists), ...settingsFor(was, !!o?.anew, plan.kit !== was.plan.kit || plan.trade !== was.plan.trade), ...cardsFor(o?.anew ? (next as unknown as DemoData) : { ...(next as unknown as DemoData), made: was.made, ownValues: was.ownValues }, o?.anew ? undefined : was, plan.kit !== was.plan.kit || plan.trade !== was.plan.trade), ...(o?.anew ? { focus: null, clock: 0, lastTick: Date.now(), demoRevision: was.demoRevision + 1, visitor: was.visitor + 1 } : {}) });
    },
    setAccount: (patch) => set((s) => { const kit = industryOf(s.plan.kit), ours = kit && planOf(kit), l = swaps(s.account, { name: patch.name ?? s.account.name, owner: patch.owner ?? s.account.owner }, { name: s.account.name === ours?.name, owner: s.account.owner === ours?.owner });
      const said = l.length ? Object.fromEntries(Object.entries(s).filter(([k, v]) => typeof v === 'object' && !ASIDE.has(k)).map(([k, v]) => [k, saidBy(v, l)])) as Partial<typeof s> : {}, users = (said.users ?? s.users);
      return { ...said, account: { ...saidBy(s.account, l), ...patch, ...(patch.name && !patch.logoText ? { logoText: patch.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() } : {}) }, plan: { ...s.plan, ...(patch.name ? { name: patch.name } : {}), ...(patch.owner ? { owner: patch.owner } : {}), ...(patch.trade ? { trade: patch.trade } : {}), ...(patch.town ? { town: patch.town } : {}), ...(patch.color ? { color: patch.color } : {}) }, users: patch.owner ? users.map((u) => (u.isCurrentUser ? { ...u, name: patch.owner! } : u)) : users }; }),
    setLook: (look) => set((s) => partsFor(s, shapeOf(look), false, s.lists)),
    callIt: (word, his) => get().renamePart(wordPart(word), his),
    setFocus: (kind, id) => set({ focus: { kind, id, n: ++n } }),
    clearFocus: () => set({ focus: null }),

    moveClock: (to) => {
      const goal = to ?? realNow(); if (get().onlyHeld) set({ onlyHeld: false });
      if (goal > Date.now()) {
        for (let i = 0; i < 400; i++) { const due = get().nextDue(); if (!due || due > goal) break; if (due > Date.now()) setClock(Math.min(goal, overRest(due))); get().tick(); }
      }
      setClock(to); set({ clock: clockOffset(), lastTick: Date.now() });
    },

    addStaff: (input) => {
      const s = get(), user: User = { email: workMailOf(input.name, s.account.name), avatarColor: COLORS[s.users.length % COLORS.length], role: 'user', status: 'active', title: 'Team', phone: `(845) 555-01${20 + s.users.length}`, home: { x: 50, y: 50 }, ...input, id: newId('u') };
      set((x) => ({ users: [...x.users, user], areas: user.field ? x.areas.map((a) => (a.zips?.length && a.userIds.length === 1 ? a : { ...a, userIds: [...a.userIds, user.id] })) : x.areas })); return user;
    },
    updateStaff: (id, patch) => set((s) => ({ users: replace(s.users, id, patch) })),
    handOver: (from, to) => set((s) => {
      const now = Date.now(), one = (id?: ID) => (id === from ? to : id), l = (ids?: ID[]) => ids && [...new Set(ids.map((x) => (x === from ? to : x)))];
      return {
        contacts: s.contacts.map((c) => (c.ownerId === from ? { ...c, ownerId: to } : c)), conversations: s.conversations.map((c) => (c.assignedTo === from ? { ...c, assignedTo: to } : c)),
        opportunities: s.opportunities.map((o) => (o.ownerId === from || o.followers.includes(from) ? { ...o, ownerId: one(o.ownerId)!, followers: l(o.followers)! } : o)),
        appointments: s.appointments.map((a) => (+new Date(a.endTime) > now && (a.userId === from || a.withIds?.includes(from)) ? { ...a, userId: one(a.userId), ...(a.withIds ? { withIds: l(a.withIds) } : {}) } : a)),
        visits: s.visits.map((v) => (v.userIds.includes(from) && +new Date(v.end) > now ? { ...v, userIds: l(v.userIds)! } : v)),
        tasks: s.tasks.map((t) => (t.assigneeId === from ? { ...t, assigneeId: to } : t)), tickets: s.tickets.map((t) => (t.assigneeId === from ? { ...t, assigneeId: to } : t)), projects: s.projects.map((p) => (p.ownerId === from ? { ...p, ownerId: to } : p)),
        calendars: s.calendars.map((c) => (c.userIds?.includes(from) ? { ...c, userIds: l(c.userIds) } : c)), areas: s.areas.map((a) => (a.userIds.includes(from) ? { ...a, userIds: l(a.userIds)! } : a)),
      };
    }),
    removeStaff: (id) => set((s) => (s.users.find((u) => u.id === id)?.isCurrentUser ? {} : { users: s.users.filter((u) => u.id !== id), visits: s.visits.map((v) => (v.status === 'pending' ? { ...v, userIds: v.userIds.filter((u) => u !== id) } : v)), appointments: s.appointments.map((a) => (a.userId === id ? { ...a, userId: undefined } : a)), tasks: s.tasks.map((t) => (t.assigneeId === id ? { ...t, assigneeId: 'u_me' } : t)) })),

    addPipeline: (name, steps) => { const p: Pipeline = { id: newId('pipe'), name, stages: steps.map((x, order) => ({ id: newId('st'), name: x, order })) }; set((s) => ({ pipelines: [...s.pipelines, p] })); return p; },
    updatePipeline: (id, patch) => { set((s) => ({ pipelines: replace(s.pipelines, id, patch) })); set(keepBoard(get().pipelines.find((p) => p.id === id))); },
    removePipeline: (id) => set((s) => (s.pipelines.length < 2 ? {} : { pipelines: s.pipelines.filter((p) => p.id !== id), opportunities: s.opportunities.filter((o) => o.pipelineId !== id) })),
    addStage: (pipelineId, name, at) => { const id = newId('st'); stages(pipelineId, (p) => { const l = [...p.stages], end = l.length > 2 && /won|lost|yes|no/i.test(l[l.length - 1].name) ? l.length - 2 : l.length; l.splice(at ?? end, 0, { id, name, order: 0 }); return l; }); return id; },
    renameStage: (pipelineId, stageId, name) => stages(pipelineId, (p) => p.stages.map((s) => (s.id === stageId ? { ...s, name } : s))),
    moveStage: (pipelineId, stageId, to) => stages(pipelineId, (p) => { const l = p.stages.filter((s) => s.id !== stageId), it = p.stages.find((s) => s.id === stageId); if (it) l.splice(Math.max(0, Math.min(to, l.length)), 0, it); return l; }),
    removeStage: (pipelineId, stageId) => {
      const p = get().pipelines.find((x) => x.id === pipelineId); if (!p || p.stages.length < 2) return; const i = p.stages.findIndex((s) => s.id === stageId), to = p.stages[i ? i - 1 : 1].id;
      set((s) => ({ opportunities: s.opportunities.map((o) => (o.stageId === stageId ? { ...o, stageId: to } : o)) })); stages(pipelineId, (x) => x.stages.filter((s) => s.id !== stageId));
    },

    addProduct: (input) => { const p: Product = { price: 0, type: 'one_time', kind: 'service', minutes: 60, category: 'Services', color: COLORS[get().products.length % COLORS.length], ...input, id: newId('prod'), createdAt: nowIso() }; set((s) => ({ products: [p, ...s.products] })); return p; },
    updateProduct: (id, patch) => set((s) => ({ products: replace(s.products, id, patch) })),
    removeProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),

    tell: (x) => set((s) => ({ notifications: [{ ...x, id: newId('n'), createdAt: nowIso(), read: false }, ...s.notifications] })),
    readNotification: (id) => set((s) => ({ notifications: replace(s.notifications, id, { read: true }) })),
  };
};
