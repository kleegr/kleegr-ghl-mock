/** Where every box, line and "+" stands on the ground. Only counting, no screen. */
import type { ID, Step, Workflow } from '@/types';
import type { Where } from '@/store/automations';

export const W = 240, H = 70, TRIGGER_H = 138;
const GAP = 76, SIDE = 48, R = 12;

export interface Box { id: ID; x: number; y: number; h: number; step?: Step; kind: 'trigger' | 'add-trigger' | 'step' }
export interface Line { d: string; /** The line belongs to this way of a condition. */ way?: string }
export interface Plus { x: number; y: number; where: Where; key: string }
export interface Sign { x: number; y: number; text: 'Yes' | 'No' | 'End'; way?: string }
export interface Plan { boxes: Box[]; lines: Line[]; pluses: Plus[]; signs: Sign[]; left: number; right: number; bottom: number }

const wide = (l: Step[] = []): number => Math.max(W, ...l.map((s) => (s.kind === 'if' ? wide(s.yes) + SIDE + wide(s.no) : W)));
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
    plan.lines.push({ d: bend(x, add ? (TRIGGER_H + H) / 2 : TRIGGER_H, 0, join + R, join) });
  });

  /** One way down. Gives back where it ends, and whether anything can come after. */
  function column(list: Step[], x: number, from: number, first: Where, way?: string): { y: number; open: boolean } {
    let y = from, open = true;
    const plus = (at: number, where: Where) => plan.pluses.push({ x, y: at, where, key: `${where.after ?? ''}${where.inside ?? ''}${where.branch ?? ''}` || 'first' });
    list.forEach((s, i) => {
      if (open) { plan.lines.push({ d: `M${x} ${y}V${y + GAP}`, way }); plus(y + GAP / 2, i ? { after: list[i - 1].id } : first); }
      y += GAP; plan.boxes.push({ id: s.id, x: x - W / 2, y, h: H, step: s, kind: 'step' }); reach(x); y += H;
      if (s.kind === 'stop') { open = false; return; }
      if (s.kind !== 'if') return;
      const a = wide(s.yes), b = wide(s.no), all = a + SIDE + b, ends = ([['yes', x - all / 2 + a / 2], ['no', x + all / 2 - b / 2]] as const).map(([branch, bx]) => {
        const id = `${s.id}:${branch}`; plan.lines.push({ d: bend(x, y, bx, y + 58, y + 24), way: id }); plan.signs.push({ x: bx, y: y + 46, text: branch === 'yes' ? 'Yes' : 'No', way: id });
        const end = column(s[branch] ?? [], bx, y + 58, { inside: s.id, branch, first: true }, id); return { x: bx, id, ...end };
      });
      const down = Math.max(...ends.map((e) => e.y)) + 26; ends.filter((e) => e.open).forEach((e) => plan.lines.push({ d: bend(e.x, e.y, x, down + R, down), way: e.id }));
      open = ends.some((e) => e.open); y = down + R;
    });
    if (open) { plan.lines.push({ d: `M${x} ${y}V${y + 44}`, way }); plus(y + 22, list.length ? { after: list[list.length - 1].id } : first); y += 44; }
    return { y, open };
  }
  const end = column(w.steps ?? [], 0, join + R, { first: true });
  if (end.open) plan.signs.push({ x: 0, y: end.y + 12, text: 'End' });
  plan.bottom = end.y + 24;
  return plan;
}
