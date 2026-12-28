/**
 * WHAT LANDS IN HIS INBOX (Chaim, Dec 27, 3:03 PM: "you keep on always bringing back people to the same example ... it shows how customers call and get answered. No one is really interested in this particular one thing"). The inbox stays a part of
 * Kleegr worth seeing, but what comes in is what comes in at his own place: a photo from the job, a word from the driver, an email with a changed order, a parent's question. Three of them, from three people, on three ways, and all in one list.
 * A call is only in it for whoever told that calls are his trouble (overview.ts, `o.inbox`).
 */
import { mailOf } from '@/data/addresses';
import { quietly } from '@/acts/tour/her';
import { all } from '@/acts/build/raise';
import { photoOf } from '@/channels/photos';
import { given } from '@/store/ai';
import { outside } from '@/store/outside';
import { useStore } from '@/store/useStore';
import type { Channel, ID } from '@/types';
import type { Notes, PlanScene } from '../index';
import type { Kind } from '../profile/can';
import { kindOf } from '../profile/kinds';
import { small } from '../small';
import { yOf } from './looks';
import { at, calm, lights, S } from './stage';
import { least, vary } from './vary';

/** Way, who, what it says, and what hangs on it. `1` to `6` is a customer of his, a word with an empty place in front of it one of his men: " driver" is "Luis driver", the way everybody saves them. */
export type In = [by: 'w' | 't' | 'e', who: string, says: string, more?: { of?: string; pic?: string }];
interface Set_ { say: string[]; in: In[]; /** It fits this trouble (the ids of the stories). */ for?: string }
const s = (say: string | string[], ...l: In[]): Set_ => ({ say: Array.isArray(say) ? say : [say], in: l });

/** A truck and a taxi are both on the road, but nothing they get written is the same. */
export const like = (n: Notes): Exclude<Kind, ''> | 'trucks' | 'any' => { const k = kindOf(n) || 'any'; return k === 'rides' && !/\b(?:car service|ambulettes?|taxi|bus(?:es)?|airport|limo\w*|rides?|vans?|passengers?)\b/i.test(n.does) ? 'trucks' : k; };
/** Whoever moves people's things has no roof and no leak: a piano, a third floor, another day. */ export const MOVES = /\bmov(?:ing|ers?)\b/i;
/** The same three, one at a time, for the ride through all of Kleegr (agents/story/ride.ts): who it is, on which way, and what they say. */
export function landsOne(n: Notes, i: number, /** His trade's own three (agents/story/first.ts). */ mine?: In[]): { id: ID; who: string; by: string; says: string } | undefined { const x = mine ? ownOf(mine) : setOf(n), m = x.set.in[i]; if (!m) return undefined; if (!S().contacts.some((y) => y.id === x.ids[i])) x.ids[i] = comes(n, m, i); const id = x.ids[i], c = S().contacts.find((y) => y.id === id); return { id, who: `${c?.firstName ?? ''} ${c?.lastName ?? ''}`.trim(), by: { w: 'on WhatsApp', t: 'by text', e: 'by email' }[m[0]] ?? '', says: m[2] }; }
const HAUL: Set_[] = [
  s(['They have a piano, too, and you know it in time.', 'What they forgot to tell you stands here in time.'], ['w', '2', 'We have a piano, too. Is that OK?'], ['w', ' in truck 2', 'We\u2019re at the door. Which floor?'], ['e', '3', 'Can we make it the 14th, not the 12th?', { of: 'Another day' }]),
  s(['Your truck writes, and your customer writes, too.', 'You see what your truck writes and what they ask.'], ['t', '1', 'Do you bring the boxes?'], ['w', ' in truck 1', 'All in. Driving now', { pic: 'load.jpg' }], ['e', '4', 'What does it cost to Monroe?', { of: 'A price' }]),
];
const BY: Record<Exclude<Kind, ''> | 'trucks' | 'any', Set_[]> = {
  builds: [
    s(['Your foreman and the city write to one place.', 'You read the foreman and the owner in one list.'], ['w', ' foreman', 'Second floor is framed. Can they come for the wires?', { pic: 'house.jpg' }], ['e', '2', 'We want the window on the other wall. What does it cost?', { of: 'A change' }], ['e', 'City office', 'Your inspection is set for Tuesday at 10', { of: 'Inspection' }]),
    s(['The lumber is late, and the whole office knows.', 'What was said on the site stands here, too.'], ['w', ' foreman', 'We\u2019re short 40 sheets for tomorrow', { pic: 'load.jpg' }], ['t', '3', 'Can I come by the house at 5?'], ['e', 'Hudson Lumber', 'The beams come Monday, not today', { of: 'Your order' }]),
  ],
  visits: [
    s(['You get the photo from the roof right away.', 'Your man took a picture, and you have it already.'], ['w', ' on the road', 'It\u2019s worse than they said. Look', { pic: 'house.jpg' }], ['t', '2', 'Do I have to be home?'], ['e', '4', 'Please send the price for both sides', { of: 'The price' }]),
    s(['You see which job is done and who wants more.', 'Your people and your customers write to one list.'], ['w', ' in the van', 'Done here. Going to the next one'], ['t', '3', 'Can we make it Thursday?'], ['w', '1', 'It looks great. My neighbor wants it, too']),
  ],
  fixes: [
    s(['The picture of the leak is here before you are.', 'You see what\u2019s broken before anybody drives.'], ['w', '2', 'It drips from here', { pic: 'boiler.jpg' }], ['w', ' in the van', 'I need the 3/4 valve for this one'], ['e', '4', 'Do you do the yearly check, too?', { of: 'A question' }]),
    s(['The van and the parts store write to one list.', 'The part is in, and you see it right here.'], ['t', '3', 'It\u2019s cold again since this morning'], ['w', ' in the van', 'Fixed. It was the pump', { pic: 'basement.jpg' }], ['e', 'Parts store', 'Your part is here, pick it up any time', { of: 'Part is in' }]),
  ],
  stores: [
    s(['Your store and your customers write to one place.', 'Your store asks for more shoes, and you see it.'], ['w', ' at the store', 'Size 9 in black is gone. Do we have more?', { pic: 'shoes.jpg' }], ['t', '2', 'Did my order come in?'], ['e', '4', 'I bought two, and one has a scratch', { of: 'My order' }]),
    s(['A customer asks for it in blue, with a picture.', 'You see what people ask all day, and who answered.'], ['w', '3', 'Do you have this one in blue?', { pic: 'shelf.jpg' }], ['w', '1', 'Until when are you open today?'], ['t', ' at the store', 'The delivery is two boxes short']),
  ],
  wholesale: [
    s(['A customer changed the order, and everybody sees it.', 'When an order changes, all of you see it here.'], ['e', '2', 'Make it 40 cases, not 24', { of: 'Change on our order' }], ['w', ' driver', 'They only took half of it', { pic: 'load.jpg' }], ['w', '4', 'When does the truck come?']),
    s(['They order by WhatsApp or by email, and you miss none.', 'It doesn\u2019t matter how your customers order.'], ['w', '1', 'Same as last week, and 10 more of the big ones'], ['e', '3', 'Please bill the new address', { of: 'New address' }], ['t', ' driver', 'Back door is locked. Who has the key?']),
  ],
  factory: [
    s(['The new drawing is here, and nobody builds the old.', 'Everybody works with the newest drawing.'], ['e', '2', 'New drawing. It\u2019s two inches wider now', { of: 'Changed drawing' }], ['w', ' at the machine', 'Number 3 stopped. I\u2019m on it', { pic: 'box.jpg' }], ['w', '4', 'How far are my pieces?']),
    s(['The floor writes that the first 200 are done.', 'The floor and your customers write to one list.'], ['w', ' at the machine', 'First 200 are out'], ['e', 'Steel yard', 'Your sheets leave here Monday', { of: 'Your material' }], ['t', '3', 'Can I get half of them earlier?']),
  ],
  online: [
    s(['A buyer asks for a package, and you see it at once.', 'Your buyers write in three ways, and it\u2019s one list.'], ['e', '2', 'It says delivered, and I don\u2019t have it', { of: 'My package' }], ['w', '4', 'The box came open. Look', { pic: 'box.jpg' }], ['t', '1', 'Can I still change the size?']),
    s(['An office wants sixty, and you don\u2019t miss it.', 'A big order doesn\u2019t get lost between the small.'], ['e', '3', 'I need 60 of them for an office. What\u2019s the price?', { of: '60 pieces' }], ['t', '2', 'How do I send it back?'], ['w', ' at the shelves', 'The green ones are down to 4']),
  ],
  food: [
    s(['An order for forty people comes in by WhatsApp.', 'Forty people for Sunday, and it can\u2019t get lost.'], ['w', '2', 'Can you do forty people on Sunday?'], ['t', '4', 'No onions on mine, please'], ['w', ' in the kitchen', 'We\u2019re out of the small trays']),
    s(['An office wants lunch from you every Tuesday.', 'Your driver and your customers write to one list.'], ['e', '3', 'Lunch for the office every Tuesday, 25 people', { of: 'Every Tuesday' }], ['w', ' driver', 'Which floor is it?'], ['t', '1', 'It was very good. Same for Monday?']),
  ],
  buildings: [
    s(['A tenant has no heat, and you know it right away.', 'Your tenants write any way they want, to one list.'], ['w', '2', 'The heat is off again', { pic: 'boiler.jpg' }], ['t', '4', 'I\u2019ll bring the rent on Monday'], ['w', ' super', '3B is fixed. It was a pipe', { pic: 'basement.jpg' }]),
    s(['Your super fixed the light and sent a picture.', 'You see what your super did for which tenant.'], ['w', ' super', 'The light on the second floor works again', { pic: 'light.jpg' }], ['e', '3', 'We\u2019d like to stay another year', { of: 'Our lease' }], ['t', '1', 'There\u2019s water by the front door']),
  ],
  hours: [
    s(['One can\u2019t come at two, and one wants to come today.', 'One hour opens up, and somebody waits for it.'], ['t', '2', 'I can\u2019t make it at two'], ['w', '4', 'Do you have anything today?'], ['e', '1', 'Here is the filled-in form', { of: 'My form' }]),
    s(['The insurance says yes, and the front desk sees it.', 'Your front desk sees all of it in one list.'], ['w', '3', 'Is it the side door?'], ['e', 'The insurance', 'Yes for six visits', { of: 'Approved' }], ['t', '1', 'Same time next week, please']),
  ],
  files: [
    s(['The missing paper comes, and it\u2019s on the right file.', 'They send a paper by WhatsApp, and you have it.'], ['w', '2', 'Here is the paper you asked for', { pic: 'contract.jpg' }], ['e', 'The other office', 'We need one more signature on page 4', { of: 'Page 4' }], ['t', '4', 'Is there anything new?']),
    s(['The bank approved it, and you see it right here.', 'The bank and your client write to one list.'], ['e', 'The bank', 'Approved. The letter is attached', { of: 'Approved' }], ['w', '3', 'Do you need both pages?', { pic: 'pay-stubs.jpg' }], ['t', '1', 'Can we talk at four?']),
  ],
  sends: [
    s(['One is sick tonight, and another can take the shift.', 'Somebody is sick, and you know it right away.'], ['w', ' nights', 'I\u2019m sick, I can\u2019t come tonight'], ['w', ' days', 'I can take that shift'], ['e', '2', 'Can we have two people more from Monday?', { of: 'Two more people' }]),
    s(['Your people and your clients write to one list.', 'A client wants the same worker again, and you see it.'], ['t', '3', 'The new one was very good. Send that one again'], ['w', ' days', 'I\u2019m here. Which door?'], ['e', '4', 'Please send the hours of last week', { of: 'Hours' }]),
  ],
  school: [
    s(['Three parents wrote before eight, and you see all.', 'What the parents ask stands here in one list.'], ['w', '2', 'We\u2019re ten minutes late today'], ['t', '4', 'Did you get the signed paper?'], ['e', '1', 'Can we pay it in three parts?', { of: 'Payments' }]),
    s(['The bus is late, and the office knows it first.', 'The bus writes, and the parents write, to one list.'], ['w', ' bus 4', 'Twelve minutes late, there\u2019s snow on the hill'], ['w', '3', 'Is the bus coming?'], ['e', '2', 'New address from next month', { of: 'We\u2019re moving' }]),
  ],
  giving: [
    s(['You see who wants to give and who needs a paper.', 'Somebody wants to give, and gets an answer today.'], ['w', '2', 'I\u2019d like to give the same as last year'], ['e', '4', 'Can I get a paper for the whole year?', { of: 'For my taxes' }], ['t', '1', 'Where do I bring the boxes?']),
    s(['Your driver writes that all 14 are delivered.', 'Your helpers and your givers write to one place.'], ['w', ' driver', 'All 14 are delivered'], ['t', '3', 'Can you take me off the monthly one? New card'], ['e', '2', 'Our office wants to match it', { of: 'We\u2019ll double it' }]),
  ],
  events: [
    s(['They have twenty guests more, and you know it.', 'They change it three times, and you see the last one.'], ['w', '2', 'It\u2019s 320 people now, not 300'], ['e', '4', 'Can we see the tables first?', { of: 'The tables' }], ['w', ' at the hall', 'Everything is up. Look', { pic: 'stage.jpg' }]),
    s(['The flowers and the family write to one list.', 'Everybody who works on the evening writes to one list.'], ['w', 'The flowers', 'White or cream?', { pic: 'flowers.jpg' }], ['t', '3', 'Is that date still free?'], ['e', '1', 'We\u2019d like to start half an hour earlier', { of: 'The time' }]),
  ],
  trucks: [
    s(['Your driver writes, and the office sees it, too.', 'You see which truck is stuck and who waits for it.'], ['w', ' truck 2', 'Dock is full. They say an hour', { pic: 'load.jpg' }], ['e', '2', 'Can you take two pallets more on Tuesday?', { of: 'Two more pallets' }], ['t', '4', 'Where is my truck?']),
    s(['The signed paper is here before the truck is back.', 'It\u2019s delivered, and you have the signed paper.'], ['w', ' truck 1', 'Delivered. Here is the signed paper', { pic: 'contract.jpg' }], ['t', '3', 'It came. Thank you'], ['e', '1', 'The address changed, it\u2019s the back street now', { of: 'New address' }]),
  ],
  rides: [
    s(['You see who waits outside and who\u2019s running late.', 'A flight is late, and your driver knows it.'], ['w', '2', 'My flight is an hour late'], ['w', ' car 3', 'I\u2019m outside'], ['t', '4', 'Can I get one for 6 AM tomorrow?']),
    s(['Your drivers and your riders write to one list.', 'A rider asks where the car is, and gets an answer.'], ['t', '3', 'Where is my car?'], ['w', ' car 1', 'Two minutes, there\u2019s a light'], ['e', '1', 'We need a van every day for our office', { of: 'Every day' }]),
  ],
  rents: [
    s(['One wants it longer, and one sends it back broken.', 'You see who keeps it longer and what came back broken.'], ['w', '2', 'Can we keep it until Tuesday?'], ['w', '4', 'This came off. Look', { pic: 'box.jpg' }], ['e', '1', 'We need three of them in March', { of: 'Three in March' }]),
    s(['The yard writes that the big one is back.', 'Your yard and your customers write to one list.'], ['w', ' yard', 'The big one is back, and it\u2019s clean'], ['t', '3', 'Do you bring it, or do I pick it up?'], ['e', '2', 'Please send the bill to the office', { of: 'The bill' }]),
  ],
  deals: [
    s(['The buyer and the lawyer write to one list.', 'An offer comes in, and you see it right away.'], ['e', '2', 'We\u2019d go up to that, with the furniture', { of: 'Our offer' }], ['w', '4', 'Can we see it once more on Sunday?'], ['e', 'The lawyer', 'The contract is ready to sign', { of: 'Contract' }]),
    s(['You see who wants to look and who got a yes.', 'The bank said yes, and you see it right here.'], ['w', '3', 'Is the one with the yard still there?', { pic: 'house.jpg' }], ['t', '1', 'The bank said yes'], ['e', '2', 'We\u2019re selling. What\u2019s it worth?', { of: 'Our house' }]),
  ],
  care: [
    s(['Every floor and every family writes to one place.', 'A family asks if they can come, and gets an answer.'], ['w', ' second floor', 'Mr. Weiss ate well today'], ['t', '2', 'Can I come at three?'], ['e', 'The pharmacy', 'It comes before six', { of: 'Tonight' }]),
    s(['One can\u2019t come tonight, and you know it in time.', 'Your nights and the families write to one list.'], ['w', ' nights', 'I can\u2019t come tonight, my car broke'], ['w', '3', 'How did he sleep?'], ['e', '4', 'Here are the papers you asked for', { of: 'Papers' }]),
  ],
  office: [
    s(['A client wants a change, and all of you see it.', 'What the client changed stands here for everybody.'], ['e', '2', 'One more round, please. The blue is too dark', { of: 'Almost' }], ['w', ' at the desk', 'New version is up', { pic: 'plan.jpg' }], ['t', '4', 'Can we talk about next month?']),
    s(['Everybody in your office sees the same talk.', 'Nobody asks any more if you saw the email.'], ['e', '3', 'Go ahead. We like it', { of: 'Yes' }], ['w', '1', 'Who do I send the files to?'], ['e', '2', 'Can we get the bill by the first?', { of: 'The bill' }]),
  ],
  any: [
    s(['They text, email and WhatsApp, and it\u2019s one list.', 'However your customers write, you see it here.'], ['w', '2', 'Can you send me a price?'], ['e', '4', 'Please change our address', { of: 'New address' }], ['t', '1', 'I\u2019ll be there at ten']),
    s(['You see who still waits for an answer.', 'What they write isn\u2019t on somebody\u2019s phone any more.'], ['t', '3', 'Is it ready?'], ['w', '1', 'Look, it came like this', { pic: 'box.jpg' }], ['e', '2', 'We\u2019d like to order again', { of: 'Same again' }]),
    s(['Your own people write to the same list.', 'Your team and your customers write to one list.'], ['w', ' outside', 'Done here. Where next?'], ['e', '3', 'Thank you, that was fast', { of: 'Thank you' }], ['t', '4', 'Do you have a minute at three?']),
  ],
};
/** For the checks. */ export const LANDS = BY;

const CH: Record<In[0], Channel> = { w: 'whatsapp', t: 'sms', e: 'email' };
let his: { of: string; set: Set_; ids: ID[] } | null = null;
let own: { of: string; set: Set_; ids: ID[] } | null = null;
const ownOf = (l: In[]) => (own?.of === l[0][2] ? own : (own = { of: l[0][2], set: { say: [''], in: l }, ids: [] }));
/** Somebody new. */ export const letsLand = (): void => { his = null; own = null; };
const keyOf = (x: Set_) => `lands.${x.say[0]}`;
/** Which three: the ones that stood on the glass least today. */
function setOf(n: Notes): NonNullable<typeof his> { const m = MOVES.test(n.does), k = m ? 'moves' : like(n); if (his?.of !== k) { const l = m ? HAUL : BY[k as 'any']; his = { of: k, ids: [], set: [...l].sort((a, b) => least(keyOf(a)) - least(keyOf(b)))[0] }; } return his; }
/** One of them comes in, from somebody who's in his Kleegr or is now. */
function comes(n: Notes, x: In, i: number): ID {
  const y = yOf(n), [by, w, says, o] = x, full = /^\d$/.test(w) ? y.who[Number(w) % y.who.length] : w.startsWith(' ') ? `${y.men[i % Math.max(1, y.men.length)] ?? 'Luis'}${w}` : w, [first, ...rest] = full.split(' '), last = rest.join(' ');
  let id = S().contacts.find((c) => `${c.firstName} ${c.lastName}`.trim() === full)?.id ?? '';
  quietly(() => { if (!id) id = S().addContact({ firstName: first, lastName: last, email: /^\d$/.test(w) || !w.startsWith(' ') ? mailOf(full) : '', phone: `(845) 555-01${41 + i * 7}`, tags: [], source: by === 'w' ? 'WhatsApp' : by === 'e' ? 'Email' : 'Text', customFields: {} }).id; if (!/^\d$/.test(w)) outside.add(id); given.add(id); S().hear(id, says, { channel: CH[by], ...(o?.of ? { subject: o.of } : {}), ...(o?.pic && photoOf(o.pic) ? { attachments: [o.pic] } : {}) }); });
  return id;
}
const talk = (id: ID) => useStore.getState().conversations.find((c) => c.contactId === id)?.id;
/** The scene: three come in, one after the other, each on its own way, and the one with the picture or the change stands open. */
export function lands(n: Notes): PlanScene & { key: string } {
  const x = setOf(n), key = keyOf(x.set); return { id: 'o.lands', key, page: '/conversations', what: 'what comes in at his place, on three ways, in one list', say: vary(key, x.set.say[0], undefined, x.set.say.slice(1)), why: 'what Kleegr is', need: '', secs: 8, async do(h) {
    calm(); small.add('/conversations'); await h.go('/conversations'); await h.wait(500); if (!x.ids.length) for (let i = 0; i < x.set.in.length; i++) { const id = comes(n, x.set.in[i], i); x.ids.push(id); if (!i) S().setFocus('conversation', id); await h.wait(80); await lights(h, () => at(talk(id)), { fresh: true }); await h.wait(1150); }
    await lights(h, () => at(talk(x.ids[0])) ?? all('[data-shell] main [data-id]')[0]); await h.wait(1500); return x.ids.every((id) => talk(id)) ? 'Three people wrote on three ways, and all of it stands in one list.' : ''; } };
}
