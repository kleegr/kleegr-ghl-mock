/** The colors of the steps: a dot before the name, or the step and its cards tinted. Every step may have its own; without one it gets the next of the row. */
import type { Pipeline, Stage } from '@/types';

export const STEP_COLORS: [hex: string, name: string][] = [['#155eef', 'Blue'], ['#0e9384', 'Teal'], ['#fdb022', 'Yellow'], ['#e04f16', 'Orange'], ['#6938ef', 'Purple'], ['#079455', 'Green'], ['#d92d20', 'Red'], ['#dd2590', 'Pink'], ['#475467', 'Gray']];
export const colorOf = (p: Pipeline, st: Stage): string | undefined => (p.paint ? st.color || STEP_COLORS[st.order % STEP_COLORS.length][0] : undefined);
/** So light that the words on it stay easy to read. */
export const lightOf = (hex: string, part = 0.12): string => { const m = hex.replace('#', '').match(/../g); if (!m || m.length < 3) return '#ffffff'; return `rgb(${m.slice(0, 3).map((x) => Math.round(255 - (255 - parseInt(x, 16)) * part)).join(', ')})`; };
export const colorNamed = (w: string): string | undefined => { const l = w.toLowerCase(), hit = STEP_COLORS.find(([, n]) => l.includes(n.toLowerCase())) ?? ({ turquoise: STEP_COLORS[1], gold: STEP_COLORS[2], violet: STEP_COLORS[4], grey: STEP_COLORS[8], rose: STEP_COLORS[7] } as Record<string, [string, string]>)[l.match(/turquoise|gold|violet|grey|rose/)?.[0] ?? '']; return hit?.[0] ?? l.match(/#[0-9a-f]{6}/)?.[0]; };
export const nameOf = (hex?: string) => STEP_COLORS.find(([h]) => h === hex)?.[1].toLowerCase() ?? hex ?? 'no color';
