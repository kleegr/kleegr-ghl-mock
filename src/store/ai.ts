import type { AgentSession, AiUsage, AskTalk, AskTurn, Channel, ChatAgent, Gap, ID, Knowledge, KnowledgeBase, KnowledgeDoc, Message, OfficeAgent, OfficeRun, VoiceAgent } from '@/types';
import { readDay, readTime } from '@/assistant/time';
import { addDays, at, dayKey, MIN, minuteOf, startOfDay, weekday } from '@/data/hours';
import { ROBOT, asks, declines, fits, reply, wantsAnswer, wantsCall, wantsPerson, withUs, type Reply } from '@/data/answers';
import { asKnown, findPassages } from '@/data/passages';
import { backOn, closed, restDay, restIn } from '@/people/rest';
import { either, timesIn } from '@/people/times';
import { dayOf, pair } from '@/people/wish';
import { minutesOf, openings } from './calendars';
import { actsFor, follow, insteadOf, keeps, priceRule, SPEAKS, starterFor, transferFor } from '@/modules/ai/more/mind';
import { doActs } from '@/modules/ai/more/deeds';
import { isMade, newId, nowIso, replace, spoken, type Get, type Set } from './base';

/** What somebody has with us already, people/live.ts puts it in: gives back what has to happen instead of an ordinary answer. */
/** Whoever a story on the empty screen answers itself, word for word: the AI of the front desk keeps out of that talk (P34). */
export const handsOff = new Set<ID>();
/** While a whole talk is played word for word (message.talk): nobody else writes in between, no automation, no AI, and he doesn't answer by himself. */
export const given = new Set<ID>();
export const ownThing: { /** The visitor plays this customer himself: then the AI answers by itself, nothing waits for the office. */ his?: (contactId: ID) => boolean; /** He's somebody new, and the visitor writes himself (people/his.ts). */ newHis?: (contactId: ID) => boolean; answer?: (contactId: ID, m: Message, log?: (did: string) => void) => boolean; of?: (contactId: ID, m: Message) => (() => void) | undefined; /** Somebody new says what he needs: the same head as on the phone (people/texts.ts). */ desk?: (contactId: ID, words: string, before: string[], /** One of his rules said hello already. */ greeted?: boolean, /** A customer from before, and nothing else had an answer: she helps him the same as on the phone. */ any?: boolean) => { text: string; at?: number; title?: string } | undefined; /** What he wants is about something he has with us already: what we say to that. */ about?: (contactId: ID, words: string) => string | undefined; starts?: (contactId: ID, words: string) => boolean; /** Tried out by somebody who plays a customer: it keeps the thread of the talk (modules/ai/more/talk.ts). */ talk?: (words: string, history: string[], r: Reply, k: { free: string[]; noPrice: boolean; asks: boolean; /** What he wrote under Goals. */ goals?: string[] }) => Reply | undefined; /** He's in, and we don't know who he is yet: the question for it. */ who?: (words: string, history: string[]) => string | undefined } = {};

/** A working hour some days back, never on a day of rest. */
const past = (days: number, minute: number) => new Date(weekday(at(addDays(startOfDay(Date.now()), -days), minute))).toISOString();
export interface AiSlice {
  addChatAgent: (x?: Partial<ChatAgent>) => ChatAgent;
  updateChatAgent: (id: ID, patch: Partial<ChatAgent>) => void;
  removeChatAgent: (id: ID) => void;
  /** Tells the agent what to be, or what to change. It asks back when something's missing and says what it did. */
  tellAgent: (id: ID, words: string) => string;
  addVoiceAgent: (x?: Partial<VoiceAgent>) => VoiceAgent;
  updateVoiceAgent: (id: ID, patch: Partial<VoiceAgent>) => void;
  /** The same for the phone: "only at night", "it should say Keelson, not hello", "never a price". */
  tellVoice: (id: ID, words: string) => string;
  removeVoiceAgent: (id: ID) => void;

  /** The knowledge bases. An agent answers from one of them (`kb`), the first one when nothing is said. */
  bases: KnowledgeBase[];
  addBase: (name: string) => KnowledgeBase;
  updateBase: (id: ID, patch: Partial<KnowledgeBase>) => void;
  /** With everything in it. Its agents answer from the first one then. */
  removeBase: (id: ID) => void;
  baseDocs: KnowledgeDoc[];
  addDoc: (x: Omit<KnowledgeDoc, 'id' | 'at'>) => KnowledgeDoc;
  updateDoc: (id: ID, patch: Partial<KnowledgeDoc>) => void;
  removeDoc: (id: ID) => void;
  /** Asks the knowledge itself, one base or all of them, and says where the answer stands. */
  askBases: (words: string, baseId?: ID) => { text: string; known: boolean; from?: { base: ID; what: string; entry?: ID } };

  addKnowledge: (q: string, a: string, from?: Knowledge['from'], base?: ID) => Knowledge;
  updateKnowledge: (id: ID, patch: Partial<Knowledge>) => void;
  removeKnowledge: (id: ID) => void;
  addGap: (q: string, from: string, agentId?: ID, base?: ID) => void;
  /** Type the answer once, and it knows it. */
  answerGap: (id: ID, a: string) => void;
  removeGap: (id: ID) => void;

  addOfficeAgent: (x: Pick<OfficeAgent, 'name' | 'about' | 'starts'> & { on?: boolean }) => OfficeAgent;
  updateOfficeAgent: (id: ID, patch: Partial<OfficeAgent>) => void;
  removeOfficeAgent: (id: ID) => void;
  /** It worked once: what it did, or what waits for a yes. */
  addOfficeRun: (id: ID, run: Omit<OfficeRun, 'id'>) => ID;
  updateOfficeRun: (id: ID, runId: ID, patch: Partial<OfficeRun>) => void;
  setAiLimit: (n: number) => void;
  /** Billed by use: the AI worked, so the month's sum goes up. */
  spendAi: (name: string, amount: number) => void;

  /** Talks of this visit with Ask AI. The ready ones stand in modules/ai/askNow.ts. */
  askTalks: AskTalk[];
  /** ask = before every change. most = only before messages, money and taking away. full = never. */
  askMode: 'ask' | 'most' | 'full';
  setAskMode: (m: 'ask' | 'most' | 'full') => void;
  /** Goes on with a talk, or begins one. Gives back its id. */
  addAskTurns: (talk: Partial<AskTalk> | undefined, turns: Omit<AskTurn, 'id'>[]) => ID;
  /** The talk that's open on the page. '' = a new one. */
  askOpen: ID;
  setAskOpen: (id: ID) => void;
  updateAskTurn: (talkId: ID, turnId: ID, patch: Partial<AskTurn>) => void;
  updateAskTalk: (id: ID, patch: Partial<AskTalk>) => void;
  removeAskTalk: (id: ID) => void;

  /** The AI in the chats had a message: it answers, writes a draft, or hands over. */
  agentTurn: (contactId: ID, m: Message) => void;
  /** What it would answer this customer now. */
  answerFor: (contactId: ID) => string | undefined;
  /** Try a question on an agent, chat or phone. history = everything said before, both sides. */
  tryAgent: (id: ID, words: string, history?: string[], contactId?: ID) => Reply;
  /** The next free times on a calendar. */
  /** `perDay`: how many of one day, two when they're only offered. */
  freeTimes: (calendarId?: ID, count?: number, minutes?: number, perDay?: number) => number[];
}
/** Where the first business's own questions and answers stand. */
export const FIRST_BASE = 'kb_1';
export const baseOf = (k: { base?: ID }) => k.base ?? FIRST_BASE;
export const baseName = (b: KnowledgeBase, s: { account: { name: string } }) => b.name || s.account.name;
/** The base an agent answers from. */
export const baseFor = (s: Pick<AiSlice, 'bases'>, a?: { kb?: ID }) => s.bases.find((b) => b.id === a?.kb)?.id ?? s.bases[0]?.id;
/** A question nobody could answer belongs to the base of the agent that was asked. */
export const gapBase = (s: Pick<AiSlice, 'bases'> & { chatAgents: ChatAgent[]; voiceAgents: VoiceAgent[] }, g: Gap) => (g.base && s.bases.some((b) => b.id === g.base) ? g.base : undefined) ?? baseFor(s, s.chatAgents.find((a) => a.id === g.agentId) ?? s.voiceAgents.find((a) => a.id === g.agentId));
const tidy = (w: string) => w[0].toUpperCase() + w.slice(1).replace(/[.!]+$/, '');
/** Somebody wrote "stop": the last thing the AI says to him. */
const STOPS = 'Okay, I\'m quiet now. From here on a person reads it.';
/** What no client has yet. Said straight, nothing is changed. */
const cannot = (low: string) => (/whats ?app/.test(low) ? 'On WhatsApp it doesn\'t answer by itself yet. Your WhatsApps come into the inbox, and you and your people answer there. Texts, website chat, Instagram and Facebook it can do.' : /yiddish|hebrew/.test(low) ? 'Yiddish and Hebrew it can\'t do. English and Spanish it can, and a few more on the phone.' : '');
/** A sentence that is a rule: puts it in, puts it in place of the one it changes, or takes one out. */
function ruled(rules: string[], w: string): { list: string[]; did: string; price?: boolean } | undefined {
  const low = w.toLowerCase().replace(/^(ok(ay)?|so|please|no|yes|fine)[,.]? /, ''), price = (r: string) => /pric|cost|how much/i.test(r) && !/isn'?t on the list/i.test(r);
  if (/^(forget|remove|take out|take away|drop|delete) /.test(low)) { const has = low.split(/\W+/).filter((x) => x.length > 3 && !/^(forget|remove|take|away|drop|delete|rule|about|that|with|the)$/.test(x)), out = rules.filter((r) => has.some((x) => r.toLowerCase().includes(x.slice(0, 5)))); return out.length ? { list: rules.filter((r) => !out.includes(r)), did: `the rule "${out[0]}" is gone`, price: out.some(price) } : undefined; }
  if (/^(you can |it can |it may )?(say |tell (them |him )?|give )?(it'?s |about |around |starting )?from [^ ]+/.test(low) && rules.some(price)) { const from = tidy(w.replace(/^.*?\bfrom /i, 'from ')); return { list: [...rules.filter((r) => !price(r)), `If somebody asks for the price, say: ${from}`], did: `about the price it says "${from}" now`, price: true }; }
  if (/^(you can |it can |it may |let it )(say|tell|give).*(price|cost)/.test(low)) return { list: rules.filter((r) => !price(r)), did: 'it may say the prices on your list', price: true };
  if (/\b(never|don'?t|do not|not allowed|only|always|must|mustn'?t|if (somebody|someone|anybody|they|he|a customer)|when (somebody|someone|anybody|they|a customer)|unless|no matter)\b/.test(low) || /^(first )?ask |^(not|no) (on|before|after|in|more) /.test(low) || /\b(say|says) .*\b(not|instead of) (hello|hi)\b/.test(low)) { const r = tidy(w.replace(/^(ok(ay)?|so|please|yes)[,.]? /i, '')), mine = price(r); return { list: [...rules.filter((x) => x.toLowerCase() !== r.toLowerCase() && !(mine && price(x))), r], did: `"${r}" is one of its rules now`, price: mine }; }
  return undefined;
}
/** When somebody calls him back: today while they're open, else the next day they work. */
const callDay = (h: (number[] | null)[]): { words: string; at: number } => {
  const now = new Date(), min = now.getHours() * 60 + now.getMinutes(); for (let i = 0; i < 12; i++) { const d = addDays(startOfDay(Date.now()), i), o = h[new Date(d).getDay()]; if (!o || restDay(+d + 12 * 60 * MIN) || (!i && min > o[1] - 30)) continue; return { words: i === 0 ? 'today' : i === 1 ? 'tomorrow' : new Date(d).toLocaleDateString('en-US', { weekday: 'long' }), at: i ? at(d, o[0]) : Math.max(Date.now(), at(d, o[0])) }; } return { words: 'soon', at: Date.now() };
};
const onlyThanks = (t: string) => t.length < 90 && !t.includes('?') && /^c\b|\b(thanks?|thank you|perfect|great|wonderful|ok|okay|got it|see you|all good|noted|done)\b/i.test(t) && !/\b(need|want|call me|send me|change|cancel|can't|doesn't|don't|wrong|not)\b/i.test(t);
export const usedAi = (u: AiUsage) => Math.round(u.used.reduce((t, x) => t + x.amount, 0) * 100) / 100;

export const aiSlice = (set: Set, get: Get): AiSlice => {
  /**
   * The two hours it may offer now. They keep to its rules ("never on Friday"), to the day the customer
   * named, and once offered they stay the same two until he picked one.
   */
  const times = (rules: string[], calendarId: ID | undefined, words = '', history: string[] = []) => {
    const full = (x: string) => x.toLowerCase().replace(/(\b[a-z]+(?:, [a-z]+ \d+)?) at ([\d:]+ [ap]m) or ([\d:]+ [ap]m)/g, '$1 at $2 or $1 at $3'), no = declines(words), was = no ? full(history.join(' ')) : '', late = Number(words.match(/\bafter (\d{1,2})\b/i)?.[1] ?? 0), part = /\b(?:evening|tonight|at night|after work)\b/i.test(words) ? 17 * 60 : /\b(?<!good )afternoon\b/i.test(words) ? 12 * 60 : 0, early = !late && !part && /\b(?<!good )morning\b/i.test(words), from = late ? (late < 8 ? late + 12 : late) * 60 : part, far = readDay(words), some = get().freeTimes(calendarId, far ? 160 : 60, 45, from || early ? 11 : 2).filter((t) => fits(rules, t) && !was.includes(spoken(t).toLowerCase())), his = some.filter((t) => minuteOf(t) >= from && (!early || minuteOf(t) < 12 * 60)), /* closed in the evening: then the latest of that day */ all = his.length > 1 || late ? his : from ? some.filter((t) => minuteOf(t) >= from - 180) : some, said = full(history[history.length - 1] ?? ''), same = no ? [] : all.filter((t) => said.includes(spoken(t).toLowerCase())); if (same.length) return same.slice(0, 2);
    const day = (no ? [words] : [words, ...[...history].reverse()]).map((w) => (/\bor\b.*\?$/.test(w) ? undefined : readDay(w))).find(Boolean), then = day ? all.filter((t) => dayKey(t) === dayKey(day)) : [], hour = readTime(words), near = hour === undefined ? then : [...then].sort((a, b) => Math.abs(minuteOf(a) - hour) - Math.abs(minuteOf(b) - hour));
    return then.length > 1 ? near.slice(0, 2).sort((a, b) => a - b) : [...then, ...all.filter((t) => !then.includes(t))].slice(0, 2).sort((a, b) => a - b);
  };
  const known = (rules: string[], free: number[], short = false, contactId?: ID, base?: ID | 'all', words = '', langs?: string[]) => { const s = get(), in_ = (k: { base?: ID }) => base === 'all' || baseOf(k) === base, more = findPassages(words, s.baseDocs.filter(in_)).slice(0, 1), his = contactId && s.appointments.filter((x) => x.contactId === contactId && x.status === 'confirmed' && +new Date(x.startTime) > Date.now()).sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime))[0]; return { his: his ? spoken(his.startTime) : undefined, account: s.account, knowledge: [...s.knowledge.filter(in_), ...more.map((p) => asKnown(p, words))], products: s.products, free: free.map(spoken), rules, short, langs, team: s.users.filter((u) => u.status !== 'disabled').map((u) => u.name.split(' ')[0]), areas: s.areas, towns: [...new Set(s.contacts.map((c) => c.town ?? '').filter(Boolean))] }; };
  /** A talk goes into the logs: one line per customer and day, not one per answer. */
  const log = (a: ChatAgent, contactId: ID, m: Message, did?: string) => set((s) => {
    const was = s.sessions.find((x) => x.agentId === a.id && x.conversationId === m.conversationId && Date.now() - +new Date(x.at) < 12 * 60 * MIN);
    if (was) return { sessions: s.sessions.map((x) => (x.id === was.id ? { ...x, messages: x.messages + 2, minutes: Math.max(x.minutes, Math.round((Date.now() - +new Date(x.at)) / MIN)), did: did && !x.did.includes(did) ? [...x.did, did] : x.did } : x)) };
    const n: AgentSession = { id: newId('ses'), agentId: a.id, contactId, channel: m.channel, at: nowIso(), minutes: 1, messages: 2, did: did ? [did] : [], conversationId: m.conversationId }; return { sessions: [n, ...s.sessions] };
  });
  const touched = (l: KnowledgeBase[], id?: ID) => replace(l, id ?? '', { updatedAt: nowIso() });
  /** What it answers out of what it knows: the plain answer, before anything he set on the agent (tryAgent). */
  const answers = (id: ID, words: string, history: string[] = [], contactId?: ID): Reply => {
    const s = get(), a = s.chatAgents.find((x) => x.id === id) ?? s.voiceAgents.find((x) => x.id === id), rules = a ? ('goals' in a ? [...a.rules, ...a.goals] : a.rules) : [];
    // Shabbos and Yom Tov, in any words: closed, and Sunday (src/people/rest.ts). Water and fire don't wait for that
    const rest = /flood|\bfire\b|smell gas|gas (leak|smell)|smoke|burst|emergency|(speak|talk) to (a|the|some)/i.test(words) ? undefined : restIn(words);
    if (rest?.how === 'ask') { const l = s.freeTimes(a?.calendarId, 60, 45, 8).filter((t) => fits(rules, t) && (rest.other.length ? rest.other.includes(dayOf(t)) : new Date(t).getDay() === 0)), two = pair(l).map(spoken); return { text: `${closed(rest)} ${two.length > 1 ? `${either(two)}, which is better?`.replace(/^./, (x) => x.toUpperCase()) : `${backOn().words} we're back.`}`, offers: two.length > 1 || undefined }; }
    if (rest?.how === 'good') return { text: rest.name === 'the weekend' ? 'You too, thank you!' : `Good ${/yom tov/i.test(rest.name) || !rest.week ? 'Yom Tov' : 'Shabbos'} to you too!` }; if (rest?.how === 'keeps') return { text: 'Yes, on Shabbos and Yom Tov we\'re closed. What can I do for you?' };
    if (wantsCall(words) && !wantsPerson(words)) return { text: `Of course. Somebody calls you ${callDay(s.account.hours).words}.`, hand: true };
    const wish = times(rules, a?.calendarId, words, history), free = wish.length > 1 || readDay(words) ? wish : times(rules, a?.calendarId, '', history) /* "something this week?", and this week is full */, r1 = reply(words, known(rules, free, !!a && 'role' in a && /one short sentence/.test(a.role), contactId, baseFor(s, a), words, (a as { langs?: string[] } | undefined)?.langs), history), r = (contactId ? undefined : ownThing.talk?.(words, history, r1, { free: free.map(spoken), noPrice: rules.some((x) => /never|don'?t|not?\b/i.test(x) && /pric|cost|how much/i.test(x) && !/isn'?t (on|in) the|make up|made up|invent|guess/i.test(x)), asks: !!asks(rules), goals: a && 'goals' in a ? (isMade(a.id) ? a.goals : a.own ?? []) : undefined })) ?? r1;
    const seeYou = (contactId ? undefined : ownThing.who?.(words, history)) ?? 'See you then!'; if (r.takes !== undefined) return { ...r, at: r.at ?? free[r.takes] };
    if (!r.own) return r;
    // He named an hour of his own: his when it's free, otherwise the two nearest of that day.
    const offered = [...history].reverse().find((h) => /\bor\b.*\?$/.test(h)) ?? '', day = readDay(words) ?? readDay(offered), hour = readTime(words.replace(/\b(\w+day|tomorrow|today) (\d{1,2})$/i, '$1 at $2')), all = s.freeTimes(a?.calendarId, 60, 45, 8).filter((t) => fits(rules, t) && (!day || dayKey(t) === dayKey(day))), hit = all.find((t) => minuteOf(t) === hour);
    // one of the two we wrote ourselves: that's settled, whatever the calendar thinks
    const ours = timesIn(offered).some((x) => readTime(x.replace(/^(\d{1,2})$/, 'at $1')) === hour && (!readDay(x) || !day || dayKey(readDay(x)!) === dayKey(day))); if (!hit && ours && day && hour !== undefined) { const t = +startOfDay(+day) + hour * MIN; return { ...r, takes: 0, at: t, text: `${spoken(t)[0].toUpperCase()}${spoken(t).slice(1)}, you're in. ${seeYou}` }; }
    if (hit) return { ...r, takes: 0, at: hit, text: `${spoken(hit)[0].toUpperCase()}${spoken(hit).slice(1)}, you're in. ${seeYou}` };
    const near = times(rules, a?.calendarId, words).map(spoken); return near.length > 1 ? { text: `That hour is taken. I have ${either(near)}. Which is better?`, offers: true } : r;
  };
  const timers = new Map<ID, ReturnType<typeof setTimeout>>();
  return {
    addChatAgent: (x = {}) => { const a: ChatAgent = { name: 'New agent', channels: ['webchat'], mode: 'off', delay: 5, role: `You answer for ${get().account.name}.`, goals: [], rules: [], examples: [], talk: [], calendarId: undefined, ...x, id: newId('ca'), updatedAt: nowIso() }; set((s) => ({ chatAgents: [a, ...s.chatAgents] })); return a; },
    updateChatAgent: (id, patch) => set((s) => { const was = patch.goals && s.chatAgents.find((x) => x.id === id); return { chatAgents: replace(s.chatAgents, id, { ...patch, ...(was ? { own: patch.goals!.filter((g) => !was.goals.includes(g) || was.own?.includes(g)) } : {}), updatedAt: nowIso() }) }; }),
    removeChatAgent: (id) => set((s) => ({ chatAgents: s.chatAgents.filter((a) => a.id !== id) })),
    tellAgent: (id, words) => {
      const s = get(), a = s.chatAgents.find((x) => x.id === id), w = words.trim(), low = w.toLowerCase(); if (!a || !w) return ''; const p: Partial<ChatAgent> = {}, last = a.talk[a.talk.length - 1], did: string[] = [];
      const cal = s.calendars.find((c) => low.includes(c.name.toLowerCase())), man = s.users.find((u) => low.includes(u.name.toLowerCase()) || low.split(/\W+/).includes(u.name.split(' ')[0].toLowerCase()));
      const no = cannot(low); if (no) { set((x) => ({ chatAgents: replace(x.chatAgents, id, { talk: [...a.talk, { who: 'you', text: w }, { who: 'ai', text: no }] }) })); return no; }
      const rules = ruled(a.rules, w);
      if (last?.who === 'ai' && /calendar/i.test(last.text) && cal) { p.calendarId = cal.id; did.push(`it books on ${cal.name}`); }
      else if (last?.who === 'ai' && /can't answer|who gets/i.test(last.text) && man) { p.handoverTo = man.id; did.push(`${man.name} gets what it can't answer`); }
      else if (/auto.?pilot|by itself|alone|turn (it )?on\b|switch (it )?on\b/.test(low) && !/not alone/.test(low)) { p.mode = 'auto'; did.push('it answers by itself now'); }
      else if (/turn (it )?off\b|switch (it )?off\b|stop answering/.test(low)) { p.mode = 'off'; did.push('it\'s off'); }
      else if (/suggest|draft|i('?ll| will)? (press )?send|let it write|show me first/.test(low)) { p.mode = 'suggest'; did.push('it writes the answer and you press send'); }
      else if (/short|concise/.test(low)) { p.role = `${a.role.replace(/ Answer in one short sentence\./, '')} Answer in one short sentence.`; did.push('its answers are short now'); }
      else if (/\b(call (it|him|her) |(its|the) name( is)? |name (it|is) )/.test(low) && w.length < 40) { p.name = w.replace(/.*\b(call (it|him|her)|name (it|is)|name)\s+/i, '').replace(/[."]/g, ''); did.push(`it's called ${p.name}`); }
      else if (rules) { p.rules = rules.list; did.push(rules.did); }
      else { p.goals = [...a.goals, tidy(w)]; did.push('that\'s its job now'); }
      const on = (['sms', 'instagram', 'facebook', 'webchat'] as Channel[]).filter((c) => low.includes(c === 'sms' ? 'text' : c === 'webchat' ? 'website' : c)); if (on.length && /answer|write|people|customers|from|on /.test(low)) p.channels = Array.from(new Set([...a.channels, ...on]));
      const now = { ...a, ...p }, ask = !now.calendarId ? { text: 'Which calendar should it book on?', picks: s.calendars.map((c) => c.name) } : !now.handoverTo ? { text: 'Who gets the ones it can\'t answer?', picks: s.users.map((u) => u.name) } : null, done = did.length ? `Done: ${did.join(', ')}. ` : '', text = ask ? `${done}${ask.text}` : `${done}${now.mode === 'off' && p.mode !== 'off' ? 'It\'s still off. Try it, and turn it on when you like it.' : ''}`.trim();
      set((x) => ({ chatAgents: replace(x.chatAgents, id, { ...p, talk: [...a.talk, { who: 'you', text: w }, { who: 'ai', text, picks: ask?.picks }], updatedAt: nowIso() }) })); return text;
    },
    addVoiceAgent: (x = {}) => { const s = get(), a: VoiceAgent = { name: 'New phone agent', voice: 'Jessica', greeting: `Thanks for calling ${s.account.name}. How can I help?`, job: `You answer the phone for ${s.account.name}. ${s.account.trade}. Take the caller's name and what it's about, then offer a time.`, rules: [], published: false, answers: 'backup', calendarId: s.calendars[0]?.id, passTo: 'u_me', textAfter: true, ...x, id: newId('va'), updatedAt: nowIso() }; set((y) => ({ voiceAgents: [a, ...y.voiceAgents] })); return a; },
    updateVoiceAgent: (id, patch) => set((s) => ({ voiceAgents: replace(s.voiceAgents, id, { ...patch, updatedAt: nowIso() }) })),
    tellVoice: (id, words) => {
      const s = get(), a = s.voiceAgents.find((x) => x.id === id), w = words.trim(), low = w.toLowerCase(); if (!a || !w) return ''; const p: Partial<VoiceAgent> = {}; let did = '';
      const man = s.users.find((u) => low.includes(u.name.toLowerCase()) || low.split(/\W+/).includes(u.name.split(' ')[0].toLowerCase())), cal = s.calendars.find((c) => low.includes(c.name.toLowerCase())), rules = ruled(a.rules, w), say = w.match(/(?:should |must )?(?:say|answers? with|greets? with)[: ]+["“]?(.+?)["”]?(?:,? (?:not|instead of) ["“]?(?:hello|hi)["”]?\.?)?$/i), no = cannot(low);
      const speaks = SPEAKS.filter((x) => low.includes(x.toLowerCase())), when = w.match(/\b(?:when(?:ever)?|if)\s+(.+?)\s*(?:[,.!]|$)/i)?.[1];
      if (no) did = no;
      else if (speaks.length && /speak|talk|answer|language|understand/.test(low)) { const not = /\b(don'?t|no|not|stop|only english)\b/.test(low), was = a.langs ?? []; p.langs = not ? was.filter((x) => !speaks.some((y) => y === x)) : [...new Set([...was, ...speaks])]; did = p.langs.length ? `It speaks English, and ${p.langs.join(' and ')} as soon as the caller does.` : 'It speaks English only.'; }
      else if (/spam|robo.?calls?|telemarket|sales ?(calls?|people)|sellers?\b/.test(low)) { p.noSpam = !/turn (it )?off|switch (it )?off|\boff\b|let .*(in|through)|talk to/.test(low); did = p.noSpam ? 'It hangs up on recordings, sellers and silence.' : 'It talks to everybody who calls, the sellers too.'; }
      else if (/(pass|give|send|put|transfer).*(through|over|to|call)/.test(low) && man && when) { const x = tidy(when); get().addTo('transfers', { agentId: id, when: x, to: man.id, number: '', say: `I'm putting you through to ${man.name.split(' ')[0]}. One moment.`, on: true, used: 0 }); did = `When ${x.charAt(0).toLowerCase()}${x.slice(1)}, the call goes to ${man.name}.`; }
      else if (/(only |just )?(at|by) night|after hours|when we('re| are) closed/.test(low)) { p.answers = 'always'; p.hours = s.account.hours.map((h, i) => (h && i < 5 ? [h[1], 1440] : null)); did = 'It only picks up after you close, Sunday to Thursday until midnight.'; }
      else if (/nobody (picks|answers)|no ?one (picks|answers)|backup|only when|we don'?t pick/.test(low)) { p.answers = 'backup'; p.hours = undefined; did = 'It only picks up when nobody else does.'; }
      else if (/always|every call|all (the )?calls|all hours/.test(low) && !rules?.price) { p.answers = 'always'; p.hours = undefined; did = 'It picks up every call, at all hours.'; }
      else if (/turn (it )?off\b|switch (it )?off\b|stop answering/.test(low)) { p.published = false; did = 'It\'s off. Nobody is answered by it now.'; }
      else if (/turn (it )?on\b|switch (it )?on\b|publish/.test(low)) { p.published = true; did = 'It\'s on.'; }
      else if (/greeting|hello|says? (first|when)/.test(low) && say) { const x = say[1].replace(/[.!]$/, ''); p.greeting = /[?]|\bhelp\b/.test(x) || x.split(' ').length > 5 ? x : `${x}, how can I help?`; did = `It begins with: "${p.greeting}"`; }
      else if (/(pass|give|send|put|transfer).*(through|over|to|call)/.test(low) && man) { p.passTo = man.id; did = `Calls it can't handle go to ${man.name}.`; }
      else if (cal && /book|calendar/.test(low)) { p.calendarId = cal.id; did = `It books on ${cal.name}.`; }
      else if (/text (him|her|them|after)|send .*text/.test(low)) { p.textAfter = !/don'?t|no |never/.test(low); did = p.textAfter ? 'After a call it sends a text.' : 'It sends no text after a call.'; }
      else if (rules) { p.rules = rules.list; did = `Done: ${rules.did}.`; }
      else { p.job = `${a.job.trim()} ${tidy(w)}.`; did = 'That stands in its job now.'; }
      set((x) => ({ voiceAgents: replace(x.voiceAgents, id, { ...p, talk: [...(a.talk ?? []), { who: 'you', text: w }, { who: 'ai', text: did }], updatedAt: nowIso() }) })); return did;
    },
    removeVoiceAgent: (id) => set((s) => ({ voiceAgents: s.voiceAgents.filter((a) => a.id !== id) })),

    bases: [{ id: FIRST_BASE, name: '', createdAt: past(38, 640), updatedAt: past(3, 953) }],
    addBase: (name) => { const b: KnowledgeBase = { id: newId('kb'), name: name.trim() || 'New knowledge base', createdAt: nowIso(), updatedAt: nowIso(), links: [] }; set((s) => ({ bases: [...s.bases, b] })); return b; },
    updateBase: (id, patch) => set((s) => ({ bases: replace(s.bases, id, { ...patch, updatedAt: nowIso() }) })),
    removeBase: (id) => set((s) => { const off = <T extends { kb?: ID }>(l: T[]) => l.map((a) => (a.kb === id ? { ...a, kb: undefined } : a)); return { bases: s.bases.filter((b) => b.id !== id), knowledge: s.knowledge.filter((k) => baseOf(k) !== id), baseDocs: s.baseDocs.filter((d) => d.base !== id), chatAgents: off(s.chatAgents), voiceAgents: off(s.voiceAgents) }; }),
    baseDocs: [],
    addDoc: (x) => { const d: KnowledgeDoc = { ...x, id: newId('kd'), at: nowIso() }; set((s) => ({ baseDocs: [d, ...s.baseDocs], bases: touched(s.bases, d.base) })); return d; },
    updateDoc: (id, patch) => set((s) => ({ baseDocs: replace(s.baseDocs, id, { ...patch, at: nowIso() }), bases: touched(s.bases, s.baseDocs.find((d) => d.id === id)?.base) })),
    removeDoc: (id) => set((s) => ({ baseDocs: s.baseDocs.filter((d) => d.id !== id), bases: touched(s.bases, s.baseDocs.find((d) => d.id === id)?.base) })),
    askBases: (words, baseId) => {
      const s = get(), k = known([], s.freeTimes(undefined, 2), false, undefined, baseId ?? 'all', words), r = reply(words, k), hit = k.knowledge.find((x) => r.text === x.a), doc = hit && s.baseDocs.find((d) => d.id === hit.id), price = !hit && !r.gap && s.products.find((p) => r.text.includes(p.name));
      if (doc) return { text: r.text, known: true, from: { base: doc.base, what: doc.title, entry: doc.id } }; if (hit) return { text: r.text, known: true, from: { base: baseOf(hit), what: hit.q, entry: hit.id } };
      return price ? { text: r.text.split(/(?<=[.!?]) (?=Should|When)/)[0], known: true, from: { base: '', what: price.name } } : { text: r.gap || r.hand ? '' : r.text, known: !r.gap && !r.hand };
    },

    addKnowledge: (q, a, from = 'faq', base) => { const s = get(), k: Knowledge = { id: newId('kn'), q: q.trim(), a: a.trim(), from, base: base ?? s.bases[0]?.id }; set((x) => ({ knowledge: [k, ...x.knowledge], bases: touched(x.bases, baseOf(k)) })); return k; },
    updateKnowledge: (id, patch) => set((s) => { const k = s.knowledge.find((x) => x.id === id); return { knowledge: replace(s.knowledge, id, patch), bases: touched(s.bases, k && baseOf(k)) }; }),
    removeKnowledge: (id) => set((s) => { const k = s.knowledge.find((x) => x.id === id); return { knowledge: s.knowledge.filter((x) => x.id !== id), bases: touched(s.bases, k && baseOf(k)) }; }),
    addGap: (q, from, agentId, base) => set((s) => (s.gaps.some((g) => g.q.toLowerCase() === q.toLowerCase() && !g.answer) ? {} : { gaps: [{ id: newId('gap'), q, at: nowIso(), from, agentId, base } as Gap, ...s.gaps] })),
    answerGap: (id, a) => { const g = get().gaps.find((x) => x.id === id); if (!g || !a.trim()) return; get().addKnowledge(g.q, a, 'faq', gapBase(get(), g)); set((s) => ({ gaps: replace(s.gaps, id, { answer: a.trim() }) })); },

    removeGap: (id) => set((s) => ({ gaps: s.gaps.filter((g) => g.id !== id) })),

    addOfficeAgent: (x) => { const a: OfficeAgent = { on: false, ...x, id: newId('oa'), runs: [], updatedAt: nowIso() }; set((s) => ({ officeAgents: [a, ...s.officeAgents] })); return a; },
    updateOfficeAgent: (id, patch) => set((s) => ({ officeAgents: replace(s.officeAgents, id, { ...patch, updatedAt: nowIso() }) })),
    removeOfficeAgent: (id) => set((s) => ({ officeAgents: s.officeAgents.filter((a) => a.id !== id) })),
    addOfficeRun: (id, run) => { const r = { ...run, id: newId('or') }; set((s) => ({ officeAgents: s.officeAgents.map((a) => (a.id === id ? { ...a, runs: [r, ...a.runs].slice(0, 40) } : a)) })); get().spendAi('Office jobs', 0.05); return r.id; },
    updateOfficeRun: (id, runId, patch) => set((s) => ({ officeAgents: s.officeAgents.map((a) => (a.id === id ? { ...a, runs: a.runs.map((r) => (r.id === runId ? { ...r, ...patch, id: r.id } : r)) } : a)) })),
    spendAi: (name, amount) => set((s) => { const used = s.aiUsage.used, has = used.some((u) => u.name === name); return { aiUsage: { ...s.aiUsage, used: has ? used.map((u) => (u.name === name ? { ...u, amount: Math.round((u.amount + amount) * 1000) / 1000 } : u)) : [...used, { name, amount }] } }; }),

    askTalks: [],
    askMode: 'ask',
    askOpen: '',
    setAskOpen: (askOpen) => set({ askOpen }),
    setAskMode: (askMode) => set({ askMode }),
    addAskTurns: (talk, turns) => {
      const list = turns.map((t) => ({ ...t, id: newId('at') })), s = get(), old = s.askTalks.find((t) => t.id === talk?.id);
      if (old) { set((x) => ({ askTalks: replace(x.askTalks, old.id, { turns: [...old.turns, ...list], at: nowIso() }), askOpen: old.id })); return old.id; }
      const n: AskTalk = { title: turns[0]?.text.slice(0, 60) ?? 'New chat', ...talk, id: newId('ask'), at: nowIso(), turns: [...(talk?.turns ?? []), ...list], rev: s.demoRevision }; set((x) => ({ askTalks: [n, ...x.askTalks], askOpen: n.id })); return n.id;
    },
    updateAskTurn: (talkId, turnId, patch) => set((s) => ({ askTalks: s.askTalks.map((t) => (t.id === talkId ? { ...t, turns: t.turns.map((x) => (x.id === turnId ? { ...x, ...patch, id: x.id } : x)) } : t)) })),
    updateAskTalk: (id, patch) => set((s) => ({ askTalks: replace(s.askTalks, id, patch) })),
    removeAskTalk: (id) => set((s) => ({ askTalks: s.askTalks.filter((t) => t.id !== id) })),
    setAiLimit: (n) => set((s) => ({ aiUsage: { ...s.aiUsage, limit: Math.max(0, Math.round(n)) } })),
    agentTurn: (contactId, m) => {
      if (handsOff.has(contactId) || get().botStops.some((b) => b.contactId === contactId)) return;
      if (get().contacts.find((c) => c.id === contactId)?.customFields.ai_off === true || get().conversations.some((v) => v.id === m.conversationId && v.aiOff)) return; /* a person took this talk over */
      const quiet = get().chatAgents.find((x) => x.mode !== 'off' && x.channels.includes(m.channel)); if (quiet && actsFor(get().agentActs, quiet.id, m.body).some((x) => x.kind === 'stop')) { doActs(get, contactId, quiet.id, actsFor(get().agentActs, quiet.id, m.body)); get().write(contactId, STOPS, { auto: quiet.name, channel: m.channel, draft: quiet.mode === 'suggest' }); log(quiet, contactId, m, 'Stopped, handed over to a person'); return; }
      // he writes about an order he has with us: that's written on it, and answered, the same as on the phone
      const own = ownThing.newHis?.(contactId) ? undefined : ownThing.of?.(contactId, m); if (own) return own();
      if (ownThing.answer?.(contactId, m, (did) => { const x = get().chatAgents.find((y) => y.mode !== 'off' && y.channels.includes(m.channel)); if (x) { get().spendAi('Chats', 0.03); log(x, contactId, m, did); } })) return;
      const s = get(), /* he answers what an agent wrote to him first: that one goes on, by itself */ sent = s.campaigns.find((x) => x.agent && x.hits?.some((h) => h.id === contactId && h.at <= Date.now()))?.agent, a0 = s.chatAgents.find((x) => x.id === sent) ?? s.chatAgents.find((x) => x.mode !== 'off' && x.channels.includes(m.channel)), a = a0 && sent === a0.id ? { ...a0, mode: 'auto' as const } : a0; if (!a || m.channel === 'whatsapp' || m.channel === 'call' || usedAi(s.aiUsage) >= s.aiUsage.limit) return;
      const old = timers.get(contactId); if (old && onlyThanks(m.body) && !/\?/.test(m.body)) return; /* a thanks for the rule's hello doesn't take his question away */ if (old) clearTimeout(old);
      timers.set(contactId, setTimeout(() => {
        timers.delete(contactId);
        const n = get(), c = n.contacts.find((x) => x.id === contactId), set_ = n.chatAgents.find((x) => x.id === a.id), now = set_ && (sent === set_.id || (set_.mode === 'suggest' && ownThing.his?.(contactId))) ? { ...set_, mode: 'auto' as const } : set_, last = n.messages.filter((x) => x.conversationId === m.conversationId && !x.event && !x.draft && !(x.id !== m.id && x.direction === 'inbound' && onlyThanks(x.body) && !/\?/.test(x.body))).slice(-1)[0], /* his rule said "thanks for writing, you'll hear from us": then the AI goes on from there */ hello = !!last && last.direction === 'outbound' && !!last.auto && !/\?/.test(last.body) && /thanks for writing|hear from us/i.test(last.body); if (!c || !now || now.mode === 'off' || (last?.id !== m.id && !hello)) return;
        // what it does by itself with these words: a field, a tag, a to do, an automation
        { const acts = actsFor(n.agentActs, a.id, m.body, n.messages.filter((x) => x.conversationId === m.conversationId && !x.event && !x.draft).slice(-3, -1).map((x) => x.body)); if (acts.length) doActs(get, contactId, a.id, acts).forEach((w) => log(now, contactId, m, w)); }
        const said = n.messages.filter((x) => x.conversationId === m.conversationId && !x.event).slice(-6, -1).map((x) => x.body), d = restIn(m.body)?.how === 'ask' ? undefined : ownThing.desk?.(contactId, m.body, said, hello), /* "can I do it Sunday?", right after a reminder about a bill */ later = !d && said.slice(-3).some((x) => /tap here to pay|reminder|still open|you can pay/i.test(x)) ? m.body.match(/\b(sun|mon|tues|wednes|thurs|fri)day\b|\btomorrow\b|\bnext week\b/i)?.[0] : undefined; const r0: Reply = later ? { text: `Of course, ${/day$/i.test(later) ? later[0].toUpperCase() + later.slice(1).toLowerCase() : later.toLowerCase()} is fine. Thank you for telling me, ${c.firstName}.` } : d ? { text: d.text, ...(d.at ? { at: d.at, takes: 0 } : {}) } : n.tryAgent(a.id, m.body, said, contactId); if (hello && !d && (r0.gap || !r0.text || !/\?/.test(m.body))) return; /* "you'll hear from us" is enough where it has no answer of its own */
        // whoever asks for something always gets an answer, or somebody here one to send: about what he has with us, else at least that it's here
        const wants = !d && !withUs(c.tags) && !onlyThanks(m.body) && (wantsAnswer(m.body, said[said.length - 1]) || /\b(cancel|closed|problem|wrong|broken?|missing|late|change|instead|earlier|not (happy|right|working|good|here)|still (no|not|waiting)|need|want)\b/i.test(m.body)), his = wants && (r0.gap || !r0.text) ? ownThing.about?.(contactId, m.body) : undefined, as = wants && !his && (r0.gap || !r0.text) ? ownThing.desk?.(contactId, m.body, said, said.length > 0, true) : undefined, about = as?.text ?? his ?? (wants && (r0.gap || !r0.text) ? 'I have it. The office answers you today.' : undefined), r: Reply = as ? { text: as.text, ...(as.at ? { at: as.at, takes: 0 } : {}) } : about ? { text: about } : r0; if (about && !as && r0.gap) n.addGap(r0.gap, 'Chat', a.id);
        if (withUs(c.tags) || (!d && !about && !wantsAnswer(m.body, said[said.length - 1])) || (r.gap && (now.mode === 'suggest' || !/\?/.test(m.body))) || ((r.gap || r.hand) && r.takes === undefined && onlyThanks(m.body))) { if (r.gap && !withUs(c.tags) && /\?/.test(m.body)) { n.addGap(r.gap, 'Chat', a.id); n.tell({ type: 'task', title: `${now.name}: this one is for you`, body: `${c.firstName} ${c.lastName}: ${m.body.slice(0, 80)}`, link: '/conversations' }); } if (now.mode === 'suggest') n.messages.filter((x) => x.draft && x.conversationId === m.conversationId).forEach((x) => n.dropDraft(x.id)); return; } // a yes, a thanks, one of our own people: nothing, and nothing old stays there either
        // he asked for a call: it stands on the list of whoever is on it, not only in a sentence
        if (!d && (wantsCall(m.body) || wantsPerson(m.body)) && !n.tasks.some((t) => t.contactId === contactId && t.status === 'open' && /^Call\b/.test(t.title))) n.addTask({ title: `Call ${`${c.firstName} ${c.lastName}`.trim() || c.phone} back`, contactId, dueDate: new Date(callDay(n.account.hours).at).toISOString() } as Parameters<typeof n.addTask>[0]);
        n.spendAi('Chats', 0.03);
        if (r.gap) n.addGap(r.gap, 'Chat', a.id); if (r.gap || r.hand) n.tell({ type: 'task', title: `${now.name}: this one is for you`, body: `${c.firstName} ${c.lastName}: ${m.body.slice(0, 80)}`, link: '/conversations' });
        if (now.mode === 'suggest') { n.messages.filter((x) => x.draft && x.conversationId === m.conversationId).forEach((x) => n.dropDraft(x.id)); const w = n.write(contactId, wantsPerson(m.body) ? 'Sure. Somebody from the office calls you in a few minutes.' : r.text /* a person sends this one */, { auto: now.name, draft: true, channel: m.channel }); if (r.at && w) set((x) => ({ messages: x.messages.map((y) => (y.id === w.id ? { ...y, takes: r.at, takesAs: (d ?? as)?.title } : y)) })); log(now, contactId, m, 'Wrote an answer'); return; }
        if (r.at) { const t = r.at; if (t) n.addAppointment({ calendarId: now.calendarId ?? n.calendars[0].id, contactId, title: (d ?? as)?.title ?? n.calendars.find((x) => x.id === now.calendarId)?.name ?? 'Appointment', startTime: new Date(t).toISOString(), endTime: new Date(t + 45 * MIN).toISOString() }); }
        n.write(contactId, r.text, { auto: now.name, channel: m.channel }); log(now, contactId, m, r.takes !== undefined ? 'Booked an appointment' : r.hand || r.gap ? 'Handed over to a person' : 'Answered');
      }, Math.min(ownThing.starts?.(contactId, m.body) ? 1.2 : 5, Math.max(0.4, a.delay * 0.4)) * 1000));
    },
    answerFor: (contactId) => { const s = get(), v = s.conversations.filter((x) => x.contactId === contactId).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0], l = s.messages.filter((m) => m.conversationId === v?.id && !m.event && !m.draft), last = [...l].reverse().find((m) => m.direction === 'inbound' && m.channel !== 'call'); if (last && ROBOT.test(last.body) && !/robot vac/i.test(last.body)) { const me = (s.users.find((u) => u.isCurrentUser) ?? s.users[0])?.name.split(' ')[0]; return l.some((m) => m.direction === 'outbound' && m.auto) ? `The first answers came from our AI. This is ${me}, and I'm a person. What can I do for you?` : `No, this is ${me}. What can I do for you?`; } return last && s.chatAgents[0] ? s.tryAgent(s.chatAgents[0].id, last.body, l.slice(0, -1).map((m) => m.body), contactId).text : undefined; },
    tryAgent: (id, words, history = [], contactId) => {
      const s = get(), chat = s.chatAgents.find((x) => x.id === id), a = chat ?? s.voiceAgents.find((x) => x.id === id); if (!a) return answers(id, words, history, contactId);
      const boss = (s.users.find((u) => u.id === (chat ? chat.handoverTo : (a as VoiceAgent).passTo)) ?? s.users.find((u) => u.isCurrentUser) ?? { name: s.account.owner }).name.split(' ')[0], acts = chat ? actsFor(s.agentActs, id, words, history) : [], more = acts.length ? { acts } : {}; if (acts.some((x) => x.kind === 'stop')) return { text: STOPS, hand: true, acts };
      // a call that goes straight to a person; the talks people really have on the show's phone have their own way (people/desk.ts)
      const pass = !chat && !contactId ? transferFor(s.transfers, id, words) : undefined; if (pass) return { text: pass.say, hand: true, pass: pass.id };
      const plain = (w: string) => w.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim(), told = s.knowledge.some((k) => plain(k.q) === plain(words)), kept = told ? undefined : keeps(a.rules, words, a.instead); if (kept) return { ...insteadOf(kept, boss, a.instead), kept, ...more };
      const first = s.contacts.find((c) => c.id === contactId)?.firstName, start = chat && starterFor(s.starters, id, words); if (start) return { text: start.say.replace(/ ?\{first\}/g, first ? ` ${first}` : ''), ...more };
      const r = answers(id, words, history, contactId), go = chat?.flow ? follow(chat.flow, words, history, r, (w, h) => answers(id, w, h, contactId)) : r, price = priceRule(a.rules, words, go.text); return acts.length || price ? { ...go, ...more, ...(price ? { kept: price } : {}) } : go;
    },
    freeTimes: (calendarId, count = 4, minutes = 45, perDay = 2) => {
      // a calendar whose kind he chose: the hours its people have, the days its class is held
      const own = get().calendars.find((c) => c.id === calendarId); if (own && (own.kind || (own.together ?? 1) > 1)) { const l = new Map<string, number>(); return openings(get(), own, { minutes: own.kind === 'class' ? undefined : Math.max(minutes, minutesOf(own)), days: own.kind === 'class' ? 45 : 14, lead: 60, step: 60 }).filter((o) => { const k = dayKey(o.start), n = (l.get(k) ?? 0) + 1; l.set(k, n); return n <= perDay; }).slice(0, count).map((o) => o.start); }
      const s = get(), out: number[] = [], now = Date.now(); for (let i = 0; i < 14 && out.length < count; i++) { const day = addDays(startOfDay(now), i), h = s.account.hours[new Date(day).getDay()]; if (!h) continue; const busy = s.appointments.filter((a) => a.status !== 'cancelled' && dayKey(a.startTime) === dayKey(day) && (!calendarId || a.calendarId === calendarId || a.blocked)); for (const m of [540, 600, 660, 780, 840, 900, 960, 1020, 1080, 1140, 1200]) { const t = at(day, m); if (m < h[0] || m + minutes > h[1] || t < now + 60 * MIN || busy.some((a) => +new Date(a.startTime) < t + minutes * MIN && +new Date(a.endTime) > t)) continue; if (out.length && dayKey(out[out.length - 1]) === dayKey(t) && out.filter((x) => dayKey(x) === dayKey(t)).length >= perDay) break; out.push(t); if (out.length >= count) break; } } return out;
    },
  };
};
