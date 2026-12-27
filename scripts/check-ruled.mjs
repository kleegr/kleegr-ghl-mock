#!/usr/bin/env node
/** A rule said in pieces: the second piece never eats the first one (src/assistant/ruled.ts). */
const { app } = await import('./lib/app.mjs'), m = await app({ tidyRule: '@/assistant/ruled', wrongRule: '@/assistant/ruled', stepsIn: '@/assistant/ruled' }); let right = 0, wrong = 0; const ok = (n, y, w) => { if (y) right++; else { wrong++; console.log('  FAIL ', n, JSON.stringify(w)?.slice(0, 300)); } };
const text = { do: 'text', words: 'Hi {first}, your lease ends. Are you staying?' }, task = { do: 'task', who: 'the office', words: 'Knock on the door' };
{ const a = { when: 'A lease ends', steps: [text], on: 'yes' }; m.tidyRule(a, 'Commercial tenants a hundred and eighty days'); ok('nobody switched it on', !('on' in a), a); }
for (const w of ['Turn it on', 'OK, switch that on', 'Yes do it', 'and put it on']) { const a = { when: 'A lease ends', steps: [text], on: 'yes' }; m.tidyRule(a, w); ok(`"${w}" switches it on`, a.on === 'yes', a); }
{ const a = { when: 'It comes on Tuesday', steps: [text], on: 'yes' }; m.tidyRule(a, 'Send it on Tuesday'); ok('"on Tuesday" switches nothing on', !('on' in a), a); }
{ const a = { when: 'A store skips two weeks', steps: [{ wait: '2 weeks' }, task] }; m.tidyRule(a, 'If a store skips two weeks, somebody should call them'); ok('two weeks, and not four', a.steps.length === 1, a); }
{ const a = { when: 'A store skips two weeks', steps: [{ if: "It's a summer camp", yes: [], no: [{ wait: '2 weeks' }, task] }] }; m.tidyRule(a, 'Not in the summer camps'); ok('also behind a question', a.steps[0].no.length === 1, a); }
{ const a = { when: 'A quote goes out', steps: [{ wait: '3 days' }, text] }; m.tidyRule(a, 'three days after a quote text them'); ok('a wait of its own stays', a.steps.length === 2, a); }
{ const a = { when: '2 weeks before the lease ends', steps: [{ wait: '2 weeks' }, text] }; m.tidyRule(a, 'x'); ok('two weeks before, then two weeks: both stay', a.steps.length === 2, a); }
{ const a = { when: 'A store skips two weeks', steps: JSON.stringify([{ wait: '2 weeks' }, task]) }; m.tidyRule(a, 'x'); ok('steps as text', m.stepsIn(a.steps).length === 1 && typeof a.steps === 'string', a); }
{ const a = { when: 'An appointment is marked no show, but not for kids', steps: [{ if: "It's not a child", yes: [text], no: [] }] }; m.tidyRule(a, 'But not for kids'); ok('the exception stands once', a.when === 'An appointment is marked no show', a); }
{ const a = { when: 'A call comes in on Tuesday, not on holidays', steps: [text] }; m.tidyRule(a, 'x'); ok('without a question it stays in the start', /holidays/.test(a.when), a); }
{ const a = { when: 'A call comes in on Tuesday', steps: [{ if: "It's his wife", yes: [{ do: 'ring', who: 'his wife' }], no: [{ do: 'phoneai', words: 'x' }] }] }; m.tidyRule(a, 'But my wife can call'); ok('she calls, his phone rings', a.steps[0].yes[0].who === 'me', a); }
{ const a = { when: 'A call comes in', steps: [{ if: "It's about water", yes: [{ do: 'ring', who: 'the foreman' }], no: [] }] }; m.tidyRule(a, 'x'); ok('the foreman stays', a.steps[0].yes[0].who === 'the foreman', a); }
const was = JSON.stringify({ when: '90 days before a lease ends', steps: [text, { wait: '2 weeks', answer: true }, { if: 'They answered', yes: [], no: [task] }] });
ok('two times in one start', /second rule/.test(m.wrongRule({ change: 'yes', when: '90 days before a residential lease ends, or 180 days before a commercial lease ends', steps: [text] }, 'Commercial tenants a hundred and eighty days', was)));
ok('the task fell out', /LOST/.test(m.wrongRule({ change: 'yes', when: '90 days before a lease ends', steps: [text] }, 'And tell the super too', was)));
ok('he took it out himself', !m.wrongRule({ change: 'yes', when: '90 days before a lease ends', steps: [text] }, 'Forget the knocking', was));
ok('something more, nothing gone', !m.wrongRule({ change: 'yes', when: '90 days before a lease ends', steps: [text, { wait: '2 weeks', answer: true }, { if: 'They answered', yes: [], no: [task] }, { do: 'tell', who: 'the super', words: 'x' }] }, 'And tell the super too', was));
ok('the start answers the question', /already answers/.test(m.wrongRule({ when: 'A parent pays in full', steps: [{ if: 'They paid in full', yes: [text], no: [text] }] }, 'Parents who paid in full get the bus list, the others a reminder')));
ok('a real question stays', !m.wrongRule({ when: 'A change order comes in', steps: [{ if: "It's over $2,000", yes: [text], no: [task] }] }, 'Over two thousand I sign')); ok('only one side is fine', !m.wrongRule({ when: 'A parent pays in full', steps: [{ if: 'They paid in full', yes: [text], no: [] }] }, 'x'));
console.log(`a rule in pieces: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
