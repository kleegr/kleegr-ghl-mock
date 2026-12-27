// A pretend voice for the open page: no microphone, no sound, no money. It listens and talks at the same time like the real one, says what it's told in its own few words, and hands orders over. (TALK, Dec 27; demo-system/HIS-ASKS.md)
// In a tab with a build open, after measure.js:  (0, eval)(await (await fetch(...)).text())
//   voice.on()                    puts it in place of the real one. Then press "Talk to me" on the page, or voice.press()
//   await voice.he('We do kitchens, forty people')    somebody says that, word after word; he may cut in at any moment
//   await voice.his(rows)         his own try of Dec 27, 8:46 AM (scripts/voice/his-try.json): his sentences at their second AND his presses, at the same time, five minutes
//   voice.all()                   everything that was said, by whom, at which second, and why. voice.alone() = what it said without him: must stay empty
window.voice = (() => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms)), now = () => performance.now(), t0 = now(), L = [], put = (who, text, why = '') => { L.push({ at: Math.round((now() - t0) / 100) / 10, who, text, why }); return L[L.length - 1]; };
  let page = '', cause = '', causeAt = -1e9;
  const wits = (w) => (/hear me|^\W*(?:hi|hello|hey)\W*$/i.test(w) ? 'Yes, I hear you.' : /by the show|just looking|only looking/i.test(w) ? 'Nice. What kind of business do you have?' : /what am i seeing|what(?:'s| is) this/i.test(w) ? `That's ${page || 'your dashboard'}.` : /(?:does not|doesn't) work|press buttons/i.test(w) ? "Tell me what you want, I'll do it." : /can i work on/i.test(w) ? "Yes, it's yours, touch anything." : /^\W*(?:thanks?|thank you|wow|nice|okay|ok)\W*$/i.test(w) ? 'Sure.' : '');
  class Line {
    on = false; max = 600; sleeps = false; loud = 0; run = 0; n = 0; off = false;
    async open(before, ev) { await wait(700); this.ev = ev; this.on = true; const w = (before[before.length - 1]?.content ?? '').match(/Say exactly "([^"]+)"/)?.[1]; put('page', 'the line is open'); cause = 'he pressed Talk to me'; causeAt = now(); if (w) void this.say(w); return ''; }
    async say(t) { if (!this.on || !t) return; const my = ++this.run, x = put('voice', '', now() - causeAt < 9000 ? cause : ''); for (const w of t.match(/\S+\s*/g) ?? []) { if (my !== this.run || !this.on) { x.text += '... (stopped)'; return; } this.loud = this.off ? 0 : 0.4; x.text += w; this.ev.spoken(w); await wait(270); } if (my === this.run) this.loud = 0; }
    short(t) { const s = t.replace(/\[[^\]]*\]/g, '').replace(/^Done:\s*/, '').trim(), a = s.split(/(?<=[.!?])\s+/)[0]; return a.split(/\s+/).slice(0, 18).join(' '); }
    tell(t) { put('told', t.slice(0, 300)); cause = 'what he asked for'; causeAt = now(); setTimeout(() => void this.say(this.short(t)), 300); }
    know(t) { const p = t.match(/Open in front of him now: (\S+)/)?.[1]; if (p) page = p; put('knows', t.slice(0, 240)); }
    rule(t) { put('rule', t.slice(0, 300)); const w = t.match(/word for word, and nothing else: "([\s\S]*)"$/)?.[1], typed = t.match(/as if he had said it: "([\s\S]*)"$/)?.[1], show = t.match(/^\[show\][\s\S]*?: "([\s\S]*)"$/)?.[1]; if (w || show) { cause = 'a line of the visit'; causeAt = now(); setTimeout(() => void this.say(w || show), 300); } else if (typed) { cause = `he wrote: ${typed}`; causeAt = now(); setTimeout(() => this.answers(typed), 400); } else if (/you said nothing\. Was it for you/.test(t)) { /* the real one answers now, or stays quiet */ } }
    quiet() {} mic() {} level() { return this.on ? this.loud : 0; } hush(on) { this.off = on; if (on) { this.run++; this.loud = 0; } } used() { return 0; }
    async close() { if (this.on) put('page', 'the line is closed'); this.on = false; this.run++; this.loud = 0; }
    answers(w) { if (!this.on) return; const a = wits(w); if (a) void this.say(a); else { put('hands over', w); this.ev.hand(`d${++this.n}`); } }
    async he(t) { if (!this.on) { put('he', t, 'nobody listens'); return; } this.run++; this.loud = 0; put('he', t); for (const w of t.match(/\S+\s*/g) ?? []) { if (!this.on) return; this.ev.heard(w); await wait(240); } cause = `he said: ${t}`; causeAt = now(); await wait(550); causeAt = now(); this.answers(t); }
  }
  const line = new Line(), name = (e) => (e?.closest?.('button,a,[role=button],[role=tab],input,select')?.getAttribute('aria-label') || e?.closest?.('button,a,[role=button],[role=tab]')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const on = () => { const t = window.klTalk, h = window.klHim; if (!t || !h) return 'the page is not there yet'; window.klEar = () => ({}); t.line = line; h.live = line;
    // a press made by a script isn't a real finger for the page, so it's told here what a real one tells it
    document.body.addEventListener('pointerdown', (e) => { if (!e.isTrusted && !e.target.closest?.('#kl-light,#kl-ai')) { t.touched(name(e.target), true); const s = window.klVisitor?.get().step; if (s === 'builds' || s === 'demo') window.klVisit1?.holds(); } }, true); document.body.addEventListener('pointerup', (e) => { if (!e.isTrusted) t.goesOn('pointerup'); }, true); return 'ready'; };
  const press = () => { put('he presses', 'Talk to me'); window.klHim.press(); };
  const alone = () => L.filter((x) => x.who === 'voice' && !x.why);
  /** His sentences and his presses together. `tap(name)` presses in Kleegr (measure.js has one); without it the first button with that name is clicked. */
  const his = async (rows, { tap, speed = 1, from = 0, to = 1e9 } = {}) => {
    const find = (n) => [...document.body.querySelectorAll('button,a,[role=button],[role=tab],input')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; }).find((e) => { const s = (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase(), w = n.toLowerCase().replace(/^field /, ''); return s === w || s.startsWith(w) || (w.length > 12 && s.startsWith(w.slice(0, 12))); });
    const press1 = async (n) => { if (tap) return tap(n); const e = find(n); if (!e) return false; const o = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0 }; e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); e.click(); return true; };
    const s0 = now(), gone = []; let pressed = 0; for (const [at, what, say] of rows) { if (at < from || at > to) continue; const ms = ((at - from) * 1000) / speed - (now() - s0); if (ms > 0) await wait(ms); if (what === 'he') { void line.he(say); continue; } if (/^[123]$|^no button$/.test(say)) continue; if (/listening/i.test(say)) { press(); continue; } pressed++; put('he presses', say); if (!(await press1(say))) { gone.push(`${at} ${say}`); put('page', `"${say}" isn't there`); } }
    await wait(4000); return { pressed, notThere: gone, saidAlone: alone().map((x) => x.text), saidInAll: L.filter((x) => x.who === 'voice').length, page: location.pathname, business: window.klVisitor?.get().notes.does || 'none' }; };
  return { on, press, line, he: (t) => line.he(t), his, all: () => L, alone, text: () => L.map((x) => `${x.at} ${x.who}: ${x.text}${x.why ? ` (${x.why})` : ''}`).join('\n') };
})();
voice.on();
