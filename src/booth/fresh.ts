/**
 * A small screen with little memory gets slower the longer one page stands there. So at the show the page starts itself anew, only while nobody
 * is there and only when it was opened from the home screen: then it's full screen again by itself. Nobody sees more than the start of the small story.
 */
import { nobody } from '@/frame/alone';
import { asApp } from './device';
import { booth } from './flag';
import { useKept } from './saved';

export const OLD = 2 * 3600_000;
export const due = (age: number, k = useKept.getState()): boolean => age > OLD && booth() && asApp() && nobody() && !k.off && k.all > 0 && k.have >= k.all;
export function staysFresh(): void { let n = 0; setInterval(() => { n = due(performance.now()) ? n + 1 : 0; if (n >= 2) location.reload(); }, 30_000); }
