// Creator Studio by talking: "make me a flyer for the winter special", "make it green", "put it in a post".
import { str } from '@/assistant/rows';
import { Problem, type Command, type Ctx } from '@/assistant/types';
import { thingOf } from '@/data/thing';
import { usd } from '@/store/base';
import { change, fromWords, intoPost, listOf, put, SIZES, tell, type Size } from './make';

/** The one he works on: the newest, or changed last. */
const last = (c: Ctx) => [...listOf(c.store())].sort((x, y) => +new Date(y.at) - +new Date(x.at))[0], at = (id: string) => `/creator-studio?design=${id}`;
export const studioOrders: Command[] = [
  { name: 'design.make', does: 'makes a picture, flyer, story, banner or moving clip out of his words and shows it', needs: { 'words?': 'what it\'s for, with price, color and words he said', 'size?': 'post, story, flyer, wide, slide', 'moves?': 'yes, for a clip' }, screen: '/creator-studio',
    async run(a, c) { const moves = /yes|true/i.test(str(a.moves)), own = moves && !str(a.words) ? thingOf(c.store()) : undefined, w = own ? `${own.name}, ${usd(own.price)}` : str(a.words); if (!w) throw new Problem('What should the picture be for?'); const size = (Object.keys(SIZES) as Size[]).find((k) => str(a.size).toLowerCase().startsWith(k)), d = put({ ...fromWords(w, { size, moves: moves || undefined })[0], talk: [{ who: 'you', text: w }, { who: 'it', text: 'Here it is. Tell me what to change.' }] }); await c.go(at(d.id)); return { did: `the ${moves ? 'clip' : SIZES[d.size].name.toLowerCase()} is there: "${d.head}"${d.badge ? `, with ${d.badge}` : ''}`, point: 'studio.picture' }; } },
  { name: 'design.change', does: 'changes the picture made or changed last: color, words, price, size, another look, make it move', needs: { words: 'the change in his words' }, screen: '/creator-studio',
    async run(a, c) { const d = last(c); if (!d) throw new Problem('There\'s no picture yet. What should it be for?'); const t = tell(d, str(a.words)); if (!Object.keys(t.change).length) throw new Problem(t.answer); change(d.id, { ...t.change, talk: [...(d.talk ?? []), { who: 'you', text: str(a.words) }, { who: 'it', text: t.answer }] }); await c.go(at(d.id)); return { did: t.answer.replace(/\.$/, '').replace(/^[A-Z]/, (x) => x.toLowerCase()), point: 'studio.picture' }; } },
  { name: 'design.post', does: 'puts the last picture into a social post that waits for his look', screen: '/marketing/email?tab=social',
    async run(_a, c) { const d = last(c); if (!d) throw new Problem('There\'s no picture yet. What should it be for?'); const p = intoPost(d); await c.hand.ring({ id: p.id, text: d.head }); return { did: `a post with "${d.head}" waits in the Social Planner`, point: { id: p.id, text: d.head } }; } },
];
