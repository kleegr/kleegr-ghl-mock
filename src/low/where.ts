/**
 * Where everything under the desktop stands (Chaim, Dec 25, 1:55 PM: "this bottom is going to be bigger than just where you talk to it"). One sum for every glass, in units: the glass is
 * 1080 wide everywhere. On his 55 inches 40 units are an inch, on a phone 1080 of them are as wide as a thumb is long: so a phone gets its own, bigger letters.
 *   rest   nobody's business stands there yet: "let's build your Kleegr.", the ball big and glowing in the middle, "talk to me", and all the ready businesses floating around it
 *   talk   the ball small beside her question, what he can press now in one row, and his Kleegr being built, five pieces in one wide line (pieces.ts), "schedule a demo"
 * "Schedule a demo" has the same place in both. frame/parts.ts puts all of it on the html as --lo-..., scripts/check-low.mjs holds it: nothing over something else, and nothing to
 * press lower than LAST. Below that, on the big glass, only words to look at.
 */
export const LAST = 1700;
export interface Room { /** The lower edge of the desktop. */ foot: number; /** The lower edge of the glass. */ H: number; phone: boolean }
export interface Spot { y: number; h: number; row?: number; font?: number }
export interface Ball { /** Its middle, and how big: 1 = 266 across. */ x: number; y: number; z: number }
export type At = [x: number, y: number];
export interface Low {
  side: number; rest: { big: Spot; /** in one line or two */ two: boolean; ball: Ball; me: Spot; /** The middle of each business, in the order of data/industries/templates.ts. Empty on a very short phone: then they're one line to push along. */ float: At[]; name: number; row: number; /** Only on that very short phone. */ line: Spot; demo: Spot };
  talk: { ball: Ball; words: Spot & { x: number }; picks: Spot; /** Room for three long answers, one under the other. */ three: boolean; /** `row`: how big a drop is */ build: Spot; /** On a phone the answers and the drops share this room evenly, however many rows the answers take. */ body: Spot; demo: Spot }; /** Only to look at. */ floor: Spot | null;
}
const BIG = { side: 64, big: 92, ball: 1.13, me: 78, name: 33, demo: 86, wants: 44, head: 160, small: 0.56, says: 58, pick: 92, picks: 1, says2: 40, line: 60, build: 330, drop: 124, title: 31 };
const PHONE: typeof BIG = { side: 44, big: 152, ball: 1.36, me: 128, name: 47, demo: 132, wants: 62, head: 256, small: 0.86, says: 86, pick: 126, picks: 3, says2: 52, line: 100, build: 480, drop: 172, title: 40 };
/** On the big glass, from the middle of the ball. contractors, home services, electricians, staffing, property managers, insurance, accounting, medical, real estate, mortgage, law firm, auto repair, online store, stores, restaurants, wig salon */
const AROUND: At[] = [[-350, -244], [2, -254], [352, -234], [-404, -84], [-268, -166], [276, -158], [372, -76], [-338, 4], [368, 90], [330, 8], [-400, 90], [-346, 172], [346, 176], [-392, 254], [384, 262], [404, 344]];

export function where({ foot, H, phone }: Room): Low {
  const s = phone ? PHONE : BIG, top = foot + (phone ? 44 : 32) /* what was just built lies on the edge of the desktop */, till = phone ? H - 40 - Math.min(200, Math.max(0, H - 40 - top - 1580)) /* a long phone gets the light at its foot, not holes between the words */ : Math.min(LAST, H - 40), room = till - top, least = phone ? 30 : 16, demo = { y: till - s.demo, h: s.demo, font: s.wants };
  // nobody's
  const r = 133 * s.ball, head = phone ? 1.9 * s.big : s.big * 1.1, me = s.me * 1.1, gap = phone ? 10 : 8; let ball: Ball, float: At[] = [], z = s.ball, name = s.name;
  if (!phone) { ball = { x: 540, y: top + 418, z }; float = AROUND.map(([x, y]) => [540 + x, ball.y + y]); }
  else {
    // three rows over the ball, three beside it, three under "talk to me"
    const free = room - head - 2 * r - gap - me - s.demo, G = Math.min(124, (free - 50) / 6), g = (free - 6 * G) / 2, all = G >= 70; if (!all) z = Math.min(z, (room - head - gap - me - s.demo - s.line - 4 * least) / 266);
    const R = 133 * z, y = all ? top + head + g + 3 * G + R : top + head + least + R, o = (i: number) => y - R - G * (0.5 + i), u = (i: number) => y + R + gap + me + 10 + G * (0.5 + i); ball = { x: 540, y, z }; name = Math.min(name, G * 0.6);
    if (all) float = [[262, o(2)], [270, u(1)], [800, o(2) + G * 0.12], [196, o(0)], [560, o(1)], [168, y + 6], [906, y - 4], [306, u(0)], [838, u(0) + G * 0.1], [866, o(0) + G * 0.1], [150, y - G * 0.95], [896, y + G * 0.95], [792, u(1) + G * 0.1], [946, y - G * 0.98], [468, u(2)], [158, y + G * 0.97]];
  }
  const under = { y: ball.y + 133 * z + gap, h: me, font: s.me };
  // his stands there
  let two = s.picks; const pick = () => two * s.pick + (two - 1) * 18, left = () => room - s.head - pick() - (phone && two < 2 ? 420 : s.build) - s.demo; while (two > 1 && left() < 3 * least) two--;
  const f = Math.max(0, Math.min(phone ? 999 : 64, left() / 3)), q = 133 * s.small, picks = { y: top + s.head + f, h: pick(), row: s.pick, font: s.says2 }, small = phone && two < 2 /* a very short phone */, high = Math.min(small ? 420 : s.build, room - s.head - pick() - s.demo - 3 * f), build = { y: picks.y + picks.h + f, h: high, row: small ? 142 : s.drop, font: small ? 37 : s.title }, line = { y: under.y + under.h + least, h: s.line, font: s.name };
  return { side: s.side, rest: { big: { y: top, h: head, font: s.big }, two: phone, ball, me: under, float, name, row: phone ? 84 : 58, line, demo }, talk: { ball: { x: s.side + q - 6, y: top + s.head / 2, z: s.small }, words: { y: top, h: s.head, x: s.side + 2 * q + 26, font: s.says }, picks, three: two > 2, build, body: { y: top + s.head, h: demo.y - top - s.head }, demo }, floor: H - till > 150 ? { y: till + 24, h: H - till - 24 } : null };
}
/** All of it for the css. */
export function vars(l: Low): [string, string][] {
  const px = (n: number) => `${Math.round(n * 10) / 10}px`, out: [string, string][] = [['--lo-side', px(l.side)]];
  const ball = (n: string, b: Ball) => out.push([`--lo-${n}-x`, px(b.x)], [`--lo-${n}-y`, px(b.y)], [`--lo-${n}-z`, String(b.z)]), spot = (n: string, s: Spot & { x?: number }) => { out.push([`--lo-${n}-y`, px(s.y)], [`--lo-${n}-h`, px(s.h)]); if (s.x) out.push([`--lo-${n}-x`, px(s.x)]); if (s.row) out.push([`--lo-${n}-row`, px(s.row)]); if (s.font) out.push([`--lo-${n}-font`, px(s.font)]); };
  ball('ball0', l.rest.ball); ball('ball', l.talk.ball); spot('big', l.rest.big); spot('me', l.rest.me); out.push(['--lo-name-font', px(l.rest.name)], ['--lo-name-row', px(l.rest.row)]); spot('words', l.talk.words); spot('picks', l.talk.picks); spot('build', l.talk.build); spot('body', l.talk.body); spot('line', l.rest.line); spot('demo', l.talk.demo); spot('floor', l.floor ?? { y: 0, h: 0 }); l.rest.float.forEach(([x, y], i) => out.push([`--lo-f${i}-x`, px(x)], [`--lo-f${i}-y`, px(y)])); return out;
}
