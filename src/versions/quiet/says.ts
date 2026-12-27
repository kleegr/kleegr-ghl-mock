/**
 * THE FEW LINES THE PAGE SAYS BY ITSELF, when nobody talks. None of them is the same for everybody (Chaim, Dec 27, 3:03 PM: "This has to be more dynamic ... a hard-coded slogan that you are always using. I hate it"): the next visitor
 * gets another one than the one before him, and as soon as something is known about him it's about him. Only the big words of the opening stay (acts/plays/words.ts).
 */
import { useMemo } from 'react';
import { asksOf } from '@/acts/plays/own';
import { isGeneral } from '@/data/general';
import { useStore } from '@/store/useStore';
import { useVisitor, type Step } from '@/agents';

/** Goes up with every visitor. */
let turn = Math.floor(Math.random() * 60); useStore.subscribe((s, o) => { if (s.visitor !== o.visitor) turn++; });
const one = (l: string[]) => l[turn % l.length];
/** Somebody is there, and nothing is known about him. */
const FIRST = ['Ask me anything, and I\u2019ll show you.', 'What does your business do?', 'What takes too much of your day?', 'What do you want to see first?', 'What gets forgotten by you?', 'Ask me the hardest one first.', 'What would you fix tomorrow?'];
const TELLS = ['What bothers you the most?', 'What costs you the most time?', 'What would you fix first?', 'What gets lost by you?', 'Ask me, or tell me what doesn\u2019t work.', 'Where does the money get stuck?'];
/** What stands there when there's nothing else to read. */
export function restOf(step: Step, name: string): string {
  const his = isGeneral(name) ? '' : name; if (step === 'asks') return one(FIRST); if (step === 'talks') return one(TELLS); if (step === 'builds' || step === 'demo') return one(['Take your time.', 'No hurry.', 'Look around.']);
  return step === 'his' ? one(his ? [`This is ${his}. Touch it, or ask me.`, `${his}, all in one place. Ask me anything.`, `Touch anything in ${his}, or ask me.`] : ['All of it works. Touch it, or ask me.', 'Touch anything, or ask me.', 'Try it, or ask me something.']) : '';
}
export const stillOf = (name: string): string => one(isGeneral(name) ? ['Still there? Touch anything, and it stays.', 'Still looking? One touch, and it stays.'] : [`Still there? One touch, and ${name} stays.`, `Still looking at ${name}? One touch, and it stays.`]);
/** In the empty field: what somebody could ask now, one after the other. His trade is known: what an owner of just his trade asks, and his own lists answer it. */
const LIKE = ['Can it remind my customers?', 'How do I see who owes me?', 'What does it cost?', 'Can my workers use it?', 'Does it work with WhatsApp?', 'Can they sign on the phone?', 'Does it send my bills?', 'Who sees my prices?', 'How long until it runs?', 'Does it work with QuickBooks?', 'Can they book by themselves?', 'What if I\u2019m not good with computers?'];
export function useLikes(on: boolean, i: number): string { const trade = useVisitor((s) => s.notes.trade || s.notes.does), prof = useVisitor((s) => s.profile), l = useMemo(() => (on && trade ? [...asksOf(), ...LIKE] : LIKE), [on, trade, prof]); return l === LIKE || !l.length ? LIKE[(i + turn) % LIKE.length] : l[i % l.length]; }
