/**
 * "Ask AI", wherever it stands (top bar, a contact's side, Productivity, the workflow map). On the one page (src/one.ts) it opens Ask AI, and there already it begins a new chat with the cursor in the box. It used to wake
 * the old talking card, which is in the page but hidden there: nothing to see, and it began to listen without anybody asking for it. Talking has its own button at the foot.
 */
import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { one } from '@/one';
import { useStore } from '@/store/useStore';

/** The card that talks is there, and may be woken. */
export const cardTalks = (): boolean => !one && !!document.getElementById('kl-ai');
export function useAskAi(): () => void {
  const navigate = useNavigate(), { pathname } = useLocation();
  return useCallback(() => {
    if (cardTalks()) { window.dispatchEvent(new Event('ask-ai')); return; }
    if (pathname !== '/ask-ai') { navigate('/ask-ai'); return; }
    useStore.getState().setAskOpen(''); window.dispatchEvent(new Event('ask-anew')); setTimeout(() => document.querySelector<HTMLElement>('[data-tour="askAi.page"] textarea')?.focus(), 60);
  }, [navigate, pathname]);
}
