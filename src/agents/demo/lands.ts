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
type In = [by: 'w' | 't' | 'e', who: string, says: string, more?: { of?: string; pic?: string }];
interface Set_ { say: string[]; in: In[]; /** It fits this trouble (the ids of the stories). */ for?: string }
const s = (say: string | string[], ...l: In[]): Set_ => ({ say: Array.isArray(say) ? say : [say], in: l });

/** A truck and a taxi are both on the road, but nothing they get written is the same. */
export const like = (n: Notes): Exclude<Kind, ''> | 'trucks' | 'any' => { const k = kindOf(n) || 'any'; return k === 'rides' && !/\b(?:car service|ambulettes?|taxi|bus(?:es)?|airport|limo\w*|rides?|vans?|passengers?)\b/i.test(n.does) ? 'trucks' : k; };
/** Whoever moves people's things has no roof and no leak: a piano, a third floor, another day. */ export const MOVES = /\bmov(?:ing|ers?)\b/i;
const HAUL: Set_[] = [
  s(['A piano, a third floor, another day. One list.', 'What they forgot to tell you stands here in time.'], ['w', '2', 'We have a piano, too. Is that OK?'], ['w', ' in truck 2', 'We\u2019re at the door. Which floor?'], ['e', '3', 'Can we make it the 14th, not the 12th?', { of: 'Another day' }]),
  s(['The truck, the customer, the new day.', 'Who\u2019s driving and who\u2019s asking, side by side.'], ['t', '1', 'Do you bring the boxes?'], ['w', ' in truck 1', 'All in. Driving now', { pic: 'load.jpg' }], ['e', '4', 'What does it cost to Monroe?', { of: 'A price' }]),
];
const BY: Record<Exclude<Kind, ''> | 'trucks' | 'any', Set_[]> = {
  builds: [
    s(['Site, office and city, all in one place.', 'The foreman, the owner, the city. One list.'], ['w', ' foreman', 'Second floor is framed. Can they come for the wires?', { pic: 'house.jpg' }], ['e', '2', 'We want the window on the other wall. What does it cost?', { of: 'A change' }], ['e', 'City office', 'Your inspection is set for Tuesday at 10', { of: 'Inspection' }]),
    s(['The lumber, the owner, the site. Nothing gets lost.', 'What was said on the site stands here, too.'], ['w', ' foreman', 'We\u2019re short 40 sheets for tomorrow', { pic: 'load.jpg' }], ['t', '3', 'Can I come by the house at 5?'], ['e', 'Hudson Lumber', 'The beams come Monday, not today', { of: 'Your order' }]),
  ],
  visits: [
    s(['A photo from the roof, right next to the customer.', 'He took the picture, and you have it already.'], ['w', ' on the road', 'It\u2019s worse than they said. Look', { pic: 'house.jpg' }], ['t', '2', 'Do I have to be home?'], ['e', '4', 'Please send the price for both sides', { of: 'The price' }]),
    s(['Who\u2019s done, who\u2019s asking, who wants another day.', 'Your people and your customers, in one list.'], ['w', ' in the van', 'Done here. Going to the next one'], ['t', '3', 'Can we make it Thursday?'], ['w', '1', 'It looks great. My neighbor wants it, too']),
  ],
  fixes: [
    s(['The picture of the leak is here before you are.', 'You see what\u2019s broken before anybody drives.'], ['w', '2', 'It drips from here', { pic: 'boiler.jpg' }], ['w', ' in the van', 'I need the 3/4 valve for this one'], ['e', '4', 'Do you do the yearly check, too?', { of: 'A question' }]),
    s(['The van, the customer, the parts store.', 'The part, the picture, the question. One list.'], ['t', '3', 'It\u2019s cold again since this morning'], ['w', ' in the van', 'Fixed. It was the pump', { pic: 'basement.jpg' }], ['e', 'Parts store', 'Your part is here, pick it up any time', { of: 'Part is in' }]),
  ],
  stores: [
    s(['Your stores write, your customers write. One place.', 'Two stores and a customer, and you miss none.'], ['w', ' at the store', 'Size 9 in black is gone. Do we have more?', { pic: 'shoes.jpg' }], ['t', '2', 'Did my order come in?'], ['e', '4', 'I bought two, and one has a scratch', { of: 'My order' }]),
    s(['"Do you have it in blue?" Nobody looks for that.', 'What people ask all day, and who answered.'], ['w', '3', 'Do you have this one in blue?', { pic: 'shelf.jpg' }], ['w', '1', 'Until when are you open today?'], ['t', ' at the store', 'The delivery is two boxes short']),
  ],
  wholesale: [
    s(['An order changed at nine. It stands right here.', 'Changed orders, right where everybody sees them.'], ['e', '2', 'Make it 40 cases, not 24', { of: 'Change on our order' }], ['w', ' driver', 'They only took half of it', { pic: 'load.jpg' }], ['w', '4', 'When does the truck come?']),
    s(['Orders by WhatsApp, by email, by text. One list.', 'It doesn\u2019t matter how they order.'], ['w', '1', 'Same as last week, and 10 more of the big ones'], ['e', '3', 'Please bill the new address', { of: 'New address' }], ['t', ' driver', 'Back door is locked. Who has the key?']),
  ],
  factory: [
    s(['The new drawing lands here, and nobody builds the old.', 'A changed drawing. Everybody works with this one.'], ['e', '2', 'New drawing. It\u2019s two inches wider now', { of: 'Changed drawing' }], ['w', ' at the machine', 'Number 3 stopped. I\u2019m on it', { pic: 'box.jpg' }], ['w', '4', 'How far are my pieces?']),
    s(['The floor, the customer, the material.', 'From the floor to the customer in one list.'], ['w', ' at the machine', 'First 200 are out'], ['e', 'Steel yard', 'Your sheets leave here Monday', { of: 'Your material' }], ['t', '3', 'Can I get half of them earlier?']),
  ],
  online: [
    s(['"Where\u2019s my package?" and nobody has to dig.', 'Three buyers, three ways, one list.'], ['e', '2', 'It says delivered, and I don\u2019t have it', { of: 'My package' }], ['w', '4', 'The box came open. Look', { pic: 'box.jpg' }], ['t', '1', 'Can I still change the size?']),
    s(['A return, an address, a big order. All here.', 'The big order doesn\u2019t get lost between the small.'], ['e', '3', 'I need 60 of them for an office. What\u2019s the price?', { of: '60 pieces' }], ['t', '2', 'How do I send it back?'], ['w', ' at the shelves', 'The green ones are down to 4']),
  ],
  food: [
    s(['Forty people for Sunday, and nobody wrote it down?', 'A big order comes by WhatsApp. It stands here.'], ['w', '2', 'Can you do forty people on Sunday?'], ['t', '4', 'No onions on mine, please'], ['w', ' in the kitchen', 'We\u2019re out of the small trays']),
    s(['What they want, and what\u2019s missing in the kitchen.', 'Orders and the kitchen, side by side.'], ['e', '3', 'Lunch for the office every Tuesday, 25 people', { of: 'Every Tuesday' }], ['w', ' driver', 'Which floor is it?'], ['t', '1', 'It was very good. Same for Monday?']),
  ],
  buildings: [
    s(['No heat, a leak, a check that\u2019s coming. One list.', 'Your tenants write how they want. You see it here.'], ['w', '2', 'The heat is off again', { pic: 'boiler.jpg' }], ['t', '4', 'I\u2019ll bring the rent on Monday'], ['w', ' super', '3B is fixed. It was a pipe', { pic: 'basement.jpg' }]),
    s(['The super\u2019s photo, right by the tenant who asked.', 'Who wrote, and what your super did about it.'], ['w', ' super', 'The light on the second floor works again', { pic: 'light.jpg' }], ['e', '3', 'We\u2019d like to stay another year', { of: 'Our lease' }], ['t', '1', 'There\u2019s water by the front door']),
  ],
  hours: [
    s(['Who can\u2019t come, and who\u2019d take that hour.', 'One hour opens up, and one is waiting for it.'], ['t', '2', 'I can\u2019t make it at two'], ['w', '4', 'Do you have anything today?'], ['e', '1', 'Here is the filled-in form', { of: 'My form' }]),
    s(['Forms, times and questions, all in one place.', 'The front desk sees all of it, not three phones.'], ['w', '3', 'Is it the side door?'], ['e', 'The insurance', 'Yes for six visits', { of: 'Approved' }], ['t', '1', 'Same time next week, please']),
  ],
  files: [
    s(['The missing paper comes, and it\u2019s on the right file.', 'They sent it by WhatsApp. It\u2019s on the file.'], ['w', '2', 'Here is the paper you asked for', { pic: 'contract.jpg' }], ['e', 'The other office', 'We need one more signature on page 4', { of: 'Page 4' }], ['t', '4', 'Is there anything new?']),
    s(['The bank, the client, the other side.', 'Three sides of one file, in one list.'], ['e', 'The bank', 'Approved. The letter is attached', { of: 'Approved' }], ['w', '3', 'Do you need both pages?', { pic: 'pay-stubs.jpg' }], ['t', '1', 'Can we talk at four?']),
  ],
  sends: [
    s(['Who\u2019s sick, who\u2019s asking, who can jump in.', 'One\u2019s sick at six. By ten after, you know it.'], ['w', ' nights', 'I\u2019m sick, I can\u2019t come tonight'], ['w', ' days', 'I can take that shift'], ['e', '2', 'Can we have two people more from Monday?', { of: 'Two more people' }]),
    s(['Your people and the places they work for.', 'What the client wants, and who\u2019s going.'], ['t', '3', 'The new one was very good. Send that one again'], ['w', ' days', 'I\u2019m here. Which door?'], ['e', '4', 'Please send the hours of last week', { of: 'Hours' }]),
  ],
  school: [
    s(['Three parents before eight. All of them stand here.', 'What parents ask in the morning, in one list.'], ['w', '2', 'We\u2019re ten minutes late today'], ['t', '4', 'Did you get the signed paper?'], ['e', '1', 'Can we pay it in three parts?', { of: 'Payments' }]),
    s(['The bus, the parents, the teacher.', 'The bus is late, and one place knows it.'], ['w', ' bus 4', 'Twelve minutes late, there\u2019s snow on the hill'], ['w', '3', 'Is the bus coming?'], ['e', '2', 'New address from next month', { of: 'We\u2019re moving' }]),
  ],
  giving: [
    s(['Who gives, who asks, who wants to help.', 'Somebody wants to give. That one doesn\u2019t wait.'], ['w', '2', 'I\u2019d like to give the same as last year'], ['e', '4', 'Can I get a paper for the whole year?', { of: 'For my taxes' }], ['t', '1', 'Where do I bring the boxes?']),
    s(['A family asks, a driver answers. Same list.', 'Your helpers and your givers in one place.'], ['w', ' driver', 'All 14 are delivered'], ['t', '3', 'Can you take me off the monthly one? New card'], ['e', '2', 'Our office wants to match it', { of: 'We\u2019ll double it' }]),
  ],
  events: [
    s(['Twenty guests more. It stands with the evening.', 'They change it three times. The last word is here.'], ['w', '2', 'It\u2019s 320 people now, not 300'], ['e', '4', 'Can we see the tables first?', { of: 'The tables' }], ['w', ' at the hall', 'Everything is up. Look', { pic: 'stage.jpg' }]),
    s(['The hall, the flowers, the family. One list.', 'Everybody who has a part in the evening.'], ['w', 'The flowers', 'White or cream?', { pic: 'flowers.jpg' }], ['t', '3', 'Is that date still free?'], ['e', '1', 'We\u2019d like to start half an hour earlier', { of: 'The time' }]),
  ],
  trucks: [
    s(['Your driver writes, and the office sees it, too.', 'Who\u2019s stuck, who\u2019s waiting, who\u2019s done.'], ['w', ' truck 2', 'Dock is full. They say an hour', { pic: 'load.jpg' }], ['e', '2', 'Can you take two pallets more on Tuesday?', { of: 'Two more pallets' }], ['t', '4', 'Where is my truck?']),
    s(['The signed paper is here before the truck is back.', 'Delivered, and the paper with the name is here.'], ['w', ' truck 1', 'Delivered. Here is the signed paper', { pic: 'contract.jpg' }], ['t', '3', 'It came. Thank you'], ['e', '1', 'The address changed, it\u2019s the back street now', { of: 'New address' }]),
  ],
  rides: [
    s(['Who\u2019s waiting, who\u2019s there, who\u2019s stuck.', 'A flight is late, and the driver knows.'], ['w', '2', 'My flight is an hour late'], ['w', ' car 3', 'I\u2019m outside'], ['t', '4', 'Can I get one for 6 AM tomorrow?']),
    s(['Your cars and your riders, in one list.', 'He asks where the car is. The answer is here.'], ['t', '3', 'Where is my car?'], ['w', ' car 1', 'Two minutes, there\u2019s a light'], ['e', '1', 'We need a van every day for our office', { of: 'Every day' }]),
  ],
  rents: [
    s(['One wants it longer, one brings it back broken.', 'Longer, broken, booked. You see all three here.'], ['w', '2', 'Can we keep it until Tuesday?'], ['w', '4', 'This came off. Look', { pic: 'box.jpg' }], ['e', '1', 'We need three of them in March', { of: 'Three in March' }]),
    s(['What\u2019s out, what\u2019s coming back, who\u2019s asking.', 'The yard and the customer in one list.'], ['w', ' yard', 'The big one is back, and it\u2019s clean'], ['t', '3', 'Do you bring it, or do I pick it up?'], ['e', '2', 'Please send the bill to the office', { of: 'The bill' }]),
  ],
  deals: [
    s(['The buyer, the seller, the lawyer. One list.', 'An offer comes at nine at night. It\u2019s here.'], ['e', '2', 'We\u2019d go up to that, with the furniture', { of: 'Our offer' }], ['w', '4', 'Can we see it once more on Sunday?'], ['e', 'The lawyer', 'The contract is ready to sign', { of: 'Contract' }]),
    s(['Who wants to see which one, and who said yes.', 'Who\u2019s warm, who\u2019s waiting, who\u2019s signing.'], ['w', '3', 'Is the one with the yard still there?', { pic: 'house.jpg' }], ['t', '1', 'The bank said yes'], ['e', '2', 'We\u2019re selling. What\u2019s it worth?', { of: 'Our house' }]),
  ],
  care: [
    s(['A family asks, the night nurse answers. One list.', 'Every floor writes to one place.'], ['w', ' second floor', 'Mr. Weiss ate well today'], ['t', '2', 'Can I come at three?'], ['e', 'The pharmacy', 'It comes before six', { of: 'Tonight' }]),
    s(['Who can\u2019t come tonight, and who asks how he is.', 'The shift and the family, in one list.'], ['w', ' nights', 'I can\u2019t come tonight, my car broke'], ['w', '3', 'How did he sleep?'], ['e', '4', 'Here are the papers you asked for', { of: 'Papers' }]),
  ],
  office: [
    s(['A client\u2019s change, and the one who does it.', 'What they changed stands with their job.'], ['e', '2', 'One more round, please. The blue is too dark', { of: 'Almost' }], ['w', ' at the desk', 'New version is up', { pic: 'plan.jpg' }], ['t', '4', 'Can we talk about next month?']),
    s(['Everybody in your office sees the same talk.', 'No "did you see my email?" any more.'], ['e', '3', 'Go ahead. We like it', { of: 'Yes' }], ['w', '1', 'Who do I send the files to?'], ['e', '2', 'Can we get the bill by the first?', { of: 'The bill' }]),
  ],
  any: [
    s(['Three people, three ways, one list.', 'However they write, it stands in one place.'], ['w', '2', 'Can you send me a price?'], ['e', '4', 'Please change our address', { of: 'New address' }], ['t', '1', 'I\u2019ll be there at ten']),
    s(['You see who waits, and who has it.', 'It isn\u2019t on somebody\u2019s phone. It\u2019s here.'], ['t', '3', 'Is it ready?'], ['w', '1', 'Look, it came like this', { pic: 'box.jpg' }], ['e', '2', 'We\u2019d like to order again', { of: 'Same again' }]),
    s(['Your people write to it, too.', 'Your team and your customers, side by side.'], ['w', ' outside', 'Done here. Where next?'], ['e', '3', 'Thank you, that was fast', { of: 'Thank you' }], ['t', '4', 'Do you have a minute at three?']),
  ],
};
/** For the checks. */ export const LANDS = BY;

const CH: Record<In[0], Channel> = { w: 'whatsapp', t: 'sms', e: 'email' };
let his: { of: string; set: Set_; ids: ID[] } | null = null;
/** Somebody new. */ export const letsLand = (): void => { his = null; };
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
