/**
 * Pieces nobody has marked: whatever stands on the screen can be found by its words, taken
 * out, brought back and renamed. Nothing is torn out of the page: a mark hides it, and the
 * page's own code goes on as if nothing had happened. Runs again whenever the page changes,
 * before it's painted, so nothing flashes.
 */
import type { PartChange, SeenAt } from '@/store/parts';
import type { PartKind } from './registry';
import { translate } from './words';

const NOT = '#kl-ai,#kl-hand,#kl-tab,[data-changer],[data-tour="close.page"],.cv-ask,.cv-invite,script,style'; // signing up is ours and real: "your business" stays what it is, in every trade
const PRESS = 'button,a[href],[role=button],[role=menuitem],summary';
const FIELD = 'input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,textarea';
const HEAD = 'h1,h2,h3,h4,h5,h6,legend,dt,p,span,div,label';
const CARD = '[data-widget],section,article,fieldset,[class*="shadow-card"],[class*="rounded-xl"][class*="border"],[class*="rounded-lg"][class*="border"]';

export interface Unit { kind: PartKind; words: string; els: HTMLElement[]; /** its address, when a page has put it in the registry */ part?: string; within?: string }

/** Text nodes that show his word now, with the one that stood there. */
const changed = new Map<Text, { was: string; now: string }>();
const said = (t: Text) => { const c = changed.get(t); return c && c.now === t.nodeValue ? c.was : t.nodeValue ?? ''; };
const plain = (s: string) => s.toLowerCase().replace(/[…*:]/g, ' ').replace(/\s+/g, ' ').trim();
const texts = (e: Node, out: Text[] = [], svg = false): Text[] => { for (let n = e.firstChild; n; n = n.nextSibling) { if (n.nodeType === 3) { if ((n.nodeValue ?? '').trim()) out.push(n as Text); } else if (n.nodeType === 1 && !(n as Element).matches(svg ? 'script,style' : 'svg,script,style,[role=tooltip],[role=menu]')) texts(n, out, svg); } return out; };
/** The words on it, without a count behind them ("Notes 3"). */
export function label(e: Element): string {
  const l = texts(e).map((t) => said(t).trim()), w = l.filter((x) => !/^[\d,.()$%\s]+$/.test(x)).join(' ').replace(/\s+/g, ' ').trim();
  return w || e.getAttribute('aria-label') || e.getAttribute('title') || (e as HTMLInputElement).placeholder || '';
}
const own = (e: Element) => [...e.childNodes].filter((n): n is Text => n.nodeType === 3).map((t) => said(t)).join(' ').trim();
const same = (a: string, b: string) => plain(a) === plain(b);
const inside = (e: Element) => { const d = e.closest('[role=dialog]'); return d ? d.getAttribute('data-tour') || label(d.querySelector('h1,h2,h3') ?? d) : undefined; };
/** A line of the data (one customer, one invoice) isn't a piece of the system. */
const record = (e: Element) => !!e.closest('[data-id],tbody tr,[role=row],li') && !e.closest('nav');

function fieldBox(e: HTMLElement): { box: HTMLElement; words: string } | null {
  let box = e, words = ''; const l = (e as HTMLInputElement).labels?.[0]; if (l) words = label(l).replace(label(e), '').trim() || label(l);
  for (let i = 0, p = e.parentElement; p && i < 5; i++, p = p.parentElement) { if (p.querySelectorAll(FIELD).length > 1 || p.matches('main,form,[role=dialog],body') || p.querySelector('h1,h2,h3')) break; box = p; const w = texts(p).filter((t) => !t.parentElement?.closest('option,select')).map((t) => said(t).trim())[0]; if (!words && w && /\p{L}{2}/u.test(w)) words = w; }
  words = words || e.getAttribute('aria-label') || (e as HTMLInputElement).placeholder || ''; return words ? { box, words: words.replace(/\s*\*$/, '') } : null;
}
/** A heading and what belongs to it: its own box, or everything up to the next heading like it. */
function under(h: HTMLElement, words: string): HTMLElement[] {
  let e = h;
  for (let p = e.parentElement; p && !p.matches('main,body,[role=dialog],aside,form,#root'); p = p.parentElement) {
    if (e.hasAttribute('data-part') || plain(label(p)).indexOf(plain(words)) !== 0 || [...p.getElementsByTagName(h.tagName)].some((x) => x !== h && x.className === h.className && !e.contains(x))) break; const twins = [...p.parentElement!.children].filter((x) => x !== p && x.className === p!.className && x.tagName === p!.tagName).length; const mates = [...p.children].some((x) => x !== e && x.className === e.className && x.tagName === e.tagName && e !== h); if (mates) break; e = p; if (twins) break;
  }
  if (e !== h) return [e]; const out = [h]; for (let n = h.nextElementSibling as HTMLElement | null; n; n = n.nextElementSibling as HTMLElement | null) { if (n.tagName === h.tagName && n.className.split(' ').some((c) => /^(text-|font-)/.test(c) && h.className.includes(c))) break; out.push(n); } return out.length > 1 ? out : [];
}
function columnOf(cell: HTMLElement): Unit | null {
  const table = cell.closest('table'), row = cell.parentElement; if (!table || !row) return null; const i = [...row.children].indexOf(cell), head = table.querySelectorAll('thead tr')[0]?.children[i] as HTMLElement | undefined; if (!head) return null; const words = label(head); if (!words) return null;
  return { kind: 'column', words, els: [...table.querySelectorAll('tr')].filter((r) => r.children.length > 1).map((r) => r.children[i] as HTMLElement).filter(Boolean), within: inside(cell) };
}
/** Nearly the whole page, or a box around many pieces: too much to go out with one press. */
const whole = (e: Element) => { if (e.querySelectorAll('[data-part]').length > 1) return true; const m = document.querySelector('main')?.getBoundingClientRect(), r = e.getBoundingClientRect(); return !!m && !!m.width && !e.closest('[role=dialog]') && r.width * r.height > m.width * m.height * 0.75 && r.width > m.width * 0.8; };
const headOf = (card: HTMLElement) => card.getAttribute('aria-label') || label(card.querySelector('h1,h2,h3,h4,header p,header span') ?? card.querySelector('p,span,div') ?? card).slice(0, 60);

/** What a finger on this spot can mean, the smallest first. */
export function unitsAt(at: Element): Unit[] {
  const out: Unit[] = [], add = (u: Unit | null) => { if (u && u.words && u.words.length < 60 && !out.some((x) => x.els[0] === u.els[0])) out.push(u); };
  if (at.closest(NOT)) return out;
  for (let e = at as HTMLElement | null; e && e !== document.body && !e.matches('main,#root,[role=dialog]'); e = e.parentElement) {
    const part = e.getAttribute('data-part'); if (part) { const real = getComputedStyle(e).display === 'contents' ? [...e.children] as HTMLElement[] : [e]; add({ kind: 'card', words: label(e).slice(0, 59) || part, els: real, part }); continue; }
    if (e.matches('[role=tab]')) add({ kind: 'tab', words: label(e), els: [e], within: inside(e) });
    else if (e.matches('th,td')) add(columnOf(e));
    else if (e.matches(PRESS) && !record(e)) add({ kind: 'button', words: label(e), els: [e], within: inside(e) });
    else if (e.matches(FIELD) || (e.matches('label') && e.querySelector(FIELD))) { const f = fieldBox((e.matches(FIELD) ? e : e.querySelector(FIELD)) as HTMLElement); if (f) add({ kind: 'field', words: f.words, els: [f.box], within: inside(e) }); }
    else if (e.matches(CARD) && !record(e)) { if (!whole(e)) add({ kind: 'card', words: headOf(e), els: [e], within: inside(e) }); }
    else if (e.matches(HEAD) && !record(e) && own(e) && own(e).length < 40) { const words = own(e), box = e.closest<HTMLElement>(`[data-part],${CARD}`); if (box && !record(box) && !whole(box) && same(headOf(box), words)) continue; const els = under(e, words); if (els.length && !els.some(whole)) add({ kind: 'section', words, els, within: inside(e) }); }
  }
  return out;
}

/** Everything on the screen now that has these words on it. */
export function unitsBy(seen: Omit<SeenAt, 'screen'>, root: ParentNode = document): Unit[] {
  const w = seen.words, ok = (e: Element) => !e.closest(NOT) && (!seen.within || inside(e) === seen.within), all = (q: string) => [...root.querySelectorAll<HTMLElement>(q)].filter(ok);
  switch (seen.kind) {
    case 'tab': return all('[role=tab]').filter((e) => same(label(e), w)).map((e) => ({ kind: 'tab', words: w, els: [e] }));
    case 'button': return all(PRESS).filter((e) => same(label(e), w)).map((e) => ({ kind: 'button', words: w, els: [e] }));
    case 'column': return all('th').filter((e) => same(label(e), w)).map(columnOf).filter((u): u is Unit => !!u);
    case 'field': return all(FIELD).map((e) => fieldBox(e)).filter((f): f is NonNullable<typeof f> => !!f && same(f.words, w)).map((f) => ({ kind: 'field', words: w, els: [f.box] }));
    case 'card': return all(CARD).filter((e) => same(headOf(e), w) && !record(e)).slice(0, 4).map((e) => ({ kind: 'card', words: w, els: [e] }));
    default: return all(HEAD).filter((e) => e.childNodes.length < 6 && same(own(e), w) && !record(e)).map((e) => ({ kind: 'section' as const, words: w, els: under(e, w) })).filter((u) => u.els.length);
  }
}
/** All pieces that stand on the screen now, each once: for the list beside the page and for the assistant. */
export function onScreen(root: ParentNode = document.querySelector('[role=dialog]') ?? document.querySelector('main') ?? document): Unit[] {
  const out = new Map<string, Unit>(), add = (u: Unit) => { const k = u.part ?? `${u.kind}|${plain(u.words)}`; if (u.words && u.words.length < 60 && !out.has(k)) out.set(k, u); };
  const shown = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
  [...root.querySelectorAll<HTMLElement>(`[data-part],[role=tab],th,${PRESS},${FIELD},${CARD},h2,h3,h4,dt`)].filter((e) => shown(e) && !e.closest(NOT)).forEach((e) => { const u = unitsAt(e)[0]; if (u && u.els[0] && (u.els.includes(e) || e.matches('h2,h3,h4,dt') || u.els[0].contains(e))) add(u); });
  // the big ones first, a button that belongs to a card not by itself, one name once
  const rank: PartKind[] = ['card', 'section', 'list', 'tab', 'column', 'field', 'button'], boxes = [...out.values()].filter((u) => u.kind === 'card' || u.kind === 'section'), l = [...out.values()].filter((u) => !(u.kind === 'button' && boxes.some((b) => b.els.some((e) => e.contains(u.els[0])))) && !(u.kind === 'section' && boxes.some((b) => b !== u && same(b.words, u.words))));
  return l.sort((a, b) => rank.indexOf(a.kind) - rank.indexOf(b.kind));
}

/* ── keeping the page the way he wants it ─────────────────────────── */
const GONE = 'data-gone';
const ATTR = ['placeholder', 'aria-label', 'title'] as const, attrs = new Map<Element, Record<string, [string, string]>>();
let hidden = new Set<Element>(), rules: PartChange[] = [], names: Record<string, string> = {}, screen = '/', frame = 0, covered = false, watch: MutationObserver | null = null;

export function sweep() {
  frame = 0; const now = new Set<Element>(), mine = rules.filter((r) => r.seen && r.seen.screen === screen);
  for (const r of mine) { if (!r.out) continue; for (const u of unitsBy(r.seen!)) u.els.forEach((e) => now.add(e)); }
  hidden.forEach((e) => { if (!now.has(e)) e.removeAttribute(GONE); }); now.forEach((e) => { if (!e.hasAttribute(GONE)) e.setAttribute(GONE, ''); }); hidden = now;

  const his = translate(names), shut = (w: string) => w.replace(/\$\s?\d(?:[\d,.]*\d)?(?:\s?[KM]\b)?/g, '•••'), turn = covered ? (w: string) => shut(his ? his(w) : w) : his, want = new Map<Text, string>();
  /* where automations are built it's an invoice, as in the real one: his sentence, the box and the text say the same word */ const turnIn = (w: string, e: Element) => (e.closest('[data-real]') ? turn!(w.replace(/nvoice/g, 'nvoi\u200bce')).replace(/\u200b/g, '') : turn!(w));
  if (turn) for (const t of texts(document.body, [], covered)) { const p = t.parentElement; if (!p || p.closest(`${NOT},textarea`)) continue; const w = said(t), spoken = !!p.closest('[data-said],.whitespace-pre-wrap'); if (spoken && !covered) continue; /* what people wrote stays word for word, only a sum in it is covered for him */ if (!covered && record(p) && (w.length > 40 || /[.?!]\s*$/.test(w))) continue; const n = spoken ? shut(w).replace(/(?<![\d(-])\d{1,3}(?:,\d{3})+(?!\d)/g, '•••') : turnIn(w, p); if (n !== w) want.set(t, n); }
  for (const r of mine) { if (!r.name || r.out) continue; for (const u of unitsBy(r.seen!)) { const t = u.els.flatMap((e) => texts(e)).find((x) => same(said(x), r.seen!.words)); if (t) want.set(t, said(t).replace(said(t).trim(), r.name)); } }
  if (turn) document.querySelectorAll('[placeholder],[aria-label],[title]').forEach((e) => { if (e.closest(NOT)) return; for (const a of ATTR) { const v = e.getAttribute(a); if (!v) continue; const old = attrs.get(e)?.[a], was = old && old[1] === v ? old[0] : v, n = turnIn(was, e); if (n !== was || old) attrs.set(e, { ...attrs.get(e), [a]: [was, n] }); if (n !== v) e.setAttribute(a, n); } });
  else if (attrs.size) { attrs.forEach((l, e) => Object.entries(l).forEach(([a, [was, now]]) => { if (e.getAttribute(a) === now) e.setAttribute(a, was); })); attrs.clear(); }
  attrs.forEach((_, e) => { if (!e.isConnected) attrs.delete(e); }); // pages that are gone: without this, a day at the booth keeps every button that ever stood there
  changed.forEach((c, t) => { if (!want.has(t)) { if (t.nodeValue === c.now) t.nodeValue = c.was; changed.delete(t); } });
  want.forEach((n, t) => { const was = said(t); if (t.nodeValue !== n) t.nodeValue = n; changed.set(t, { was, now: n }); });
  watch?.takeRecords();      // what we did ourselves is no news
}
const soon = () => { if (!frame) frame = document.hidden ? (setTimeout(sweep, 0) as unknown as number) : requestAnimationFrame(sweep); };

/** The page says what holds now. Nothing to do: nothing runs. */
export function keep(at: string, parts: PartChange[], words: Record<string, string>, cover = false) {
  screen = at; rules = parts.filter((p) => p.seen); names = words; covered = cover; document.documentElement.toggleAttribute('data-covered', cover); /* the cents of a card stand by themselves */ const busy = cover || rules.length > 0 || Object.keys(names).length > 0;
  if (busy && !watch) { watch = new MutationObserver(soon); watch.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (!busy && watch) { watch.disconnect(); watch = null; }
  if (busy || hidden.size || changed.size || attrs.size) sweep();
}
