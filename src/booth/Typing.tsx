/**
 * On the tall screen: a finger on any field in Kleegr, or on the line to the AI, and our keyboard comes up in the bottom part, right at his hand.
 * It covers nothing of the page. The machine's own keyboard (Android, Windows) never comes (inputmode="none" on the field while it's ours). With a mouse, or as soon as
 * somebody uses a real keyboard, it stays away. The sign-up page brings its own (modules/close), out of the same keys.
 */
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import type { Talk } from '@/assistant/talk';
import { framed, useFrame } from '@/frame/parts';
import { Place } from '@/frame/Place';
import { useShow } from '@/show/player';
import { useStore } from '@/store/useStore';
import { byFinger } from './flag';
import { cx } from '@/utils';
import { Pad } from './Keys';
import { cursor, fieldOf, kindOf, nameOf, press, textOf, type Field, type Kind } from './write';

interface Now { field: Field | null; kind: Kind; name: string; words: string; at: number }
const none: Now = { field: null, kind: 'text', name: '', words: '', at: 0 };
export const useTyping = create<Now>(() => none);
const set = useTyping.setState, get = useTyping.getState;
const talk = () => (window as unknown as { klTalk?: Talk }).klTalk, toAi = (e: Field) => !!e.closest('#kl-ai'), /** Enter sends it, and then the keys go down: to the AI, and what he says on a call. */ sends = (e: Field) => !!e.closest('#kl-ai,.kl-says,.q-write,.ak-send'), /** The line to Kleegr stands right over the keys (versions/quiet/room.ts): his words aren't shown a second time. */ below = (e: Field) => !!e.closest('.q-write');

/** What the field said about its keys before it became ours. */
const was = new WeakMap<Field, string | null>();
/** Before the browser looks at the field: no keyboard of the machine for this one. */
function mine(e: Field): void { if (!was.has(e)) was.set(e, e.getAttribute('inputmode')); e.setAttribute('inputmode', 'none'); e.setAttribute('autocomplete', 'off'); /* no list of old names over the page */ }
function back(e: Field): void { if (!was.has(e)) return; const m = was.get(e); was.delete(e); if (m === null || m === undefined) e.removeAttribute('inputmode'); else e.setAttribute('inputmode', m); }
function open(e: Field): void { const old = get().field; if (old === e) { look(); return; } if (old) back(old); mine(e); set({ field: e, kind: kindOf(e, was.get(e) ?? ''), name: toAi(e) ? 'Write to your AI' : nameOf(e) }); look(); }
export function shut(): void { const e = get().field; if (!e) return; back(e); set(none); }
function look(): void { const e = get().field; if (!e) return; const words = e.getAttribute('type') === 'password' ? '•'.repeat(textOf(e).length) : textOf(e), at = cursor(e)[1]; if (words !== get().words || at !== get().at) set({ words, at }); }

function type(k: string): void {
  const e = get().field; if (!e) return; if (!e.isConnected) { shut(); return; } const ai = toAi(e), t = talk(); press(e, k);
  if (ai) t?.here(); else t?.goesOn('keydown'); // he's writing: the AI waits until he's done
  if (k === 'enter' && sends(e)) { e.blur(); shut(); return; } look();
}

/** He presses Done twice, as people do: the keys are gone after the first, and the second mustn't hit what lay behind them (it closed the window with everything he had written). So their place stays taken for half a second more. */
function shield(k: HTMLElement | null): void { if (!k?.parentElement) return; const c = k.cloneNode(false) as HTMLElement; c.style.minHeight = `${k.offsetHeight}px`; c.style.opacity = '0'; c.setAttribute('aria-hidden', 'true'); c.setAttribute('data-shield', ''); k.parentElement.append(c); setTimeout(() => c.remove(), 500); }

const active = () => fieldOf(document.activeElement);
/** The last few letters before the cursor, and what stands behind it: the line above the keys is only that long. */
const piece = (s: string, at: number) => { const a = s.slice(0, at).split('\n').pop() ?? '', b = s.slice(at).split('\n')[0]; return [a.length > 44 ? `…${a.slice(-43)}` : a, b.slice(0, 24)]; };

export function Typing() {
  const on = useFrame((s) => s.on), { field, kind, name, words, at } = useTyping(), [big, setBig] = useState(true), [signs, setSigns] = useState(false), finger = useRef(-1e9);
  useEffect(() => {
    if (!on) { shut(); return; } const plays = () => useShow.getState().mode !== 'off'; let wait: ReturnType<typeof setTimeout> | undefined;
    /** Where did the focus go? Another field: the keys go along. Nowhere: they go down. */
    const after = (ms: number) => { clearTimeout(wait); wait = setTimeout(() => { const e = active(); if (e && (get().field || performance.now() - finger.current < 900)) open(e); else if (!e) shut(); }, ms); };
    const down = (e: PointerEvent) => { if (plays()) return; const t = e.target instanceof Element ? e.target : null; if (t?.closest('.fr-keys')) return; if (!byFinger(e)) { finger.current = -1e9; shut(); return; } finger.current = performance.now(); const f = fieldOf(t); if (f) mine(f); };
    const up = (e: PointerEvent) => { if (plays() || !byFinger(e)) return; const t = e.target instanceof Element ? e.target : null; if (t?.closest('.fr-keys')) return; finger.current = performance.now(); after(90); };
    const focus = (e: FocusEvent) => { const f = fieldOf(e.target); if (f && performance.now() - finger.current < 900) { mine(f); after(30); } }, blur = () => after(130);
    /** A finger between two keys, or beside them: the field stays his, else the keys would go down in the middle of a word. */
    const beside = (e: MouseEvent) => { if ((e.target as HTMLElement | null)?.closest?.('.fr-keys')) e.preventDefault(); };
    const real = (e: KeyboardEvent) => { if (e.isTrusted && !/^(Shift|Control|Alt|Meta|F\d+)$/.test(e.key)) { finger.current = -1e9; shut(); } };
    const l: [string, (e: never) => void][] = [['pointerdown', down], ['pointerup', up], ['focusin', focus], ['focusout', blur], ['keydown', real], ['mousedown', beside]]; l.forEach(([n, f]) => addEventListener(n, f as EventListener, true));
    const t = setInterval(() => { const e = get().field; if (!e) return; if (!e.isConnected || !framed()) shut(); else look(); }, 400), s = useShow.subscribe((x) => { if (x.mode !== 'off') shut(); }), v = useStore.subscribe((x, y) => { if (x.visitor !== y.visitor) shut(); });
    return () => { l.forEach(([n, f]) => removeEventListener(n, f as EventListener, true)); clearInterval(t); clearTimeout(wait); s(); v(); shut(); };
  }, [on]);
  useEffect(() => { setSigns(false); }, [field]);
  useEffect(() => { setBig(kind === 'text' && (!words.slice(0, at).trim() || /[.?!]\s$/.test(words.slice(0, at)) || words[at - 1] === '\n')); }, [field, kind, words, at]);
  if (!on || !field) return null; const [a, b] = piece(words, at), done = () => { shield(document.querySelector<HTMLElement>('.fr-keys:not([data-shield])')); field.blur(); shut(); };
  return (
    <Place part="low" className={cx('fr-keys', below(field) && 'fr-under')}>
      {/* data-pop: a list under the field stays open while he writes */}
      <div data-pop className="flex flex-col gap-5"><div className="fr-now"><p>{name || 'Write'}<b data-private>{a}<i className="fr-caret" />{b}</b></p><button type="button" data-tour="keys.done" onMouseDown={(e) => e.preventDefault()} onClick={done} className="inline-flex h-16 items-center justify-center rounded-2xl border-2 border-[#ded3f5] bg-white px-7 text-lg font-semibold text-[#3b2a63]">Done</button></div>
      <div style={{ zoom: 1.18 }}><Pad tour="keys.pad" kind={kind} words={words} big={big} signs={signs} enter={sends(field) ? 'Send' : 'Enter'} onKey={(k) => { type(k); setBig(false); }} onDel={() => type('del')} onEnter={() => type('enter')} onBig={() => setBig((x) => !x)} onSigns={() => setSigns((x) => !x)} /></div></div>
    </Place>);
}
