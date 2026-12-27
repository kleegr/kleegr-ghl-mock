/**
 * How wide words are, for the charts (vite.config.ts puts it in the place of the one that came with them). Theirs writes each word into the page and asks how wide it got: the whole page is laid
 * out for every single one. This one asks a canvas, which knows the letters and touches nothing.
 */
let pen: CanvasRenderingContext2D | null | undefined, face = '', line = 0;
const known = new Map<string, { width: number; height: number }>(), px = (x: unknown, em = 16) => { const n = parseFloat(String(x)); return !Number.isFinite(n) ? 16 : /r?em$/.test(String(x)) ? n * em : n; };
export function sizeOf(text: unknown, style: { fontSize?: unknown; fontWeight?: unknown; fontFamily?: unknown; fontStyle?: unknown; letterSpacing?: unknown } = {}): { width: number; height: number } {
  if (text === undefined || text === null || typeof document === 'undefined') return { width: 0, height: 0 };
  pen ??= document.createElement('canvas').getContext('2d'); if (!pen) return { width: 0, height: 0 };
  if (!face) { const b = getComputedStyle(document.body); face = b.fontFamily || 'sans-serif'; line = parseFloat(b.lineHeight) || 0; }
  const size = px(style.fontSize ?? 16), font = `${style.fontStyle ?? 'normal'} ${style.fontWeight ?? 400} ${size}px ${style.fontFamily ?? face}`, key = `${font}|${text}`, was = known.get(key); if (was) return was;
  pen.font = font; const words = String(text).replace(/\s+/g, ' '), is = { width: pen.measureText(words).width + (style.letterSpacing ? px(style.letterSpacing, size) * words.length : 0), height: line || Math.round(size * 1.21) };
  if (known.size > 2000) known.clear(); if (typeof document.fonts?.check !== 'function' || document.fonts.status !== 'loading') known.set(key, is); // the letters may still be on their way
  return is;
}
