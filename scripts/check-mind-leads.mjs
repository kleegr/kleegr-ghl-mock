/**
 * THE PROFILER HANGS ON THE ONE MIND (agents/profile/leads.ts): a made-up talk goes through the mind's own door (`mind.take`), once with the letters after the tool, as it is by voice. The card fills, a note goes into its head, only the newest stays there, what he never said falls off,
 * another business empties the card, the next visitor begins with nothing. `node scripts/check-mind-leads.mjs`
 */
globalThis.kleegrMind = true; globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16); console.warn = () => {};
const { app } = await import('./lib/app.mjs');
const m = await app({ mind: '@/mind', useMind: '@/mind', leads: '@/agents/profile/leads', visitor: '@/agents', tells: '@/agents/story/told', 'tool as learnedTool': '@/mind/tools/learned' });
let ok = 0, bad = 0; const is = (c, t) => { if (c) ok++; else { bad++; console.log('WRONG', t); } }, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const { mind, useMind, visitor } = m, head = new Map(); let n = 0;
mind.line.dc = { readyState: 'open', send: (x) => { const e = JSON.parse(x); if (e.type === 'conversation.item.create' && e.item.role) head.set(e.item.id, e.item.content[0].text); if (e.type === 'conversation.item.delete') head.delete(e.item_id); }, close() {} }; mind.line.on = true;
is(mind.on, 'the mind leads'); m.leads(); const notes = () => [...head.values()].filter((x) => x.startsWith('[note]')), him = () => useMind.getState().him;
const he = async (t, before) => { const id = `i${++n}`; mind.take({ type: 'input_audio_buffer.speech_started', item_id: id }); mind.take({ type: 'input_audio_buffer.speech_stopped' }); if (before) { await wait(300); await m.learnedTool.run(before, { stands: async () => ({}), see: () => ({ page: '/', title: '', sees: [] }) }); await wait(500); } mind.take({ type: 'conversation.item.input_audio_transcription.completed', item_id: id, transcript: t }); await wait(1200); };
const you = (t) => { const id = `r${++n}`; mind.take({ type: 'response.created', response: { id } }); mind.take({ type: 'response.output_audio_transcript.done', response_id: id, transcript: t }); mind.take({ type: 'response.done', response: { id, status: 'completed' } }); };
is(m.mind.line.on, 'the line stands there'); you("Hi, I'm Kleegr. What do you do?");
await he("So let's say I'm an electrician, I have 3 crew members on the sites", { does: 'electrician', size: '3 crew members' });
is(him().does === 'Electrician' && him().size === '3 crew members' && !!him().trade, `the card: ${JSON.stringify(him())}`); is(visitor.get().notes.trade === him().trade && visitor.get().notes.size.people === 3, `the notes: ${JSON.stringify(visitor.get().notes)}`); is(notes().length === 1 && /electrician, 3 crew members/.test(notes()[0]) && !/call learned/.test(notes()[0]), `one note: ${notes().join('\n')}`);
await he('I have customers calling me every day'); is(him().troubles[0] === 'Customers call every day', `the mind forgot his trouble, the card has it: ${JSON.stringify(him().troubles)}`); is(notes().length === 1 && /do his_call/.test(notes()[0]), `only the newest note: ${notes().join('\n')}`);
await he('and they wait for me', { trouble: 'Loses 40 jobs a week' }); is(him().troubles.some((x) => /40/.test(x)), 'his letters may still come'); await wait(3800); is(!him().troubles.some((x) => /40/.test(x)), `he never said forty: ${JSON.stringify(him().troubles)}`);
const same = m.tells(him(), mind.visit.talk); is(same.said.length === 4 && same.does.length > 20, `the DIRECTOR's notes stay: ${same.said.length} sentences, ${same.does}`);
/* another business: the mind heard it before the letters came */ await he("Let's start again from scratch. I am not an electrician. I have a retail shop. I sell cell phones.", { does: 'cell phone shop', sells: 'cell phones' });
is(him().does === 'Cell phone shop' && !him().size && !him().troubles.length, `the electrician is gone: ${JSON.stringify(him())}`); is(visitor.get().notes.trade === 'own-phone-store' && visitor.get().notes.said.length === 1, `and out of the notes: ${JSON.stringify(visitor.get().notes)}`); is(!/electric|crew/i.test(notes()[0]), `and out of the note: ${notes()[0]}`);
await he('I sell covers'); is(him().sells.some((x) => /covers/i.test(x)), `sells: ${him().sells}`);
/* and once the mind sleeps on it */ await he("I'm a dentist"); is(him().does === 'Dentist' && !him().sells.length && !him().trade, `the card turns without the mind: ${JSON.stringify(him())}`); is(/call learned with does "dentist"/.test(notes().at(-1)), `and it's told: ${notes().at(-1)}`);
await m.learnedTool.run({ does: 'dental office' }, { stands: async () => ({}), see: () => ({ page: '/', title: '', sees: [] }) }); await wait(2800); is(him().trade === 'medical-dental' && !/call learned/.test(notes().at(-1)), `his Kleegr is open: ${JSON.stringify(him())} ${notes().at(-1)}`);
mind.next(); await wait(50); is(!visitor.get().notes.said.length && !visitor.get().notes.does && !him().does, 'the next one begins with nothing');
console.log(`${ok} right, ${bad} wrong`); process.exit(bad ? 1 : 0);
