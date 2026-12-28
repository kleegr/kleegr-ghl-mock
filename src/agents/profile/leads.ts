/**
 * THE PROFILER BESIDE THE ONE MIND: it hangs on the mind's own hooks (src/mind), so nobody has to call it. Every sentence of the talk goes into the shared notes, the small model and the deep one think about it as before, and three things come back, never a word he hears and never a page that moves:
 *   the card "what I know about you" fills in the second he says it, also when the mind forgot to write it down; what he never said falls off again a moment later
 *   one short note after each of his sentences (mind.ts); the newest takes the place of the one before
 *   what the mind wrote down itself (`learned`) goes into the notes, so that the DIRECTOR and the LEARNER know it, too
 */
import { log } from '@/mind/line';
import { mind, useMind } from '@/mind';
import type { Him } from '@/mind/types';
import { sizeOf } from '../story/told';
import { useVisitor, visitor } from '../index';
import { himOf, isHis, NO_USE, shortDoes, shortTrouble } from './card';
import { sameWords } from './heard';
import { saidHurts, tellsMind } from './mind';
import { namesOther, sameMan, turnsTo } from './whose';

const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** His words in letters come a moment after the mind heard them. So long nothing falls off the card. */ const LETTERS = 3500;
export function leads(): () => void {
  if (!mind.on) return () => undefined; let mine = false, t: ReturnType<typeof setTimeout> | undefined;
  /** Onto the card, only what's different. The key of his trade stays the mind's own: it opens his Kleegr with it. */
  const learn = (h: Partial<Him>) => { const was = mind.him, x = Object.fromEntries(Object.entries(h).filter(([k, v]) => !eq(v, was[k as keyof Him]))) as Partial<Him>; if (!Object.keys(x).length) return; mine = true; try { mind.learn(x); log('profile card', x); } finally { mine = false; } };
  const his = (l: string[], has: string[]) => { const all = visitor.get().notes.said.filter((x) => x.who === 'he').map((x) => x.text).join('. '); return l.filter((x) => !NO_USE.test(x) && !has.includes(x) && isHis(x, all)); };
  const onCard = ({ trade: _, ...h }: Him) => learn(h), checks = () => { clearTimeout(t); t = setTimeout(() => { const v = visitor.get(); if (!v.notes.said.length) return; const had = mind.him; onCard(himOf(v.notes, mind.him, saidHurts(v.profile))); /* something fell off: the note that speaks of it goes, too */ if (mind.him !== had) queueMicrotask(() => useVisitor.setState((x) => ({ notes: { ...x.notes } }))); /* what the mind heard bothers him, and it's his: the thinking ones get it, too */ const hurts = mind.him.troubles.filter((x) => ![...v.notes.hurts, ...saidHurts(v.profile)].some((y) => sameWords(x, y) || sameWords(x, shortTrouble(y)))); /* its letters came later than what the mind wrote down */ const today = his(mind.him.uses, v.notes.today); if (hurts.length || today.length) visitor.note({ ...(hurts.length ? { hurts } : {}), ...(today.length ? { today } : {}) }); }, LETTERS); };
  const off = tellsMind({ him: () => mind.him, late: () => mind.line.hears, note: (x) => { log('profile note', x); mind.note(x, 'profile'); }, card: (h) => { onCard(h); checks(); }, turns: (does) => { const d = shortDoes(does); learn({ does: d, trade: '', sells: [], size: '', troubles: [], uses: [], name: '', company: '', ...(mind.him.how ? { how: '' } : {}) }); } });
  const said = mind.said((x) => visitor.said(x.who, x.text));
  const him = useMind.subscribe((s, p) => {
    if (s.visit !== p.visit) { clearTimeout(t); /* after the ones who take the whole visit along (mind.over) */ setTimeout(() => visitor.fresh(), 0); return; }
    if (s.him === p.him || mine) return; const h = s.him, n = visitor.get().notes, other = !!h.does && !!p.him.does && h.does.toLowerCase() !== p.him.does.toLowerCase() && h.trade !== p.him.trade && n.trade !== h.trade && !sameMan(p.him.does, h.does);
    if (other) /* he's somebody else now: what he told before is about the other one */ useVisitor.setState((v) => ({ rev: v.rev + 1, profile: null, plan: null, pieces: [], ideas: [], notes: { does: h.does, trade: h.trade, name: '', size: {}, people: [], today: [], hurts: [], yes: [], no: [], /* the sentence that turned it is about this one */ said: ((x) => (x && (turnsTo(x.text, v.notes) || namesOther(x.text, v.notes)) ? [x] : []))([...v.notes.said].reverse().find((x) => x.who === 'he')) } }));
    const was = visitor.get().notes, size = h.size ? sizeOf(h.size) : {}, /* only what he said himself: "WhatsApp" stood there for one who had only seen it here */ today = his(h.uses, was.today), news = { ...(h.does && (!was.does || was.trade !== h.trade) && h.trade ? { does: was.does && !other && !p.him.does ? was.does : h.does, trade: h.trade } : {}), ...(h.company && h.company !== was.name ? { name: h.company } : {}), ...(h.name && h.name !== was.called ? { called: h.name } : {}), ...(Object.keys(size).length && !eq({ ...was.size, ...size }, was.size) ? { size } : {}), ...(today.length ? { today } : {}) };
    if (Object.keys(news).length) visitor.note(news); else if (h.trade !== p.him.trade) /* his Kleegr is open now: the note that asks for it goes */ useVisitor.setState((v) => ({ notes: { ...v.notes } })); checks();
  });
  return () => { off(); said(); him(); clearTimeout(t); };
}
