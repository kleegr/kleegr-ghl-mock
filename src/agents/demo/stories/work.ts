/** HEADACHES OF WHOEVER HAS JOBS AND PEOPLE OUT THERE: what a job costs, who comes tomorrow, where each one stands, hours, papers at another office, and everything that goes through the boss. */
import { isoIn, listOf, num, cell, usd } from '../his';
import { S } from '../stage';
import { after, board, moves, page, rule, thing } from './real';
import { told, type Story, type X } from './say';

const K = (n: number) => Math.round(n / 100) * 100;
/** What each job may cost and what it cost: out of his own list, else out of his board. The one of the story stands on top, at 92 percent. */
function costs(x: X): { rows: [string, number, number, number][]; b: number; s: number } {
  const l = listOf('Projects'), base = Math.max(2400, x.his.price * 0.72), b = K(base), s = K(base * 0.92), more: [string, number, number, number][] = l && l.fields.some((f) => f.name === 'Budget') ? l.rows.filter((r) => cell(l, r, 'Job') !== x.his.name).slice(0, 8).map((r, i) => { const m = num(l, r, 'Budget'), c = K(m * [0.41, 0.63, 0.22, 0.7, 0.55, 0.34, 0.68, 0.12][i]); return [cell(l, r, 'Job'), m, c, m - c]; }) : S().opportunities.filter((o) => o.pipelineId === S().pipelines[0]?.id && o.id !== x.his.opp && o.monetaryValue > 0).slice(0, 8).map((o, i) => { const m = K(o.monetaryValue * 0.72), c = K(m * [0.41, 0.63, 0.22, 0.7, 0.55, 0.34, 0.68, 0.12][i]); return [o.name, m, c, m - c]; });
  return { rows: [[x.his.short, b, s, b - s], ...more], b, s };
}
const BILL: [RegExp, string][] = [[/construct|build|house|remodel|kitchen|bath|basement/, 'Bill from the lumber yard'], [/plumb|home-serv|boiler|heat|hvac|air/, 'Bill for pipes and valves'], [/electric/, 'Bill for wire and panels'], [/roof/, 'Bill for shingles'], [/paint/, 'Bill for paint'], [/cater|restaur|hall|event/, 'Bill from the butcher'], [/move|truck|car-serv|ambulette/, 'Bill for gas and tolls']];
const billOf = (x: X) => BILL.find(([r]) => r.test(x.w))?.[1] ?? 'Bill for material';

export const WORK: Story[] = [
  { id: 'budget', name: 'A job goes over budget', need: 'job.cost', hears: /budget|cost(?:s|ing)? (?:me )?(?:too much|more)|los(?:e|es|ing) money (?:on|with)|over ?run|what (?:a|each|every|the) (?:job|project|order) (?:really )?(?:cost|make)|which (?:jobs?|projects?|orders?) (?:make|lose)|profit/i,
    before: (x) => { const c = costs(x); return [page(`Every ${x.one}: what it may cost, and what it did.`, { name: `What each ${x.one} costs`, one: 'cost', icon: 'dollar', cols: [['Job', 'text'], ['May cost', 'money'], ['Cost so far', 'money'], ['Left', 'money']], rows: c.rows, lit: 0 })]; },
    acts: (x) => { const c = costs(x), more = K(Math.max(320, (c.b - c.s) * 1.2)), j = x.his.short; return told(x, `${j}: 92 percent of the budget`, x.his, [
      { who: 'site', say: x.alone ? 'You take a picture of a bill. That\u2019s all.' : `${x.m('take')} a picture of a bill. That\u2019s all.`, card: { tag: 'From today', title: billOf(x), rows: [['For', j]], press: 'Take a picture of it', did: 'It\u2019s in' }, did: 'The bill counts on that job.' },
      { who: 'boss', say: 'You know it that second, not at the end.', card: { tag: j, title: '92% of the money is spent', rows: [['May cost', usd(c.b)], ['Cost so far', usd(c.s)], ['Left', usd(c.b - c.s)]], good: 2, press: 'Nothing more without my yes', did: 'They ask you first now' }, did: 'From now on every order on it needs a yes.' },
      { who: 'office', say: x.few ? 'One more order? It stops and asks.' : `${x.O.name} can\u2019t order more without your yes.`, card: { tag: j, title: `One more order, ${usd(more)}`, line: `That\u2019s ${usd(more - (c.b - c.s))} over.`, press: 'Ask the boss', did: 'The boss has it' }, did: 'It waits for the boss.' },
      { who: 'boss', say: 'One question on your phone. Yes or no.', card: { tag: j, title: `${usd(more)} more?`, line: `Then it\u2019s ${usd(more - (c.b - c.s))} over the budget.`, press: 'Yes, but bill it to him', no: 'No', did: 'On the next bill, as an extra' }, did: 'It goes on the customer\u2019s bill.', no: 'It stays inside the budget.' },
    ]); },
    after: (x) => { const c = costs(x), more = K(Math.max(320, (c.b - c.s) * 1.2)); return [after('And on your page it stands already.', `What each ${x.one} costs`, [{ row: 0, now: { 'May cost': c.b + more, 'Cost so far': c.s + more } }])]; } },

  { id: 'crew', name: 'Workers don\u2019t show up', need: 'crew.ask', hears: /\b(?:subs?|sub-?contractors?|workers?|guys|crews?|men|people|technicians?|techs?|drivers?|aides?|nurses?|cleaners?|waiters?|guards?|staff|employees|help)\b.{0,30}\b(?:don'?t|do not|doesn'?t|never|not|didn'?t)\b.{0,12}\b(?:show|come|turn up)|(?:subs?|workers?|guys|crews?|drivers?|aides?|staff|employees?|people).{0,14}(?:no[- ]?shows?|call(?:s|ed|ing)? (?:out|in sick)|late)|short (?:of )?(?:staff|people|workers|hands)/i, not: /customers?|clients?|patients?/i,
    before: () => [rule('The evening before, everybody gets asked.', { name: 'Are you coming tomorrow?', when: 'every day at 6 PM', steps: ['text: Tomorrow, 7 AM. Are you coming?', 'wait for an answer, up to 1 hour', 'if he didn\'t answer: tell the team: {name} didn\u2019t answer. Who can go?'] })],
    acts: (x) => told(x, 'Tomorrow, 7 AM: who\u2019s coming?', null, [
      { who: 'site', say: `${x.M.name === 'You' ? 'They get' : x.m('get')} it at six. One press: I\u2019m coming.`, card: { tag: 'Tomorrow, 7 AM', title: x.his.short, rows: [['Where', x.his.where || x.his.full], ['What', 'The whole day']], press: 'I\u2019m coming', did: 'You\u2019re coming' }, did: 'Eight of nine said yes.' },
      { who: 'office', say: x.few ? 'One can\u2019t. You see right away who can.' : `One can\u2019t. ${x.o('see')} right away who can.`, card: { tag: 'Tomorrow, 7 AM', title: '8 are coming, 1 can\u2019t', rows: [['Can\u2019t', 'Pedro, his truck broke'], ['Is free', 'Hector, ten minutes away']], good: 1, press: 'Ask Hector', did: 'Hector is coming' }, did: 'Hector takes it.' },
      { who: 'boss', say: 'At 6:20 tomorrow is full. You called nobody.', card: { tag: 'Tomorrow, 7 AM', title: '9 of 9 are coming', line: 'Asked at 6:00, full at 6:20.', press: 'Good', did: 'Good night' }, did: 'Tomorrow is full.' },
    ]) },

  { id: 'where', name: 'Where every job stands', need: 'board', hears: /where (?:each|every|the|my|all|any)? ?(?:of (?:them|the|my) )?(?:jobs?|orders?|projects?|things?|files?|cases?|loans?|deals?|everything|we|it|they)?.{0,14}(?:stands?|is\b|are\b|at\b|holding|up to)|what'?s going on|no overview|(?:los(?:e|es|t|ing)|keep) track|on top of|falls? (?:through|between)|(?:things|jobs|orders|stuff|files) (?:get|got|are) lost|status|follow(?:ing)? every|organi[sz]|chaos|mess\b|control/i, not: /my order|whats ?app|messages|stock|inventory|track of (?:the )?(?:hours|time)/i,
    before: (x) => [board(`Every ${x.one} on one board. That\u2019s all of them.`)],
    acts: (x) => { const b = S().pipelines[0], st = [...(b?.stages ?? [])].sort((a, c) => a.order - c.order), i = Math.max(0, st.findIndex((y) => y.id === S().opportunities.find((o) => o.id === x.his.opp)?.stageId)), next = st[Math.min(st.length - 1, i + 1)]; return told(x, `${x.his.short}: one step further`, x.his, [
      { who: 'site', say: `${x.m('press')} "done", and the card moves.`, card: { tag: x.his.short, title: st[i] ? `"${st[i].name}" is done?` : 'This step is done?', rows: [['Next', next?.name ?? 'The bill'], ['Where', x.his.where || x.his.full]], press: x.done, did: x.inside ? 'Done' : 'Done, with a picture' }, tells: `Hi ${x.his.first}, one more step is done today. We\u2019re right on time.`, real: () => { if (x.his.opp && next) S().moveOpportunity(x.his.opp, next.id); }, did: 'The card moved on the board.' },
      { who: 'customer', say: `${x.his.first} hears it too, and doesn\u2019t have to call.`, types: 'Beautiful. Thank you!', did: `${x.his.first} knows it.` },
      { who: 'boss', say: 'Something stands for a week? You hear it.', card: { tag: 'Stands for 8 days', title: x.two.short, line: 'It waits for an answer from the customer.', press: x.few ? 'Ask now' : `${x.O.name} should ask`, did: 'Asked, a minute later' }, did: 'It moves again.' },
    ]); },
    after: (x) => [moves('And the card stands where it belongs.', () => x.his.opp)] },

  { id: 'hours', name: 'Hours that nobody writes down', need: 'hours', hears: /\bhours\b|payroll|time ?sheets?|clock(?:ing)? (?:in|out)|who worked|punch/i, not: /after hours|office hours|24 hours/i,
    before: (x) => [page('Planned beside done. You see who\u2019s short.', { name: 'Hours this week', one: 'week', icon: 'clock', cols: [['Who', 'text'], ['Planned', 'number'], ['Written', 'number'], ['Missing', 'number']], rows: hours(x), lit: 0 })],
    acts: (x) => { const h = hours(x), short = h.filter((r) => Number(r[3]) > 0); return told(x, 'Hours of the week', null, [
      { who: 'office', say: `${short.length} are short. One press asks all of them.`, card: { tag: 'This week', title: `${short.length} people are short`, rows: short.slice(0, 3).map((r) => [String(r[0]), `${r[1]} planned, ${r[2]} written`]), press: 'Ask all of them', did: 'They got a text' }, did: 'All of them got a text.' },
      { who: 'site', say: `${x.M.name === 'You' ? 'They answer' : x.m('answer')} with one press.`, card: { tag: 'Thursday', title: 'How many hours?', line: x.his.short, press: '8 hours', did: 'Written down' }, did: 'It\u2019s written down.' },
      { who: 'boss', say: 'All of them are in before the week is over.', card: { tag: 'This week', title: 'All hours are in', big: `${h.reduce((t, r) => t + Number(r[1]), 0)} hours`, line: 'Nobody was called.', press: 'Good', did: 'Ready to pay' }, did: 'The week is closed.' },
    ]); },
    after: (x) => [after('Nobody is short any more.', 'Hours this week', hours(x).flatMap((r, i) => (Number(r[3]) > 0 ? [{ row: i, now: { Written: r[1], Missing: 0 } }] : [])))] },

  { id: 'waiting', name: 'It waits at another office', need: 'wait.outside', hears: /wait(?:ing|s|ed)? (?:for|on) (?:the |a |an |other |somebody|someone|everybody|everyone|approv|answers?|sign|papers?|permit|bank|city|town)|\b(?:permits?|approvals?|inspections?|other offices?|the (?:city|town|bank|state|county|agency))\b|takes? (?:weeks|forever|too long) (?:to|until)/i,
    before: () => [rule('Something waits for a week? It asks again.', { name: 'Waits too long', when: 'a file stands still for 7 days', steps: ['text: Hi {first}, we still wait for one thing from you. Can you look at it today?', 'wait for an answer, up to 2 days', 'if he didn\'t answer: make a task: Call them today'] })],
    acts: (x) => told(x, 'Fourteen days, one signature', x.his, [
      { who: 'office', say: x.few ? 'Fourteen days, one signature. It turned red.' : `Fourteen days, one signature. ${x.o('see')} it.`, card: { tag: 'Waits for 14 days', title: x.his.short, rows: [['Waits for', 'One signature, the other office'], ['Asked by itself', 'Twice']], good: 0, press: 'Ask once more', did: 'Asked again' }, did: 'The other office has it again.' },
      { who: 'customer', say: 'They sign it right there on the phone.', gets: { text: 'Hi, one signature is still missing. You can do it right here.', title: x.his.short, line: 'One signature', press: 'Sign it', did: 'Signed', sign: true, says: 'Done, sorry about that' }, did: 'It\u2019s signed.' },
      { who: 'boss', say: 'And you see what waits, and for whom.', card: { tag: 'Waits for somebody outside', title: '5 things, none longer than a week', rows: [['The city', '2'], ['The bank', '1'], ['Customers', '2']], press: 'Good', did: 'You saw it' }, did: 'Nothing lies around any more.' },
    ], { role: 'the other office' }) },

  { id: 'me', name: 'Everything goes through him', need: 'boss.asks', hears: /through me|on my (?:head|shoulders|phone|desk)|\beverything\b.{0,20}\bme\b|\bi(?:'m| am)? (?:do|doing|have to do|run|running) (?:it all|everything|all)|\bno time\b|can'?t (?:leave|take off|go away)|vacation|they (?:all )?(?:call|ask|bother) me|call(?:s|ing)? me (?:all day|for everything|every)|\bmy phone\b.{0,24}(?:all day|doesn'?t stop|non ?stop)|overwhelm|too much (?:work|on me)|only (?:i|me) /i,
    acts: (x) => told(x, 'A day without ten calls', x.his, [
      { who: 'site', say: `${x.m('want')} to buy something small. It says yes.`, card: { tag: x.his.short, title: `${/construct|home-serv|electric|contract|plumb|roof|build|kitchen|bath/.test(x.w) ? 'One more pump' : /cater|restaur|bak/.test(x.w) ? 'More ice' : x.inside ? 'Ink for the printer' : 'More tape and boxes'}, $140`, line: 'Up to $500 nobody has to ask.', press: 'Buy it', did: 'Go ahead' }, did: 'Bought, and written down.' },
      { who: 'office', say: x.few ? 'Another day for the visit? Done.' : `${x.o('move')} a visit. You don\u2019t hear of it.`, card: { tag: x.two.short, title: `${x.two.first} wants another day`, rows: [['Was', 'Monday, 10 AM'], ['Is free', 'Tuesday, 2 PM']], good: 1, press: 'Tuesday, 2 PM', did: 'Moved, and he knows' }, did: 'The visit is moved.' },
      { who: 'boss', say: 'Only the big one comes to you. One question.', card: { tag: 'Needs your yes', title: 'Order for $6,400?', line: 'Over $500, so it asks you.', press: 'Yes', no: 'No', did: 'You said yes' }, did: 'The order is out.', no: 'It waits.' },
      { who: 'boss', say: '24 things today. One of them needed you.', card: { tag: 'Today', title: '24 decided, 1 by you', rows: [['Without you', '23'], ['With you', '1']], press: 'Good', did: 'Go home' }, did: 'He was asked once.' },
    ]) },

  { id: 'unused', name: 'His people won\u2019t use it', need: 'people.simple', hears: /(?:nobody|no one|they|(?:my |the )?(?:team|people|workers|guys|staff|employees)).{0,24}(?:won'?t|don'?t|never|not|doesn'?t|refuse).{0,14}(?:use|using|follow|learn|touch|like computers)|not (?:good with|into) (?:computers|tech)|too complicated/i,
    acts: (x) => told(x, 'What each one sees', x.his, [
      { who: 'site', say: `${x.m('see')} his next job. Nothing to learn.`.replace('You see his', 'You see your'), card: { tag: 'Today, 7:30', title: x.his.short, rows: [['Where', x.his.where || x.his.full]], press: 'I\u2019m on my way', did: 'On the way' }, tells: `Hi ${x.his.first}, ${x.M.name === 'You' ? 'I\u2019m' : `${x.M.name} is`} on the way. About 20 minutes.`, did: 'The customer knows it too.' },
      { who: 'customer', say: `He pressed once, and ${x.his.first} knows.`.replace(/^He pressed/, x.M.name === 'You' ? 'You pressed' : `${x.M.name} pressed`), types: 'Great, the door is open', did: `${x.his.first} knows it.` },
      { who: 'office', say: x.few ? 'And you write back like on WhatsApp.' : `${x.o('write')} back. It looks like WhatsApp.`, card: { tag: 'WhatsApp, now', title: `${x.his.full} wrote`, line: '"Great, the door is open"', press: 'Send: See you soon!', did: 'Sent' }, tells: 'See you soon!', did: 'Answered.' },
      { who: 'boss', say: 'And you see that they really use it.', card: { tag: 'Today', title: 'Everybody was in', rows: [...(x.alone ? [] : [[x.M.name, '11 times'] as [string, string]]), [x.few ? 'You' : x.O.name, '64 times']], press: 'Good', did: 'You saw it' }, did: 'All of them use it.' },
    ]) },

  { id: 'sees', name: 'Who sees what', need: 'rights', hears: /\b(?:see|sees|seeing|look at|know)\b.{0,16}\b(?:my |the |our )?(?:prices?|money|numbers|sales|everything|profit)|privacy|private|don'?t trust|steal/i, not: /i (?:can'?t|don'?t) (?:see|know)|i want to see|see how|see what|sees what|what i|what we/i,
    before: () => [thing('sees-money', 'You pick what each one sees.', 4600)],
    acts: (x) => told(x, 'The same job, three times', null, [
      { who: 'office', say: x.few ? 'The office sees the price.' : `${x.o('see')} the price.`, card: { tag: x.his.short, title: x.his.name, rows: [['Customer', x.his.full], ['Day', dayShort()], ['Price', x.his.p]], good: 2, press: 'Send it out', did: 'It\u2019s with the crew' }, did: 'The crew has it.' },
      { who: 'site', say: x.alone ? 'On the road: the same job, no price.' : `${x.m('see')} the same job. No price.`, card: { tag: x.his.short, title: x.his.name, rows: [['Customer', x.his.full], ['Day', dayShort()]], press: 'I have it', did: 'You have it' }, did: 'No price stands there.' },
      { who: 'boss', say: 'And only you see what\u2019s left at the end.', card: { tag: x.his.short, title: 'What you keep', big: usd(K(x.his.price * 0.24)), rows: [['Price', x.his.p], ['It costs you', usd(K(x.his.price * 0.76))]], press: 'Good', did: 'Only you see this' }, did: 'Only the boss sees it.' },
    ]) },

  { id: 'schedule', name: 'Who goes where', need: 'dispatch', hears: /schedul|double[- ]?book|dispatch|\broutes?\b|who goes where|where (?:my|the|our) (?:guys|men|people|drivers|crews?|technicians|workers) (?:are|is)|calendar|sending (?:people|guys)/i,
    before: () => [thing('dispatch', 'Everybody\u2019s day, side by side.', 5200)],
    acts: (x) => told(x, 'One call in the middle of the day', x.now, [
      { who: 'office', say: x.few ? 'Something urgent? You see who\u2019s close by.' : `Something urgent? ${x.o('see')} who\u2019s close.`, card: { tag: 'Just called', title: x.now.short, rows: [[x.alone ? 'Between two jobs' : x.M.name, 'Five minutes away, free at 2'], ['Everybody else', 'Not before 4']], good: 0, press: x.alone ? 'Take it at 2' : `Give it to ${x.M.name}`, did: x.alone ? 'It\u2019s yours, 2 PM' : `${x.M.name} has it` }, did: 'It\u2019s in the day.' },
      { who: 'site', say: `${x.m('have')} it on the phone, with the way there.`, card: { tag: 'New, 2 PM', title: x.now.short, rows: [['Where', x.now.where || x.now.full], ['Five minutes', 'from where you are']], press: 'I\u2019m on my way', did: 'On the way' }, tells: `Hi ${x.now.first}, ${x.M.name === 'You' ? 'I\u2019m' : `${x.M.name} is`} on the way. Five minutes.`, did: 'The customer knows it.' },
      { who: 'customer', say: `And ${x.now.first} knows it before he can ask.`, types: 'Wow, that was fast', did: `${x.now.first} is happy.` },
    ]) },
];
/** Planned and written, for his own people. */
function hours(x: X): (string | number)[][] { const names = [...new Set([...S().users.filter((u) => !u.isCurrentUser && u.name.split(' ')[0] !== x.O.name).sort((a, b) => Number(b.name.split(' ')[0] === x.M.name) - Number(a.name.split(' ')[0] === x.M.name)).map((u) => u.name), 'Pedro Alvarez', 'Hector Ramos', 'Shea Gross', 'Dovid Lerner'])].slice(0, 8), p = [10, 40, 40, 32, 40, 24, 40, 40], w = [6, 34, 40, 26, 40, 24, 40, 40]; return names.map((n, i) => [n, p[i], w[i], p[i] - w[i]]); }
const dayShort = () => new Date(isoIn(2)).toLocaleDateString('en-US', { weekday: 'long' });
