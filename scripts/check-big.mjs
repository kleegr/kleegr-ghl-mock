/** Messages and calls as big pieces (src/people/Big*.tsx): each one draws in all 16 trades, nothing small, nothing cut, and every customer can be written to. SHOW=1 prints what stands on them. */
import { readFileSync, readdirSync } from 'node:fs';
import { app } from './lib/app.mjs';
const m = await app({ pieces: '@/people/pieces', renderToStaticMarkup: 'react-dom/server', createElement: 'react', INDUSTRIES: '@/data/industries', kit: '@/canvas/list', last: '@/canvas/list', people: '@/people/think', callIn: '@/people/call', callOut: '@/people/call', sayable: '@/people/call', brief: '@/people/BigCall', talk: '@/people/call', hangUp: '@/people/call', useCall: '@/people/call', guest: '@/people/live', start: '@/people/live', useWa: '@/modules/whatsapp/app/state' });
const S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), show = !!process.env.SHOW; let right = 0, wrong = 0; const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 400)); } };
m.start(); m.people.pace = 0; const quiet = console.error; console.error = () => {};
const text = (h) => h.replace(/<(style|script|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const see = (name, args = {}) => { const p = m.pieces.find((x) => x.name === name), a = { ...args }; m.last.who = undefined; const more = p.ready?.(a, m.kit()); Object.assign(a, more ?? {}); if (p.needs && Object.keys(p.needs).some((k) => k.startsWith('who')) && m.last.who) a.who = m.last.who; return text(m.renderToStaticMarkup(m.createElement(() => p.draw(a, m.kit())))); };

{ // no letter under 34 on the big screen: 400 wide on 1000, so 14 is the smallest there is
  for (const f of readdirSync('src/people').filter((x) => /^Big.*\.tsx$/.test(x))) { const s = readFileSync(`src/people/${f}`, 'utf8'); const small = [...s.matchAll(/text-\[(\d+)px\]|\btext-(10|11|12|13|xs|sm)\b/g)].filter((x) => !x[1] || Number(x[1]) < 14).map((x) => x[0]); ok(`${f}: big letters`, !small.length, small.join()); }
}
for (const x of m.INDUSTRIES) {
  m.openIndustry(x.key);
  for (const p of m.pieces) { let w = ''; try { w = see(p.name); } catch (e) { ok(`${x.key}, ${p.name}`, false, e.stack?.split('\n').slice(0, 4).join(' ')); continue; } if (show) console.log(`${x.key} · ${p.name}: ${w.slice(0, 300)}`); ok(`${x.key}, ${p.name}`, w.length > (/missed|asked/.test(p.name) ? -1 : 12) && !/undefined|\bNaN\b|\[object|Invalid Date|\.00\b|example\.com|demo\b/i.test(w), w); }
  { see('talk'); const c = S().contacts.find((y) => y.id === m.last.who), ids = S().conversations.filter((v) => v.contactId === c.id).map((v) => v.id), l = S().messages.filter((y) => ids.includes(y.conversationId) && !y.event && !y.draft && !y.auto).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)).pop(); if (process.env.TALK) console.log(x.key, '|', c.firstName, c.lastName, '|', l?.body); ok(`${x.key}, a talk without a name: somebody who waits for an answer`, l?.direction === 'inbound' && l.body.split(' ').length > 3 && !/^(ok|thanks)/i.test(l.body), `${c.firstName}: ${l?.body}`); }
  // whoever he names: a text and a WhatsApp, and both open
  for (const c of S().contacts.filter((c) => !c.dnd)) { const n = `${c.firstName} ${c.lastName}`.trim(); for (const k of ['talk', 'whatsapp']) { let w = ''; try { w = see(k, { who: n }); } catch (e) { w = `! ${e.message}`; } ok(`${x.key}, ${k} with ${n}`, w.includes(c.lastName) || w.includes(c.firstName), w); } }
}
{ // "Write Weiss on WhatsApp": everybody, in every trade
  for (const x of m.INDUSTRIES) { m.openIndustry(x.key); for (const c of S().contacts.filter((c) => !c.dnd)) { const n = `${c.firstName} ${c.lastName}`.trim(), r = await m.run('whatsapp.write', { who: n, words: 'Hi, are you home Sunday?' }), got = S().messages.some((y) => y.channel === 'whatsapp' && y.direction === 'outbound' && y.body === 'Hi, are you home Sunday?' && S().conversations.find((v) => v.id === y.conversationId)?.contactId === c.id); ok(`${x.key}: "write ${n} on WhatsApp"`, r.ok && got, r.say || r.did); } }
}
{ // what he could say fits on its button, two lines of 34 letters
  for (const x of m.INDUSTRIES) { m.openIndustry(x.key); const long = new Set(), said = new Set(), look = () => m.sayable().slice(0, 3).forEach((o) => { const b = m.brief(o); if (process.env.OFFERS) said.add(b); if (b.length > 74 || /\b(a|an) (wants|buys|half|something|to|the|four people)\b|\.\./i.test(o)) long.add(b + '  <<  ' + o); });
    void m.callIn(m.guest('Dovid').id, { guest: true }); await wait(15); for (let i = 0; i < 6 && m.useCall.getState().call?.state === 'talks'; i++) { look(); const o = m.sayable()[0]; if (!o) break; await m.talk(o); await wait(10); } m.hangUp(); await wait(10);
    for (const c of S().contacts.slice(0, 12)) { void m.callOut(c.id); await wait(12); for (let i = 0; i < 4 && m.useCall.getState().call?.state === 'talks'; i++) { look(); const o = m.sayable()[0]; if (!o) break; await m.talk(o); await wait(8); } m.hangUp(); await wait(6); }
    if (process.env.OFFERS) console.log(`\n${x.key}\n  ${[...said].join('\n  ')}`);
    ok(`${x.key}: his answers fit on their buttons`, !long.size, [...long].join(' | ')); }
}
console.error = quiet; console.log(`${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
