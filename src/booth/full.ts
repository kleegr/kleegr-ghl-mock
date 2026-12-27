/** Full screen: is it, make it, leave it. */
type Deep = Navigator & { keyboard?: { lock?: () => Promise<void>; unlock?: () => void }; wakeLock?: { request: (k: 'screen') => Promise<{ release: () => Promise<void>; addEventListener: (n: string, f: () => void) => void }> } };
export const deep = () => navigator as Deep;

/** The browser's own bars are gone, whoever made them go: we, F11, or the shortcut. */
export const isFull = () => !!document.fullscreenElement || matchMedia('(display-mode: fullscreen)').matches || (Math.abs(innerHeight - screen.height) < 3 && Math.abs(innerWidth - screen.width) < 3);
/** An Android that can turn its picture by itself stands upright, whatever its settings say. Where it can't, nothing happens. */
export function upright(): void { try { void (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('portrait').catch(() => undefined); } catch { /* not here */ } }
let going = false;
export async function goFull(): Promise<boolean> {
  if (isFull()) return true; if (going) return false; going = true;
  try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); void deep().keyboard?.lock?.().catch(() => undefined); upright(); return true; } catch { return false; } finally { going = false; }
}
export async function leaveFull(): Promise<void> { try { deep().keyboard?.unlock?.(); if (document.fullscreenElement) await document.exitFullscreen(); } catch { /* it wasn't ours */ } }
