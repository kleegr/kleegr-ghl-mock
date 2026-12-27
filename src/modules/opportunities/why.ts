/** Why one is lost: the reasons one can press, his own ones too. */
import type { StoreState } from '@/store/useStore';

export const WHY = 'lost.reasons';
export const whys = (s: Pick<StoreState, 'prefs'>): string[] => String(s.prefs.find((p) => p.id === WHY)?.value ?? 'Too expensive|Somebody was faster|Went quiet').split('|').filter(Boolean);
