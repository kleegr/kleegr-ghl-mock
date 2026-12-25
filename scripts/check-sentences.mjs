#!/usr/bin/env node
/** "Build using AI": whole sentences the way a business owner talks, and the boxes that have to come out. Then two of them really run. No browser, no AI. */
import { app } from './lib/app.mjs';
import { ok, end } from './lib/load.mjs';
import { MORE } from './lib/sentences.mjs';
const m = await app({ hearRule: '@/modules/automations/understand', hearParts: '@/modules/automations/understand', fromBrain: '@/modules/automations/brain', hearWell: '@/modules/automations/brain', ruleBrain: '@/modules/automations/brain', ruleAsk: '@/modules/automations/brain', planOf: '@/modules/automations/understand', boxWords: '@/modules/automations/words', plain: '@/modules/automations/words' }), S = () => m.useStore.getState();
const names = new Map(S().users.map((u) => [u.id, u.name.split(' ')[0]])), time = (n) => (n % 1440 === 0 ? `${n / 1440}d` : n % 60 === 0 ? `${n / 60}h` : `${n}m`);
const SHORT = { sms: 'text', email: 'email', notify: 'tell', wait: 'wait', 'wait.reply': 'answer', appointment: 'calendar', invoice: 'bill', assign: 'give', 'deal.move': 'move', 'deal.add': 'deal', document: 'paper', book: 'link' };
/** The boxes in one line: "text · answer 2h · if not answered (task · answer 2h · if not answered (tell Yossi))" */
const line = (l = []) => l.map((x) => (x.kind === 'if' ? `if ${x.test.not ? 'not ' : ''}${x.test.of}${x.test.value ? ` ${x.test.value.split(',')[0]}` : ''} (${line(x.yes)})${x.no?.length ? ` else (${line(x.no)})` : ''}` : `${SHORT[x.kind] ?? x.kind}${x.kind.startsWith('wait') ? ` ${time(x.minutes)}${x.before ? ' before' : ''}` : ''}${x.userId ? ` ${names.get(x.userId)}` : ''}${x.what ? ` ${x.what}` : ''}`)).join(' · ');
const all = (l = []) => l.flatMap((s) => [s, ...all(s.yes), ...all(s.no)]), me = S().users.find((u) => u.isCurrentUser).name.split(' ')[0];
const HERS = /\b(him|her|them|he|she|they|his|their|right away)\b|^(text|tell|remind|ask|send|write|answer) /i;

/** sentence, what starts it, the boxes, words that have to stand in the texts */
const LIST = [
  // the seven of CHECK.md, 53
  ['When somebody fills in the form on the website, text him right away, and if he doesn\'t answer in two hours call him, and if he still doesn\'t answer tell Yossi', 'form.submitted', 'text · answer 2h · if not answered (task · answer 2h · if not answered (tell Yossi))', ['We got it', 'Call {first}', "didn't answer us"]],
  ['When a job is done, wait a day and ask him for a review. If he gave less than four stars, tell me instead', 'job.status', `wait 1d · review · answer 3d · if stars <4 (tell ${me})`, ['Gave {stars}: {review}']],
  ['When somebody calls and we don\'t pick up, text him back right away and make a task for Rivky', 'call.missed', 'text · task Rivky', ['Sorry we missed you', 'Call {first} back']],
  ['When a bill is not paid for a week, remind him, and after another week call him', 'invoice.overdue 7d', 'text · wait 7d · task', ['{amount}', 'Call {first} about {amount}']],
  ['After the boiler service, remind him again in a year', 'job.status', 'wait 365d · text', ["it's time for the yearly boiler service again"]],
  ['If a customer writes at night, answer him that we open at 9, unless it is an emergency, then call Yossi', 'message.in closed', 'if says emergency (tell Yossi) else (text)', ['we open at 9', "It's an emergency"]],
  ['When somebody signs an estimate, send him an invoice for half and put him on the calendar', 'estimate.accepted', 'bill First half, 50% · calendar · text', ["you're in for {when}"]],
  // ten of our own, and what came up while trying them
  ['If somebody texts us and nobody answers him in 15 minutes, tell Rivky, and if she doesn\'t answer him either in another 15 minutes tell me', 'message.in', `wait 15m · if not us (tell Rivky · wait 15m · if not us (tell ${me}))`, ['Still waits for an answer from us']],
  ['When we get a new customer, send him a nice welcome text and tell Yossi and Rivky, and three days later ask him how it\'s going', 'contact.created', 'text · tell Yossi · tell Rivky · wait 3d · text', ['welcome!', 'how is it going?']],
  ['The day before an appointment remind him, and if he says he can\'t come send him the link to pick another time, and if he doesn\'t answer in three hours have Rivky call him', 'appointment.before 1d', 'text · answer 3h · if says no (link) · if not answered (task Rivky)', ['see you {when}', 'Call {first}']],
  ['When we send out a price and we don\'t hear back in three days, ask him if he has any questions, and if there\'s still nothing after a week, move it to Lost', 'estimate.sent', 'answer 3d · if not answered (text · answer 7d · if not answered (move))', ['do you have any questions?']],
  ['If a bill is over $1,000 and it\'s not paid in 10 days, I want to call him myself, if it\'s less just send him a reminder', 'invoice.overdue 10d', `if amount >1000 (task ${me}) else (text)`, ['Call {first} about {amount}']],
  ['When a customer leaves five stars thank him, if it\'s less than three stars apologize and have Yossi call him instead', 'review.received', 'if stars =5 (text) else (if stars <3 (text · task Yossi))', ['It means a lot', "we're sorry about that"]],
  ['if they dont answer the estimate after 2 days text them again and if they still dont answer after 5 days call them', 'estimate.sent', 'answer 2d · if not answered (text · answer 5d · if not answered (task))', ['did you have a chance to look at the price?']],
  ['When somebody books, confirm it, remind him a day before and again an hour before', 'appointment.booked', 'text · wait 1d before · text · wait 1h before · text', ["it's confirmed, see you {when}"]],
  ['Every time we finish a job ask for a review a day later, unless he didn\'t pay yet, then remind him about the bill', 'job.status', 'wait 1d · if not paid (text) else (review)', ['{amount}']],
  ['If somebody fills out the form after hours text him that we call him tomorrow morning, otherwise call him right away', 'form.submitted', 'if closed (text) else (task)', ['we call you tomorrow morning']],
  ['When a job is finished send the bill, and if he doesn\'t pay within two weeks remind him every week until he pays', 'job.status', 'bill · wait 14d · if not paid (text · wait 7d · if paid (stop) · text · wait 7d · if paid (stop) · text)', ['just checking about {amount}']],
  ['When a customer didn\'t come for six months, invite him to come again', 'appointment.done', 'wait 180d · if not booked (text)', ["we'd like to see you again"]],
  ['Two days after the visit ask how everything is, and if he\'s not happy tell me right away, if he is happy ask for a review', 'appointment.done', `wait 2d · text · answer 1d · if says not happy (tell ${me}) else (if says happy (review))`, ['how is everything?']],
  ['When a customer gives us one or two stars, don\'t ask him for anything, just call me immediately, otherwise thank him and send him a $20 coupon', 'review.received', `if stars <=2 (tell ${me}) else (text)`, ['$20 coupon']],
  ['Send every new customer our price list by email and follow up in 3 days if he didn\'t answer', 'contact.created', 'email · answer 3d · if not answered (text)', ["here's our price list"]],
  ['Whenever a new lead comes in from Facebook, give it to Yossi, text the guy hello from me and ask him what he needs', 'contact.created', 'if source Facebook (give Yossi · text)', ['What do you need?']],
  ['After hours, if somebody calls, text him that we\'re closed and that we call him back in the morning, and make a task for Rivky', 'call.missed closed', 'text · task Rivky', ["we're closed and we call you back in the morning"]],
  ['When somebody calls and nobody picks up, text them "Sorry we missed you. What can we do for you?", wait an hour, and if they don\'t answer tell Rivky', 'call.missed', 'text · answer 1h · if not answered (tell Rivky)', ['Sorry we missed you. What can we do for you?']],
];
/** What has to be read on the boxes themselves, without opening one. */
const SEEN = [['invoice for half', 'First half, 50% of the price'], ['put him on the calendar', 'The first free time on the calendar'], ['again in a year', 'Wait 1 year'], ['we open at 9', 'You hear from us first thing'], ['less than four stars', '[how many stars]']];
for (const [said, start, want, words] of LIST) {
  const p = m.hearRule(said), t = p.trigger, got = line(p.steps), when = t ? `${t.kind}${t.minutes ? ` ${time(t.minutes)}` : ''}${t.closed ? ' closed' : ''}` : 'nothing', texts = all(p.steps).filter((x) => x.text), short = said.slice(0, 60);
  ok(`starts: ${short}`, when === start, `is "${when}"`); ok(`boxes: ${short}`, got === want, `\n     is   ${got}\n     want ${want}`);
  for (const w of words) ok(`"${w}": ${short}`, texts.some((x) => x.text.includes(w)), texts.map((x) => x.text).join(' | '));
  for (const x of texts.filter((y) => ['sms', 'email', 'whatsapp', 'review'].includes(y.kind))) ok(`a text to him, not his order: ${short}`, !HERS.test(x.text), x.text);
  const read = all(p.steps).map((x) => { const b = m.boxWords(x, S()); return `${b.title}: ${m.plain(b.line)}`; }), now = SEEN.filter(([part]) => said.includes(part)); ok(`no bracket on a box: ${short}`, !read.some((x) => /[{}]/.test(x)), read.join(' | ')); for (const [, see] of now) ok(`one reads "${see}" on a box: ${short}`, read.some((x) => x.includes(see)), read.join(' | '));
  ok(`nothing left out: ${short}`, !p.remarks.some((r) => /understand/.test(r.text)), p.remarks.map((r) => r.text).join(' '));
}
// many more, each read by hand once: the same boxes as then, whole texts, and no bracket on a box
for (const [said, start, want] of MORE) {
  const p = m.hearRule(said), t = p.trigger, got = t ? `${t.kind}${t.minutes ? ` ${time(t.minutes)}` : ''}${t.closed ? ' closed' : ''}` : 'none', now = line(p.steps); ok(`the same boxes: ${said}`, got === start && now === want, `${got} | ${now}\n    was ${start} | ${want}`);
  const his = all(p.steps).filter((x) => x.text && ['sms', 'email', 'whatsapp', 'review'].includes(x.kind)).filter((x) => HERS.test(x.text)); if (his.length) ok(`a text to him, not his order: ${said}`, false, his[0].text);
}
// an order it can't do is said, not guessed
{ const p = m.hearRule('Every Friday morning send me a list of the open bills'); ok('something every week is told, not built', !p.steps.length && /something happens with a customer/.test(p.remarks[0]?.text ?? '')); }
{ const p = m.hearParts('somebody fills in the form', 'text: Hi {first}, we got it. When is a good time?; wait 2 hours for an answer; if he didn\'t answer, task for Rivky: Call {first} now; wait 2 hours for an answer; if he still didn\'t answer, tell Yossi: Didn\'t answer us, please call'); ok('the talking assistant writes it with ; between', line(p.steps) === 'text · answer 2h · if not answered (task Rivky · answer 2h · if not answered (tell Yossi))', line(p.steps)); ok('its words stay whole', all(p.steps).some((x) => x.text === 'Hi {first}, we got it. When is a good time?') && all(p.steps).some((x) => x.text === "Didn't answer us, please call"), all(p.steps).map((x) => x.text).join(' | ')); }

// a real AI in front of it: only the right shape comes in, anything else and our own reader does it
{
  const said = LIST[0][0], good = JSON.stringify({ when: 'somebody fills in the form', start: 'form.submitted', steps: [{ do: 'text', words: 'Hi {first}, we got it. When can we call you?' }, { wait: 120, answer: true }, { if: { of: 'answered', not: true }, yes: [{ do: 'task', who: 'Rivky', words: 'Call {first}' }, { wait: 120, answer: true }, { if: { of: 'answered', not: true }, yes: [{ do: 'tell', who: 'Yossi', words: "Didn't answer twice. Please call." }] }] }] });
  m.ruleBrain.use(async (q) => (ok('it hears the sentence, the team and the board', q.includes('fills in the form') && q.includes('Rivky') && q.includes('Won')), `Here it is:\n${good}`)); let p = await m.hearWell(said); ok('the AI takes it apart', line(p.steps) === 'text · answer 2h · if not answered (task Rivky · answer 2h · if not answered (tell Yossi))' && p.steps[0].text.includes('When can we call you?'), line(p.steps));
  m.ruleBrain.use(async () => JSON.stringify({ start: 'form.submitted', steps: [{ do: 'text', words: 'Text him right away' }] })); p = await m.hearWell(said); ok('an order never goes out as a text', !HERS.test(p.steps[0].text), p.steps[0].text);
  m.ruleBrain.use(async () => 'I am sorry, I can not do that.'); p = await m.hearWell(said); ok('nonsense: our own reader', line(p.steps) === LIST[0][2]); m.ruleBrain.use(async () => { throw new Error('off'); }); p = await m.hearWell(said); ok('off: our own reader', line(p.steps) === LIST[0][2]);
  m.ruleBrain.use(() => new Promise(() => {})); p = await m.hearWell(said, 50); ok('too slow: our own reader', line(p.steps) === LIST[0][2]); m.ruleBrain.use(null);
}

// and they run: he doesn't answer, so a task, then Yossi hears it; two stars, so the owner hears it; five, so nobody does
const put = (said) => { const p = m.hearRule(said), w = S().addWorkflow({ name: p.name, triggers: [p.trigger], steps: p.steps, on: true }); if (p.goesOn) S().updateWorkflow(w.id, { stopOnReply: false }); if (p.hours) S().updateWorkflow(w.id, { hours: p.hours }); return w; };
const off = () => S().workflows.forEach((w) => w.status === 'published' && S().switchWorkflow(w.id, false)), run = (w) => S().runs.find((r) => r.workflowId === w.id), wait = () => S().goAhead(run(w0).at), who = () => S().contacts.filter((c) => !c.dnd && c.phone); let w0;
off(); { w0 = put(LIST[0][0]); const c = who()[3]; S().emit('form.submitted', { contactId: c.id }); const sent = () => S().messages.filter((x) => x.auto === w0.name).length; for (let i = 0; i < 3 && !sent(); i++) wait(); /* at night it goes out in the morning */ ok('he gets the text', sent() === 1); const tasks = S().tasks.length; wait(); wait(); ok('nobody answered: somebody has to call', S().tasks.length === tasks + 1 && /^Call /.test(S().tasks.find((t) => t.contactId === c.id)?.title ?? ''), S().tasks[0]?.title); for (let i = 0; i < 3 && !run(w0).endedAt; i++) wait(); ok('still nobody: Yossi hears it', S().notifications.some((x) => /didn't answer us. Please call/.test(x.body))); ok('and it ends there', !!run(w0).endedAt); }
for (const [rating, hears] of [[2, true], [5, false]]) { off(); w0 = put(LIST[1][0]); const c = who()[rating + 4]; S().emit('job.status', { contactId: c.id, only: 'closed' }); wait(); for (let i = 0; i < 4 && !run(w0).waitsForReply; i++) wait(); ok('he was asked for a review', S().reviewRequests.some((r) => r.contactId === c.id)); const told = S().notifications.filter((n) => /Gave/.test(n.body)).length; S().addReview({ contactId: c.id, rating, text: rating < 4 ? 'They came two hours late.' : 'Wonderful!' }); const now = S().notifications.filter((n) => /Gave/.test(n.body)); ok(`${rating} stars: ${hears ? 'the owner hears it at once' : 'nobody is disturbed'}`, hears ? now.length === told + 1 && now[0].body.includes('Gave 2 stars: They came two hours late.') : now.length === told, now[0]?.body); ok('it ends', !!run(w0).endedAt); }
{ off(); w0 = put(LIST[7][0]); const c = who()[8]; S().hear?.(c.id, 'Hi, do you have time this week?'); ok('one that begins with a message starts', !!run(w0) || !S().hear, run(w0)?.log.length); }
// the first time only: a second payment of the same customer sends nothing more
{ off(); w0 = put('When a customer pays the first time, send him a thank you'); S().updateWorkflow(w0.id, { stopOnReply: false }); const v = S().invoices.find((x) => x.status === 'sent' || x.status === 'overdue'), sent = () => S().messages.filter((x) => x.auto === w0.name).length; S().payInvoice(v.id); for (let i = 0; i < 3 && !sent(); i++) { const r = run(w0); if (r?.at) S().goAhead(r.at); } ok('the first payment: thanked', sent() === 1, sent()); S().emit('invoice.paid', { contactId: v.contactId, ref: { kind: 'invoice', id: v.id } }); for (let i = 0; i < 3; i++) { const r = run(w0); if (r?.at) S().goAhead(r.at); } ok('the second one: nothing more', sent() === 1, sent()); }
end('sentences');
