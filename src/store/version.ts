/**
 * What the visitor built, small enough for a link: the business's name, the trade, and what he
 * took out, put in, moved, called something else and made. Nothing about himself: not his name,
 * phone, email or words, and no line he typed into a list. Those come back made up.
 */
import type { BusinessPlan } from '@/data/business';
import type { DashboardConfig } from '@/modules/dashboard/dashboardData';
import type { ID, ListField, OwnList, Workflow } from '@/types';
import { industryOf, planOf } from '@/data/industries';
import { fill } from '@/parts/fit';
import { ofWhom, rowsFor } from '@/parts/make';
import { source } from '@/parts/source';
import { plainParts, type MadePart, type PartChange } from './parts';
import { isMade } from './base';
import { openIndustry } from './industry';
import { useStore, type StoreState } from './useStore';

type Shell = Pick<OwnList, 'id' | 'one' | 'many' | 'icon' | 'fields'>;
export interface Version {
  v: 1;
  name: string;
  kit?: string;
  /** Only when his trade isn't one of the ready ones. */
  plan?: Partial<BusinessPlan>;
  color?: string;
  parts: PartChange[];
  /** What his trade leaves out and he put back. */
  back: ID[];
  made: MadePart[];
  pins: ID[];
  /** His own lists, and the ones of his trade that he changed. */
  lists: Shell[];
  /** The lists his trade had then, by number: a later build may count them differently. */
  known: [ID, string][];
  boards?: DashboardConfig[];
  rules?: Workflow[];
}

/* ── nothing personal gets in ────────────────────────────────────── */
const MAIL = /[^\s@"]+@[^\s@"]+\.[a-z]{2,}/gi, WEB = /(https?:\/\/|www\.)[^\s"]+/gi, PHONE = /(?<![\w-])\+?\(?\d[\d\s().-]{6,}\d(?!\w)/g;
const tidy = (w: string, forget: string[]): string => {
  let t = w.replace(MAIL, '').replace(WEB, '').replace(PHONE, (x) => (x.replace(/\D/g, '').length >= 7 ? '' : x)); for (const f of forget) t = t.replace(new RegExp(`(?<![\\p{L}])${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'giu'), ''); return t === w ? w : t.replace(/\s{2,}/g, ' ').trim();
};
const clean = <T,>(x: T, forget: string[]): T => (typeof x === 'string' ? (tidy(x, forget) as T) : Array.isArray(x) ? (x.map((y) => clean(y, forget)) as T) : x && typeof x === 'object' ? (Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined).map(([k, v]) => [k, k === 'id' || k === 'from' || k === 'place' ? v : clean(v, forget)])) as T) : x);
/** Our made-up owner may stay, whoever stands in front of the screen may not. */
const ours = (kit?: string) => { const x = industryOf(kit); return ['Mendy Fried', ...(x ? [planOf(x).owner] : [])]; };
const shell = (l: OwnList): Shell => ({ id: l.id, one: l.one, many: l.many, icon: l.icon, fields: l.fields });
const shapeOfFields = (l: { fields: { name: string; type?: string; options?: string[] }[] }) => l.fields.map((f) => `${f.name}|${f.type ?? 'text'}|${f.options?.join() ?? ''}`).join('\n');

/** `forget`: his name, and whatever else he said about himself. */
export function packVersion(s: StoreState = useStore.getState(), forget: string[] = []): Version {
  const kit = industryOf(s.plan.kit)?.key, no = [...new Set([...(ours(kit).includes(s.account.owner) ? [] : [s.account.owner]), ...forget].flatMap((x) => [x, ...x.split(/\s+/)]).map((x) => x.trim()).filter((x) => x.length > 2))], p = s.plan;
  const usual = plainParts().dashboards, boards = JSON.stringify(s.dashboards.map((d) => ({ ...d, widgets: d.widgets.map((w) => ({ ...w, pipelineId: undefined })) }))) === JSON.stringify(usual.map((d) => ({ ...d, widgets: d.widgets.map((w) => ({ ...w, pipelineId: undefined })) }))) ? undefined : s.dashboards;
  const brought = s.plan.lists ?? [], lists = s.lists.filter((l, i) => isMade(l.id) || !brought[i] || brought[i].many !== l.many || shapeOfFields(brought[i]) !== shapeOfFields(l)).map(shell);
  const v: Version = {
    v: 1, name: s.account.name, kit, color: s.account.color, parts: s.parts.filter((c) => !c.trade), back: [], made: s.made.filter((m) => !m.trade), pins: s.pins.map((x) => x.id), lists, known: s.lists.filter((l) => !isMade(l.id)).map((l) => [l.id, l.many]), boards, rules: s.workflows.filter((w) => isMade(w.id)).slice(-6),
    plan: kit ? undefined : { trade: p.trade.split(/[,;.]/)[0].trim(), color: p.color, work: p.work, services: p.services, products: p.products, board: p.board, calendars: p.calendars, lists: p.lists?.map((l) => ({ ...l, rows: [] })) },
  };
  v.back = (s.plan.kit ? tradeOuts(kit!) : []).filter((id) => !s.parts.some((c) => c.id === id));
  // the ids he got here say when he made them: shorter, and without the hour
  const out = JSON.parse(JSON.stringify(clean({ ...v, name: '' }, no)).replace(/_new_\d+_(\d+)/g, '_new_$1')) as Version; out.name = tidy(v.name, []) || 'My business';
  for (const less of ['rules', 'boards'] as const) if (JSON.stringify(out).length > 24_000) delete out[less]; return out;
}
/** What a ready trade leaves out by itself. */
let outs: [string, ID[]] | undefined;
const tradeOuts = (kit: string): ID[] => (outs?.[0] === kit ? outs[1] : []);
/** Remembered when a trade opens, so that later it's known what he put back. */
useStore.subscribe((s, was) => { if (s.visitor !== was.visitor || s.plan.kit !== was.plan.kit) { const k = industryOf(s.plan.kit)?.key; outs = k ? [k, s.parts.filter((c) => c.trade).map((c) => c.id)] : undefined; } });

export const isVersion = (x: unknown): x is Version => { const v = x as Version; return !!v && v.v === 1 && typeof v.name === 'string' && [v.parts, v.back, v.made, v.pins, v.lists, v.known].every(Array.isArray) && (!!v.kit || !!v.plan); };

/** The whole system becomes that version, clean, as if he had just built it. */
export function openVersion(v: Version): boolean {
  if (!isVersion(v)) return false; const S = useStore.getState;
  if (v.kit) { if (!openIndustry(v.kit, { name: v.name })) return false; } else S().fitBusiness({ ...v.plan, name: v.name }, { anew: true });
  if (v.color) S().setAccount({ color: v.color });
  // the numbers of his trade's lists today, by their name
  const now = new Map<string, string>(); v.known.forEach(([id, many]) => { const l = S().lists.find((x) => x.many === many) ?? S().lists.find((x) => x.id === id); if (l && l.id !== id) now.set(id, l.id); });
  const x = now.size ? (JSON.parse(JSON.stringify(v).replace(/list_\d+(?!\d)/g, (id) => now.get(id) ?? id)) as Version) : v;

  for (const l of x.lists) {
    const there = S().lists.find((y) => y.id === l.id);
    if (!there) { useStore.setState((s) => ({ lists: [...s.lists, { ...l, rows: rowsFor(l, s).map((r, i) => ({ id: `${l.id}_row_${i + 1}`, values: r })) } as OwnList] })); continue; }
    const fresh = l.fields.filter((f) => !there.fields.some((y) => y.id === f.id)); S().updateList(l.id, { one: l.one, many: l.many, icon: l.icon, fields: l.fields });
    if (fresh.length) S().lists.find((y) => y.id === l.id)!.rows.forEach((r, i) => S().updateRow(l.id, r.id, Object.fromEntries(fresh.map((f: ListField) => [f.id, ofWhom(S(), source(S(), l.id)!, r.id, f) ?? fill(f, i, S(), l.one)]))));
  }
  const back = new Set(x.back), mine = new Map(x.parts.map((c) => [c.id, c])), lists = S().lists;
  useStore.setState((s) => ({
    parts: [...s.parts.filter((c) => !back.has(c.id) && !mine.has(c.id)), ...x.parts], made: [...s.made.filter((m) => m.trade), ...x.made],
    pins: x.pins.filter((id) => !id.startsWith('/lists/') || lists.some((l) => id === `/lists/${l.id}`)).map((id) => ({ id })), ...(x.boards ? { dashboards: x.boards } : {}), ...(x.rules?.length ? { workflows: [...s.workflows.filter((w) => !x.rules!.some((r) => r.id === w.id)), ...x.rules] } : {}),
  }));
  // a field he put on every customer has something in it again
  for (const m of x.made) if (m.kind === 'field' && m.field && m.field.type !== 'yesno') { const src = source(S(), m.place.replace(/^on:/, '')); src?.rows.slice(0, 60).forEach((r, i) => S().setOwnValue(m.id, r.id, fill({ name: m.name, type: m.field!.type, options: m.field!.options }, i, S(), src.one))); }
  return true;
}
