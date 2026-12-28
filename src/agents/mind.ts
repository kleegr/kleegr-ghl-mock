/**
 * What the others need from the one mind (src/mind): does it lead, what is it doing, and each sentence. It goes over the window: the mind may come later than the page, or not at all, and nobody imports anybody in a circle.
 *   lead()       the mind, while it leads this page. undefined: the old way
 *   state()      'off', 'opens', 'listens', 'thinks', 'talks'. undefined: it doesn't lead
 *   hears(f)     each whole sentence, his and its own, spoken or written, in the second it's there
 */
export interface Said { who: 'he' | 'you'; text: string }
export interface Lead { on: boolean; /** Somebody stands there: say hello. */ someone?(): void; /** Into its head, it says nothing by itself about it. */ note?(w: string): void; said?(f: (w: Said) => void): unknown }
const g = () => globalThis as { klMind?: Lead; klMindNow?(): { state?: string } };
export const lead = (): Lead | undefined => { const m = g().klMind; return m?.on ? m : undefined; };
export const state = (): string | undefined => (lead() ? g().klMindNow?.().state ?? 'off' : undefined);
const ears = new Set<(w: Said) => void>(); let of: Lead | undefined, looks: ReturnType<typeof setInterval> | undefined;
/** It hangs itself onto the mind, as soon as that one is there. */
const binds = (): void => { const m = lead(); if (!m?.said || m === of) return; of = m; m.said(({ who, text }) => ears.forEach((f) => { try { f({ who, text }); } catch (e) { console.warn('mind', e); } })); };
export const hears = (f: (w: Said) => void): (() => void) => { ears.add(f); binds(); looks ??= setInterval(binds, 500); return () => { ears.delete(f); if (!ears.size) { clearInterval(looks); looks = undefined; } }; };
