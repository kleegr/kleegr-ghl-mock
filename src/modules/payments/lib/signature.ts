/** Signatures are lines in a box of 300 x 90, kept as an svg path. */
export type Point = [x: number, y: number];
const r = (n: number) => Math.round(n * 10) / 10;

/** One line of the finger, made round. A tap is a dot. */
export function smooth(l: Point[]): string {
  if (!l.length) return '';
  if (l.length < 3) { const [a, b = [l[0][0] + 0.6, l[0][1] + 0.6]] = l; return `M${r(a[0])} ${r(a[1])}L${r(b[0])} ${r(b[1])}`; }
  let d = `M${r(l[0][0])} ${r(l[0][1])}`;
  for (let i = 1; i < l.length - 1; i++) d += `Q${r(l[i][0])} ${r(l[i][1])} ${r((l[i][0] + l[i + 1][0]) / 2)} ${r((l[i][1] + l[i + 1][1]) / 2)}`;
  return `${d}L${r(l[l.length - 1][0])} ${r(l[l.length - 1][1])}`;
}
export const length = (lines: Point[][]) => lines.reduce((t, l) => t + l.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0), 0);

/** Older papers only know who signed: the same name always gives the same handwriting. */
export function handwriting(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean).slice(0, 2), letters = words.join('').length || 1, step = Math.min(20, 220 / (letters + words.length * 1.6));
  let x = 22, d = '';
  words.forEach((word) => {
    const l: Point[] = [[x, 58], [x + 3, 22], [x + 11, 14], [x + 9, 60], [x + 16, 44]]; x += 18;
    for (const c of word.slice(1).toLowerCase()) { const tall = 'bdfhklt'.includes(c), deep = 'gjpqyz'.includes(c), k = c.charCodeAt(0) % 5; l.push([x + step * 0.25, tall ? 22 + k : 44 - k], [x + step * 0.5, deep ? 76 + k : 59], [x + step * 0.8, 50 - k]); x += step; }
    l.push([x + 8, 52]); d += smooth(l); x += 14;
  });
  return `${d}M${r(24)} 72Q${r(x / 2)} 66 ${r(x + 6)} 70`;
}
