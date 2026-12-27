/**
 * Our own keyboard writes into any field of the page the way a real key does: the page gets the key, the field changes where the cursor stands,
 * the page hears about it, the key goes up again. So everything that listens to typing works, also what only looks at Enter or Delete.
 */
export type Field = HTMLInputElement | HTMLTextAreaElement | HTMLElement;
export type Kind = 'text' | 'phone' | 'number' | 'email';
const WORDS = /^(text|search|url|tel|email|password|number|)$/i;
const isBox = (e: Field): e is HTMLInputElement | HTMLTextAreaElement => e.localName === 'input' || e.localName === 'textarea';

/** The field a finger is on, or null. Dates, times, choices and files keep what the browser has for them. The sign-up page has its own keys. */
export function fieldOf(t: EventTarget | null): Field | null {
  const e = t && 'closest' in t ? (t as Element).closest<HTMLElement>('input,textarea,[contenteditable]') : null; if (!e) return null;
  if (e.localName === 'input' && !WORDS.test(e.getAttribute('type') ?? '')) return null; if (isBox(e) ? e.disabled || e.readOnly : e.getAttribute('contenteditable') === 'false') return null;
  /* the phone has its own keys: no second keyboard over them, and none of the machine's either */ if (e.closest('[data-tour="topbar.dialer"]')?.querySelector('[data-tour="phone.callButton"]')) { e.setAttribute('inputmode', 'none'); return null; }
  return e.closest('[data-tour="close.page"]') && !e.closest('.ak-send') ? null : e;
}
export function kindOf(e: Field, mode = e.getAttribute('inputmode') ?? ''): Kind {
  const t = (e.getAttribute('type') ?? '').toLowerCase(); if (t === 'tel' || mode === 'tel') return 'phone'; if (t === 'number' || mode === 'numeric' || mode === 'decimal') return 'number'; return t === 'email' || mode === 'email' ? 'email' : 'text';
}
/** What the field is called, for the line above the keys. */
export function nameOf(e: Field): string {
  const l = isBox(e) ? e.labels?.[0] : null, own = l ? [...l.childNodes].filter((n) => n.nodeType === 3 || (n.nodeType === 1 && !(n as Element).querySelector?.('input,textarea,select') && !/^(input|textarea|select)$/.test((n as Element).localName))).map((n) => n.textContent ?? '').join(' ') : '';
  return (e.getAttribute('aria-label') || own || e.getAttribute('placeholder') || '').replace(/[*\s]+/g, ' ').trim().slice(0, 60);
}

/** A number that isn't finished ("12.") can't stand in a number field: until it is, it waits here. */
const draft = new WeakMap<Field, string>();
const isNumber = (e: Field) => e.localName === 'input' && (e.getAttribute('type') ?? '').toLowerCase() === 'number';
export function textOf(e: Field): string { if (!isBox(e)) return (e.innerText ?? e.textContent ?? '').replace(/\n$/, ''); const d = draft.get(e); return d !== undefined && (d === e.value || (e.value ? Number(d) === Number(e.value) : /^-?\.?$/.test(d))) ? d : e.value; }
/** Where the cursor stands, from and to. Some fields don't tell (numbers, emails): then it's the end, or all of it when all of it is marked. */
export function cursor(e: Field): [number, number] {
  if (!isBox(e)) return [textOf(e).length, textOf(e).length]; const n = textOf(e).length;
  try { const a = e.selectionStart, b = e.selectionEnd; if (typeof a === 'number' && typeof b === 'number') return [Math.min(a, n), Math.min(b, n)]; } catch { /* doesn't tell */ }
  const m = typeof getSelection === 'function' ? String(getSelection() ?? '') : ''; return m && m === e.value ? [0, n] : [n, n];
}
function put(e: HTMLInputElement | HTMLTextAreaElement, words: string, at: number, how: string, data: string | null): void {
  const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e) as object, 'value')?.set, number = isNumber(e); let v = words;
  if (number) { draft.set(e, words); v = words.replace(/\.$/, '').replace(/^-$/, ''); }
  if (set) set.call(e, v); else e.value = v; if (!number) try { e.setSelectionRange(at, at); } catch { /* doesn't have one */ }
  e.dispatchEvent(new InputEvent('input', { bubbles: true, data, inputType: how }));
  if (!number && e.value === words) try { e.setSelectionRange(at, at); } catch { /* the same */ }
}
const NAMES: Record<string, string> = { del: 'Backspace', enter: 'Enter' };
function key(e: Field, kind: 'keydown' | 'keyup', k: string): boolean {
  const name = NAMES[k] ?? k, code = k === 'enter' ? 13 : k === 'del' ? 8 : name.toUpperCase().charCodeAt(0); return e.dispatchEvent(new KeyboardEvent(kind, { key: name, code: NAMES[k] ?? '', keyCode: code, which: code, bubbles: true, cancelable: true } as KeyboardEventInit));
}

/** One key: a letter (or a few, ".com"), "del" or "enter". What the page takes for something of its own does nothing else. */
export function press(e: Field, k: string): void {
  if (document.activeElement !== e) e.focus({ preventScroll: true });
  const free = key(e, 'keydown', k.length > 1 && !NAMES[k] ? k[0] : k);
  if (free && e.isConnected) { if (k === 'enter') enter(e); else change(e, k); }
  if (e.isConnected) key(e, 'keyup', k.length > 1 && !NAMES[k] ? k[0] : k);
}
function change(e: Field, k: string): void {
  if (!isBox(e)) { document.execCommand(k === 'del' ? 'delete' : 'insertText', false, k === 'del' ? undefined : k); return; }
  const was = textOf(e), [a, b] = cursor(e);
  if (k === 'del') { const from = a === b ? Math.max(0, a - (/[\uDC00-\uDFFF]/.test(was[a - 1] ?? '') ? 2 : 1)) : a; if (from === b) return; put(e, was.slice(0, from) + was.slice(b), from, 'deleteContentBackward', null); return; }
  const now = was.slice(0, a) + k + was.slice(b); if (e.maxLength > 0 && now.length > e.maxLength) return; if (isNumber(e) && !/^-?\d*\.?\d*$/.test(now)) return;
  put(e, now, a + k.length, 'insertText', k);
}
/** What Enter does by itself: a new line in a big field, else the form's own button. */
function enter(e: Field): void {
  if (!isBox(e)) { document.execCommand('insertParagraph'); return; } if (e.localName === 'textarea') { change(e, '\n'); return; }
  const f = (e as HTMLInputElement).form ?? e.closest('form'); if (!f) return;
  const b = [...f.querySelectorAll<HTMLButtonElement>('button,input')].find((x) => (x.localName === 'button' ? (x.getAttribute('type') ?? 'submit') === 'submit' : x.getAttribute('type') === 'submit')); if (b) { if (!b.disabled) b.click(); } else f.requestSubmit?.();
}
