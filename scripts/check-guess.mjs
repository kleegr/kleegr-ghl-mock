/**
 * Never guess (Dec 25, after CHECK MIND). Every command that takes a "who", "which", "what" or "name" hears here what isn't one:
 *   a remark ("half of them want to cancel anyway")   nothing changes: a sentence about them is no order for all of them
 *   a name nobody has ("the Pomerantz lady")           nobody else gets it: no other customer's things move, and nobody new starts to work here
 * One plain sentence comes back, and it isn't a word out of the program. PART=0/3 does a third, TRADE=school one trade, SAY="..." one sentence.
 */
const R = Date, off = +new R(2026, 11, 30, 10, 0, 0) - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { app } = await import('./lib/app.mjs'); const m = await app({ picture: '@/assistant/back', changes: '@/assistant/back' }, { all: true }), S = () => m.useStore.getState();
const REMARKS = ['half of them want to cancel anyway', 'most of them never answer me', 'two of my guys quit last week', 'they all want a discount', 'everybody says the same thing', 'some of them pay late', 'all they do is complain', 'three people asked me for it today', 'nobody told me anything'], NAMES = ['the Pomerantz lady', 'Mrs. Pomerantz', 'that guy Pomerantz'];
const WORDS = { when: 'Thursday at 2', words: 'we will be there at four', to: 'Yes', tag: 'vip', price: '450', amount: '450', is: 'done', on: 'no', note: 'wants it soon', minutes: '30', category: 'general', title: 'Kitchen', do: 'add', answer: 'yes', value: '5', color: 'red' };
const BY = ['who', 'which', 'what', 'name'], plain = (k) => k.replace('?', ''), [part, of] = (process.env.PART ?? '0/1').split('/').map(Number), trade = process.env.TRADE ?? 'home-services';
/* a new thing is called whatever he calls it, and a look changes nothing */ const NEW = /\.(make|add|new|write|start|try|import|copy|save)$|^(screen|business|theme|ask|page|program|word|lead|take|undo|demo|brand|customfield|canvas)\./, PERSON = /^(invoice|estimate|paper|job|request|deal|giftcard|message|contact)\./;
const ONE = 'the one who keeps calling me and never answers';      // one, but who? Only where a person is asked for
const all = [...m.work.commands.values()].filter((c) => (!NEW.test(c.name) || PERSON.test(c.name)) && !/^(contact\.(add|new)|customer\.writes|prospect\.look|deal\.fill|team\.sees|watch\.open)$/.test(c.name)).map((c) => [c, Object.keys(c.needs ?? {})]).filter(([, k]) => BY.some((x) => k.map(plain).includes(x))).filter((_, i) => i % of === part);
/* something of a customer who isn't the one he named, or one of his own people */
const POM = /pomerantz/i, elses = (x) => { if ('whole' in x) return false; const s = S(), who = (r) => r && (x.key === 'contacts' ? r : s.contacts.find((c) => c.id === r.contactId)), l = [...Object.values(x.now), ...x.gone.map((g) => g.rec), ...(s[x.key] ?? []).filter((r) => x.added.includes(r.id))]; return x.key === 'users' ? Object.keys(x.now).length || s.users.some((u) => x.added.includes(u.id) && !POM.test(u.name)) : l.some((r) => { const c = who(r); return c && !POM.test(`${c.firstName} ${c.lastName}`); }); };
S().resetDemo(); m.openIndustry(trade); let n = 0, wrong = 0, was = m.picture(S());
for (const say of process.env.SAY ? [process.env.SAY] : [...REMARKS, ONE, ...NAMES]) for (const [c, keys] of all) {
  if (say === ONE && !keys.map(plain).includes('who')) continue;
  const by = BY.find((x) => keys.map(plain).includes(x)), a = { [by]: say }; for (const k of keys) if (!(plain(k) in a) && (!k.endsWith('?') || ['when', 'words', 'to', 'tag', 'is'].includes(plain(k)))) a[plain(k)] = WORDS[plain(k)] ?? 'x';
  let r; try { r = await Promise.race([m.run(c.name, { ...a }), new Promise((z) => setTimeout(() => z({ ok: false, say: 'SLOW' }), 5000))]); } catch (e) { r = { ok: false, say: `CRASH ${e.message}` }; } n++; const ch = m.changes(was, S()), told = String(r.did || r.say), bad = NAMES.includes(say) ? ch.filter(elses).length || (r.ok && /\b(?:The|That|This|Half|Most) (?:is|has|works|goes)\b/.test(told)) : ch.length;
  if (bad || /CRASH|SLOW|undefined|\bNaN\b/.test(told)) { wrong++; console.log(`  ${c.name} ${JSON.stringify(a).slice(0, 150)}\n      ${r.ok ? 'did it' : 'no'} [${ch.length} changed] ${told.slice(0, 180)}`); }
  if (ch.length) { S().resetDemo(); m.openIndustry(trade); was = m.picture(S()); }
}
console.log(`${trade}, part ${part + 1} of ${of}: ${n} tried, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
