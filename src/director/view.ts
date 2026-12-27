/** Who has the glass right now: only the light, Kleegr, or an act's own drawing. The page draws it (low/light), the director says it, and an answer in between that needs Kleegr brings it too. */
import { create } from 'zustand';
import { guide } from '@/versions/guide';
import type { View } from './types';

export const useView = create<{ v: View }>()(() => ({ v: 'light' }));
/** Over when it stands there. */
export async function shows(v: View): Promise<void> { const was = useView.getState().v; if (was === v) return; useView.setState({ v }); document.documentElement?.classList?.toggle('kl-in', v !== 'kleegr'); if (v === 'kleegr') await guide.now.open(); else { guide.now.home(); await new Promise((r) => setTimeout(r, 380)); } }
