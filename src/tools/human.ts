/**
 * No computer talk ever reaches the glass (PLAYED.md, 33: "It's open now: /calendars Headings: Buttons and tabs: Today Previous period ..."). What the thinking part gets told about the page, the names of orders, addresses and ids are for the
 * machine. This is the last door before his eyes: what's left is a plain sentence, or nothing. Used by whoever writes a line on the page (assistant/paper.ts, versions/page.ts).
 */
const SEES = /\s*(?:A window is open:|Headings:|Buttons and tabs:|Fields:|Rows:|On the page right now, by itself:).*$/is, IDS = /\b[a-z]{1,12}_(?:own_|new_)?\d[\w]*\b/g, ORDER = /\b[a-z]+\.[a-z][\w-]*(?:\s*\{[^}]*\})/g, JSON_ = /[{[]\s*"[^}\]]*[}\]]/g, NOTE = /\s*\[(?:Only|Say|Don't|Tell|If|It|He|She|Never|Ask|True)\b[^\]]*\]/g, PATH = /(^|[\s(:"])\/(?:[a-z][\w-]*)(?:\/[\w-]+)*(?:\?[\w=&-]+)?(?=[\s).,;:"]|$)/g;
export function human(t: string): string {
  if (!t || !/Headings:|Buttons and tabs:|Fields:|Rows:|window is open:|\/[a-z]|[{}[\]]|_\d|_new_|\bundefined\b|\bNaN\b|\bnull\b/i.test(t)) return t;
  const cut = t.replace(SEES, '').replace(NOTE, '').replace(ORDER, '').replace(JSON_, '').replace(PATH, '$1').replace(IDS, '').replace(/\[object \w+\]|\b(?:undefined|NaN|null)\b/g, '').replace(/\(\s*\)/g, '').replace(/\s+([.,;:!?])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  const s = cut.replace(/[\s:,;(-]+$/, ''); if (/^It's open now\.?$/i.test(s) || !/[a-z]{2}/i.test(s)) return s ? 'There it is.' : ''; return /[.!?\u201d"')]$/.test(s) || s === t.trim() ? s : `${s}.`;
}
