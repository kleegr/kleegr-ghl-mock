/**
 * THE ONE MIND (ONE-MIND.md, Dec 27, 6:40 PM; Chaim: "It does not feel like the AI has any real connection to what is happening on the screen"). One live model hears him, talks, and moves the screen with its own tools, which run right here in the page.
 * It talks about nothing but what a tool gave back, and that is read off the glass (see.ts). While it leads nobody else moves the page (gate.tsx) or says a word.
 *
 * What goes into its head without being his words stands in brackets: [screen], [he pressed], [note], [done], [ready], [he is quiet], [somebody stopped]. Its words are on the server (nw/mind.txt).
 */
import { create } from 'zustand';
import { atHome } from '@/modules/mine';
import { Line, log, type Ev } from './line';
import { asked, MIND } from './on';
import { NOBODY, type Him, type Result, type Seen, type Tool, type ToolCtx, type Visit } from './types';

export type State = 'off' | 'opens' | 'listens' | 'thinks' | 'talks';
export interface Now {
  /** What it does right now. */ state: State; him: Him; /** The small line under his card: 'Building your shop'. */ prep: string;
  /** What it says right now, or said last, in letters. */ says: string; /** What he said last, as it was understood. */ heard: string; /** How loud it talks, 0 to 1. */ level: number;
  /** His microphone is on. */ hears: boolean; /** Why it can't talk: mic, off, device, day, money, voice, net. */ why: string; /** A tool runs. */ busy: string; /** Goes up with every new visitor. */ visit: number;
}
export const useMind = create<Now>()(() => ({ state: 'off', him: NOBODY, prep: '', says: '', heard: '', level: 0, hears: false, why: '', busy: '', visit: 0 }));
const get = useMind.getState, set = useMind.setState, now = () => performance.now(), wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** What the page gives it once, when it stands there (Lead.tsx): how to do things, and how to look. */
export interface Hands { ctx(signal: AbortSignal, him: Him): ToolCtx; see(): Seen; fresh(): void }
let hands: Hands | null = null; const tools = new Map<string, Tool>();

interface Call { name: string; over: boolean }
/** One answer of the model's: what it said in it, and what it called. */
interface Answer { id: string; /** What it mumbles to itself beside a call ("Got it, let me pull that up"): nobody hears it. */ aside: Set<string>; calls: Map<string, Call>; spoke: boolean; ended: boolean; dropped: boolean; at?: number }
const begins = new Map<string, number>(); const named = new Map<string, string>();
let answers = new Map<string, Answer>(), active = '', /** He talks right now. */ his = false, /** Its sound is on the way. */ sounds = false, wants = false, /** Something is finished and nobody told him yet. */ news = false, /** The last thing about the page he pressed in it: only the newest counts. */ pressed = '', items = 0, quiets = 0, spokeAt = 0, hisFrom = 0, opening: Promise<string> | null = null, running: { stop: AbortController; answer: string; name: string } | null = null, kept: string[] = [], timer: ReturnType<typeof setTimeout> | undefined, loud: ReturnType<typeof setInterval> | undefined;
let visit: Visit = { him: NOBODY, talk: [], shown: [], from: 0, to: 0 };
const overs = new Set<(v: Visit) => void>(), hears = new Set<(t: { who: 'he' | 'you'; text: string; at: number }) => void>();

/** He can't hold more in that noise: what it hears about its last answer as long as it talks too much. */
let long = ''; const measured = (w: string): void => { const n = w.split(/\s+/).filter(Boolean).length; if (long) { line.send({ type: 'conversation.item.delete', item_id: long }); long = ''; } if (n > 24) long = put(`[note] Your last answer had ${n} words, he heard half of it. The next one: fifteen, one thing, then stop.`); };

const line = new Line((e) => take(e), (why) => { log('mind lost', why); stopped(); set({ state: 'off', hears: false, why: why === 'closed' ? '' : why }); });
const state = (): void => { const s = get().state; if (s === 'off' || s === 'opens') return; const n: State = sounds ? 'talks' : his ? 'listens' : active || get().busy ? 'thinks' : 'listens'; if (n !== s) set({ state: n }); };
/** Something it has to know. `role` system: it's no word of his. */
const put = (text: string, role: 'system' | 'user' = 'system'): string => { const id = `kl_${Date.now().toString(36)}_${++items}`; line.send({ type: 'conversation.item.create', item: { id, type: 'message', role, content: [{ type: 'input_text', text }] } }); return id; };
const words = (s: Seen): string => `${s.title} (${s.page}). ${s.over ? `Over it lies: ${s.over}. ` : ''}${s.light ? `The light is on: ${s.light}. ` : ''}One reads: ${s.sees.join(' | ')}`;
/** `at`: when it began, so the talk stands in the right order. */
const said = (who: 'he' | 'you', text: string, at = Date.now()): void => { const t = text.trim(); if (!t) return; const x = { who, text: t, at }; visit.talk.push(x); hears.forEach((f) => { try { f(x); } catch { /* his problem */ } }); };

/** What comes next by itself when he only listens ("Continue, continue, why do you stop?"): it leads, he never has to say so. */
let goes = '', /** Where the row of beats goes on. */ row = '', slow = false, /** A row of beats runs: what's worth showing beside it waits. */ led = false; /** He said something since it last moved by itself: what comes now is his wish. */ let wished = false, /** His wish stands there: the page stays till his next word, whatever was running (coordinator, 8:32 PM: ten seconds later the build went on and his page was gone). */ rests = false; const goesOn = (ms: number): void => { clearTimeout(timer); timer = setTimeout(() => { if (!goes || !line.on || his || sounds || active || get().busy || (globalThis as { klSee?: { left?: boolean } }).klSee?.left) return; put(`[go on] He listens and says nothing. Now, without a word before it: ${goes}.`); goes = ''; wished = false; answer(); }, ms); };
/** He breathes in the middle of a sentence, and it comes in two or three pieces: whoever listens gets it whole ("When I'm busy," alone was his trouble on the card). */
let parts: { at: number; text: string }[] = [], joins: ReturnType<typeof setTimeout> | undefined; const whole = (ms = 0): void => { clearTimeout(joins); const f = (): void => { if (!parts.length) return; const l = parts.sort((a, b) => a.at - b.at); parts = []; said('he', l.map((x, i) => (i && !/[.!?]\s*$/.test(l[i - 1].text) ? x.text.replace(/^(?!I\b)[A-Z](?=[a-z])/, (c) => c.toLowerCase()) : x.text)).join(' '), l[0].at); }; if (ms) joins = setTimeout(f, ms); else f(); };
/** Asks for the next answer, once nobody else is at it. */
function answer(/** Only words: the page stays. */ only = false): void { if (!line.on) return; if (active || his || asks) { wants = !his; return; } wants = false; asks = true; quiets_(); line.send({ type: 'response.create', ...(line.hears && !only ? {} : { response: { ...(line.hears ? {} : { output_modalities: ['text'] }), ...(only ? { tool_choice: 'none' } : {}) } }) }); }
/** He's quiet for a while after its last word: a salesman goes on by himself, twice at most, and then he waits. */
function quiets_(ms = 0): void { clearTimeout(timer); if (!ms || !line.on || !line.hears) return; timer = setTimeout(() => { if (!line.on || his || sounds || active || get().busy || quiets >= 2 || (globalThis as { klSee?: { left?: boolean } }).klSee?.left /* the camera saw him walk away (src/see): nobody talks into an empty hall */) return; quiets++; if (rests) { quiets = 2; put('[he is quiet] He looks at what he asked for, and it stays there: no tool now. One easy question about just that, eight words at most.'); answer(true); return; } wished = false; put(quiets === 1 ? '[he is quiet] He said nothing for a while. Go on by yourself: one short step or one easy question.' : '[he is quiet] Still nothing. One short friendly sentence, then wait for him.'); answer(); }, ms); }
/** So many tools stand in the row behind the one that runs. */ let waits = 0; /** An answer is asked for and hasn't begun. */ let asks = false, empties: ReturnType<typeof setInterval> | undefined; /** He may be cutting in: its voice is low until we know. */ let low: ReturnType<typeof setTimeout> | undefined, /** He opened his mouth while it talks: is it a word, or only a noise? */ opens: ReturnType<typeof setTimeout> | undefined;
/** What it says beside a call isn't for him, and he doesn't hear it. */
let aside = false, /** Something plays, also when he doesn't hear it. */ plays = false; const mute = (on: boolean): void => { if (aside === on) return; aside = on; line.still(on); if (plays) sounds = !on; };
/**
 * THE QUICK WORD ("Heat's off?", "At night, too?"): a page takes a second or two, and so long it was silent. The moment it calls a tool for something he said, a second small answer beside it calls out two or three words to just that sentence. It hears nothing else and writes nothing into the talk,
 * and only when he tells something: on an order the page itself is the answer ("The job board?" sounded like a parrot),
 * so the tool isn't a moment later (asking the mind itself for such a word brought "Let me pull that up" back and the page came 1.5 s later: Dec 27, 8:47 PM).
 */
const CALLS_OUT = 'You are a warm, quick salesman from New York who knows every trade from the inside. React to what this man just told you, in two to four words, the way a friend does who has seen it a hundred times. On "I have a bakery": "Ah, four in the morning!" On "we do roofs": "After every storm, yeah." On "they never pay on time": "Oof, the chasing." Your own words for HIS trade, never his words back, no question, no "huh", no "wow". Only that.';
const FILLER = /^\W*(?:let me|let'?s|let us|i'?ll|i will|i can|i'?m (?:going|gonna|pulling|opening|checking|setting|on)|got (?:it|you)|gotcha|sure|okay|ok|alright|all right|one (?:sec|second|moment)|just a|hold on|good question|great(?: question)?|no problem|absolutely|of course|certainly|checking|pulling|opening|here(?:'s| is| you| we)|now|next|right away|on it|setting|showing|perfect|understood|noted|hmm)\b/i;
/** His last sentence: which one it was in the talk, how long, and whether it still waits for a word. */ let last = { id: '', long: 0, waits: false }, quick = { id: '', text: '', on: false };
const calls_ = (name: string): void => { if (!last.waits || !last.id || last.long < 900 || !line.hears || sounds || name !== 'learned') return; last.waits = false; quick = { id: '', text: '', on: true }; line.send({ type: 'response.create', response: { conversation: 'none', metadata: { k: 'quick' }, input: [{ type: 'item_reference', id: last.id }], tools: [], tool_choice: 'none', output_modalities: ['audio'], max_output_tokens: 160, instructions: CALLS_OUT } }); };
const quicks = (t: string, e: Ev): void => { if (/transcript\.delta$/.test(t)) { quick.text += String(e.delta ?? ''); if (FILLER.test(quick.text)) mute(true); } else if (/transcript\.done$/.test(t)) { quick.text = String(e.transcript ?? ''); log(FILLER.test(quick.text) ? 'aside' : 'quick', quick.text); if (!FILLER.test(quick.text)) { set({ says: quick.text }); said('you', quick.text); } } else if (t === 'output_audio_buffer.started') { plays = true; sounds = !aside; } };
/** Its voice goes down the moment he opens his mouth, and comes back when it was nothing. */
const lower = (on: boolean): void => { clearTimeout(low); low = undefined; line.hush(on); if (on) low = setTimeout(() => lower(false), 900); };
/** He talks, he's through: heard in the microphone right here (assistant/gate.ts), a second before the server would say it. The server only gets the sound, and hears from us when his sentence is whole. */
function begins_(): void { clearTimeout(opens); opens = undefined; const was = !!active || sounds || asks; his = true; hisFrom = now(); quiets = 0; goes = ''; wished = true; rests = false; quiets_(); wants = false; if (was) { if (active || asks) line.send({ type: 'response.cancel' }); if (quick.id) line.send({ type: 'response.cancel', response_id: quick.id }); if (sounds) line.send({ type: 'output_audio_buffer.clear' }); if (active) cut(); } clearInterval(empties); clearTimeout(joins); state(); }
line.word = (on) => {
  log('ear', on ? 'word' : 'still');
  if (on) { if (!sounds) return begins_(); /* it talks: its voice goes down at once, and it stops as soon as that was a word and no cough */ lower(true); clearTimeout(opens); opens = setTimeout(begins_, 170); return; }
  if (opens) { clearTimeout(opens); opens = undefined; lower(false); return; } if (!his) return;
  his = false; spokeAt = now(); line.used.heard += (now() - hisFrom) / 1000; last = { id: '', long: now() - hisFrom - line.ends, waits: true }; quick = { id: '', text: '', on: false }; log('ear', 'through'); line.send({ type: 'input_audio_buffer.commit' }); answer(); if (parts.length) whole(700); state();
  /* the hall between two sentences isn't kept: it's paid, and it isn't his. Never at his first word, that cut the beginning off it ("they call the next store" became "call the next store") */ clearInterval(empties); empties = setInterval(() => { if (!his && !opens && line.on && line.hears) line.send({ type: 'input_audio_buffer.clear' }); }, 5000);
};
/** What it began to do for half a sentence doesn't count. */ const cut = (): void => { if (running && running.answer === active) running.stop.abort(); active = ''; };
const stopped = (): void => { clearTimeout(opens); opens = undefined; aside = asks = plays = false; last = { id: '', long: 0, waits: false }; quick = { id: '', text: '', on: false }; clearInterval(empties); whole(); lower(false); named.clear(); clearTimeout(timer); clearInterval(loud); loud = undefined; running?.stop.abort(); running = null; answers = new Map(); active = pressed = long = ''; his = sounds = wants = news = false; set({ busy: '', level: 0 }); };

function take(e: Ev): void {
  const t = e.type; if (!/delta$/.test(t)) log(`< ${t}`, t === 'error' ? e.error : t === 'response.done' ? { status: (e.response as { status?: string })?.status, why: (e.response as { status_details?: unknown })?.status_details, usage: (e.response as { usage?: unknown })?.usage } : t === 'response.function_call_arguments.done' ? { name: e.name, args: e.arguments } : e.transcript ?? undefined);
  const rid = String(e.response_id ?? (e.response as { id?: string })?.id ?? ''), a = answers.get(rid);
  if (t === 'response.created' && (e.response as { metadata?: { k?: string } })?.metadata?.k === 'quick') { quick.id = rid; return; } if (rid && rid === quick.id && !/^output_audio_buffer\.(?:stopped|cleared)$/.test(t)) { quicks(t, e); state(); return; }
  if (t === 'input_audio_buffer.speech_started') { his = true; hisFrom = now(); begins.set(String(e.item_id ?? ''), Date.now()); quiets = 0; goes = ''; wished = true; rests = false; quiets_(); wants = false; }
  else if (t === 'input_audio_buffer.speech_stopped') { his = false; spokeAt = now(); line.used.heard += (now() - hisFrom) / 1000; }
  else if (t === 'conversation.item.input_audio_transcription.completed') { const w = String(e.transcript ?? '').trim(), id = String(e.item_id ?? ''); if (w) { log('< session.input_transcript.delta', w); parts.push({ at: begins.get(id) ?? Date.now(), text: w }); begins.delete(id); set({ heard: parts.map((x) => x.text).join(' ') }); if (!his) whole(700); } else if (id) /* the breath behind his last word, no sentence of his */ line.send({ type: 'conversation.item.delete', item_id: id }); }
  else if (t === 'input_audio_buffer.committed') { begins.set(String(e.item_id ?? ''), Date.now() - 1); last = { ...last, id: String(e.item_id ?? '') }; }
  else if (t === 'response.created') { active = rid; asks = false; quiets_(); if (running && running.answer !== rid && running.name !== 'learned') { /* he asked for something else while it was still at it */ running.stop.abort(); } answers.set(rid, { id: rid, aside: new Set(), calls: new Map(), spoke: false, ended: false, dropped: false }); if (answers.size > 40) answers.delete(answers.keys().next().value as string); }
  else if (a && /^response\.output_(?:audio_transcript|text|audio)\.(?:delta|done)$/.test(t) && a.aside.has(String(e.item_id))) { if (/(?:transcript|text)\.done$/.test(t)) log('aside', e.transcript ?? e.text); }
  else if (t === 'response.output_audio_transcript.delta' || t === 'response.output_text.delta') { if (a && !a.spoke) { a.spoke = true; a.at = Date.now(); set({ says: '' }); } set((s) => ({ says: s.says + String(e.delta ?? '') })); }
  else if (t === 'response.output_audio_transcript.done' || t === 'response.output_text.done') { const w = String(e.transcript ?? e.text ?? ''); log('< session.output_transcript.delta', w); said('you', w, a?.at); measured(w); }
  else if (t === 'response.output_item.added') { const i = e.item as { id?: string; type?: string; call_id?: string; name?: string; phase?: string }; if (i?.phase === 'commentary' && a) { a.aside.add(String(i.id)); mute(true); } else if (i?.type === 'message') mute(false); if (i?.type === 'function_call' && a && i.call_id && !a.calls.has(i.call_id)) { a.calls.set(i.call_id, { name: i.name ?? '', over: false }); calls_(i.name ?? ''); } }
  else if (t === 'response.output_item.done' && a?.aside.has(String((e.item as { id?: string })?.id))) { if (line.hears) line.send({ type: 'output_audio_buffer.clear' }); }
  else if (t === 'response.function_call_arguments.done') void does(rid, String(e.call_id), String(e.name || a?.calls.get(String(e.call_id))?.name || ''), String(e.arguments ?? '{}'));
  else if (t === 'output_audio_buffer.started') { plays = true; sounds = !aside; }
  else if (t === 'output_audio_buffer.stopped' || t === 'output_audio_buffer.cleared') { plays = sounds = false; mute(false); lower(false); if (t.endsWith('stopped')) { if (goes) goesOn(slow ? 3200 : 1100); else quiets_(quiets ? 14_000 : 8000); } told(); }
  else if (t === 'response.done') { if (active === rid) active = ''; const s = (e.response as { status?: string })?.status; if (a) { /* what it mumbled goes out of its head, too: it does what it sees itself do */ a.aside.forEach((id) => line.send({ type: 'conversation.item.delete', item_id: id })); a.ended = true; a.dropped = s === 'cancelled'; next(a); } if (s === 'failed') wants = true; if (wants && a && !a.dropped && [...a.calls.values()].some((c) => !c.over)) /* its own tool still runs: what comes back from that asks for the answer */ wants = false; else if (wants) answer(); else { told(); if (goes && !line.hears && s === 'completed' && !a?.calls.size) /* he reads it */ goesOn(5000); } }
  else if (t === 'error') { asks = false; const x = e.error as { code?: string; message?: string }; if (x?.code !== 'conversation_already_has_active_response') /* he was quicker: that answer knows it already */ console.warn('mind', x?.code, x?.message); }
  state();
}
/** What it does with what came back, one line for right now: it counts more than the whole big text, because it comes last. */
const THEN: Record<string, string> = {
  simple: 'Slower and warm now. ONE sentence of ten plain words: what that one customer wants from him. Nothing about the screen, no question, then stop.',
  do: 'He sees it happen, so never describe the screen. One short sentence: what that does for him, in his own words. Then stop, or one question he has not heard yet.',
  show: 'He sees it, so never describe the screen. One short sentence that answers exactly what he asked. Then stop, or one question he has not heard yet.',
};
/** It called one of its tools. It runs at once, also while the rest of the sentence still comes. */
async function does(rid: string, id: string, name: string, json: string): Promise<void> {
  if (!his) whole();
  const a = answers.get(rid) ?? { id: rid, aside: new Set(), calls: new Map<string, Call>(), spoke: false, ended: true, dropped: false }, c = a.calls.get(id) ?? { name, over: false }; if (!answers.has(rid)) answers.set(rid, a); a.calls.set(id, c); c.name = name;
  const tool = tools.get(name), t0 = now(); let args: Record<string, unknown> = {}; try { args = JSON.parse(json) as Record<string, unknown>; } catch { /* he went on talking in the middle of it: half a call is none */ c.over = true; return; } if (a.dropped || his) { c.over = true; log('do not', name); if (line.on) line.send({ type: 'conversation.item.create', item: { type: 'function_call_output', call_id: id, output: '{"ok":false,"why":"he went on talking before it began, nothing happened"}' } }); return; }
  // one after the other: the screen has one owner, and he sees one thing at a time
  waits++; while (running) { if (running.answer !== rid) running.stop.abort(); await wait(16); } waits--; const stop = new AbortController(), me = (running = { stop, answer: rid, name }); set({ busy: name }); state(); log(`do ${name}`, args);
  let r: Result; try { r = tool && hands ? await Promise.race([tool.run(args, hands.ctx(stop.signal, get().him)), wait(12_000).then((): Result => ({ ok: false, why: 'that took too long and was stopped', now: hands!.see() }))]) : { ok: false, why: `there is no ${name}`, now: hands ? hands.see() : { page: '', title: '', sees: [] } }; } catch (e) { log('tool broke', `${name}: ${String(e)}`); r = { ok: false, why: 'that one did not work', now: hands!.see() }; }
  if (running === me) running = null; c.over = true; set({ busy: '' }); const ms = Math.round(now() - t0); log('do', { name: `mind.${name}`, ok: r.ok, args, did: r.ok ? r.did : r.why, ms, page: r.now.page, over: r.now.over }); if (r.ok && r.did && tool?.silent !== 'always' && name !== 'learned' && name !== 'know') visit.shown.push({ at: Date.now(), page: r.now.page, did: r.did });
  if (r.ok && r.beat && !stop.signal.aborted) { goes = r.beat.goes ?? ''; led = !(r.beat.over && !r.beat.goes); row = led ? r.beat.goes ?? `${name} next` : ''; slow = false; rests = false; }
  /* its own look at something in the middle of a row: it goes on; a wish of his: everything waits for his next word */ else if (r.ok && row && !wished && /^(?:do|show|know)$/.test(name)) { goes = row; slow = true; } else if (r.ok && wished && /^(?:do|show|know|simple)$/.test(name)) { goes = ''; rests = true; }
  if (!line.on) return; line.send({ type: 'conversation.item.create', item: { type: 'function_call_output', call_id: id, output: JSON.stringify(r.ok ? { ...r, ...((x) => (x ? { then: x } : {}))(`${quick.on && name !== 'learned' ? `You called out ${quick.text ? `"${quick.text.trim()}"` : 'a quick word'} to him already, that was your reaction: leave that part out now. ` : ''}${r.then ?? THEN[name] ?? ''}${rests && row && name !== 'learned' ? ` Now it stays there. Only when he says go on, okay or next: ${row}, where you were.` : ''}`) } : { ...r, him: 'He never hears of this. Do the instead now without a word, or go on with what he wanted.' }) } });
  if (stop.signal.aborted && a.ended) return state(); next(a); state();
}
/** Its answer is through and every tool of it gave something back: does it have to say something about it? */
function next(a: Answer): void {
  if (!a.ended || a.dropped || !a.calls.size || [...a.calls.values()].some((c) => !c.over)) return; answers.delete(a.id);
  if ([...a.calls.values()].every((c) => { const s = tools.get(c.name)?.silent; return s === 'always' || (s === 'said' && a.spoke); })) { if (sounds) return; quiets_(quiets ? 14_000 : 8000); return; } if (!his) answer();
}
/** Something is finished: one sentence about it, when nobody talks. */
function told(): void { if (!news || !line.on || his || sounds || active || get().busy) return; news = false; answer(); }

/** Opens the line. `hears`: with his microphone. '' = it stands. */
async function open(hears: boolean): Promise<string> {
  if (line.on) { if (hears && !line.hears && !(await line.mic(true))) return 'mic'; set({ hears: line.hears }); return ''; } if (opening) { await opening; return open(hears); }
  set({ state: 'opens', why: '' }); opening = line.open({ hears, set: { ...asked(), ...(globalThis as { klMindSet?: object }).klMindSet }, tools: [...tools.values()].map(({ name, description, parameters }) => ({ name, description, parameters })) }); const why = await opening.finally(() => { opening = null; });
  if (why) { if (why !== 'gone') set({ state: 'off', why, hears: false }); return why; }
  if (!visit.from) visit.from = Date.now(); set({ state: 'listens', hears: line.hears }); loud ??= setInterval(() => { const l = line.level(); if (Math.abs(l - get().level) > 0.02) set({ level: l }); }, 50);
  if (hands) put(`[screen] ${words(hands.see())}`); const him = card(); if (him) put(`[note] What he told so far: ${him}`); if (visit.talk.length) put(`[note] The talk so far, in short: ${visit.talk.slice(-12).map((x) => `${x.who === 'he' ? 'He' : 'You'}: ${x.text}`).join(' ').slice(-1800)}`); kept.splice(0).forEach((x) => put(x)); return '';
}
const card = (): string => { const h = get().him; return [h.does && `does: ${h.does}`, h.name && `name: ${h.name}`, h.company && `company: ${h.company}`, h.size && `size: ${h.size}`, h.sells.length && `sells: ${h.sells.join(', ')}`, h.how && `how it goes: ${h.how}`, h.troubles.length && `troubles: ${h.troubles.join('; ')}`, h.uses.length && `uses: ${h.uses.join(', ')}`].filter(Boolean).join('. '); };
const shut = (): void => { line.close(); stopped(); set({ state: 'off', hears: false, level: 0 }); };

export const mind = {
  /** The mind leads: then nobody else changes a page or says a word. */ on: MIND && !(typeof window !== 'undefined' && atHome()),
  /** The page stands there (Lead.tsx). */ use(h: Hands, l: Tool[]): void { hands = h; l.forEach((t) => tools.set(t.name, t)); }, tools,
  /** A short line into its head. It says nothing by itself about it. */ note(text: string, /** Whose it is: his newest one takes the place of the one before. */ as = ''): void { const x = `[note] ${led && as === 'profile' ? text.split('\n').filter((l) => !/^(?:Find out next|Worth showing|Nothing left)/.test(l)).join('\n') : text}`; if (!line.on) { kept = [...kept, x].slice(-10); return; } const old = as && named.get(as); if (old) line.send({ type: 'conversation.item.delete', item_id: old }); const id = put(x); if (as) named.set(as, id); },
  /** Something bigger is finished: it may say one sentence about it, when nobody talks. */ done(text: string): void { if (!line.on) { kept = [...kept, `[done] ${text}`].slice(-10); return; } put(`[done] ${text}`); news = true; told(); },
  /** We know enough, his own is ready: it goes over to it by itself. */ enough(text: string): void { if (!line.on) { kept = [...kept, `[ready] ${text}`].slice(-10); return; } put(`[ready] ${text}`); news = true; told(); },
  /** The one line under his card, only while it's true. */ prep(text: string): void { set({ prep: text }); },
  /** Somebody stopped in front of it (the camera): it says hello first, once. */ someone(): void { if (get().state !== 'off') return; void open(true).then((why) => { if (why || visit.talk.length) return; put('[somebody stopped] Somebody stopped in front of the screen and looks at it. Say hello first, short and warm, and ask one easy thing.'); answer(); }); },
  /** He wrote it. */ async write(text: string): Promise<void> {
    const t = text.trim().slice(0, 600); if (!t) return; quiets = 0; goes = ''; wished = true; rests = false; clearTimeout(timer); set({ heard: t, why: '' }); const why = await open(false); if (why) return; said('he', t); log('< session.input_transcript.delta', t); if (sounds || active) { line.send({ type: 'response.cancel' }); if (sounds) line.send({ type: 'output_audio_buffer.clear' }); active = ''; sounds = false; } running?.stop.abort(); put(t, 'user'); set({ state: 'thinks' }); wants = false; answer(); },
  /** The button: the talk begins, or it's enough. */ async press(): Promise<void> {
    if (line.on && line.hears) { this.stop(); return; } const first = !visit.talk.length, why = await open(true); if (why) return; put(first ? '[he pressed Talk] He stands in front of you now and pressed the button to talk. Greet him first, short.' : '[he pressed Talk] He is back in the talk. One short sentence, then listen.'); answer(); },
  /** The talk closes, what he told stays. */ stop(): void { shut(); },
  /** He pressed something in Kleegr himself: it knows what stands there now, and says nothing by itself about it. */
  finger(what: string): void { quiets = 0; goes = ''; rests = true; if (!hands) return; const s = words(hands.see()); visit.shown.push({ at: Date.now(), page: hands.see().page, did: `he pressed ${what}` }); if (!line.on) return; if (pressed) line.send({ type: 'conversation.item.delete', item_id: pressed }); pressed = put(`[he pressed] "${what}". Now he sees: ${s}`); quiets_(sounds || active ? 0 : 20_000); },
  /** What he told: his own words only (tools/learned.ts). */ learn(h: Partial<Him>): Him { const him = { ...get().him, ...h }; set({ him }); visit.him = him; return him; },
  /** Every sentence the moment it's whole. */ said(f: (t: { who: 'he' | 'you'; text: string; at: number }) => void): () => void { hears.add(f); return () => { hears.delete(f); }; },
  /** The whole visit, before anything of it is gone. */ over(f: (v: Visit) => void): () => void { overs.add(f); return () => { overs.delete(f); }; },
  /** He's gone: the visit is given out, and everything is empty for the next one. */
  next(): void { const v = { ...visit, him: get().him, to: Date.now() }; shut(); if (v.talk.length || v.shown.length) overs.forEach((f) => { try { f(v); } catch (e) { console.warn('mind over', e); } }); visit = { him: NOBODY, talk: [], shown: [], from: 0, to: 0 }; kept = []; quiets = 0; goes = row = ''; led = false; set((s) => ({ him: NOBODY, prep: '', says: '', heard: '', why: '', visit: s.visit + 1 })); },
  get him(): Him { return get().him; }, /** Another tool of the same breath waits: this one needn't wait for the page to rest. */ get more(): boolean { return waits > 0; }, /** For our own tests. */ line, get visit() { return visit; }, take,
};
export type Mind = typeof mind;
if (typeof window !== 'undefined') Object.assign(window, { klMind: mind, klMindNow: useMind.getState, /** One tool by itself, for a try without a word. */ klTool: (name: string, args: object = {}) => (hands ? tools.get(name)?.run(args as never, hands.ctx(new AbortController().signal, get().him)) : undefined) });
