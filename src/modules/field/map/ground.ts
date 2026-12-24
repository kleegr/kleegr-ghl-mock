/**
 * The demo's own drawn map: quiet streets, some green, a lake and a river. Nothing is loaded from
 * outside. 1000 units are the map's 0 to 100, and it goes on far enough on all sides for tall screens.
 */
import { TOWNS } from '@/data/people';
import { int, roll } from '@/data/rand';

type P = [number, number];
export const FROM = -1200, TO = 2200;

/** A soft line through all points. */
export function soft(pts: P[], close = false): string {
  const n = pts.length, at = (i: number) => (close ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)], r = Math.round;
    d += `C${r(b[0] + (c[0] - a[0]) / 6)} ${r(b[1] + (c[1] - a[1]) / 6)} ${r(c[0] - (e[0] - b[0]) / 6)} ${r(c[1] - (e[1] - b[1]) / 6)} ${c[0]} ${c[1]}`;
  }
  return close ? `${d}Z` : d;
}

export const BIG = [
  soft([[-1200, 780], [-400, 660], [0, 650], [160, 628], [300, 578], [420, 552], [540, 566], [680, 606], [820, 612], [1000, 566], [1400, 530], [2200, 560]]),
  soft([[660, -1200], [610, -400], [566, 0], [574, 160], [612, 320], [644, 450], [704, 606], [742, 760], [762, 1000], [700, 1400], [720, 2200]]),
];
export const ROADS = [
  soft([[-1200, 330], [-500, 420], [-100, 560], [160, 600], [186, 500], [222, 404], [322, 284], [440, 212], [580, 152], [760, 92], [1000, 60], [1500, -60], [2200, -40]]),
  soft([[430, -1200], [470, -300], [448, 100], [470, 260], [500, 400], [522, 500], [510, 640], [500, 740], [480, 1000], [540, 1500], [520, 2200]]),
  soft([[160, 600], [300, 532], [400, 474], [520, 512], [680, 566], [860, 556], [1060, 604], [1230, 590]]),
  soft([[790, -1200], [760, -300], [740, 120], [722, 300], [702, 420], [682, 580], [650, 760], [630, 1000], [600, 1500], [640, 2200]]),
  soft([[140, 170], [230, 260], [330, 300], [440, 302], [600, 312], [722, 300], [820, 320]]),
  soft([[300, 550], [340, 700], [380, 880], [330, 1200], [360, 2200]]),
  soft([[-1200, 1240], [-300, 1060], [160, 900], [500, 736], [742, 760], [1000, 820], [1220, 800]]),
];

/** Small streets: a loose net, and closer ones around each town. */
export const STREETS = (() => {
  const step = 118, n = Math.ceil((TO - FROM) / step), dot = (i: number, j: number): P => [FROM + i * step + int(`mx${i}.${j}`, -34, 34), FROM + j * step + int(`my${i}.${j}`, -34, 34)]; let d = '';
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const a = dot(i, j);
    for (const [k, b] of [dot(i + 1, j), dot(i, j + 1)].entries()) if (roll(`mr${i}.${j}.${k}`) < 0.8) { const bend = int(`mb${i}.${j}.${k}`, -22, 22); d += `M${a[0]} ${a[1]}Q${Math.round((a[0] + b[0]) / 2 + (k ? bend : 0))} ${Math.round((a[1] + b[1]) / 2 + (k ? 0 : bend))} ${b[0]} ${b[1]}`; }
  }
  for (const [name, , tx, ty] of TOWNS) {
    const turn = (int(`mt${name}`, -24, 24) * Math.PI) / 180, put = (x: number, y: number) => `${Math.round(tx * 10 + x * Math.cos(turn) - y * Math.sin(turn))} ${Math.round(ty * 10 + x * Math.sin(turn) + y * Math.cos(turn))}`;
    for (let i = -2; i <= 2; i++) { const l = int(`ml${name}${i}`, 44, 84); d += `M${put(i * 30, -l)}L${put(i * 30, l)}M${put(-l, i * 30)}L${put(l, i * 30)}`; }
  }
  return d;
})();

const blob = (key: string, x: number, y: number, w: number, h: number) => soft(Array.from({ length: 9 }, (_, i): P => { const a = (i / 9) * 2 * Math.PI, r = 0.78 + roll(`${key}${i}`) * 0.34; return [Math.round(x + Math.cos(a) * w * r), Math.round(y + Math.sin(a) * h * r)]; }), true);
export const GREEN = [
  soft([[-1200, -1200], [380, -1200], [300, -500], [250, -60], [120, 110], [20, 300], [-160, 420], [-500, 330], [-1200, 260]], true),
  blob('g1', 300, 70, 92, 58), blob('g2', 905, 395, 74, 150), blob('g3', 590, 860, 96, 60), blob('g4', 60, 760, 110, 74), blob('g5', 250, 665, 44, 30), blob('g6', 620, 215, 46, 34), blob('g7', 860, 705, 66, 44),
  blob('g8', 120, 1300, 260, 170), blob('g9', 900, 1500, 220, 200), blob('g10', 1010, -330, 180, 240), blob('g11', 300, 1880, 280, 170), blob('g12', 1700, 300, 300, 700),
];
export const WATER = [
  soft([[846, 176], [882, 214], [874, 300], [890, 392], [872, 500], [846, 536], [828, 470], [836, 380], [822, 290]], true),
  soft([[1290, -1200], [1240, -500], [1290, 0], [1250, 420], [1284, 800], [1230, 1300], [1290, 2200], [1500, 2200], [1520, 1300], [1490, 700], [1530, 200], [1480, -500], [1540, -1200]], true),
  blob('w1', 372, 142, 26, 15), blob('w2', 98, 420, 22, 34), blob('w3', 420, 838, 28, 17), blob('w4', 560, 1240, 60, 34),
];
export const BROOKS = [soft([[846, 536], [820, 640], [840, 780], [800, 960], [840, 1200], [820, 1700], [860, 2200]]), soft([[330, -300], [260, 20], [190, 230], [120, 400], [96, 520], [60, 700], [-40, 900], [-20, 1300]]), soft([[372, 150], [420, 330], [360, 420], [372, 620], [410, 830], [380, 1000]])];
export const PLACES = TOWNS.map(([name, , x, y]) => ({ name, x: x * 10, y: y * 10 }));
