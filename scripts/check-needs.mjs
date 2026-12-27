#!/usr/bin/env node
// A press on a switched-off button shows what's missing (src/channels/needs.ts): the empty box gets the cursor, or the button shakes. Never nothing.
import { page } from './lib/page.mjs'; let right = 0, wrong = 0; const ok = (w, yes, more = '') => { if (yes) right++; else { wrong++; console.log(`  WRONG ${w}: ${String(more).slice(0, 200)}`); } };
const p = await page('/conversations', { missing: '@/channels/needs' }); await p.do(() => p.openIndustry('home-services')); await p.wait(60); setInterval(() => globalThis.kleegrAlone?.here?.(), 400);
const off = (w) => p.all('button').filter((e) => 'disabled' in e.attrs || e.disabled).find((e) => (e.getAttribute('aria-label') ?? p.words(e)).trim() === w), tap = async (e) => { document.activeElement = document.body; await p.pull(e, 0, 0); await p.wait(20); };
for (const [path, open, w] of [['/conversations', [], 'Send'], ['/marketing/email?tab=social', ['New Post'], 'Post now'], ['/whatsapp-status', ['New status'], 'Post now']]) {
  await p.go('/guides'); await p.go(path); await p.wait(40); for (const x of open) await p.press(x); const e = off(w) ?? p.all('button').find((x) => 'disabled' in x.attrs); if (!e) { console.log(`   ${path}: nothing is switched off there`); continue; } const box = p.missing(e); await tap(e); const a = document.activeElement;
  ok(`${path}: "${p.words(e) || w}" switched off, pressed: something shows`, box ? a === box : e.classList.contains('kl-notyet'), `${box?.getAttribute('aria-label')} / ${a?.localName} ${a?.getAttribute?.('aria-label')}`); console.log(`   ${path}: "${p.words(e) || w}" > ${box ? `the cursor in "${box.getAttribute('aria-label') ?? box.getAttribute('placeholder')}"` : 'it shakes'}`);
}
console.log(`what's still missing: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
