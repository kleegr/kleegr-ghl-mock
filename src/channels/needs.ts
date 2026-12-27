/**
 * A press on a button that's switched off isn't nothing: what's still missing shows itself. The first empty box beside it gets the cursor and lights up for a moment; says a line on the page why
 * it doesn't go (`data-missing`), that one comes into sight; is there neither, the button gives a small shake. No words, nothing opens. For every page, once, and only for a real finger. `node scripts/check-needs.mjs`.
 */
const EDGE = 'form,[role="dialog"],[role="menu"],main,body', BOX = 'textarea,input:not([type]),input[type="text"],input[type="search"],input[type="email"],input[type="tel"],input[type="number"],input[type="url"],[contenteditable="true"]';
const off = (e: Element) => (e as HTMLButtonElement).disabled || e.hasAttribute('disabled') || e.getAttribute('aria-disabled') === 'true', seen = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
const empty = (e: Element) => !off(e) && !(e as HTMLInputElement).readOnly && !(('value' in e ? (e as HTMLInputElement).value : e.textContent) ?? '').trim();
/** The box he still has to fill before this button goes, the nearest one. */
export function missing(button: Element): HTMLElement | undefined { for (let near = button.parentElement; near; near = near.parentElement) { const l = [...near.querySelectorAll<HTMLElement>(BOX)].filter((e) => empty(e) && seen(e) && !/search/i.test(`${e.getAttribute('aria-label') ?? ''} ${e.getAttribute('placeholder') ?? ''}`)); if (l.length) return l[0]; if (near.matches(EDGE)) return undefined; } return undefined; }
export function shows(button: Element): 'box' | 'line' | 'button' {
  const e = missing(button), why = e ? null : [...document.querySelectorAll<HTMLElement>('[data-missing]')].find(seen), lit = (x: Element, how: string) => { x.classList.remove(how); void (x as HTMLElement).offsetWidth; x.classList.add(how); setTimeout(() => x.classList.remove(how), 900); };
  if (e) { e.focus(); lit(e, 'kl-missing'); return 'box'; } if (why) { why.scrollIntoView({ block: 'center', behavior: 'smooth' }); lit(why, 'kl-missing'); return 'line'; } lit(button, 'kl-notyet'); return 'button';
}
export const NEEDS_CSS = '@keyframes kl-missing{0%,60%{box-shadow:0 0 0 3px rgba(21,94,239,.35)}100%{box-shadow:0 0 0 3px rgba(21,94,239,0)}}.kl-missing{animation:kl-missing .9s ease-out;border-radius:8px}@keyframes kl-notyet{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}.kl-notyet{animation:kl-notyet .16s 2}';
export function startNeeds(): () => void {
  const f = (e: PointerEvent) => { const b = (e.target as Element | null)?.closest?.('button,[role="button"]'); if (e.isTrusted !== false && b && off(b)) { e.preventDefault(); setTimeout(() => shows(b), 0); } };
  window.addEventListener('pointerup', f, true); return () => window.removeEventListener('pointerup', f, true);
}
