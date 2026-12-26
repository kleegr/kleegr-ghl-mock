#!/usr/bin/env node
/**
 * The checker's visitors (demo-system/PASS-FAIL.md), word for word: his own first talk, a plumber, a mortgage broker alone and with six loan officers, somebody nobody
 * prepared, a cut-off sentence. On the real store with a stand-in for the voice, the glass and the thinking part (what a quick one would order stands beside the words).
 * After every sentence: does something move in the middle, and the right thing? How it looks is seen in Chrome only. WHO=plumber one of them, SHOW=1 prints the talk, IDEA=1..4 says the same to one of the four ideas under the desktop.
 */
import { spawn } from 'node:child_process';
const R = Date, off = +new R(2026, 11, 30, 10, 0, 0) - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16); globalThis.getComputedStyle ??= () => ({});
const NAMES = ['first', 'electrician', 'plumber', 'alone', 'six', 'violins', 'cut', 'pressed', 'pressedLate', 'turns'];
if (!process.env.WHO) {      // three at a time
  let right = 0, wrong = 0; const l = NAMES.filter((k) => !process.env.IDEA || !/^pressed/.test(k)), one = (k) => new Promise((done) => { const c = spawn(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, WHO: k } }); let t = ''; c.stdout.on('data', (d) => { t += d; }); c.stderr.on('data', (d) => { t += d; }); c.on('close', () => { const n = t.match(/visitor: (\d+) right, (\d+) wrong/); if (n) { right += +n[1]; wrong += +n[2]; } else wrong++; process.stdout.write(n ? t.replace(/visitor: .*\n/, '') : `${k}: ${t.slice(-500)}\n`); done(); }); });
  await Promise.all([0, 1, 2].map(async () => { while (l.length) await one(l.shift()); })); console.log(`the visitors: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
}
const { app } = await import('./lib/app.mjs');
const m = await app({ Talk: '@/assistant/talk', Brain: '@/assistant/brain', Leads: '@/visit/leads', visit: '@/visit', canvas: '@/canvas/state', useCanvas: '@/canvas/state', Lines: '@/visit/lines', people: '@/people/think', useCall: '@/people/call', walk: '@/visit/walk', ideaFor: '@/visit/ideas', day: '@/low/one/goes', big: '@/low/four/run', board: '@/low/two/board' }, { all: true });
const show = !!process.env.SHOW, who = process.env.WHO, S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), PACE = 0.12; let right = 0, wrong = 0, path = '/';
const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log(`  FAIL ${who}: ${name} | ${String(why).replace(/\s+/g, ' ').slice(0, 420)}`); } }, until = async (is, ms) => { const end = performance.now() + ms; while (performance.now() < end) { if (is()) return true; await wait(15); } return !!is(); };
globalThis.kleegrPeople.start(); m.people.pace = 0.03; m.follow();
const l = { on: false, max: 600, said: [], ev: null, async open(_, ev) { await wait(20); l.ev = ev; l.on = true; return ''; }, tell(t) { const x = t.match(/"([\s\S]*)"\s*$/)?.[1] ?? t; l.said.push(x); if (show) console.log(`   AI: ${x}`); void (async () => { await wait(15); for (const w of x.match(/\S+\s*/g) ?? []) { if (!l.on) return; l.ev.spoken(w); await wait(2); } })(); }, know() {}, rule() {}, quiet() {}, hush() {}, mic() {}, level: () => 0, async close() { l.on = false; } };
const seen = []; m.canvas.show = async (n, a) => { seen.push(`${n} ${JSON.stringify(a ?? {})}`); await wait(20); return { ok: true }; }; m.canvas.whole = async () => { seen.push('whole'); await wait(20); }; m.canvas.system = async (p) => { path = p; seen.push(`PAGE ${p}`); await wait(20); return true; };
S().resetDemo(); for (const c of m.commands) if (!c.bare) { const r = c.run; c.bare = true; c.run = (a, x) => r(a, { ...x, hand: { point: async () => true, click: async () => true, fill: async () => true, drag: async () => true, ring: async () => true, rest() {} } }); }
const done = []; m.visit.tools(m.commands, PACE); const t = new m.Talk({ store: m.useStore.getState, patch: (p) => m.useStore.setState(p), go: (p) => { path = p; seen.push(`PAGE ${p}`); }, path: () => path, root: () => document.body }, m.commands, l, { fresh: () => S().resetDemo(), log: (w, d) => { if (w === 'do') done.push(d); } });
const v = new m.Leads(t); v.pace = PACE; v.log = (w, d) => { if (show && !/^(says|once more)$/.test(w)) console.log(`      (${w} ${d === undefined ? '' : JSON.stringify(d).slice(0, 160)})`); }; t.lead = v; v.begin();
if (process.env.IDEA) { globalThis.klTalk = t; globalThis.klDay = m.day; globalThis.klBig = m.big; globalThis.klSwitch = m.board.say; globalThis.klBoard = m.board; v.follows(m.ideaFor(+process.env.IDEA)); }
let next = '', asked = ''; m.Brain.think = async (now, o) => { if (o.kind !== 'steer') return 'NOTHING'; asked = now; const x = next || 'NOTHING'; next = ''; o.onText?.(x); await wait(5); return x; };
const picks = () => m.useCanvas.getState().picks, LISTS = ['contacts', 'opportunities', 'appointments', 'visits', 'jobs', 'invoices', 'estimates', 'messages', 'workflows', 'users', 'tasks', 'calls', 'calendars', 'lists', 'papers', 'reviews', 'products', 'tags'];
const photo = () => { const s = S(); return Object.fromEntries(LISTS.filter((k) => Array.isArray(s[k])).map((k) => [k, s[k]])); }, moved = (a) => { const b = photo(); return LISTS.filter((k) => a[k] && a[k] !== b[k]).map((k) => `${k} ${a[k].length}${a[k].length === b[k].length ? ' changed' : ` to ${b[k].length}`}`); };
/** One sentence. `brain` = what a quick thinking part would answer when the page leaves it to it. `is` = what has to be true a moment later, `what` in plain words. */
async function he(words, { brain, is, what, hand = true, still = false, ms = 3500 } = {}) {
  const was = photo(), n = seen.length, d = done.length, said = l.said.length, from = path; next = brain ?? ''; asked = ''; if (show) console.log(`HE: ${words}`);
  for (const w of words.match(/\S+\s*/g)) { l.ev.heard(w); await wait(4); } if (hand) { await wait(60); l.ev.hand(`h${n}${words.length}`); }
  if (!still) ok(`"${words}": something moves in the middle`, await until(() => seen.length > n || moved(was).length, ms), `said ${l.said.slice(said).join(' / ')}`);
  if (is) { const yes = await until(() => is({ was, pages: seen.slice(n), did: done.slice(d), said: l.said.slice(said) }), ms); ok(`"${words}": ${what}`, yes, `page ${path}, moved ${moved(was).join(', ') || 'nothing'}, orders ${done.slice(d).map((x) => `${x.name} ${JSON.stringify(x.args ?? {})} ${x.ok === false || x.why ? `NOT DONE ${x.why ?? x.say ?? x.said ?? JSON.stringify(x).slice(0, 300)}` : 'ok'}`).join('; ') || 'none'}, said ${l.said.slice(said).join(' / ') || 'nothing'}`); }
  await wait(500); if (next && show) console.log('      (the thinking part wasn\'t asked)'); next = ''; if (show) console.log(`      [${from} -> ${path}] ${seen.slice(n).join(' · ').slice(0, 260)} | ${moved(was).join(', ')} | orders ${done.slice(d).map((x) => x.name + (x.ok === false || x.why ? ' NOT DONE' : '')).join(', ')} | picks ${picks().join(' / ')}`);
}
const page = (r) => ({ pages }) => pages.some((p) => r.test(p)) || r.test(path), money = /payments|invoice/, day = /calendar|schedule/;
const steps = () => { const b = S().pipelines[0], open = S().opportunities.filter((o) => o.pipelineId === b.id && o.status !== 'lost'); return new Set(open.map((o) => o.stageId)).size; };
setInterval(() => { if (v.nudged) { v.nudged = 0; v.stir = performance.now(); } }, 100).unref?.();      // nobody walks away here, however fast it runs
if (!/^pressed/.test(who)) { await t.start(); await until(() => l.said.length > 0, 3000); }
const idea = !!process.env.IDEA;      // an idea leads: quiet, one sentence is enough for a question
const TALKS = {
  // Chaim's own talk of Dec 25, 3:33 PM, on his phone, 97 seconds, and then he left: "I have no clue what you're talking about, it's so complicated for me"
  electrician: async () => {
    const people = () => S().users.map((u) => u.id).sort().join(), trade = () => S().plan.kit + S().plan.trade, one = () => S().contacts[0]?.id;
    /** What he doesn't follow, or only mentions, changes nothing: no page, nobody new, nothing built, no order, and no question he has to answer. And then it's still. */
    const stays = async (words, brain, { more } = {}) => {
      const was = [people(), trade(), one(), path], d = done.length, said = l.said.length; await he(words, { still: true, brain }); await wait(1200); const now = [people(), trade(), one(), path], s = l.said.slice(said).join(' / ');
      ok(`"${words}" changes nothing`, was.join('|') === now.join('|') && done.length === d, `people ${was[0] === now[0] ? 'the same' : S().users.map((u) => `${u.firstName ?? u.name} ${u.role ?? ''}`).join(', ')}, page ${was[3]} to ${path}, orders ${done.slice(d).map((x) => `${x.name} ${JSON.stringify(x.args ?? {})}`).join('; ') || 'none'}, said ${s || 'nothing'}`); if (more) ok(`"${words}": ${more[0]}`, more[1](s), s || 'nothing');
    };
    const calm = (s) => !!s && !/\?/.test(s);
    await stays('Hello, can you hear me'); await he('I am doing', { hand: false, still: true }); await wait(250); ok('"I am doing" is no business yet', !S().plan.kit || S().plan.kit !== 'solo-contractor' && !/doing/i.test(S().plan.trade ?? ''), trade()); await he(", I'm an electrician", { brain: 'DO: business.fit {"does":"electrician"}', is: () => /electric/i.test(trade()), what: 'an electrician\'s Kleegr stands there' }); await wait(2500); ok('and nobody asks him how many they are', !l.said.some((x) => /\b(?:guys|just you|a team)\b.*\?/i.test(x)), l.said.slice(-4).join(' / '));
    await stays('What do you mean guys', 'DO: team.set {"people":"3 guys"}', { more: ['one plain sentence, and no question', calm] });
    await stays("What are you doing it ? I don't understand", 'TELL: I\'ll make the system fit your electrical work.\nDO: business.fit {"does":"electrician, 3 guys: Luis Ortega, Mendel Hecht, Michael Barnes"}', { more: ['one plain sentence, and no question', calm] });
    const men = S().users.filter((u) => /electric/i.test(`${u.role ?? ''} ${u.title ?? ''} ${u.does ?? ''}`)).length; await he('I have one bookkeeper', { still: true, brain: 'NOTHING' }); await wait(1200); ok('one bookkeeper is never an electrician', S().users.filter((u) => /electric/i.test(`${u.role ?? ''} ${u.title ?? ''} ${u.does ?? ''}`)).length <= men && !l.said.slice(-3).some((x) => /two of you|1 electrician/i.test(x)), `${S().users.map((u) => `${u.firstName ?? u.name}: ${u.role ?? u.title ?? ''}`).join(', ')} | ${l.said.slice(-3).join(' / ')}`);
    await stays("I have no clue what you're talking about, it's so complicated for me", 'ASK: What bothers you most in your week?', { more: ['one plain sentence, and no question', calm] });
    const n = seen.length, d = done.length; await wait(4000); ok('and then it is still: nothing goes on by itself', seen.length === n && done.length === d, seen.slice(n).join(' · '));
    await he('Show me my calendar', { is: page(day), what: 'he is in control again: his calendar' });
  },
  first: async () => {
    await he('I want to see the system', { still: idea, brain: 'TELL: Your whole system. Here it is.\nDO: canvas.whole {}' });
    await he("I'm a plumber. What can you give me", { brain: 'DO: business.fit {"does":"plumber"}', is: () => /home-services|solo/.test(S().plan.kit ?? '') || /plumb/i.test(S().plan.trade ?? ''), what: 'it is a plumber\'s now' });
    await he('I want to see a system, not a call', { still: idea, brain: 'TELL: Okay.\nDO: screen.open {"where":"calendar"}' });
    await he("You're going to show me how Kleegr can give me a good system, from scheduling, invoicing, billing, etcetera. What are you showing me? You're not showing me anything", { brain: 'DO: screen.open {"where":"calendar"}\nDO: screen.open {"where":"invoices"}', is: ({ pages }) => pages.some((p) => day.test(p)) && pages.some((p) => money.test(p)), what: 'the schedule and the invoices both come', ms: 9000 });
  },
  plumber: async () => {
    await he("I'm a plumber", { is: () => /home-services|solo/.test(S().plan.kit ?? ''), what: 'it is a plumber\'s now' }); let u = 0;
    await wait(900); u = S().users.filter((x) => x.field).length; await he('Me and four guys', { brain: 'DO: team.set {"people":"five","what":"guys"}', is: () => S().users.filter((x) => x.field).length >= 4 && (S().users.filter((x) => x.field).length !== u || done.some((x) => x.name === 'team.set' && x.ok !== false)), what: 'four or five go out, by name' });
    await he('Who answers at night? Nobody', { still: /[12]/.test(process.env.IDEA ?? ''), brain: 'DO: canvas.show {"what":"call.night"}' });
    await he('Show me scheduling, invoicing, billing', { is: ({ pages }) => pages.some((p) => day.test(p)) && pages.some((p) => money.test(p)), what: 'the schedule and the invoices both come', ms: 9000 });
    await he('Move all the cards to the last step', { brain: 'DO: deal.move {"which":"all","to":"the last step"}', is: () => steps() === 1, what: 'one step holds them all' });
    await he('No, put them back', { brain: 'DO: take.back {}', is: () => steps() > 2, what: 'they stand where they were' });
    await he('Can it work with QuickBooks?', { brain: 'DO: program.connect {"name":"QuickBooks"}', is: ({ did, said, pages }) => did.some((x) => x.name === 'program.connect' && x.ok !== false) || (said.some((x) => /quickbooks|that one connects/i.test(x)) && pages.some((x) => /integrations/.test(x))), what: 'a true answer, and it is shown' });
    await he('Stop', { still: true }); { const n = seen.length, a = photo(); await wait(1500); ok('"Stop": nothing goes on by itself', seen.length === n && !moved(a).length, `${seen.slice(n)} ${moved(a)}`); }
    await he('Go on, faster', { still: /[12]/.test(process.env.IDEA ?? ''),}); let c = S().contacts.length;
    const had = new Set(S().contacts.map((x) => x.id)); await he('Make me ten customers in Monsey', { brain: 'DO: record.make {"what":"customers in Monsey","how_many":"10"}', is: () => S().contacts.length >= c + 10 && S().contacts.filter((x) => !had.has(x.id)).filter((x) => /monsey/i.test(x.town ?? '')).length >= 10, what: 'ten new ones, all in Monsey' });
    await he('Call my wife', { still: true, brain: 'TELL: That one I leave to you.', is: ({ said, did }) => said.length > 0 && !did.some((x) => x.ok !== false && /call/.test(x.name)), what: 'one honest sentence, no call' });
  },
  alone: async () => {
    await he('I do mortgages', { is: () => S().plan.kit === 'mortgage', what: 'it is a mortgage broker\'s now' }); await wait(900);
    await he('Just me', { brain: 'DO: team.set {"people":"0"}', is: () => S().users.length === 1, what: 'he stands there alone' });
    await he('My leads come from Zillow', { brain: 'DO: lead.from {"source":"Zillow"}', is: ({ was }) => S().contacts.length > was.contacts.length || S().opportunities.length > was.opportunities.length, what: 'one drops in' });
    await he('I use Encompass, can I integrate?', { brain: 'DO: program.connect {"name":"Encompass"}', is: ({ did, said, pages }) => did.some((x) => x.name === 'program.connect' && x.ok !== false) || (said.some((x) => /our team (?:sets that up with|connects .+ for) you/i.test(x)) && pages.some((x) => /integrations/.test(x))), what: 'shown what goes over' });
    await he('Who still owes me papers?', { brain: 'DO: screen.open {"where":"Papers"}', is: page(/lists|document|payments|contacts/), what: 'the papers stand there' }); let n = S().messages.length;
    await he('Text all of them', { brain: 'DO: message.many {"which":"all","words":"Please send the papers","sure":"yes"}', is: () => S().messages.length > n, what: 'texts go out' });
    await he('Take that back', { brain: 'DO: take.back {}', is: () => S().messages.length === n, what: 'they are gone again' });
    await he('What rate can you give me?', { still: true, brain: 'TELL: The rates are yours. I make sure nobody waits for one.', is: ({ said }) => said.length > 0 && !said.some((x) => /\d(\.\d+)? ?(%|percent)/.test(x)), what: 'no rate from her' });
  },
  six: async () => {
    await he('I have a mortgage company', { is: () => S().plan.kit === 'mortgage', what: 'it is a mortgage company\'s now' }); await wait(900);
    await he('Six loan officers', { brain: 'DO: team.set {"people":"six","what":"loan officers"}', is: () => S().users.filter((x) => /loan officer/i.test(x.title ?? x.role ?? '')).length >= 5 || S().users.length >= 6, what: 'six names stand there' });
    ok('each of them has a calendar', S().calendars.length >= 6, S().calendars.map((x) => x.name)); ok('each has customers of his own', new Set(S().contacts.map((x) => x.ownerId ?? x.assignedTo)).size >= 5, new Set(S().contacts.map((x) => x.ownerId ?? x.assignedTo)).size);
    await he('New leads one to each', { brain: 'DO: lead.to {"how":"in turn"}', is: ({ did }) => did.some((x) => x.name === 'lead.to' && x.ok !== false), what: 'the rule stands' });
    await he('They should only see their own', { brain: 'DO: team.sees {"what":"only their own"}', is: ({ did }) => did.some((x) => x.name === 'team.sees' && x.ok !== false), what: 'done and shown' });
    const [a, b] = S().users.filter((x) => !x.isCurrentUser).slice(0, 2), of = (u) => S().contacts.filter((x) => (x.ownerId ?? x.assignedTo) === u.id).length, first = (u) => u.name.split(' ')[0], was = of(a);
    await he(`Give ${first(a)}'s leads to ${first(b)}`, { brain: `DO: contact.owner {"who":"${first(a)}'s","to":"${first(b)}"}`, is: () => of(a) === 0 || of(a) < was, what: 'they belong to the other one' });
    await he('No, back', { brain: 'DO: take.back {}', is: () => of(a) === was, what: 'as it was' });
  },
  violins: async () => {
    await he('I fix violins', { brain: 'DO: business.fit {"does":"fixes violins"}', is: () => /violin/i.test(JSON.stringify([S().products, S().opportunities.slice(0, 8)])), what: 'violins stand on the cards and the price list' }); await wait(900);
    await he('Two of us', { brain: 'DO: team.set {"people":"two"}', is: () => S().users.length === 2, what: 'two stand there' }); ok('nothing of another trade', !/boiler|lock ends|loan|faucet|shift/i.test(JSON.stringify([S().opportunities.map((o) => o.name), S().products.map((p) => p.name)])), S().opportunities.map((o) => o.name).slice(0, 12));
    await he('What do you have for me?', { still: idea }); await he('Show me my calendar', { is: page(/calendar/), what: 'his calendar' });
    await he("I don't like that", { still: true }); let n = S().lists.length;
    await he('Add a list of violins that are here for repair', { brain: 'DO: part.make {"name":"Violins here for repair","fields":"Violin; Customer: customer; Problem; Ready by: date"}', is: () => S().lists.length === n + 1, what: 'the list stands there' }); const k = () => S().lists.at(-1)?.rows.length, had = k();
    await he('Delete the third one', { brain: 'DO: record.delete {"what":"Violins here for repair","who":"the third"}', is: () => k() === had - 1, what: 'one line less' });
    await he('Undo', { brain: 'DO: take.back {}', is: () => k() === had, what: 'and it is back' });
  },
  cut: async () => {
    await he('I do', { hand: false, still: true }); await wait(400); await he('software', { brain: 'DO: business.fit {"does":"software"}', is: () => !/^do$/i.test(S().plan.trade ?? '') && !S().opportunities.some((o) => /\bdo\b,/.test(o.name)) && (S().plan.trade || S().plan.kit), what: 'software, and never a trade called "do"' });
    await he("I'm a", { hand: false, still: true }); await wait(300); await he('caterer, not software, catering', { brain: 'DO: business.fit {"does":"catering"}', is: () => /cater|restaurant|event/.test(S().plan.kit ?? '') || /cater/i.test(S().plan.trade ?? ''), what: 'put right to catering' });
  },
  // he talks over it, says stop and an order in one breath, and turns out to have another business
  turns: async () => {
    await he("I'm a plumber", { is: () => /home-services|solo/.test(S().plan.kit ?? ''), what: 'it is a plumber\'s now' }); await wait(900);
    await he('Stop, show me the invoices', { brain: 'DO: screen.open {"where":"invoices"}', is: page(money), what: 'the invoices stand there' });
    await he('Wait, go back to my calendar', { brain: 'DO: screen.open {"where":"calendar"}', is: page(day), what: 'his calendar' });
    await he('Who is late with paying?', { brain: 'TELL: Three are late.\nDO: screen.open {"where":"invoices"}', is: page(money), what: 'the bills, not a story' }); ok('and nobody says that something goes out', !l.said.slice(-3).some((x) => /it goes out/i.test(x)), l.said.slice(-3).join(' / '));
    await he("Actually I'm a mortgage broker", { brain: 'DO: business.fit {"does":"mortgages"}', is: () => S().plan.kit === 'mortgage', what: 'it is a mortgage broker\'s now' }); await wait(900);
    await he('No, I have a bakery', { brain: 'DO: business.fit {"does":"bakery"}', is: () => S().plan.kit !== 'mortgage', what: 'and a bakery after that' });
  },
  // his finger is first, on one of the two buttons under the desktop, and the voice only comes then: at once, or when his page already stands there
  pressed: async (late = 0) => {
    const opens = l.open; l.open = async (...x) => { await wait(late); return opens(...x); };
    v.feature('from', 'New leads'); ok('"New leads" pressed first: it stands there', await until(() => /opportunities/.test(path), 2500), path); await wait(late + 300); ok('and it stays there when the voice comes, with its own question', await until(() => picks().length > 1, 5000) && /opportunities/.test(path) && m.walk.at.at === 'from', `${path} ${m.walk.at.at} ${picks().join()}`);
    const n = S().opportunities.length + S().contacts.length; v.press(picks()[1] ?? 'Google'); ok('one of the answers to it brings one in', await until(() => S().opportunities.length + S().contacts.length > n, 3000), picks().join());
  },
  pressedLate: async () => {
    const opens = l.open; l.open = async (...x) => { await wait(500); return opens(...x); };
    v.business('mortgage', 'Mortgage'); ok('"Mortgage" pressed first: it is his', await until(() => S().plan.kit === 'mortgage', 2500), S().plan.kit); await wait(1500); ok('and it goes on by itself, nobody asks him anything', await until(() => m.walk.at.at && m.walk.at.at !== 'home', 4000), m.walk.at.at); await he('We are six loan officers', { is: () => S().users.length === 7 || S().users.length === 6, what: 'six stand there' });
  },
};
await TALKS[who](); console.log(`visitor: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
