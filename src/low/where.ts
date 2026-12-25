/**
 * Where everything under the desktop stands (Chaim, Dec 25, 1:55 PM: "this bottom is going to be bigger than just where you talk to it"). One sum for every glass, in units: the glass is
 * 1080 wide everywhere. On his 55 inches 40 units are an inch, on a phone 1080 of them are as wide as a thumb is long: so a phone gets its own, bigger letters.
 *   rest   nobody's business stands there yet: "let's build your Kleegr.", the ball big and glowing, "talk to me", the two closed buttons, "schedule a demo"
 *   talk   the ball small beside her question, what he can press now, and his Kleegr being built, five pieces in one wide line (visit/walk.plan.ts), "schedule a demo"
 *   pop    what a closed button opens: over all of this, never over the desktop
 * "Schedule a demo" has the same place in both. frame/parts.ts puts all of it on the html as --lo-..., scripts/check-low.mjs holds it: nothing over something else, and nothing to
 * press lower than LAST. Below that only light, nothing to press.
 */
export const LAST = 1700;
export interface Room { /** The lower edge of the desktop. */ foot: number; /** The lower edge of the glass. */ H: number; phone: boolean }
export interface Spot { y: number; h: number; row?: number; font?: number }
export interface Ball { /** Its middle, and how big: 1 = 266 across. */ x: number; y: number; z: number }
export interface Low {
  side: number; rest: { big: Spot; /** in one line or two */ two: boolean; ball: Ball; me: Spot; ways: Spot; demo: Spot };
  talk: { ball: Ball; words: Spot & { x: number }; picks: Spot; /** Room for three long answers, one under the other. */ three: boolean; /** `row`: how big a drop is */ build: Spot; /** On a phone the answers and the drops share this room evenly, however many rows the answers take. */ body: Spot; demo: Spot };
  /** `row`: how high one button in it is. */ pop: Spot & { cols: number; head: number; gap: number }; /** Only to look at. */ floor: Spot | null;
}
/** So many buttons fit into the popup: the sixteen businesses and "something else". */
export const MANY = 17;
const BIG = { side: 64, big: 92, ball: 1.42, me: 92, way: 100, ways: 40, demo: 92, wants: 40, head: 160, small: 0.56, says: 58, pick: 92, picks: 1, says2: 40, build: 300, drop: 130, title: 29, cols: 3, top: 124, cell: 98, letters: 34 };
const PHONE: typeof BIG = { side: 44, big: 152, ball: 1.7, me: 132, way: 146, ways: 56, demo: 138, wants: 56, head: 256, small: 0.86, says: 86, pick: 126, picks: 3, says2: 52, build: 400, drop: 172, title: 38, cols: 2, top: 190, cell: 146, letters: 50 };

export function where({ foot, H, phone }: Room): Low {
  const s = phone ? PHONE : BIG, top = foot + (phone ? 44 : 32), end = phone ? H - 40 : Math.min(LAST, H - 40), till = end - (phone ? Math.min(260, Math.max(0, end - top - 1480)) : 0) /* a long phone gets the light at its foot, not holes between the words */, room = till - top, least = phone ? 30 : 16, demo = { y: till - s.demo, h: s.demo, font: s.wants };
  // nobody's: the ball takes what's left
  const head = phone ? 1.9 * s.big : s.big * 1.1, me = s.me * 1.1, rest = room - head - me - s.way - s.demo, z = Math.max(0.6, Math.min(s.ball, (rest - 4.4 * least) / 266)), g = (rest - 266 * z) / 4, ball = { x: 540, y: top + head + g * 1.25 + 133 * z, z }, under = { y: ball.y + 133 * z + g * 0.5, h: me, font: s.me }, ways = { y: under.y + me + g * 1.25, h: s.way, font: s.ways };
  // his stands there
  let two = s.picks; const pick = () => two * s.pick + (two - 1) * 18, left = () => room - s.head - pick() - (phone && two < 2 ? 340 : s.build) - s.demo; while (two > 1 && left() < 3 * least) two--;
  const f = Math.max(0, Math.min(phone ? 999 : 64, left() / 3)), q = 133 * s.small, picks = { y: top + s.head + f, h: pick(), row: s.pick, font: s.says2 }, small = phone && two < 2 /* a very short phone */, high = Math.min(small ? 340 : s.build, room - s.head - pick() - s.demo - 3 * f), build = { y: picks.y + picks.h + f, h: high, row: small ? 142 : s.drop, font: small ? 37 : s.title };
  const rows = Math.ceil(MANY / s.cols), py = foot + 18, gap = phone ? 18 : 16, cell = Math.min(s.cell, (end - py - s.top - 34 - (rows - 1) * gap) / rows), pop = { y: py, h: s.top + rows * cell + (rows - 1) * gap + (phone ? 44 : 36), row: cell, font: Math.min(s.letters, cell * 0.42), cols: s.cols, head: s.top, gap };
  return { side: s.side, rest: { big: { y: top, h: head, font: s.big }, two: phone, ball, me: under, ways, demo }, talk: { ball: { x: s.side + q - 6, y: top + s.head / 2, z: s.small }, words: { y: top, h: s.head, x: s.side + 2 * q + 26, font: s.says }, picks, three: two > 2, build, body: { y: top + s.head, h: demo.y - top - s.head }, demo }, pop, floor: H - till > 150 ? { y: till + 24, h: H - till - 24 } : null };
}
/** All of it for the css. */
export function vars(l: Low): [string, string][] {
  const px = (n: number) => `${Math.round(n * 10) / 10}px`, out: [string, string][] = [['--lo-side', px(l.side)]];
  const ball = (n: string, b: Ball) => out.push([`--lo-${n}-x`, px(b.x)], [`--lo-${n}-y`, px(b.y)], [`--lo-${n}-z`, String(b.z)]), spot = (n: string, s: Spot & { x?: number }) => { out.push([`--lo-${n}-y`, px(s.y)], [`--lo-${n}-h`, px(s.h)]); if (s.x) out.push([`--lo-${n}-x`, px(s.x)]); if (s.row) out.push([`--lo-${n}-row`, px(s.row)]); if (s.font) out.push([`--lo-${n}-font`, px(s.font)]); };
  ball('ball0', l.rest.ball); ball('ball', l.talk.ball); spot('big', l.rest.big); spot('me', l.rest.me); spot('ways', l.rest.ways); spot('words', l.talk.words); spot('picks', l.talk.picks); spot('build', l.talk.build); spot('body', l.talk.body); spot('demo', l.talk.demo); spot('pop', l.pop); out.push(['--lo-pop-cols', String(l.pop.cols)], ['--lo-pop-head', px(l.pop.head)], ['--lo-pop-gap', px(l.pop.gap)]); spot('floor', l.floor ?? { y: 0, h: 0 }); return out;
}
