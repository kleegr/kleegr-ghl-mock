#!/usr/bin/env node
/**
 * Lane 7. Every real case of a trade (src/data/industries/cases), played on the real store: the records it speaks of are there, every command does it, what has to
 * come comes. `T=insurance node scripts/check-cases.mjs`; C=quiet-price plays one case, SHOW=1 prints what one sees, D=2026-12-31T10:00 another day,
 * FULL=1 every step alone and from the last one back to the first. Without T: all of them, one process for each trade.
 */
const R = Date, D = process.env.D || '2026-12-30T11:00', off = +new R(D + ':00') - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const K = process.env.T;
if (!K) { const { readdirSync } = await import('node:fs'), { spawn } = await import('node:child_process'), l = readdirSync(new URL('../src/data/industries/cases', import.meta.url)).map((x) => x.replace('.ts', '')).filter((x) => !/^(types|index|story)$/.test(x)); let bad = 0; const one = () => { const t = l.shift(); return t ? new Promise((r) => { const p = spawn(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, T: t, SHOW: '' } }); let o = ''; p.stdout.on('data', (d) => (o += d)); p.on('close', (c) => { if (c) bad++; console.log(o.trim()); r(one()); }); }) : undefined; }; await Promise.all([one(), one(), one(), one()]); console.log(`${bad} trades with something wrong`); process.exit(bad ? 1 : 0); }
const { app } = await import('./lib/app.mjs');
const more = { answersWith: '@/people/live', useLive: '@/people/live', aCard: '@/modules/special/commands', pageNow: '@/modules/special/doing', pressesOf: '@/modules/special/doing', whenFrom: '@/data/industries/kit' }; more.CASES = `@/data/industries/cases/${K}`;
const m = await app(more), P = globalThis.kleegrPeople, S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), show = !!process.env.SHOW;
globalThis.cancelAnimationFrame ??= clearTimeout; globalThis.requestAnimationFrame ??= (f) => setTimeout(() => f(performance.now()), 16);
globalThis.location ??= { pathname: '/', search: '', hash: '', href: 'http://x/' };
P.start(); P.people.pace = 0.03; m.follow();
let right = 0, wrong = 0; const ok = (n, y, why = '') => { if (y) right++; else { wrong++; console.log('  FAIL', n, String(why).slice(0, 500)); } return y; };
const words = (t) => t.trim().split(/\s+/).length, who = (n) => S().contacts.find((c) => `${c.firstName} ${c.lastName}` === n);
const talk = (id) => { const s = S(), v = new Set(s.conversations.filter((x) => x.contactId === id).map((x) => x.id)); return s.messages.filter((x) => v.has(x.conversationId) && !x.draft).sort((a, b) => +new R(a.createdAt) - +new R(b.createdAt)); };
const nm = (id) => { const c = S().contacts.find((x) => x.id === id); return c ? `${c.firstName} ${c.lastName}` : id; };
const deal = (t) => S().opportunities.find((o) => o.name.startsWith(t)), step = (o) => S().pipelines.flatMap((p) => p.stages.map((x) => ({ ...x, b: p.name }))).find((x) => x.id === o?.stageId);
const flat = (x) => (Array.isArray(x) ? x : [x]);
function there(x) {
  if ('board' in x) { const o = deal(x.card), p = S().pipelines.find((q) => q.name === x.board); return !!o && !!p && o.pipelineId === p.id && (!x.to || p.stages.some((s) => s.name === x.to)); }
  if ('card' in x) return !!deal(x.card);
  if ('talk' in x) return !!who(x.talk);
  if ('call' in x) return !!who(x.call);
  if ('paper' in x) { const c = who(x.paper), p = c && S().papers.find((q) => q.contactId === c.id && (!x.title || q.title.toLowerCase().includes(x.title.toLowerCase()))); return !!p && (!x.line || p.body.includes(x.line)); }
  if ('price' in x) return S().estimates.some((v) => v.contactId === who(x.price)?.id);
  if ('bill' in x) return S().invoices.some((v) => v.contactId === who(x.bill)?.id);
  if ('owing' in x) return S().invoices.filter((v) => v.status === 'sent' || v.status === 'overdue').length > 2;
  if ('thing' in x) { try { const { b, x: c } = m.aCard({ what: x.thing }); const f = [...(b.facts ?? []).map((q) => q[0]), ...b.parts.map((q) => q.head)], pr = m.pressesOf(c.id).map((q) => q.label.toLowerCase()); return (!x.only || x.only.some((o) => f.some((q) => q.toLowerCase().includes(o.toLowerCase())))) && (!x.press?.length || x.press.some((o) => pr.some((q) => q.includes(o.toLowerCase())))); } catch { return false; } }
  if ('lines' in x) return x.lines.every((h) => m.pageNow()?.below?.some((p) => p.head.startsWith(h)));
  if ('rule' in x) return S().workflows.some((w) => w.name === x.rule);
  if ('piece' in x) return true;
  return 'day' in x;
}
const days = (d) => Math.round((new R(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
function says(x) {
  const c = (n) => who(n)?.id;
  if ('board' in x || 'card' in x) { const o = deal(x.card); return `${o?.name} $${o?.monetaryValue} at ${step(o)?.b}/${step(o)?.name} ${o?.status}`; }
  if ('talk' in x) return talk(c(x.talk) ?? '').filter((z) => !z.event).slice(-4).map((z) => `\n       ${z.direction === 'inbound' ? '<' : '>'} ${z.auto ? `[${z.auto}] ` : ''}${z.body.replace(/\n+/g, ' / ')}`).join('');
  if ('bill' in x) return S().invoices.filter((v) => v.contactId === c(x.bill)).map((v) => `${v.number} ${v.lineItems.map((l) => `${l.name} ${l.qty}x${l.unitPrice}`).join(' + ')} = ${v.total} ${v.status}, made ${-days(v.issuedAt)} days ago, due ${days(v.dueAt)}`).join(' || ');
  if ('price' in x) return S().estimates.filter((v) => v.contactId === c(x.price)).map((v) => `${v.lineItems.map((l) => `${l.name} ${l.unitPrice}`).join(' + ')} = ${v.total} ${v.status}, ${-days(v.issuedAt ?? v.createdAt)} days`).join(' || ');
  if ('paper' in x) return S().papers.filter((q) => q.contactId === c(x.paper) && (!x.title || q.title.toLowerCase().includes(x.title.toLowerCase()))).map((q) => `"${q.title}" ${q.status} ${q.value ?? ''} ${-days(q.signedAt ?? q.createdAt)} days: ${q.body.replace(/\n+/g, ' / ')}`).join('\n       ');
  if ('thing' in x) { try { const { b, x: cc } = m.aCard({ what: x.thing }); return `${b.title} | ${b.under ?? ''} | ${(b.facts ?? []).map(([k, v]) => `${k}: ${v}`).join('; ')} | ${b.parts.filter((q) => !x.only || x.only.some((o) => q.head.toLowerCase().includes(o.toLowerCase()))).map((q) => `${q.head}: ${q.rows.map((r) => `${r.title} (${r.under ?? ''}${r.tag ? `, ${r.tag[0]}` : ''})`).join(', ')}`).join(' | ')} | BUTTONS ${m.pressesOf(cc.id).map((q) => q.label).join(' / ')}`; } catch (e) { return `? ${e.message} ${e.say ?? ''}`; } }
  if ('lines' in x) return x.lines.map((h) => m.pageNow()?.below?.filter((p) => p.head.startsWith(h)).map((p) => `${p.head}: ${p.rows.map((r) => `${r.title} (${r.under ?? ''}) [${(r.press ?? []).map((q) => q.label)}]`).join(', ') || p.none}`)).join(' | ');
  if ('rule' in x) { const w = S().workflows.find((q) => q.name === x.rule); return w ? `${w.name}: ${w.status}` : '?'; }
  if ('owing' in x) return S().invoices.filter((v) => v.status === 'overdue' || v.status === 'sent').sort((a, b) => +new R(a.issuedAt) - +new R(b.issuedAt)).map((v) => `${nm(v.contactId)} ${v.total} ${v.status} ${-days(v.issuedAt)}d`).join(', ');
  if ('day' in x) { const L = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], t = x.day.toLowerCase(), i = L.findIndex((q) => t.includes(q)), n = /tomorrow/.test(t) ? 1 : i >= 0 ? ((i - new Date().getDay() + 6) % 7) + 1 : 0; return `${x.day} (+${n}): ` + S().appointments.filter((a) => days(a.startTime) === n).sort((a, b) => +new R(a.startTime) - +new R(b.startTime)).map((a) => `${new R(a.startTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} ${nm(a.contactId)}, ${a.title} ${a.status}`).join('; '); }
  if ('call' in x) { const l = S().calls[0]; return `${l?.summary}\n${(l?.lines ?? []).map((z) => `       ${z.who === 'us' ? 'us  ' : 'them'} ${z.text}`).join('\n')}`; }
  if ('piece' in x) { const w = String(x.args?.which ?? x.args?.what ?? x.args?.who ?? '').toLowerCase(); if (x.piece === 'ticket') { const t = S().tickets.find((q) => `${q.title} ${nm(q.contactId)}`.toLowerCase().includes(w)); return ok(`ticket ${w}`, !!t) && `${t.title}, ${t.stage}`; } if (x.piece === 'tasks') return S().tasks.filter((q) => q.title.toLowerCase().includes(String(x.args?.what ?? '').toLowerCase())).slice(0, 4).map((q) => `${q.title} (${q.column}, ${S().users.find((u) => u.id === q.assigneeId)?.name}, ${days(q.dueDate)})`).join('; '); return JSON.stringify(x.args ?? {}); }
  return '';
}
const want = {}; for (const c of m.CASES) want[c.want] = (want[c.want] ?? 0) + 1;
ok('6 to 8 cases', m.CASES.length >= 6 && m.CASES.length <= 8, m.CASES.length); ok('two of each want', ['more', 'paid', 'less'].every((w) => want[w] >= 2), JSON.stringify(want)); ok('keys once', new Set(m.CASES.map((c) => c.key)).size === m.CASES.length);
const all = []; for (const c of m.CASES) for (const h of c.hears.split('|')) all.push([h, c.key]); for (const [h, k] of all) { const o = all.filter(([y, z]) => z !== k && (y === h)); ok(`"${h}" of ${k} is only his`, !o.length, o); } for (const c of m.CASES) { ok(`${c.key}: small letters`, c.hears === c.hears.toLowerCase()); const hit = m.CASES.filter((o) => o.pick.toLowerCase() === c.pick.toLowerCase()) /* the words on a button come first, as in troubleIn */; ok(`${c.key}: its button brings it`, hit.length === 1 && hit[0] === c, hit.map((x) => x.key)); }
const text = JSON.stringify(m.CASES); ok('no long dashes', !/[—–]/.test(text)); ok('no word that can\'t stand', !/gohighlevel|highlevel|guarantee/i.test(text), text.match(/.{20}(gohighlevel|guarantee).{10}/i)?.[0]);
async function play(c, i, st) {
  const at = `${c.key}, ${i + 1}`, old = new Set(S().messages.map((y) => y.id)), sight = st.sight, name = sight.as ?? sight.talk ?? sight.paper ?? sight.call ?? sight.price ?? sight.bill;
  if (show) console.log(`  ${i + 1}. "${st.offer}"  ${JSON.stringify(sight)}`);
  const moves = async (l, before) => { for (const y of l) {
    if ('rest' in y) { await wait(Math.min(400, y.rest * 60)); continue; } if ('show' in y) { await wait(300); ok(`${at}: and then`, there(y.show), JSON.stringify(y.show)); if (show) console.log(`     show ${JSON.stringify(y.show)}: ${says(y.show)}`); continue; }
    if ('press' in y) { const r = await m.run('special.do', { what: y.on, press: y.press }); ok(`${at}: press ${y.press}`, r.ok !== false, JSON.stringify(r)); if (show) console.log(`     [${y.press}] ${r.did ?? r.say}`); }
    else if ('do' in y) { const r = await m.run(y.do, y.with ?? {}); ok(`${at}: ${y.do}`, r.ok !== false, JSON.stringify(r)); if (show) console.log(`     ${y.do}: ${r.did ?? r.say}`); }
    else if ('says' in y) { ok(`${at}: ${y.says} is there`, !!who(y.says)); m.answersWith.set(who(y.says).id, y.words); }
    else { let is = false; const need = y.times ?? 1; for (let n = 0; n < 80 && !is; n++) { await wait(50); is = S().messages.filter((z) => z.body?.includes(y.until) && !old.has(z.id)).length >= need || (y.until === 'Signed' && S().papers.some((z) => z.status === 'completed' && z.contactId === who(name)?.id && !signed.has(z.id))); } ok(`${at}: "${y.until}" comes`, is, S().messages.slice(-6).map((z) => z.body).join(' | ')); }
  } };
  const signed = new Set(S().papers.filter((z) => z.status === 'completed').map((z) => z.id));
  await moves(st.ready ?? []); if (st.ready?.length) await wait(500);
  ok(`${at}: it's there`, there(sight), JSON.stringify(sight)); if (show && !('call' in sight)) console.log(`     SEES: ${says(sight)}`);
  await moves(st.moves ?? []); if (st.moves?.length) { await wait('call' in sight ? 3500 : 700); if (show) console.log(`     AFTER: ${says(sight)}`); }
  const fresh = S().messages.filter((z) => !old.has(z.id) && !z.event && !z.draft); if (show) for (const z of fresh) console.log(`       . ${nm(S().conversations.find((v) => v.id === z.conversationId)?.contactId)} ${z.channel} ${z.direction === 'inbound' ? '<' : '>'} ${z.auto ? `[${z.auto}] ` : ''}${z.body.replace(/\n+/g, ' / ').slice(0, 260)}`);
  if ('talk' in sight) for (const z of fresh.filter((q) => S().conversations.find((v) => v.id === q.conversationId)?.contactId === who(sight.talk)?.id && !q.auto && words(q.body) > 18)) console.log(`  long (${words(z.body)}) ${at}: ${z.body}`);
  for (const [k, v] of [['offer', st.offer], ['then', st.then]]) ok(`${at}: ${k} 14 words`, words(v) <= 14, `${words(v)} ${v}`); ok(`${at}: a question`, /\?$/.test(st.offer), st.offer);
  if (show) console.log(`     THEN: "${st.then}"`);
}
for (const c of m.CASES) { if (process.env.C && !process.env.C.split(',').includes(c.key)) continue;
  ok(`${c.key}: button`, words(c.pick) <= 5, c.pick); ok(`${c.key}: steps`, c.steps.length >= 1 && c.steps.length <= 4); if (show) console.log(`\n== ${c.key} (${c.want}) "${c.pick}"\n   ${c.facts}`);
  m.openIndustry(K); m.follow(); await wait(60); for (const [i, st] of c.steps.entries()) await play(c, i, st);
  if (process.env.FULL && c.steps.length > 1) { const s = process.env.SHOW; for (const [i, st] of c.steps.entries()) { if (!i) continue; m.openIndustry(K); m.follow(); await wait(60); const l = console.log; if (s) console.log = (x, ...y) => (/FAIL/.test(String(x)) ? l('ALONE', x, ...y) : 0); await play(c, i, st); console.log = l; }
    // and from the last one back to the first, on the same store
    m.openIndustry(K); m.follow(); await wait(60); const l = console.log; if (s) console.log = (x, ...y) => (/FAIL/.test(String(x)) ? l('BACK', x, ...y) : 0); for (const [i, st] of [...c.steps.entries()].reverse()) await play(c, i, st); console.log = l; } }
console.log(`${K}: ${m.CASES.length} cases ${JSON.stringify(want)}, ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
