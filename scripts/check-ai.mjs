#!/usr/bin/env node
/**
 * check-ai.mjs: the AI pages. Runs each of their commands on the real store, reads what stands there
 * after it, and draws the page to see that it shows. SHOW=1 prints what each command says.
 */
import { app } from './lib/app.mjs';
import { end, load, ok } from './lib/load.mjs';

const quiet = console.error; console.error = () => {};
const a = await app(), S = () => a.useStore.getState(), show = !!process.env.SHOW;
const fresh = () => { S().resetDemo(); a.work.forget?.(); };
const run = async (name, args = {}) => { const r = await a.run(name, args); if (show) console.log(`${name} ${JSON.stringify(args)}\n   ${r.ok ? r.did : `NO: ${r.say}`}`); return r; };
/** Drawn without a browser a page would read the first state: give it the one of now. */
const words = (path) => { Object.assign(a.useStore.getInitialState(), S()); return a.words(path); };
const has = (path, ...wanted) => { const w = words(path); for (const x of wanted) ok(`${path} shows "${x}"`, w.includes(x), w.slice(-300)); return w; };

// ── the pages stand, with what's in the store ─────────────────────────────
has('/ai/conversation', S().chatAgents[0].name, 'Manage Knowledge Base', 'Total Unique Contacts'); has('/ai/conversation?tab=agents', S().chatAgents[0].name, 'SMS');
has('/ai/voice', 'Call Logs', S().calls.find((c) => c.ai).summary); has('/ai/managed', ...S().officeAgents.map((x) => x.name)); has('/ai/knowledge', S().account.name, 'Knowledge base quota', 'Create with AI', 'KB gaps'); has('/ai/knowledge?base=kb_1&part=faq', ...S().knowledge.filter((k) => k.from !== 'website').map((k) => k.q)); has('/ai/knowledge?base=kb_1', 'Web crawler', 'Rich text', 'Tables', 'File upload', 'Services and prices'); has('/ai/knowledge?tab=gaps', ...S().gaps.filter((g) => !g.answer).map((g) => g.q));
has('/ai/logs', S().sessions[0] && S().voiceAgents[0].name); has('/ai/usage', `$${S().aiUsage.limit.toFixed(2)}`); has('/ask-ai', "What's on your mind", 'Ask AI can make mistakes'); has('/ai-studio', "Let's build a", S().pages[0].name); has('/ai-agents');
for (const [path, name] of [[`/ai/conversation/${S().chatAgents[0].id}`, 'Test agent'], [`/ai/voice/${S().voiceAgents[0].id}`, 'Start Web Call'], ...S().officeAgents.map((x) => [`/ai/managed/${x.id}`, x.about.slice(0, 30)]), [`/ai/logs?open=${S().sessions[0].id}`, 'Open'], [`/ai-studio/${S().pages[0].id}`, 'Visual edits'], [`/ai-studio/${S().pages[0].id}/live`, 'As a visitor sees it']]) has(path, name);
for (const g of a.NAV.find((x) => x.id === 'ai').pages) ok(`menu: ${g.label} stands`, !g.soon && words(g.path).length > 300);
ok('nothing there says cost per minute, hours saved, tokens (but on AI Usage, as the real one does) or the old agents', !['/ai/voice', `/ai/voice/${S().voiceAgents[0].id}`, '/ai/conversation', '/ai/usage'].some((p) => (p !== '/ai/usage' && /tokens?\b/i.test(words(p))) || /per minute|MCP|hours saved|\b(Luna|Atlas)\b|gpt/i.test(words(p))));

// ── agents: what they may say, how they work, trying one ──────────────────
let r = await run('agent.set', { words: 'never say a price' }); let g = S().chatAgents[0]; ok('the rule stands', r.ok && g.rules.some((x) => /price/i.test(x)), r.did); has(`/ai/conversation/${g.id}`, 'ever say a price'); ok('it opens the agent', S().focus?.kind === 'agent' && S().focus.id === g.id);
const priced = S().products.find((p) => p.price > 100); r = await run('agent.try', { words: `How much is ${priced.name}?` }); ok('no price any more', r.ok && !/\$/.test(r.did), r.did); has(`/ai/conversation/${g.id}`, `How much is ${priced.name}?`);
r = await run('agent.set', { words: 'you can say prices again' }); await run('agent.set', { words: 'ask for the address first' }); r = await run('agent.try', { words: 'Can I come in Monday?' }); ok('asks for the address first', /address/i.test(r.did), r.did);
r = await run('agent.set', { mode: 'suggestive' }); ok('suggestive', S().chatAgents[0].mode === 'suggest', r.did); const c0 = S().contacts[3], n0 = S().messages.length; S().updateChatAgent(S().chatAgents[0].id, { delay: 0, channels: ['sms', 'webchat'] }); S().hear(c0.id, `How much is ${priced.name}?`, { channel: 'sms' }); await new Promise((x) => setTimeout(x, 2600)); ok('a draft waits, nothing went out', S().messages.length > n0 && S().messages.some((m) => m.draft && m.auto === S().chatAgents[0].name)); has(`/ai/conversation/${S().chatAgents[0].id}`, 'inbox');
r = await run('agent.set', { mode: 'off' }); ok('off', S().chatAgents[0].mode === 'off'); r = await run('agent.set', { words: 'answer the whatsapps too' }); ok('WhatsApp: the honest answer', !r.ok && /WhatsApp/.test(r.say), r.say || r.did); r = await run('agent.whatsapp'); ok('WhatsApp by itself is off', !r.ok && /team here/.test(r.say)); r = await run('ask.away'); ok('Ask AI away from the screen is off', !r.ok && /team here/.test(r.say)); r = await run('phone.field'); ok('phone into the field schedule is off', !r.ok && /normal calendar/.test(r.say));
r = await run('agent.set', { which: 'phone', words: 'only at night' }); ok('the phone one has hours', !!S().voiceAgents[0].hours, r.did); has(`/ai/voice/${S().voiceAgents[0].id}`, 'after you close'); r = await run('agent.new', { name: 'After hours' }); ok('a new agent, off', S().chatAgents.some((x) => x.name === 'After hours' && x.mode === 'off')); r = await run('agent.set', {}); ok('asks back without words', !r.ok && !!r.say);

// ── a call ────────────────────────────────────────────────────────────────
fresh(); let was = S(); r = await run('phone.answer', {}); let call = S().calls.find((x) => !was.calls.some((y) => y.id === x.id)); ok('a call stands', r.ok && call?.ai && call.lines.length > 5 && call.summary, r.say); ok('its appointment too', S().appointments.length === was.appointments.length + 1); ok('somebody new', S().contacts.length === was.contacts.length + 1); ok('a text went out', S().messages.some((m) => m.contactId === call.contactId || S().conversations.find((v) => v.id === m.conversationId)?.contactId === call.contactId)); const ap = S().appointments.find((x) => !was.appointments.some((y) => y.id === x.id)), d = new Date(ap.startTime); ok('not on Saturday or Friday afternoon', d.getDay() !== 6 && !(d.getDay() === 5 && d.getHours() >= 13)); has('/ai/voice', call.summary); has(`/ai/voice?call=${call.id}`, call.lines[1].text); ok('and it plays', S().focus?.kind === 'call' && S().focus.id === call.id);
const known = S().contacts[5]; r = await run('phone.answer', { who: `${known.firstName} ${known.lastName}`, about: priced.name }); ok('a known caller', S().calls.some((x) => x.ai && x.contactId === known.id && x.lines.length > 4), r.say || r.did); was = S(); r = await run('phone.answer', { words: 'Do you have a loaner while mine is in repair?' }); ok('what it doesn\'t know becomes a gap and a to do', S().gaps.length > was.gaps.length && S().tasks.length > was.tasks.length, r.did);
S().updateVoiceAgent(S().voiceAgents[0].id, { published: false }); r = await run('phone.answer', {}); ok('off: it offers to turn on', !r.ok && r.yes?.name === 'agent.set', r.say); await run(r.yes.name, r.yes.args); ok('and then it\'s on', S().voiceAgents[0].published);
r = await run('ai.limit', { amount: '5 dollars' }); ok('limit', S().aiUsage.limit === 5); has('/ai/usage', '$5.00'); r = await run('phone.answer', {}); ok('at the limit nobody picks up', !r.ok && r.yes?.name === 'ai.limit', r.say || r.did);

// ── what it knows ─────────────────────────────────────────────────────────
fresh(); const gap = S().gaps.filter((x) => !x.answer); r = await run('knowledge.gaps'); ok('gaps are read out', gap.every((x) => r.did.includes(x.q)), r.did); r = await run('knowledge.add', { answer: 'Yes, from forty dollars a month.' }); ok('the newest one is answered', !!S().gaps.find((x) => x.id === gap[0].id).answer && S().knowledge.some((k) => k.q === gap[0].q)); ok('it answers it now', S().tryAgent(S().chatAgents[0].id, gap[0].q).text.includes('forty dollars'), S().tryAgent(S().chatAgents[0].id, gap[0].q).text); has('/ai/knowledge?base=kb_1&part=faq', gap[0].q);
r = await run('knowledge.add', { question: 'Is there parking', answer: 'Yes, behind the building.' }); ok('a new one', S().tryAgent(S().chatAgents[0].id, 'where can I find parking?').text.includes('behind the building')); has('/ai/knowledge?base=kb_1&part=faq', 'Is there parking?', 'Yes, behind the building.');

// ── several knowledge bases: made, opened, looked up in, and an agent answers from its own ─
fresh(); const chat = () => S().chatAgents[0], says = (q) => S().tryAgent(chat().id, q); r = await run('knowledge.make', { name: 'Warranty', words: 'Do you cover parts? Yes, for two years.\nEvery repair that fails within a year is done again for free, and nobody pays for the second visit.' }); const mine = S().bases.at(-1).id === 'kb_1' ? S().bases[0] : S().bases.at(-1);
ok('a second one, out of his words', r.ok && S().bases.length === 2 && mine.name === 'Warranty' && S().knowledge.some((k) => k.base === mine.id && k.q === 'Do you cover parts?') && S().baseDocs.some((d) => d.base === mine.id && /second visit/.test(d.text)), r.did || r.say); has('/ai/knowledge', 'Warranty', '2 / 15'); has(`/ai/knowledge?base=${mine.id}`, 'Knowledge base - Warranty', 'FAQs 1');
ok('an agent with the first one doesn\'t know it', !says('Do you cover parts?').text.includes('two years'), says('Do you cover parts?').text); S().updateChatAgent(chat().id, { kb: mine.id }); ok('with this one it does', says('Do you cover parts?').text.includes('two years'), says('Do you cover parts?').text); ok('out of the long text too', /second visit|done again/.test(says('What if the repair fails after a month?').text), says('What if the repair fails after a month?').text);
ok('what the first one knows it doesn\'t say now', !says('Do you give a warranty?').text.includes(S().knowledge.find((k) => /warranty/i.test(k.q) && !k.base)?.a ?? '~'), says('Do you give a warranty?').text);
S().addDoc({ base: mine.id, kind: 'table', title: 'Towns', head: ['Town', 'Trip fee'], rows: [['Monsey', '$40'], ['Lakewood', '$90']] }); ok('a table answers', /\$90/.test(says('What is the trip fee for Lakewood?').text), says('What is the trip fee for Lakewood?').text); S().addDoc({ base: mine.id, kind: 'file', title: 'plan.pdf', size: 88000 }); ok('a file that can\'t be read answers nothing', !S().askBases('what is in the plan', mine.id).known);
r = await run('knowledge.open', { which: 'warranty' }); ok('it opens', r.ok && S().focus?.id === mine.id && /1 question, 1 text, 1 table, 1 file/.test(r.did), r.did); r = await run('knowledge.open', { question: 'Do you cover parts?' }); ok('looked up in all of them', /two years/.test(r.did) && /Warranty/.test(r.did), r.did); r = await run('knowledge.open', { question: 'Do you sell bicycles?' }); ok('and honest when nothing\'s there', /nothing in there/.test(r.did), r.did); r = await run('knowledge.open', {}); ok('all of them', /2 of 15/.test(r.did), r.did); r = await run('knowledge.open', { which: 'holidays' }); ok('one that isn\'t there', !r.ok && /Warranty/.test(r.say), r.say || r.did);
r = await run('knowledge.add', { question: 'Who pays for shipping', answer: 'We do.', base: 'Warranty' }); ok('taught into the one he names', S().knowledge.find((k) => /shipping/.test(k.q))?.base === mine.id, r.did || r.say); r = await run('knowledge.make', { name: 'Warranty' }); ok('not two of one name', !r.ok, r.did); r = await run('knowledge.make', {}); ok('asks what about', !r.ok, r.did);
r = await run('knowledge.make', { name: 'Everything', from: 'services and business', agent: 'phone' }); const every = S().bases.find((b) => b.name === 'Everything'); ok('out of the account', S().products.filter((p) => p.kind === 'service').every((p) => S().knowledge.some((k) => k.base === every.id && k.q.toLowerCase().includes(p.name.toLowerCase()))) && S().voiceAgents.find((v) => v.published).kb === every.id, r.did);
const gapsWas = S().gaps.length; S().addGap('Do you fix bicycles?', 'Tried by you', chat().id); has(`/ai/knowledge?base=${mine.id}&tab=gaps`, 'Do you fix bicycles?'); S().answerGap(S().gaps.find((x) => /bicycles/.test(x.q)).id, 'No, only heating.'); ok('its gap is taught into its own', S().gaps.length === gapsWas + 1 && S().knowledge.find((k) => /bicycles/.test(k.q)).base === mine.id);
S().removeBase(mine.id); ok('gone, with all that was in it', !S().knowledge.some((k) => k.base === mine.id) && !S().baseDocs.some((d) => d.base === mine.id) && says('How can I pay?').text.length > 10); has(`/ai/conversation/${chat().id}`, S().account.name, 'prices'); has(`/ai/voice/${S().voiceAgents[0].id}`, 'Knowledge Base'); for (let i = S().bases.length; i < 15; i++) S().addBase(`Base ${i}`); r = await run('knowledge.make', { name: 'One more' }); ok('fifteen is the most', !r.ok && /15/.test(r.say) && S().bases.length === 15, r.did);

// ── office jobs ───────────────────────────────────────────────────────────
r = await run('office.switch', { which: 'review request', on: 'on' }); ok('review request is on', S().officeAgents.find((x) => /review/i.test(x.name)).on, r.say); r = await run('office.switch', { which: 'every Sunday tell me who owes me' }); const job = S().officeAgents.find((x) => /owes/i.test(x.about)); ok('a new one out of his words', !!job?.on && /Sunday/.test(job.starts), r.say || r.did); has('/ai/managed', job.name); r = await run('office.switch', { which: job.name, now: 'yes' }); ok('it worked once', S().officeAgents.find((x) => x.id === job.id).runs.length > 0, r.did); has(`/ai/managed/${job.id}`, S().officeAgents.find((x) => x.id === job.id).runs[0].did); r = await run('office.switch', { which: job.name, on: 'off' }); ok('off again', !S().officeAgents.find((x) => x.id === job.id).on); r = await run('office.switch', { which: 'paint the ceiling' }); ok('says what it can\'t', !r.ok && /can/.test(r.say), r.say || r.did);

// ── questions, the way people ask them ────────────────────────────────────
fresh(); const Q = `owe|Who owes me money?
owe|who didn't pay yet
owe|Any unpaid bills?
owe|How much money is still out there?
owe|Who owes me, over ninety days
owe|who owes me without Klein
owe|Did Stern pay?
owe|Does Mrs. Weiss still owe us something
owe|show me the overdue invoices
income|What came in this month?
income|how much did we make last week
income|How much money came in yesterday?
income|revenue this year
income|who paid this week
income|What did I earn in November?
best|Who is my best customer?
best|top 5 customers
best|who spends the most
sells|what sells best
sells|which service brings in the most
price|How much is a boiler tune-up?
price|what do we charge for drain cleaning
price|show me our prices
today|What's going on today?
today|good morning
today|what should I do first
how|How was this week?
how|How was this week? And last week?
how|how are we doing this month
how|how is business
appointments|What's on for tomorrow?
appointments|who's coming today
appointments|when is Klein coming
appointments|do I have appointments on Monday
appointments|show me my calendar for next week
free|What's free tomorrow?
free|am I free Tuesday afternoon
free|when is the next opening
free|When's the next hole?
free|can we squeeze somebody in this week
crew|Who can go now?
crew|what is Luis doing today
crew|how many hours did Yossi work this week
crew|hours for this week
unplanned|What isn't on the calendar yet?
jobs|How many jobs this week?
did|how many jobs did we finish last week
noshow|who didn't show up
noshow|any no-shows this month?
tasks|What's on my list?
tasks|what do I have to do today
waiting|Who's waiting for an answer?
waiting|who do I still have to answer
waiting|any unread messages
waiting|who did we not call back... who wrote today
silent|who didn't answer
silent|Who didn't get back to me?
silent|who never replied
calls|which calls did we miss
calls|Who called and nobody picked up?
calls|how many calls today
person|Who is Weiss?
person|what do we know about Klein
person|what did Malky Stern want
person|what's Klein's phone number
person|when was Russo last here
reviews|What do they say about us?
reviews|any bad reviews
tickets|open complaints
tickets|which tickets are open longer than a week
source|what came from Google
source|Where do my customers come from?
source|who sent us the most customers
source|how did people hear about us
source|how many customers came from Facebook this year
new|how many new customers this month
new|who's new
quiet|Who didn't buy since the summer?
quiet|who haven't we seen in 90 days
which|everybody from Monsey
which|How many customers do I have?
which|who are my regulars
stuck|What's stuck?
stuck|who's sitting on it the longest
won|what did we win this month
won|how many did we lose last month
deals|How much is out there all together?
deals|what's in the pipeline
deals|open deals
estimates|which estimates are still open
estimates|who got a price and said nothing
papers|who still has to sign
gaps|what didn't the AI know
gaps|What didn't it know yesterday?
aicost|What did the AI cost me this month?
aicost|how much do I spend on AI
aidid|What did the AI do last night?
aidid|what happened at night
aidid|did the robot book anything
rules|which automations are on
rules|what's running now
campaigns|how did the last campaign go
forms|who filled out the form
hours|are we open on Friday
hours|until when are we open today
list|which equipment is on replace soon
list|show me the equipment
list|whose warranty ends before the summer
|what's the weather
|who won the game
|why is the sky blue
|blah blah
|Tell me a joke
help|what can you do`.split('\n').map((x) => x.split('|'));
{ const v = S().invoices.find((x) => x.status === 'sent'), was = v.issuedAt; S().updateInvoice?.(v.id, { issuedAt: new Date(Date.now() - 26 * 36e5).toISOString() }); if (S().invoices.find((x) => x.id === v.id).issuedAt === was) a.useStore.setState((s) => ({ invoices: s.invoices.map((x) => (x.id === v.id ? { ...x, issuedAt: new Date(Date.now() - 26 * 36e5).toISOString() } : x)) })); await run('ask.numbers', { question: 'Who owes me money?' }); const cells = S().askTalks[0].turns[1].answer.table.rows.map((x) => x.cells[3]); ok('one day is "1 day"', cells.includes('1 day') && !cells.includes('1 days'), cells.join(', ')); fresh(); }
for (const [topic, q] of Q) { r = await a.run('ask.numbers', { question: q }); const t = S().askTalks[0]?.turns; if (!topic) ok(`"${q}": doesn't know, offers three`, !r.ok && r.say.split('?').length > 2, r.did); else ok(`"${q}" is about ${topic}`, r.ok && t[0].text === q && (t[1].answer.topic === topic || (t[1].answer.topic === 'own' && /^(?:appointments|person|owe)$/.test(topic) && q.match(/\b(?:Stern|Weiss|Klein|Russo)\b/) && t[1].answer.say.includes(q.match(/\b(?:Stern|Weiss|Klein|Russo)\b/)[0]))), r.ok ? `${t[1].answer.topic}: ${t[1].answer.say}` : r.say); }
await run('ask.numbers', { question: 'Who owes me money?' }); has('/ask-ai', S().askTalks[0].turns[1].answer.say, 'Open'); const owed = S().invoices.filter((v) => v.status === 'sent' || v.status === 'overdue').reduce((n, v) => n + v.total, 0); ok('the sum is the invoices\' own', S().askTalks[0].turns[1].answer.say.includes(owed.toLocaleString('en-US')), `${owed} ${S().askTalks[0].turns[1].answer.say}`);

// ── pages ─────────────────────────────────────────────────────────────────
fresh(); r = await run('page.make', { words: `a page for our ${priced.name.toLowerCase()} special, 199, with a button to book` }); const P = () => S().pages.find((x) => x.id === S().focus.id), B = (k) => P().blocks.find((b) => b.kind === k); ok('a page', r.ok && B('top').price === 199 && !!B('booking') && !P().published, r.say); has(`/ai-studio/${P().id}`, '$199', 'Pick a time', 'Book it'); const first = P().color;
r = await run('page.change', { words: 'make it blue' }); ok('blue', P().color === '#155eef'); r = await run('page.change', { words: 'bigger title and put the price on top' }); ok('bigger, price on top', !!B('top').size && B('top').priceUp); r = await run('page.change', { words: 'take out the prices' }); ok('no prices', B('top').price === undefined && !words(`/ai-studio/${P().id}/live`).includes('$199')); r = await run('page.back'); ok('back: the price is there again', B('top').price === 199); r = await run('page.back', { steps: 2 }); ok('two more back: the first color', P().color === first && !B('top').size, `${P().color} ${r.did}`); r = await run('page.back'); ok('nothing before that', !r.ok);
r = await run('page.change', { words: 'add a form with the address and what broke, and publish it' }); ok('a form, and it\'s published', !!B('form')?.formId && P().published && S().forms.find((f) => f.id === B('form').formId).fields.some((f) => f.name === 'Address'), r.say || r.did); has(`/ai-studio/${P().id}/live`, 'Address', 'What broke?', P().slug); r = await run('page.change', { words: 'make it dance' }); ok('says what it can\'t do', !r.ok && /I can change/.test(r.say)); r = await run('page.make', { words: 'hello' }); ok('asks what it\'s about', !r.ok && /about/.test(r.say));
const form = S().forms.find((f) => f.id === B('form').formId), people = S().contacts.length, id = S().submitForm(form.id, Object.fromEntries(form.fields.map((f) => [f.id, /name/i.test(f.name) ? 'Perl Adler' : /phone/i.test(f.name) ? '845 555 0199' : 'x']))); ok('who fills it in becomes a contact', S().contacts.length === people + 1 && S().contacts.some((c) => c.id === id && c.lastName === 'Adler'));

// ── the parts without a screen, and other trades ──────────────────────────
const m = await load(`import { useStore } from './src/store/useStore.ts'; import { askNow, sayYes, sayNo } from './src/modules/ai/askNow.ts'; import { starters, answer } from './src/modules/ai/ask.ts'; import { PhoneTalk } from './src/modules/ai/call.ts'; import { bookOn, makePage, tellPage, ideas } from './src/modules/ai/page.ts'; export { useStore, askNow, sayYes, sayNo, starters, answer, PhoneTalk, bookOn, makePage, tellPage, ideas };`), T = () => m.useStore.getState();
const k = T().contacts.find((c) => !c.dnd && T().conversations.some((v) => v.contactId === c.id)), out = () => T().messages.filter((x) => x.direction === 'outbound' && !x.draft).length; let sent = out(), t = m.askNow(`text ${k.firstName} ${k.lastName} that we're late`), turn = T().askTalks[0].turns[1]; ok('an order waits for his yes', t.waiting && turn.state === 'waiting' && out() === sent, t.say); m.sayYes(T().askTalks[0].id, turn.id); ok('and goes out after it', out() === sent + 1 && T().askTalks[0].turns[1].state === 'done'); t = m.askNow(`book ${k.firstName} ${k.lastName} for Tuesday at 2`); turn = T().askTalks[0].turns.slice(-1)[0]; const booked = T().appointments.length; m.sayNo(T().askTalks[0].id, turn.id); ok('a no changes nothing', T().appointments.length === booked);
const made = m.makePage('a booking page'), at = T().freeTimes(undefined, 1)[0], got = m.bookOn(T().pages.find((p) => p.id === made.id), { name: 'Volvy Reich', phone: '845 555 0188', at, service: T().products[0] }); ok('a booking on the page stands on the calendar', T().appointments.some((x) => x.id === got.appointmentId && +new Date(x.startTime) === at) && T().contacts.some((c) => c.id === got.contactId && c.lastName === 'Reich')); ok('and that hour is gone', !T().freeTimes(undefined, 1).includes(at));
for (const [words, title, more] of [
  ['A home page', 'Maple Hill Home Services', (b) => b('services') && b('booking')], ['A form to ask for a price', 'Ask for a price', (b) => b('form')], ['make a page for the winter sale', 'Winter sale', (b) => b('booking')], ['price list', 'What we do and what it costs', (b) => b('services')],
  ['a page for our open house on Tuesday at 7 with a form how many people come', 'Open house', (b) => b('form').fields.some((x) => x.name === 'How many people?') && b('top').text.startsWith('On Tuesday at 7')], ['landing page for drain cleaning in blue', 'Drain cleaning', (b, p) => p.color === '#155eef' && b('top').price === 175],
  ['a dark page for the emergency service, one ninety-nine, with reviews', 'Emergency service', (b, p) => p.dark && b('top').price === 199 && b('reviews')], ['a page about our 20% off AC tune-ups until the end of January, only for new customers', '20% off AC tune-ups', (b) => b('top').price === 119.2 && /Until the end of January/.test(b('top').text)],
]) { const x = m.makePage(words), p = T().pages.find((y) => y.id === x.id); ok(`"${words}" makes that page`, p && p.blocks[0].title === title && more((k) => p.blocks.find((y) => y.kind === k), p), p ? JSON.stringify(p.blocks.slice(0, 2)) : x.say); }
{ const id = m.makePage('a page about the dinner').id, p = () => T().pages.find((y) => y.id === id), b = (k) => p().blocks.find((y) => y.kind === k); for (const [words, yes] of [['darker', () => p().dark], ['no booking, a form instead', () => !b('booking') && b('form') && b('top').button === 'Write to us'], ['ask for the address too', () => b('form').fields.some((x) => x.name === 'Address')], ['go back', () => !b('form').fields.some((x) => x.name === 'Address')], ['take out the last part', () => !b('hours')], ['put the reviews first', () => p().blocks[1].kind === 'reviews'], ['write: Doors open at 7, dinner at 8', () => b('text').text === 'Doors open at 7, dinner at 8.'], ['the title should say The big dinner', () => b('top').title === 'The big dinner'], ['make it 180 and take out the reviews', () => b('top').price === 180 && !b('reviews')], ['go back', () => b('top').price === undefined && b('reviews')], ['go back', () => b('top').title === 'Dinner'], ['in our own color', () => p().color === T().account.color], ['put it online', () => p().published]]) { const x = m.tellPage(id, words); ok(`"${words}" does it`, x.ok && yes(), x.say); } }
const TRADES = [{ name: 'Rivka\'s Wigs', trade: 'Wigs and sheitels', services: [{ name: 'Wash and set', price: 65, minutes: 60 }, { name: 'Cut and style', price: 150, minutes: 90 }, { name: 'New wig fitting', price: 0, minutes: 45 }], work: { one: 'Order', many: 'Orders' } }, { name: 'Beis Chana School', trade: 'Girls school', services: [{ name: 'Registration meeting', price: 0, minutes: 30 }, { name: 'Tuition, one child', price: 8500, minutes: 30 }, { name: 'Bus, a year', price: 900, minutes: 10 }], work: { one: 'Registration', many: 'Registrations' } }];
for (const plan of TRADES) {
  T().resetDemo(); T().fitBusiness(plan, { anew: true }); const own = plan.services.find((x) => x.price), agent = T().chatAgents[0], said = T().tryAgent(agent.id, `How much is ${own.name}?`).text; ok(`${plan.name}: the price is theirs`, said.includes(`$${own.price.toLocaleString('en-US')}`), said);
  const p = new m.PhoneTalk(m.useStore.getState, T().voiceAgents[0].id).play(), e = p.finish(); ok(`${plan.name}: a call books`, p.over && e.did.some((x) => /^Booked/.test(x)) && plan.services.some((x) => e.summary.toLowerCase().includes(x.name.toLowerCase())), e?.summary); ok(`${plan.name}: no other trade in it`, !/boiler|drain|plumb/i.test(JSON.stringify(p.lines)));
  const w = m.makePage('a home page'), pg = T().pages.find((x) => x.id === w.id); ok(`${plan.name}: a page of theirs`, pg.blocks[0].title === plan.name && !/boiler|plumb|heating/i.test(JSON.stringify(pg.blocks))); ok(`${plan.name}: starters`, m.starters(T()).length >= 4 && m.starters(T()).every((q) => m.answer(q, T()).topic), m.starters(T()).join(' | '));
}
fresh(); S().fitBusiness(TRADES[0], { anew: true }); for (const p of ['/ai/conversation', '/ai/voice', '/ai/managed', '/ai/knowledge', '/ai/logs', '/ai/health', '/ai/usage', '/ask-ai', '/ai-studio', `/ai-studio/${S().pages[0].id}`]) { const w = words(p).replaceAll('Plumbing, heating', '' /* its name in the row of businesses on top */); ok(`${p} after another trade`, w.length > 300 && !/boiler|drain|plumb|undefined|\bnan\b/i.test(w), w.match(/.{40}(boiler|drain|plumb|undefined|NaN).{40}/i)?.[0]); }
console.error = quiet; end('AI');
