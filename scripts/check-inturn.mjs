/** A spoken call: his words come over the line late, and still stand above the answer to them. Plays the pieces with a clock of its own. */
import { load } from './lib/load.mjs';
const { inTurn } = await load(`export {inTurn} from './src/people/inturn.ts';`);
let right = 0, wrong = 0; const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why)); } };
/** [when, who, piece] or [when, 'quiet'] */
function play(steps) {
  let t = 0; const jobs = [], lines = []; let now = '';
  const says = inTurn({ clock: () => t, soon: (f, ms) => { const j = { at: t + ms, f }; jobs.push(j); return () => { j.off = true; }; }, heard: (x, done, up) => { if (!done) { now = `he ${x}`; return; } now = ''; const at = up && lines[lines.length - 1]?.startsWith('it') ? lines.length - 1 : lines.length; lines.splice(at, 0, `he: ${x}`); }, spoken: (x, done) => { if (!done) { now = `it ${x}`; return; } now = ''; lines.push(`it: ${x}`); } });
  for (const [at, who, piece] of steps) { for (const j of jobs.filter((x) => !x.off && x.at <= at).sort((a, b) => a.at - b.at)) { t = j.at; j.off = true; j.f(); } t = at; if (who === 'quiet') says.all(); else says[who](piece); }
  for (const j of jobs.filter((x) => !x.off)) { t = Math.max(t, j.at); j.f(); } says.all(); return lines;
}
const is = (name, steps, want) => { const got = play(steps); ok(name, JSON.stringify(got) === JSON.stringify(want), `\n     ${got.join('\n     ')}`); };
const Q1 = 'What street is it?', Q2 = 'Today at 8 PM, or Sunday at 3 PM?';
is('in order, everything on time', [[0, 'it', Q1], [2600, 'quiet'], [3000, 'he', '42 Elm'], [3300, 'he', ' Street.'], [4200, 'it', Q2], [7000, 'quiet'], [7600, 'he', 'The later one.'], [8600, 'it', "You're in for Sunday at 3 PM."]], [`it: ${Q1}`, 'he: 42 Elm Street.', `it: ${Q2}`, 'he: The later one.', "it: You're in for Sunday at 3 PM."]);
is('his words come when the next question has begun', [[0, 'it', Q1], [2600, 'quiet'], [4200, 'it', 'Today at 8 PM,'], [4500, 'he', '42 Elm'], [4700, 'it', ' or Sunday at 3 PM?'], [4800, 'he', ' Street'], [8000, 'quiet']], [`it: ${Q1}`, 'he: 42 Elm Street', `it: ${Q2}`]);
is('his words come when the next question is over already', [[0, 'it', Q1], [2600, 'quiet'], [4200, 'it', 'And your name?'], [6400, 'quiet'], [6500, 'he', '42 Elm Street'], [7000, 'quiet'], [9000, 'he', 'David Roth'], [10500, 'quiet']], [`it: ${Q1}`, 'he: 42 Elm Street', 'it: And your name?', 'he: David Roth']);
is('one more word of him comes after that', [[0, 'it', Q1], [2600, 'quiet'], [4200, 'it', 'Today at 8 PM,'], [4500, 'he', '42 Elm'], [5200, 'he', ' Street'], [5600, 'it', ' or Sunday at 3 PM?'], [8000, 'quiet']], [`it: ${Q1}`, 'he: 42 Elm', 'he: Street', `it: ${Q2}`]);
is('a short yes, and she goes on at once', [[0, 'it', 'Do you have heat?'], [900, 'it', ' No? Then you are first.'], [1100, 'he', 'No, nothing.'], [4000, 'quiet']], ['it: Do you have heat?', 'he: No, nothing.', 'it: No? Then you are first.']);
is('he answers quickly while her question is still open', [[0, 'it', Q1], [1700, 'he', '42 Elm Street.'], [2600, 'it', 'And your name?'], [5000, 'quiet']], [`it: ${Q1}`, 'he: 42 Elm Street.', 'it: And your name?']);
is('he answers a short question quickly', [[0, 'it', Q1], [2600, 'quiet'], [3200, 'he', '42 Elm Street.'], [4200, 'it', 'And your name?'], [6000, 'he', 'David Roth'], [7600, 'quiet']], [`it: ${Q1}`, 'he: 42 Elm Street.', 'it: And your name?', 'he: David Roth']);
is('two sentences of her with a breath, then he answers', [[0, 'it', 'Thank you.'], [2000, 'quiet'], [2600, 'it', Q1], [4500, 'he', '42 Elm Street'], [6500, 'quiet']], ['it: Thank you.', `it: ${Q1}`, 'he: 42 Elm Street']);
is('"mm-hm" in the middle of her sentence', [[0, 'it', "You're in for Sunday"], [900, 'he', 'Mm-hm'], [1200, 'it', ' at 3 PM. You get a text.'], [4000, 'quiet']], ["it: You're in for Sunday at 3 PM. You get a text.", 'he: Mm-hm']);
is('he says the first word', [[0, 'he', 'Hello?'], [900, 'it', 'Goldberg Heating, good day.'], [3000, 'quiet']], ['he: Hello?', 'it: Goldberg Heating, good day.']);
console.log(`in turn: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
