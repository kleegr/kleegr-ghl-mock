/**
 * The real pages in node, pressed and typed into like by a hand: buttons, fields, addresses, all of it runs.
 * Not a browser: it knows nothing about how things look or where they stand, only what stands there and what a press does.
 *
 *   const p = await page('/payments');
 *   await p.press('New'); await p.type('Customer', 'Klein'); await p.choose('Repeats', 'Every month'); p.has('Total $450.00');
 *   p.find('payments.signPad')      one marked with data-tour; also [data-id="x"], a tag, or the words of a button
 */
import { build } from 'esbuild';
import { mkdtempSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// NEW=1 node scripts/... : with the new Tasks and Help desk (src/data/which.ts), whichever way the switch stands
if (process.env.NEW) globalThis.kleegrNew = true;

/* ── as much of a document as React needs ── */
class Target0 {
  addEventListener(type, f, o) { const capture = typeof o === 'boolean' ? o : !!o?.capture; (this.ears ??= []).push({ type, f, capture }); }
  removeEventListener(type, f, o) { const capture = typeof o === 'boolean' ? o : !!o?.capture; this.ears = (this.ears ?? []).filter((e) => !(e.type === type && e.f === f && e.capture === capture)); }
  hear(e, capture) { for (const x of [...(this.ears ?? [])]) if (x.type === e.type && x.capture === capture && !e.still) { e.currentTarget = this; typeof x.f === 'function' ? x.f.call(this, e) : x.f.handleEvent(e); } }
  dispatchEvent(e) { if (!(e instanceof Event0) && /^(Custom)?Event$/.test(e.constructor?.name ?? '')) e = new Event0(e.type, { detail: e.detail, bubbles: false }); const way = []; for (let n = this; n; n = n.parentNode) way.push(n); way.push(globalThis.window); e.target ??= this; globalThis.event = e; for (const n of [...way].reverse()) if (!e.stopped) n.hear?.(e, true); for (const n of e.bubbles ? way : way.slice(0, 1)) if (!e.stopped) n.hear?.(e, false); globalThis.event = undefined; return !e.defaultPrevented; }
}
class Node0 extends Target0 {
  constructor(type) { super(); this.nodeType = type; this.childNodes = []; this.parentNode = null; }
  get ownerDocument() { return globalThis.document; } get firstChild() { return this.childNodes[0] ?? null; } get lastChild() { return this.childNodes.at(-1) ?? null; }
  get nextSibling() { const l = this.parentNode?.childNodes; return l?.[l.indexOf(this) + 1] ?? null; } get previousSibling() { const l = this.parentNode?.childNodes; return l?.[l.indexOf(this) - 1] ?? null; }
  getElementsByClassName(c) { return this.querySelectorAll(`.${c}`); }
  get parentElement() { return this.parentNode?.nodeType === 1 ? this.parentNode : null; } get isConnected() { for (let n = this; n; n = n.parentNode) if (n === globalThis.document) return true; return false; }
  insertBefore(n, at) { n.parentNode?.removeChild(n); const i = at ? this.childNodes.indexOf(at) : this.childNodes.length; this.childNodes.splice(i, 0, n); n.parentNode = this; return n; } appendChild(n) { return this.insertBefore(n, null); } append(...l) { l.forEach((n) => this.appendChild(typeof n === 'string' ? text(n) : n)); }
  removeChild(n) { this.childNodes = this.childNodes.filter((x) => x !== n); n.parentNode = null; return n; } remove() { this.parentNode?.removeChild(this); } contains(n) { for (; n; n = n.parentNode) if (n === this) return true; return false; } getRootNode() { return globalThis.document; }
  get textContent() { return this.nodeType === 3 ? this.nodeValue : this.childNodes.map((c) => c.textContent).join(''); } set textContent(v) { this.childNodes.forEach((c) => (c.parentNode = null)); this.childNodes = []; if (v !== '') this.appendChild(text(v)); }
}
const text = (v) => { const n = new Node0(3); n.nodeName = '#text'; Object.defineProperty(n, 'data', { get: () => n.nodeValue, set: (x) => { n.nodeValue = x; } }); n.nodeValue = String(v); return n; };
class Element0 extends Node0 {
  constructor(tag, ns = 'http://www.w3.org/1999/xhtml') { super(1); this.namespaceURI = ns; this.localName = tag; this.tagName = this.nodeName = ns.endsWith('xhtml') ? tag.toUpperCase() : tag; this.attrs = {}; this.style = { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; }, getPropertyValue(k) { return this[k] ?? ''; } }; }
  setAttribute(k, v) { this.attrs[k] = String(v); } setAttributeNS(_, k, v) { this.setAttribute(k, v); } getAttribute(k) { return this.attrs[k] ?? null; } toggleAttribute(k, on = !this.hasAttribute(k)) { if (on) this.setAttribute(k, ""); else this.removeAttribute(k); return on; } hasAttribute(k) { return k in this.attrs; } removeAttribute(k) { delete this.attrs[k]; }
  get classList() { const l = () => new Set((this.attrs.class ?? '').split(' ').filter(Boolean)), put = (s) => { this.attrs.class = [...s].join(' '); }; return { add: (...w) => { const s = l(); w.forEach((x) => s.add(x)); put(s); }, remove: (...w) => { const s = l(); w.forEach((x) => s.delete(x)); put(s); }, contains: (w) => l().has(w), toggle: (w, on) => { const s = l(), want = on ?? !s.has(w); if (want) s.add(w); else s.delete(w); put(s); return want; } }; }
  get id() { return this.attrs.id ?? ''; } get offsetLeft() { return 0; } get clientWidth() { return 300; } get clientHeight() { return 600; } get offsetHeight() { return 600; } get scrollWidth() { return 300; } get scrollLeft() { return 0; } set scrollLeft(v) { /* nothing slides here */ } get children() { return this.childNodes.filter((c) => c.nodeType === 1); } get offsetWidth() { return +(process.env.WIDTH ?? 1692); } get innerText() { return this.textContent; }
  getTotalLength() { return 100; } getPointAtLength() { return { x: 0, y: 0 }; } get dataset() { return new Proxy({}, { get: (_, k) => (typeof k === 'string' ? this.getAttribute(`data-${k.replace(/[A-Z]/g, (x) => `-${x.toLowerCase()}`)}`) ?? undefined : undefined), set: (_, k, v) => { this.setAttribute(`data-${String(k).replace(/[A-Z]/g, (x) => `-${x.toLowerCase()}`)}`, String(v)); return true; } }); }
  getBoundingClientRect() { if (this.stands) return this.stands(); /* a check says where it is */ return { x: 0, y: 0, left: 0, top: 0, width: 300, height: 90, right: 300, bottom: 90 }; } setPointerCapture() {} releasePointerCapture() {} scrollIntoView() {} scrollTo() {} animate() { return { finished: Promise.resolve(), cancel() {}, pause() {}, play() {} }; } getAnimations() { return []; } select() {} focus() { document.activeElement = this; this.dispatchEvent(new Event0('focusin')); } blur() { document.activeElement = document.body; this.dispatchEvent(new Event0('focusout')); }
  /** Also "a b" and "a > b". */
  matches(q) { return (q.match(/(?:\[[^\]]*\]|[^,\[])+/g) ?? []).some((one) => { const l = one.trim().match(/(?:\[[^\]]*\]|[^\s>\[])+|\s*>\s*|\s+/g) ?? []; if (!l.length || !this.is1(l.at(-1))) return false; let n = this; for (let i = l.length - 2; i > 0; i -= 2) { const child = l[i].includes('>'); n = n.parentNode; if (child) { if (n?.nodeType !== 1 || !n.is1(l[i - 1])) return false; } else { while (n?.nodeType === 1 && !n.is1(l[i - 1])) n = n.parentNode; if (n?.nodeType !== 1) return false; } } return true; }); }
  is1(q) { return [q].some((one) => { const m = one.trim().match(/^([\w-]+|\*)?((?:\.[\w-]+|\[[^\]]+\])*)$/); if (!m || !one.trim()) return false; const has = this.classList; if (![...(m[2] ?? '').replace(/\[[^\]]*\]/g, '').matchAll(/\.([\w-]+)/g)].every(([, c]) => has.contains(c))) return false; if (m[1] && m[1] !== '*' && m[1] !== this.localName) return false; return [...(m[2] ?? '').matchAll(/\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\]/g)].every(([, k, v]) => (v === undefined ? k in this.attrs : this.attrs[k] === v)); }); }
  closest(q) { for (let n = this; n?.nodeType === 1; n = n.parentNode) if (n.matches(q)) return n; return null; }
  querySelectorAll(q) { const out = [], go = (n) => n.childNodes.forEach((c) => { if (c.nodeType !== 1) return; if (c.matches(q)) out.push(c); go(c); }); go(this); return out; } querySelector(q) { return this.querySelectorAll(q)[0] ?? null; }
  click() { if (this.disabled || 'disabled' in this.attrs) return; const box = this.localName === 'input' && /checkbox|radio/.test(this.attrs.type ?? this.type ?? ''); if (box) this.checked = !this.checked; const e = new Event0('click', { button: 0 }); this.dispatchEvent(e); if (this.localName === 'button' && (this.attrs.type ?? 'submit') === 'submit' && !e.defaultPrevented) this.closest('form')?.dispatchEvent(new Event0('submit')); }
}
class Input0 extends Element0 { get type() { return this.attrs.type ?? 'text'; } set type(v) { this.attrs.type = v; } get value() { return this.val ?? ''; } set value(v) { this.val = String(v); } get checked() { return !!this.on; } set checked(v) { this.on = v; } }
class Area0 extends Element0 { get value() { return this.val ?? ''; } set value(v) { this.val = String(v); } }
class Option0 extends Element0 { get value() { return this.attrs.value ?? this.textContent; } set value(v) { this.attrs.value = String(v); } }
class Select0 extends Element0 { get options() { return this.querySelectorAll('option'); } get value() { return (this.options.find((o) => o.selected) ?? this.options[0])?.value ?? ''; } set value(v) { this.options.forEach((o) => { o.selected = o.value === String(v); }); } }
class Event0 { constructor(type, o = {}) { Object.assign(this, { type, bubbles: true, cancelable: true, defaultPrevented: false, timeStamp: performance.now(), clientX: 0, clientY: 0, eventPhase: 0 }, o); } preventDefault() { this.defaultPrevented = true; } stopPropagation() { this.stopped = true; } stopImmediatePropagation() { this.stopped = this.still = true; } }
const make = (tag, ns) => new ({ input: Input0, textarea: Area0, select: Select0, option: Option0 }[tag] ?? Element0)(tag, ns);

function world() {
  const doc = new Node0(9), html = make('html'), head = make('head'), body = make('body'), box = make('div'), mem = new Map(), keep = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) }, ears = new Target0();
  Object.assign(doc, { nodeName: '#document', body, head, documentElement: html, activeElement: body, defaultView: globalThis, hidden: false, oninput: null, createElement: (t) => make(t), createElementNS: (ns, t) => make(t, ns), createTextNode: text, createComment: () => Object.assign(new Node0(8), { nodeName: '#comment' }), getElementById: (id) => html.querySelector(`[id="${id}"]`), querySelector: (q) => html.querySelector(q), querySelectorAll: (q) => html.querySelectorAll(q), execCommand: () => true });
  doc.appendChild(html); html.appendChild(head); html.appendChild(body); box.setAttribute('id', 'root'); body.appendChild(box);
  Object.assign(globalThis, { kleegrWide: false, document: doc, window: globalThis, Element: Element0, Document: class {}, HTMLElement: Element0, HTMLButtonElement: class {}, HTMLAnchorElement: class {}, HTMLImageElement: class {}, HTMLIFrameElement: class {}, HTMLSelectElement: Select0, HTMLTextAreaElement: Area0, HTMLInputElement: Input0, SVGElement: class {}, Node: Node0, MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } }, ResizeObserver: class { observe() {} disconnect() {} unobserve() {} }, localStorage: keep, sessionStorage: keep, innerWidth: 1692, innerHeight: 872, getSelection: () => null, CSS: { escape: (x) => x }, getComputedStyle: () => ({ visibility: 'hidden', fontSize: '12px', letterSpacing: '0' }), ...(globalThis.location ? {} : { location: { get pathname() { return String(globalThis.at ?? '/').split('?')[0]; }, search: '', hash: '', href: 'http://localhost/', origin: 'http://localhost' } }), scrollTo() {}, requestAnimationFrame: (f) => setTimeout(() => f(performance.now()), 5), cancelAnimationFrame: clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }), hear: (e, c) => ears.hear(e, c), addEventListener: (...a) => ears.addEventListener(...a), removeEventListener: (...a) => ears.removeEventListener(...a), dispatchEvent: (e) => ears.dispatchEvent(e), IS_REACT_ACT_ENVIRONMENT: true });
  return box;
}

/** `more`: { name: '@/file' }, things a check wants out of the same bundle, like in lib/app.mjs. */
export async function page(start, more = {}) {
  const root = resolve(import.meta.dirname, '../..'), out = join(mkdtempSync(join(tmpdir(), 'kleegr-')), 'page.cjs'), box = world();
  const mods = readdirSync(join(root, 'src/modules')).filter((m) => existsSync(join(root, 'src/modules', m, 'commands.ts')));
  await build({
    stdin: { contents: `import React from 'react'; import { createRoot } from 'react-dom/client'; import { act } from 'react-dom/test-utils'; import App from '@/App'; import { useStore } from '@/store/useStore'; import { openIndustry } from '@/store/industry'; import { useShell } from '@/components/shell/useShell'; import { collect } from '@/assistant/commands'; import { Work } from '@/assistant/work';
${mods.map((m, i) => `import * as m${i} from '@/modules/${m}/commands';`).join('\n')}
${Object.entries(more).map(([name, file]) => `import { ${name.split(' as ')[0]} as x_${name.split(' as ').pop()} } from '${file}';`).join('\n')}
module.exports = { ${Object.keys(more).map((k) => `${k.split(' as ').pop()}: x_${k.split(' as ').pop()}, `).join('')}openIndustry: (k, g) => openIndustry(k, g, process.env.SIZE ?? ''), React, createRoot, act, App, useStore, useShell, Work, commands: collect({ ${mods.map((_, i) => `m${i}`).join(', ')} }) };`, resolveDir: root, loader: 'tsx' },
    bundle: true, platform: 'node', format: 'cjs', outfile: out, jsx: 'automatic', logLevel: 'error', alias: { '@': join(root, 'src') }, loader: { '.ttf': 'empty', '.svg': 'dataurl', '.png': 'dataurl', '.webp': 'dataurl', '.css': 'empty' },
    plugins: [{ name: 'as-vite', setup(b) {
      b.onLoad({ filter: /src[\\/]App\.tsx$/ }, async (a) => ({ contents: `${(await readFile(a.path, 'utf8')).replace(/import \{ Assistant \}[^\n]*/, "import { useLocation as Loc, useNavigate as Nav } from 'react-router-dom'; const Assistant = () => { const l = Loc(); (window as any).at = l.pathname + l.search; (window as any).go = Nav(); return null; };")}`.replace(/import\.meta\.env\.VITE_PAGE/g, 'true'), loader: 'tsx' }));
      b.onLoad({ filter: /src[\\/].*\.tsx?$/ }, async (a) => ({ contents: (await readFile(a.path, 'utf8')).replace(/import\.meta\.glob\([^)]*\)/g, '({})').replace(/import\.meta\.env\.VITE_PAGE/g, 'true').replace(/import\.meta\.env\.BASE_URL/g, '"./"').replace(/import\.meta\.env/g, '({})'), loader: a.path.endsWith('x') ? 'tsx' : 'ts' }));
    } }],
  });
  const m0 = await import(pathToFileURL(out).href), away = rmSync(dirname(out), { recursive: true, force: true }), m = m0.default ?? m0, { act } = m, wait = (ms) => new Promise((r) => setTimeout(r, ms)); void away; globalThis.kleegrStart = start; const mistakes = [], loud = console.error; console.error = (...a) => { const t = a.map(String).join(' '); if (!/act\(|test-utils/.test(t) && !(/validateDOMNesting/.test(t) && /<nav> html/.test(t))) mistakes.push(t.slice(0, 300)); };
  await act(async () => { m.createRoot(box).render(m.React.createElement(m.App)); }); await act(async () => { await wait(20); });
  const all = (q) => document.querySelectorAll(q), flat = (s) => s.replace(/\s+/g, ' ').trim(), words = (e) => { const out = [], go = (n) => { if (n.nodeType === 3) out.push(n.nodeValue); else if (!/^(style|script|datalist)$/.test(n.localName ?? '')) { const block = /^(div|p|li|td|th|button|h\d|label|dt|dd|option|span|section|article|svg|text|a|textarea)$/i.test(n.localName ?? ''); if (block) out.push(' '); n.childNodes.forEach(go); if (block) out.push(' '); } }; go(e); return flat(out.join('')); };
  const name = (e) => flat(e.getAttribute('aria-label') ?? words(e));
  const find = (w, near) => { if (/^[\w-]+(\.[\w-]+)+$/.test(w)) return all(`[data-tour="${w}"]`).at(-1); if (/^[a-z]*\[/.test(w)) return all(w).at(-1); const top = near ?? all('[role="dialog"]').filter((d) => d.getAttribute('data-tour') !== 'payments.phone').at(-1), l = (top ? top.querySelectorAll('button,a,label') : all('button,a,label')); return l.find((e) => name(e) === w) ?? l.find((e) => name(e).startsWith(w)) ?? (top ? find0(w) : undefined); };
  const find0 = (w) => all('button,a,label').find((e) => name(e) === w) ?? all('button,a,label').find((e) => name(e).startsWith(w));
  const field = (w) => { if (w?.matches) return w.matches('input,textarea,select') ? w : w.querySelector('input,textarea,select'); if (/^[\w-]+(\.[\w-]+)+$/.test(w)) { const e = find(w); return e?.matches('input,textarea,select') ? e : e?.querySelector('input,textarea,select'); } const own = all('input,textarea,select').filter((e) => e.getAttribute('aria-label') === w); if (own.length) return own.at(-1); const l = all('label').filter((e) => words(e).replace(/ \*/, '').startsWith(w)).at(-1); return l?.querySelector('input,textarea,select'); };
  const need = (e, w) => { if (!e) throw new Error(`"${w}" isn't there. On the page: ${words(document.body).slice(-900)}`); return e; };
  const p = {
    ...m, mistakes, find, field, all, words: (e = document.body) => words(e), at: () => globalThis.at, has: (w) => words(document.body).includes(w),
    press: async (w, near) => { const e = need(typeof w === 'string' ? find(w, near) : w, w); if ('disabled' in e.attrs || e.disabled) throw new Error(`"${w}" can't be pressed`); await act(async () => { e.dispatchEvent(new Event0('mousedown', { button: 0 })); e.click(); }); await act(async () => { await wait(5); }); return e; },
    type: async (w, v) => { const e = need(field(w), w); await act(async () => { e.focus(); }); await act(async () => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, v); e.dispatchEvent(new Event0('input')); }); return e; },
    choose: async (w, v) => { const e = need(field(w), w), o = e.options.find((x) => flat(x.textContent) === v) ?? e.options.find((x) => flat(x.textContent).startsWith(v)); need(o, `${w}: ${v}`); await act(async () => { e.value = o.value; e.dispatchEvent(new Event0('change')); }); return e; },
    /** A box is ticked: a real finger changes it without React's setter seeing it; this does the same. */
    tick: async (w) => { const e = need(field(w), w); await act(async () => { e.on = !e.on; e.dispatchEvent(new Event0('click', { button: 0 })); }); await act(async () => { await wait(5); }); return e; },
    draw: async (w, points) => { const e = need(find(w), w), at = ([x, y]) => ({ clientX: x, clientY: y, pointerId: 7, pointerType: 'touch', button: 0 }); await act(async () => { e.dispatchEvent(new Event0('pointerdown', at(points[0]))); }); for (const q of points.slice(1)) await act(async () => { e.dispatchEvent(new Event0('pointermove', at(q))); }); await act(async () => { e.dispatchEvent(new Event0('pointerup', at(points.at(-1)))); }); },
    /** Something is grabbed and pulled so many points: by the mouse, or by a finger that holds for a moment first. */
    pull: async (w, dx, dy, o = {}) => { const e = need(typeof w === 'string' ? find(w) : w, w), x0 = o.x ?? 20, y0 = o.y ?? 20, at = (k) => ({ clientX: x0 + dx * k, clientY: y0 + dy * k, pointerId: 9, pointerType: o.finger ? 'touch' : 'mouse', button: 0, cancelable: true }), send = (type, k) => act(async () => { (e.isConnected ? e : document.body).dispatchEvent(new Event0(type, at(k))); }); await send('pointerdown', 0); if (o.finger && o.hold !== false) await act(async () => { await wait(260); }); for (const k of [0.3, 0.7, 1]) await send('pointermove', k); if (!o.finger || o.hold !== false) await o.meanwhile?.(); await send('pointerup', 1); await act(async () => { if (e.isConnected && !o.finger) e.dispatchEvent(new Event0('click', at(1))); await wait(70); }); },
    go: async (path) => { await act(async () => { globalThis.go(path); }); await act(async () => { await wait(10); }); }, do: async (f) => { let r; await act(async () => { r = await f(); }); return r; }, wait: async (ms) => { await act(async () => { await wait(ms); }); }, loud: () => { console.error = loud; },
  };
  const none = { point: async () => true, click: async () => true, fill: async () => true, drag: async () => true, ring: async () => true, rest() {} };
  const work = new m.Work({ store: m.useStore.getState, patch: (x) => m.useStore.setState(x), go: (x) => globalThis.go(x), path: () => globalThis.at.split('?')[0], root: () => document.body }, m.commands);
  p.run = async (cmd, args = {}) => { const c = work.commands.get(cmd); if (c && !c.bare) { const r = c.run; c.bare = true; c.run = async (a, x) => { p.point = undefined; const d = await r(a, { ...x, hand: none }); p.point = d.point; return d; }; } return p.do(() => work.run(cmd, args, new AbortController().signal)); }; p.back = () => p.do(() => work.back()); p.commands = m.commands;
  return p;
}
