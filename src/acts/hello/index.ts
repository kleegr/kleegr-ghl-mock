/** ACT 1, HELLO: everything flies together into the light, it looks at him and asks what he does. The voice says its own hello (assistant/him.ts), this one is for whoever has no voice, and for the page. Words: TALK. */
import type { Act } from '@/director/types';
/** What most people here do, for a finger. */
const DOES: Record<string, string> = { 'I\u2019m a contractor': 'construction', 'Real estate': 'real estate', 'I have a store': 'store', 'An office': 'accounting' };
export const act: Act = { id: 'hello', title: 'Hello', stops: () => [
  { id: 'hi', name: 'Hello', view: 'light', say: (x) => (x.voice || x.trade ? '' : 'Hi! What do you do?'), least: 200, ask: (x) => (x.trade || x.voice ? undefined : { key: 'does', q: 'Hi! What do you do?', answers: Object.keys(DOES) }) },
  { id: 'his', name: 'His business', skip: (x) => !!x.trade || !x.knows.does, light: 'house', do: async (x) => { await x.run('business.fit', { does: DOES[x.knows.does] ?? x.knows.does }); }, least: 300 },
] };
