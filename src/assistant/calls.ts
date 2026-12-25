import { callVoice, people, useCall, useLive } from '@/people';
import { useStore } from '@/store/useStore';
import { fullName } from './people';
import { ask } from './brain';
import { clean } from './mind';
import { LiveLine, type Line } from './line';
import { ruleBrain } from '@/modules/automations/brain';
import type { Talk } from './talk';
import type { Store } from './types';
/** "Mm-hmm.You're first": two answers in a row get their space. */
const gap = (was: string, x: string) => (/[.!?]$/.test(was) && /^[A-Z"']/.test(x) ? ` ${x}` : x);

/* The voice of the calls. One paid line at a time: when a call opens, our own line closes, and it comes back when he hung up, knowing what was said. */
const VOICES = { woman: 'coral', man: 'ash', office: 'sage' } as const, BYE = /\b(bye|good ?bye|talk to you|have a good (day|one))\b/i;
const HOW = { woman: 'A normal woman on the phone at home, warm, a little busy. Not acting.', man: 'A normal man on the phone at work, warm, a little busy. Not acting.', office: 'A friendly office voice on the phone, clear and calm.' } as const;

export function hangIn(talk: Talk, store: () => Store, line: Line = new LiveLine()): void {
  talk.phone = line; let sound: AudioContext | null = null, playing: AudioBufferSourceNode | null = null, t: ReturnType<typeof setTimeout> | undefined;
  callVoice.use({
    async open(c) {
      await talk.away(who(), false); let mine = '', his = '', bye = false, over = false, idle: ReturnType<typeof setTimeout> | undefined, leaving = false; const last = (s: string) => clean(s, 600);
      const flush = (which: 'he' | 'it') => { if (which === 'he' && his.trim()) { c.heard(last(his), true); his = ''; } if (which === 'it' && mine.trim()) { bye ||= BYE.test(mine); c.spoken(last(mine), true); mine = ''; } }, end = (why: string) => { if (over) return; over = true; clearTimeout(t); clearTimeout(idle); flush('he'); flush('it'); void line.close(); c.ended(why); };
      const later = () => { clearTimeout(t); t = setTimeout(() => { if (line.level() > 0.04) { later(); return; } flush('it'); flush('he'); if (bye) end('bye'); }, 1100); };
      // Nobody says a word for 25 seconds: he says hello once more and hangs up, a line is never left open.
      const still = () => { if (leaving) return; clearTimeout(idle); idle = setTimeout(() => { leaving = true; line.tell('It has been quiet on the line for a long time. Say only: "Hello? I can\'t hear you. Call me back, okay? Bye."'); idle = setTimeout(() => end('bye'), 9000); }, 25_000); };
      const why = await line.open([], { heard: (x) => { still(); his += gap(his, x); c.heard(last(his), false); later(); }, spoken: (x) => { still(); if (his && /[.!?]\s*$/.test(his)) flush('he'); mine += gap(mine, x); c.spoken(last(mine), false); later(); }, hand: (id) => { if (!c.act) { line.know('Nobody is behind you. Say it yourself, or say you have to look.', id); return; } const said = [his, mine].filter(Boolean).join(' '); void c.act(last(said)).catch(() => '').then((did) => line.tell(did || 'It didn\'t go in. Ask him once more what he needs or which time.', id)); }, gone: end }, { role: c.role, voice: VOICES[c.kind === 'office' ? 'office' : c.voice], kind: c.kind });
      if (why) return false; line.rule(`The phone rang and you pick up right now. Say${c.kind === 'office' ? ' exactly this' : ''}: "${c.first}" Then wait for him.`); still(); return true;
    },
    mic: (on) => line.mic(on),
    close: () => { clearTimeout(t); void line.close(); },
    async say(text, voice) {
      try {
        const r = await fetch('/api/voice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, voice: VOICES[voice], how: HOW[voice] }) }); if (!r.ok) return false;
        sound ||= new AudioContext(); const b = await sound.decodeAudioData(await r.arrayBuffer()), s = sound.createBufferSource(); s.buffer = b; if (!('klEar' in globalThis)) s.connect(sound.destination); else { const g = sound.createGain(); g.gain.value = 0; s.connect(g).connect(sound.destination); } playing = s; await new Promise<void>((ok) => { s.onended = () => ok(); s.start(); }); return true;
      } catch { return false; }
    },
    hush: () => { try { playing?.stop(); } catch { /* it was over */ } playing = null; },
  });
  const who = () => { const id = useCall.getState().call?.contactId, p = store().contacts.find((x) => x.id === id); return p ? fullName(p) : 'the phone'; };
  useCall.subscribe((s, was) => {
    if (s.call && !was.call) void talk.away(who(), s.call.by !== 'you' && !s.call.guest, s.call.guest ? store().account.name : '');
    if (s.call?.guest && s.call.state !== 'over') { const x = s.call.now?.who === 'us' ? s.call.now.text : [...s.call.lines].reverse().find((l) => l.who === 'us')?.text ?? ''; talk.other(x); }
    if (was.call && was.call.state !== 'over' && (!s.call || s.call.state === 'over')) { const l = s.last, p = l && store().contacts.find((x) => x.id === l.contactId); void talk.back(l && p ? `${l.guest ? 'GUEST. He played his own customer and called his business, and the phone AI picked up' : l.by === 'you' ? 'He talked himself' : 'He listened'}. ${fullName(p)}: ${l.lines.map((x) => `${x.who === 'us' ? 'our side' : fullName(p)}: "${x.text}"`).join(' ').slice(-900)} What stands there now: ${l.summary} ${l.did.join('. ')}` : ''); }
  });
  talk.before = (name) => { const l = useLive.getState(); if (l.crowd && /^(phone|customer|worker|watch|calendar|screen\.open|invoice|start)/.test(name)) useLive.setState({ crowd: null }); };
  /** He hears it as soon as nobody is in the middle of something. */
  const firstYes = new WeakSet<string[]>(), tell = (words: string, aloud: boolean, tries = 0) => { if (talk.work.busy && tries < 12) { setTimeout(() => tell(words, aloud, tries + 1), 700); return; } talk.news(words, aloud); };
  // What customers write by themselves, so the voice never talks past it.
  useStore.subscribe((s, was) => {
    if (s.messages === was.messages || s.demoRevision !== was.demoRevision || s.plan !== was.plan) return; const old = new Set(was.messages.map((m) => m.id)), l = useLive.getState();
    for (const m of s.messages) {
      if (old.has(m.id) || m.direction !== 'inbound' || m.event || Date.now() - +new Date(m.createdAt) > 20_000) continue; const id = s.conversations.find((c) => c.id === m.conversationId)?.contactId, p = s.contacts.find((c) => c.id === id); if (!p || id === l.mine) continue;
      const rule = s.crowds.find((x) => Date.now() - +new Date(x.at) < 90_000), ids = l.crowd?.ids ?? rule?.asked ?? [], q = ids.includes(p.id), can = /\b(yes|yep|sure|gladly|i can)\b/i.test(m.body), words = `${fullName(p)} answered: "${m.body.slice(0, 160)}"`;
      if (q) { if (!(l.crowd?.taken || rule?.taken) && can) { tell(words, !firstYes.has(ids)); firstYes.add(ids); } continue; }      // eight answer at once: only the first yes is worth a word
      if (!ids.length || !rule) tell(words, talk.with(fullName(p)));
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
