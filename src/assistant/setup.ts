import { Ear, isHand, type Mic } from './ear';
import { LiveLine } from './line';
import type { Talk } from './talk';

/* For the booth's team, never for a visitor: which microphone, and does it hear. Opens when the round arrow is held for three seconds, or with #team behind the address. */
const CSS = `#kl-team{position:fixed;inset:0;z-index:2147483000;background:#10182899;display:grid;place-items:center;font-family:Inter,"Segoe UI",system-ui,sans-serif;color:#121214;font-size:17px;line-height:24px}#kl-team .p{width:min(620px,94vw);max-height:92vh;overflow:auto;background:#fff;border-radius:14px;padding:26px;display:grid;gap:18px}#kl-team h2{font-size:23px;line-height:30px;font-weight:600;margin:0}#kl-team p{margin:0;color:#475467}
#kl-team button{font:inherit;cursor:pointer;background:#fff;color:#344054;border:1px solid #d0d5dd;border-radius:10px;min-height:52px;padding:8px 16px;text-align:left}#kl-team button[aria-pressed="true"]{border-color:#155eef;box-shadow:inset 0 0 0 1px #155eef;color:#121214;background:#eff4ff}#kl-team .l{display:grid;gap:8px}#kl-team .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}#kl-team .main{background:#155eef;border-color:#155eef;color:#fff;text-align:center;font-weight:600}#kl-team .main:disabled{opacity:.55}#kl-team .bar{position:relative;height:14px;border-radius:7px;background:#eaecf0;overflow:hidden}#kl-team .bar i{position:absolute;inset:0;transform-origin:0 50%;background:#98a2b3}#kl-team .bar.on i{background:#12b76a}#kl-team .bar u{position:absolute;top:0;bottom:0;width:2px;background:#344054}#kl-team .said{min-height:50px;font-weight:500}#kl-team small{display:block;color:#667085;font-size:14px;line-height:19px}`;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms)), pct = (db: number) => Math.max(0, Math.min(1, (db + 75) / 65));

export function team(talk: Talk): { open: () => void } {
  let box: HTMLElement | null = null, tick = 0, line: LiveLine | null = null, busy = false; const css = document.createElement('style'); css.textContent = CSS; document.head.append(css);
  const el = (tag: string, text = '', cls = '') => { const x = document.createElement(tag); x.textContent = text; if (cls) x.className = cls; return x; };
  const press = (text: string, small: string, on: boolean, f: () => void) => { const b = el('button', text) as HTMLButtonElement; b.type = 'button'; if (small) b.append(el('small', small)); b.setAttribute('aria-pressed', String(on)); b.onclick = f; return b; };
  let said = '', verdict = '';
  const close = () => { cancelAnimationFrame(tick); void line?.close(); line = null; box?.remove(); box = null; Ear.close(); void Ear.stay(); };
  const save = async (m: Partial<Mic>) => { const was = Ear.mic ?? { id: '', label: Ear.using?.label ?? '', hand: Ear.using?.hand ?? false, wake: false }; said = verdict = ''; await Ear.set({ ...was, ...m }); void draw(); };
  async function hear() {
    if (busy) return; busy = true; said = 'Say one sentence now, the way a visitor would.'; verdict = ''; void draw(); let words = '', last = 0; line = new LiveLine(); const from = performance.now();
    const why = await line.open([], { heard: (t) => { words += t; last = performance.now(); said = `It heard: "${words.trim()}"`; const s = box?.querySelector('.said b'); if (s) s.textContent = said; }, spoken: () => undefined, hand: () => undefined, gone: () => { last = 1; } }, { role: "You only test a microphone. Say nothing at all, whatever you hear.", voice: 'marin' }); line.hush(true);
    while (box && performance.now() - from < (why ? 6000 : 14_000) && !(last && performance.now() - last > 2200)) await wait(100);
    const n = Ear.now(), voice = n.voice, room = voice === undefined ? 0 : voice - n.floor; await line.close(); line = null; busy = false; if (!box) return;
    if (!words && voice === undefined) { said = 'It heard nothing.'; verdict = 'Is it switched on, and is it the right one on the list?'; } else {
      if (!words) said = why ? 'The microphone works. The voice itself is off right now, so no words.' : 'It heard a sound, but no words. Try once more, closer.'; verdict = room > 14 ? 'Loud and clear.' : room > 8 ? 'Good. In a loud hall, closer to the mouth.' : Ear.using?.hand ? 'Too far away. Hold it close to the mouth.' : "It's too loud around here for this one: visitors hold the button while they talk, or tap an answer."; if (voice !== undefined && Ear.mic) { try { localStorage.setItem('kl.mic', JSON.stringify(Object.assign(Ear.mic, { voice: Math.round(voice) }))); } catch { /* for now only */ } }
    } void draw();
  }
  async function draw() {
    if (!box) return; const l = await Ear.list(), m = Ear.mic, u = Ear.using, p = el('div', '', 'p'); if (!box) return;
    p.append(el('h2', 'Microphone')); const list = el('div', '', 'l'); l.forEach((d) => list.append(press(d.label, u?.label === d.label ? 'In use' : '', (m?.id ?? '') === d.id, () => void save({ id: d.id, label: d.label, hand: isHand(d.label), voice: undefined })))); if (!l.length) list.append(el('p', 'No microphone found. Plug one in, it shows up here by itself.')); p.append(list);
    if (m?.id && u && u.label !== m.label) p.append(el('p', `"${m.label}" isn't plugged in. Until it is, "${u.label}" is used.`));
    const two = el('div', '', 'two'), hand = m?.hand ?? u?.hand ?? false; two.append(press('He holds it', 'A hand microphone', hand, () => void save({ hand: true })), press("It's in the screen", 'Nothing to hold', !hand, () => void save({ hand: false, wake: false }))); p.append(two);
    if (hand) p.append(press(m?.wake ? 'A word into it starts the talk: on' : 'A word into it starts the talk: off', 'Off: he presses the screen first', !!m?.wake, () => void save({ wake: !m?.wake })));
    const bar = el('div', '', 'bar'); bar.append(el('i'), el('u')); p.append(bar); const s = el('div', '', 'said'); s.append(el('b', said || 'Speak, and the bar moves. Green means it takes it for a voice.'), el('small', verdict)); p.append(s);
    const go = press(busy ? 'Listening' : 'Try it with one sentence', '', false, () => void hear()) as HTMLButtonElement; go.className = 'main'; go.disabled = busy; go.removeAttribute('aria-pressed'); const done = press('Done', '', false, close); done.style.textAlign = 'center'; done.removeAttribute('aria-pressed'); p.append(go, done); box.replaceChildren(p);
  }
  const loop = () => { if (!box) return; const n = Ear.now(), b = box.querySelector<HTMLElement>('.bar'); if (b) { (b.children[0] as HTMLElement).style.transform = `scaleX(${pct(n.level)})`; (b.children[1] as HTMLElement).style.left = `${pct(n.floor) * 100}%`; b.classList.toggle('on', n.open); } tick = requestAnimationFrame(loop); };
  Ear.changed = () => { if (box && !busy) void draw(); };
  return { open() { if (box) return; talk.next(); said = verdict = ''; box = el('div'); box.id = 'kl-team'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Microphone'); document.documentElement.append(box); void Ear.open().then((s) => { if (!s) { said = 'The microphone is closed for this page. Allow it in the browser, at the left of the address.'; } void draw(); loop(); }); } };
}
