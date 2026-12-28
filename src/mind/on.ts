/** Who leads the page: the one mind (it hears, talks and moves the screen itself), or the old way. `?mind` behind the address switches it on until it's better, then it's the usual one; `?old` always brings the old way back. */
const USUAL = false;
const search = (): string => { if (typeof location === 'undefined') return ''; let s = `${location.search}`; try { if (window.parent !== window) s += window.parent.location.search; } catch { /* somebody else's page */ } return s; };
const has = (w: string): boolean => new RegExp(`[?&]${w}(?:[=&]|$)`).test(search());
export const MIND: boolean = ((globalThis as { kleegrMind?: boolean }).kleegrMind ?? (USUAL || has('mind'))) && !has('old');
/** `?set=voice:echo,effort:minimal` behind the address: only for measuring one against the other, and the server listens to it only on the test address. */
export const asked = (): Record<string, string> => Object.fromEntries((/[?&]set=([\w:.,-]+)/.exec(search())?.[1] ?? '').split(',').map((x) => x.split(':')).filter((x) => x.length === 2) as [string, string][]);
