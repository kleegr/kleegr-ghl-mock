/**
 * OUT SINCE DEC 27, 8:46 PM, wherever the mind leads (Chaim: "The main system should always be in the center, nothing else, just the main system. I don't want to see a new system. I want to see our own system"). Every business sees the same real
 * Kleegr: its own menu, its own pages, its own colors. Everything below does nothing then; only the old way (`?old`) still has it.
 *
 * THE SMALL, CLEAN KLEEGR (Chaim, Dec 27, 9:02 AM: "The system needs to showcase a minimalistic system. By default it shouldn't show more things than it needs"). The moment his business is known the big menu goes away
 * and only a few lines stay; every piece that's built for him brings its own line. Everything in it is bigger then (versions/quiet/room.ts). "All of Kleegr" at the foot shows the whole menu, and from there one comes back.
 *   small.only([])   all of Kleegr goes by, line after line     small.only(paths)   his own, exactly these    small.add(path)   one more, it lights up    small.out(path)   he doesn't need it    small.whole(on)
 */
import './small.css';
import { create } from 'zustand';
import { place } from '@/frame/parts';
import { useStore } from '@/store/useStore';
import { MIND } from '@/mind/on';

const NONE: string[] = [];
export const useSmall = create<{ /** His own small menu. null: nobody told his business yet. */ lines: string[] | null; /** He looks at all of Kleegr for a moment. */ whole: boolean; /** Just came in. */ fresh: string; /** It's his own now: his name, his color, his menu, his first page (agents/home). Before that all of Kleegr goes by, and it looks like Kleegr (Chaim, Dec 27, 3:24 PM). */ own: boolean; /** Boards and automations that aren't built for him (yet): the lists don't show them (BUILDER). */ hides: string[]; /** Which columns of his own lists stand there, by their names: the ones that are spoken of (acts/build/up.ts). */ cols: Record<string, string[]> }>()(() => ({ lines: null, whole: false, fresh: '', own: false, hides: [], cols: {} }));
/** What the lists of his small Kleegr leave out. */ export const useHides = (): string[] => useSmall((s) => (s.lines && !s.whole ? s.hides : NONE));
/** What a list of his small Kleegr shows: its name first, then what's spoken of, then the others in their order, so many as fit on the tall glass, big enough to read. All of Kleegr shows all of them, and so does a line he opens. */
export const useFew = <F extends { id: string; name: string }>(list: string, fields: F[]): F[] => { const on = useSmall((s) => !!s.lines && !s.whole), names = useSmall((s) => s.cols[list]) ?? NONE; if (!on) return fields; const said = names.flatMap((n) => fields.filter((f, i) => i && f.name === n)).slice(0, 5); return [...new Set([fields[0], ...said, ...fields])].slice(0, Math.max(5, said.length + 1)); };
/** Which of these a sentence speaks of, in its order: "the price, the changes, what's paid, what it cost you, and what you keep". */
export const saidIn = (say: string, names: string[]): string[] => { const w = say.toLowerCase(), at = (n: string) => Math.min(...(n.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((x) => !/^(?:until|what|with|from|when|where|should|last|this|that|together|weeks?|more|than|before)$/.test(x)).map((x) => { const i = w.search(new RegExp(`\\b${x.replace(/(?:ed|es|s)$/, '')}`)); return i < 0 ? Infinity : i; }), Infinity); return names.map((n) => ({ n, i: at(n) })).filter((x) => x.i < Infinity).sort((x, y) => x.i - y.i).map((x) => x.n); };
const set = useSmall.setState, get = useSmall.getState, bare = (p: string) => p.split(/[?#]/)[0].replace(/\/$/, '') || '/', again = () => { if (typeof document !== 'undefined') document.documentElement?.classList?.toggle('kl-small', isSmall() || calm.on); place(); if (typeof dispatchEvent === 'function') dispatchEvent(new Event('resize')); };
/** Nobody is there, and Kleegr plays under the big words: the same quiet pages, without their tools (versions/quiet/Page.tsx). */ export const calm = { on: false, is(on: boolean): void { if (MIND || calm.on === on) return; calm.on = on; again(); } };
export const isSmall = (): boolean => !!get().lines && !get().whole;
/** What everybody needs, before anything is built for him. */
export const FIRST = ['/', '/conversations', '/calendars', '/contacts'];
/** What everybody knows a use for. */ const GENERAL = ['/', '/conversations', '/calendars', '/contacts', '/opportunities', '/payments?tab=invoices', '/automations'];
export const small = {
  only(paths: string[]): void { if (MIND) return; set({ lines: [...new Set(paths)], whole: false, fresh: '', own: paths.length > 0 }); again(); },
  /** All of Kleegr, and only its big parts in the menu: before his business is known, in the new look (src/look). */ general(): void { if (MIND || get().lines) return; set({ lines: GENERAL, whole: false, fresh: '', own: false }); again(); },
  /** All of Kleegr went by, or he said enough: from here on it's his. */ mine(): void { const { lines, own } = get(); if (lines && !own) set({ own: true, ...(lines.length ? {} : { lines: ['/'] }) }); },
  add(path: string): void { const l = get().lines; if (!l || l.some((x) => bare(x) === bare(path))) return; set({ lines: [...l, path], fresh: path }); setTimeout(() => { if (get().fresh === path) set({ fresh: '' }); }, 2600); },
  out(path: string): void { const l = get().lines; if (l) set({ lines: l.filter((x) => bare(x) !== bare(path)) }); },
  hides(ids: string[]): void { if (MIND) return; set({ hides: ids }); },
  shows(id?: string): void { if (id && get().hides.includes(id)) set({ hides: get().hides.filter((x) => x !== id) }); },
  cols(list: string, names: string[]): void { if (MIND) return; set({ cols: { ...get().cols, [list]: names } }); },
  whole(on: boolean): void { if (MIND || !get().lines || get().whole === on) return; set({ whole: on }); again(); },
  gone(): void { if (!get().lines && !get().whole) return; set({ lines: null, whole: false, fresh: '', own: false, hides: [], cols: {} }); again(); },
};
/** His business is known (visit.ts): another way of opening his Kleegr doesn't bring the big menu back. */ export const stays = { is: () => false };
useStore.subscribe((s, o) => { if (s.visitor !== o.visitor && !stays.is()) small.gone(); });
if (typeof window !== 'undefined') Object.assign(window, { klSmall: small });
