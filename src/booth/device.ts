/**
 * What kind of machine is this? The screen at the show runs Android (Chaim, Dec 25), the laptop beside it Windows, and each page for our own
 * people says where to tap on the one that's in front of them. A big Android screen likes to ask for "the page for computers" and then doesn't
 * say Android any more: a Linux with a finger on it is one.
 */
export const android = (n: Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'> = navigator): boolean => /Android/.test(n.userAgent) || (/Linux/.test(n.platform ?? '') && !/CrOS/.test(n.userAgent) && (n.maxTouchPoints ?? 0) > 0);
/** One sentence for Windows, one for Android. */
export const here = (windows: string, droid: string): string => (typeof navigator !== 'undefined' && android() ? droid : windows);

type Ask = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let ask: Ask | null = null; const ears = new Set<() => void>(), KEY = 'kl.app';
/** Opened from the picture on the home screen: no bar of the browser, and it comes back with one tap. */
export const asApp = () => typeof matchMedia !== 'undefined' && (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches) && !document.fullscreenElement;
export const onHome = () => { try { return asApp() || localStorage.getItem(KEY) === '1'; } catch { return asApp(); } };
export const canPut = () => !!ask, heard = (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; };
const tell = () => ears.forEach((f) => f());
/** Puts the picture on the home screen. Only after a real press, and the browser asks once itself. */
export async function putThere(): Promise<boolean> { const a = ask; if (!a) return false; ask = null; await a.prompt(); const yes = (await a.userChoice).outcome === 'accepted'; if (yes) try { localStorage.setItem(KEY, '1'); } catch { /* then it asks again */ } tell(); return yes; }
export function listenForApp(): void { addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e as Ask; try { localStorage.removeItem(KEY); } catch { /* no matter */ } tell(); }); addEventListener('appinstalled', () => { ask = null; try { localStorage.setItem(KEY, '1'); } catch { /* no matter */ } tell(); }); }
