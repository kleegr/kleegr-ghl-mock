/** The colors of a dashboard: what's behind the cards' heads, and the row of colors in the charts. */
export interface Theme { id: string; name: string; soft: string; line: string; chart: string[] }
const T = (id: string, name: string, soft: string, line: string, ...chart: string[]): Theme => ({ id, name, soft, line, chart });
export const THEMES: Theme[] = [
  T('gray', 'Usual', '', '#667085'),
  T('blue', 'Blue', '#eff4ff', '#2970ff', '#2970ff', '#84adff', '#004eeb', '#b2ccff', '#155eef', '#53b1fd', '#00359e', '#d1e0ff'),
  T('green', 'Green', '#ecfdf3', '#12b76a', '#12b76a', '#6ce9a6', '#027a48', '#a6f4c5', '#039855', '#32d583', '#054f31', '#d1fadf'),
  T('violet', 'Violet', '#f5f3ff', '#7a5af8', '#7a5af8', '#bdb4fe', '#5925dc', '#d9d6fe', '#6938ef', '#9b8afb', '#4a1fb8', '#ebe9fe'),
  T('red', 'Red', '#fff1f3', '#f63d68', '#f63d68', '#fea3b4', '#c01048', '#fecdd6', '#e31b54', '#fd6f8e', '#89123e', '#ffe4e8'),
  T('orange', 'Orange', '#fff4ed', '#ff4405', '#ff692e', '#ff9c66', '#bc1b06', '#ffd6ae', '#e62e05', '#fdb022', '#97180c', '#ffe6d5'),
  T('yellow', 'Yellow', '#fefbe8', '#eaaa08', '#eaaa08', '#fde272', '#a15c07', '#feee95', '#ca8504', '#fac515', '#854a0e', '#fef7c3'),
  T('turquoise', 'Turquoise', '#ecfdff', '#06aed4', '#06aed4', '#67e3f9', '#0e7090', '#a5f0fc', '#088ab2', '#22ccee', '#155b75', '#cff9fe'),
];
/** For `style` on the sheet: the charts read --kc1 to --kc8, the heads --khead. A color of his own ("#aa3311") makes its own row. */
export function themeStyle(id?: string): React.CSSProperties | undefined {
  if (!id || id === 'gray') return undefined;
  const t = THEMES.find((x) => x.id === id), row = t ? t.chart : id.startsWith('#') ? [1, 0.55, 0.8, 0.35, 0.9, 0.7, 0.45, 0.25].map((a) => mix(id, a)) : []; if (!row.length) return undefined;
  return { ...Object.fromEntries(row.map((c, i) => [`--kc${i + 1}`, c])), '--khead': t ? t.soft : mix(id, 0.08) } as React.CSSProperties;
}
/** A color with so much white in it. */
const mix = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[16, 8, 0].map((k) => Math.round(((n >> k) & 255) * a + 255 * (1 - a))).join(', ')})`; };
