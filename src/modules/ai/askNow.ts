/** One question or order to Ask AI, by hand or by the assistant: it lands in a talk, and an order waits there for a yes. */
import type { Answer, AskTalk, AskTurn, ID } from '@/types';
import { addDays, at, startOfDay, weekday } from '@/data/hours';
import { useStore } from '@/store/useStore';
import { answer } from './ask';
import { doDeed, readDeed, waits } from './deeds';
import { labelOf, PAGES } from './askPages';
import { canAsk, carryOut, counted, look, told } from './askLook';
import { nameOf, read, type State } from './askRead';
import { inMyWay } from './more/skills';
import { shut } from './more/sources';
import { fileAsk, fileOf, handOne, keepFile, turnIn, turnInto } from './files/files';
import { brief, goesWith, projectAsk, putIn, roomOf, type Project } from './room/room';

/** What was asked in the days before. The answers are counted when somebody opens them. */
const EARLIER: [string, number, number][] = [['Who owes me money?', 1, 610], ['What\'s stuck on the board?', 2, 875], ['How was last week?', 4, 545], ['Where do my customers come from?', 6, 700], ['Who didn\'t show up this month?', 12, 640], ['What sells best?', 19, 930], ['Which estimates are still open?', 24, 815]];
export const earlier = (): AskTalk[] => EARLIER.map(([q, days, minutes], i) => ({ id: `ask_${i + 1}`, title: q.replace(/\?$/, ''), at: new Date(weekday(at(addDays(startOfDay(Date.now()), -days), minutes))).toISOString(), turns: [{ id: `ask_${i + 1}_q`, who: 'you', text: q }, { id: `ask_${i + 1}_a`, who: 'ai', text: '' }] }));
/** Every talk of this visit, newest first, and then the ones from before. */
export const talksOf = (s: Pick<State, 'askTalks' | 'demoRevision'>): AskTalk[] => { const mine = s.askTalks.filter((t) => t.rev === s.demoRevision); return [...mine].sort((a, b) => +new Date(b.at) - +new Date(a.at)).concat(earlier().filter((t) => !mine.some((m) => m.from === t.id))); };
/** An answer from before is counted fresh, out of the question above it. */
export const answerOf = (t: AskTalk, turn: AskTurn, s: State): Answer | undefined => turn.answer ?? (turn.who === 'ai' && !turn.text && !turn.deed && turn.busy === undefined ? answer(t.turns[t.turns.indexOf(turn) - 1]?.text ?? '', s) : undefined);

export interface Asked { talkId: ID; answer?: Answer; waiting?: boolean; say: string }
/** The words with the customer put in who was added to them: "text that we're late" is "text Klein that we're late". */
export function withWho(words: string, name: string): string {
  const last = name.split(' ').slice(-1)[0], w = words.trim(); if (!w) return `Tell me about ${name}`; if (w.toLowerCase().includes(last.toLowerCase())) return w;
  const order = /^((?:please |can you |could you )?(?:text|tell|write|message|email|whatsapp|call|ask|remind|bill|invoice|charge|book|schedule|cancel|move|reschedule|tag|answer|let|send|note))\b(?! (?:me|us)\b)( (?:him|her|them)\b)?/i;
  return order.test(w) ? w.replace(order, (_m, verb: string) => `${verb} ${name}`) : `${w} (${name})`;
}
export interface Added { /** a customer */ who?: ID; /** a file (files/files.ts) */ file?: ID; /** the project it's asked in (room/room.ts) */ project?: ID; /** a page of the menu */ page?: string; /** a step of a skill, counted right here */ here?: boolean }
export function askNow(words: string, talkId?: ID, add: Added = {}): Asked {
  const s = useStore.getState(), room = roomOf(s, add.project ?? (talkId ? goesWith(s, talkId) : undefined)), r = asked_(words, talkId, add, room); if (room) putIn(r.talkId, room.id); return r;
}
/** Somebody he means without his name: in a project about Klein "what does he owe" is Klein. */
const HE = /\b(he|she|him|her|his|they|them|their)\b|\bthis (customer|job|deal|one)\b/i;
function asked_(words: string, talkId: ID | undefined, add: Added, room?: Project): Asked {
  if (!add.file && /\b(order|note|paper)\b.*\bhand|handwrit/i.test(words) && !/\?$/.test(words)) { const x = handOne(useStore.getState()); if (x) add = { ...add, file: keepFile(x).id }; }
  const page = add.page ? PAGES[add.page] : undefined, file = fileOf(useStore.getState(), add.file), plus = [file?.name, add.who && nameOf(useStore.getState(), add.who), page && labelOf(add.page!)].filter((x): x is string => !!x);
  const s = useStore.getState(), typed = words.trim() || (file ? 'What stands in it?' : add.who ? `Tell me about ${nameOf(s, add.who)}` : page?.ask ?? ''), said = add.who ? withWho(typed, nameOf(s, add.who)) : room?.who && HE.test(typed) ? withWho(typed.replace(HE, nameOf(s, room.who)), nameOf(s, room.who)) : typed, all = talksOf(s), old = all.find((t) => t.id === talkId), base: Partial<AskTalk> | undefined = old && (s.askTalks.some((t) => t.id === old.id) ? old : { from: old.id, title: old.title, turns: old.turns });
  const you: Omit<AskTurn, 'id'> = { who: 'you', text: typed, ...(plus.length ? { with: plus, about: add.who, page: add.page, file: file?.id } : {}) }, asked = old ? [...old.turns].reverse().find((t) => t.who === 'you') : undefined, before = asked && (asked.about ? withWho(asked.text, nameOf(s, asked.about)) : asked.text), about = old && [...old.turns].reverse().map((t) => t.about ?? t.deed?.to[0] ?? (t.answer?.open?.focus?.[0] === 'contact' ? t.answer.open.focus[1] : undefined)).find(Boolean), order = about && !read(said, s).who ? said.replace(/\b(him|her)\b/i, nameOf(s, about)) : said, shown = old && [...old.turns].reverse().find((t) => t.answer)?.answer, heard = readDeed(order, s, shown?.topic === 'owe' ? shown.table?.rows.map((x) => x.id) : undefined);
  if (s.aiUsage.used.reduce((t, x) => t + x.amount, 0) >= s.aiUsage.limit) { const say = 'The limit for this month is reached, so the AI stopped. Raise it in AI Usage, or wait for the 1st.'; return { talkId: s.addAskTurns(base, [you, { who: 'ai', text: say, go: { path: '/ai/usage' } }]), say }; }
  s.spendAi('Ask AI', 0.02);
  { // a file he put to it, now or a question ago, or the papers of the project it's asked in: read right here, by our own hands
    const was = file ? undefined : fileOf(s, old && [...old.turns].reverse().find((t) => t.file)?.file), told_ = (a: Answer): Asked => ({ talkId: s.addAskTurns(base, [you, { who: 'ai', text: a.say, answer: a }]), answer: a, say: a.say });
    const paper = [file, was].find((f) => f?.kind === 'note'), as = paper && turnIn(typed); if (paper && as) { const d = turnInto(as, paper); if (waits(d, s.askMode)) return { talkId: s.addAskTurns(base, [you, { who: 'ai', text: '', deed: d, state: 'waiting' }]), waiting: true, say: `Waits for your yes: ${d.title}` }; const x = doDeed(d, useStore.getState); return { talkId: s.addAskTurns(base, [you, { who: 'ai', text: x.did, deed: d, state: 'done', go: x.go }]), say: x.did }; }
    if (file) return told_(fileAsk(file, typed, s)!);
    const asks_ = /^\W*(add (it|them|up)|sum|count|find|how|which|what|who|when|where|is|does|read)\b/i.test(typed), last = old && [...old.turns].reverse().find((t) => t.answer)?.answer?.topic === 'file'; if (!heard?.deed || (was && asks_)) { const known = !!answer(said, s).topic, says = was && (!known || last || /\b(it|file|list|sheet|paper|column|lines?|there|them)\b/i.test(typed)) ? fileAsk(was, typed, s, true) : undefined, r = says ?? (room && projectAsk(room, typed, s, known)) ?? (was && !known && !heard?.deed ? fileAsk(was, typed, s) : undefined); if (r) return told_(r); }
  }
  const here = (talk?: ID, turn?: ID): Asked => {
    const n = useStore.getState(), put = (l: Omit<AskTurn, 'id'>): ID => { if (talk && turn) { n.updateAskTurn(talk, turn, { busy: undefined, ...l }); return talk; } return n.addAskTurns(base, [you, l]); };
    if (heard?.deed) {
      if (heard.deed.words) heard.deed.words = inMyWay(heard.deed.words, n.skills);
      if (waits(heard.deed, n.askMode)) return { talkId: put({ who: 'ai', text: '', deed: heard.deed, state: 'waiting' }), waiting: true, say: `Waits for your yes: ${heard.deed.title}` };
      const d = doDeed(heard.deed, useStore.getState); return { talkId: put({ who: 'ai', text: d.did, deed: heard.deed, state: 'done', go: d.go }), say: d.did };
    }
    if (heard?.problem) return { talkId: put({ who: 'ai', text: heard.problem, picks: heard.picks }), say: heard.problem };
    const a = brief(room, counted(said, n, before, (page ?? (asked?.page ? PAGES[asked.page] : undefined))?.topics)), no = shut(n, a.topic); if (no) { const say = `${no.name} is switched off for me. Turn it on under Connectors, and I look right away.`; return { talkId: put({ who: 'ai', text: say }), say }; }
    return { talkId: put({ who: 'ai', text: a.say, answer: a }), answer: a, say: a.say };
  };
  if (!canAsk() || add.here || shut(s, answer(said, s).topic)) return here();
  const said0 = told(old, s), id = s.addAskTurns(base, [you, { who: 'ai', text: '', busy: 'Looking' }]), turn = useStore.getState().askTalks.find((t) => t.id === id)!.turns.slice(-1)[0].id;
  void look(id, turn, `${typed}${plus.length ? ` (about ${plus.join(', ')})` : ''}`, said0, () => void here(id, turn)); return { talkId: id, waiting: true, say: '' };
}
/** The person pressed yes. words: as he changed them on the card. */
export function sayYes(talkId: ID, turnId: ID, words?: string): string {
  const s = useStore.getState(), t = s.askTalks.find((x) => x.id === talkId)?.turns.find((x) => x.id === turnId); if (!t?.deed || t.state !== 'waiting') return '';
  return carryOut(talkId, turnId, words !== undefined ? { ...t.deed, words } : t.deed);
}
export const sayNo = (talkId: ID, turnId: ID) => useStore.getState().updateAskTurn(talkId, turnId, { state: 'dropped', text: 'Left it. Nothing was changed.' });
