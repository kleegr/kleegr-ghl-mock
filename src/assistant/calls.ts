import { callVoice, people, useCall, useLive } from '@/people';
import { onlyShown } from '@/people/call';
import { comeBack, wroteBack } from '@/people/came';
import { cameOf } from '@/people/himself';
import { asCall, useHis } from '@/people/his';
import { inTurn } from '@/people/inturn';
import { nextOf, otherwise, type Next, type Order } from '@/people/next';
import { useStore } from '@/store/useStore';
import { fullName } from './people';
import { ask } from './brain';
import { Hands } from './ask/head';
import { clean } from './mind';
import { LiveLine, type Line } from './line';
import { ruleBrain } from '@/modules/automations/brain';
import { Sane } from '@/store/sane';
import type { Talk } from './talk';
import type { Store } from './types';

/* The voice of the calls. One paid line at a time: when a call opens, our own line closes, and it comes back when he hung up, knowing what was said. */
const VOICES = { woman: 'coral', man: 'ash', office: 'sage' } as const, BYE = /\b(bye|good ?bye|talk to you|have a good (day|one))\b/i;
const HOW = { woman: 'A normal woman on the phone at home, warm, a little busy. Not acting.', man: 'A normal man on the phone at work, warm, a little busy. Not acting.', office: 'A friendly office voice on the phone, clear and calm.' } as const;

export function hangIn(talk: Talk, store: () => Store, line: Line = new LiveLine()): void {
  talk.phone = line; let sound: AudioContext | null = null, playing: AudioBufferSourceNode | null = null, t: ReturnType<typeof setTimeout> | undefined;
  // Read once, played once: a line that was got ready is there when its turn comes.
  const got = new Map<string, Promise<ArrayBuffer | null>>(), sounds = (text: string, voice: keyof typeof VOICES, how?: string) => { const k = `${voice} ${how ?? ''} ${text}`, p = got.get(k) ?? fetch('/api/voice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, voice: VOICES[voice], how: how ? `${HOW[voice].split('.')[0]}. ${how}` : HOW[voice] }) }).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null); if (got.size > 40) got.clear(); got.set(k, p); void p.then((x) => { if (!x) got.delete(k); }); return p; };
  callVoice.use({
    async open(c) {
      await talk.away(who(), false); let bye = false, over = false, idle: ReturnType<typeof setTimeout> | undefined, leaving = false; const last = (s: string) => clean(s, 600);
      const says = inTurn({ tidy: last, heard: (x, done, above) => c.heard(x, done, above), spoken: (x, done) => { if (done) bye ||= BYE.test(x); c.spoken(x, done); } }), end = (why: string) => { if (over) return; over = true; clearTimeout(t); clearTimeout(idle); says.all(); void line.close(); c.ended(why); };
      const later = () => { clearTimeout(t); t = setTimeout(() => { if (line.level() > 0.04) { later(); return; } says.all(); if (bye) end('bye'); }, 1100); };
      // Nobody says a word for 25 seconds: he says hello once more and hangs up, a line is never left open.
      const still = () => { if (leaving) return; clearTimeout(idle); idle = setTimeout(() => { leaving = true; says.again(); line.tell('It has been quiet on the line for a long time. Say only: "Hello? I can\'t hear you. Call me back, okay? Bye."'); idle = setTimeout(() => end('bye'), 9000); }, 25_000); };
      const why = await line.open([], { heard: (x) => { still(); says.he(x); later(); }, spoken: (x) => { still(); says.it(x); later(); }, hand: (id) => { if (!c.act) { line.know('Nobody is behind you. Say it yourself, or say you have to look.', id); return; } const said = says.open(); void c.act(last(said)).catch(() => '').then((did) => line.tell(did || 'It didn\'t go in. Ask him once more what he needs or which time.', id)); }, gone: end }, { role: c.role, voice: VOICES[c.kind === 'office' ? 'office' : c.voice], kind: c.kind });
      if (why) return false; line.rule(`The phone rang and you pick up right now. Say${c.kind === 'office' ? ' exactly this' : ''}: "${c.first}" Then wait for him.`); still(); return true;
    },
    mic: (on) => line.mic(on), know: (x) => line.know(x), tell: (x) => line.tell(x),
    close: () => { clearTimeout(t); void line.close(); },
    ready(text, voice, how) { void sounds(text, voice, how); },
    async say(text, voice, how) {
      try {
        const got = await sounds(text, voice, how); if (!got) return false;
        sound ||= new AudioContext(); const b = await sound.decodeAudioData(got.slice(0)), s = sound.createBufferSource(); s.buffer = b; if (!('klEar' in globalThis)) s.connect(sound.destination); else { const g = sound.createGain(); g.gain.value = 0; s.connect(g).connect(sound.destination); } playing = s; await new Promise<void>((ok) => { s.onended = () => ok(); s.start(); }); return true;
      } catch { return false; }
    },
    hush: () => { try { playing?.stop(); } catch { /* it was over */ } playing = null; },
  });
  const who = () => { const id = useCall.getState().call?.contactId, p = store().contacts.find((x) => x.id === id); return p ? fullName(p) : 'the phone'; };
  /** Who hung up a moment ago: his text stands on the screen, and she has just asked something. */
  let hung = { id: '', at: 0 };
  useCall.subscribe((s, was) => {
    if (onlyShown(s.call ?? was.call)) return;
    if (was.call && was.call.state !== 'over' && s.call?.state === 'over') hung = { id: s.call.contactId, at: Date.now() };
    /* He only looks on while his phone AI talks with a customer, and nobody reads it aloud: our line stays, and whatever he asks in the middle of it gets its answer (main chat, Dec 27: three sentences during a call, and no answer to any) */
    if (s.call && !was.call) { const looks = s.call.by !== 'you' && !s.call.guest; if (!looks) void talk.away(who(), false, s.call.guest ? store().account.name : ''); else if (talk.line.on) talk.line.know(`[screen] A call plays on the screen right now: ${who()} and his phone AI, in writing. It isn't you, and you say nothing about it. He asks you something in the middle of it: answer him as always.`); }
    if (s.call?.aloud && !was.call?.aloud && s.call.by !== 'you' && !s.call.guest && !talk.get().call) void talk.away(who(), true, '');
    if (s.call?.guest && s.call.state !== 'over') { const x = s.call.now?.who === 'us' ? s.call.now.text : [...s.call.lines].reverse().find((l) => l.who === 'us')?.text ?? ''; talk.other(x); }
    if (was.call && was.call.state !== 'over' && (!s.call || s.call.state === 'over')) { const l = s.last, p = l && store().contacts.find((x) => x.id === l.contactId); const back = l && p ? comeBack(l, store()) : undefined; const kept = !talk.get().call; if (kept) { if (back && talk.line.on) talk.line.know(`[screen] ${back.what}`); return; } void Promise.resolve(talk.back(back?.what ?? '', back?.rule.replace(/ Then ONE short question[\s\S]*$/, ' Then be quiet.'), l?.out)).then(() => { /* without a voice it's written: one sentence of what came of his own call */ if (l?.guest && l.by === 'ai' && !l.out && talk.line.paper) talk.line.tell(cameOf(l)); }); }
  });
  // he wrote as a customer, and it's handled: she says what came of it, a moment after he has read the last answer
  let told = '';
  useHis.subscribe((h) => { const k = `${h.id} ${h.at}`; if (!h.id || !h.done || h.more || told === k) return; told = k; setTimeout(() => { const x = useHis.getState(), c = asCall(); if (`${x.id} ${x.at}` !== k || x.answers || !c || (useCall.getState().call && useCall.getState().call!.state !== 'over')) return; talk.news(wroteBack(c, x.channel, store()), true); }, 2800); });
  talk.before = (name) => { const l = useLive.getState(); if (l.crowd && /^(phone|customer|worker|watch|calendar|screen\.open|invoice|start)/.test(name)) useLive.setState({ crowd: null }); };
  /** He hears it as soon as nobody is in the middle of something. */
  const firstYes = new WeakSet<string[]>(), tell = (words: string, aloud: boolean, tries = 0) => { if (talk.work.busy && tries < 12) { setTimeout(() => tell(words, aloud, tries + 1), 700); return; } talk.news(words, aloud); };
  /**
   * He asked somebody something and the answer is here, or a customer wants something: the next thing happens (people/next.ts). A yes to
   * an hour stands in the calendar, what the customer wants himself is asked about first, and his yes does it. When his own AI in the
   * chat answers, that's what she tells.
   */
  const orders = async (l: Order[]) => { const did: string[] = []; for (const x of l) { const r = await talk.work.run(x.name, x.args, new AbortController().signal); if (!r.ok) return { ok: false, did: did.join('. '), say: r.say, yes: r.yes }; did.push(r.did); } return { ok: true, did: did.join('. '), say: '', yes: undefined }; };
  const follows = async (who: string, id: string, words: string, aloud: boolean, tries = 0): Promise<void> => {
    if (talk.view.state === 'rest') { talk.news(words, false); return; } if (talk.work.busy && tries < 14) { setTimeout(() => void follows(who, id, words, aloud, tries + 1), 700); return; }
    const s = store(), p = s.contacts.find((x) => x.id === who), m = s.messages.find((x) => x.id === id), led = talk.leads, his = !!p && talk.memory.turns.slice(-10).some((x) => x.who === 'he' && [p.firstName, p.lastName].some((n) => n.length > 2 && x.text.toLowerCase().includes(n.toLowerCase()))); if (!p || !m) return; if (led && !his) { talk.news(words, false); return; }
    let n: Next | undefined = nextOf(p, m, s), taken = ''; const robot = () => store().messages.find((x) => x.conversationId === m.conversationId && x.direction === 'outbound' && !!x.auto && !x.event && !x.draft && +new Date(x.createdAt) >= +new Date(m.createdAt));
    if (!n?.now && !n?.did && (robot() || (tries < 8 && m.channel !== 'whatsapp' && s.chatAgents.some((x) => x.mode === 'auto' && x.channels.includes(m.channel))))) { const x = robot(); if (!x) { setTimeout(() => void follows(who, id, words, aloud, Math.max(tries, 0) + 1), 700); return; } talk.news(`${words}. His own AI in the chat answered by itself: "${x.body.slice(0, 160)}"`, aloud); return; }
    if (n?.now) { const r = await orders(n.now); if (r.ok) { if (led) led.did(`${words}. ${r.did}`, null); else talk.news(`${words}. And it's done already, by itself: ${r.did}. Say both in ONE short sentence, the way one says "Klein is good with Thursday at 10, he's in your calendar." No question.`, true); return; }
      const o = otherwise(p, r.say); if (o) { n = o; taken = r.say; }
      else { if (r.yes) { const y = r.yes; Hands.offer = { at: Date.now(), yes: async () => { const z = await orders([y]); return z.ok ? z.did : `It did NOT happen. ${z.say}`; } }; } if (led) led.did(`${words}. ${r.say}`, null); else talk.news(`${words}. But it couldn't be put in by itself: ${r.say}. Say that in one short sentence, and ask what stands there as a question.`, true); return; } }
    if (n?.ask && n.yes) { const l = n.yes, yes = async () => { const z = await orders(l); return z.ok ? z.did : `It did NOT happen. ${z.say}`; }, what = `${words}${n.did ? `. ${n.did}` : ''}`, knows = talk.memory.turns.slice(-5).some((x) => x.who === 'screen' && x.text.includes(m.body.slice(0, 50))) && !n.did; if (led) { led.offer(knows ? n.ask : `${m.body.length < 60 ? what.replace(/ (answered|wrote): /, ': ') : `${fullName(p)} wrote back${n.did ? `. ${n.did}` : ''}.`} ${n.ask}`, 'Yes', async () => { const did = await yes(); led.did(did, null); }); return; } if (aloud || taken) Hands.offer = { at: Date.now() + 4000, yes }; talk.news(`${what}. ${knows ? 'He knows what came, so ask only this, and wait:' : 'Say in ONE short sentence what came, then ask exactly this, and wait:'} "${n.ask}" His yes does it by itself.`, aloud || !!taken); return; }
    talk.news(n?.did ? `${words}. ${n.did}` : words, aloud);
  };
  // What customers write by themselves, so the voice never talks past it.
  useStore.subscribe((s, was) => {
    if (s.messages === was.messages || s.demoRevision !== was.demoRevision || s.plan !== was.plan || Sane.free /* the customer of the tour: the tour tells it itself */) return; const old = new Set(was.messages.map((m) => m.id)), l = useLive.getState();
    for (const m of s.messages) {
      if (old.has(m.id) || m.direction !== 'inbound' || m.event || Date.now() - +new Date(m.createdAt) > 20_000) continue; const id = s.conversations.find((c) => c.id === m.conversationId)?.contactId, p = s.contacts.find((c) => c.id === id); if (!p || id === l.mine) continue;
      const rule = s.crowds.find((x) => Date.now() - +new Date(x.at) < 90_000), ids = l.crowd?.ids ?? rule?.asked ?? [], q = ids.includes(p.id), can = /\b(yes|yep|sure|gladly|i can)\b/i.test(m.body), since = s.messages.some((x) => x.conversationId === m.conversationId && x.direction === 'outbound' && !x.event && !x.auto && +new Date(m.createdAt) - +new Date(x.createdAt) < 36e5), words = `${fullName(p)} ${since ? 'answered' : 'wrote'}: "${m.body.slice(0, 160)}"`;
      if (q) { if (!(l.crowd?.taken || rule?.taken) && can) { tell(words, !firstYes.has(ids)); firstYes.add(ids); } continue; }      // eight answer at once: only the first yes is worth a word
      if (!ids.length || !rule) { const id = m.id, loud = talk.with(fullName(p)) && !(hung.id === p.id && Date.now() - hung.at < 30_000); setTimeout(() => void follows(p.id, id, words, loud), 900); }
    }
  });
  ruleBrain.use(async (prompt) => (await ask(prompt, { kind: 'office', first: 5500, all: 6400 })).text);
  people.think = async (a) => (await ask(`You write what one made-up customer answers, nothing else: only the words, no quotation marks, no name in front.
Who: ${a.who.name}. Manner: ${a.who.manner}. Wants: ${a.who.wants}. The business: ${a.business.name}, ${a.business.trade}.
The talk so far:\n${a.talk.map((x) => `${x.who === 'us' ? 'the business' : 'the customer'}: ${x.text}`).join('\n')}
The business just ${a.kind === 'call' ? 'said on the phone' : 'wrote'}: "${a.words}"
What the customer does now, and the words have to fit it: ${a.about || 'answers'}${a.does ? `, ${a.does}` : ''}${a.time ? `, at ${a.time}` : ''}. An example: "${a.plain}"
${a.kind === 'call' ? 'One or two short spoken sentences.' : 'One short message the way people text, at most 18 words.'} Answer what was really said. Keep every day, hour and amount from the example. Not every customer is polite or fast. Fit for a child, nothing about religion or health beyond "not feeling well".`, { kind: 'office', first: 3500, all: 3900 }).then((r) => clean(r.text.split('\n')[0], 240), () => ''));
}
