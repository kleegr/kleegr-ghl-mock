/**
 * WHAT THE LINE DRAWS (version 3, "your business in one line"). Every picture is one stroke that stands on the ground the line runs on: it comes from the left edge of the glass, draws, and goes on to the right.
 * `outline` is that stroke, `more` are the few marks inside of it that are drawn right behind it. The outlines are those of the same signs that stand in Kleegr's own buttons (lucide, 24 x 24).
 */
export type Dots = Float32Array;
/** So many points are the line, whatever it is right now. */
export const N = 420;
interface Picture { outline: string; more?: string[]; /** How it moves while it stands there. */ moves?: 'rings' | 'drives' | 'swings' | 'turns' }

const PICTURES: Record<string, Picture> = {
  phone: { outline: 'M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384z', more: ['M13 2a9 9 0 0 1 9 9', 'M13 6a5 5 0 0 1 5 5'], moves: 'rings' },
  text: { outline: 'M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719z', more: ['M8 10h8', 'M8 14h5'] },
  whatsapp: { outline: 'M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719z', more: ['M9.2 7.700c-.7.500-1 1.200-.9 2 .5 2.900 3.200 5.500 6.100 5.900.8.100 1.500-.3 1.900-1l.1-.5-2.200-1.200-1 1c-1.200-.5-2.200-1.500-2.800-2.800l.9-1-1-2.500z'] },
  mail: { outline: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', more: ['M22 7l-8.991 5.727a2 2 0 0 1-2.009 0L2 7'] },
  calendar: { outline: 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', more: ['M3 10h18', 'M8 2v4', 'M16 2v4', 'M9 16l2 2 4-4'] },
  truck: { outline: 'M2 18V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2h3.520a1 1 0 0 1 .78.376l3.480 4.350a1 1 0 0 1 .22.624V17a1 1 0 0 1-1 1z', more: ['M14 8v10', 'M9 18a2 2 0 1 1-4 0a2 2 0 1 1 4 0', 'M19 18a2 2 0 1 1-4 0a2 2 0 1 1 4 0'], moves: 'drives' },
  paper: { outline: 'M4 22V2l2 1 2-1 2 1 2-1 2 1 2-1 2 1 2-1v20l-2-1-2 1-2-1-2 1-2-1-2 1-2-1z', more: ['M8 8h8', 'M8 12h8', 'M8 16h5'] },
  money: { outline: 'M12 22a10 10 0 1 1 .01 0z', more: ['M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8', 'M12 18V6'], moves: 'turns' },
  star: { outline: 'M11.525 2.295a.53.530 0 0 1 .95 0l2.310 4.679a2.123 2.123 0 0 0 1.595 1.160l5.166.756a.53.530 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.140a.53.530 0 0 1-.771.560l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.010a.53.530 0 0 1-.77-.560l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.160 9.795a.53.530 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.160z', moves: 'swings' },
  person: { outline: 'M3 21a9 9 0 0 1 7.700-8.500a5 5 0 1 1 2.600 0a9 9 0 0 1 7.700 8.500z' },
  people: { outline: 'M2 21a7.500 7.500 0 0 1 5.700-7.300a5 5 0 1 1 2.600 0a7.500 7.500 0 0 1 5.700 7.300z', more: ['M16 3.200a5 5 0 0 1 0 9.600', 'M22 21a8 8 0 0 0-4.500-6.900'] },
  gear: { outline: 'M4 14a1 1 0 0 1-.78-1.630l9.900-10.200a.5.500 0 0 1 .86.460l-1.920 6.020A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.630l-9.900 10.200a.5.500 0 0 1-.86-.460l1.920-6.020A1 1 0 0 0 11 14z', moves: 'swings' },
  board: { outline: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', more: ['M9 3v18', 'M15 3v18'] },
  check: { outline: 'M12 22a10 10 0 1 1 .01 0z', more: ['M8 12.500l3 3 5.500-6'] },
  bell: { outline: 'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.410 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326z', more: ['M10.268 21a2 2 0 0 0 3.464 0'], moves: 'swings' },
  house: { outline: 'M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', more: ['M9 21v-8a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v8'] },
  site: { outline: 'M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', more: ['M2 9h20', 'M6 6h.01', 'M9.500 6h.01'] },
  ai: { outline: 'M9.937 15.500A2 2 0 0 0 8.500 14.063l-6.135-1.582a.5.500 0 0 1 0-.962L8.500 9.936A2 2 0 0 0 9.937 8.500l1.582-6.135a.5.500 0 0 1 .963 0L14.063 8.500A2 2 0 0 0 15.500 9.937l6.135 1.581a.5.500 0 0 1 0 .964L15.500 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.500 0 0 1-.963 0z', moves: 'swings' },
};
/** What the acts call things (light/index.ts), and which picture that is. */
const ALSO: Record<string, string> = { message: 'text', sms: 'text', email: 'mail', coin: 'money', automation: 'gear', pipeline: 'board', done: 'check', reminder: 'bell', bill: 'paper', form: 'paper', review: 'star', customer: 'person', team: 'people', day: 'calendar', call: 'phone', office: 'house', website: 'site', agent: 'ai' };
export const pictureOf = (w: string): string => { const k = w.trim().toLowerCase(); return PICTURES[k] ? k : ALSO[k] ?? ''; };
export const moves = (k: string) => PICTURES[k]?.moves;
export const names = Object.keys(PICTURES);

/** An SVG path as points, about one every `d`. Only what the signs above need: M L H V C A Z, big and small. */
export function walk(path: string, d = 0.18): [number, number][] {
  const out: [number, number][] = [], t = path.match(/[a-zA-Z]|-?(?:\d+\.\d+|\d+|\.\d+)/g) ?? []; let i = 0, x = 0, y = 0, sx = 0, sy = 0, c = ''; const num = () => Number(t[i++]);
  /** The two small numbers of an arc may stand glued together: "0 0 1" always has blanks here. */
  const line = (a: number, b: number) => { const n = Math.max(1, Math.ceil(Math.hypot(a - x, b - y) / d)); for (let k = 1; k <= n; k++) out.push([x + ((a - x) * k) / n, y + ((b - y) * k) / n]); x = a; y = b; };
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) c = t[i++]; const r = c === c.toLowerCase(), bx = r ? x : 0, by = r ? y : 0;
    switch (c.toUpperCase()) {
      case 'M': x = bx + num(); y = by + num(); sx = x; sy = y; out.push([x, y]); c = r ? 'l' : 'L'; break;
      case 'L': line(bx + num(), by + num()); break; case 'H': line(bx + num(), y); break; case 'V': line(x, by + num()); break;
      case 'C': { const p = [bx + num(), by + num(), bx + num(), by + num(), bx + num(), by + num()], x0 = x, y0 = y, n = Math.max(6, Math.ceil((Math.hypot(p[0] - x0, p[1] - y0) + Math.hypot(p[2] - p[0], p[3] - p[1]) + Math.hypot(p[4] - p[2], p[5] - p[3])) / d)); for (let k = 1; k <= n; k++) { const u = k / n, v = 1 - u; out.push([v * v * v * x0 + 3 * v * v * u * p[0] + 3 * v * u * u * p[2] + u * u * u * p[4], v * v * v * y0 + 3 * v * v * u * p[1] + 3 * v * u * u * p[3] + u * u * u * p[5]]); } x = p[4]; y = p[5]; break; }
      case 'A': { let rx = Math.abs(num()), ry = Math.abs(num()); num(); const large = num(), sweep = num(), a = bx + num(), b = by + num(), dx = (x - a) / 2, dy = (y - b) / 2, l = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry); if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
        const f = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * dy * dy - ry * ry * dx * dx) / (rx * rx * dy * dy + ry * ry * dx * dx || 1))), cx1 = (f * rx * dy) / ry, cy1 = (-f * ry * dx) / rx, cx = cx1 + (x + a) / 2, cy = cy1 + (y + b) / 2, a0 = Math.atan2((dy - cy1) / ry, (dx - cx1) / rx); let da = Math.atan2((-dy - cy1) / ry, (-dx - cx1) / rx) - a0; if (sweep && da < 0) da += 2 * Math.PI; if (!sweep && da > 0) da -= 2 * Math.PI;
        const n = Math.max(3, Math.ceil((Math.abs(da) * Math.max(rx, ry)) / d)); for (let k = 1; k <= n; k++) out.push([cx + rx * Math.cos(a0 + (da * k) / n), cy + ry * Math.sin(a0 + (da * k) / n)]); x = a; y = b; break; }
      case 'Z': line(sx, sy); break; default: i++;
    }
  }
  return out;
}
/** Every part of it as long as the next one. */
export function even(l: [number, number][], n = N): Dots {
  const out = new Float32Array(n * 2), at = [0]; for (let i = 1; i < l.length; i++) at.push(at[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); const all = at[at.length - 1] || 1; let j = 1;
  for (let k = 0; k < n; k++) { const s = (all * k) / (n - 1); while (j < l.length - 1 && at[j] < s) j++; const f = Math.max(0, Math.min(1, (s - at[j - 1]) / (at[j] - at[j - 1] || 1))); out[k * 2] = l[j - 1][0] + (l[j][0] - l[j - 1][0]) * f; out[k * 2 + 1] = l[j - 1][1] + (l[j][1] - l[j - 1][1]) * f; }
  return out;
}
export interface Drawn { /** The ground at 0, the middle at 0, 1 = as high as the picture is. */ line: [number, number][]; more: [number, number][][]; /** So wide for one high. */ wide: number }
const done = new Map<string, Drawn>();
/** The picture on its ground: begins and ends at its lowest point. */
export function drawn(k: string): Drawn {
  const was = done.get(k); if (was) return was; const p = PICTURES[k] ?? PICTURES.check, l = walk(p.outline), more = (p.more ?? []).map((m) => walk(m)), xs = [...l, ...more.flat()].map((q) => q[0]), top = Math.min(...[...l, ...more.flat()].map((q) => q[1])), low = Math.max(...l.map((q) => q[1])), mid = (Math.min(...xs) + Math.max(...xs)) / 2, high = low - top;
  // it begins at the ground, as near to the middle as it can: then nothing crosses it
  let from = 0, best = 1e9; l.forEach(([x, y], i) => { const v = (low - y) * 6 + Math.abs(x - mid) * 0.12; if (v < best) { best = v; from = i; } }); const ring = [...l.slice(from), ...l.slice(0, from + 1)], area = ring.reduce((a, q, i) => { const z = ring[(i + 1) % ring.length]; return a + q[0] * z[1] - z[0] * q[1]; }, 0); if (area < 0) ring.reverse(); /* all of them the same way round, so one turns into the next without a knot */
  const put = (q: [number, number]): [number, number] => [(q[0] - mid) / high, (q[1] - low) / high], d: Drawn = { line: ring.map(put), more: more.map((m) => m.map(put)), wide: (Math.max(...xs) - Math.min(...xs)) / high }; done.set(k, d); return d;
}
/** A round loop on the ground at 0, one high, round the same way. */
export const LOOP: [number, number][] = Array.from({ length: 121 }, (_, i) => { const a = Math.PI / 2 + (i / 120) * 2 * Math.PI; return [Math.cos(a) / 2, (Math.sin(a) - 1) / 2] as [number, number]; });
