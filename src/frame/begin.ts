/**
 * "Talk to me" counts from the first second (Chaim, Dec 25, 3:33 PM, on his phone: two presses in the first eleven seconds did nothing, the third one was the first that counted).
 * The ball only comes when the voice is there, on a phone a few seconds after the picture. A press before that is kept, and it begins by itself then.
 */
interface Voice { get(): { state: string; call: string } }
const ball = () => document.querySelector<HTMLElement>('#kl-ai .orb'), talk = () => (window as unknown as { klTalk?: Voice }).klTalk;
let waits: ReturnType<typeof setInterval> | undefined;
export function begins(ms = 30_000): void {
  clearInterval(waits); const b = ball(); if (b && talk()) { b.click(); return; }
  const from = performance.now(); document.documentElement.classList.add('kl-soon');
  const done = () => { clearInterval(waits); document.documentElement.classList.remove('kl-soon'); };
  waits = setInterval(() => { const o = ball(), t = talk(); if (o && t) { done(); if (t.get().state === 'rest' && !t.get().call) o.click(); } else if (performance.now() - from > ms) done(); }, 60);
}
