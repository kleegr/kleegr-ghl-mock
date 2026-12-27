import { want } from '@/utils/Few';
import type { Hand as HandApi, Target } from './types';
import { near, reveal, useNear } from '@/canvas/near';
import { real } from '@/frame/eyes';
import { stage, type Does } from '@/shows/stage';

/* The hand: a pointer that really presses and really types on the real screen, and a ring around what matters. It draws nothing of its own into the system. */
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** On the desktop there's no pointer: the page's one light goes on right on the spot, and the press shows in it (canvas/near.ts, `mark`; Chaim, Dec 27: "really smooth and easy"). */
const sys = () => document.documentElement.classList.contains('kl-sys');
const shown = (e: Element) => { const r = real.rect(e); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; };
/** One really sees it: inside the screen, and inside every list it lies in. A board goes sideways too, and a card in its last step was "there" beside the glass. */
const inSight = (e: Element) => { const r = real.rect(e), v = view(), W = v.right - v.left, H = v.bottom - v.top; let L = Math.max(r.left, v.left), R = Math.min(r.right, v.right), T = Math.max(r.top, v.top), B = Math.min(r.bottom, v.bottom); for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (!/auto|scroll|hidden|clip/.test(s.overflowX + s.overflowY)) continue; const q = real.rect(p); L = Math.max(L, q.left); R = Math.min(R, q.right); T = Math.max(T, q.top); B = Math.min(B, q.bottom); } return R - L >= 0.7 * Math.min(r.width, W) && B - T >= 0.7 * Math.min(r.height, H); };
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}$.:@ ]/gu, ' ').replace(/\s+/g, ' ').trim();
const words = (e: Element) => norm((e as HTMLElement).innerText ?? e.textContent ?? '');
const PRESS = 'button,a,[role=button],[role=tab],[role=menuitem],[role=option],[role=switch],input[type=checkbox],input[type=radio],label,summary,select';

let root: () => HTMLElement = () => document.body;
let layer: HTMLElement | null = null, dot: HTMLElement | null = null, ringBox: SVGSVGElement | null = null, ringOf: Element | null = null, frame = 0;
const at = { x: 0, y: 0, on: false };
/** The part of the window the system stands in. */
const view = () => { const r = real.rect(root()); return { top: Math.max(0, r.top + (parseFloat(getComputedStyle(root()).paddingTop) || 0)), bottom: Math.min(innerHeight, r.bottom || innerHeight), left: Math.max(0, r.left), right: Math.min(innerWidth, r.right || innerWidth) }; };
export const Speed = { k: 1 };
/** Goes up when his finger comes down: whatever the hand was about to do then, it doesn't. */
let stops = 0;
/** On the desktop it goes away again a moment after its press: it's there to show where, not to stand on the words. */
let leaves: ReturnType<typeof setTimeout> | undefined;

function draw() {
  if (layer?.isConnected) return;
  layer = document.createElement('div'); layer.id = 'kl-hand'; layer.setAttribute('aria-hidden', 'true'); layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483000;overflow:hidden';
  layer.innerHTML = `<svg class="kl-mark" width="100%" height="100%" style="position:absolute;left:0;top:0;max-width:none;overflow:visible;opacity:0;transition:opacity .2s"><path fill="none" stroke="#7c3aed" stroke-width="4" stroke-linecap="round"/></svg>
  <div class="kl-finger" style="position:absolute;left:0;top:0;opacity:0;transition:opacity .25s;will-change:transform"><svg width="38" height="44" viewBox="0 0 38 44" style="filter:drop-shadow(0 3px 6px rgba(30,20,90,.45))"><path d="M4 3 33 20.500 19.500 23.500 13 37z" fill="#7c3aed" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg></div>`;
  document.documentElement.append(layer);      // beside the page, so the tall screen's scale doesn't touch it
  dot = layer.querySelector('.kl-finger'); { const s = document.createElement('i'); s.style.cssText = 'display:none;position:absolute;left:-10px;top:-10px;width:20px;height:20px;border-radius:50%;box-sizing:border-box;background:#7c3aed;border:3px solid #fff;box-shadow:0 2px 8px rgba(30,20,90,.5)'; dot?.append(s); } /* his arm shows the way: only a small mark on the spot */ ringBox = layer.querySelector('.kl-mark');
}
async function moveTo(x: number, y: number) {
  clearTimeout(leaves); if (document.documentElement.classList.contains('kl-sys') && !stage.on) leaves = setTimeout(() => Hand.rest(), 1900 / Speed.k); draw(); if (!dot) return; { const [a, m] = [...dot.children] as HTMLElement[]; if (a && m) { a.style.display = stage.marks ? 'none' : ''; m.style.display = stage.marks ? 'block' : 'none'; } } if (!at.on) { at.x = innerWidth * 0.55; at.y = view().bottom * 0.8; at.on = true; dot.style.opacity = '1'; }
  const far = Math.hypot(x - at.x, y - at.y), ms = Math.min(520, 150 + far * 0.45) / Speed.k;
  const a = dot.animate([{ transform: `translate(${at.x}px,${at.y}px)` }, { transform: `translate(${(at.x + x) / 2 + (y - at.y) * 0.08}px,${(at.y + y) / 2 - (x - at.x) * 0.08}px)` }, { transform: `translate(${x}px,${y}px)` }], { duration: Math.max(1, ms), easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'forwards' });
  at.x = x; at.y = y; await Promise.race([a.finished.catch(() => undefined), wait(ms + 120)]);
}
function ripple() {
  if (!layer) return; const r = document.createElement('i'); r.style.cssText = `position:absolute;left:${at.x - 22}px;top:${at.y - 22}px;width:44px;height:44px;border-radius:50%;background:rgba(124,58,237,.35)`; layer.append(r);
  r.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 420 / Speed.k }).finished.catch(() => undefined).then(() => r.remove());
}

/** A field, by the words for it. */
export const findField = (t: Target): HTMLElement | null => field(t);
/** The element a target means, when it stands on the screen. */
export function find(t: Target, within: ParentNode = root()): HTMLElement | null {
  if (t instanceof HTMLElement) return t.isConnected && shown(t) ? t : null;
  const all = (q: string) => [...(within === root() ? document.body : within).querySelectorAll<HTMLElement>(q)].filter((e) => shown(e) && !e.closest('#kl-ai,#kl-hand,#kl-tab'));
  if (typeof t === 'object' && 'id' in t) return all(`[data-id="${CSS.escape(t.id)}"]`)[0] || (t.text ? find({ text: t.text, near: t.near }, within) : null);
  if (typeof t === 'string' && /^[\w-]+(\.[\w-]+)+$/.test(t)) { const e = all(`[data-tour="${t}"]`); if (e.length) return e[e.length - 1]; }
  const text = norm(typeof t === 'string' ? t.replace(/^[\w-]+\./, '') : t.text), near = typeof t === 'object' && t.near ? norm(t.near) : ''; if (!text) return null; const top = [...document.querySelectorAll<HTMLElement>('[role=dialog]')].filter(shown).pop(); /* a window is open: he means the one in it */
  let best: HTMLElement | null = null, score = 0;
  for (const e of all('button,a,[role],label,input,select,textarea,td,th,li,h1,h2,h3,h4,p,span,div')) {
    const own = norm(e.getAttribute('aria-label') || ''), w = own === text && e.matches(PRESS) ? own /* "Raised by" stands over it, and on it who was picked */ : words(e) || own || norm((e as HTMLInputElement).placeholder || ''); if (!w || w.length > text.length + 90 || !w.includes(text)) continue;
    let s = text.length / w.length; if (w === text) s += 1; if (e.matches(PRESS)) s += 0.7; if (top?.contains(e)) s += 0.5; if (near) { let p: HTMLElement | null = e, ok = false; for (let i = 0; i < 6 && p; i++, p = p.parentElement) if (words(p).includes(near)) { ok = true; s += (6 - i) * 0.1; break; } if (!ok) s -= 1; }
    if (s > score) { score = s; best = e; }
  }
  return best;
}
/** What he presses for it: the button "Missed 1", and not the number "Missed" that stands above it. */
export function findPress(t: Target): HTMLElement | null {
  const e = find(t); if (!e || t instanceof HTMLElement || e.closest(PRESS) || e.matches('[data-tour],[data-id]')) return e; const w = norm(typeof t === 'string' ? t : t.text ?? ''); if (!w) return e;
  const l = [...document.querySelectorAll<HTMLElement>(PRESS)].filter((x) => shown(x) && !x.closest('#kl-ai,#kl-hand,#kl-tab') && [words(x), norm(x.getAttribute('aria-label') || '')].some((y) => y === w || y.startsWith(`${w} `) || (y.startsWith(w) && /^\d/.test(y.slice(w.length))))).sort((a, b) => words(a).length - words(b).length); return l[0] ?? e;
}
async function until(t: Target, ms = 900): Promise<HTMLElement | null> { const end = performance.now() + ms; let e = find(t); if (!e && typeof t === 'object' && 'id' in t) want(t.id); while (!e && performance.now() < end) { await wait(40); e = find(t); } return e; }
/** After a single order the light doesn't stay on the button: what it opened is the news now. */
const passes = () => { clearTimeout(leaves); if (!sys() || stage.on) return; const n = useNear.getState().n; leaves = setTimeout(() => { if (useNear.getState().n === n && !stage.on) near.rest(); }, 900); };
async function reach(t: Target, does: Does = 'look'): Promise<HTMLElement | null> {
  const e = await until(t); if (!e) return null; const r = real.rect(e);
  const v = view(); if (r.top < v.top + 60 || r.bottom > v.bottom - 40 || r.left < v.left || r.right > v.right || !inSight(e)) { e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' as ScrollBehavior }); await wait(30); }
  await still(e); if (sys()) { const q = real.rect(e); at.x = q.left + Math.min(q.width / 2, 140); at.y = q.top + Math.min(q.height / 2, 60); void stage.to(e, does); near.mark(e); await wait((does === 'look' ? 60 : near.way) / Speed.k); return e; } /* one sees where, then it happens */
  if (stage.has && !stage.marks) { at.x = real.rect(e).left + real.rect(e).width / 2; at.y = real.rect(e).top + real.rect(e).height / 2; await stage.to(e, does); return e; } /* the character has the stick */ const there = stage.to(e, does);
  const q = real.rect(e); await moveTo(q.left + Math.min(q.width / 2, 140), q.top + (stage.marks && q.height < 90 ? q.height - 3 /* at its foot, so its words stay free */ : Math.min(q.height / 2, 60))); if (stage.marks) await there; return e;
}
/** A window that slides in, a list that rolls: nobody points at something that's still moving. */
async function still(e: Element) { let was = ''; for (let i = 0; i < 14; i++) { const r = real.rect(e), now = `${Math.round(r.left)} ${Math.round(r.top)}`; if (now === was) return; was = now; await wait(34); } }
const taps = () => { if (stage.has) stage.tap(); if (sys()) near.tap(); else if (!stage.has || stage.marks) ripple(); };
function press(e: HTMLElement) {
  taps(); const o = { bubbles: true, cancelable: true, clientX: at.x, clientY: at.y, button: 0 };
  e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new MouseEvent('mousedown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); e.dispatchEvent(new MouseEvent('mouseup', o)); e.click();
}
/** Types the way React hears it. */
function put(e: HTMLInputElement | HTMLTextAreaElement, v: string) { const p = e instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(p, 'value')!.set!.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); }
/** A field by the word beside it, by what it says while it's empty, or by its name: "Phone", "Enter phone number". */
function named(text: string): HTMLElement | null {
  const w = norm(text); if (!w || /^[\w-]+(\.[\w-]+)+$/.test(text)) return null; const top = [...document.querySelectorAll<HTMLElement>('[role=dialog]')].filter(shown).pop(); let best: HTMLElement | null = null, score = 0;
  for (const e of (top ?? root()).querySelectorAll<HTMLElement>('input,textarea,select')) { if (!shown(e) || e.closest('#kl-ai') || (e as HTMLInputElement).disabled) continue; const i = e as HTMLInputElement, by = i.labels?.[0] ?? e.closest('label'); for (const x of [e.getAttribute('aria-label'), i.placeholder ?? e.getAttribute('placeholder'), by && ((by as HTMLElement).innerText ?? by.textContent)]) { const y = norm(x ?? ''); if (!y) continue; const s = y === w ? 3 : y.startsWith(w) ? 2 + w.length / y.length : y.includes(w) ? w.length / y.length : 0; if (s > score) { score = s; best = e; } } }
  return score > 0.3 ? best : null;
}
function field(t: Target): HTMLElement | null {
  const x = typeof t === 'string' ? named(t) : typeof t === 'object' && 'text' in t && !('id' in t) && !t.near && t.text ? named(t.text) : null; if (x) return x; const e = find(t); if (!e) return null; if (e.matches('input,textarea,select')) return e;
  const l = e.closest('label') || e, f = (l as HTMLLabelElement).htmlFor; const byFor = f && document.getElementById(f); if (byFor) return byFor;
  let p: HTMLElement | null = l as HTMLElement; for (let i = 0; i < 4 && p; i++, p = p.parentElement) { const x = p.querySelector<HTMLElement>('input,textarea,select'); if (x && shown(x)) return x; } return null;
}

function follow() {
  cancelAnimationFrame(frame); if (!ringBox || !ringOf) return; let next = 0, under = 0;
  const step = () => {
    if (!ringBox || !ringOf) return; if (!ringOf.isConnected || !shown(ringOf)) { ringBox.style.opacity = '0'; ringOf = null; return; }
    const r = real.rect(ringOf);
    if (performance.now() > next) {      // something opened over it (all products, a window): a ring around nothing says nothing
      const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); next = performance.now() + 200; under = e && !e.closest('#kl-ai,#kl-tab') && !ringOf.contains(e) && !e.contains(ringOf) ? under + 1 : 0;
      if (under > 1) { ringBox.style.opacity = '0'; ringOf = null; return; }
    }
    const g = 9, x = r.left - g, y = r.top - g, w = r.width + g * 2, h = r.height + g * 2, c = Math.min(18, h / 2);
    ringBox.querySelector('path')!.setAttribute('d', `M${x + c} ${y} H${x + w - c} Q${x + w} ${y} ${x + w} ${y + c} V${y + h - c} Q${x + w} ${y + h} ${x + w - c} ${y + h} H${x + c} Q${x} ${y + h} ${x} ${y + h - c} V${y + c} Q${x} ${y} ${x + c} ${y}`); frame = requestAnimationFrame(step);
  }; step();
}

export const Hand: HandApi & { use: (r: () => HTMLElement) => void; halt: () => void; tap: (t: Target) => Promise<boolean> } = {
  /** His finger is on it. */ halt() { stops++; stage.stop(); layer?.querySelectorAll('.kl-carried').forEach((g) => g.remove()); this.rest(); },
  use: (r) => { root = r; },
  async point(t) { return !!(await reach(t)); },
  /** Only for the eye: the finger goes there and one sees the press, but nothing is pressed. */
  async tap(t) { const my = stops, e = await reach(t, 'press'); if (!e || my !== stops) return false; await wait((sys() ? 0 : 60) / Speed.k); taps(); passes(); await wait((sys() ? 90 : 160) / Speed.k); return true; },
  async click(t) { const my = stops, e = await reach(t, 'press'); if (!e || my !== stops) return false; await wait(60 / Speed.k); if (my !== stops) return false; press(e); passes(); await wait(90 / Speed.k); return true; },
  async fill(t, value) {
    const my = stops; if (!field(t)) await until(t); const e = field(t); if (!e || my !== stops) return false; await reach(e, 'type'); if (my !== stops) return false; taps(); e.focus({ preventScroll: true });
    if (e instanceof HTMLSelectElement) { const w = norm(value), o = [...e.options].find((x) => norm(x.text) === w) || [...e.options].find((x) => norm(x.text).includes(w)); if (!o) return false; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')!.set!.call(e, o.value); e.dispatchEvent(new Event('change', { bubbles: true })); return true; }
    const i = e as HTMLInputElement; if (/^(date|time|number|datetime-local|color|range)$/.test(i.type)) { put(i, value); return true; }
    const n = Math.max(1, Math.ceil(value.length / 22)); for (let k = n; k < value.length + n; k += n) { if (my !== stops) return false; put(i, value.slice(0, k)); await wait(18 / Speed.k); } return true;
  },
  async drag(from, to) {
    const my = stops, a = await reach(from, 'carry'), b = await until(to); if (!a || !b || my !== stops) return false; const g = a.cloneNode(true) as HTMLElement; g.classList.add('kl-carried'); const r = real.rect(a); draw(); const k = r.width / (a.offsetWidth || r.width); g.style.cssText += `;position:absolute;margin:0;left:${r.left}px;top:${r.top}px;width:${a.offsetWidth || r.width}px;transform-origin:0 0;transform:scale(${k}) rotate(-2deg);box-shadow:0 18px 40px rgba(30,20,90,.35);opacity:.96`; layer!.append(g); a.style.opacity = '.3'; if (!sys()) ripple();
    const q = real.rect(b), x = q.left + q.width / 2 - r.width / 2, y = Math.min(Math.max(q.top + 60, 80), view().bottom - 200), m = g.animate([{ transform: `scale(${k}) rotate(-2deg)` }, { transform: `translate(${x - r.left}px,${y - r.top}px) scale(${k}) rotate(-2deg)` }], { duration: 480 / Speed.k, easing: 'ease-in-out', fill: 'forwards' });
    if (sys()) near.rest(); /* the card itself is on its way: that's what he watches */ await Promise.all([sys() ? wait(480 / Speed.k) : moveTo(x + Math.min(r.width / 2, 140), y + 20), m.finished.catch(() => undefined)]); g.remove(); a.style.opacity = ''; return my === stops;
  },
  async ring(t) { const my = stops, e = await until(t, 700); if (!e || my !== stops) return false; if (e.closest('[data-own-card]')) return unring(), true; /* what comes in there lights up by itself */ draw(); if (!ringBox) return true; if (document.documentElement.classList.contains('kl-sys')) { reveal(e); near.look(e); if (stage.has) void still(e).then(() => { if (my === stops) void stage.to(e, 'result'); }); return unring(), true; } /* one light on the desktop, not two (canvas/Light.tsx) */ if (document.documentElement.classList.contains('kl-build') && !e.closest('[data-deep="0"]')) return unring(), true; /* on the empty canvas only what one sees there: the piece in front */ const r = real.rect(e); const v = view(); if (r.width * r.height > 0.6 * (v.right - v.left) * (v.bottom - v.top)) return unring(), true; /* the whole page: a line around everything points at nothing */ if (r.top < v.top + 60 || r.bottom > v.bottom - 40 || !inSight(e)) { e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' as ScrollBehavior }); await wait(30); } ringOf = e; follow(); const p = ringBox!.querySelector('path')!, n = p.getTotalLength?.() || 600; ringBox!.style.opacity = '1'; p.animate([{ strokeDasharray: `${n}`, strokeDashoffset: `${n}` }, { strokeDasharray: `${n}`, strokeDashoffset: '0' }], { duration: 420 / Speed.k, easing: 'ease-out' }); return true; },
  rest() { stage.rest(); if (dot) dot.style.opacity = '0'; at.on = false; ringOf = null; if (ringBox) ringBox.style.opacity = '0'; cancelAnimationFrame(frame); },
};
/** Only the ring goes, the hand stays. */
export const unring = () => { ringOf = null; if (ringBox) ringBox.style.opacity = '0'; };

/** What stands on the screen, in few words, for the AI. */
export function see(max = 1500): string {
  const v = view(), m = root().querySelector<HTMLElement>('main') || root(), win = [...document.querySelectorAll<HTMLElement>('[role=dialog]')].filter(shown).pop(), box = win || m, one = (e: Element) => ((e as HTMLElement).innerText || '').replace(/\s+/g, ' ').trim();
  const uniq = (l: string[], n: number) => [...new Set(l.filter((x) => x && x.length < 90))].slice(0, n), all = (q: string) => [...box.querySelectorAll<HTMLElement>(q)].filter(shown).filter((e) => { const r = real.rect(e); return r.bottom > v.top && r.top < v.bottom; });
  const out = [win ? 'A window is open: ' + one(win).slice(0, 80) : '', 'Headings: ' + uniq(all('h1,h2,h3').map(one), 8).join(' | '), 'Buttons and tabs: ' + uniq(all('button,[role=tab]').map((e) => one(e) || e.getAttribute('aria-label') || ''), 22).join(' | ')];
  const f = all('input,select,textarea').map((e) => { const l = (e as HTMLInputElement).labels?.[0] || e.closest('label'); return `${(l ? one(l) : (e as HTMLInputElement).placeholder || '').slice(0, 40)}: ${(e as HTMLInputElement).value ? (e.closest('[data-private]') ? 'filled in' : (e as HTMLInputElement).value) : 'empty'}`; }); if (f.length) out.push('Fields: ' + uniq(f, 12).join(' | '));
  const rows = all('[data-id],tbody tr,[data-tour$=".row"],[data-tour$=".card"],[data-tour$="threadItem"]').map((e) => one(e).slice(0, 110)); if (rows.length) out.push('Rows:\n' + uniq(rows, 12).join('\n'));
  return out.filter(Boolean).join('\n').slice(0, max);
}
