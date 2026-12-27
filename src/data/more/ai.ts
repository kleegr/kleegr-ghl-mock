/** What the deeper parts of the AI hold: whom a call goes to, calls nobody has to take, what's saved of a call, how a chat starts and what it does by itself, skills it was taught once, thumbs, and everything it wrote. */
import type { Contact, ID } from '@/types';
import type { BusinessPlan } from '../business';
import { mail, post } from '@/modules/office/write';
import { int } from '../rand';
import { ago, low, type Around } from './around';

/** The AI on the phone gives the call to a person: when, to whom, and what it says before it does. */
export interface Transfer { id: ID; agentId: ID; /** In his words: "it's urgent", "somebody asks for Rivky", "a job over $5,000". */ when: string; /** One of his people, */ to: ID | ''; /** or any other number. */ number: string; say: string; on: boolean; used: number }
/** A call the AI hung up on, so nobody had to. */
export interface SpamCall { id: ID; agentId: ID; number: string; at: string; why: string; seconds: number; /** Let through after all. */ ok?: boolean }
/** What a person did with a call that was written up. The rest is read out of the call itself (modules/ai/more/callNotes.ts). */
export interface CallNote { id: ID; callId: ID; outcome?: string; /** Changes he took the tick off. */ off?: string[]; /** Changes he put in his own words. */ words?: Record<string, string>; savedAt?: string; did?: string[] }
/** The chat agent writes first, or knows these words. */
export type StarterWhen = 'words' | 'form' | 'noshow' | 'late' | 'new' | 'missed';
export interface Starter { id: ID; agentId: ID; when: StarterWhen; /** For "words": what the customer writes. */ words: string; say: string; on: boolean; used: number }
/** What the chat agent does by itself while it talks. */
export type ActKind = 'field' | 'automation' | 'stop' | 'tag' | 'task';
export interface AgentAct { id: ID; agentId: ID; kind: ActKind | /** On the phone: a text while they talk. `what` is the text. */ 'text'; /** When, in his words. For a field: nothing, it's filled as soon as the customer says it. */ when: string; /** The field, the automation (its id), the tag, or the to do. */ what: string; on: boolean; used: number }
/** The AI keeps quiet with this customer until somebody lets it talk again. */
export interface BotStop { id: ID; contactId: ID; agentId: ID; at: string; why: string }
/** Taught once: a round of questions it does with one press, or the way he writes. */
export interface Skill { id: ID; name: string; words: string; kind: 'round' | 'way'; on: boolean; used: number; at: string; lastAt?: string }
export interface Thumb { id: ID; up: boolean; q: string; a: string; at: string; talkId?: ID; turnId?: ID; why?: string }
export type WrittenFor = 'post' | 'blog' | 'funnel' | 'website' | 'email' | 'talk';
export interface Written { id: ID; type: 'text' | 'picture'; for: WrittenFor; /** What was asked for. */ ask: string; text: string; at: string; /** How many ways it wrote it. */ ways: number; /** Where it stands now. */ ref?: ID; used?: boolean }

export interface AiMore { transfers: Transfer[]; spamCalls: SpamCall[]; callNotes: CallNote[]; starters: Starter[]; agentActs: AgentAct[]; botStops: BotStop[]; skills: Skill[]; thumbs: Thumb[]; written: Written[] }

export function aiMore(p: BusinessPlan, x: Around): AiMore {
  const own = p.owner.split(' ')[0], office = x.users.filter((u) => !u.field), second = office[1] ?? x.users[1] ?? x.users[0], S = x.products.filter((q) => q.kind === 'service'), s = (i: number) => S[i % Math.max(1, S.length)] ?? x.products[0], n = (i: number) => low(s(i)?.name ?? 'our work');
  const account = { name: p.name, owner: p.owner, town: p.town, phone: '(845) 555-0100', trade: p.trade, work: p.work } as Parameters<typeof post>[2], first = (c?: Contact) => c?.firstName || c?.lastName || 'you';

  const transfers: Transfer[] = [
    { id: 'tr_1', agentId: 'va_1', when: 'It\'s urgent', to: 'u_me', number: '', say: `I'm putting you through to ${own}. One moment.`, on: true, used: int('tr1', 3, 9) },
    { id: 'tr_2', agentId: 'va_1', when: 'It\'s about a bill', to: second?.id ?? 'u_me', number: '', say: `${second?.name.split(' ')[0] ?? own} does the bills. I'm putting you through.`, on: false, used: 0 },
  ];
  const WHY = ['A recording: "about your business listing"', 'Wanted to sell a loan', 'Nobody spoke', 'A recording: "your warranty is running out"', 'Wanted to sell ads', 'Called and hung up, four times in a row', 'A recording in another language'];
  const spamCalls: SpamCall[] = Array.from({ length: 9 }, (_, i) => ({ id: `sp_${i + 1}`, agentId: 'va_1', number: `(${['312', '888', '702', '833', '213', '888', '469', '800', '305'][i]}) 555-01${String(int(`sp${i}`, 10, 99))}`, at: ago(`sp${i}`, i * 3, i * 3 + 2), why: WHY[i % WHY.length], seconds: int(`sps${i}`, 4, 14) }));

  const starters: Starter[] = [
    { id: 'gs_1', agentId: 'ca_1', when: 'words', words: 'price list', say: `Hi! For which one: ${n(0)}, ${n(1)} or something else?`, on: true, used: int('gs1', 4, 19) },
    { id: 'gs_2', agentId: 'ca_1', when: 'noshow', words: '', say: 'Hi {first}, we missed you today. Should I look for another time?', on: false, used: 0 },
    { id: 'gs_3', agentId: 'ca_1', when: 'form', words: '', say: 'Hi {first}, your form is here, thank you. What\'s the best day for you?', on: false, used: 0 },
  ];
  const agentActs: AgentAct[] = [
    { id: 'ac_1', agentId: 'ca_1', kind: 'field', when: '', what: 'Address', on: true, used: int('ac1', 8, 30) },
    { id: 'ac_2', agentId: 'ca_1', kind: 'stop', when: 'Somebody writes "stop"', what: '', on: true, used: 1 },
    { id: 'ac_3', agentId: 'ca_1', kind: 'tag', when: 'Somebody asks for a price', what: 'asked for a price', on: false, used: 0 },
  ];

  const skills: Skill[] = [
    { id: 'sk_1', name: 'Morning round', kind: 'round', words: 'What\'s on for today? Who\'s waiting for an answer? Who owes me money?', on: true, used: 11, at: ago('sk1', 30, 34), lastAt: ago('sk1l', 1, 1) },
    { id: 'sk_2', name: 'Before I call somebody', kind: 'round', words: 'Tell me about {who}. What does {who} owe me?', on: true, used: 6, at: ago('sk2', 22, 26), lastAt: ago('sk2l', 2, 4) },
    { id: 'sk_3', name: 'The way I write', kind: 'way', words: `Short, two sentences at most. Sign with ${own}.`, on: false, used: 0, at: ago('sk3', 9, 12) },
  ];
  const thumbs: Thumb[] = ([[true, 'Who owes me money?', 'It counted every open bill, the oldest first.'], [true, 'What\'s free tomorrow?', 'Two hours in the morning, one in the afternoon.'], [false, 'Which estimates are still open?', 'It left out the ones from last year.', 'I wanted to see last year too'], [true, 'Who is my best customer?', 'By what they paid, not by how often they came.']] as [boolean, string, string, string?][]).map(([up, q, a, why], i) => ({ id: `th_${i + 1}`, up, q, a, why, at: ago(`th${i}`, i * 3 + 1, i * 3 + 3) }));

  const text = (i: number, tone: 'warm' | 'short' | 'offer') => post(s(i)?.name ?? '', tone, account, x.products, i), letter = mail(n(2), account, x.products), quiet = mail(`it's been a while, and we have time for ${n(3)}`, account, x.products);
  const written: Written[] = ([
    ['text', 'post', `A post about ${n(0)}`, text(0, 'warm'), 1, 3], ['text', 'email', `An email about ${n(2)}`, `${letter.subject}\n\n${letter.body}`, 3, 2], ['picture', 'post', `A picture for ${n(1)}`, s(1)?.name ?? p.trade, 5, 4], ['text', 'talk', `An answer to ${first(x.contacts[4])}`, `Hi ${first(x.contacts[4])}, yes, that's still good. Tuesday at 10 or at 2, which is better?`, 6, 1],
    ['text', 'website', `A page for ${n(1)}`, `${s(1)?.name}. ${s(1)?.about ?? 'What it is, what it costs, and when we can come.'}\n\nPick a time, and you hear from us today.`, 9, 2], ['text', 'blog', `What does ${n(0)} cost?`, `What does ${n(0)} cost?\n\nIt depends on three things, and we tell you all three before we start.\n\nThe first is how big it is. The second is how it looks underneath. The third is when you need it.\n\nCall us, and you get the price in writing.`, 13, 1], ['text', 'post', `Three days open next week`, text(1, 'short'), 16, 2],
    ['text', 'email', 'For the ones we didn\'t see for a while', `${quiet.subject}\n\n${quiet.body}`, 20, 2], ['picture', 'website', 'The picture on top of the front page', p.trade, 24, 6], ['text', 'funnel', `A page that asks one question, for ${n(2)}`, `Do you need ${n(2)} this month?\n\nYes, call me today. / Not yet, send me the price.`, 27, 2],
  ] as [Written['type'], WrittenFor, string, string, number, number][]).map(([type, of, ask, words, days, ways], i) => ({ id: `wr_${i + 1}`, type, for: of, ask, text: words, ways, at: ago(`wr${i}`, days), used: i % 3 !== 2 }));
  // the two months before
  const KINDS: WrittenFor[] = ['post', 'talk', 'email', 'post', 'talk', 'post'], older = Array.from({ length: 24 }, (_, i): Written => { const of = KINDS[i % KINDS.length], k = i + 3, who = first(x.contacts[(i * 3 + 7) % Math.max(1, x.contacts.length)]), m = mail(n(k), account, x.products, i); return { id: `wr_${i + 11}`, type: 'text', for: of, ask: of === 'talk' ? `An answer to ${who}` : of === 'email' ? `An email about ${n(k)}` : `A post about ${n(k)}`, text: of === 'talk' ? [`Hi ${who}, thank you for asking. Yes, we do ${n(k)}. Which day is good for you?`, `Hi ${who}, it's on the calendar. You get a text the day before.`, `Hi ${who}, the bill is in this message. Any question, just answer here.`][i % 3] : of === 'email' ? `${m.subject}\n\n${m.body}` : text(k, (['warm', 'short', 'offer'] as const)[i % 3]), ways: int(`wrw${i}`, 1, 3), at: ago(`wro${i}`, 29 + Math.round(i * 1.3)), used: i % 5 !== 4 }; });
  return { transfers, spamCalls, callNotes: [], starters, agentActs, botStops: [], skills, thumbs, written: [...written, ...older] };
}
