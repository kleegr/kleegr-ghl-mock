/**
 * "Talk to me" counts from the first second (Chaim, Dec 25, 3:33 PM, on his phone: two presses in the first eleven seconds did nothing, the third one was the first that counted).
 * The ball only comes when the voice is there, on a phone a few seconds after the picture. A press before that is kept, and it begins by itself then.
 */
interface Voice { get(): { state: string; call: string }; start(): unknown; cut(): unknown }
const ball = () => document.querySelector<HTMLElement>('#kl-ai .orb'), talk = () => (window as unknown as { klTalk?: Voice }).klTalk;
/** The same as a short press on the ball itself. A made-up click on it does nothing: it only hears the finger come down and go up (assistant/panel.ts, presses). */
const press = (v: Voice) => { if (v.get().state === 'talking') v.cut(); else void v.start(); };
let waits: ReturnType<typeof setInterval> | undefined;
export function begins(ms = 30_000): void {
  clearInterval(waits); const b = ball(), v = talk(); if (b && v) { press(v); return; }
  const from = performance.now(); document.documentElement.classList.add('kl-soon');
  const done = () => { clearInterval(waits); document.documentElement.classList.remove('kl-soon'); };
  waits = setInterval(() => { const o = ball(), t = talk(); if (o && t) { done(); if (t.get().state === 'rest' && !t.get().call) press(t); } else if (performance.now() - from > ms) done(); }, 60);
}
