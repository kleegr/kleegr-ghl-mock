/** A page out of a sentence, and a change out of a sentence. No waiting: it knows the parts a page can have. */
import type { Account, FormDef, PageBlock, Product, SitePage } from '@/types';

type Block = Omit<PageBlock, 'id'>;
export const KINDS: { kind: PageBlock['kind']; label: string; re: RegExp; block: (a: Account, forms: FormDef[]) => Block }[] = [
  { kind: 'top', label: 'Top', re: /\b(top|headline|hero|big words)\b/, block: (a) => ({ kind: 'top', title: a.name, text: a.trade, button: 'Pick a time' }) },
  { kind: 'services', label: 'What we do', re: /\b(services?|prices?|what we do|price list)\b/, block: () => ({ kind: 'services', title: 'What we do' }) },
  { kind: 'reviews', label: 'Reviews', re: /\b(reviews?|stars|what people say)\b/, block: () => ({ kind: 'reviews', title: 'What people say' }) },
  { kind: 'form', label: 'Form', re: /\b(forms?|sign ?up|ask for a price|questions)\b/, block: (_, f) => ({ kind: 'form', title: 'Ask for a price', formId: f[0]?.id }) },
  { kind: 'booking', label: 'Pick a time', re: /\b(book(ing)?|appointments?|calendar|pick a time)\b/, block: () => ({ kind: 'booking', title: 'Pick a time', button: 'Pick a time' }) },
  { kind: 'photo', label: 'Picture', re: /\b(pictures?|photos?|image)\b/, block: (a) => ({ kind: 'photo', title: a.trade }) },
  { kind: 'hours', label: 'Hours and address', re: /\b(hours|address|where we are|open(ing)?)\b/, block: () => ({ kind: 'hours', title: 'When we\'re open' }) },
  { kind: 'text', label: 'Text', re: /\b(text|story|about us|words)\b/, block: (a) => ({ kind: 'text', title: 'About us', text: `${a.name} in ${a.town}. You get the price in writing before anything starts, a text before we come, and an answer the same day.` }) },
  { kind: 'button', label: 'Button', re: /\bbutton\b/, block: () => ({ kind: 'button', button: 'Call us' }) },
  { kind: 'foot', label: 'Bottom line', re: /\b(bottom|foot(er)?)\b/, block: () => ({ kind: 'foot' }) },
];
const COLORS: Record<string, string> = { 'dark green': '#14532d', green: '#15803d', 'dark blue': '#1e3a8a', navy: '#1e3a8a', 'light blue': '#0284c7', blue: '#155eef', red: '#b42318', 'wine red': '#7f1d1d', burgundy: '#7f1d1d', orange: '#c2410c', gold: '#a16207', yellow: '#ca8a04', brown: '#78350f', purple: '#6938ef', pink: '#be185d', turquoise: '#0f766e', teal: '#0f766e', gray: '#475467', black: '#101828', silver: '#667085' };
export const colorOf = (w: string) => { const l = w.toLowerCase(), k = Object.keys(COLORS).sort((a, b) => b.length - a.length).find((c) => new RegExp(`\\b${c}\\b`).test(l)); return l.match(/#[0-9a-f]{6}\b/)?.[0] ?? (k ? COLORS[k] : undefined); };
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export function pageFrom(words: string, a: Account, products: Product[], forms: FormDef[]): { name: string; blocks: Block[]; color?: string; dark?: boolean } {
  const w = words.toLowerCase(), s = products.find((p) => w.includes(p.name.toLowerCase())) ?? products.find((p) => p.name.toLowerCase().split(/\s+/).some((x) => x.length > 4 && w.includes(x))), off = words.match(/\d+ ?%|\$\d+/)?.[0], about = s?.name ?? cap(words.replace(/^(please )?(build|make|create)( me)?( a| an)?( new)?( web)?( ?page| ?site)?( for| about)?/i, '').replace(/\b(in|with) (dark |light |wine )?(green|blue|red|orange|purple|black|gold|brown|gray|pink|navy)\b.*$/i, '').trim()).slice(0, 60), B = (k: PageBlock['kind']) => KINDS.find((x) => x.kind === k)!.block(a, forms);
  const top: Block = { kind: 'top', title: off ? `${off} off ${about.toLowerCase()}` : about || a.name, text: s?.about ?? `${a.name}, ${a.town}. The price in writing before anything starts.`, button: /book|appointment|time/.test(w) ? 'Pick a time' : 'Ask for a price' };
  const said = KINDS.filter((k) => !['top', 'foot', 'text'].includes(k.kind) && k.re.test(w)).map((k) => k.kind), rest = said.length > 1 ? said : (['photo', 'services', 'reviews', /book|appointment/.test(w) ? 'booking' : 'form'] as PageBlock['kind'][]);
  return { name: about || 'New page', color: colorOf(words), dark: /\bdark (page|look|site|background)\b|\bnight\b/.test(w) || undefined, blocks: [top, { ...B('text'), title: s ? `About ${s.name.toLowerCase()}` : 'How it works', text: s ? `${s.about ? `${s.about} ` : ''}${s.minutes ? `It takes about ${s.minutes >= 90 ? `${Math.round(s.minutes / 60)} hours` : `${s.minutes} minutes`}. ` : ''}${s.price ? `It starts at $${s.price}, and you get it in writing.` : 'Asking costs nothing.'}` : 'You write to us, you get an answer the same day and the price in writing. Then you decide in peace.' }, ...rest.map(B), B('hours'), B('foot')] };
}

/** What he wants changed. Gives back the new page and what was done, or nothing when it can't tell. */
export function changeFrom(words: string, p: SitePage, a: Account, forms: FormDef[]): { patch: Partial<SitePage>; did: string } | undefined {
  const w = words.toLowerCase(), quoted = words.match(/["“](.+?)["”]/)?.[1], color = colorOf(words), id = () => `pb_new_${Date.now()}_${Math.round(performance.now() * 10)}`;
  const kind = KINDS.find((k) => k.re.test(w)), has = kind && p.blocks.find((b) => b.kind === kind.kind);
  if (/\b(take|remove|delete|without|no more|get rid|out)\b/.test(w) && has) return { patch: { blocks: p.blocks.filter((b) => b !== has) }, did: `"${has.title ?? kind.label}" is off the page` };
  if (/\b(move|put|up|higher|down|lower|under|above|first|last)\b/.test(w) && has && /\b(up|higher|top|first|down|lower|last|bottom)\b/.test(w)) { const l = p.blocks.filter((b) => b !== has), i = p.blocks.indexOf(has), to = /first|top/.test(w) ? 1 : /last|bottom/.test(w) ? Math.max(0, l.length - 1) : /up|higher/.test(w) ? Math.max(0, i - 1) : Math.min(l.length, i + 1); l.splice(to, 0, has); return { patch: { blocks: l }, did: `"${has.title ?? kind.label}" moved` }; }
  if (/\b(dark|night)\b/.test(w) && !/dark (green|blue|red)/.test(w)) return { patch: { dark: true }, did: 'The page is dark now' };
  if (/\b(light|bright|white)\b/.test(w) && !color) return { patch: { dark: false }, did: 'The page is light again' };
  if (color) return { patch: { color }, did: `New color: ${words.toLowerCase().match(/(dark |light )?(green|blue|red|orange|purple|black|gold|brown|gray|pink|navy|teal|turquoise|yellow|silver|burgundy)/)?.[0] ?? color}` };
  const title = quoted ?? words.match(/\b(?:headline|title|top|button|words)\b.*?\b(?:should say|must say|says?|should be|to|is|be)[: ]+(.{3,})$/i)?.[1]; if (title && /\b(headline|title|top|say|button)\b/.test(w)) { const b = p.blocks.find((x) => x.kind === 'top') ?? p.blocks[0], what = /button/.test(w) ? 'button' : 'title'; return { patch: { blocks: p.blocks.map((x) => (x === b ? { ...x, [what]: cap(title.replace(/[.]$/, '')) } : x)) }, did: `The ${what === 'button' ? 'button' : 'headline'} says "${cap(title)}"` }; }
  if (kind && !has) { const foot = p.blocks.findIndex((b) => b.kind === 'foot'), at = foot < 0 ? p.blocks.length : foot, l = [...p.blocks]; l.splice(kind.kind === 'top' ? 0 : at, 0, { ...kind.block(a, forms), id: id() }); return { patch: { blocks: l }, did: `"${kind.label}" is on the page` }; }
  if (kind && has && /\b(another|one more|second)\b/.test(w)) { const l = [...p.blocks]; l.splice(p.blocks.indexOf(has) + 1, 0, { ...kind.block(a, forms), id: id() }); return { patch: { blocks: l }, did: `One more "${kind.label}"` }; }
  if (kind && has) return { patch: {}, did: `"${has.title ?? kind.label}" stands there already` };
  return undefined;
}
