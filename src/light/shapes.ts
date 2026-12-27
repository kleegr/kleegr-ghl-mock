/**
 * What the light can turn into. Every thing is drawn once, small, on a canvas nobody sees; its points are read from that drawing, so a new thing is a few lines in here.
 * A thing has parts, and a part can move by itself (the phone's waves, the dots of somebody who types). Everything lies in a square of 100, the middle is 50, 50.
 */
export type C2 = CanvasRenderingContext2D;
export interface Move { x: number; y: number; turn: number; size: number; alpha: number }
export interface Part { draw: (c: C2) => void; /** Its own middle, it turns and grows around it. */ at?: [number, number]; /** t = seconds since it stands. */ move?: (t: number, m: Move) => void }
export interface Thing { parts: Part[]; /** Where its eyes are and how big, 1 = as in the ball. null = no eyes while it is that. */ eyes: { x: number; y: number; s: number } | null; /** wide = its width when 1 is its height. */ wide?: number; /** Letters come from left to right. */ writes?: boolean; /** The whole thing: shakes, hops. */ body?: (t: number, m: Move) => void; /** Turns around itself like a coin. */ spins?: boolean }
export type Name = 'phone' | 'whatsapp' | 'text' | 'calendar' | 'money' | 'done' | 'star' | 'person' | 'pipeline' | 'automation' | 'mail' | 'reminder' | 'paper' | 'house';

export const PURPLE = '#8b3df0', VIOLET = '#6d4df2', INDIGO = '#5a5ff0', BLUE = '#3f8ae8', SKY = '#35b6ee', PINK = '#e255c0', GREEN = '#19b765', DARK = '#1c1552';
const TAU = Math.PI * 2, out = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), pop = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x === 0 ? 0 : 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2); };
const box = (c: C2, x: number, y: number, w: number, h: number, r: number) => { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const fade = (c: C2, a: string, b: string, x0 = 15, y0 = 10, x1 = 85, y1 = 90) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const line = (c: C2, x: number, y: number, w: number, h = 4, color = 'rgba(255,255,255,.92)') => { c.fillStyle = color; box(c, x, y, w, h, h / 2); c.fill(); };
const bubble = (c: C2, a: string, b: string) => { c.fillStyle = fade(c, a, b); box(c, 10, 14, 80, 60, 24); c.fill(); c.beginPath(); c.moveTo(22, 62); c.quadraticCurveTo(22, 80, 11, 88); c.quadraticCurveTo(34, 88, 46, 72); c.closePath(); c.fill(); };
/** Three dots that hop one after the other: somebody writes. */
const dots = (y: number): Part[] => [0, 1, 2].map((i) => ({ at: [36 + i * 14, y] as [number, number], draw: (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(36 + i * 14, y, 4.4, 0, TAU); c.fill(); }, move: (t, m) => { m.y = -5 * Math.max(0, Math.sin(t * 6 - i * .75)); } }));
const wave = (side: number, i: number): Part => ({ at: [50, 44], draw: (c) => { c.strokeStyle = i ? SKY : BLUE; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.arc(50, 44, 33 + i * 9, side > 0 ? -.55 : Math.PI - .55, side > 0 ? .55 : Math.PI + .55); c.stroke(); }, move: (t, m) => { const k = (t * 1.5 - i * .22) % 1; m.alpha = k < 0 ? 0 : Math.sin(k * Math.PI); m.size = .94 + .1 * k; } });
const star = (c: C2, x: number, y: number, r: number) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .47 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };
const soft = (c: C2, color: string | CanvasGradient, w: number) => { c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = color; c.stroke(); };
const gear = (c: C2, x: number, y: number, r: number, n: number, color: string | CanvasGradient) => { c.fillStyle = color; c.beginPath(); for (let i = 0; i < n * 4; i++) { const a = (i - .5) / (n * 4) * TAU, q = i % 4 < 2 ? r : r * .78; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); soft(c, color, r * .1); };

export const THINGS: Record<Name, () => Thing> = {
  /** It rings: it shakes in short bursts, and waves go out on both sides. */
  phone: () => ({
    eyes: { x: 50, y: 37, s: .52 }, body: (t, m) => { const k = t % 1.5; if (k < .8) m.turn = .1 * Math.sin(k * 46) * Math.sin(k / .8 * Math.PI); },
    parts: [{ draw: (c) => { c.fillStyle = fade(c, PURPLE, BLUE, 28, 5, 72, 95); box(c, 27, 4, 46, 92, 11); c.fill(); } }, { draw: (c) => { c.fillStyle = '#f3efff'; box(c, 31, 11, 38, 74, 5); c.fill(); } },
      { at: [50, 70], draw: (c) => { c.fillStyle = GREEN; c.beginPath(); c.arc(50, 70, 9.5, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(45.6, 70.4); c.lineTo(48.8, 73.4); c.lineTo(54.6, 66.8); c.stroke(); }, move: (t, m) => { m.size = 1 + .13 * Math.sin(t * 8.4); } }, wave(1, 0), wave(-1, 0), wave(1, 1), wave(-1, 1)],
  }),
  whatsapp: () => ({ eyes: { x: 50, y: 35, s: .74 }, wide: 1, parts: [{ draw: (c) => bubble(c, '#3ddc7f', '#12a457') }, ...dots(61)] }),
  text: () => ({ eyes: { x: 50, y: 35, s: .74 }, parts: [{ draw: (c) => bubble(c, SKY, INDIGO) }, ...dots(61)] }),
  /** The days fill up one after the other, then a tick. */
  calendar: () => ({
    eyes: { x: 50, y: 23, s: .5 }, parts: [{ draw: (c) => { c.fillStyle = '#efeaff'; box(c, 10, 12, 80, 80, 11); c.fill(); soft(c, fade(c, PURPLE, BLUE), 3); } }, { draw: (c) => { c.fillStyle = fade(c, PURPLE, BLUE, 10, 0, 90, 0); box(c, 9, 10, 82, 27, 11); c.fill(); c.fillRect(9, 24, 82, 13); c.fillStyle = DARK; box(c, 27, 4, 6, 14, 3); c.fill(); box(c, 67, 4, 6, 14, 3); c.fill(); } },
      ...Array.from({ length: 9 }, (_, i): Part => { const x = 19 + (i % 3) * 22.5, y = 43 + Math.floor(i / 3) * 15.4, k = [4, 0, 7, 2, 5, 3, 8, 1, 6][i]; return { at: [x + 8.5, y + 5.6], draw: (c) => { c.fillStyle = [PURPLE, SKY, GREEN, INDIGO, PINK, BLUE][k % 6]; box(c, x, y, 17, 11.4, 3.6); c.fill(); }, move: (t, m) => { const a = (t % 6) - .5 - k * .28; m.size = a < 0 ? .3 : pop(a * 2.6); m.alpha = a < 0 ? .14 : 1; } }; })],
  }),
  money: () => ({ spins: true, eyes: null, parts: [{ draw: (c) => { c.fillStyle = fade(c, '#ffd257', '#f2990d'); c.beginPath(); c.arc(50, 50, 45, 0, TAU); c.fill(); } }, { draw: (c) => { c.fillStyle = fade(c, '#ffe694', '#ffc02e'); c.beginPath(); c.arc(50, 50, 36, 0, TAU); c.fill(); } }, { draw: (c) => { c.fillStyle = '#a65f00'; c.font = '800 56px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 50, 53); } }] }),
  done: () => ({ eyes: null, parts: [{ draw: (c) => { c.fillStyle = fade(c, '#34d98a', '#0f9f56'); c.beginPath(); c.arc(50, 50, 44, 0, TAU); c.fill(); } }, { at: [50, 50], draw: (c) => { c.strokeStyle = '#fff'; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(29, 52); c.lineTo(44, 66); c.lineTo(72, 35); c.stroke(); }, move: (t, m) => { m.size = pop(t * 2.2 - .2); } }] }),
  star: () => ({ eyes: { x: 50, y: 50, s: .62 }, body: (t, m) => { m.turn = .07 * Math.sin(t * 2.2); }, parts: [{ draw: (c) => { const g = fade(c, '#ffd64d', '#ff9f1a', 30, 5, 70, 95); c.fillStyle = g; star(c, 50, 52, 42); c.fill(); soft(c, g, 9); } }, ...[[14, 16], [87, 20], [82, 84], [15, 80]].map(([x, y], i): Part => ({ at: [x, y], draw: (c) => { c.fillStyle = [PURPLE, SKY, PINK, INDIGO][i]; star(c, x, y, 7); c.fill(); }, move: (t, m) => { const k = Math.sin(t * 3 + i * 1.7); m.size = .6 + .4 * k; m.alpha = .45 + .55 * k; m.turn = t * .8; } }))] }),
  person: () => ({ eyes: { x: 50, y: 33, s: .62 }, parts: [{ draw: (c) => { c.fillStyle = fade(c, INDIGO, SKY, 10, 60, 90, 96); c.beginPath(); c.moveTo(12, 95); c.bezierCurveTo(12, 62, 88, 62, 88, 95); c.closePath(); c.fill(); } }, { draw: (c) => { c.fillStyle = fade(c, PURPLE, INDIGO, 25, 8, 75, 62); c.beginPath(); c.arc(50, 34, 28, 0, TAU); c.fill(); } }] }),
  /** A card walks through the steps. */
  pipeline: () => ({
    eyes: null, wide: 1.25, parts: [...[0, 1, 2].map((i): Part => ({ draw: (c) => { const x = -9 + i * 41; c.fillStyle = ['#eee6ff', '#e6eaff', '#e0f3ff'][i]; box(c, x, 8, 36, 84, 7); c.fill(); c.fillStyle = [PURPLE, INDIGO, SKY][i]; box(c, x, 8, 36, 11, 5); c.fill(); for (let k = 0; k < [2, 1, 2][i]; k++) { c.fillStyle = '#fff'; box(c, x + 4, 45 + k * 21, 28, 17, 4); c.fill(); line(c, x + 8, 50 + k * 21, 15, 3, [PURPLE, INDIGO, SKY][i]); line(c, x + 8, 56 + k * 21, 9, 2.6, '#c9c3e8'); } } })),
      { at: [9, 32], draw: (c) => { c.fillStyle = PINK; box(c, -5, 23, 28, 18, 4); c.fill(); line(c, -1, 28, 15, 3); line(c, -1, 34, 9, 2.8, 'rgba(255,255,255,.7)'); }, move: (t, m) => { const k = (t % 5) / 5 * 3.4, s = Math.min(2, Math.floor(k)), f = Math.min(1, Math.max(0, (k - s - .55) / .4)), e = f * f * (3 - 2 * f); m.x = (Math.min(2, s + (s < 2 ? e : 0))) * 41; m.y = s < 2 ? -7 * Math.sin(e * Math.PI) : 0; m.turn = s < 2 ? .1 * Math.sin(e * Math.PI) : 0; m.alpha = k > 3.2 ? 1 - (k - 3.2) / .2 : Math.min(1, k * 5); } }],
  }),
  automation: () => ({ eyes: { x: 42, y: 42, s: .5 }, parts: [{ at: [42, 42], draw: (c) => gear(c, 42, 42, 36, 9, fade(c, PURPLE, INDIGO, 8, 8, 76, 76)), move: (t, m) => { m.turn = t * .7; } }, { at: [42, 42], draw: (c) => { c.fillStyle = '#efeaff'; c.beginPath(); c.arc(42, 42, 19, 0, TAU); c.fill(); } }, { at: [79.5, 77], draw: (c) => { gear(c, 79.5, 77, 18.5, 7, fade(c, SKY, BLUE, 60, 60, 98, 98)); c.fillStyle = '#fff'; c.beginPath(); c.arc(79.5, 77, 6.4, 0, TAU); c.fill(); }, move: (t, m) => { m.turn = -t * .7 * 9 / 7 + .22; } }] }),
  mail: () => ({ eyes: { x: 50, y: 40, s: .5 }, wide: 1.2, parts: [{ draw: (c) => { c.fillStyle = fade(c, PURPLE, BLUE); box(c, -6, 14, 112, 72, 10); c.fill(); } }, { at: [50, 16], draw: (c) => { c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 5; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 22); c.lineTo(50, 62); c.lineTo(100, 22); c.stroke(); } }] }),
  reminder: () => ({ eyes: { x: 50, y: 46, s: .6 }, body: (t, m) => { const k = t % 1.8; m.turn = .2 * Math.sin(k * 15) * Math.exp(-k * 2.4); }, parts: [{ at: [50, 84], draw: (c) => { c.fillStyle = '#ff9f1a'; c.beginPath(); c.arc(50, 84, 9, 0, TAU); c.fill(); }, move: (t, m) => { const k = t % 1.8; m.x = -5 * Math.sin(k * 15 - .5) * Math.exp(-k * 2.4); } }, { draw: (c) => { c.fillStyle = fade(c, '#ffd64d', '#ffab1f', 30, 5, 70, 85); c.beginPath(); c.moveTo(12, 80); c.quadraticCurveTo(22, 72, 22, 46); c.bezierCurveTo(22, 4, 78, 4, 78, 46); c.quadraticCurveTo(78, 72, 88, 80); c.closePath(); c.fill(); c.beginPath(); c.arc(50, 11, 6, 0, TAU); c.fill(); } }] }),
  /** His business: the lamp in the door goes on. */
  house: () => ({ eyes: { x: 50, y: 50, s: .52 }, parts: [{ draw: (c) => { c.fillStyle = fade(c, '#efe8ff', '#dfe8ff', 20, 30, 80, 96); box(c, 17, 34, 66, 60, 7); c.fill(); soft(c, fade(c, PURPLE, BLUE), 3); } }, { draw: (c) => { const g = fade(c, PURPLE, INDIGO, 10, 0, 90, 50); c.fillStyle = g; c.beginPath(); c.moveTo(50, 5); c.lineTo(95, 41); c.lineTo(5, 41); c.closePath(); c.fill(); soft(c, g, 7); } }, { draw: (c) => { c.fillStyle = fade(c, SKY, BLUE, 40, 60, 60, 94); box(c, 40, 64, 20, 30, 4); c.fill(); } }, { at: [55, 80], draw: (c) => { c.fillStyle = '#ffd257'; c.beginPath(); c.arc(55, 80, 2.6, 0, TAU); c.fill(); }, move: (t, m) => { m.size = 1 + .25 * Math.sin(t * 4); } }] }),
  /** A price, a form, a bill: a sheet whose lines write themselves. */
  paper: () => ({ eyes: { x: 50, y: 27, s: .5 }, parts: [{ draw: (c) => { c.fillStyle = '#f5f2ff'; box(c, 17, 4, 66, 92, 8); c.fill(); soft(c, fade(c, PURPLE, BLUE), 3.4); } }, ...[0, 1, 2, 3].map((i): Part => ({ at: [26, 48 + i * 12], draw: (c) => line(c, 26, 46 + i * 12, [44, 36, 47, 24][i], 5, [INDIGO, SKY, '#b9a6f7', GREEN][i]), move: (t, m) => { const k = out(((t % 6) - .3 - i * .35) * 2.4); m.size = Math.max(.02, k); m.alpha = k; } }))] }),
};

/** A name or a few words, in one to three lines, as big as they get. */
export function words(s: string): Thing {
  const all = s.trim().split(/\s+/), long = Math.max(...all.map((w) => w.length)), want = Math.max(long, s.length > 11 ? Math.ceil(s.length / (s.length > 26 ? 3 : 2)) + 1 : s.length), rows: string[] = [];
  for (const w of all) { const last = rows[rows.length - 1]; if (last !== undefined && (last + ' ' + w).length <= want) rows[rows.length - 1] = last + ' ' + w; else rows.push(w); }
  const n = rows.length, size = 100 / n * .86, wide = Math.max(...rows.map((r) => r.length)) * size * .64 / 100;
  return { writes: true, wide, eyes: null, parts: [{ draw: (c) => {
    c.textAlign = 'center'; c.textBaseline = 'middle'; let f = size; c.font = `800 ${f}px Inter, system-ui, sans-serif`; const most = Math.max(...rows.map((r) => c.measureText(r).width)); if (most > wide * 98) { f *= wide * 98 / most; c.font = `800 ${f}px Inter, system-ui, sans-serif`; }
    const w = Math.min(most, wide * 98), g = c.createLinearGradient(50 - w / 2, 0, 50 + w / 2, 0); g.addColorStop(0, PURPLE); g.addColorStop(.5, INDIGO); g.addColorStop(1, '#2f8fe6'); c.fillStyle = g; rows.forEach((r, i) => c.fillText(r, 50, 50 + (i - (n - 1) / 2) * f * 1.12));
  } }] };
}

/** One part of a thing as points and as a small picture. */
export interface Cut { /** x, y (-.5 to .5 of its height), part, edge */ pts: Float32Array; /** red, green, blue, 0 to 1 */ rgb: Float32Array; n: number; sheet: HTMLCanvasElement; cols: number; rows: number; wide: number; thing: Thing }
type Make = (w: number, h: number) => HTMLCanvasElement;
const page: Make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** Reads the points of a thing out of its drawing: half of them on the edges, so that one sees from afar what it is. */
export function cut(thing: Thing, n: number, make: Make = page): Cut {
  const wide = Math.max(.6, thing.wide ?? 1), H = thing.writes ? 300 : 230, W = Math.round(H * wide * 1.12), k = thing.parts.length, cols = Math.min(k, wide > 2 ? 1 : 4), rows = Math.ceil(k / cols), sheet = make(W * cols, H * rows), sc = sheet.getContext('2d')!, one = make(W, H), oc = one.getContext('2d', { willReadFrequently: true })!;
  const set = (c: C2) => { c.setTransform(H / 112, 0, 0, H / 112, W / 2 - 50 * H / 112, H / 2 - 50 * H / 112); };
  const edge: number[][] = [], fill: number[][] = []; let ne = 0, nf = 0;
  thing.parts.forEach((p, i) => {
    sc.save(); sc.setTransform(1, 0, 0, 1, 0, 0); sc.beginPath(); sc.rect((i % cols) * W, Math.floor(i / cols) * H, W, H); sc.clip(); sc.setTransform(H / 112, 0, 0, H / 112, (i % cols) * W + W / 2 - 50 * H / 112, Math.floor(i / cols) * H + H / 2 - 50 * H / 112); p.draw(sc); sc.restore();
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.clearRect(0, 0, W, H); set(oc); oc.save(); p.draw(oc); oc.restore();
    // what lies under another part that stands still gets no points
    oc.globalCompositeOperation = 'destination-out'; for (const q of thing.parts.slice(i + 1)) if (!q.move) { oc.save(); q.draw(oc); oc.restore(); }
    const d = oc.getImageData(0, 0, W, H).data, a = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : d[(y * W + x) * 4 + 3]), e: number[] = [], f: number[] = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a(x, y) > 120) { const q = (y * W + x) * 4, near = a(x - 3, y) < 120 || a(x + 3, y) < 120 || a(x, y - 3) < 120 || a(x, y + 3) < 120; (near ? e : f).push(x, y, d[q] << 16 | d[q + 1] << 8 | d[q + 2]); }
    edge.push(e); fill.push(f); ne += e.length / 3; nf += f.length / 3;
  });
  const pts = new Float32Array(n * 4), rgb = new Float32Array(n * 3), order = shuffle(n); let j = 0; const want = Math.round(n * Math.min(.62, ne ? .46 : 0));
  const put = (list: number[][], total: number, many: number, isEdge: number) => { let done = 0; list.forEach((l, i) => { const have = l.length / 3, take = total ? Math.round(many * have / total) : 0; for (let q = 0; q < take && j < n; q++, done++) { const at = Math.min(have - 1, Math.floor((q + Math.random()) * have / take)) * 3, o = order[j++], c = l[at + 2]; pts[o * 4] = (l[at] + Math.random() - W / 2) / H * 1.12; pts[o * 4 + 1] = (l[at + 1] + Math.random() - H / 2) / H * 1.12; pts[o * 4 + 2] = i; pts[o * 4 + 3] = isEdge; rgb[o * 3] = (c >> 16) / 255; rgb[o * 3 + 1] = (c >> 8 & 255) / 255; rgb[o * 3 + 2] = (c & 255) / 255; } }); return done; };
  put(edge, ne, want, 1); while (j < n && nf + ne > 0) if (!put(nf ? fill : edge, nf || ne, n - j, nf ? 0 : 1)) break;
  for (let q = j; q < n; q++) { const o = order[q], s = order[q % Math.max(1, j)]; pts.copyWithin(o * 4, s * 4, s * 4 + 4); rgb.copyWithin(o * 3, s * 3, s * 3 + 3); }
  return { pts, rgb, n, sheet, cols, rows, wide: W / H, thing };
}
export function shuffle(n: number): Uint32Array { const o = new Uint32Array(n); for (let i = 0; i < n; i++) o[i] = i; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), x = o[i]; o[i] = o[j]; o[j] = x; } return o; }
