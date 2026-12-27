#!/usr/bin/env node
/**
 * Three presses that did nothing or showed the wrong thing (BUILD's thousand presses and CREATIVE, Dec 27): a ready answer in the call window while the call is on hold, or in the moment they think;
 * "Ask AI" at the top, once and again when it's open already; and a photo on WhatsApp that stood there as a PDF.
 */
import { page } from './lib/page.mjs'; let right = 0, wrong = 0; const ok = (w, yes, more = '') => { if (yes) right++; else { wrong++; console.log(`  WRONG ${w}: ${String(more).slice(0, 300)}`); } };
const p = await page('/tickets', { useCall: '@/people/call', callOut: '@/people/call', talk: '@/people/call', sayable: '@/people/call', hold: '@/people/call', hangUp: '@/people/call', people: '@/people/think' }), S = () => p.useStore.getState(), now = () => p.useCall.getState().call; setInterval(() => globalThis.kleegrAlone?.here?.(), 400);
const until = async (f, ms = 6000) => { for (let t = 0; t < ms; t += 40) { if (f()) return true; await p.wait(40); } return !!f(); }, offers = () => p.all('section[aria-label="Call"] button').filter((e) => p.sayable().includes(e.textContent.trim())), us = () => now()?.lines.filter((l) => l.who === 'us').length ?? 0;
const quiet = () => until(() => now()?.state === 'talks' && !now().now && p.sayable().length);

// ── the call window, on the Help desk's page ──
p.people.pace = 0.05; const c = S().contacts[3]; await p.do(() => void p.callOut(c.id)); ok('they pick up', await quiet(), now()?.state); await p.press(offers()[0]); await until(() => us() === 1); await quiet();
await p.press('Hold'); ok('on hold', now()?.held); const n = us(), b = offers()[0]; if (b) { const w = b.textContent.trim(); await p.press(b); ok(`on hold, "${w}" is said, and the call goes on`, await until(() => us() > n), JSON.stringify(now()?.lines.slice(-2))); ok('and it isn\'t on hold any more', !now()?.held); } else ok('on hold there are answers to press', false);
// in the moment they think nothing stands there that he could press for nothing: whatever stands there is said
await p.do(() => p.hangUp()); await p.wait(60); await p.do(() => p.hangUp()); p.people.pace = 0.3; await p.do(() => void p.callOut(S().contacts[4].id)); await quiet(); let dead = 0, pressed = 0;
for (let i = 0; i < 160 && now()?.state === 'talks'; i++) { const l = offers(); if (l.length) { const w = l[l.length - 1 - (i % 2 && l.length > 1 ? 1 : 0)].textContent.trim(), k = us(); await p.press(l.find((x) => x.textContent.trim() === w)); pressed++; if (!(await until(() => us() > k || now()?.now?.who === 'us', 1500))) { dead++; console.log('   nothing on', w); } } await p.wait(30); }
ok(`${pressed} answers pressed as soon as they stand there, every one is said`, pressed > 1 && !dead, dead); const twice = now()?.lines.map((l) => l.text) ?? []; ok('nobody talks into the other', twice.every((x, i) => i < 1 || x !== twice[i - 1]), JSON.stringify(twice)); await p.do(() => p.hangUp()); await p.wait(60); await p.do(() => p.hangUp());

// ── Ask AI ──
let told = 0; globalThis.addEventListener?.('ask-ai', () => told++); const ai = document.createElement('div'); ai.setAttribute('id', 'kl-ai'); document.body.append(ai); /* the old card of the assistant is in the page and hidden, as on the show's page */
await p.go('/contacts'); await p.press('topbar.askAi'); ok('"Ask AI" opens Ask AI', p.at().startsWith('/ask-ai'), p.at()); ok('and the hidden card doesn\'t start to listen', !told, told);
await p.press(p.all('[data-tour="ask.list"] button').find((e) => e.getAttribute('aria-current') !== null)); ok('an old chat is open', !p.has("What's on your mind")); await p.press('topbar.askAi'); ok('pressed again it begins a new one', p.has("What's on your mind"), p.at());

// ── a photo on WhatsApp ──
const talk = S().conversations.find((x) => !x.group && x.contactId === c.id) ?? S().conversations[0]; await p.do(() => { S().hear(talk.contactId, 'This is the first room', { channel: 'whatsapp', attachments: ['room.jpg'] }); S().hear(talk.contactId, 'And the paper', { channel: 'whatsapp', attachments: ['Insurance.pdf'] }); });
await p.go('/whatsapp'); const m = S().messages.filter((x) => x.attachments?.length).slice(-2), chat = m[0].conversationId; await p.press(p.all('button').find((e) => e.getAttribute('data-id') === chat)); const at = (x) => p.all('div').find((e) => e.getAttribute('data-mid') === x.id);
ok('the photo is a photo', at(m[0]) && !/PDF/.test(at(m[0]).textContent) && at(m[0]).querySelector('[data-photo]'), at(m[0])?.textContent); ok('the paper is a PDF', /PDF/.test(at(m[1])?.textContent ?? ''), at(m[1])?.textContent);
const ph = at(m[0])?.querySelector('[data-photo]'); if (ph) { await p.press(ph); ok('a press makes it big', p.all('[data-photo-big]').length === 1); await p.press('Close the photo'); ok('and it closes', !p.all('[data-photo-big]').length); }
console.log(`three presses: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
