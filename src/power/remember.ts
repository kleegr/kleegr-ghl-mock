/**
 * It remembered (demo-system/POWER.md, the second one). Weeks ago this customer wrote one line that everybody forgets: the bell doesn't work, just knock. Today they write about something
 * else, and the AI answers with it in mind. Words.tsx lights both up and lets the old words fly into the answer, so he sees where it has it from.
 * message.talk asks here before it begins, so it's in every talk of every trade, in all four ideas, by voice too: the old line stands in their talk then, right behind what they
 * wrote last time, and the answer gets half a sentence more. Only for somebody who was a customer before, and each of them once: a second customer with the same bell, and nobody believes it.
 * How to read a line: trade | what they wrote then, in {} what lifts off | what's added to the answer, in {} where it lands. The first letter says which kind of talk it belongs to:
 * o somebody goes there, i they come in, c a desk has it, s an order.
 */
import { addDays, at, startOfDay, weekday } from '@/data/hours';
import { newId } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { Contact, Conversation, ID, Message } from '@/types';
import { power } from './on';

export type Way = 'o' | 'i' | 'c' | 's';
export interface Memory { way: Way; old: string; now: string }

const rows = (t: string) => t.trim().split('\n').map((l) => l.split(' | ')) as [string, string, string][];
/** For everybody, by the kind of talk, one after the other. */
export const ANYBODY: Memory[] = rows(`
o | One more thing: {the bell doesn't work, just knock} | They'll {knock}, I remember your bell.
o | {Come to the side door}, please, the front one sticks | They come {to the side door}, like last time.
o | Please {not in the driveway}, it's the neighbor's | And they {park on the street}, not in the neighbor's driveway.
i | {I'm always ten minutes late}, sorry | And I {left ten minutes free before you}, just in case.
i | {I can't pick up at work}, write me | And I {write, I don't call}. You can't pick up at work.
i | Last time {I waited half an hour} | And {you don't wait this time}, I made sure.
c | {Write me here, I never open my email} | And {it comes here, not by email}. I know you.
c | {Short, please}. I don't read long letters | And {I keep it short}, I know.
c | {Call after 8}, before that the house is full | And we call {after 8}, when it's quiet by you.
s | {I can't pick up in the daytime}, write me | And I {write, I don't call}, like you want it.
s | Nobody home? {Leave it with the neighbor} | Nobody home? It goes {to the neighbor}, like last time.
s | Last time {it came a day late} | And {not a day late this time}, I marked it.
`).map(([way, old, now]) => ({ way: way as Way, old, now }));

/** What only this trade knows. The key as in the shop of templates, without the "own-". */
const KNOWS = `
electricians | o {The bell doesn't work}, just knock | They'll knock, {and fix that bell too}.
home-services | o {The main valve is behind the dryer}, it took us an hour to find | And they know, the valve is {behind the dryer}.
solo-contractor | o {The main valve is behind the dryer}, it took us an hour to find | And I know, the valve is {behind the dryer}.
own-pest-control | o They {came in behind the stove} last time | And we look {behind the stove} first, like last time.
own-home-inspector | o {I want to come along} and see the attic myself | And {you come along}, I know you want to see the attic.
property-management | o {Call before you come up}, the baby sleeps | And they {call before they come up}, for the baby.
construction | c {My mother decides}, not me | And {your mother gets the picture} first. She decides.
retail | s Nobody home? {Leave it with the neighbor} | Nobody home? It goes {to the neighbor}, like last time.
insurance | c {The builder wants it by email}, not on WhatsApp | And it goes {to the builder by email}, like last time.
mortgage | c {I can't pick up at work}, write me | {I'm writing}, you can't pick up at work.
accounting | c {My bookkeeper has all the papers} | And {your bookkeeper gets a copy}, all the papers are there.
law-firm | c {I can only come after 5} | And {we meet after 5}, I know.
staffing | c {Send us Moshe again}, he was great | And {Moshe is one of them}, you liked him.
e-commerce | c {Don't leave it outside}, the last one got wet | And they {don't leave it outside}. The last one got wet.
nonprofit | c I can drive, but {no stairs} | And {no stairs}, I remember.
travel-agency | c {Never again with a stop}, not with four kids | Both {without a stop}. I remember last year.
restaurant | c {Two of us don't eat fish} | And {something without fish for two}, like last time.
own-catering | c {Two of us don't eat fish} | And {something without fish for two}, like last time.
own-fulfillment | c {The last boxes were too big}, it all shook around | And {the smaller boxes}, the last ones were too big.
coaching | c {I only have time at night} | And {we talk at night}, when your store is closed.
medical-dental | i The little one is scared. {A sticker helps} | And {the sticker is ready} for the little one.
salon-spa | i {Not the lavender}, please | And {no lavender}, I remember.
auto-repair | i {I need a ride back to work} when I leave it | And {we drive you back to work}, like last time.
event-venue | i {My mother can't do steps} | And we go in from the side, {no steps for your mother}.
gym | i {I have to be out by 8}, for the kids | And {you're out by 8}, for the kids.
school | i {My older one is in your third grade} | And {you see your third grader} on the way.
own-optical | i {He only wears blue} | And I {put the blue ones aside}. He only wears blue.
own-barber | i The little one only sits still {in the red car} | And {the red car is free} for the little one.
own-gown-rental | i {Miriam is a head taller} than the others | And {a long one for Miriam}, I remember.
own-day-camp | i {She doesn't go without her cousin} | And {her cousin's group has a place}, I looked.
own-day-care | i {He only sleeps with his blue blanket} | And {bring the blue blanket} along, let him feel at home.
own-nursery-school | i {She's shy the first week} | And {the first hour you stay}, she's shy in the beginning.
own-swim-lessons | i {She doesn't put her head under} | And {nobody makes her put her head under}.
own-art-classes | i {She likes clay better} | And {there's clay that day}, she likes it.
own-event-planner | i {I hate when it's too loud} | And {nothing too loud}, I remember.
own-ambulette | o {The last driver went too fast} | And {slowly}, I remember the last ride.
own-car-service | o {Please don't honk}, the baby sleeps | And {nobody honks}, I remember the baby.
own-courier | o If the desk is empty, {go up to the second floor} | Nobody there? The driver goes {up to the second floor}.
own-trucking | o {Your truck was too high} for our door | And {a lower truck}, the last one was too high for your door.
own-towing | o Not to the yard. {My mechanic is on Main Street} | And it goes {to your mechanic on Main Street}.
own-building-supplies | o {There's no elevator} on that job | And {two men come along}, there's no elevator.
own-landscaping-snow | o {Don't put the snow on the left}, my flowers are there | And {no snow on the left}, for your flowers.
own-pools | o {Close the gate}, the dog runs out | And they {close the gate}, because of the dog.
own-fences | o {The dog has to stay in} | And {no gap at the bottom}, for the dog.
own-trees | o {Not the swing tree}, please | And {nobody touches the swing tree}, I know.
own-sprinklers | o {Close the gate}, the dog runs out | And they {close the gate}, because of the dog.
own-paving | o {Leave me the basketball hoop} | And {the basketball hoop stays}, I know.
own-flooring | o {Shoes off}, please, we just did the hall | And {shoes off}, I remember the hall.
own-painting | o {The last paint smelled for a week} | And {a paint that doesn't smell}, I remember.
own-chimney-vents | o {The cover fell off} last winter | And we bring {a new cover}, yours fell off last winter.
own-roofing | o {My ladder is too short} for it | And we bring {the long ladder}.
own-locksmith | o {The key sticks}, has for a year | And while we're there {we fix the key that sticks}.
own-garage-doors | o {It's so loud it wakes the baby} | And we {make it quiet}, for the baby.
own-appliance-repair | o {Don't scratch the floor}, it's new | And {a blanket for your new floor}, I remember.
own-it-support | o {Don't restart the front desk}, please | And {nobody restarts the front desk}, I know.
own-party-rental | o {The last chairs squeaked} | And {chairs that don't squeak}, I looked.
own-balloons-booths | o {The wind took them} last time | And {tied down well}. I remember the wind.
own-dog-grooming | o {He bites when you touch his ears} | And {careful with his ears}, I remember.
own-piano-tuner | o {The low C buzzes} since the move | And we look {at that low C} too.
own-school-buses | o {Two of them get sick in the back} | And {two seats in front}, for the two who get sick.
own-interior-design | o {We have five boys}, nothing stays white | And {nothing white}. Five boys, I remember.
own-bakery | s {Not so sweet}, please, last time it was a lot | And {not so sweet this time}, I remember.
own-flowers | s {No lilies}, my mother sneezes | And {no lilies}, I remember.
own-grocery | s {The bananas green}, please, they have to last | And {the bananas green}, like always.
own-childrens-clothing | s {He grows so fast} | And if the 8 is small, {you change it}. He grows fast.
own-furniture | s {The last couch got stuck on our stairs} | And {two men for your stairs}, I remember the couch.
own-toys | s {Nothing with a siren}, please | And {nothing with a siren}, I promise.
own-food-distributor | s {Come before 7}, after that the store is full | And {before 7}, before your store is full.
own-paper-goods | s {Come through the back}, please | And they come {through the back}, like always.
own-office-coffee | s {Last time half of it was decaf} | And {no decaf}, I remember.
own-platters | s {Nobody ate the melon} | And {no melon}. Nobody ate it last time.
own-dry-cleaner | s {No starch}, please | And {no starch}, like always.
own-tailor | s {He grows}, leave a little inside | And we {leave a little inside}, he grows.
own-shoe-repair | s {The last ones were slippery} | And {soles that don't slip}, I remember.
own-print-shop | s {The blue came out purple} last time | And {the blue stays blue} this time.
own-embroidery | s {Small on the chest}, not big on the back | And {small on the chest}, like last time.
own-car-rental | s {The last one smelled of smoke} | And {one nobody smoked in}, I looked.
own-car-wash | s {Don't throw out my papers}, please | And {nobody touches your papers}, I know.
own-bikes | s {He's growing}, can the seat go up? | And {the seat goes up a little}, he's growing.
own-tool-rental | s {My new guy never held one} | And {we show your new guy} how it works.
own-shipping-abroad | s {One glass came broken} | And {wrapped twice}. One glass came broken last time.
own-used-cars | s {We're eight at home} | And {it seats all eight of you}.
own-vacation-rentals | s {The last house was full of ants} | And {no ants this time}, I asked.
own-self-storage | s {I can only come at night} | And {you can come at night}, I looked.
own-jewelry | s {It's a surprise, don't call the house} | And {nobody calls the house}. It's a surprise.
own-engraving | s {You wrote Shimon with one m} | And {this time I checked the name twice}.
own-framing | s {The last one was too shiny} | And {glass that doesn't shine}, I remember.
own-sewing-machines | s {I need one meanwhile} | And {you get one to use meanwhile}, like last time.
own-moving | c How much is it {to move a piano}? | And {with the piano}, you asked last time.
own-photographer | c {More of the grandparents} next time | And {more of the grandparents}, I remember.
own-videographer | c {Not so long}, nobody watches four hours | And {a short one too}. Nobody watches four hours.
own-music | c {Not so loud}, my grandmother sits in front | And {not so loud in front}, for your grandmother.
own-home-care | c {Send the same one}, he's used to her | And I'm asking {for the same one}, he's used to her.
own-car-leasing | c {The last one had a cable for everything} | And {one without all those cables}, I remember.
own-upholstery | c {The kids eat on them} | And {all three you can wipe}. I remember the kids.
own-recruiting | c {Somebody who stays}, please, the last one left after a week | And {three who want to stay}, I asked them.
own-signs | c {Nobody sees us at night} | And {one that lights up}, nobody sees you at night.
own-business-loans | c {Don't call the store}, my partner picks up | And {nobody calls the store}, I know.
own-web-design | c {I can't type}, make it easy | And {you change it by talking}. I know you don't type.
own-excavation | o {The lot is all mud}, bring boots | And {with boots}, I remember the mud.
own-cameras-alarms | o {All we ever saw was hats} | And {one low enough for faces}, not only hats.
own-bounce-houses | o {The plug in the yard is dead} | And {a long cable}, your plug outside is dead.
own-countertops | o {The last corner was sharp}, the little one cried | And {round corners}, for the little one.
own-closets-cabinets | o {The little one can't reach}, it's always me | And {low enough for the little one}, not only for you.
own-glass-mirrors | o {The last door banged} | And {a door that doesn't bang}, I remember.
own-ironwork | o {The last one wobbled} | And {this one doesn't wobble}, I remember.
own-junk-dumpsters | o {Put boards under it}, the driveway is new | And {boards under it}, your driveway is new.
own-lighting | s {The last bulbs were so white}, like a hospital | And {warm bulbs}, not like a hospital.
own-virtual-assistants | c {Somebody who isn't scared of my inbox} | And {somebody who isn't scared} of 4,000 emails.
`;
/** Each one with a letter for the kind of talk in front of what they wrote. */
export const TRADES: Record<string, Memory> = Object.fromEntries(rows(KNOWS).map(([key, old, now]) => [key, { way: old[0] as Way, old: old.slice(2), now }]));

/** What kind of talk it is, out of how it ends. Nothing = it ends some other way, and nobody adds anything to it. */
export function wayOf(last: string): Way | undefined {
  return /you get a text|on the way|we(?:'re| are) coming|we come and|there'll be|they'll be there|the day and the hour/i.test(last) ? 'o' : /\bbill\b|goes out today|on the truck|ready (?:tomorrow|tonight|in )/i.test(last) ? 's' : /time for (?:you|both|all)|come and (?:see|try)|bring it in|you're in\b|waits for you|for both|one after the other/i.test(last) ? 'i' : /hear (?:from us|today|who)|today\b|before thursday|this week|tomorrow|tonight|enough\.$|half an hour|they'll be ready|sign on your phone/i.test(last) ? 'c' : undefined;
}
/** The words without the marks, and where they stood. */
export function marked(t: string): { text: string; from: number; to: number } { const a = t.indexOf('{'), b = t.indexOf('}') - 1; return { text: t.replace(/[{}]/g, ''), from: a, to: b }; }
/** The memory for this talk: this trade's own first, then the ones for everybody. Each once. */
export function pick(kit: string, way: Way, used: ReadonlySet<string>): Memory | undefined { const own = TRADES[kit]; return [...(own?.way === way ? [own] : []), ...ANYBODY.filter((x) => x.way === way)].find((x) => !used.has(x.now)); }

/** What stands in a talk now and is remembered in the answer: Words.tsx looks here when the AI writes. */
export interface Known { old: ID; put: string; from: number; to: number; words: string; /** All of it, as it stands in the customer's card. */ note: string; /** The answer without it, and with it. */ was: string; now: string; done?: boolean }
export const known = new Map<ID, Known>();
/** The old lines, so that nobody takes them for something that just came in. */
export const planted = new Set<ID>();
const used = new Set<string>(), HOUR = 36e5, /** The third time it's a trick. */ MOST = 2; let visitor = -1;

/** Before a talk is played: the old line gets its place in it, and the answer half a sentence more. Gives the lines back, changed or as they were. */
export function remembers(p: Contact, lines: string[], channel: 'whatsapp' | 'sms' | 'email'): string[] {
  const s = useStore.getState(), now = Date.now(); if (s.visitor !== visitor) { visitor = s.visitor; used.clear(); known.clear(); planted.clear(); }
  const at_ = lines.reduce((n, l, i) => (l.startsWith('>') ? n : i), -1); if (!power.on || channel === 'email' || at_ < 0 || lines.length < 2 || used.size >= MOST || known.has(p.id) || /\]$/.test(lines[at_])) return lines;
  const way = wayOf(lines[at_]), m = way && pick(s.plan.kit ?? '', way, used), v = s.conversations.filter((c) => c.contactId === p.id && !c.group).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0]; if (!m || now - +new Date(v ? v.lastMessageAt : p.createdAt) < (v ? 12 : 20) * HOUR /* somebody new has nothing we could remember */ || v?.aiOff) return lines;
  const old = marked(m.old), add = marked(m.now); used.add(m.now); const id = stands(p, v, old.text, channel), note = old.text.replace(/^(?:one more thing: |please )/i, '').replace(/^[a-z]/, (x) => x.toUpperCase()); s.updateContact(p.id, { customFields: { ...p.customFields, good_to_know: note } }); known.set(p.id, { old: id, put: old.text.slice(old.from, old.to), from: old.from, to: old.to, words: add.text.slice(add.from, add.to), note, was: lines[at_], now: `${lines[at_]} ${add.text}` });
  return lines.map((l, i) => (i === at_ ? `${l} ${add.text}` : l));
}
/** This line as it was really written to them: whoever finishes a talk that was cut off asks here. */
export const asWritten = (who: ID | undefined, line: string) => { const k = who ? known.get(who) : undefined; return k && k.was === line ? k.now : line; };
/** It stands behind what they wrote last time. Did they never write here, though they're a customer: a short talk from some weeks ago. */
function stands(p: Contact, v: Conversation | undefined, words: string, channel: 'whatsapp' | 'sms'): ID {
  const s = useStore.getState(), id = v?.id ?? newId('conv'), mine = v ? s.messages.filter((m) => m.conversationId === v.id) : [], end = mine[mine.length - 1], t0 = v ? +new Date(v.lastMessageAt) : Math.max(+weekday(at(addDays(startOfDay(Date.now()), -(37 + (words.length % 20))), 11 * 60 + 18)), +new Date(p.createdAt) + 36e5);
  const line = (body: string, direction: Message['direction'], min: number): Message => ({ id: newId('msg'), conversationId: id, direction, channel: v && v.channel !== 'call' && v.channel !== 'email' ? v.channel : channel, body, createdAt: new Date(t0 + min * 6e4).toISOString(), status: 'read' });
  const l = [...(v ? [] : [line('Thank you, that\'s all we need. See you then!', 'outbound', 0)]), line(words, 'inbound', 4)], last = l[l.length - 1]; l.forEach((m) => planted.add(m.id));
  useStore.setState((x) => { const i = end ? x.messages.findIndex((m) => m.id === end.id) + 1 : 0; return { messages: [...x.messages.slice(0, i), ...l, ...x.messages.slice(i)], conversations: v ? x.conversations.map((c) => (c.id === id ? { ...c, lastMessageAt: last.createdAt, messageIds: [...c.messageIds, ...l.map((m) => m.id)] } : c)) : [...x.conversations, { id, contactId: p.id, channel, unread: false, lastMessageAt: last.createdAt, messageIds: l.map((m) => m.id) }] }; });
  return last.id;
}
