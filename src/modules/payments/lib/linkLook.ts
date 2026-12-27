/** How the page looks where somebody buys: a theme, colors out of one of his brands, or his own ground and button (Commerce Settings, Payment Link Customization). */
import type { CSSProperties } from 'react';
import type { Brand } from '@/data/office-more';
import type { Account, CommerceSettings } from '@/types';

type Link = CommerceSettings['link'];
export const THEMES: { id: Link['theme']; label: string; line: string }[] = [{ id: 'plain', label: 'Plain', line: 'White and quiet' }, { id: 'soft', label: 'Soft', line: 'A light touch of your color' }, { id: 'dark', label: 'Dark', line: 'White letters on dark' }, { id: 'bold', label: 'Bold', line: 'Your color on top' }];
const rgb = (hex: string): number[] | undefined => { const m = hex.trim().match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i)?.[1]; if (!m) return undefined; const h = m.length === 3 ? [...m].map((c) => c + c).join('') : m; return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const mix = (a: number[], b: number[], part: number) => a.map((x, i) => Math.round(x + (b[i] - x) * part)), WHITE = [255, 255, 255], INK = [16, 24, 40];
export const isDark = (hex: string) => { const c = rgb(hex); return !!c && (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000 < 130; };
const hexOf = (c: number[]) => `#${c.map((x) => x.toString(16).padStart(2, '0')).join('')}`;

export interface LinkLook { button: string; ground: string; /** The color over the whole top. */ band?: string; vars: CSSProperties; plain: boolean }
export function linkLook(k: Link, brands: Brand[], a: Pick<Account, 'color' | 'billing'>): LinkLook {
  const b = brands.find((x) => x.id === k.brand), button = k.color || b?.colors[0] || a.billing?.papers?.invoice?.pay || a.color, base = rgb(button) ?? INK, ground = k.ground || (k.theme === 'dark' ? '#101828' : k.theme === 'soft' ? hexOf(mix(WHITE, base, 0.09)) : (b && k.theme !== 'plain' && b.colors[2]) || '#ffffff'), g = rgb(ground) ?? WHITE, dark = isDark(ground), plain = !dark && ground.toLowerCase() === '#ffffff';
  const v = (c: number[]) => c.join(' '), vars = (plain ? {} : dark ? { '--ink': '255 255 255', '--ink-strong': v(mix(WHITE, g, 0.08)), '--ink-muted': v(mix(WHITE, g, 0.2)), '--ink-gray': v(mix(WHITE, g, 0.34)), '--ink-subtle': v(mix(WHITE, g, 0.46)), '--surface': v(g), '--surface-sunken': v(mix(g, WHITE, 0.09)), '--line': v(mix(g, WHITE, 0.2)), '--line-strong': v(mix(g, WHITE, 0.34)), '--brand-soft': v(mix(g, WHITE, 0.12)), '--brand-link': '178 204 255', '--good': '110 231 183', '--good-soft': v(mix(g, [16, 185, 129], 0.24)), '--warn': '253 186 116', '--bad': '253 164 175' } : { '--surface': v(g), '--surface-sunken': v(mix(g, INK, 0.05)), '--line': v(mix(g, INK, 0.1)), '--line-strong': v(mix(g, INK, 0.2)), '--brand-soft': v(mix(g, WHITE, 0.6)) }) as CSSProperties;
  return { button, ground, band: k.theme === 'bold' ? button : undefined, vars, plain };
}
