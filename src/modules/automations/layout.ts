/** Where every box, line and "+" stands on the ground. Only counting, no screen. */
import type { ID, Step, Workflow } from '@/types';
import type { Where } from '@/store/automations';
import { otherName, wayName, waysOf } from './branches';

export const W = 240, H = 70, TRIGGER_H = 149;
const GAP = 90, SIDE = 48, R = 12;

export interface Box { id: ID; x: number; y: number; h: number; step?: Step; kind: 'trigger' | 'add-trigger' | 'step' }
export interface Line { d: string; /** Where it begins and ends, from the top. */ from: number; to: number; /** The line belongs to this way of a condition. */ way?: string }
export interface Plus { x: number; y: number; where: Where; key: string }
export interface Sign { x: number; y: number; text: string; way?: string; /** Everybody the conditions don't fit. */ other?: boolean }
export interface Plan { boxes: Box[]; lines: Line[]; pluses: Plus[]; signs: Sign[]; left: number; right: number; bottom: number }

const wide = (l: Step[] = []): number => Math.max(W, ...l.map((s) => (s.kind === 'if' ? across(s) : W)));
/** All branches of an if beside each other. */
const across = (s: Step): number => { const w = waysOf(s), l = [...w.list.map((x) => wide(x.steps)), wide(w.rest)]; return l.reduce((n, x) => n + x, 0) + SIDE * (l.length - 1); };
/** Down, across, down, with round corners. */
function bend(x1: number, y1: number, x2: number, y2: number, across: number): string {
  if (Math.abs(x1 - x2) < 1) return `M${x1} ${y1}V${y2}`;
  const s = Math.sign(x2 - x1), r = Math.min(R, Math.abs(x2 - x1) / 2);
  return `M${x1} ${y1}V${across - r}Q${x1} ${across} ${x1 + s * r} ${across}H${x2 - s * r}Q${x2} ${across} ${x2} ${across + r}V${y2}`;
}

export function layOut(w: Pick<Workflow, 'triggers' | 'steps'>): Plan {
  const plan: Plan = { boxes: [], lines: [], pluses: [], signs: [], left: -W / 2, right: W / 2, bottom: 0 }, triggers = w.triggers ?? [], many = triggers.length + 1, row = many * W + (many - 1) * 14, join = TRIGGER_H + 48;
  const reach = (x: number) => { plan.left = Math.min(plan.left, x - W / 2); plan.right = Math.max(plan.right, x + W / 2); };
  [...triggers.map((t) => t.id), 'add-trigger'].forEach((id, i) => {
    const x = -row / 2 + W / 2 + i * (W + 14), add = id === 'add-trigger'; reach(x);
    plan.boxes.push({ id, x: x - W / 2, y: add ? (TRIGGER_H - H) / 2 : 0, h: add ? H : TRIGGER_H, kind: add ? 'add-trigger' : 'trigger' });
    plan.lines.push({ d: bend(x, add ? (TRIGGER_H + H) / 2 : TRIGGER_H, 0, join + R, join), from: add ? (TRIGGER_H + H) / 2 : TRIGGER_H, to: join + R });
  });

  /** One way down. Gives back where it ends, and whether anything can come after. */
  function column(list: Step[], x: number, from: number, first: Where, way?: string): { y: number; open: boolean } {
    let y = from, open = true;
    const plus = (at: number, where: Where) => plan.pluses.push({ x, y: at, where, key: `${where.after ?? ''}${where.inside ?? ''}${where.branch ?? ''}` || 'first' });
    list.forEach((s, i) => {
      if (open) { plan.lines.push({ d: `M${x} ${y}V${y + GAP}`, from: y, to: y + GAP, way }); plus(y + GAP / 2, i ? { after: list[i - 1].id } : first); }
      y += GAP; plan.boxes.push({ id: s.id, x: x - W / 2, y, h: H, step: s, kind: 'step' }); reach(x); y += H;
      if (s.kind === 'stop') { open = false; return; }
      if (s.kind !== 'if') return;
      const w = waysOf(s), last = w.list[w.list.length - 1], ways: { of: ID; branch: 'yes' | 'no'; steps: Step[]; text: string }[] = [...w.list.map((v, n) => ({ of: v.id, branch: 'yes' as const, steps: v.steps, text: wayName(w, n) })), { of: last.id, branch: 'no', steps: w.rest, text: otherName(w) }]; let left = x - across(s) / 2;
      const ends = ways.map((v) => {
        const mine = wide(v.steps), bx = left + mine / 2, id = `${v.of}:${v.branch}`; left += mine + SIDE; plan.lines.push({ d: bend(x, y, bx, y + 58, y + 24), from: y, to: y + 58, way: id }); plan.signs.push({ x: bx, y: y + 46, text: v.text, way: id, other: v.branch === 'no' });
        const end = column(v.steps, bx, y + 58, { inside: v.of, branch: v.branch, first: true }, id); return { x: bx, id, ...end };
      });
      const down = Math.max(...ends.map((e) => e.y)) + 26; ends.filter((e) => e.open).forEach((e) => plan.lines.push({ d: bend(e.x, e.y, x, down + R, down), from: e.y, to: down + R, way: e.id }));
      open = ends.some((e) => e.open); y = down + R;
    });
    if (open) { plan.lines.push({ d: `M${x} ${y}V${y + 44}`, from: y, to: y + 44, way }); plus(y + 22, list.length ? { after: list[list.length - 1].id } : first); y += 44; }
    return { y, open };
  }
  const end = column(w.steps ?? [], 0, join + R, { first: true });
  if (end.open) plan.signs.push({ x: 0, y: end.y + 12, text: 'End' });
  plan.bottom = end.y + 24;
  return plan;
}
