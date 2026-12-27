/**
 * The demo as a page that can be pressed, without a browser: a very small stand-in for one, just enough for React.
 *   const p = await page('/automations'); await p.press('Create workflow'); await p.type('Search', 'bill'); p.words(); p.store(); await p.run('invoice.make', { ... })
 * NOW=2026-12-25T14:30 node scripts/... = as if it were that moment: things that depend on the hour can be tried at any hour.
 * It knows nothing of sizes and looks. Whether something is nice or covered up has to be seen on a real screen.
 */
import { build } from 'esbuild';
globalThis.kleegrNoTalk = true;      // the pages alone: the talk has its own checks (check-him, check-talks)
import { existsSync, mkdtempSync, readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
if (process.env.NEW) globalThis.kleegrNew = true;      // with the new Tasks and Help desk, see lib/page.mjs

if (process.env.NOW) { const Real = Date, by = +new Real(process.env.NOW) - Real.now(); globalThis.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + by); } static now() { return Real.now() + by; } }; }
class Hearer {
  #l = [];
  addEventListener(type, f, o) { const capture = o === true || !!o?.capture; if (!this.#l.some((x) => x.type === type && x.f === f && x.capture === capture)) this.#l.push({ type, f, capture }); }
  removeEventListener(type, f, o) { const capture = o === true || !!o?.capture; this.#l = this.#l.filter((x) => !(x.type === type && x.f === f && x.capture === capture)); }
  tell(e, capture) { for (const x of [...this.#l]) if (x.type === e.type && x.capture === capture && !e.stopped) { e.currentTarget = this; (typeof x.f === 'function' ? x.f : x.f.handleEvent).call(this, e); } }
}
class Node extends Hearer {
  constructor(type) { super(); this.nodeType = type; this.childNodes = []; this.parentNode = null; }
  get ownerDocument() { return globalThis.document; }
  get firstChild() { return this.childNodes[0] ?? null; } get lastChild() { return this.childNodes[this.childNodes.length - 1] ?? null; }
  get nextSibling() { const l = this.parentNode?.childNodes ?? []; return l[l.indexOf(this) + 1] ?? null; } get previousSibling() { const l = this.parentNode?.childNodes ?? []; return l[l.indexOf(this) - 1] ?? null; }
  get parentElement() { return this.parentNode?.nodeType === 1 ? this.parentNode : null; }
  get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return n === document; }
  insertBefore(n, before) { n.parentNode?.removeChild(n); const i = before ? this.childNodes.indexOf(before) : -1; if (i < 0) this.childNodes.push(n); else this.childNodes.splice(i, 0, n); n.parentNode = this; return n; }
  appendChild(n) { return this.insertBefore(n, null); } append(...l) { l.forEach((n) => this.appendChild(n)); }
  removeChild(n) { this.childNodes = this.childNodes.filter((x) => x !== n); n.parentNode = null; return n; } remove() { this.parentNode?.removeChild(this); }
  contains(n) { while (n) { if (n === this) return true; n = n.parentNode; } return false; }
  get textContent() { return this.nodeType === 3 ? this.data : this.childNodes.map((x) => x.textContent).join(''); }
  set textContent(v) { if (this.nodeType === 3) { this.data = String(v); return; } this.childNodes.forEach((x) => { x.parentNode = null; }); this.childNodes = []; if (v !== '' && v != null) this.appendChild(document.createTextNode(v)); }
  get nodeValue() { return this.nodeType === 3 ? this.data : null; } set nodeValue(v) { this.data = String(v); }
  getRootNode() { return document; }
}
const one = (e, s) => { const m = s.match(/^([a-z][\w-]*)?((?:#[\w-]+|\.[\w-]+|\[[^\]]+\])*)$/i); if (!m) return false; if (m[1] && e.localName !== m[1].toLowerCase()) return false; return [...(m[2] || '').matchAll(/#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:=["']?([^"'\]]*)["']?)?\]/g)].every(([, id, cl, at, v]) => (id ? e.id === id : cl ? (e.getAttribute('class') ?? '').split(' ').includes(cl) : v === undefined ? e.hasAttribute(at) : e.getAttribute(at) === v)); };
class HTMLElement extends Node {
  constructor(tag, ns = 'http://www.w3.org/1999/xhtml') { super(1); this.localName = tag.toLowerCase(); this.tagName = this.nodeName = ns.includes('svg') ? tag : tag.toUpperCase(); this.namespaceURI = ns; this.attrs = new Map(); this.style = { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } }; this.dataset = {}; this.scrollTop = 0; }
  setAttribute(k, v) { this.attrs.set(k, String(v)); } getAttribute(k) { return this.attrs.get(k) ?? null; } toggleAttribute(k, on = !this.hasAttribute(k)) { if (on) this.setAttribute(k, ""); else this.removeAttribute(k); return on; } hasAttribute(k) { return this.attrs.has(k); } removeAttribute(k) { this.attrs.delete(k); } setAttributeNS(_, k, v) { this.setAttribute(k, v); }
  get id() { return this.getAttribute('id') ?? ''; } set id(v) { this.setAttribute('id', v); } get className() { return this.getAttribute('class') ?? ''; } set className(v) { this.setAttribute('class', v); }
  get classList() { const e = this, l = () => (e.getAttribute('class') ?? '').split(/\s+/).filter(Boolean); return { add: (...c) => e.setAttribute('class', [...new Set([...l(), ...c])].join(' ')), remove: (...c) => e.setAttribute('class', l().filter((x) => !c.includes(x)).join(' ')), contains: (c) => l().includes(c), toggle: () => {} }; }
  get children() { return this.childNodes.filter((x) => x.nodeType === 1); } get innerText() { return this.textContent; } get innerHTML() { return ''; } set innerHTML(v) { this.textContent = v; }
  matches(s) { return s.split(',').some((part) => { const l = part.trim().split(/\s+/); if (!one(this, l[l.length - 1])) return false; let n = this.parentElement; for (let i = l.length - 2; i >= 0; i--) { while (n && !one(n, l[i])) n = n.parentElement; if (!n) return false; n = n.parentElement; } return true; }); }
  closest(s) { let n = this; while (n && n.nodeType === 1) { if (n.matches(s)) return n; n = n.parentNode; } return null; }
  querySelectorAll(s) { const out = [], go = (n) => n.children.forEach((x) => { if (x.matches(s)) out.push(x); go(x); }); go(this); return out; } querySelector(s) { return this.querySelectorAll(s)[0] ?? null; }
  getBoundingClientRect() { return { x: 0, y: 0, top: 0, left: 0, width: 1000, height: 800, right: 1000, bottom: 800 }; } get clientWidth() { return 1000; } get clientHeight() { return 800; } get offsetWidth() { return 1400; } get offsetHeight() { return 800; }
  focus() { const was = document.activeElement; if (was === this) return; document.activeElement = this; if (was && was !== document.body) fire(was, 'focusout'); fire(this, 'focusin'); } blur() { document.activeElement = document.body; fire(this, 'focusout'); } click() { fire(this, 'click'); }
  scrollIntoView() {} setPointerCapture() {} releasePointerCapture() {} scrollTo() {} setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; } getContext() { return null; } animate() { return { cancel() {}, finished: Promise.resolve() }; }
}
class Field extends HTMLElement { get value() { return this._v ?? this.getAttribute('value') ?? ''; } set value(v) { this._v = String(v); } get checked() { return !!this._c; } set checked(v) { this._c = !!v; } get type() { return this.getAttribute('type') ?? 'text'; } set type(v) { this.setAttribute('type', v); } get defaultValue() { return this._d ?? ''; } set defaultValue(v) { this._d = String(v); if (this._v === undefined) this._v = String(v); } get name() { return this.getAttribute('name') ?? ''; } set name(v) { this.setAttribute('name', v); } }
class Choice extends HTMLElement { get options() { return this.querySelectorAll('option'); } get value() { return (this.options.find((o) => o.selected) ?? this.options[0])?.value ?? ''; } set value(v) { this.options.forEach((o) => { o.selected = o.value === String(v); }); } }
class Option extends HTMLElement { get value() { return this.getAttribute('value') ?? this.textContent; } set value(v) { this.setAttribute('value', v); } }
class Text extends Node { constructor(v) { super(3); this.data = String(v); this.nodeName = '#text'; } }
const make = (tag, ns) => new ({ input: Field, textarea: Field, select: Choice, option: Option }[tag.toLowerCase()] ?? HTMLElement)(tag, ns);

/** Tells everybody on the way, first down, then up, as a browser does. */
export function fire(target, type, more = {}) {
  const e = { type, target, bubbles: true, cancelable: true, button: 0, pointerId: 1, clientX: 0, clientY: 0, timeStamp: performance.now(), stopped: false, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopPropagation() { this.stopped = true; }, stopImmediatePropagation() { this.stopped = true; }, composedPath: () => way, getModifierState: () => false, ...more }, way = []; let n = target; while (n) { way.push(n); n = n.parentNode; } way.push(globalThis.win);
  globalThis.event = e; for (const x of [...way].reverse()) x.tell(e, true); for (const x of way) x.tell(e, false); globalThis.event = undefined; return e;
}

export async function page(path = '/') {
  const root = resolve(import.meta.dirname, '../..'), out = join(mkdtempSync(join(tmpdir(), 'kleegr-page-')), 'page.cjs'), mods = [...readdirSync(join(root, 'src/modules')), '../people', '../parts'].filter((x) => existsSync(join(root, 'src/modules', x, 'commands.ts')));
  await build({
    stdin: { contents: "import React from 'react'; import { createRoot } from 'react-dom/client'; import { flushSync } from 'react-dom'; import App from '@/App'; import { useStore } from '@/store/useStore'; import { collect } from '@/assistant/commands'; import { Work } from '@/assistant/work';" + mods.map((x, i) => `import * as m${i} from '@/modules/${x}/commands';`).join('') + `module.exports = { React, createRoot, flushSync, App, useStore, Work, commands: collect({ ${mods.map((_, i) => `m${i}`).join(', ')} }) };`, resolveDir: root, loader: 'tsx' }, bundle: true, platform: 'node', format: 'cjs', outfile: out, jsx: 'automatic', logLevel: 'error', alias: { '@': join(root, 'src') }, loader: { '.ttf': 'empty', '.svg': 'dataurl', '.png': 'dataurl', '.webp': 'dataurl', '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [{ name: 'as-vite', setup(b) { b.onLoad({ filter: /src[\\/].*\.tsx?$/ }, async (a) => ({ contents: (a.path.endsWith('App.tsx') ? (await readFile(a.path, 'utf8')).replace('<Assistant />', '<Assistant /><Outside />') + `\nimport { useLocation, useNavigate } from 'react-router-dom'; function Outside() { const w = globalThis as any; w.kleegrGo = useNavigate(); w.kleegrPath = useLocation().pathname; return null; }` : await readFile(a.path, 'utf8')).replace(/import\.meta\.glob\([^)]*\)/g, '({})').replace(/import\.meta\.env\.VITE_PAGE/g, 'true').replace(/import\.meta\.env\.BASE_URL/g, '"./"').replace(/import\.meta\.env/g, '({})'), loader: a.path.endsWith('x') ? 'tsx' : 'ts' })); } }],
  });
  const mem = new Map(), keep = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) }, doc = new Node(9), html = make('html'), body = make('body'), at = make('div');
  Object.assign(doc, { nodeName: '#document', oninput: null, onchange: null, documentElement: html, body, head: make('head'), activeElement: body, createElement: (t) => make(t), createElementNS: (ns, t) => make(t, ns), createTextNode: (v) => new Text(v), createTreeWalker: () => ({ nextNode: () => null }), getElementById: (id) => html.querySelectorAll('[id]').find((e) => e.id === id) ?? null, querySelector: (s) => html.querySelector(s), querySelectorAll: (s) => html.querySelectorAll(s) }); doc.defaultView = globalThis;
  doc.appendChild(html); html.appendChild(doc.head); html.appendChild(body); at.id = 'root'; body.appendChild(at); const win = new Hearer();
  class Watch { observe() {} disconnect() {} unobserve() {} takeRecords() { return []; } }
  Object.assign(globalThis, { kleegrWide: false, document: doc, win, window: globalThis, HTMLElement, HTMLIFrameElement: class {}, Element: HTMLElement, Node, ResizeObserver: Watch, IntersectionObserver: Watch, MutationObserver: Watch, localStorage: keep, sessionStorage: keep, innerWidth: 1400, innerHeight: 900, requestAnimationFrame: (f) => setTimeout(() => f(performance.now()), 0), cancelAnimationFrame: clearTimeout, getSelection: () => ({ anchorNode: null, focusNode: null, anchorOffset: 0, focusOffset: 0, rangeCount: 0, removeAllRanges() {}, addRange() {} }), getComputedStyle: () => ({ getPropertyValue: () => '' }), matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }), addEventListener: win.addEventListener.bind(win), removeEventListener: win.removeEventListener.bind(win), dispatchEvent() {}, CSS: { escape: (x) => x }, location: { hash: '', href: 'http://localhost/', pathname: '/', search: '', origin: 'http://localhost' }, fetch: async () => ({ ok: false, status: 404, json: async () => ({}), text: async () => '' }), kleegrStart: path });
  const slow = globalThis.setTimeout; const wrong = []; const loud = console.error; console.error = (...a) => { wrong.push(a.map(String).join(' ').split('\n')[0]); };
  const m = (await import(pathToFileURL(out).href)).default, wait = (ms = 0) => new Promise((r) => slow(r, ms)); m.createRoot(at).render(m.React.createElement(m.App)); await wait(30);
  const none = { point: async () => true, click: async () => true, fill: async () => true, drag: async () => true, ring: async () => true, rest() {} }, work = new m.Work({ store: m.useStore.getState, patch: (x) => m.useStore.setState(x), go: (to) => globalThis.kleegrGo(to), path: () => globalThis.kleegrPath, root: () => at }, m.commands.map((c) => ({ ...c, run: async (a, x) => ({ did: (await c.run(a, { ...x, hand: none })).did }) })));
  const said = (e) => (e.getAttribute('aria-label') || e.textContent).replace(/\s+/g, ' ').trim(), shown = (e) => !e.closest('[hidden]');
  /** A button, a row or a mark: by its words, its label or [data-tour=...]. The last one that fits lies on top. */
  const find = (what, inside = body) => { if (typeof what !== 'string') return what; if (/^[[#]/.test(what)) return inside.querySelectorAll(what).at(-1); const l = inside.querySelectorAll('button, a, [role=button], [role=tab], label, tr, li').filter(shown); return l.filter((e) => said(e) === what).at(-1) ?? l.filter((e) => e.textContent.replace(/\s+/g, ' ').trim() === what).at(-1) ?? l.filter((e) => e.localName === 'button' && (said(e).startsWith(what) || e.textContent.includes(what))).at(-1) ?? l.filter((e) => said(e).includes(what)).at(-1); };
  const api = {
    store: () => m.useStore.getState(), useStore: m.useStore, commands: m.commands, wait, wrong, find, body, fire,
    async press(what, inside) { const e = find(what, inside); if (!e) throw new Error(`nothing to press: ${what}`); if (e.hasAttribute('disabled')) throw new Error(`can't be pressed now: ${what}`); fire(e, 'pointerdown'); fire(e, 'mousedown'); fire(e, 'pointerup'); fire(e, 'mouseup'); if (e.isConnected) { const c = fire(e, 'click'); if (e.localName === 'button' && e.getAttribute('type') === 'submit' && !c.defaultPrevented) { const f = e.closest('form'); if (f) fire(f, 'submit'); } } await wait(8); },
    async type(label, value) { const l = body.querySelectorAll('label').filter((x) => x.textContent.replace(/\s+/g, ' ').trim().startsWith(label)).at(-1), e = (l && (l.getAttribute('for') ? document.getElementById(l.getAttribute('for')) : l.querySelector('input, textarea, select'))) ?? body.querySelectorAll('input, textarea, select').filter((x) => x.getAttribute('aria-label') === label).at(-1); if (!e) throw new Error(`no field: ${label}`); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, value); fire(e, e.localName === 'select' ? 'change' : 'input'); await wait(8); return e; },
    async key(key, on = document.activeElement) { fire(on, 'keydown', { key }); await wait(8); },
    /** A command of the talking assistant, on this very page. */
    run: async (name, args = {}) => { const r = await work.run(name, args, new AbortController().signal); await wait(20); return r; },
    words: (what) => { const e = what ? find(what) : body, go = (n) => (n.nodeType === 3 ? n.data : `${n.childNodes.map(go).join('')}${/^(span|b|i|a|em)$/.test(n.localName) ? '' : ' '}`); return e ? go(e).replace(/\s+/g, ' ').trim() : ''; },
    /** Everything that waits, waits that much shorter. */
    hurry: (n) => { globalThis.setTimeout = (f, ms = 0, ...a) => slow(f, ms / n, ...a); },
    quiet: () => { console.error = loud; },
  };
  return api;
}
