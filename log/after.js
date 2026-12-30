'use strict';
/* WHAT COMES AFTER THE LAST PAGE (Chaim, Dec 27: he leaves his number "and he will get a text or email address and he will get an email", "he can answer", from Naftula; 3:29 PM: "we should get an email this person got ... His conversation should also get attached to the email to us").
   Two things leave this door, each behind a switch of its own (not there: off):
     1  LAST=on (Chaim's yes, Dec 29, 9:52 and 10:03 PM): one call to Kleegr for whoever asked for the reminder, one for his number and one for his email. Kleegr's own automation sends him the words right away and puts him on Naftula's list. Nothing on Thursday
     2  LAST_MAIL=on (no yes yet): one email to our own team for each visitor who really talked, when he's gone
   Never for our own tests, never for a stranger from the website, never to a made-up number, the same number never twice, nothing after the night of December 31. What it would send can be looked at without sending: /api/log?after=1&test=1 */
const R = require('./rules.js'), ENDS = Date.parse('2027-01-01T05:00:00Z'), /* so he can still correct a digit */ WAITS = 10000, OVER = 300000, OURS = 'https://kleegr-demo-m0qi10rke-chaims-projects-80ee98c1.vercel.app/log/#', DEMO = 'https://kleegr-demo-m0qi10rke-chaims-projects-80ee98c1.vercel.app/log/demo.html#';
/* A copy of what stands in Kleegr's automations, only to look at. The ones that go out stand there. */
const WORDS = {
  text: 'Hi, it\'s Naftula from Kleegr, with the reminder you asked for. Pick a time here: kleegr.com/show, or just reply with a day and time. Book by December 31 and get a $250 credit, plus a chance to win publicity.'
};
const ten = (x) => { const d = String(x || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); return /^[2-9]\d{2}[2-9]\d{6}$/.test(d) ? d : ''; }, made = (d) => /^\d{3}55501\d\d$/.test(d), mail = (x) => { const m = String(x || '').trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(m) ? m : ''; };
const flat = (x, n) => (typeof x === 'string' || typeof x === 'number' ? String(x) : '').replace(/[\u0000-\u001f<>{}]/g, ' ').replace(/https?:\S*|www\.\S*/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, n), arr = (x) => (Array.isArray(x) ? x : []);
const h = (x) => String(x == null ? '' : x).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\{\{|\}\}/g, (y) => y[0] + '&#8203;' + y[1]);
const clock = (t) => new Date(t).toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/* Who gets the words, out of the short card that goes along with his visit (log.js leadOf). Only a number or an email that is surely his: typed in on the last page, or he asked for the reminder and the page made sure of it (mind/reminder.ts: written by himself, or read back to him and right; it stands in `remind`).
   A number that was only heard, a customer's, or the partner's stays a thing for our team to look at. He left both: two calls, one each way, each with its own mark, so neither goes twice. */
function due(o, who, now) {
  /* out: he stood at the open address, like everybody since Dec 29, 10:29 PM. The server itself wrote down from which internet line, or that it was the show's screen (api/log.js); an older card without that never gets a message */ if (!o || (o.out && !o.booth && !o.line)) return []; const k = o.knows || {}, typed = arr(o.typed).map(String), when = o.when || {}, wants = flat(k.remind, 200).split(/[\s,]+/).filter(Boolean), out = [];
  for (const p of arr(o.people)) {
    if (!p || p.told === 'with') continue; const [first, ...rest] = flat(p.name || k.name, 60).split(' ');
    for (const way of ['text', 'email']) {
      const x = way === 'text' ? p.phone : p.email, id = way === 'text' ? ten(x) : mail(x); if (!id) continue;
      /* he only said when our team shall call him: words that ask him for a day would make no sense */ if (!wants.some((y) => (way === 'text' ? ten(y) : mail(y)) === id) && (k.when || !typed.includes(x))) continue;
      out.push({ ready: now - (Number(when[x]) || now) >= WAITS, id, fake: way === 'text' ? made(id) : /@(?:example|test)\./.test(id), body: { way, phone: way === 'text' ? '+1' + id : '', email: way === 'email' ? id : '', first_name: first || '', last_name: rest.join(' '), business: flat(k.company, 80) } });
    }
  }
  return out;
}

/* What was known of him: the newest of each. The page wipes itself when he goes, so an empty one takes nothing away. */
const knew = (b) => { const o = {}; for (const x of b.items) if (x.k === 'knows') { let k = {}; try { k = JSON.parse(x.text) || {}; } catch { /* cut */ } for (const [n, v] of Object.entries(k)) if (Array.isArray(v) ? v.length : v) o[n] = v; } return o; };
/* Did he really talk? "Hello" and gone, or a finger in passing, is no email. */
const talked = (b, o) => { const he = b.items.filter((x) => x.k === 'he'); return he.length > 2 || (he.length > 0 && !!(o && o.does)) || !!(o && (o.phone || o.email)); };
/* The email to us: who he is, what bothers him, what he left, and the whole talk. b: rules.js build(). l: his entries of the team's list */
function letter(v, b, l) {
  const k = knew(b), him = l[0] || {}, name = flat(him.name || k.name, 60), biz = flat(him.company || k.company, 80), does = flat(him.does || k.does, 120), size = flat(him.size || k.size, 60), his = arr(him.troubles || k.troubles).map((x) => flat(x, 200)).filter(Boolean), uses = arr(him.uses || k.uses).map((x) => flat(x, 80)).filter(Boolean);
  const say = (t) => `${Math.floor(t / 60000)}:${String(Math.floor(t / 1000) % 60).padStart(2, '0')}`, /* in a talk in writing his answers come as text too; the lines of the silent demo are no talk */ wrote = { on: false }, talk = b.items.filter((x) => { if (x.k === 'he') wrote.on = !!x.typed; return (x.k === 'he' || (x.k === 'ai' && (!x.quiet || wrote.on))) && x.text; }), row = (a, c) => (c ? `<p style="margin:0 0 6px"><b>${h(a)}:</b> ${h(c)}</p>` : '');
  const left = l.filter((x) => x.phone || x.email).map((x) => [x.name, x.phone, x.email].filter(Boolean).join(', ') + (x.heard ? ' (only heard, please check it)' : '')), who = [name, biz].filter(Boolean).join(', ') || (does ? `${does}, no name` : 'A visitor without a name');
  /* HIS DEMO: his Kleegr as he saw it, page by page, behind the sign-in like the whole log (log/demo.html). Only the names of the pages stand in the email itself. */ const from = (b.items.find((x) => { try { return x.k === 'knows' && JSON.parse(x.text).does; } catch { return false; } }) || { t: 0 }).t, pages = [...new Set(b.items.filter((x) => x.k === 'page' && x.t >= from).map((x) => flat(x.title || R.place(x.to), 40)).filter(Boolean))], link = (to, w) => `<a href="${to}${h(v.key)}">${h(w)}</a>`;
  /* HIS PICTURE AND HIS BADGE: never in the email, only that they lie there, behind the same sign-in. Nothing takes one today: the robot tells people that no picture of them is kept (NIGHT O14). f: { pics, badge: { name, company } } */ const f = v.faces || {}, card = f.badge ? [flat(f.badge.name, 60), flat(f.badge.company, 80)].filter(Boolean).join(', ') : '';
  const seen = `${(v.media || []).length && pages.length ? `<p style="margin:14px 0 6px"><b>His demo:</b> ${link(DEMO, 'open it')}, ${h(pages.slice(0, 8).join(', '))}${pages.length > 8 ? ` and ${pages.length - 8} more` : ''}</p>` : ''}${card ? row('On his badge', card) : ''}${(f.pics || []).length ? `<p style="margin:0 0 6px"><b>His picture${f.pics.some((x) => /-badge\.jpg$/.test(x)) ? ' and his badge' : ''}:</b> ${link(DEMO, 'look at them')}</p>` : ''}`;
  const html = `<div style="font-family:verdana,geneva,sans-serif;font-size:15px;color:#0f172b"><p dir="rtl" style="margin:0 0 12px;text-align:right;color:#64748b;font-size:13px">בס"ד</p><p style="margin:0 0 14px;font-size:18px"><b>${h(who)}</b></p>${row('Left', left.join(' / ') || 'no number')}${row('Business', [does, size].filter(Boolean).join(', '))}${row('Call him', flat(him.when || k.when, 120))}${row('Show him', flat(him.look || k.look, 160))}${row('He liked', flat(him.liked || k.liked, 300))}${row('He still wants to know', flat(him.asks || k.asks, 300))}${row('Bothers him', his.join('; '))}${row('Works with now', uses.join(', '))}${row('Stood at the screen', `${clock(v.began)}, ${Math.max(1, Math.round((b.sum.secs || 0) / 60))} min`)}${seen}${talk.length ? '<p style="margin:18px 0 6px"><b>The talk</b></p>' : ''}${talk.slice(-160).map((x) => `<p style="margin:0 0 6px"><span style="color:#64748b;font-size:12px">${say(x.t)}</span> <b>${x.k === 'he' ? 'He' : 'Kleegr assistant'}:</b> ${h(String(x.text).slice(0, 900))}</p>`).join('')}<p style="margin:18px 0 0;font-size:13px">The whole visit with every page he saw: <a href="${OURS}${h(v.key)}">open it</a> (for whoever is signed in).</p></div>`;
  return { subject: `Show visitor: ${who}${left.length ? '' : ', no number'}`.slice(0, 140), html };
}

/* One call to Kleegr. true: it took it. A refusal is tried once more. No answer at all: it may have arrived, so it isn't tried again, and our team sees that it isn't sure. */
async function calls(hook, body) { for (let i = 0; i < 2; i++) { let r; try { r = await fetch(hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(9000) }); } catch (e) { return { ok: false, sure: false, why: String(e && e.name) }; } if (r.ok) return { ok: true, sure: true }; if (r.status < 500 && r.status !== 429) return { ok: false, sure: true, why: String(r.status) }; await new Promise((f) => setTimeout(f, 800)); } return { ok: false, sure: true, why: 'refused' }; }
const on = (env, now) => env.LAST === 'on' && now < ENDS && /^https:\/\//.test(env.SHOW_HOOK || ''), mails = (env, now) => env.LAST_MAIL === 'on' && now < ENDS && /^https:\/\//.test(env.AFTER_HOOK || '');
/* io: { env, once(path, body) -> false when it stands there already, has(path), room(line, takes) -> may this internet line still send one today, put, hash, call? } */
async function sends(io, o, who, now) {
  if (!on(io.env, now) || (who !== 'visitor' && who !== 'Chaim')) return 0; let n = 0;
  for (const x of due(o, who, now)) { if (!x.ready || x.fake) continue; const mark = `gone/text/${io.hash(x.id)}`; /* away from the booth only a few a day, or somebody at home could have it write to people who never asked. First: did this number get one already? */ if (o.out && !o.booth) { if (await io.has(mark)) continue; if (!(await io.room(o.line, true))) continue; } if (!(await io.once(mark, { at: now, state: 'goes' }))) continue; const r = await (io.call || calls)(io.env.SHOW_HOOK, x.body); await io.put(mark, { at: now, state: r.ok ? 'went' : r.sure ? 'failed' : 'unsure', why: r.why || '', way: x.body.way }); n++; }
  return n;
}
async function writes(io, v, b, l, who, now) {
  if (!mails(io.env, now) || who !== 'visitor' || now - v.at < OVER) return false; const mark = `gone/mail/${v.key}`; if (!(await io.once(mark, { at: now, state: 'goes' }))) return false;
  if (!talked(b, l[0] || knew(b))) { await io.put(mark, { at: now, state: 'nothing to tell' }); return false; }
  const r = await (io.call || calls)(io.env.AFTER_HOOK, letter(v, b, l)); await io.put(mark, { at: now, state: r.ok ? 'went' : r.sure ? 'failed' : 'unsure', why: r.why || '' }); return r.ok;
}
module.exports = { due, knew, letter, talked, sends, writes, on, mails, WORDS, ten, WAITS, OVER };
