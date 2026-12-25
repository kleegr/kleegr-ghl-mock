/** What a stranger says when he doesn't know what to do (lane EASY, Dec 25): one plain sentence comes back, and nothing else moves. "What do I do with late payers?" is an order for the thinking part. */
import { app } from './lib/app.mjs';
const quiet = console.error; console.error = () => {}; const m = await app({ asksHow: '@/visit/calm', lost: '@/visit/calm', HOW: '@/visit/calm' }); console.error = quiet;
let right = 0, wrong = 0; const ok = (n, yes) => { if (yes) right++; else { wrong++; console.log('  FAIL ', n); } };
for (const x of ['What do I do?', 'what do I do now', 'So what do I do here?', 'What do I press', 'what should I press first', 'okay, what do I touch?', 'Where do I start?', 'where should I press', 'How do I use this?', 'How do I start', 'What now?', 'what am I supposed to do', 'What do I have to do here?', 'what can I say?']) { ok(`"${x}" asks how`, m.asksHow(x)); ok(`"${x}" stops everything`, m.lost(x)); }
for (const x of ['What do I do with late payers?', 'what do I do when a worker is sick', 'How do I start a campaign?', 'How do I use WhatsApp with my guys', 'What do I owe', 'Show me what I do today', 'where do I see my bills', 'What do I say to a customer who is angry', 'How do I send a bill?', 'what do we do for Klein tomorrow', 'I do plumbing', 'press the first one']) ok(`"${x}" is about his work`, !m.asksHow(x));
for (const x of Object.values(m.HOW)) ok(`"${x}" is short enough`, x.split(/\s+/).length <= 11);
console.log(`easy words: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
