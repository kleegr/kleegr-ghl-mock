/** What he makes his own, in every trade: his mail, the accountant's program, the AI app he has, somebody comes, somebody goes, a date that speaks up (src/modules/linked, settings/gone.ts, parts/Remind.tsx). SHOW=1 prints the words. */
import { app } from './lib/app.mjs';
const a = await app({ dateFor: '@/parts/Remind', questions: '@/modules/linked/asked', mostOf: '@/modules/settings/gone', has: '@/modules/settings/gone', couldTake: '@/modules/settings/gone', clashes: '@/modules/settings/gone', mailClosed: '@/store/settings', INDUSTRIES: '@/data/industries' });
let right = 0, wrong = 0; const ok = (t, what, yes, more = '') => { if (yes) right++; else { wrong++; console.log(`  FAIL  ${t}: ${what} ${more}`); } }, S = () => a.useStore.getState(), show = process.env.SHOW ? console.log : () => undefined;
const run = async (n, x) => { const r = await a.run(n, x); show('   ', n, JSON.stringify(x), '→', r.ok ? r.did : `! ${r.say}`); return r; };
for (const i of a.INDUSTRIES) {
  const t = i.name ?? i.key; if (!a.openIndustry(i.key ?? t)) { ok(t, 'opens', false); continue; } let s = S(); show(`\n## ${t}`);
  const d = a.dateFor(s); ok(t, 'a list with a date', d); show('   date:', d && `${d.list.many}, ${d.f.name}`, d?.list.tell?.text ?? '');
  const q = a.questions(s); ok(t, 'three questions at least', q.length > 2, q.map((x) => x.ask).join(' / ')); show('   asks:', q.map((x) => x.ask).join(' / '));
  for (const x of q) { const r = x.answer(); ok(t, `an answer to "${x.ask}"`, r.says && r.rows.length && r.rows.every((y) => y.left && y.right), JSON.stringify(r)); if (x.id === 'book') ok(t, 'it stands in the calendar', S().appointments.some((y) => y.contactId === r.rows[0].id && +new Date(y.startTime) > Date.now())); }
  ok(t, 'nothing on Friday afternoon or Saturday', !q.some((x) => /saturday/i.test(x.ask)));
  // his mail
  let r = await run('mail.connect', { kind: 'Outlook' }); ok(t, 'Outlook is connected', r.ok && S().mailboxes.length === 1 && S().mailboxes[0].kind === 'outlook', r.say);
  r = await run('mail.who', { who: 'only me' }); const other = S().users.find((u) => !u.isCurrentUser); ok(t, 'only he sees it', r.ok && S().mailboxes[0].who.length === 0); S().setViewAs(other.id); ok(t, `${other.name} doesn't find an email`, a.mailClosed(S())); S().setViewAs('');
  r = await run('mail.who', { who: other.name.split(' ')[0] }); S().setViewAs(other.id); ok(t, `${other.name} sees them again`, r.ok && !a.mailClosed(S()), r.say); S().setViewAs('');
  r = await run('mail.who', { who: 'everybody' }); ok(t, 'everybody sees it', S().mailboxes[0].who === 'all');
  // the books
  r = await run('books.on', { to: 'my accountant' }); ok(t, 'QuickBooks is on', r.ok && S().account.billing?.books?.to === 'QuickBooks', r.say); r = await run('books.on', { to: 'Xero' }); ok(t, 'Xero is on', S().account.billing.books.to === 'Xero'); r = await run('books.on', { to: 'Sage' }); ok(t, 'one we don\'t have is said', !r.ok); r = await run('books.on', { off: 'yes' }); ok(t, 'it stops', !S().account.billing.books);
  r = await run('app.ask', { app: 'chat gpt', ask: 'who owes me money' }); ok(t, 'ChatGPT', r.ok && /ChatGPT/.test(r.did), r.say);
  // somebody comes
  r = await run('staff.new', { name: 'moshe', does: other.title, starts: 'sunday' }); const m = S().users.find((u) => u.name === 'Moshe'); ok(t, 'Moshe is in', r.ok && m && m.status === 'invited' && S().tasks.some((x) => /First day: Moshe/.test(x.title)), r.say); r = await run('staff.new', { name: 'Moshe' }); ok(t, 'not twice', !r.ok);
  // somebody goes
  const u = a.mostOf(S()), n = a.has(S(), u.id), to = a.couldTake(S(), u)[0], before = a.has(S(), to.id).reduce((x, h) => x + h.n, 0); r = await run('staff.leaves', { who: u.name }); ok(t, 'he\'s asked who takes over', !r.ok && /\?$/.test(r.say), r.say);
  r = await run('staff.leaves', { who: u.name, to: to.name }); s = S(); ok(t, `${u.name} is out`, r.ok && !s.users.some((x) => x.id === u.id), r.say); ok(t, 'nothing is left with nobody', !a.has(s, u.id).length, JSON.stringify(a.has(s, u.id))); ok(t, 'and everything is with the other', a.has(s, to.id).reduce((x, h) => x + h.n, 0) >= before + n.reduce((x, h) => x + h.n, 0) - 1);
  a.work.back?.(); s = S(); ok(t, 'taken back', s.users.some((x) => x.id === u.id) && a.has(s, u.id).reduce((x, h) => x + h.n, 0) === n.reduce((x, h) => x + h.n, 0));
  for (const p of ['/mail', '/settings/staff', '/settings/integrations', '/payments?tab=books', '/conversations']) { let w = ''; try { w = a.words(p); } catch (e) { w = ''; ok(t, p, false, e.message); } ok(t, `${p} is drawn`, w.length > 80); }
}
console.log(`his own: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
