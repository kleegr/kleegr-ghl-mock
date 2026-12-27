/**
 * ACT 2, THE TOUR of a big one whose trade nobody wrote a customer for (big.ts): what such a trade calls a big job, and what it costs, stands in data/industries/deep/says.ts for more than a hundred of them
 * ("64 cameras, four buildings", 38,400). Somebody who runs buildings wants it, or a company does, and the card stands on the board for the big ones. Whoever works for families has none.
 */
import { saysOf } from '@/data/industries/deep/says';
import type { Way } from './ways';

const BRIAN = { first: 'Brian', last: 'Foster', she: false }, LAURA = { first: 'Laura', last: 'Grant', she: true };
const PAYS = 'The first payment goes out by itself, and {his} office pays it. {sum}, it\'s yours.', round = (n: number) => Math.round(n / 50) * 50;
/** A camp, a day care: how big it is, the one who comes is a family. */
export const forFamilies = (key: string) => saysOf(key)?.month === 'family' || /home-care|hospice/.test(key);
export function jobWay(key: string, boards: string[]): Way | undefined {
  const s = saysOf(key); if (!s || forFamilies(key)) return undefined;
  const [what, worth] = s.bigs.find(([w]) => !/wedding|their hall|engagement|for another/i.test(w)) ?? s.bigs[0], on = boards.find((b) => b === s.many) ?? boards.find((b) => /^big /i.test(b) && !/repairs/i.test(b)), base = { call: what, card: what, worth, sum: [['First payment', round(worth / 4)]] as Way['sum'], pays: PAYS, ...(on ? { board: on, steps: [0, 1, 2, 3] } : { steps: [0, 1, 2, -1] }) };
  return s.big === 'site'
    ? { ...BRIAN, ...base, trouble: 'He runs ten buildings, and needs you in one.', says: `Hi, I run ten buildings. ${what}`, text: 'We have three more like it', whatsapp: 'These are the plans', picture: 'plans.jpg', mail: ['Before we begin', 'Can we pay it in parts?'], smart: 'Hi Brian! You can, in four parts. Can we come and look {when}?', yes: 'Good. The super opens for you', day: [0, 'See the building', 45], about: { Runs: 'Ten buildings', Wants: what }, thing: 'his ten buildings', note: `Runs ten buildings. ${what}. Wants to pay in four parts, three more buildings after that.`, stars: 'They said which day, and it was that day. The next building is theirs too.' }
    : { ...LAURA, ...base, trouble: 'She runs a company of 200 people.', says: `Hi, it's for our company. ${what}`, text: 'We need it in January', whatsapp: 'This is all of it', picture: 'list.jpg', mail: ['Before we begin', 'Can we pay it in parts?'], smart: 'Hi Laura! You can, in four parts. Can we talk {when}?', yes: 'Yes, that works', day: [0, 'First talk', 30], about: { Company: '200 people', Wants: what }, thing: 'her whole company', note: `Company, 200 people. ${what}, in January. Wants to pay in four parts.`, stars: 'One number to call, and everybody there knew us. We stay.' };
}
