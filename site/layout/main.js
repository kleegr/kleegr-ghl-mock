(()=>{const M={"src/stage/main.ts":function(exports,req,module){"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * THE GLASS (Chaim, Dec 27, 8:46 PM: "I want to have the logo on top, the QR code on top. The main system should always be in the center, nothing else, just the main system ... and the AI should be at the bottom"; Dec 28, 9:14 PM, turned around: "the whole AI agent will be on top, the screen will be in the center, and the bottom will be the QR code with the logo", room.ts, OVER). It's the same from the first second to the last.
 * His Kleegr in the middle is a page of its own (k.html), Room.page wide on every device: what it measures, what a finger drags and what opens is right in there by itself.
 */
req("src/stage/keys.ts");
req("src/stage/stage.css");
const kleegr_logo_svg_1 = __importDefault(req("src/assets/kleegr-logo.svg"));
const kleegr_card_code_svg_1 = __importDefault(req("src/assets/kleegr-card-code.svg"));
const cam_1 = req("src/cam/index.ts");
const joins_1 = req("src/cam/joins.ts");
const idle_1 = req("src/stage/idle.ts");
const state_1 = req("src/stage/state.ts");
const where_1 = req("src/cam/where.ts");
const one_1 = req("src/stage/one.ts");
const row_1 = req("src/stage/row.ts");
const ball_1 = req("src/stage/ball.ts");
const arrives_1 = req("src/stage/arrives.ts");
const pull_1 = req("src/stage/pull.ts");
const state_2 = req("src/stage/state.ts");
const swing_1 = req("src/stage/swing.ts");
const comes_1 = req("src/stage/comes.ts");
const holds_1 = req("src/stage/holds.ts");
const clear_1 = req("src/stage/clear.ts");
const glads_1 = req("src/stage/glads.ts");
const lives_1 = req("src/body/lives.ts");
const room_1 = req("src/stage/room.ts");
const word_1 = req("src/strong/word.ts");
const stays_1 = req("src/stage/stays.ts");
const cards_1 = req("src/stack/cards.ts");
const words_1 = req("src/stage/words.ts");
const out_1 = req("src/stage/out.ts");
req("src/stage/music.ts");
const $ = (id) => document.getElementById(id), html = document.documentElement, frame = $('kleegr'), mid = $('mid');
const inside = () => { try {
    return frame.contentWindow;
}
catch {
    return null;
} }, ai = () => inside()?.klAi;
let tools, room, big = false, at = 0.5; /** Without him pulling at it (pull.ts). */
let base, /** It just landed: he goes on with what he does. */ lands = false;
const put = (e, b) => { Object.assign(e.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` }); };
function place() {
    const W = innerWidth, H = innerHeight;
    if (room && W === room.W && H < room.H && field()) { /* only the keyboard came: the glass keeps its size */
        lift();
        return;
    }
    if (big && (W >= H || W >= room_1.PHONE))
        big = false;
    const r = (room = pulls ? pulls.of((base = (0, room_1.roomOf)(W, H, big, swings?.stands ?? state_2.state.show))) : (base = (0, room_1.roomOf)(W, H, big, swings?.stands ?? state_2.state.show))), P = r.lean;
    html.toggleAttribute('data-lean', !!P);
    html.toggleAttribute('data-under', !!r.under);
    html.dataset.kind = r.kind;
    html.dataset.side = r.split ? 'split' : 'middle';
    html.toggleAttribute('data-over', room_1.OVER);
    html.toggleAttribute('data-big', big);
    mid.toggleAttribute('data-big', big);
    Object.assign($('top').style, { top: `${r.at.top}px`, height: `${r.top}px` });
    Object.assign(mid.style, { top: `${r.at.mid}px`, height: `${r.mid}px` });
    Object.assign($('low').style, { top: `${r.at.low}px`, height: `${r.low}px` }); /* the page as a card, and the white row under it */
    Object.assign(mid.style, { left: `${P?.page.x ?? 0}px`, width: P ? `${P.page.w}px` : '100%' });
    if (P) {
        put($('bar'), P.bar);
        html.style.setProperty('--edge0', `${r.low}px`);
        html.style.setProperty('--u', `${P.u}px`);
    }
    { /* for the film (reel.ts): left, top, width and height of its place in the middle */
        const f = (0, room_1.filmOf)(r);
        for (const [k, v] of [['--film-x', f.x], ['--film-y', f.y], ['--film-w', f.w], ['--film-h', f.h]])
            mid.style.setProperty(k, `${Math.round(v)}px`);
    }
    Object.assign($('room').style, { width: `${r.page * r.z}px`, height: `${r.mid}px` });
    Object.assign(frame.style, { width: `${r.page}px`, height: `${Math.round(r.high)}px`, transform: r.z === 1 ? 'none' : `scale(${r.z})` });
    if (r.more) {
        html.dataset.more = '';
        $('says').style.setProperty('--pad', `${r.more.pad}px`);
        Object.assign($('more').style, { top: `${r.more.y}px`, fontSize: `${r.more.size}px` });
    }
    else
        delete html.dataset.more;
    put($('logo'), r.logo);
    put($('code'), r.code);
    Object.assign($('win').style, { right: `${r.win.right}px`, top: `${r.win.y}px`, fontSize: `${r.win.size}px` });
    Object.assign($('sign').style, { right: `${r.sign.right}px`, top: `${r.sign.y}px`, fontSize: `${r.sign.size}px` });
    put($('face'), { x: r.face.x - r.face.r, y: r.face.y - r.face.r, w: 2 * r.face.r, h: P && !r.under ? Math.min(2 * r.face.r, r.low - r.face.y + r.face.r) /* what's behind the page takes no finger from it */ : 2 * r.face.r });
    put($('says'), r.says);
    $('low').style.setProperty('--bx', `${r.says.x + r.says.w}px`);
    $('low').style.setProperty('--bw', `${r.says.w}px`);
    $('low').style.setProperty('--sb', `${r.says.y + r.says.h}px`);
    $('low').style.setProperty('--by', `${r.says.y + r.says.h * 0.46}px`);
    put($('talk'), r.talk);
    put($('pause'), r.small);
    put($('again'), r.again);
    field2();
    shade();
    for (const [k, v] of [['--cx', r.face.x], ['--cy', r.face.y], ['--r', r.face.r], ['--gap', P?.gap || 2 * (r.write.x - r.face.x) + 16]])
        $('low').style.setProperty(k, `${v}px`);
    $('mid').style.setProperty('--edge', `${Math.max(3, 5 * Math.min(1.2, r.W / 1080))}px`);
    $('talk').style.fontSize = big ? '18px' : `${P?.sign ?? r.font}px`;
    $('write').style.setProperty('--sign', `${P?.sign ?? r.font}px`);
    const n = P ? r.grown.h : r.write.h;
    Object.assign($('write').style, { paddingLeft: `${n * 0.38}px`, paddingRight: `${n * 0.11}px` });
    $('write').style.fontSize = `${Math.max(r.kind === 'phone' ? 16 : 0, r.split ? r.font * 0.86 : r.font * 0.92)}px`;
    const b = $('write').querySelector('button');
    b.style.width = b.style.height = `${n * 0.77}px`;
    if (big)
        mid.scrollLeft = at * r.page * r.z - W / 2;
    if (!big && !lands)
        ball_1.ball.place(spot(), (0, room_1.handsOf)(r));
    if (!html.dataset.says)
        say();
    fits();
    tools?.place();
}
const runs = () => inside()?.klRun;
let close = false, said = null, closeAt = 0, frontAt = 0, frontFrom = 0, hadAt = 0, /** The last letter in the field, or when he opened it. */ typed = 0;
Object.assign(window, { klNear: (yes) => { said = yes; } });
setInterval(() => {
    const t = performance.now(), n = cam_1.cam.gaze()?.near ?? 0, is = said ?? ( /* CAMERA's own word */html.hasAttribute('data-near') || n > (close ? 0.36 : 0.46)); /* not everybody who passes, and not away at once when he moves his head */
    if (is === close)
        closeAt = t;
    else if (said !== null || t - closeAt > (is ? 600 : 2500)) {
        close = is;
        closeAt = t;
    }
    const a = ai()?.get(); /* the field left open for a minute: nobody writes any more; in a written talk it stays till the talk is over */
    if (html.hasAttribute('data-writes') && t - typed > 60_000 && !(sent && wrote && (a?.state ?? 'off') !== 'off')) {
        $('words').value = '';
        $('words').blur();
        field2();
    }
    const writes_ = html.hasAttribute('data-writes'), talks = (a?.state ?? 'off') !== 'off' && !a?.away && !a?.paused || writes_;
    html.toggleAttribute('data-asks', close && !talks && !a?.paused && !big);
    /* only a hand on his Kleegr or a talk that runs brings him up, and he goes down by himself when it's over (state.ts; Chaim, Dec 29, 11:09 AM) */ state_2.state.pauses(!!a?.paused);
    state_2.state.looks(close);
    if (state_2.state.show === 'A') {
        if (talks)
            state_2.state.brings(writes_ ? 'write' : 'wave');
        else if ( /* his press did what it does, his finger is off the glass: now the screen comes down to him */here && !a?.paused && !state_2.state.moving && !big && t - own < 6000 && lifted_ >= finger && /* a second and a half without a finger: who presses twice at the same place, or goes on at once, still hits the thing that stood there (LOG, Dec 29, 11:25 AM) */ t - lifted_ > 1500)
            state_2.state.brings('touch');
    }
    /* somebody stands in front: he stays (goesYet, down there). He walked away: the camera really had him after his last finger (a second and a half in one go), then nobody for ten seconds, and half a minute without a touch is over: his own tablet saw no face though he stood there (Dec 29, 11:40 AM); then the showing needn't wait for the end of his minute either (Chaim's yes, Dec 29, 11:14 AM). A camera that never sees anybody counts like none: his whole minute */ if ((cam_1.cam.gaze()?.near ?? 0) > 0.2) {
        if (t - frontAt > 1000)
            frontFrom = t;
        frontAt = t;
        if (t - frontFrom > 1500)
            hadAt = t;
    }
    const real = Math.max(own, finger, worked), left_ = cam_1.cam.open && hadAt > real && t - frontAt > state_1.HE_LEFT && t - real > state_1.SURE && !inside()?.klWhose?.open;
    if (left_ && here && !talks)
        inside()?.klWhose?.left?.();
    state_2.state.ticks({ talks, hand: here ? t - Math.max(own, stillAt) : Infinity, left: left_ });
}, 200);
/** HIS MENU: open, not before his finger is off the glass, or the page goes away under his press. The page inside knows how (k.tsx, klMenu). */ let lifted_ = -1e9;
const menus = () => { const w = inside(); if (!w?.klMenu || (!!w.klWhose?.his && lifted_ < finger))
    return; w.klMenu(true); /* a regular computer's page, whole, with its menu in words, whoever is there (Chaim, Dec 29, 10:29 AM) */ };
setInterval(menus, 150);
let turns = 0;
/** Pressed: nobody has to say a word. A talk that's on ends, he goes on showing without his voice. */ const shows = () => { const k = runs(); touched(); tries()?.note?.('pressed show demo'); if (!k?.begin)
    return; if (ai()?.get().paused)
    ai()?.pause(false, true); /* that puts Pause on again by itself, for the way back to the start; here it has to go, or the showing ends in its first step (Chaim, Dec 28, 11:33 PM) */ /* that puts Pause on again by itself, for the way back to the start; here it has to go, or the showing ends in its first step (Chaim, Dec 28, 11:33 PM) */ if (ai()?.get().paused)
    ai()?.pause(false); /* he can't talk anyway right now: a press on the talk would only try it anew */ /* he can't talk anyway right now: a press on the talk would only try it anew */ if ((ai()?.get().state ?? 'off') !== 'off' && !ai()?.get().away)
    ai()?.press(); /* first he pulls it up, then it begins: one height from the first word on (V11). Unless he presses something else in that second */ /* first he pulls it up, then it begins: one height from the first word on (V11). Unless he presses something else in that second */ const n = ++turns, goes = () => { if (n !== turns)
    return; k.begin?.(); }; if (pulls.starts('pulls'))
    setTimeout(goes, 1150);
else
    goes(); };
const field2 = () => { const i = $('words'), on = !big && (document.activeElement === i || !!i.value); html.toggleAttribute('data-writes', on); put($('write'), on ? room.grown : room.write); if (room.aside)
    put($('talk'), on ? room.aside : room.talk); };
/** WHO WRITES GOES ON WRITING (a guest at a computer, Dec 29, 2:27 PM: "Write to me" pressed anew before every line). With a mouse there's a keyboard on the table: the cursor stays in the field after each line. With a finger the tablet's own keyboard goes, else it lies over half of Kleegr; the next line is one press, as before. `sent`: his line is away and no new letter came, so he only reads: his arm may point, and he can be gone. */ let mouse = matchMedia('(hover:hover) and (pointer:fine)').matches, sent = false;
const writing = () => document.activeElement === $('words') && !sent;
addEventListener('pointerdown', (e) => { if (e.isTrusted)
    mouse = e.pointerType === 'mouse'; }, { capture: true, passive: true });
const stands = () => room.face, spot = () => ({ ...stands(), y: room.at.low + stands().y });
/** His shadow, under his feet. */ const shade = () => { const f = stands(), h = (0, room_1.handsOf)(room), b = room_1.OVER ? { y: f.y + (h.floor - 0.1) * f.r, h: 0.2 * f.r } : { y: f.y + f.r * 0.92, h: 0.3 * f.r }; put($('floor'), { x: f.x - f.r * 0.95, w: 1.9 * f.r, ...b }); };
/** How big the words are that stand there: the hello, or what he wrote and its answer. */ const big_ = () => room.line * (html.dataset.says ? (room.split ? 0.74 : room.under ? 0.92 : 0.8) : 1);
/** The one line keeps its place. Its answers come in whole sentences (words.ts); only what he wrote himself may get a little smaller. */
function fits() { const b = $('says'); let f = big_(); const out = () => over() || (room.split && $('ask').offsetHeight > b.clientHeight + 1); b.style.fontSize = `${f}px`; while (f > 9 && out()) {
    f *= 0.95;
    b.style.fontSize = `${f}px`;
} }
/* ── the keyboard on the glass: where he writes stays above it, on every page ── */
let up = 0;
const WRITES = 'textarea,[contenteditable=true],input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=range]):not([type=file])';
/** Where he writes now, as far down as it is without the lift. */
function field() {
    const e = document.activeElement;
    if (!e)
        return null;
    if (e !== frame) {
        const b = e.matches(WRITES) ? e.closest('#write') ?? e : null, r = b?.getBoundingClientRect();
        return r ? { top: r.top + up, bottom: r.bottom + up } : null;
    }
    try {
        const i = inside()?.document.activeElement;
        if (!i?.matches(WRITES))
            return null;
        const r = i.getBoundingClientRect(), t = frame.getBoundingClientRect().top + up;
        return { top: t + r.top * room.z, bottom: t + r.bottom * room.z };
    }
    catch {
        return null;
    }
}
function lift() { const v = window.visualViewport, e = v && v.height < room.H - 90 ? field() : null, n = e ? Math.round(Math.max(0, Math.min(e.top - v.offsetTop - 8, e.bottom + 16 - v.offsetTop - v.height))) : 0; if (n === up)
    return; up = n; document.body.style.transform = up ? `translateY(${-up}px)` : ''; }
const later = () => [40, 350, 800].forEach((t) => setTimeout(() => { if (innerWidth !== room.W || innerHeight !== room.H)
    place(); lift(); }, t));
window.visualViewport?.addEventListener('resize', lift);
window.visualViewport?.addEventListener('scroll', lift);
addEventListener('focusin', later);
addEventListener('focusout', later);
const tries = () => window.klTry;
/* ── somebody is there, or nobody ── */
let records = 'off', last = 0, /** His last finger in his Kleegr. */ finger = -1e9, here = false, left = performance.now();
const AWAY = 90_000, /** The same while a talk is on, spoken or written: he reads, thinks, tells his partner. Who went away is known by the camera long before (below). */ TALKS = 180_000, /** Paused: he only talks with somebody beside it. */ RESTS = 600_000, /** No talk, and the camera sees nobody any more for so long: he left. */ LEFT = 15_000, /** The talk is over, and nobody touches anything: back to the film. */ OVER_ = 40_000, /** He has shown everything by himself, to the last page: then soon. */ SHOWN = 8_000, /** In our own tests by sound nothing moves by itself. */ tests = /[?&]test\b/.test(location.search);
/** The camera saw somebody come up, and the robot says hello by himself: the long film goes on until that one answers, with a word, a wave or a finger (Chaim, Dec 28, 10:16 PM). */ let asks = false, asksOf = 0, hisAt = -1e9, /** Since when he is on Pause. */ pausedAt = 0, wasPaused = false, /** It played by itself a moment ago. */ played = false, /** He pressed to talk or write, or wants to leave his number: a visit, not only a finger in Kleegr. */ begun = false;
const answers = (why) => { if (asks) {
    asks = false;
    tries()?.note?.(`he answers: ${why}`);
} film.off(why); inside()?.klPlays?.(false); };
const touched = (/** Only a hello of ours: the film stays. */ keeps = false) => { last = performance.now(); if (keeps)
    asks = true;
else {
    asks = false;
    film.off('a touch');
} inside()?.klPlays?.(false); if (!here) {
    here = true;
    html.dataset.here = '';
    ball_1.ball.greets();
}
else if (!keeps)
    ball_1.ball.touches(); };
/** What plays while nobody is there: his real Kleegr by itself (idle.ts); with ?film his long film, as before. */ const film = (0, idle_1.idle)({ mid, tests, run: () => runs(), ready: () => !pulls.up && !pulls.moving, asleep: () => !!ai()?.get().paused, asks: () => asks, alone: () => !big && records === 'off' && (ai()?.get().paused ? true : !here && (ai()?.get().state ?? 'off') === 'off'), free: () => !big && records === 'off' && ai()?.get().state === 'off' && !html.hasAttribute('data-writes') && !(here && begun), note: (w) => tries()?.note?.(w) });
/** His dry line between two parts (HUMOR): the face goes with it. */ let dry_ = ''; /** What goes on in the middle, for him: the film (CAMERA: another word for each part of it), or he shows around (DEMONSTRATION: src/run). */
setInterval(() => { ball_1.ball.watches(film.shown ? film.part : null); {
    const run = inside()?.klRun;
    ball_1.ball.tours(!!run?.on, run?.word, run?.on ? run.holds?.a : '');
    const d = run?.dry ?? '', k = inside()?.klRun?.free;
    if (d !== dry_) {
        dry_ = d;
        if (d) {
            if (k === 'video')
                ball_1.ball.does('yours'); /* open hands: it's yours */
            else if (k === 'dry' || k === 'whose')
                ball_1.ball.feel((k === 'dry' ? 'sly' : 'curious'));
        }
    }
} tops(); }, 200);
/** Everything of the last one goes: his page, his words, what the AI knows of him, his visit in the log. */
const empties = (/** The log goes on with this try. */ same = false) => { ended = 0; toldYours = false; if (ai()?.get().paused)
    ai()?.pause(false, true); if (ai()?.get().hears)
    ai()?.press(); $('words').value = ''; $('words').blur(); asked = wrote = false; his = came = ''; field2(); inside()?.klFresh?.(); say(); if (!same)
    tries()?.next(); if (big)
    shrink(); };
/** A TALK THAT ENDED IS OVER. At a full booth the next one stands there after 40 seconds, and he was greeted with the last one's business and phone number (Dec 28, 4:13 PM). His page stays until somebody presses again; that one is somebody new. Pause and a lost line end nothing. */
/** Since when the camera sees nobody, after it saw him in this visit. 0: it sees him, or it never did. */ let nobodySince = 0, sawHim = false;
setInterval(() => { const a = ai()?.get(), t = performance.now(); if (!!a?.paused !== wasPaused) {
    wasPaused = !!a?.paused;
    pausedAt = t;
    if (wasPaused && played) { /* Pause while it played by itself: Go on, and it plays on. Nobody's visit begins by that */
        stopped = null;
        here = asks = false;
        delete html.dataset.here;
    }
} played = !!runs()?.idle; if (cam_1.cam.gaze()) {
    sawHim = here;
    nobodySince = 0;
}
else if (!here) {
    sawHim = false;
    nobodySince = 0;
}
else if (sawHim && !nobodySince)
    nobodySince = t; if (!asks || !a) {
    asksOf = a?.he?.n ?? 0;
    return;
} if (a.his)
    hisAt = t; if ((a.he?.n ?? 0) !== asksOf || (a.state === 'thinks' && t - hisAt < 4000))
    answers('a word'); }, 60);
let ended = 0, talked = false;
setInterval(() => { const a = ai()?.get(); if (!a)
    return; if (a.state !== 'off') {
    if (a.hears)
        talked = true;
    ended = 0;
}
else if (talked) {
    talked = false;
    if (!a.why)
        ended = performance.now();
} }, 150);
/** Both had said goodbye (mind.ts): who comes now is the next one, also when he writes at once, and the last one's Kleegr makes way soon (STRONG, Dec 29). */ let bye = -1e9;
const byes = () => !!ended && ended >= bye - 500 && performance.now() - bye < 60_000;
Object.assign(window, { klGone: () => { bye = performance.now(); } });
/** He begins: with the first page, or, after a talk that ended, as somebody new. Who writes a moment after it is still the same one. */ const begins = (writes = false, keeps = false) => { turns++; begun = true; touched(keeps); if (ended && !/^(?:starting|on|saving)$/.test(records) && !(writes && !byes() && performance.now() - ended < 20_000))
    empties();
else
    inside()?.klHome?.(); };
/**
 * THE FILM NEVER LIES OVER A PAGE SOMEBODY IS READING (ORDERS, Dec 29, 12:31 AM: Meeting Room opened with a finger, then only read, and after a minute the film lay over it). His own finger opened it, nobody talks: as long as the camera sees somebody close, never. No camera, or it finds no face: three minutes after his last touch. It saw him and he is gone: three quarters of a minute.
 * And then it only lies over it: for a while his page is still there under it, and a touch on the film brings it back as he left it. After that it goes, like everything of whoever left.
 */
const READS = 180_000, TURNED = 45_000;
let under = 0;
const reads = () => here && !!inside()?.klWhose?.his && !inside()?.klRun?.on && !ai()?.get().paused && (ai()?.get().state ?? 'off') === 'off', lies = (ms) => { here = asks = false; delete html.dataset.here; stopped = null; under = performance.now() + ms; ball_1.ball.leaves(); left = performance.now(); tries()?.note?.('the film lies over his page, it stays under it'); }, uncovers = () => { if (performance.now() > under || !film.shown)
    return false; under = 0; finger = performance.now(); touched(); tries()?.note?.('his page is back'); return true; };
/**
 * HE TAKES IT BACK (Chaim, Dec 29, 7:37 and 7:38 AM): a finger, and it's the man's at once; a whole minute without one (typing is a finger too), and Kleegr goes on by itself. The showing counts it (src/run, `idles`) and keeps his page for a minute more. In here only his VISIT ends with it: nobody's here any more, and when that second minute is over too, everything of him goes.
 * After a talk, or with the page for his number, the showing waits till that visit is over (`begun`).
 */
const old = /[?&]film\b/.test(location.search), KEPT = 60_000, /** The talk is over, and he touches nothing. */ DONE = 15_000, /** And they said goodbye. */ SOON = 5_000;
let /** He made something in there with his own finger. */ hadHis = false;
/** true: he's at it himself, or it was just taken back: nothing else is asked then. */ const gives = () => {
    if (!here) {
        begun = hadHis = false;
        return false;
    }
    if (inside()?.klWhose?.his)
        hadHis = true;
    const a = ai()?.get(), t = performance.now(), f = Math.max(finger, worked), k = runs(), back = !!k?.idle && t - Math.max(last, f) > 1500;
    if (old || !a || a.paused || a.state !== 'off' || big || /^(?:starting|on|saving)$/.test(records) || k?.on && !k.idle)
        return false;
    if (!back) {
        if (ended && ended > f)
            return false;
        if (t - Math.max(last, f) < state_1.FINGER + 500)
            return true;
    }
    if (hadHis || begun)
        under = t + KEPT;
    else
        traces = false;
    here = asks = begun = hadHis = false;
    delete html.dataset.here;
    stopped = null;
    left = t;
    $('words').blur();
    ball_1.ball.leaves();
    tries()?.note?.('a minute without a finger: Kleegr goes on by itself');
    return true;
};
for (const id of ['win', 'code'])
    $(id).addEventListener('pointerdown', () => { begun = true; });
let shown_ = false;
const hesGone = () => cam_1.cam.open && !!nobodySince && performance.now() - nobodySince > LEFT && (ai()?.get().state ?? 'off') === 'off';
/**
 * A MEETING OR A CALL OF HIS THAT RUNS IS PLAYING, though no finger moves: the minute begins when it's over. So is a man who played and still stands in front of it (Chaim's visit, Dec 29, 11:26 AM: he was still there and it went down). Did he walk away (the camera sees nobody), or didn't he touch anything for four minutes, it goes on like ever: a room somebody left open doesn't stop the showing for the rest of the day.
 */
const RUNS_ON = 240_000, /** A window of his is open, or words he hasn't sent (whose.ts, `open`): two quiet minutes, and his own minute behind them; quiet is no touch and nobody in front of the camera. In a full hall there's always a face: ten minutes after his last touch it ends anyway. */ THINKS = 120_000, FORGOT = 600_000;
let stillAt = -1e9;
const goesYet = () => { const w = inside()?.klWhose, t = performance.now(), f = Math.max(finger, worked); if (!w?.his)
    return; if (w.open ? t - Math.max(f, hadAt) > THINKS || t - f > FORGOT : t - f > RUNS_ON || hesGone() || !(w.goes || /* he stands there and looks at what he did */ cam_1.cam.open && t - frontAt < 2500))
    return; stillAt = last = t; w.keeps?.(); };
setInterval(() => { goesYet(); if (gives())
    return; const a = ai()?.get(); if (inside()?.klRun?.on) {
    shown_ = true;
    if (!hesGone())
        last = performance.now();
}
else if (!here || (a?.state ?? 'off') !== 'off')
    shown_ = false; if (a && !a.paused && !a.away && a.state !== 'off' && (a.level > 0.05 || a.state === 'talks' || a.state === 'thinks'))
    last = performance.now(); if (/^(?:starting|on|saving)$/.test(records))
    last = performance.now(); if (inside()?.klWhose?.his) {
    shown_ = false;
    if ((cam_1.cam.gaze()?.near ?? 0) > 0.25)
        last = performance.now();
} if (reads()) {
    const t = performance.now(), saw = cam_1.cam.open && !!nobodySince;
    if (t - last > (saw ? TURNED : READS) && (!saw || t - nobodySince > TURNED))
        lies(saw ? 20_000 : 60_000);
    return;
} /* in a talk: the camera sees him stand here, so he's there, also while he only looks (Chaim, 10:19 PM: "he keeps going back to waiting even though I'm here"). Without a talk the film comes, somebody there or not (his table of 10:34 PM) */ /* in a talk: the camera sees him stand here, so he's there, also while he only looks (Chaim, 10:19 PM: "he keeps going back to waiting even though I'm here"). Without a talk the film comes, somebody there or not (his table of 10:34 PM) */ if (a && !a.paused && a.state !== 'off' && (cam_1.cam.gaze()?.near ?? 0) > 0.3)
    last = performance.now(); if (here && performance.now() - last > (a?.paused ? RESTS : a && !a.away && a.state !== 'off' ? TALKS : hesGone() ? LEFT : shown_ && !inside()?.klRun?.waits ? SHOWN : ended && !old ? byes() ? SOON : DONE : ended || shown_ ? OVER_ : AWAY)) {
    here = asks = false;
    delete html.dataset.here;
    { /* ten minutes on Pause: he's forgotten, and it stays on Pause (Dec 28, 10:01 PM: it greeted him by itself) */
        const p = !!a?.paused;
        stopped = null;
        empties();
        if (p)
            ai()?.pause(true);
    }
    ball_1.ball.leaves();
    left = performance.now();
}
else if (a && (a.state !== 'off' || film.on))
    inside()?.klPlays?.(false); /* nothing plays by itself in his Kleegr any more (Chaim, Dec 28, 10:19 PM: "You shouldn't play around with the system without any order"): only the film, and the showing he asks for */ }, 1000);
/**
 * HE LEFT, AND NOTHING OF HIM STAYS FOR THE NEXT ONE (Dec 28: a number left by hand still stood there). Two ways besides the minute and a half without a touch above, and both go through the one door, `empties`:
 * the camera saw him in this visit and now sees nobody, and nobody talks, writes or touches: ten seconds, in the middle of a talk thirty, on Pause a minute (then it stays on Pause); and whenever the film comes up over his Kleegr, whatever the reason: what was made before is gone under it.
 */
let traces = false, sawAt = 0, wordN = 0, spokeAt = 0;
setInterval(() => {
    const a = ai()?.get(), t = performance.now();
    if (!a)
        return;
    if (here || a.state !== 'off')
        traces = true;
    if (cam_1.cam.gaze())
        sawAt = t;
    if (a.he && a.he.n !== wordN) {
        wordN = a.he.n;
        spokeAt = t;
    }
    if (a.level > 0.05 || a.state === 'talks' || a.state === 'thinks' || writing())
        spokeAt = t;
    if (!traces || /^(?:starting|on|saving)$/.test(records) || reads() || t < under)
        return;
    const still = t - Math.max(last, finger, spokeAt), long = /* who writes bends down to the field, out of the picture */ a.paused || wrote && a.state !== 'off' ? 60_000 : a.state === 'off' ? 10_000 : 30_000, gone = cam_1.cam.open && sawAt > 0 && t - sawAt > long && still > long;
    if (!gone && !(film.on && !here && a.state === 'off' && /* on Pause it plays too, and a wave brings him back to where he was */ !a.paused))
        return;
    tries()?.note?.(gone ? 'he left: nothing of him stays' : 'Kleegr shows itself: nothing of the last one stays');
    const p = a.paused;
    empties();
    if (p)
        ai()?.pause(true);
    talked = traces = false;
    sawAt = 0;
    if (here) {
        here = false;
        delete html.dataset.here;
        ball_1.ball.leaves();
    }
    left = performance.now();
}, 500);
/* ── the AI ── */
/** What he wrote stands there until the answer begins, then only the answer: lying at the left of him and at the right, standing in one place. */
const HELLO = ['Ask me anything', 'about Kleegr', $('more').textContent.trim()];
/** His words of this answer that stand over him, whole sentences only (words.ts). It shows only what he wrote about. Who talks hears it (Chaim turned subtitles down), unless he doesn't hear it well (`big`); `?words` behind the address shows them while it talks too, at its own pace. */
const spoken = /[?&]words\b/.test(location.search), over = () => { const b = $('says'), l = $('line'); return b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1 || (room.split && l.offsetHeight > b.clientHeight + 1) || /* a line of air over and under his words in the bubble (TESTING 204) */ (!room.split && room.kind === 'tall' && !room.under && l.offsetHeight > b.clientHeight * 0.86); };
const words = new words_1.Words((w, small) => { const l = $('line'), b = $('says'), k = $('ask'), was = l.textContent, his_ = k.textContent, size = b.style.fontSize, is = html.dataset.says; html.dataset.says = 'it'; k.textContent = ''; b.style.fontSize = `${big_() * small}px`; l.textContent = w; const yes = !over(); l.textContent = was; k.textContent = his_; b.style.fontSize = size; if (is)
    html.dataset.says = is;
else
    delete html.dataset.says; return yes; });
const live = () => /^(?:talks|thinks|opens)$/.test(ai()?.get().state ?? 'off');
let hisLine = '';
/** "Scan the code.": his arm lies over the right end of the sign, the words keep out of its way, also the moment till it's back up (they went to the middle under it, seen Dec 29, 1:29 PM). On Pause it's gone at once. */ let armAt = -1e9;
const scans = (/** The same words still. */ same) => { if (!room.under || ai()?.get().paused)
    return false; if (inside()?.klRun?.code) {
    armAt = performance.now();
    return true;
} return same && html.hasAttribute('data-scan') && (performance.now() - armAt < 900 || /* and as long as that line stands, else they hop to the middle (HUMOR) */ inside()?.klRun?.free === 'code' || inside()?.klRun?.free === 'win'); };
const say = (he = '', it = '') => { hisLine = he; const scan = scans(!!it && it === words.whole); words.takes(it, performance.now(), live()); const q = he ? `\u201c${he}\u201d` : '', is = words.shown ? 'it' : he ? 'he' : ''; if (is)
    html.dataset.says = is;
else
    delete html.dataset.says; const a = is ? (is === 'he' ? q : /* the answer begins: his own words go, lying too, else a long question leaves it no room (the night's row V6) */ '') : /* in one piece: it breaks where the bubble ends */ `${HELLO[0]} ${HELLO[1]}`, b = is ? words.shown : room.split ? HELLO[2] : ''; { /* nobody there: over his line stands where he is on the page */ /* "Scan the code." belongs to no page, and his arm goes down to the code at the right: the words keep out of its way */
    html.toggleAttribute('data-scan', scan); /* "win big" lies further in: the words make more room */
    html.toggleAttribute('data-win', scan && (inside()?.klRun?.free === 'win' || !inside()?.klRun?.code && html.hasAttribute('data-win')));
    const p = room.under && !scan ? (is === 'it' && runs()?.on && runs()?.place) || '' : '', m = room.under ? p : HELLO[2];
    html.toggleAttribute('data-place', !!p);
    if ($('more').textContent !== m)
        $('more').textContent = m;
} if ($('ask').textContent !== a || $('line').textContent !== b) {
    $('ask').textContent = a;
    $('line').textContent = b;
    fits();
} };
setInterval(() => { const a = ai()?.get(); if (!words.whole || !a)
    return; if (a.paused) {
    words.holds(200);
    return;
} /* a light word of ours (src/strong/word.ts) only goes on, whoever put it there takes it away */ /* a light word of ours (src/strong/word.ts) only goes on, whoever put it there takes it away */ const n = words.tick(performance.now(), { live: live() || words.whole !== a.says, voice: a.hears, over: a.state === 'off' }); if (n === 'new')
    say(hisLine, words.whole);
else if (n === 'done') {
    came = a.says;
    say();
} }, 200);
/** Nobody here: now and then a dry line for whoever walks by on his way out (HUMOR, out.ts). */ {
    const dry = (0, out_1.out)({ words, say: (w = '') => say('', w), free: () => { const a = ai()?.get(); return !!a && a.state === 'off' && !a.paused && !a.away && !here && film.on && !big && !light && !close && !runs()?.word && !html.hasAttribute('data-writes'); } });
    setInterval(() => dry(performance.now()), out_1.EVERY);
}
/** Show demo brings a line over his head for its last page (src/run, word). Whoever talks or writes comes first. */ let top_ = '';
const tops = () => { const w = runs()?.word || (state_2.state.show === 'A' && runs()?.on ? runs()?.says : '') || '', a = ai()?.get(); if (!w && !top_)
    return; if (!a || a.paused || (a.state !== 'off' && !a.away)) {
    top_ = '';
    return;
} if (w ? words.whole !== w || html.hasAttribute('data-scan') !== scans(words.whole === w) : top_)
    say('', w); top_ = w; };
let wrote = false, came = '', his = '', felt = 0, feels = 0, heard = 0, told = '', hushed = '', moved = 0;
let calm = false;
function tells() {
    const a = ai()?.get();
    if (!a)
        return;
    const on = a.hears && a.state !== 'opens', gone = isGone(a);
    html.dataset.is = on ? 'on' : a.state === 'opens' ? 'opens' : 'off';
    const w = $('talk').querySelector('span');
    w.textContent = on && a.rests === 'call' ? 'On the phone' : on && a.rests === 'told' ? 'Talk to me' : on ? 'I\u2019m listening' : a.state === 'opens' && !wrote && !gone && !a.away ? 'One second' : 'Talk to me';
    $('talk').setAttribute('aria-label', on ? 'Stop listening' : 'Talk to me');
    html.toggleAttribute('data-paused', a.paused);
    $('pause').setAttribute('aria-label', a.paused ? 'Go on' : 'Pause');
    ball_1.ball.rests(a.paused && /* he's up: first he pushes the screen up with his own arms, then he stands still (swing's `done`); standing still they hung on as long as noodles */ state_2.state.show === 'A' && !state_2.state.moving); /* Pause is as if nobody were here: his last sentence goes too (TESTING, Dec 28, 10:49 PM); what he writes while it's paused is answered up there as ever */
    if (a.paused && !calm) {
        came = a.says ?? '';
        his = '';
        wrote = false;
        say();
    }
    calm = a.paused;
    ball_1.ball.is(a.state, () => ai()?.get().level ?? 0, () => ai()?.get().mic ?? 0);
    builds(!!a.busy && BUILDS.test(a.busy));
    ball_1.ball.works('builds' in html.dataset);
    {
        const q = a.rests ?? '';
        if (q !== hushed) {
            hushed = q;
            if (q === 'told')
                ball_1.ball.does('hush');
        }
    }
    // who writes reads the answer there. Who talks hears it, and nothing repeats what it says (he turned subtitles down)
    // his face goes with what he says and with what it says itself (src/face)
    if (a.he && a.he.n !== heard) {
        heard = a.he.n;
        ball_1.ball.he(a.he.text);
    }
    if (a.says !== told) {
        told = a.says;
        if (a.state !== 'off')
            ball_1.ball.says(told);
    }
    if (a.mood && a.mood.n !== felt) {
        felt = a.mood.n;
        ball_1.ball.feel(a.mood.is, a.mood.for);
    }
    {
        const m = ai()?.moved?.();
        if (m && m.n !== moved) {
            moved = m.n;
            ball_1.ball.moves(m.plan);
        }
    }
    /* VOICE's better head brings one word beside what it says next */ const own = a.face;
    if (own && own.n !== feels) {
        feels = own.n;
        if (own.is)
            ball_1.ball.feel(own.is);
    }
    /* on Pause nobody is there: nothing of the talk stands on the glass (TESTING 89), Go on brings it back */ if (a.paused) {
        light = false;
        say();
        return;
    }
    if (a.why === 'ear') {
        say('', 'One moment, my ears are just opening. I can\u2019t hear you yet.');
        return;
    }
    if (gone) {
        light = true;
        say(wrote ? his : '', runs()?.word || (dumb(a) ? (0, word_1.cantTalk)(a.away !== 'net' || a.state === 'off') : (0, word_1.word)()));
        return;
    }
    if (light) {
        light = false;
        (0, word_1.back)();
        say(wrote ? his : '');
    }
    if (wrote && !a.hears) {
        if (a.says && a.says !== came)
            say(his, a.says);
    }
    else if (a.hears) {
        wrote = false;
        if ((spoken || a.big) && a.says && (a.state === 'talks' ? a.says !== came || words.whole === a.says : /* done talking: the last whole sentence stays a moment, then what he asked */ words.whole === a.says))
            say('', a.says);
        else
            say();
    }
}
/** What changes something in his Kleegr, not what only shows it. Short ones still glow long enough to be seen. */ const BUILDS = /^(?:business|rule|list|customer|do|meeting|simple)$/;
let glows;
function builds(yes) { if (yes) {
    clearTimeout(glows);
    glows = undefined;
    html.dataset.builds = '';
}
else if ('builds' in html.dataset && !glows)
    glows = setTimeout(() => { glows = undefined; delete html.dataset.builds; ball_1.ball.works(false); }, 1800); }
let asked = false;
/** The line is away, or much too slow (src/strong/word.ts): a light word stands there, he moves, and it comes back by itself. */ let opensAt = 0, light = false, acts = 0;
const isGone = (a) => { const t = performance.now(); opensAt = a.state === 'opens' ? opensAt || t : 0; return here && !a.paused && a.why !== 'ear' && (!!a.away || (!!a.why && asked) || (!!opensAt && t - opensAt > word_1.SLOW)); };
/**
 * HE CAN'T ANSWER, AND HE STAYS A GOOD SHOW (NIGHT A10: the credit for the AI was used up at 1:30 AM, and whoever pressed Talk stood in front of "One second"). He says so in one light sentence, and after five seconds he shows Kleegr by himself, without his voice, a line under each thing, beginning with what the man wrote about.
 * Every press works as ever, and a finger in his Kleegr stops the showing. The AI is tried again quietly all the time (mind.ts, again): the moment it answers, he talks. Once for each time it goes away, and only for somebody who asked him something.
 */
let goneAt = 0, showed = false;
const dumb = (a) => !!a.away && (showed || !/^(?:net|ill)$/.test(a.away));
const helps = (a, gone, t) => {
    if (!gone || !a.away) {
        goneAt = 0;
        showed = false;
        return;
    }
    goneAt ||= t;
    const k = runs();
    if (showed || !asked || t - goneAt < word_1.SHOWS || t - Math.max(last, finger) < word_1.STILL || !k?.begin || k.on || big || html.hasAttribute('data-writes') || inside()?.klWhose?.his || /^(?:starting|on|saving)$/.test(records))
        return;
    /* only the internet is gone while a talk is on: the showing doesn't begin then (run, inTalk), so he pulls nothing up and says only what is so */ if (a.away === 'net' && a.state !== 'off') {
        showed = true;
        tells();
        return;
    }
    showed = true;
    film.off('he shows it without his voice');
    tries()?.note?.(`he can't talk (${a.away}): he shows it without his voice`); /* first he pulls it up, then the first word comes, as after a press on Show demo (V11). In that second he may have pressed something, or be able to talk again: then not now */
    const n = ++turns, goes = () => { if (n !== turns || inside()?.klWhose?.his || !ai()?.get().away || k.on) {
        showed = false;
        return;
    } k.begin?.(his ? { about: his } : {}); tells(); };
    if (pulls.starts('pulls'))
        setTimeout(goes, 1150);
    else
        goes();
};
setInterval(() => { const a = ai()?.get(); if (!a)
    return; const gone = isGone(a), t = performance.now(); helps(a, gone, t); if (gone || light)
    tells(); if (!gone || a.state === 'talks' || t - acts < 7000)
    return; const l = ['shrug', 'think', 'look', 'oops']; ball_1.ball.does(l[Math.floor(t / 7000) % l.length], false); acts = t; }, 500);
/** A PRESS BEFORE HIS KLEEGR STANDS THERE COUNTS (Chaim, Dec 28, 9:42 PM: three presses on Pause while the page loaded, and nothing). It shows at once and is handed on the moment the AI is there; the last press wins. */
let early = '';
const holds = (w) => { early = early === w ? '' : w; html.toggleAttribute('data-paused', early === 'pause'); ball_1.ball.rests(early === 'pause'); $('talk').querySelector('span').textContent = early === 'talk' ? 'One second' : 'Talk to me'; };
const hands = setInterval(() => { const a = ai(); if (!a?.pause)
    return; clearInterval(hands); const w = early; early = ''; if (w === 'pause') {
    a.pause(true);
    tries()?.note?.('paused, pressed while the page loaded');
} if (w === 'talk')
    talk(); tells(); }, 100);
/* the page took a newer version by itself while it was on Pause: it comes back on Pause */ try {
    if (sessionStorage.getItem('kl.paused')) {
        sessionStorage.removeItem('kl.paused');
        holds('pause');
    }
}
catch { /* then not */ }
/* it stands beside the field while he writes: a press must not move it away from under his finger */ $('talk').addEventListener('mousedown', (e) => e.preventDefault());
const talk = () => { cam_1.cam.hint('me'); begins(); asked = true; wrote = sent = false; $('words').blur(); field2(); const a = ai(); if (!a) {
    holds('talk');
    return;
} a.press(); };
/** VOICE: the line that stands beside him while nobody talks, for his first words when somebody presses or waves on it. Not a label of what the showing does right now, and not the end of the last talk. */ let stood_ = { w: '', at: -1e9 };
setInterval(() => { const a = ai()?.get(), w = words.whole.trim(), r = runs(); if (w && html.dataset.says === 'it' && a && a.state === 'off' && !a.paused && !a.away && w !== (a.says ?? '').trim() && w !== r?.says && (!(r?.idle && w === r.word) || w === r.dry))
    stood_ = { w, at: performance.now() };
else if ((!a || a.state === 'off') && (w || performance.now() - stood_.at > 2500))
    stood_ = { w: '', at: -1e9 }; }, 150);
Object.assign(window, { klStood: () => (performance.now() - stood_.at < 8000 /* the line to the AI needs a moment to open */ ? stood_.w : '') });
/* already as the finger comes down: the page stands there when the talk begins */ for (const id of ['talk', 'face', 'words'])
    $(id).addEventListener('pointerdown', () => begins(id === 'words'));
for (const id of ['talk', 'face'])
    $(id).addEventListener('click', () => state_2.state.brings('talk'));
$('words').addEventListener('focus', () => state_2.state.brings('write'));
$('talk').addEventListener('click', talk);
$('face').addEventListener('click', talk);
/** "Ask me anything about Kleegr" is what one presses first (a man of the team, four times, Dec 29, 2:11 PM): it begins like Talk to me, and for him who writes the field opens. While he talks it only stands there: a press must not end his talk. */ $('says').addEventListener('click', () => { const a = ai()?.get(); if (big || html.dataset.says || (a?.hears && a.state !== 'off' && !a.paused))
    return; tries()?.note?.('pressed the big line'); $(wrote ? 'words' : 'talk')[wrote ? 'focus' : 'click'](); });
/** START OVER (Chaim, Dec 28, 9:39 PM: "restart the whole chat as if no one was there before"): the talk is closed, everything of him is gone, the first page stands there and he waits for whoever comes. Whoever records goes on recording. */
const startsOver = (/** He asked for it in words, or somebody else stands here now (src/mind/tools/start_over.ts): he says hello as to somebody new. */ talks = false) => { turns++; /* the new man wrote: his sentence goes along, and his answers stand in letters like the last one's (TESTING 231) */ /* the new man wrote: his sentence goes along, and his answers stand in letters like the last one's (TESTING 231) */ const w = talks && wrote ? his : null; asks = false; film.off('starts over'); tries()?.note?.('starts over'); inside()?.klRun?.anew?.(); empties(/^(?:starting|on|saving)$/.test(records)); talked = false; here = false; delete html.dataset.here; ball_1.ball.leaves(); left = last = performance.now(); tells(); if (!talks)
    return; touched(); const from = performance.now(), iv = setInterval(() => { const a = ai()?.get(); if (a && a.state === 'off' && !a.paused) {
    clearInterval(iv);
    asked = true;
    if (w !== null) {
        wrote = true;
        his = w;
        came = a.says ?? '';
        say(w);
    }
    ai()?.press('anew');
}
else if (performance.now() - from > 5000)
    clearInterval(iv); }, 100); };
Object.assign(window, { klStartOver: startsOver });
$('again').addEventListener('click', () => startsOver());
/** Who presses "win big" or the code gets the page where he leaves his number, in his Kleegr. */ for (const id of ['win', 'code'])
    $(id).addEventListener('click', () => { if (big)
        return; touched(); tries()?.note?.('pressed win big'); inside()?.klHis?.('/free-demo'); });
/** What Pause has stopped, for going on: the demo, with his voice or without, or a talk. Nothing: the film was there, and it stays. */ let stopped = null;
$('pause').addEventListener('click', () => {
    turns++;
    const a = ai();
    if (!a) {
        touched();
        holds('pause');
        return;
    }
    const yes = !a.get().paused, k = runs(), talk = a.get().state !== 'off';
    tries()?.note?.(yes ? 'paused' : 'goes on');
    if (yes && k?.idle) { /* it stands still, and Go on = on from right there */
        stopped = null;
        a.pause(true);
        tells();
        return;
    }
    if (yes) {
        stopped = k?.on || talk || /* he was reading: Go on brings his page back */ reads() ? { demo: !!k?.on, talk } : null;
        if (stopped)
            touched();
        a.pause(true);
        tells();
        return;
    }
    const w = stopped;
    stopped = null;
    if (!w) {
        here = asks = false;
        delete html.dataset.here;
        a.pause(false);
        tells();
        return;
    }
    touched();
    if (w.demo && !w.talk) {
        shows();
        tells();
        return;
    }
    a.pause(false);
    tells();
    if (w.demo) {
        const from = performance.now(), iv = setInterval(() => { const g = ai()?.get(); if (g && !g.paused && g.state !== 'opens') {
            clearInterval(iv);
            if (!runs()?.on)
                runs()?.begin?.();
        }
        else if (performance.now() - from > 6000)
            clearInterval(iv); }, 80);
    }
});
$('write').addEventListener('submit', (e) => { e.preventDefault(); const i = $('words'), w = i.value.trim(); if (!w)
    return; begins(true); i.value = ''; if (mouse) {
    sent = true;
    typed = performance.now();
}
else
    i.blur(); asked = wrote = true; his = w; came = ai()?.get().says ?? ''; field2(); say(w); ai()?.write(w); });
for (const n of ['focus', 'pointerdown'])
    $('words').addEventListener(n, () => { sent = false; typed = performance.now(); field2(); }); /* every letter is a sign of him */
$('words').addEventListener('input', () => { sent = false; last = typed = performance.now(); });
$('words').addEventListener('blur', () => setTimeout(field2, 60)); /* the field stays where it is until the press on the arrow is over */
$('write').querySelector('button').addEventListener('mousedown', (e) => e.preventDefault());
(() => { const b = [...document.querySelectorAll('#beams b')]; let s = 0; const step = (t) => { requestAnimationFrame(step); if (html.dataset.is !== 'on')
    return; const a = ai()?.get(); s += (Math.max(a?.mic ?? 0, a?.level ?? 0) - s) * 0.3; b.forEach((x, i) => { x.style.transform = `scaleY(${(0.16 + s * (0.5 + 0.4 * Math.sin(t / 110 + i * 1.7))).toFixed(3)})`; }); }; requestAnimationFrame(step); })();
/* ── a phone: small it's the whole glass. The first tap makes the page big, two fingers make it small again ── */
const grow = (x) => { big = true; at = x; place(); }, shrink = () => { big = false; place(); };
$('opens').addEventListener('click', (e) => { touched(); grow((e.clientX + mid.scrollLeft) / innerWidth); });
const two = (e) => { if (big && e.touches.length >= 2) {
    e.preventDefault();
    shrink();
} };
addEventListener('touchstart', two, { passive: false });
/* ── his Kleegr ── */
const looks = (e, x, y, keeps = false) => { if (e.isTrusted || window.klTest) {
    if (keeps || film.shown) { /* THE FILM IS THE NORMAL PICTURE (Chaim, Dec 28, 11:48 PM: "By default I see the video unless I press 'Show Demo' or 'Talk to Me'"): a press on the glass leaves it where it is */
        last = performance.now();
    }
    else
        touched();
} const f = stands(); ball_1.ball.sees((x - f.x) / (innerWidth * 0.4), (y - (room.at.low + f.y)) / (innerHeight * 0.28), e.isTrusted || !!window.klTest); };
/** What is shown on his Kleegr, and what opens there: the AI looks and leans over, and its light goes there. */
let stood = '', taps = 0, aims = 0, saw = '', showsNow = false;
const winBox = () => { const c = $('win').getBoundingClientRect(); return { x: c.left + c.width * 0.3, y: c.top, w: c.width * 0.4, h: c.height, r: 8 }; };
const codeBox = () => { const c = $('code').getBoundingClientRect(); const off = Math.max(18, c.height * 0.16); /* over it, not on it: his finger lay on the corner a phone looks for first, and then nobody can scan it (EYES) */ /* over it, not on it: his finger lay on the corner a phone looks for first, and then nobody can scan it (EYES) */ return { x: c.left, y: c.top - off, w: c.width, h: c.height + off, r: 8 }; };
const hisHand = () => {
    { /* his shadow goes where he goes */
        const x = Math.round((ball_1.ball.hands?.slides.x ?? 0) * stands().r), f = $('floor').style, t = x ? `translateX(${x}px)` : '';
        if (f.transform !== t)
            f.transform = t;
    }
    const w = inside(), b = frame.getBoundingClientRect(), z = room.z, s = big || /* he's writing: no arm across his field */ html.hasAttribute('data-writes') && !sent ? null : ai()?.shows?.() ?? null;
    if (!w)
        return;
    showsNow = !!s;
    const top = room.at.mid, end = top + room.mid, y = s ? Math.max(top + 6, b.top + s.y * z) : 0, y2 = s ? Math.min(end - 6, b.top + (s.y + s.h) * z) : 0, /* scrolled away to the side is away too: his arm went out of the glass after it */ x_ = s ? Math.max(b.left + 6, b.left + s.x * z) : 0, x2 = s ? Math.min(b.right - 6, b.left + (s.x + s.w) * z) : 0; /* in the leap, and while he asks somebody over, both his hands are his own */
    ball_1.ball.shows(/* "Scan the code.": he turns to it and points at it (STRONGER, Dec 29, 8:43 AM) */ inside()?.klRun?.code && !swings.moving && !first.asks ? (nears.looks(null), inside()?.klRun?.free === 'win' ? winBox() : codeBox()) : nears.looks(swings.moving || first.asks ? null : s && y2 - y > 8 && x2 - x_ > 8 ? { x: x_, y, w: x2 - x_, h: y2 - y, r: s.r * z } : first.points() ? { ...first.points(), r: 20 } : null));
    { /* his arm is down again: he stands below and looks at it (one place for words, frame, finger and eyes: klRun.at) */
        const g = big || swings.moving || inside()?.klRun?.code ? null : inside()?.klRun?.at;
        if (g && !g.arm)
            ball_1.ball.regards({ x: b.left + (g.x + g.w / 2) * z, y: b.top + (g.y + g.h / 2) * z });
    }
    if (s && s.aims !== aims) {
        aims = s.aims;
        ball_1.ball.aims();
    }
    if (s && s.taps !== taps) {
        taps = s.taps;
        ball_1.ball.taps();
    }
    const writes = html.hasAttribute('data-writes') && !sent, l = s || big ? null : ai()?.get().look ?? null, k = l ? `${l.x.toFixed(2)} ${l.y.toFixed(2)}` : '';
    if (k !== saw) {
        saw = k;
        if (l && !writes)
            ball_1.ball.opens({ x: b.left + l.x * b.width, y: Math.min(end - 6, Math.max(top + 6, b.top + l.y * b.height)) });
    }
    const p = w.klPath?.() ?? '';
    if (p !== stood) {
        const first = !stood;
        stood = p;
        if (!first && !writes && performance.now() - last > 700)
            ball_1.ball.opens({ x: innerWidth / 2, y: top + room.mid * 0.4 });
    }
};
setInterval(hisHand, 90);
Object.assign(window, { klThere: () => (big ? null : ball_1.ball.there()), klCarry: (g) => { if (!g || big || swings.moving || first.asks || covered()) {
        ball_1.ball.carries(null);
        return;
    } const b = frame.getBoundingClientRect(), z = room.z; ball_1.ball.carries({ x: b.left + g.x * z, y: b.top + g.y * z, w: g.w * z, h: g.h * z }); }, klHand: (/** The page goes with his hand, which lies there on it (canvas/near.ts, drags); null: he lets go. */ g) => { if (g === undefined) {
        hisHand();
        return;
    } if (!g || big) {
        ball_1.ball.grabs(null);
        return;
    } const b = frame.getBoundingClientRect(); ball_1.ball.grabs({ x: b.left + g.x * room.z, y: Math.max(room.at.mid + 20, b.top + g.y * room.z) }); } });
/**
 * HE PULLS THE SCREEN UP AND LETS IT DOWN (Chaim, Dec 28, 11:32 PM; src/stage/pull.ts): up when he begins to show or build something, down when it's talk again, and a small one for fun while nobody is there.
 */
let own = -1e9;
const pulls = (0, pull_1.pull)({ base: () => base, stands: () => { lands = true; try {
        place();
    }
    finally {
        lands = false;
    } }, ball: { acts: (n, p) => ball_1.ball.acts(n, p), plays: (ms) => ball_1.ball.plays(ms), next: (f) => ball_1.ball.next(f), lifts: (r) => { room = r; $('low').style.setProperty('--pull', `${r.low - parseFloat($('low').style.height)}px`); ball_1.ball.lifts(spot(), (0, room_1.handsOf)(r)); } }, mid, box: $('room'), frame, shelf: $('shelf'), hangs: ['pause', 'again', 'talk', 'write'].map((x) => document.getElementById(x)).filter((x) => !!x), looks: hisHand, note: (w) => tries()?.note?.(w), sees: () => { const a = ai()?.get(), run = !!inside()?.klRun?.on, t = performance.now(); /* the film comes, on Pause or because he left: the window goes down to the film's own size first, whoever pulled it up and whoever touched it. It stayed up, and the film stood in the lower two thirds of it (VISION V12, Dec 29) */ /* the film comes, on Pause or because he left: the window goes down to the film's own size first, whoever pulled it up and whoever touched it. It stayed up, and the film stood in the lower two thirds of it (VISION V12, Dec 29) */ const comes = pulls.up && (!here || !!a?.paused); return { here: here || first.busy || (a?.state ?? 'off') !== 'off', still: big || swings.moving || html.hasAttribute('data-writes') || up !== 0 || (!comes && (!!a?.paused || /* his finger is in his Kleegr: nothing of ours moves it */ !!inside()?.klWhose?.his || /* his tools lie big over it */ html.hasAttribute('data-tools') || a?.rests === 'call')), low: comes || !here || html.hasAttribute('data-asks') || film.on, run: here && !a?.paused && (run || !!inside()?.klRun?.waits), shows: run || showsNow || !!a?.busy || t - (ball_1.ball.opened ?? -1e9) < 1500, finger: comes ? Infinity : t - own }; } });
/** The change between A and B (swing.ts). */ const swings = (0, swing_1.swing)({ room: (x) => (0, room_1.roomOf)(innerWidth, innerHeight, big, x), stands: () => { lands = true; try {
        place();
    }
    finally {
        lands = false;
    } }, mid, low: $('low'), ball: { lifts: (s, h) => ball_1.ball.lifts(s, h), next: (f) => ball_1.ball.next(f), acts: (n, p) => ball_1.ball.acts(n, p), hangs: (p) => ball_1.ball.hangs(p), plays: (ms) => ball_1.ball.plays(ms) }, looks: hisHand, falls: (dt) => nears.falls(dt), done: (is) => { if (is === 'A' && ai()?.get().paused)
        ball_1.ball.rests(true); }, free: () => !pulls.moving, note: (w) => tries()?.note?.(w) });
/** In A he goes up to what happens (comes.ts). */ const covered = () => { try {
    return !!frame.contentDocument?.querySelector('body > .tu');
}
catch {
    return false;
} };
const nears = (0, comes_1.comes)({ home: spot, covered, wide: () => ({ W: innerWidth, lies: innerWidth > innerHeight, edge: room.at.mid + room.mid, walk: (0, room_1.handsOf)(room).walk }), free: () => room.show === 'A' && /* on a phone he'd stand behind the words and the buttons. Standing he stays at the bottom, on his feet, and only his arm goes up (Chaim, Dec 29, 10:36 AM: "By default he's going to stay at the bottom") */ room.kind === 'wide' && !swings.moving && !state_2.state.paused, lifts: (s) => ball_1.ball.lifts(s, (0, room_1.handsOf)(room)), next: (f) => ball_1.ball.next(f), shade: $('floor') });
/* his light and his shadow on the edge, and the edge gives under him (one.ts, LOOKS) */ (0, one_1.one)({ room: () => room, body: () => ball_1.ball.hands, mid, shelf: $('shelf'), off: () => big || swings.moving }); /* the arrow from "win big" to the code */
(0, row_1.row)($('win'), $('code'));
/** "It doesn't show me anywhere that it's for me and that I can also work on it" (Chaim, Dec 27, 8:58 AM). He stands there, nobody talks, and he never pressed anything in his Kleegr: the robot looks there and its light presses something in the menu, without a word. Twice in a visit at most. */
let pressed = false, hints = 0, still = 0;
setInterval(() => { const a = ai()?.get(), t = performance.now(); if (!here) {
    pressed = false;
    hints = 0;
    still = t;
    return;
} if (!a || film.shown || a.paused || a.level > 0.04 || a.mic > 0.35 || /^(?:talks|thinks|opens)$/.test(a.state) || a.busy || t - last < 2500 || writing()) {
    still = t;
    return;
} if (!pressed && !big && !tests && hints < 2 && t - still > 6500 && inside()?.klHint?.()) {
    hints++;
    still = t + 9000;
} }, 400);
addEventListener('pointerdown', (e) => { const on = e.target; /* the small play and pause on the film is no wish to talk */ /* the small play and pause on the film is no wish to talk */ if (on?.closest?.('#reel-plays,#demo'))
    return; /* a press on the film itself: it goes on, and "Show demo" stands on it */ /* a press on the film itself: it goes on, and "Show demo" stands on it */ const keeps = !!on?.closest?.('#reel') && film.shown; if (keeps && uncovers())
    return; if (keeps)
    tries()?.note?.('pressed the film'); looks(e, e.clientX, e.clientY, keeps); }, { capture: true, passive: true });
/**
 * IT'S HIS TO PRESS (his wish of Dec 27: "It doesn't show me anywhere that it's for me and that I can also work on it"; the night's row W9). His first finger in his Kleegr in a visit, also in the middle of the showing: this one line stands over the robot's head for four seconds. Never while they talk, on Pause, or over words that stand there already: then with his next touch.
 */
const YOURS = 'Okay, you can take over.';
let toldYours = false, yoursTo = 0;
const yoursMay = () => { const a = ai()?.get(); return !!a && !a.paused && !light && !big && !film.shown && !runs()?.word && (a.state === 'off' || !!a.away) && !html.hasAttribute('data-writes') && /* the page for his number: there it's about that, and he may be typing it */ !/^\/free-demo\b/.test(inside()?.klPath?.() ?? ''); };
const yours = () => { if (toldYours || words.whole || html.dataset.says || !yoursMay())
    return; toldYours = true; yoursTo = performance.now() + 4000; say('', YOURS); tries()?.note?.('over his head: it is yours, press anything'); };
setInterval(() => { if (!here)
    toldYours = false; if (!yoursTo)
    return; if (words.whole !== YOURS) {
    yoursTo = 0;
    return;
} if (performance.now() > yoursTo || !yoursMay()) {
    yoursTo = 0;
    say();
} }, 150);
/** He types there, or moves the page with his finger or the wheel: he works in it as much as with a press, and the robot yawned at a man in the middle of his typing (VISION V13, Dec 29). Only what he does himself, never our own hands. */
let worked = -1e9;
const works = (e) => { if (!e.isTrusted && !window.klTest)
    return; const t = performance.now(); finger = own = t; pressed = true; if (t - worked < 900)
    return; worked = t; if (film.shown)
    last = t;
else
    touched(); const q = e.target?.getBoundingClientRect?.(), b = frame.getBoundingClientRect(), f = stands(); if (q)
    ball_1.ball.sees((b.left + (q.left + Math.min(q.width, 900) / 2) * room.z - f.x) / (innerWidth * 0.4), (b.top + (q.top + Math.min(q.height, 300) / 2) * room.z - room.at.low - f.y) / (innerHeight * 0.28), true); glad(); };
/** What he did worked, his Kleegr says so with a green tick (ui/Modal.tsx, Told): the robot is glad with him. */
const glad = (0, glads_1.glads)({ doc: () => inside()?.document, off: () => !!runs()?.on || !!ai()?.get().paused, glad: () => ball_1.ball.worked() });
/** While a finger lies on the glass it doesn't move under it, or the press is lost (pull.ts). Off it only after the press itself has come. */
const steady = (w) => { w.addEventListener('pointerdown', () => pulls.holds(), { capture: true, passive: true }); for (const n of ['pointerup', 'pointercancel'])
    w.addEventListener(n, () => setTimeout(pulls.goes, 40), { capture: true, passive: true }); };
steady(window);
frame.addEventListener('load', () => {
    const w = inside();
    if (!w || !w.document)
        return;
    steady(w);
    w.addEventListener('pointerdown', (e) => { if (e.isTrusted || window.klTest) {
        pressed = true;
        own = performance.now();
    } cam_1.cam.hint('page'); finger = performance.now(); const b = frame.getBoundingClientRect(); const film_ = film.shown; looks(e, b.left + e.clientX * room.z, b.top + e.clientY * room.z); glad(); if ((e.isTrusted || window.klTest) && !film_)
        yours(); }, { capture: true, passive: true });
    for (const n of ['pointerup', 'pointercancel'])
        w.addEventListener(n, () => setTimeout(() => { lifted_ = performance.now(); }, 120), { capture: true, passive: true });
    for (const n of ['input', 'keydown', 'wheel', 'touchmove'])
        w.addEventListener(n, works, { capture: true, passive: true });
    w.addEventListener('touchstart', two, { passive: false, capture: true });
    w.addEventListener('focusin', later);
    w.addEventListener('focusout', later);
    const t = setInterval(() => { const a = w.klAi; if (!a)
        return; clearInterval(t); a.on(tells); tells(); }, 60);
});
document.addEventListener('contextmenu', (e) => e.preventDefault());
if (room_1.OVER)
    document.body.append($('sign')); /* the three letters stay where they belong, in the corner on top */
$('logo').src = kleegr_logo_svg_1.default;
$('code').src = kleegr_card_code_svg_1.default;
place();
ball_1.ball.mount($('ball'));
ball_1.ball.place(spot(), (0, room_1.handsOf)(room));
addEventListener('resize', place);
void document.fonts?.ready.then(fits);
frame.src = `/show-next/k.html${location.search}`;
/** What he runs his business with, as cards beside the robot; they go into Kleegr (src/stack, N14). */
tools = (0, cards_1.cards)({ room: () => room, inside, logo: kleegr_logo_svg_1.default, off: () => big || film.shown, at: () => { const s = ai()?.shows?.(), b = frame.getBoundingClientRect(); return s ? { x: b.left + s.x * room.z, y: b.top + s.y * room.z, w: s.w * room.z, h: s.h * room.z } : null; } });
/** How the camera stands, in the log of his visit: nobody could say why the robot didn't look at his finger (Dec 28, 3:49 PM). Only when something changes in it, and once for each visitor. */
let eyed = '';
setInterval(() => { if (!here) {
    eyed = '';
    return;
} cam_1.cam.now((h) => { const w = h.open ? `open${h.level ? `, step ${h.level}` : ''}, ${cam_1.cam.gaze() ? 'it sees somebody' : 'it sees nobody'}` : h.no ? `not open: not allowed or no camera (${h.why || 'none'})` : `not open (${h.why || 'the browser asks, or it was never asked'})`; if (w !== eyed) {
    eyed = w;
    tries()?.note?.(`camera ${w}`);
} }); }, 4000);
/** Where he looks, into the shared record: read there the very second somebody asks (src/moment). His Kleegr may begin anew, then once more. */ let fed = null;
setInterval(() => { const m = inside()?.klMoment; if (!m || m === fed)
    return; fed = m; m.feeds('now', 'camera', () => { const l = cam_1.cam.looks; return { looks: where_1.PLACE[l.at], looksFor: l.at ? (performance.now() - l.since) / 1000 : 0 }; }); }, 700);
/** The first ten seconds with somebody new (arrives.ts). */ const first = (0, arrives_1.arrives)({ low: () => room.show === 'A', on: (f) => cam_1.cam.on(f), gaze: () => cam_1.cam.gaze(), ball: { greets: () => ball_1.ball.greets(), acts: (n, p) => ball_1.ball.acts(n, p), moves: (p) => ball_1.ball.moves(p) }, pull: (k) => pulls.starts(k), note: (w) => tries()?.note?.(w), quiet: () => { const a = ai()?.get(); return !big && !document.hidden && !here && (a?.state ?? 'off') === 'off' && !a?.paused && !inside()?.klWhose?.his && !html.hasAttribute('data-writes') && ( /* what the showing says is not his own word */room.show === 'A' || !html.dataset.says || !!inside()?.klRun?.idle) && !swings.moving && (!inside()?.klRun?.on || !!inside()?.klRun?.idle); }, sign: () => null });
ball_1.ball.reads((0, clear_1.clear)({ frame, z: () => room.z, own: () => [$('says'), $('talk'), $('write'), document.querySelector('.over>.card')] })); // his long arm goes between the words
/** The one thing that counts, big and plain beside him, so his Kleegr stays whole (Chaim, Dec 29, 10:29 AM): holds.ts. */ let hold_ = null;
const rect = (id) => { const e = document.getElementById(id), b = e?.getBoundingClientRect(); return b && b.width > 4 && b.height > 4 && getComputedStyle(e).visibility !== 'hidden' ? { x: b.left, y: b.top, w: b.width, h: b.height } : null; };
const held = (0, holds_1.holds)({ into: () => /* the layer of his arms hangs beside #ball, not in the row (it was looked for in #low, so the card never stood anywhere) */ document.querySelector('#ball+.over,.over'), wants: () => { const k = runs(); return k?.on ? k.holds ?? null : hold_; }, can: () => !big && !pulls.moving && !swings.moving && !ai()?.get().paused && !html.hasAttribute('data-writes'), him: () => spot(), strip: () => { const b = $('low').getBoundingClientRect(); return { x: 0, y: room.at.low, w: innerWidth, h: room.low || b.height }; }, kept: () => { const c = room.card; return c ? { ...c, y: room.at.low + c.y } : null; }, taken: () => ['says', 'talk', 'write', 'pause', 'again', 'sign'].map(rect).filter((x) => !!x), other: () => document.querySelector('#aicall:not([data-goes])') ? rect('aicall') : null, frame: () => { const f = frame.getBoundingClientRect(); return { x: f.left, y: f.top, z: room.z }; }, unit: () => Math.min(innerWidth / 1080, innerHeight / 1420), hand: { holds: (p) => ball_1.ball.holdsUp(p), has: (c) => ball_1.ball.has(c), sees: (p) => ball_1.ball.after(p) } });
/** The man plays with Kleegr himself: he watches from up there, his cheek in his hand (Chaim, Dec 29, 11:13 AM). */ let letsAt = 0, doneN = 0;
setInterval(() => { const a = ai()?.get(), t = performance.now(), on = state_2.state.show === 'B' && !big && !swings.moving && !pulls.moving && (!!inside()?.klWhose?.his || /* he only looks at it for a while */ letsAt > 0) && !runs()?.on && (a?.state ?? 'off') === 'off' && !a?.paused && !html.hasAttribute('data-writes'); if (!on)
    letsAt = 0;
else
    letsAt ||= t; /* first "Okay, you can take over", with both hands */ /* first "Okay, you can take over", with both hands */ ball_1.ball.lets(on && t - letsAt > 1900); const n = inside()?.klDone ?? 0; if (n > doneN)
    ball_1.ball.done(); doneN = n; }, 150);
ball_1.ball.held(held.moves);
setInterval(held.tick, 100);
Object.assign(window, { klHolds: (c) => { hold_ = c ?? null; }, /** src/run/puts.ts: he lets go of the card and it flies into Kleegr, there in Kleegr's own pixels. */ klPuts: { has: () => held.has, flies: (to) => held.flies(() => { const x = to(); if (!x)
            return x; const b = frame.getBoundingClientRect(), z = room.z; return { x: b.left + x.left * z, y: b.top + x.top * z, w: x.width * z, h: x.height * z }; }) } });
(0, lives_1.lives)(ball_1.ball, () => inside()); // his body goes with his words and with what happens
(0, joins_1.joins)(ball_1.ball, { above: () => { const f = $('face').getBoundingClientRect(), m = mid.getBoundingClientRect(); return f.top + f.bottom < m.top + m.bottom; }, here: () => here, state: () => { const a = ai()?.get(); return !a ? 'off' : a.paused ? 'thinks' : a.state; }, note: (w) => tries()?.note?.(w), sees: (w) => ai()?.sees?.(w), looks: (p) => !!ai()?.looks?.(p), happened: (text) => { inside()?.klMoment?.happened({ kind: 'sign', by: 'he', text }); }, asleep: () => !!ai()?.get().paused, meets: (how) => {
        if (document.hidden)
            return;
        const a = ai(), hello = () => ai()?.someone?.(how, () => { begins(false, /* he says hello, and the film stays till somebody answers or presses */ film.shown); asked = false; wrote = false; });
        if (!a)
            return;
        if (!a.get().paused) {
            if (!big && document.activeElement !== $('words'))
                hello();
            return;
        }
        // on Pause: only a wave wakes him, and they go on where they were. Whoever just stands there changes nothing (Chaim, Dec 28, 11:28 PM)
        if (how !== 'waves')
            return;
        tries()?.note?.('a wave woke him');
        if (big)
            shrink();
        const w = stopped;
        stopped = null;
        if (w)
            touched();
        a.pause(false);
        tells();
        const from = performance.now(), iv = setInterval(() => { const n = ai()?.get(); if (n && !n.paused && n.state !== 'opens') {
            clearInterval(iv);
            hello();
        }
        else if (performance.now() - from > 6000)
            clearInterval(iv); }, 80);
    }, talks: () => { const a = ai()?.get(); return !!a && !a.paused && /^(?:listens|thinks|talks)$/.test(a.state); } });
(0, stays_1.stays)({ frame, src: frame.src, stands: () => !!inside()?.klGo, nobody: () => !here && performance.now() > under && records === 'off' && (ai()?.get().state ?? 'off') === 'off', still: () => { if (records !== 'off')
        return false; const a = ai()?.get(), quiet = performance.now() - last; return (!here && (a?.state ?? 'off') === 'off') || quiet > 120_000 || (!!a?.paused && quiet > 15_000); }, watched: () => { const k = inside()?.klRun; return !!k?.on && !!k.idle && !k.turns; } });
tries()?.version('The show page: his Kleegr in the middle');
Object.assign(window, { klSight: () => cam_1.cam.track(), klStage: { swings, get room() { return room; }, pull: (is) => pulls.starts(is), first: (b) => first.comes(b), get big() { return big; }, grow, shrink, ball: ball_1.ball, say } });
/* a recording by LOG's part (log.js), when one runs: nothing moves by itself meanwhile. No button for it on the glass any more (Chaim, Dec 28, 11:48 PM: "The record button, you can remove") */ tries()?.record?.listen((s) => { records = /^(?:starting|on|saving)$/.test(s) ? s : 'off'; });

},
"src/stage/keys.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.open = void 0;
const TEXT = 'textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=reset]):not([type=range]):not([type=file]):not([type=color]):not([type=image]):not([type=hidden])', EDITS = '[contenteditable]:not([contenteditable=false])';
const now = () => performance.now(), fieldOf = (e) => (e instanceof Element ? e.closest(TEXT) ?? e.closest(EDITS) : null);
/** What stood in the field's own inputmode; it is kept shut as long as it's in here. */ const shut = new Map();
/** The field he writes in; the one before, and when the cursor left it. */ let mine = null, last = null, leftAt = -1e9;
/** His last finger, and his last key. */ let tap = { x: -1e4, y: -1e4, at: -1e9, on: null }, keyAt = -1e9;
/** Kept shut so often, opened so often. */ const count = { shut: 0, open: 0 };
let by = '';
/** The keyboard stays away from it. */ function keep(e) { if (shut.has(e))
    return; for (const x of shut.keys())
    if (!x.isConnected)
        shut.delete(x); shut.set(e, e.getAttribute('inputmode')); e.setAttribute('inputmode', 'none'); count.shut++; }
/** It's his: as it was. */ function free(e) { if (shut.has(e)) {
    const was = shut.get(e);
    if (was === null)
        e.removeAttribute('inputmode');
    else
        e.setAttribute('inputmode', was);
    shut.delete(e);
} if (mine !== e) {
    count.open++;
    by = e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.tagName.toLowerCase();
} mine = e; }
/** What looks like a field and only opens one ("Search", "Type a message"): his finger on that means the field that comes. */ const SAYS = /^\W*(?:search|find|type|write|reply|add (?:a |an )?(?:comment|note|message))\b/i;
const asks = (e) => { const b = e?.closest('button,[role=button],[role=search],[role=searchbox],[role=textbox],[role=combobox],a'); if (!b)
    return false; const w = (b.getAttribute('aria-label') || b.getAttribute('placeholder') || b.textContent || '').trim(); return w.length < 60 && SAYS.test(w); };
/** His finger was just on it, or a finger's width beside it (finger.ts), or on its label, or on what opens it. */
function meant(e) {
    if (now() - tap.at > 1200)
        return false;
    if (tap.on && (e.contains(tap.on) || tap.on.closest('label')?.control === e))
        return true;
    const r = e.getBoundingClientRect(), far = 18;
    if (r.width > 0 && tap.x > r.left - far && tap.x < r.right + far && tap.y > r.top - far && tap.y < r.bottom + far)
        return true;
    return asks(tap.on);
}
/** He is writing: the next field after Enter, or his box again after he pressed Send. */ const goesOn = (e) => mine === e || (now() - keyAt < 900 && (!!mine || now() - leftAt < 900)) || (last === e && now() - leftAt < 1500 && now() - tap.at < 1500);
/** He writes to the robot at this moment, on the glass around his Kleegr: the cursor stays with him, or his keyboard shuts in the middle of a word. */
const elsewhere = () => { try {
    if (window.parent === window)
        return false;
    const e = window.parent.document.activeElement;
    return !!e && e.matches(TEXT) && e.inputMode !== 'none';
}
catch {
    return false;
} };
/** The page's cursor "is" in it then: what listens for coming and going hears both. */ let as = null;
const goes = (to) => { const was = as; as = to; if (was && was !== to && was.isConnected)
    was.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: to })); if (to && was !== to)
    to.dispatchEvent(new FocusEvent('focusin', { bubbles: true, relatedTarget: was })); };
function begins() {
    const P = HTMLElement.prototype, focus = P.focus, blur = P.blur;
    P.focus = function (o) {
        if (this.matches(TEXT) || this.matches(EDITS)) {
            if (goesOn(this) || meant(this))
                free(this);
            else {
                if (!this.isContentEditable && elsewhere()) {
                    goes(this);
                    return;
                }
                keep(this);
            }
        }
        if (as)
            goes(null);
        focus.call(this, o);
    };
    P.blur = function () { if (as === this) {
        goes(null);
        return;
    } blur.call(this); };
    const finger = (e) => { if (!e.isTrusted)
        return; undo = null; tap = { x: e.clientX, y: e.clientY, at: now(), on: e.target instanceof Element ? e.target : null }; const f = fieldOf(e.target) ?? tap.on?.closest('label')?.control ?? null; if (!f)
        return; const kept = shut.has(f), before = mine; free(f); undo = () => { if (document.activeElement === before)
        mine = before;
    else
        mine = null; if (kept)
        keep(f); }; };
    let undo = null;
    addEventListener('pointerdown', finger, true);
    addEventListener('pointerup', (e) => { if (e.isTrusted && now() - tap.at > 300)
        tap = { ...tap, at: now() }; /* a slow finger */ }, true);
    /* he only pushed the page along with his finger on a field: that was no press */ addEventListener('pointercancel', (e) => { if (e.isTrusted)
        undo?.(); undo = null; tap = { ...tap, at: -1e9 }; }, true);
    addEventListener('click', (e) => { if (e.isTrusted)
        undo = null; }, true);
    addEventListener('keydown', (e) => { if (e.isTrusted)
        keyAt = now(); }, true);
    addEventListener('input', (e) => { if (e.isTrusted && fieldOf(e.target) === mine)
        keyAt = now(); }, true);
    /* any other way in: a label the page pressed, the browser itself */ addEventListener('focusin', (e) => { const f = fieldOf(e.target); if (!f || f === as || shut.has(f))
        return; if (goesOn(f) || meant(f))
        free(f);
    else
        keep(f); }, true);
    addEventListener('focusout', (e) => { if (mine && fieldOf(e.target) === mine) {
        last = mine;
        leftAt = now();
        mine = null;
    } }, true);
    /* it shows by itself again, and his cursor still stands in a field from before: the keyboard goes */ new MutationObserver(() => { if (document.documentElement.dataset.shown === undefined)
        return; const f = fieldOf(document.activeElement); if (f && f === mine && now() - keyAt > 2500 && now() - tap.at > 2500) {
        blur.call(f);
        mine = null;
    } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-shown'] });
}
/** On a real tablet the only proof is the window itself: it gets lower when the keyboard comes. Came it and no finger of his was on a field, the record of his try says so (LOG reads it). Only the glass around his Kleegr knows its height. */
function tells() {
    const v = window.visualViewport;
    if (!v || window.parent !== window)
        return;
    let up = false;
    const his = () => { if (mine)
        return true; for (let i = 0; i < window.frames.length; i++)
        try {
            if (window.frames[i].klKeys?.his)
                return true;
        }
        catch { /* not ours */ } return false; };
    v.addEventListener('resize', () => { const is = v.scale < 1.05 && v.height < innerHeight - 120; if (is === up)
        return; up = is; window.klTry?.note?.(!up ? 'the keyboard is shut' : his() ? 'the keyboard is open, his own finger' : 'THE KEYBOARD CAME WITHOUT HIS FINGER'); });
}
/**
 * NOTHING MOVES UP FOR A KEYBOARD THAT ISN'T THERE (ORDERS, Dec 29, 10:41 AM: he called a customer, the cursor went into "Say something", and Kleegr stood in its upper half with grey under it). The browser brings a field into sight by pushing whatever is around it, also what is made never to scroll: the page itself, and the frames of it. Lists and windows that do scroll keep their place.
 */
function stands() {
    const back = (e) => { const r = document.scrollingElement; if (r && (r.scrollTop || r.scrollLeft) && getComputedStyle(document.documentElement).overflowY === 'hidden')
        r.scrollTo({ top: 0, left: 0, behavior: 'instant' }); for (let p = e?.parentElement ?? null; p && p !== document.documentElement; p = p.parentElement)
        if ((p.scrollTop || p.scrollLeft) && p.clientHeight > innerHeight * 0.4) {
            const c = getComputedStyle(p); /* a board is pushed sideways by his finger: that stays */
            if (p.scrollTop && /hidden|clip/.test(c.overflowY))
                p.scrollTop = 0;
            if (p.scrollLeft && /hidden|clip/.test(c.overflowX))
                p.scrollLeft = 0;
        } };
    addEventListener('focusin', (e) => { const f = e.target instanceof Element ? e.target : null; for (const ms of [0, 120, 450])
        setTimeout(() => back(f), ms); }, true);
    document.addEventListener('scroll', (e) => { if (e.target === document)
        back(null); }, { passive: true });
}
/** Would a tablet have its keyboard open right now? The field, or null. */ const open = () => { const f = fieldOf(document.activeElement); return f && !f.readOnly && !f.disabled && f.getAttribute('inputmode') !== 'none' ? f : null; };
exports.open = open;
if (typeof window !== 'undefined' && typeof HTMLElement !== 'undefined' && !('klKeys' in window)) {
    Object.defineProperty(window, 'klKeys', { value: { get open() { return !!(0, exports.open)(); }, get by() { return by; }, /** The field he pressed himself. */ get his() { return !!mine; }, count, /** Opened without his finger: has to stay 0. */ wrong: 0 } });
    begins();
    stands();
    tells();
    const q = (() => { try {
        return `${location.search}${window.parent !== window ? window.parent.location.search : ''}`;
    }
    catch {
        return location.search;
    } })();
    if (/[?&]test\b/.test(q)) {
        const k = window.klKeys;
        let line = null;
        setInterval(() => {
            const f = (0, exports.open)();
            if (f && f !== mine) {
                if (f.dataset.klWrong === undefined) {
                    f.dataset.klWrong = '';
                    k.wrong++;
                    by = `${f.getAttribute('aria-label') || f.getAttribute('placeholder') || f.tagName}, NOBODY PRESSED IT`;
                }
            }
            if (!/[?&]keys\b/.test(q) || !document.body)
                return;
            if (!line?.isConnected) {
                line = document.createElement('p');
                line.style.cssText = 'position:fixed;left:8px;top:8px;z-index:2147483647;margin:0;padding:4px 10px;border-radius:8px;background:#111;color:#fff;font:600 15px/1.3 system-ui;pointer-events:none';
                document.body.append(line);
            }
            const w = `${window.parent === window ? 'Glass' : 'Kleegr'}: ${f ? `KEYBOARD OPEN (${by})` : 'keyboard shut'}. Kept shut ${count.shut}, opened by a finger ${count.open}, wrong ${k.wrong}`;
            if (line.textContent !== w)
                line.textContent = w;
        }, 150);
    }
}

},
"src/stage/stage.css":function(exports,req,module){const e=document.createElement('style');e.textContent="@font-face{font-family:Inter;font-weight:500;font-display:block;src:url(./assets/Inter-Medium.ttf) format('truetype')}\n@font-face{font-family:Inter;font-weight:700;font-display:block;src:url(./assets/Inter-Bold.ttf) format('truetype')}\n@font-face{font-family:Caveat;font-weight:400 700;font-display:block;src:url(./assets/Caveat.woff2) format('woff2')}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\nhtml,body{margin:0;height:100%;overflow:hidden;background:#fff;overscroll-behavior:none;touch-action:manipulation;font-family:Inter,system-ui,sans-serif;color:#1d1535;-webkit-user-select:none;user-select:none}\nbutton,input{font:inherit;color:inherit;margin:0;border:0;padding:0;background:none}button{cursor:pointer}\n#top,#mid,#low{position:absolute;left:0;width:100%;overflow:hidden}\n#top{top:0;background:#fff}#top img{position:absolute;display:block}#sign{position:absolute;font:600 27px/1 Arial,\"Noto Sans Hebrew\",sans-serif;color:#4a4467}\n/* by hand and a little crooked, right beside the code, as it stood there from Dec 25 to 27 */\n#win{position:absolute;margin:0;font-family:Caveat,cursive;font-weight:700;letter-spacing:-.01em;line-height:1;color:#8c26f2;white-space:nowrap;transform:translateY(-54%) rotate(-3deg)}\n/* the middle: only his Kleegr. A phone's finger moves it when it's big */\n#mid{background:#f9fafb}#mid[data-big]{overflow:auto hidden;scrollbar-width:none;overscroll-behavior:contain}#mid[data-big]::-webkit-scrollbar{display:none}\n/* while he pulls it up or down: what is below its lower edge is cut here */ #shelf{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}#shelf>#mid{pointer-events:auto}#room{position:relative;overflow:hidden}#kleegr{position:absolute;left:0;top:0;border:0;transform-origin:0 0;background:#f9fafb}\n#opens{position:absolute;inset:0;width:100%;height:100%;display:none}html[data-kind=phone] #mid:not([data-big]) #opens{display:block}\n/* the AI: a quiet room of light, it stands in the middle of it, in front of everything but the button and the field */\n#low{background:radial-gradient(ellipse calc(var(--r)*2.3) calc(var(--r)*.5) at var(--cx) 100%,#fff 0,#fff0 100%),radial-gradient(circle at var(--cx) var(--cy),#fff 0,#fffc calc(var(--r)*1.1),#fff0 calc(var(--r)*2.6)),linear-gradient(#f8f6ff,#ece5ff 70%,#dcd1ff);box-shadow:inset 0 1px 0 #e4dff3}#low>*{position:absolute;z-index:2}\n#ball{position:absolute;inset:0;z-index:1;pointer-events:none}#ball canvas{position:absolute;left:0;top:0;width:100%;height:100%}#face{border-radius:50%}\n#low>#floor{z-index:0;border-radius:50%;background:none;pointer-events:none}#bar,#glow,#says,#more{pointer-events:none}/* his shadow goes with him now: limbs.ts, Shade */\n#says{margin:0;display:flex;align-items:center;justify-content:center;text-align:center;pointer-events:none;font-weight:700;letter-spacing:-.016em;line-height:1.16;color:#170b33;text-wrap:balance;white-space:pre-wrap}#ask::after{content:' '}\nhtml[data-says=he] #line{display:none}html[data-says=it] #ask{display:none}\nhtml[data-side=split] #says{display:grid;grid-template-columns:1fr 1fr;column-gap:var(--gap);white-space:normal}html[data-side=split] #ask{display:block;text-align:right}html[data-side=split] #line{display:block;text-align:left}\nhtml[data-side=split]:not([data-says]) #says{align-items:end}html[data-side=split]:not([data-says]) #line{font-size:.59em;font-weight:500;letter-spacing:-.01em;line-height:1.9;color:#5b4f86}html[data-side=split][data-says] #says{font-weight:600}html[data-side=split][data-says=he] #line{visibility:hidden}\n#talk{display:flex;align-items:center;justify-content:center;gap:.5em;border-radius:999px;background:linear-gradient(#8458ff,#5f2fec);color:#fff;font-weight:700;letter-spacing:-.015em;white-space:nowrap;touch-action:manipulation}#talk:active{background:#5a2be0}#talk svg{width:.92em;height:.92em}\n#beams{display:none;align-items:center;gap:.14em;height:.95em}#beams b{width:.16em;height:100%;border-radius:1em;background:#fff;transform:scaleY(.16)}\nhtml[data-is=on] #talk{background:#0d8a68}html[data-is=on] #talk svg{display:none}html[data-is=on] #beams{display:flex}html[data-is=opens] #talk{background:#8a68f0}html[data-is=on]:not([data-side=split]) #talk{gap:.36em}html[data-is=on]:not([data-side=split]) #talk span{font-size:.88em}\n#write{display:flex;align-items:center;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 2px #dbd6ec}#write:focus-within{box-shadow:inset 0 0 0 3px #6a3cf5}#talk{box-shadow:inset 0 .05em 0 #ffffff4d,0 .28em .8em #5b2fe04d}#write{transition:left .2s,top .2s,width .2s;box-shadow:inset 0 0 0 2px #d5caf6,0 .28em .8em #5b34c826}html[data-kind=phone][data-writes]:not([data-lean]) #talk{visibility:hidden}\n#words{flex:1;min-width:0;height:100%;outline:0;font-weight:500;letter-spacing:-.01em;-webkit-user-select:text;user-select:text}#words::placeholder{color:#746d8a;opacity:1}\n#write button{display:grid;place-items:center;border-radius:50%;background:#e9e5f5;color:#6f6787;flex:none}#write button svg{width:42%;height:42%}#write:has(#words:not(:placeholder-shown)) button{background:#6a3cf5;color:#fff}\n/* where there's little room beside it, the field looks like the button's brother until somebody writes: then it's wide, with the arrow */\n#write .pen{display:none;width:1.05em;height:1.05em;flex:none;color:#6a3cf5}html:not([data-side=split]):not([data-writes]) #write{justify-content:center;gap:.42em;padding:0!important}html:not([data-side=split]):not([data-writes]) #write .pen{display:block}html:not([data-side=split]):not([data-writes]) #write button{display:none}html:not([data-side=split]):not([data-writes]) #words{flex:none;width:5.35em;font-weight:700;letter-spacing:-.02em}html:not([data-side=split]):not([data-writes]) #words::placeholder{color:#3a2d63}\n/* on the phone, the page big: one row with the button stays */\nhtml[data-big] #ball,html[data-big] .over,html[data-big] #face,html[data-big] #floor,html[data-big] #says,html[data-big] #write{display:none}html[data-big] #top,html[data-big] #sign{display:none}\n#more{display:none;position:absolute;left:0;right:0;margin:0;text-align:center;font-weight:600;letter-spacing:-.01em;line-height:1.3;color:#4a3c7c;white-space:nowrap;pointer-events:none}html[data-more]:not([data-says]) #more{display:block}html[data-more]:not([data-says]) #says{align-items:flex-start;box-sizing:border-box;padding-top:var(--pad)}\n\n/* while it builds something in his Kleegr, a soft light goes around the screen (Chaim, Dec 27, 3:27 PM). Over the edge only, nothing on the page is covered */\n@property --around{syntax:'<angle>';inherits:false;initial-value:0deg}@keyframes around{to{--around:360deg}}\n#glow{position:absolute;inset:0;z-index:3;pointer-events:none;opacity:0;transition:opacity .5s}#glow::before,#glow::after{content:'';position:absolute;inset:0;padding:var(--edge);background:conic-gradient(from var(--around),#6a3cf5,#b26bff 14%,#4db2ff 30%,#6a3cf5 48%,#d44dff 64%,#4db2ff 82%,#6a3cf5);-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:around 2.6s linear infinite paused}\n#glow::after{padding:0;opacity:.6;-webkit-mask:linear-gradient(90deg,#000,#0000 calc(var(--edge)*6),#0000 calc(100% - var(--edge)*6),#000),linear-gradient(#000,#0000 calc(var(--edge)*6),#0000 calc(100% - var(--edge)*6),#000);mask:linear-gradient(90deg,#000,#0000 calc(var(--edge)*6),#0000 calc(100% - var(--edge)*6),#000),linear-gradient(#000,#0000 calc(var(--edge)*6),#0000 calc(100% - var(--edge)*6),#000);mask-composite:add}html[data-builds] #glow{opacity:1}html[data-builds] #glow::before,html[data-builds] #glow::after{animation-play-state:running}\n\n/* two small ones at the bottom left, for him and not for his visitors: pause and record (Chaim, Dec 28, 1:58 PM) */\n.small{display:grid;place-items:center;border-radius:999px;background:#fff;color:#6a3cf5;box-shadow:inset 0 0 0 2px #d9d2f0,0 .1em .7em #5b34c814;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.small[hidden]{display:none}.small:active{background:#efe9ff}.small svg{width:48%;height:48%;grid-area:1/1}\n/* a finger finds them easily: they take presses a little beside them too */ .small::before{content:'';position:absolute;inset:-14%}\n#pause .b{display:none}html[data-paused] #pause .a{display:none}html[data-paused] #pause .b{display:block}html[data-paused] #pause{background:#6a3cf5;color:#fff;box-shadow:0 .1em .7em #5b34c833}\nhtml[data-paused] #talk{background:#8a68f0}html[data-paused] #beams b{transform:scaleY(.16)!important}html[data-big] .small{display:none}\n\n/* HE STANDS ON TOP (Chaim, Dec 28, 9:14 PM): the camera sits over the glass, so who looks up looks at him and who looks down reads the page. room.ts, OVER */\nhtml[data-over] #low{box-shadow:inset 0 -1px 0 #e4dff3}html[data-over][data-big] #low{box-shadow:inset 0 1px 0 #e4dff3}html[data-over] #top{background:linear-gradient(#fff,#f1ecff);box-shadow:inset 0 1px 0 #e6e0f6}html[data-over] #sign{z-index:3;pointer-events:none}\n#floor{transition:transform .12s linear}\n\n/* ── HE LEANS ON KLEEGR (Chaim, Dec 28, 10:01 PM: \"Number 2\"): one room of light from top to bottom, his Kleegr a card in it, everything one presses or scans in one row at the bottom. html[data-lean] is set by main.ts where he does; --u is one thousand-eightieth of the glass. LOOKS ── */\nhtml[data-lean] body{background:linear-gradient(#f9f7ff,#eee8ff 46%,#ded3ff)}html[data-lean] #low,html[data-lean] #top{background:none;box-shadow:none;overflow:visible}html[data-lean] #top{z-index:1}\n/* light behind him; it fades out before the edge, or one sees where his part ends */\nhtml[data-lean] #low::before{transform:translateY(var(--pull,0px));content:'';position:absolute;inset:0;background:radial-gradient(circle at var(--cx) var(--cy),#fff 0,#fffc calc(var(--r)*1.1),#fff0 calc(var(--r)*2.7));-webkit-mask:linear-gradient(#000 55%,#0000);mask:linear-gradient(#000 55%,#0000)}\nhtml[data-lean] #mid{border-radius:calc(var(--u)*20);box-shadow:0 0 0 calc(var(--u)*7) #fff,0 0 0 calc(var(--u)*8.5) #cfc3f7,/* a board that stands out: its shadow is over before the white part begins */0 calc(var(--u)*12) calc(var(--u)*20) calc(var(--u)*4) #3d1f9a4d,0 calc(var(--u)*4) calc(var(--u)*44) calc(var(--u)*6) #4a2bb033}html[data-lean] #glow{border-radius:inherit}\n#bar{display:none}html[data-lean] #bar{display:block;position:absolute;border-radius:calc(var(--u)*30);background:#fff;box-shadow:0 0 0 1.5px #d9cff8,0 calc(var(--u)*12) calc(var(--u)*34) #4a2bb02e}\nhtml[data-lean] .small{color:#7a5cf0;box-shadow:inset 0 0 0 1.5px #d9d0f6}html[data-lean] .small svg{width:44%;height:44%}html[data-lean][data-paused] #pause{color:#fff;box-shadow:0 .1em .7em #5b34c833}\nhtml[data-lean] #write{background:#f7f4ff}html[data-lean] #write:focus-within{background:#fff}\n/* who writes has the field right under his hands, over the page's upper edge: no keyboard of a tablet covers it there and nothing moves up. The row at the bottom stays */ html[data-lean][data-writes] #write{z-index:5;background:#fff;box-shadow:inset 0 0 0 3px #6a3cf5,0 calc(var(--u)*14) calc(var(--u)*40) #3d1f9a52}\n/* what one sees of him takes a finger, no more */ html[data-lean] #face{border-radius:50% 50% 0 0/64% 64% 0 0}html[data-lean] #top{pointer-events:none}#win,#code{pointer-events:auto;cursor:pointer}\n/* nothing of him ever lies over the small two, in no pose: his arm goes behind them */ html[data-lean] #low>.small{z-index:5;background:#fff}html[data-lean][data-paused] #low>#pause{background:#6a3cf5}\nhtml[data-lean] #talk::after,html[data-lean] #write::after{content:'';position:absolute;inset:0;border-radius:inherit;box-shadow:0 0 0 .1em #8a5cffb3,0 0 1.3em .2em #8a5cff80;font-size:var(--sign,1em);opacity:0;pointer-events:none}html[data-lean][data-asks] #talk::after,html[data-lean][data-asks]:not([data-writes]) #write::after{animation:breathes 3.6s ease-in-out infinite}html[data-lean][data-asks] #write::after{animation-delay:1.8s!important}\n@keyframes breathes{0%,100%{opacity:0}50%{opacity:1}}@media (prefers-reduced-motion:reduce){html[data-lean][data-asks] #talk::after{animation:none;opacity:.6}}\n/* TALK TO ME is its twin, up there beside him, and the row at the bottom is clean: logo, win big, code (Chaim, Dec 28, 11:28 PM) */\nhtml[data-lean] #talk{position:absolute;z-index:5;flex-direction:column;gap:.4em;border-radius:calc(var(--u)*30);background:#fff;color:#4a24c9;letter-spacing:-.01em;box-shadow:inset 0 0 0 1.5px #d9d0f6,0 .3em .9em #5b34c826;transition:background-color .3s}\nhtml[data-lean] #talk svg{width:2.4em;height:2.4em;padding:.56em;border-radius:50%;background:linear-gradient(#8458ff,#5f2fec);color:#fff;flex:none}html[data-lean] #talk:active{filter:brightness(.92)}\nhtml[data-lean][data-side=split] #talk,html[data-lean][data-kind=phone] #talk{flex-direction:row;border-radius:999px}html[data-lean][data-side=split] #talk svg,html[data-lean][data-kind=phone] #talk svg{width:1.5em;height:1.5em;padding:.33em}\nhtml[data-lean][data-is=on] #talk{background:#0d8a68;color:#fff;box-shadow:0 .3em 1em #0d8a6859}html[data-lean][data-is=on] #talk #beams{height:2em}html[data-lean][data-side=split] #talk #beams,html[data-lean][data-kind=phone] #talk #beams{height:1.05em}html[data-lean][data-is=opens] #talk{background:#8a68f0;color:#fff}html[data-lean][data-is=on] #talk span{font-size:1em}\n/* WRITE TO ME, the other of the pair: the same card; a press opens the wide field over the page's edge */\n#write .name{display:none}html[data-lean]:not([data-writes]) #write{z-index:5;flex-direction:column;gap:.4em;border-radius:calc(var(--u)*30);background:#fff;color:#4a24c9;font-size:var(--sign)!important;font-weight:700;letter-spacing:-.01em;white-space:nowrap;box-shadow:inset 0 0 0 1.5px #d9d0f6,0 .3em .9em #5b34c826;padding:0!important;justify-content:center;transition:none}html[data-lean]:not([data-writes]) #write .name{display:block;pointer-events:none}html[data-lean]:not([data-writes]) #write .pen{display:block;width:2.4em;height:2.4em;padding:.56em;border-radius:50%;background:linear-gradient(#8458ff,#5f2fec);color:#fff}html[data-lean]:not([data-writes]) #write button{display:none}\nhtml[data-lean][data-side=split]:not([data-writes]) #write,html[data-lean][data-kind=phone]:not([data-writes]) #write{flex-direction:row;border-radius:999px}html[data-lean][data-side=split]:not([data-writes]) #write .pen,html[data-lean][data-kind=phone]:not([data-writes]) #write .pen{width:1.5em;height:1.5em;padding:.33em}\nhtml[data-lean]:not([data-writes]) #words{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;border-radius:inherit}\n\n/* NOBODY THERE: his Kleegr is the biggest and stands on top, he small under it, his line in a bubble at his left (Chaim, Dec 29, 7:34 AM). room.ts, under */\nhtml[data-under] #face{border-radius:50%}/* his light ends softly over the white row, not like cut with a knife */html[data-under] #low::before{-webkit-mask:linear-gradient(#000 62%,#0000 97%);mask:linear-gradient(#000 62%,#0000 97%);background:radial-gradient(circle at var(--cx) var(--cy),#fff 0,#fffb calc(var(--r)*1.3),#fff0 calc(var(--r)*3))}\nhtml[data-lean][data-kind=tall] #says{box-sizing:border-box;padding:0 .5em;border-radius:calc(var(--u)*30);background:#fff;box-shadow:inset 0 0 0 1.5px #d9d0f6,0 calc(var(--u)*8) calc(var(--u)*24) #4a2bb01f;text-wrap:balance}/* the sign's corner points down at him; nobody there, he stands on it */html[data-lean][data-kind=tall]:not([data-under]) #low::after{content:'';position:absolute;z-index:2;left:calc(var(--cx) - var(--u)*17);top:calc(var(--sb) - var(--u)*17);width:calc(var(--u)*32);height:calc(var(--u)*32);background:#fff;border:solid #d9d0f6;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);border-radius:0 0 calc(var(--u)*5) 0;clip-path:polygon(100% 0,100% 100%,0 100%)}\n/* over his line, where he is on the page */ html[data-under][data-more]:not([data-says]) #more{display:none}html[data-under][data-kind=tall][data-place] #more{display:block;line-height:1.1;text-align:center;font-weight:700;color:#6a3cf5;overflow:hidden;text-overflow:ellipsis}html[data-under][data-more]:not([data-says]) #says{align-items:center;padding-top:0}/* three lines don't lie on the page's name */html[data-lean][data-under][data-kind=tall][data-place] #says{padding-top:calc(var(--pad) + .1em);padding-bottom:.14em}\n/* \"Scan the code.\": two lines at the left, his arm goes down at the right */ html[data-under][data-kind=tall][data-scan] #says{padding:0 32% 0 0!important;white-space:normal}html[data-under][data-kind=tall][data-win] #says{padding:0 54% 0 0!important}\n/* somebody there: the same bubble, his hello and the small line under it */ html[data-lean][data-kind=tall]:not([data-under]):not([data-says]) #says{display:block;padding-top:var(--pad)}html[data-lean][data-kind=tall]:not([data-under]):not([data-says]) #ask{font-size:.86em}\n/* WHAT HE HOLDS UP BESIDE HIMSELF (holds.ts): one big plain card, two lines, and his thumb over its near edge */ .over>.card{position:absolute;left:0;top:0;z-index:3;display:flex;flex-direction:column;align-items:flex-start;gap:.1em;padding:.4em .62em .46em;border-radius:.42em;background:#fff;box-shadow:inset 0 0 0 1.5px #d9d0f6,0 .16em .5em #4a2bb033,0 .02em .08em #4a2bb026;white-space:nowrap;pointer-events:none;will-change:transform,opacity}.over>.card>b{font-weight:800;letter-spacing:-.025em;line-height:1.12;color:#170b33}.over>.card>span{font-size:.56em;font-weight:600;letter-spacing:-.01em;line-height:1.25;color:#5b4f86}.over>.card>i{position:absolute;left:-.1em;top:61%;width:.52em;height:.25em;border-radius:.2em;background:linear-gradient(#fff,#ece6ff);box-shadow:0 0 0 1.6px #7257d8;transform:rotate(-14deg)}.over>.card[data-narrow]>span{white-space:normal;text-wrap:balance;width:min-content;min-width:100%}.over>.card[data-side='-1']>i{left:auto;right:-.1em;transform:rotate(14deg)}\n/* his hello is something one presses (main.ts); what he says himself isn't, nor while he hears */ html:not([data-says]):not([data-is=on]) #says{pointer-events:auto;cursor:pointer}\n/* lying, he writes: Talk to me makes room, only its sign stays */ html[data-lean][data-side=split][data-writes] #talk span{display:none}html[data-lean][data-side=split][data-writes] #talk{gap:0;padding:0}\n";document.head.append(e)
},
"src/assets/kleegr-logo.svg":function(exports,req,module){exports.default="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNjU4LjgzNTIwNSA1NDciIHJvbGU9ImltZyIgYXJpYS1sYWJlbD0iS2xlZWdyIj4KICA8dGl0bGU+S2xlZWdyPC90aXRsZT4KICA8ZGVmcz4KICAgIDxsaW5lYXJHcmFkaWVudCBpZD0ia2xlZWdyR3JhZCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjAiPgogICAgICA8c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiM4YjNkZjAiLz4KICAgICAgPHN0b3Agb2Zmc2V0PSIwLjQ1IiBzdG9wLWNvbG9yPSIjNzQ3MGRlIi8+CiAgICAgIDxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzRhOTNkNiIvPgogICAgPC9saW5lYXJHcmFkaWVudD4KICA8L2RlZnM+CjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKC0yNC4wMDAwMDAsNTcxLjAwMDAwMCkgc2NhbGUoMC4xMDAwMDAsLTAuMTAwMDAwKSIKZmlsbD0idXJsKCNrbGVlZ3JHcmFkKSIgc3Ryb2tlPSJub25lIj4KPHBhdGggZD0iTTI0MCAzNTgwIGwwIC0yMTMwIDM5NSAwIDM5NSAwIDAgNzUwIGMwIDY0MyAyIDc1MCAxNCA3NTAgOCAwIDI5NQotMzM3IDYzOCAtNzUwIGw2MjMgLTc1MCA1MDggMCBjMzE3IDAgNTA3IDQgNTA1IDkgLTEgNiAtMzI0IDM2NiAtNzE2IDgwMgpsLTcxNCA3OTIgMzUgMzYgYzI1IDI2IDEwMTIgMTEyMiAxMjUwIDEzODkgbDIwIDIyIC00ODQgMCAtNDg1IDAgLTU4MiAtNjcwCmMtMzIwIC0zNjkgLTU4OSAtNjcwIC01OTcgLTY3MCAtMTMgMCAtMTUgMTU3IC0xNSAxMjc1IGwwIDEyNzUgLTM5NSAwIC0zOTUgMAowIC0yMTMweiIvPgo8cGF0aCBkPSJNMzcyMiAzNTgzIGwzIC0yMTI4IDM5OCAtMyAzOTcgLTIgMCAyMTMwIDAgMjEzMCAtNDAwIDAgLTQwMCAwIDIKLTIxMjd6Ii8+CjxwYXRoIGQ9Ik02MTY4IDQ0ODkgYy01ODEgLTU2IC05OTEgLTM2OCAtMTE1OCAtODc5IC05NyAtMjk3IC0xMTcgLTcxNiAtNTAKLTEwNzMgMTEwIC01ODMgNDg2IC05NTEgMTA4MSAtMTA1OSAxMjEgLTIyIDE0MSAtMjMgODU5IC0yMyBsNzM1IDAgMCAzMDUgMAozMDUgLTY4NSA1IGMtNjYxIDYgLTY4OCA3IC03NjIgMjcgLTc5IDIzIC0xNjEgNjAgLTIxMSA5NyAtNDIgMzEgLTk2IDEwOAotMTE3IDE2OSAtMTUgNDIgLTYwIDI2OSAtNjAgMzAxIDAgMyAyNzIgNiA2MDUgNiBsNjA1IDAgLTIgMzA4IC0zIDMwNyAtNjAyIDMKYy00NzIgMiAtNjAzIDUgLTYwMyAxNSAwIDYgNyA1MyAxNSAxMDIgMjcgMTY2IDcwIDI1OSAxNTggMzQzIDYwIDU2IDExMCA4NAoxOTQgMTA5IDUxIDE1IDE0MCAxOCA3NjMgMjIgbDcwNSA2IDAgMzA1IDAgMzA1IC02OTAgMSBjLTM3OSAxIC03MjkgLTIgLTc3NwotN3oiLz4KPHBhdGggZD0iTTc4NjAgNDE5MSBsMCAtMzEwIDcwMyAtNCBjNzcyIC00IDc1NCAtMiA4NzUgLTY3IDEzNyAtNzMgMjIzIC0yMzEKMjQ3IC00NTIgbDcgLTY4IC02MDEgMCAtNjAxIDAgMCAtMzEwIDAgLTMxMCA2MDAgMCA2MDAgMCAwIC0yMiBjMCAtMTMgLTExCi04MCAtMjQgLTE1MCAtMzggLTIwMCAtOTggLTI5MCAtMjQzIC0zNTkgLTEzMSAtNjIgLTEzMSAtNjIgLTg4MCAtNjYgbC02ODMKLTQgMCAtMzEwIDAgLTMxMCA3NDMgNCBjNzAzIDQgNzQ4IDUgODUzIDI1IDY2MiAxMjYgMTAzNCA1NDkgMTEwNSAxMjU2IDE3CjE3MCA3IDQ3NyAtMjEgNjM2IC01NSAzMjEgLTE4NyA1ODMgLTM4NiA3NjkgLTE4MyAxNzEgLTQwNiAyNzggLTY5OCAzMzMgLTEwNQoyMCAtMTUwIDIxIC04NTMgMjUgbC03NDMgNCAwIC0zMTB6Ii8+CjxwYXRoIGQ9Ik0xMjEyMSA0NDg5IGMtMzQ4IC0zNyAtNjI1IC0xNTcgLTg0MSAtMzY1IC0yMjEgLTIxMyAtMzQ3IC01MDAgLTM4OQotODg2IC0xNiAtMTQ0IC0xMyAtNDI3IDUgLTU3MCA0OCAtMzc0IDE3MiAtNjQwIDM5NiAtODUzIDE5MSAtMTgxIDQxMyAtMjg1CjcyOCAtMzQxIDgwIC0xNSAxODcgLTE4IDY3OSAtMjEgbDU4NCAtNSAtNiAtMTA2IGMtNyAtMTE0IC0zMyAtMjM2IC02NiAtMjk5Ci0yMSAtNDMgLTkyIC0xMTMgLTEzOCAtMTM2IC0xNiAtOCAtNTUgLTIzIC04OCAtMzMgLTU0IC0xNiAtMTI4IC0xOCAtNzc3IC0yMQpsLTcxOCAtNCAwIC0zMDUgMCAtMzA0IDc5MyAwIGM0NzEgMCA4MjAgNCA4NjIgMTAgNDk0IDcxIDgxNiAzOTIgOTEyIDkxMCAxNgo4OCAxOCAyMjAgMjAgMTcxOCBsNCAxNjIyIC05MzggLTEgYy01MTYgLTEgLTk3NiAtNiAtMTAyMiAtMTB6IG0xMTU5IC0xNTE1CmwwIC04NzUgLTQ4MiAzIGMtNTM2IDQgLTUzMiA0IC02NzggNzUgLTExMyA1NCAtMjMzIDE3OCAtMjk0IDMwNCAtODQgMTc2Ci0xMTggMzg4IC05OCA2MTMgMTUgMTU0IDQxIDI1NyA5OCAzNzQgOTUgMTk3IDI4NiAzNDEgNDk0IDM3MSAzMCA1IDI1OSA5IDUwOAoxMCBsNDUyIDEgMCAtODc2eiIvPgo8cGF0aCBkPSJNMTQ1NjAgMjk3NSBsMCAtMTUyNSAzOTggMiAzOTcgMyAzIDExOTggMiAxMTk4IDIzMyAtMyBjMjIwIC0zIDIzNAotNCAyNzcgLTI2IDEzNyAtNzEgMTcwIC0xNTYgMTcwIC00MzUgbDAgLTE0NyAzOTMgMiAzOTIgMyAzIDI2NSBjMyAyODcgLTUKMzU4IC01NCA0ODcgLTg2IDIzMSAtMjgzIDQwMSAtNTQ5IDQ3NSAtNzkgMjIgLTg4IDIyIC04NzIgMjYgbC03OTMgMyAwIC0xNTI2eiIvPgo8cGF0aCBkPSJNNzY1NyAzMzgwIGMtNzQgLTEzIC0xNzEgLTYzIC0yMjUgLTExNyAtMTk1IC0xOTUgLTE0MyAtNTI4IDEwMQotNjQ4IDE3OCAtODggMzYwIC01NiA0OTAgODUgNzkgODQgMTAyIDE0NyAxMDIgMjc1IDAgMTI3IC0yNCAxOTEgLTEwMCAyNzMKLTY0IDcwIC0xMzEgMTA4IC0yMjIgMTI3IC03NSAxNiAtNzcgMTYgLTE0NiA1eiIvPgo8L2c+Cjwvc3ZnPgo=";Object.defineProperty(exports,'__esModule',{value:true})
},
"src/assets/kleegr-card-code.svg":function(exports,req,module){exports.default="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzMyAzMyI+PHBhdGggZmlsbD0iIzhlMjhmMCIgZD0iTTkgMEgxMFYxSDExVjBIMTRWMUgxM1YySDlWM0g4VjFIOXpNMTcgMEgyMlYxSDE5VjJIMThWMUgxN3pNMTcgMVYySDE4VjNIMTVWNUgxNlY2SDE1VjdIMTRWNkgxM1Y3SDEyVjVIMTNWM0gxNFYySDE2VjF6TTIzIDBIMjRWMUgyNVYySDI0VjNIMjVWNUgyNFY0SDIyVjVIMjFWOEgyMFY2SDE5VjhIMThWOUgxNlYxMEgxM1YxMUgxNFYxMkgxM1YxM0gxMFYxNEgxMlYxNUgxMVYxNkgxMFYxNUg5VjEzSDhWMTFIOVYxMkgxMlYxMEgxMVY5SDlWN0gxMFY4SDEyVjlIMTVWOEgxNlY2SDE3VjdIMThWNUgyMFY0SDE5VjNIMjBWMkgyMVYzSDIzek0xMSAzSDEyVjRIMTF6TTExIDRWNUgxMFY2SDlWNHpNMTYgNEgxN1Y1SDE2ek0xMCA2SDExVjdIMTB6TTkgNlY3SDhWNnpNMjIgNkgyM1Y3SDIyek0yMyA3SDI0VjZIMjVWOEgyNFYxMUgyNVYxMkgyNlYxM0gyN1YxMkgyNlYxMUgyN1YxMEgyNlY5SDI4VjEwSDI5VjlIMzBWOEgzMlY5SDMxVjEwSDMwVjEzSDI5VjExSDI4VjE2SDI3VjE4SDI1VjE2SDIzVjE3SDI0VjE4SDIzVjE5SDIyVjE4SDIwVjE3SDE5VjE2SDE4VjE4SDE3VjE5SDE2VjE3SDE3VjE2SDE1VjE1SDE4VjE0SDE2VjEzSDE4VjExSDE5VjE1SDI2VjE0SDI0VjEzSDIzVjEySDIyVjExSDIxVjEwSDIzek0xOSA4SDIwVjlIMjFWMTBIMThWOUgxOXpNMjEgOEgyMlY5SDIxek0xIDhINFYxMUgyVjEwSDF6TTUgOEg3VjlINlYxMEg3VjExSDZWMTJINVYxM0g2VjE0SDdWMTNIOFYxNUg1VjE0SDRWMTVIM1YxNEgwVjEzSDFWMTFIMlYxM0gzVjEySDRWMTFINXpNNyA5SDlWMTBIN3pNMzIgOUgzM1YxMkgzMVYxMUgzMnpNMSAxMFYxMUgwVjEwek0xMSAxMFYxMUgxMFYxMHpNMTYgMTBIMThWMTFIMTZ6TTI2IDEwVjExSDI1VjEwek02IDEySDdWMTNINnpNMTQgMTJIMTZWMTNIMTR6TTIyIDEyVjEzSDIxVjEyek0xMyAxM0gxNFYxNEgxNVYxNUgxNFYxNkgxM3pNMzAgMTNIMzJWMTRIMzFWMTZIMjlWMTRIMzB6TTggMTVIOVYxN0g2VjE2SDh6TTEgMTVIMlYxNkgzVjE3SDF6TTExIDE2SDEzVjE3SDEyVjE4SDEwVjE3SDExek0yOCAxNkgyOVYxN0gzMFYxOEgyOVYyMEgzMVYxOUgzMFYxOEgzMlYxOUgzM1YyMEgzMlYyMUgzMVYyMkgyOVYyMUgyOFYxOUgyN1YxOEgyOHpNMyAxN0g0VjE4SDN6TTEzIDE3SDE0VjE5SDEzek0xMCAxOFYyMEg5VjE4ek0xOCAxOEgxOVYxOUgxOHpNMzIgMTdIMzNWMThIMzJ6TTEgMThIMlYxOUgxek02IDE4SDdWMTlINnpNNyAxOUg4VjIwSDlWMjFIMTBWMjBIMTFWMTlIMTJWMjFIMTFWMjJIOVYyM0g2VjI0SDhWMjVINFYyNEg1VjIzSDNWMjJINFYyMUg1VjE5SDZWMjBIN3pNMTkgMTlIMjBWMjBIMTl6TTIzIDE5SDI0VjIwSDI1VjIxSDIzek0yMiAxOVYyMEgyMVYxOXpNMjAgMjBIMjFWMjFIMjB6TTE5IDIwVjIxSDE4VjIySDE5VjIzSDE4VjI0SDE3VjIwek0yNSAxOUgyNlYyMEgyNXpNMyAyMEg0VjIxSDN6TTcgMjFINlYyMkg3ek0xMiAyMUgxM1YyMkgxMnpNMjEgMjFIMjJWMjJIMjF6TTMyIDIxSDMzVjI0SDMyVjI2SDMxVjIySDMyek0wIDIxSDJWMjJIMHpNMTEgMjJIMTJWMjRIMTNWMjVIMTFWMjRIOVYyM0gxMXpNMTMgMjJIMTRWMjNIMTN6TTIyIDIySDI1VjI0SDI3VjIzSDI4VjIySDI5VjIzSDMwVjI2SDI5VjI3SDMzVjI4SDMyVjI5SDMzVjMwSDMxVjI5SDMwVjI4SDI5VjI5SDI4VjMxSDI5VjMySDMwVjMzSDI4VjMySDI3VjMxSDI1VjMySDI0VjMwSDI3VjI5SDIzVjI4SDIxVjI3SDIyVjI2SDIzVjI1SDI0VjI0SDIzVjIzSDIyek0yNiAyMUgyN1YyM0gyNnpNMTUgMjJIMTZWMjNIMTV6TTE5IDIzSDIwVjI0SDE5ek0xIDIzSDJWMjRIMXpNMiAyNEgzVjI1SDJ6TTEgMjRWMjVIMFYyNHpNMTggMjRIMTlWMjVIMTh6TTE3IDI0VjI1SDE1VjI0ek0yMyAyNFYyNUgyMlYyNHpNOCAyNUgxMFYyNkgxMlYyN0gxM1YyOEgxMlYyOUgxMFYzMUg5VjMySDhWMjlIOVYyOEg4VjI3SDlWMjZIOHpNMTMgMjVIMTRWMjZIMTN6TTE3IDI1SDE4VjI2SDE3ek0xOSAyNUgyMVYyNkgyMFYyOEgxOFYyN0gxOXpNMjUgMjVWMjhIMjhWMjV6TTE0IDI2SDE1VjI4SDE2VjMySDE0VjMxSDE1VjMwSDEzVjMxSDEyVjI5SDE0ek0xNyAyNlYyN0gxNlYyNnpNMTEgMjdIMTBWMjhIMTF6TTI2IDI2SDI3VjI3SDI2ek0xOCAyOFYzMEgxOVYyOUgyMFYyOEgyMVYzMEgyMFYzMkgxOVYzMUgxOFYzMkgxOVYzM0gxN1YyOHpNMzEgMzBWMzFIMzBWMzB6TTEwIDMxSDExVjMySDEyVjMzSDEwek0yMiAzMEgyM1YzMkgyMnpNMjAgMzJIMjJWMzNIMjB6TTIzIDMySDI0VjMzSDIzek0yNSAzMkgyN1YzM0gyNXpNMzIgMzFIMzNWMzJIMzJ6Ii8+PHBhdGggZmlsbD0iIzYyYWFkOCIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNMiAwaDNhMiAyIDAgMCAxIDIgMnYzYTIgMiAwIDAgMSAtMiAyaC0zYTIgMiAwIDAgMSAtMiAtMnYtM2EyIDIgMCAwIDEgMiAtMnpNMi4yNSAxYTEuMjUgMS4yNSAwIDAgMCAtMS4yNSAxLjI1djIuNWExLjI1IDEuMjUgMCAwIDAgMS4yNSAxLjI1aDIuNWExLjI1IDEuMjUgMCAwIDAgMS4yNSAtMS4yNXYtMi41YTEuMjUgMS4yNSAwIDAgMCAtMS4yNSAtMS4yNXpNMy41IDJhMS41IDEuNSAwIDAgMSAwIDNhMS41IDEuNSAwIDAgMSAwIC0zek0yOCAwaDNhMiAyIDAgMCAxIDIgMnYzYTIgMiAwIDAgMSAtMiAyaC0zYTIgMiAwIDAgMSAtMiAtMnYtM2EyIDIgMCAwIDEgMiAtMnpNMjguMjUgMWExLjI1IDEuMjUgMCAwIDAgLTEuMjUgMS4yNXYyLjVhMS4yNSAxLjI1IDAgMCAwIDEuMjUgMS4yNWgyLjVhMS4yNSAxLjI1IDAgMCAwIDEuMjUgLTEuMjV2LTIuNWExLjI1IDEuMjUgMCAwIDAgLTEuMjUgLTEuMjV6TTI5LjUgMmExLjUgMS41IDAgMCAxIDAgM2ExLjUgMS41IDAgMCAxIDAgLTN6TTIgMjZoM2EyIDIgMCAwIDEgMiAydjNhMiAyIDAgMCAxIC0yIDJoLTNhMiAyIDAgMCAxIC0yIC0ydi0zYTIgMiAwIDAgMSAyIC0yek0yLjI1IDI3YTEuMjUgMS4yNSAwIDAgMCAtMS4yNSAxLjI1djIuNWExLjI1IDEuMjUgMCAwIDAgMS4yNSAxLjI1aDIuNWExLjI1IDEuMjUgMCAwIDAgMS4yNSAtMS4yNXYtMi41YTEuMjUgMS4yNSAwIDAgMCAtMS4yNSAtMS4yNXpNMy41IDI4YTEuNSAxLjUgMCAwIDEgMCAzYTEuNSAxLjUgMCAwIDEgMCAtM3oiLz48L3N2Zz4K";Object.defineProperty(exports,'__esModule',{value:true})
},
"src/cam/index.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cam = void 0;
const load_1 = req("src/cam/load.ts");
const where_1 = req("src/cam/where.ts");
const aside_1 = req("src/cam/aside.ts");
/** The camera's picture for each step of load.ts. */ const size = (l) => (l ? { width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: l === 1 ? 15 : 10, max: 15 } } : { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } });
const ears = new Set(), log = [], clock = () => performance.now(), wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
let mind = null, starting = null, stream = null, busy = false, wants = false, tries = 0, again, seen = 0, why = '', gone = false, no = false, asks = [], video = null, way = '';
/** How much of it this screen can carry. */ const load = new load_1.Load((navigator.hardwareConcurrency ?? 4) <= 4);
let set = null, talks = false, ran = 0;
const level = () => set ?? load.level;
/** Smaller or bigger while it runs: the same camera, nobody is asked again. A camera that can't just gets looked at less often. */ function turns() { note(`step ${level()} now, the page every ${Math.round(load.gap)} ms`); mind?.postMessage({ level: level() }); if (level() !== 3 && !('klCamera' in window))
    void stream?.getVideoTracks()[0]?.applyConstraints(size(level())).catch(() => undefined); }
/** Every picture of the page, while the camera is open. */ function runs() { requestAnimationFrame(runs); const t = clock(), gap = t - ran; ran = t; if (stream && mind && !document.hidden && load.put(t, gap, talks) && set === null)
    turns(); }
let to = null, at = null, was = 0;
let wavedAt = -1e9, /** The last finger on the glass, on the page too. */ fingerAt = -1e9;
const tells = (s, sure = false) => { if (s.is === 'waves') { /* two finders tell it */
    if (clock() - wavedAt < 4000)
        return; /* a finger that comes down on the glass right then was on its way there */
    if (!sure) {
        setTimeout(() => { if (clock() - fingerAt > 1600)
            tells(s, true); }, 260);
        return;
    }
    wavedAt = clock();
} log.push({ t: Math.round(clock()), is: s.is }); if (log.length > 200)
    log.shift(); ears.forEach((f) => { try {
    f(s);
}
catch { /* theirs */ } }); };
const heard = (e) => {
    seen = clock();
    const d = e.data;
    if (d === 1)
        return;
    if (d.turned) {
        where.put({ t: clock(), down: d.turned[0], side: d.turned[1], sure: false });
        aside.put(clock(), d.turned[1], false, to);
        return;
    }
    if ('gaze' in d)
        to = d.gaze ?? null;
    else if (d.sign) {
        if (d.sign.is === 'leaves') {
            where.fresh();
            does = [];
            more?.postMessage({ clear: true });
        }
        tells(d.sign);
    }
    else if (d.ended)
        back('the picture ended');
    else if (d.next !== undefined)
        setTimeout(shot, d.next);
    else if (d.turn !== undefined) {
        turn = d.turn;
        films.forEach((f) => f.put());
    }
    else if ('still' in d) {
        const u = d.still ? url(d.still) : '';
        stills.splice(0).forEach((f) => f(u));
    }
    else if (d.how) {
        const h = d.how;
        asks.splice(0).forEach((f) => f(h));
    }
};
/* ── what he does: his face, his hands ── */
/** The second corner (signs.worker.ts). It comes when everything else stands and only where there's room for it: more than four processors' worth of screen, step 0 or 1. */
/** Who goes along with his movements (body.ts). */ const bodies = new Set();
let more = null, does = [], asked = false, signsAre = 'not asked for';
function signs() {
    if (asked || !mind || level() > 1 || window.klNoSigns)
        return;
    asked = true;
    signsAre = 'loads';
    const w = (more = new Worker(new URL('./signs.worker.ts', location.href), { type: 'module' })), c = new MessageChannel(), t0 = clock(), off = (why) => { signsAre = why; note(`no signs of his face and hands: ${why}`); w.terminate(); more = null; does = []; };
    w.onerror = (e) => { e.preventDefault?.(); off(e.message || 'it fell over'); };
    w.onmessage = (e) => { const d = e.data; if (d.at) {
        where.put({ t: clock(), down: d.at[0], side: d.at[1], sure: true });
        aside.put(clock(), d.at[1], true, to);
        looked?.(d);
        return;
    } if (d.body !== undefined) {
        bodies.forEach((f) => f(d.body));
        return;
    } if (d.noBody || d.hasBody) {
        note(d.noBody ? `no body points: ${d.noBody}` : 'it has his body points too');
        return;
    } if (d.look) {
        looked?.(d);
        return;
    } if (d.ready) {
        signsAre = 'on';
        mind?.postMessage({ port: c.port2 }, [c.port2]);
        note(`it knows his face and hands too, after ${Math.round((clock() - t0) / 100) / 10} s`);
    }
    else if (d.bad)
        off(d.bad);
    else if (d.act)
        tells({ is: d.act });
    else if (d.now)
        does = d.now;
    else if (d.ms)
        signsAre = `on, ${d.ms} ms a look`; };
    w.postMessage({ begin: c.port1, /* our own tries, on a computer without a graphics chip */ any: !!window.klSignsAnyway }, [c.port1]);
}
/** Where he looks: at the character, at the page, away. */ const where = new where_1.Where(); /** Whom he talks to. */
const aside = new aside_1.Aside();
/** For our own tries. */ let looked = null;
/* ── what the AI he talks with sees ── */
/** How far the camera's picture has to be turned to stand upright. */ let turn = 0;
const stills = [], films = new Set();
const url = (b) => { let s = ''; for (let i = 0; i < b.length; i += 8192)
    s += String.fromCharCode(...b.subarray(i, i + 8192)); return `data:image/jpeg;base64,${btoa(s)}`; };
/** A PAGE TO PAY LIES OPEN (payments/MadeCard sets `klBlind`): he may have his own card in his hand, so nothing of the camera goes to anybody then, no picture and no film. His eyes on the glass go on, they never leave this device. */ const blind = () => !!window.klBlind;
setInterval(() => films.forEach((f) => f.shuts(blind())), 150);
/** A small copy of the camera's track, apart from our own finder: the same camera, nobody is asked again. Screwed in sideways, it's turned upright first, by a small canvas. */
class Film {
    f;
    mine = [];
    iv;
    pad = null;
    had = false;
    constructor(f) {
        this.f = f;
    }
    put() {
        this.drop();
        const from = stream?.getVideoTracks()[0];
        if (!from || from.readyState !== 'live') {
            if (this.had) {
                this.had = false;
                this.f(null);
            }
            return;
        }
        this.had = true;
        const t = from.clone();
        this.mine.push(t);
        if (!('klCamera' in window))
            void t.applyConstraints({ width: { ideal: 640 }, height: { ideal: 360 }, frameRate: { ideal: 8, max: 10 } }).catch(() => undefined);
        if (!turn) {
            this.f(t);
            return;
        }
        const v = (this.pad = document.createElement('video')), c = document.createElement('canvas'), x = c.getContext('2d');
        v.muted = v.playsInline = true;
        v.srcObject = new MediaStream([t]);
        void v.play().catch(() => undefined);
        this.iv = setInterval(() => { const a = v.videoWidth, b = v.videoHeight; if (!a)
            return; const [w, h] = turn % 180 ? [b, a] : [a, b], k = Math.min(1, 640 / Math.max(w, h)), W = Math.round((w * k) / 2) * 2, H = Math.round((h * k) / 2) * 2; if (c.width !== W || c.height !== H) {
            c.width = W;
            c.height = H;
        } x.setTransform(k, 0, 0, k, W / 2, H / 2); x.rotate((turn * Math.PI) / 180); x.drawImage(v, -a / 2, -b / 2); }, 160);
        const out = c.captureStream(6).getVideoTracks()[0];
        this.mine.push(out);
        this.f(out);
    }
    /** Black, as long as it's true. */ shuts(yes) { this.mine.forEach((t) => { if (t.enabled === yes)
        t.enabled = !yes; }); }
    drop() { clearInterval(this.iv); this.mine.splice(0).forEach((t) => t.stop()); if (this.pad) {
        this.pad.srcObject = null;
        this.pad = null;
    } }
}
function worker() {
    return (starting ??= new Promise((ok, bad) => { const w = new Worker(new URL('./worker.ts', location.href), { type: 'module' }), t = setTimeout(() => bad(new Error('slow')), 25_000); w.onerror = (e) => { clearTimeout(t); bad(new Error(e.message || 'it fell over')); }; w.onmessage = (e) => { clearTimeout(t); if (!e.data.ready) {
        bad(new Error(e.data.bad));
        return;
    } w.onmessage = heard; w.onerror = () => { w.terminate(); mind = null; starting = null; more?.terminate(); more = null; does = []; asked = false; back('it fell over'); }; ok((mind = w)); }; w.postMessage({ begin: true }); }).catch((x) => { starting = null; throw x; }));
}
/** Old browsers: a picture at a time out of a small unseen video. */
async function shot() { const w = mind, v = video; if (!w || !v || !stream)
    return; if (document.hidden || v.readyState < 2) {
    setTimeout(shot, 500);
    return;
} try {
    const p = await createImageBitmap(v);
    seen = clock();
    w.postMessage({ pic: p }, [p]);
}
catch (x) {
    why = String(x);
    setTimeout(shot, 1000);
} }
/** The talk opens its microphone now. */ let waits = () => false;
let notes = (_) => undefined;
const note = (w) => { try {
    notes(`camera: ${w}`);
}
catch { /* theirs */ } };
let lastNo = '', /** The question was passed over once already. */ passed = false;
/** Allowed already? */ const may = async () => { try {
    return (await navigator.permissions.query({ name: 'camera' })).state;
}
catch {
    return 'not known';
} };
/** Opens it. `fake`: a camera of our own tests (window.klCamera gives a stream). */
async function opens() {
    if (stream || busy || no || document.hidden)
        return;
    if (waits()) {
        clearTimeout(again);
        again = setTimeout(() => void opens(), 900);
        return;
    }
    busy = true;
    clearTimeout(again);
    try {
        const fake = window.klCamera, m = navigator.mediaDevices;
        if (!fake && !m?.getUserMedia) {
            no = true;
            note('this browser has none');
            return;
        }
        if (!tries)
            note(`asks for it (${fake ? 'a film' : await may()})`);
        const got = fake ? await fake() : await m.getUserMedia({ audio: false, video: { facingMode: 'user', ...size(level()) } }), track = got.getVideoTracks()[0];
        stream = got;
        lastNo = '';
        {
            const s = track.getSettings();
            note(`open, ${s.width}x${s.height}, ${Math.round(s.frameRate ?? 0)} a second, ${s.facingMode ?? 'one side'}, step ${level()}`);
        }
        let w;
        try {
            w = await worker();
            w.postMessage({ level: level() });
        }
        catch (x) {
            closes();
            throw x;
        }
        if (!wants) {
            closes();
            return;
        }
        track.addEventListener('ended', () => { if (stream === got)
            back('it was taken away'); });
        seen = clock();
        const T = window.MediaStreamTrackProcessor;
        let sent = false;
        if (T)
            try {
                const r = new T({ track }).readable;
                w.postMessage({ stream: r }, [r]);
                sent = true;
                way = 'straight';
            }
            catch (x) {
                why = String(x);
            }
        if (!sent) {
            way = 'by the page';
            const v = (video = document.createElement('video'));
            v.muted = v.playsInline = v.autoplay = true;
            v.srcObject = got;
            v.setAttribute('aria-hidden', 'true');
            v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1';
            document.body.append(v);
            await v.play().catch(() => undefined);
            void shot();
        }
        films.forEach((f) => f.put());
        tries = 0;
        note(`the finder is ready, pictures come ${way}`);
        looks0 = null;
        setTimeout(signs, 6000);
        clearTimeout(sums);
        sums = setTimeout(sum, 10_000);
    }
    catch (x) {
        const name = x?.name ?? '';
        why = `${name} ${x?.message ?? x}`.trim();
        if (why !== lastNo)
            note(`doesn't open: ${(lastNo = why)}`);
        if (name === 'NotAllowedError' || name === 'SecurityError') {
            no = true; // he passed the question over, or the microphone's lay on it: that's no "no". Once more, with the first touch after a while
            if (!passed && (await may()) === 'prompt') {
                passed = true;
                note('the question was passed over, it asks once more later');
                setTimeout(() => { no = false; tries = 0; lastNo = ''; }, 20_000);
            }
            void navigator.permissions?.query({ name: 'camera' }).then((p) => { p.onchange = () => { if (p.state === 'granted') {
                no = false;
                void opens();
            } }; }).catch(() => undefined);
        }
        else
            later();
    }
    finally {
        busy = false;
    }
}
function closes() { to = null; stream?.getTracks().forEach((t) => t.stop()); stream = null; if (video) {
    video.srcObject = null;
    video.remove();
    video = null;
} mind?.postMessage({ fresh: true }); films.forEach((f) => f.put()); stills.splice(0).forEach((f) => f('')); }
/** It tries again after 2, 5, 15 seconds, then every half minute, the whole day. */ function later() { clearTimeout(again); if (wants)
    again = setTimeout(() => void opens(), [2, 5, 15, 30][Math.min(3, tries++)] * 1000); }
function back(w) { why = w; note(w); closes(); later(); }
/** In words, how it went since the last time: ten seconds after it opened, then each minute while somebody is there. */
let looks0 = null, sums;
function sum() {
    sums = setTimeout(sum, 60_000);
    if (!stream || document.hidden)
        return;
    exports.cam.now((h) => {
        const n = { t: clock(), looks: Number(h.looks ?? 0), faces: Number(h.faces ?? 0), hands: Number(h.hands ?? 0) }, o = looks0 && looks0.looks <= n.looks ? looks0 : { t: n.t - 10_000, looks: 0, faces: 0, hands: 0 }, l = n.looks - o.looks, first = !looks0;
        looks0 = n;
        if (!first && !n.faces && !n.hands)
            return;
        if (!first && n.faces === o.faces && n.hands === o.hands)
            return;
        note(`${(l / Math.max(1, (n.t - o.t) / 1000)).toFixed(1)} looks a second, a face in ${l ? Math.round(((n.faces - o.faces) / l) * 100) : 0} of 100, a hand in ${l ? Math.round(((n.hands - o.hands) / l) * 100) : 0}; ${Math.round(Number(h.ms ?? 0))} ms a look, ${h.kind}, ${h.how2 ?? ''}, turned ${h.turn}, step ${h.level}, the page every ${h.page} ms${h.dark ? ', it is dark' : ''}, signs ${signsAre}, he looks ${{ me: 'at the character', page: 'at the page', away: 'away', '': 'not known where' }[exports.cam.looks.at]}${h.bad ? `, ${h.bad}` : ''}`);
    });
}
const mirrored = () => { try {
    return !!localStorage.getItem('kl.cam.mirror');
}
catch {
    return false;
} };
/** Smooth from look to look, and no jump when somebody comes or goes. */
function gaze() {
    const t = clock(), dt = Math.min(0.1, (t - was) / 1000);
    was = t;
    if (!to || t - seen > 2500) {
        at = null;
        return null;
    }
    if (!at)
        return (at = { ...to });
    const k = 1 - Math.exp(-dt / [0.055, 0.07, 0.12, 0.12][level()]), n = to;
    at = { x: at.x + (n.x - at.x) * k, y: at.y + (n.y - at.y) * k, near: at.near + (n.near - at.near) * k * 0.5, lean: at.lean + (n.lean - at.lean) * k * 0.6, many: n.many, says: n.says, hand: n.hand, over: n.over };
    return at;
}
exports.cam = {
    /** What he does right now, only what's plain: signs.ts. */ get does() { return !to || clock() - seen > 2500 ? [] : does; }, /** For our own tries: every look's numbers. */ watch(f) { looked = f; more?.postMessage({ debug: true }); },
    /** WHERE HE LOOKS, and since when (where.ts): 'me' the character, 'page' his Kleegr, 'away', '' = not known. Calm, never more than a knowing: whoever talks is heard, wherever he looks. */ get looks() { const t = clock(); return { at: stream ? where.now(t, !!to && t - seen < 2500) : '', since: where.since, line: where.line }; }, /** The finger was on the page, or he turned to the character for sure: it learns from that. */ hint(on) { fingerAt = clock(); where.hint(on, clock()); }, /** Does the character stand above the page? */ above(yes) { if (yes !== where.above) {
        where.above = yes;
        where.fresh();
    } },
    /** WAS THAT SENTENCE FOR US? (Chaim, Dec 28, 5:00 PM: "You don't have to talk to me right now", and at a stand two men talk to each other.) `ms`: so long ago he began it. 'aside': they're two or more, he was turned to the side nearly all the time and nobody else looked over. 'us': he looked over. '': not known, then it's as if nobody had asked. A fact, no verdict: what he said decides. */ meant(ms) { return stream && clock() - seen < 2500 ? aside.was(clock() - ms, clock()) : ''; },
    /** For our own tries: as if the eyes had told it. */ acts(is) { if (window.klTest)
        tells({ is }); },
    /** "Follow my movements": his head and hands, 8 to 20 times a second, as long as somebody listens. null = he isn't seen. The way back ends it. Without a graphics chip nothing comes: then FACE goes by his head alone (ball.follows). */
    body(f) {
        bodies.add(f);
        more?.postMessage({ mirror: mirrored() });
        more?.postMessage({ body: true });
        return () => { bodies.delete(f); if (!bodies.size)
            more?.postMessage({ body: false }); };
    },
    gaze, on(f) { ears.add(f); return () => { ears.delete(f); }; }, talk(on) { talks = on; mind?.postMessage({ talk: on }); }, /** The camera gives a picture as a mirror does: he goes left and it looks right. For our team. */ mirror(on) { try {
        localStorage.setItem('kl.cam.mirror', on ? '1' : '');
    }
    catch { /* until it's closed */ } mind?.postMessage({ mirror: on }); },
    /** The camera may be opened. It asks the browser once, never inside somebody else's page. */
    start(o = {}) { if (wants)
        return; waits = o.waits ?? waits; notes = o.note ?? notes; let ours = true; try {
        ours = window.top === window || !!window.top?.location.href;
    }
    catch {
        ours = false;
    } if (!ours)
        return; wants = true; requestAnimationFrame(runs); void opens().then(() => { let m = ''; try {
        m = localStorage.getItem('kl.cam.mirror') ?? '';
    }
    catch { /* no */ } if (m)
        mind?.postMessage({ mirror: true }); }); },
    /** For tests: this step and no other (0 to 3), null = by itself again. */ load(l) { set = l; turns(); },
    /** The picture itself, for the line that sees (src/live): a copy of its own, null = not open. */ track() { const t = stream?.getVideoTracks()[0]; return t?.readyState === 'live' ? t.clone() : null; },
    /** It's open and pictures come. */ get open() { return !!stream && !!mind && clock() - seen < 3000; },
    film(f) { const m = new Film(f); films.add(m); m.put(); note('the talk sees him now'); return () => { if (!films.delete(m))
        return; m.drop(); note('the talk sees nothing any more'); }; },
    /** `side`: how many points its longer side has at most. */ still(side = 512) { if (!exports.cam.open || blind())
        return Promise.resolve(''); mind.postMessage({ still: side }); return new Promise((ok_) => { const ok = (u) => ok_(blind() ? '' : u); stills.push(ok); setTimeout(() => { const i = stills.indexOf(ok); if (i >= 0) {
        stills.splice(i, 1);
        ok('');
    } }, 1500); }); },
    stop() { wants = false; clearTimeout(again); closes(); }, log,
    now(f) { const mine = { open: !!stream, way, why, no, signs: signsAre, where: exports.cam.looks, level: level(), page: Math.round(load.gap), log: log.slice(-12) }; if (!mind) {
        f(mine);
        return;
    } asks.push((h) => f({ ...h, how2: h.way, ...mine })); mind.postMessage({ how: true }); },
};
if (typeof window !== 'undefined') {
    Object.assign(window, { klCam: exports.cam });
    addEventListener('pointerdown', () => { fingerAt = clock(); mind?.postMessage({ touched: true }); if (wants && !stream && !no && !busy) {
        clearTimeout(again);
        again = setTimeout(() => void opens(), 4000);
    } }, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { mind?.postMessage({ rest: document.hidden }); if (document.hidden) {
        gone = true;
        return;
    } if (!gone) { /* it was opened behind another window: only now it may */
        if (wants && !stream)
            void opens();
        return;
    } if (gone) {
        gone = false;
        seen = clock();
        void wait(1500).then(() => { if (wants && !document.hidden && (!stream || clock() - seen > 1200)) {
            closes();
            void opens();
        } });
    } });
    navigator.mediaDevices?.addEventListener?.('devicechange', () => { if (wants && !stream && !no) {
        tries = 0;
        later();
    } });
    // it stands still without saying so: the camera hangs
    setInterval(() => { if (stream && mind && !document.hidden && clock() - seen > 7000)
        back('no picture came for a while'); }, 3000);
}

},
"src/cam/load.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Load = void 0;
/** How long it watches before it believes it, and after a change not at all, ms. */ const WATCH = 4000, SETTLES = 1500;
/** The page is smooth, slow, hardly moves: ms from one picture to the next. */ const FINE = 21, SLOW = 27, STUCK = 75;
class Load {
    level; /** The middle of the last watch, 0 = none yet. */
    gap = 0;
    gaps = [];
    from = -1;
    trial = null;
    rests = 0;
    blames = 0;
    up = 0;
    smooth = 0;
    constructor(/** Few processors: it starts small. */ weak) { this.level = weak ? 1 : 0; }
    /** One picture of the page, `gap` ms after the last one. True: the level is another one now. `talks`: they talk with each other, then it never goes up. */
    put(t, gap, talks) {
        if (this.from < 0 || gap > 1500) {
            this.again(t);
            return false;
        }
        if (t < this.from)
            return false;
        this.gaps.push(gap);
        if (t - this.from < WATCH || this.gaps.length < 5)
            return false;
        const l = this.gaps.sort((a, b) => a - b), g = (this.gap = l[l.length >> 1]), was = this.level;
        this.gaps = [];
        this.from = t;
        if (g < FINE)
            this.smooth ||= t;
        else
            this.smooth = 0;
        if (this.trial) {
            // down: did it help? else it's back where it was, and lets it be for some minutes. up: is it still smooth?
            const { was: old, gap: before } = this.trial;
            this.trial = null;
            if (this.level > old ? g > before * 0.85 : g > SLOW) {
                if (old > this.level)
                    this.up = t + 600_000;
                else
                    this.rests = t + 180_000 * Math.min(8, ++this.blames);
                this.level = old;
            }
            else if (this.level === 3)
                this.up = t + 300_000;
        }
        else if (g > SLOW && t > this.rests && this.level < (g > STUCK ? 3 : 2)) {
            this.trial = { was, gap: g };
            this.level++;
            this.up = Math.max(this.up, t + 60_000);
        }
        else if (this.level && !talks && t > this.up && (this.level === 3 || (this.smooth && t - this.smooth > 60_000))) {
            this.trial = { was, gap: g };
            this.level--;
        }
        if (this.level === was)
            return false;
        this.again(t);
        return true;
    }
    again(t) { this.gaps = []; this.from = t + SETTLES; }
}
exports.Load = Load;

},
"src/cam/where.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Where = exports.PLACE = void 0;
/** The same in the words of the shared record (src/moment). */ exports.PLACE = { me: 'at me', page: 'at the page', away: 'away', '': '' };
const LOW = -40, STEP = 2, N = 60, /** So far below the camera the page begins, until it's learned. */ USUAL = 16, SIDE = 36;
const mid = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
/** Two heaps in what was seen lately, and the line between them. */
class Heaps {
    h = new Float64Array(N);
    t = 0;
    sum = 0;
    put(v, t) { const k = this.t ? Math.exp(-Math.min(2000, t - this.t) / 90_000) : 1; this.t = t; this.sum = 0; for (let i = 0; i < N; i++)
        this.sum += this.h[i] *= k; const i = Math.max(0, Math.min(N - 1, Math.floor((v - LOW) / STEP))); this.h[i]++; this.sum++; }
    /** Somebody else stands there: the screen is the same, he isn't. */ half() { for (let i = 0; i < N; i++)
        this.h[i] *= 0.15; }
    clear() { this.h.fill(0); this.sum = 0; }
    /** null: he looks only one way so far, or everywhere. `gap`: so far apart they have to be at least. */
    line(gap) {
        if (this.sum < 10)
            return null;
        let all = 0;
        for (let i = 0; i < N; i++)
            all += this.h[i] * i;
        let w = 0, s = 0, best = 0, at = -1, a = 0, b = 0;
        for (let i = 0; i < N - 1; i++) {
            w += this.h[i];
            s += this.h[i] * i;
            const v = this.sum - w;
            if (w < 1 || v < 1)
                continue;
            const p = s / w, q = (all - s) / v, is = w * v * (p - q) ** 2;
            if (is > best * 1.0001) {
                best = is;
                at = i;
                a = p;
                b = q;
            }
        }
        if (at < 0 || (b - a) * STEP < gap)
            return null;
        let up = 0;
        for (let i = 0; i <= at; i++)
            up += this.h[i];
        if (Math.min(up, this.sum - up) < Math.max(3, this.sum * 0.06))
            return null;
        // two heaps with a valley between them, and not one long slope of somebody who only moves about
        const from = Math.round(a), to = Math.round(b), third = Math.max(1, Math.round((to - from) / 3)), sum = (x, y) => { let r = 0; for (let i = x; i < y; i++)
            r += this.h[i] ?? 0; return r; }, m0 = from + Math.floor((to - from - third) / 2), valley = sum(m0, m0 + third), peaks = Math.min(sum(from - (third >> 1), from - (third >> 1) + third), sum(to - (third >> 1), to - (third >> 1) + third));
        if (valley > peaks * 0.7)
            return null;
        const A = LOW + (a + 0.5) * STEP, B = LOW + (b + 0.5) * STEP; /* two places on the page, and none of them he: the nearer one is much too far down for somebody right under the camera, or both are much too high */
        return A > 26 || B < 5 ? null : (A + B) / 2;
    }
}
class Where {
    is = ''; /** Since when. */
    since = 0; /** Is the character above the page? Before the page was turned around it stood below. */
    above = true;
    l = [];
    heaps = new Heaps();
    next = '';
    nextAt = 0;
    last = -1e9;
    sure = false; /** How far down he looked with his finger on the page; as he waved or began. */
    page = null;
    me = null;
    hints = [];
    /** The line between the two, in degrees below the camera. null = not known. */ get line() {
        let b = this.heaps.line(this.sure ? 9 : 13);
        const known = b !== null;
        b ??= this.sure ? USUAL : null;
        const s = this.above ? 1 : -1, p = this.page, m = this.me;
        if (p !== null && m !== null && (p - m) * s > 6) {
            const c = (p + m) / 2;
            b = known ? (b * 2 + c) / 3 : c;
        }
        else if (p !== null && (b === null || (p - b) * s < 4))
            b = p - 6 * s;
        else if (m !== null && (b === null || (b - m) * s < 4))
            b = m + 6 * s;
        return b;
    }
    /** He touched the page: nobody does that without looking at it. He waved, or pressed to talk: he looks at the character. */ hint(on, t) { this.hints.push({ on, t }); if (this.hints.length > 4)
        this.hints.shift(); }
    /** Somebody else, or nobody. */ fresh() { this.heaps.half(); this.l = []; this.page = this.me = null; this.hints = []; this.is = this.next = ''; this.since = 0; }
    put(s) {
        // the fine finder goes before the rough one, and their degrees are never mixed
        if (!s.sure && this.sure && s.t - this.last < 1800)
            return this.is;
        if (s.sure !== this.sure) {
            this.sure = s.sure;
            this.l = [];
            this.heaps.clear();
            this.page = this.me = null;
        }
        if (s.t - this.last > 2500)
            this.l = [];
        this.last = s.t;
        this.l.push(s);
        const back = s.sure ? 480 : 950;
        while (s.t - this.l[0].t > back)
            this.l.shift();
        if (this.l.length < (s.sure ? 2 : 4))
            return this.is;
        const down = mid(this.l.map((q) => q.down)), side = Math.abs(mid(this.l.map((q) => q.side)));
        if (side < SIDE)
            this.heaps.put(down, s.t);
        for (const h of this.hints.splice(0)) {
            if (s.t - h.t > 900 || side > SIDE)
                continue;
            const k = this[h.on];
            this[h.on] = k === null ? down : k + (down - k) * 0.4;
        }
        const b = this.line, now = this.is, soft = s.sure ? 2 : 3.5, u = this.above ? 1 : -1;
        let to;
        if (side > SIDE + (now === 'away' ? -6 : 4))
            to = 'away';
        else if (b === null)
            to = '';
        else {
            const d = (down - b) * u;
            to = d > (now === 'page' ? -soft : soft) ? 'page' : d < (now === 'me' ? soft : -soft) ? 'me' : now === 'away' ? '' : now;
        }
        if (to === now) {
            this.next = now;
            return now;
        }
        if (to !== this.next) {
            this.next = to;
            this.nextAt = s.t;
        }
        // up to him it's quick, he wants something; down to the page it waits, a glance is no reading
        if (s.t - this.nextAt >= (now === '' ? 250 : to === 'me' ? 250 : to === 'page' ? 650 : to === 'away' ? 1100 : 1500)) {
            this.is = to;
            this.since = s.t;
        }
        return this.is;
    }
    /** Nothing was seen for a while. `there`: he still stands there; who reads far down has his face where the camera can't see it. */ now(t, there) { if (this.is && t - this.last > (there && this.is === 'page' ? 9000 : 2500)) {
        this.is = this.next = '';
        this.since = t;
    } return this.is; }
}
exports.Where = Where;

},
"src/cam/aside.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Aside = void 0;
/** TWO MEN TALK TO EACH OTHER: which way his head stood while he said that sentence. Only sums (scripts/check-aside.mjs). It never says so when it isn't sure: an answer that doesn't come is worse than one too many. */
/** So far to the side he looks at somebody beside him, and so little he looks over. */ const SIDE = 30, FRONT = 20, /** So long a second man counts after he was last seen: one who turns all the way isn't found in every look. */ TWO = 4000;
class Aside {
    l = [];
    twoAt = -1e9;
    /** `side`: how far his head is turned, in degrees. `sure`: from the finder that knows faces well. */
    put(t, side, sure, g) { if (g && g.many > 1)
        this.twoAt = t; this.l.push({ t, side: Math.abs(side), sure, over: !!g?.over }); while (this.l.length > 400 || t - this.l[0].t > 30_000)
        this.l.shift(); }
    was(from, t) {
        let l = this.l.filter((q) => q.t >= from - 150 && q.t <= t);
        const fine = l.filter((q) => q.sure);
        if (fine.length >= 3)
            l = fine;
        if (l.length < 3)
            return '';
        const part = (f) => l.filter(f).length / l.length;
        if (part((q) => q.side < FRONT) > 0.4)
            return 'us';
        if (this.twoAt < from - TWO)
            return '';
        const end = l.slice(-Math.max(2, Math.round(l.length * 0.25)));
        // turned away nearly all the time, also at the end: whoever wants an answer looks over then
        return part((q) => q.side > SIDE) > 0.7 && end.every((q) => q.side > FRONT) && part((q) => q.over) < 0.3 ? 'aside' : '';
    }
    clear() { this.l = []; this.twoAt = -1e9; }
}
exports.Aside = Aside;

},
"src/cam/joins.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.joins = joins;
const index_1 = req("src/cam/index.ts");
const state_1 = req("src/stage/state.ts");
const who_1 = req("src/cam/who.ts");
function joins(ball, o) {
    let was = false;
    const step = () => { requestAnimationFrame(step); const g = o.asleep?.() ? null : index_1.cam.gaze(); if (!g) {
        if (was)
            ball.follows(null);
        was = false;
        return;
    } was = true; ball.follows({ x: g.x * 1.15, y: g.y, near: g.near, many: g.many, hand: g.hand, tilt: g.x * 0.09 + Math.max(-0.16, Math.min(0.16, g.lean * 0.009)) }); };
    requestAnimationFrame(step);
    index_1.cam.on((e) => {
        // which face he makes to it: src/face/sense.ts
        if (o.asleep?.() && e.is !== 'waves')
            return;
        const quiet = o.state() === 'off';
        {
            ball.seen(e.is === 'points' ? 'finger' : e.is);
            if (e.is === 'leaves' && quiet && !o.here())
                setTimeout(() => { if (!index_1.cam.gaze() && !o.here())
                    ball.leaves(); }, 1800);
            else if (e.is === 'closer' && quiet)
                ball.feel('hop');
        }
    });
    // only what stays true, not every blink: he came, went, waved, said yes or no with his head, a thumb, somebody joined or left. How a talk began by itself he hears in its own hello
    // "Follow my movements" (Chaim, Dec 28, 9:25 PM): as long as the character follows (FACE: ball.follow), it gets his head and his hands. A wave is then only one of his movements
    const copier = ball;
    let ends = null;
    setInterval(() => { const yes = copier.follow && index_1.cam.open; if (yes === !!ends)
        return; if (yes) {
        ends = index_1.cam.body((p) => copier.copies(p));
        o.note?.('camera: he follows his movements');
    }
    else {
        ends?.();
        ends = null;
        copier.copies(null);
        o.note?.('camera: he stopped following');
    } }, 150);
    const TELLS = { yes: 'He nodded.', no: 'He shook his head.', thumb: 'He held a thumb up.', away: 'He turned away to the side.', back: 'He looks at you again.', leaves: 'He walked away from the screen.' };
    let toldAt = {}, lot = 0, lotAt = 0, lotIs = 0;
    // the one he talked with walked away, and somebody stands there again: he can't know who, so he gets it as it is, and nothing of the first one is said to the second (Chaim, Dec 28, 9:33 PM: "I'm a different person")
    let wentAt = -1e9;
    index_1.cam.on((e) => { const t = performance.now(); if (e.is === 'leaves')
        wentAt = t;
    else if (e.is === 'comes' && o.state() !== 'off' && !o.asleep?.() && t - wentAt < 90_000) {
        o.happened?.(`${Math.round((t - wentAt) / 1000) + 4} seconds after the man you talked with walked away somebody stands in front of you. It can be him, it can be somebody else, you can't tell. Until that is clear nothing of what you know about the first one is said, not his name, his business or his number. Is it somebody else: start_over`);
        wentAt = -1e9;
    } });
    index_1.cam.on((e) => { const w = TELLS[e.is], t = performance.now(); if (!w || o.state() === 'off' || o.asleep?.() || t - (toldAt[e.is] ?? -1e9) < 8000)
        return; toldAt[e.is] = t; o.happened?.(w); });
    // another man in front. The one who stood with him all the time is his company: he only hears of it. Somebody comes after nobody stood there: that may be he again, and nobody can know
    let empty = false;
    index_1.cam.on((e) => {
        if (o.state() === 'off' || o.asleep?.()) {
            empty = false;
            return;
        }
        if (e.is === 'leaves')
            empty = true;
        else if (e.is === 'comes' && empty) {
            empty = false;
            o.happened?.('Somebody stands in front of you again. It may be he, it may be somebody else: you do not know.');
        }
        else if (e.is === 'partner') {
            o.note?.('camera: the one beside him stands in front now');
            o.happened?.('He stepped away, and the one who stood with him all the time stands in front of you now.');
        }
        else if (e.is === 'other') {
            o.note?.('camera: another man stands in front now, everything of the last one goes'); /* nobody has asked him for a word yet: he waves, and talks after a press or a wave (Dec 29, 7:34 AM) */
            window.klStartOver?.();
            setTimeout(() => ball.acts('hails', { sure: true, k: 1 }), 900);
        }
    });
    setInterval(() => { const n = index_1.cam.gaze()?.many ?? 0, t = performance.now(); if (n !== lotIs) {
        lotIs = n;
        lotAt = t;
    } if (o.state() === 'off') {
        lot = n;
        return;
    } if (!n || n === lot || t - lotAt < 2500)
        return; if (lot)
        o.happened?.(n > lot ? `Somebody else joined him, they are ${n} now.` : n === 1 ? 'The one beside him left, he is alone now.' : `One of them left, they are ${n} now.`); lot = n; }, 500);
    /**
     * IN A FULL HALL (Chaim, Dec 29, 7:34 AM). A WAVE is meant for him: he says hello, and the talk brings him up. Somebody STANDS close and looks over: the switch is told (state.looks), he waves from below without a word; he only talks after Talk to me, Write to me or a wave ("What I do not want is for the robot to start talking to me just because it hears me speaking"). Who WALKS BY changes nothing. On Pause nothing but a wave or a finger.
     */
    const who = new who_1.Watch();
    let stood = false, ended = -1e9, talked = false, hello = -1e9, byAt = 0, by = 0, was_ = false;
    index_1.cam.on((e) => { if (e.is === 'stands')
        stood = true;
    else if (e.is === 'leaves' || e.is === 'comes')
        stood = false; });
    // meant for him: he stands within some steps, looks over, and isn't talking to somebody beside him with his hands (VOICE)
    const meant = () => { const g = index_1.cam.gaze(); return !!g && g.near > 0.12 && !index_1.cam.does.includes('away') && !index_1.cam.does.includes('talks away') && index_1.cam.looks.at !== 'away'; };
    /* a wave alone doesn't move him: it begins the talk, and the talk brings him up (Chaim, Dec 29, 11:09 AM: only "playing with the system or talking to him"). Somebody who only stands there gets his wave from below (src/stage/arrives.ts) */
    index_1.cam.on((e) => { const t = performance.now(); if (e.is !== 'waves' || copier.follow || o.state() === 'off' && (t - Math.max(hello, ended) < 4000 || !meant()))
        return; hello = t; o.note?.('camera: somebody waves'); void o.meets?.('waves'); });
    setInterval(() => {
        const t = performance.now(), g = index_1.cam.gaze();
        if (o.state() !== 'off')
            talked = true;
        else if (talked) {
            talked = false;
            ended = t;
        }
        const is = who.put(g ? { near: g.near, stood, away: index_1.cam.does.includes('away') || index_1.cam.looks.at === 'away' } : null, t);
        if (is !== was_) {
            was_ = is;
            state_1.state.looks(is);
        } /* main.ts asks its own measure of the distance else, and tells the switch that: one word for both */
        window.klNear?.(index_1.cam.open ? is : null);
        if (who.by > by && t - byAt > 300_000) {
            o.note?.(`camera: ${who.by - by} walked by without stopping`);
            by = who.by;
            byAt = t;
        }
    }, 150);
    setInterval(() => index_1.cam.above(o.above?.() ?? true), 1000);
    let on = false;
    setInterval(() => { const t = o.state() !== 'off'; if (t !== on)
        index_1.cam.talk((on = t)); }, 500);
    // for the AI, in short words: only what is really seen, only the newest, and only what stays for a moment. Whether it's worth a word is the AI's own business
    const SHORT = { yes: 'nodding', no: 'shaking the head', thumb: 'a thumb held up', waves: 'waving', surprised: 'looking surprised', laughs: 'laughing', closer: 'just came closer', back: 'looking at you again' }, WHILE = { smiles: 'smiling', laughs: 'laughing', points: 'pointing up', away: 'looking away', 'talks away': 'talking to somebody at the side' };
    const short = new Map(); /** Where on the glass, as he sees it. */
    const where = (g) => [g.y < -0.35 ? 'up' : g.y > 0.35 ? 'down' : '', g.x < -0.3 ? 'to the left' : g.x > 0.3 ? 'to the right' : ''].filter(Boolean).join(' ') || 'in the middle';
    let heldTill = 0, want = '', since = 0, said = '', people = 0, grew = '', grewTill = 0, here = 0, gone = 0;
    index_1.cam.on((e) => { const w = SHORT[e.is]; if (w)
        short.set(w, performance.now() + 4000); });
    setInterval(() => {
        if (!o.sees)
            return;
        const t = performance.now(), g = index_1.cam.gaze();
        if (g?.hand)
            heldTill = t + 6000;
        if (g) {
            here ||= t;
            gone = 0;
            if (g.many !== people && g.many > 0) {
                if (people) {
                    grew = g.many > people ? 'somebody else just joined' : 'one of them just left';
                    grewTill = t + 8000;
                }
                people = g.many;
            }
        }
        else {
            gone ||= t;
            if (t - gone > 6000)
                here = people = 0;
        }
        for (const [w, till] of short)
            if (t > till)
                short.delete(w);
        const does = index_1.cam.does, now = new Set([...short.keys(), ...does.map((d) => WHILE[d] ?? '').filter(Boolean)]);
        if (now.has('laughing'))
            now.delete('smiling');
        if (now.has('talking to somebody at the side'))
            now.delete('looking away');
        const min = here ? (t - here) / 60_000 : 0, long = min >= 10 ? 'there for more than ten minutes' : min >= 5 ? 'there for more than five minutes' : min >= 2 ? 'there for a few minutes' : '';
        const at = index_1.cam.looks.at, w = !index_1.cam.open ? '' : ['on', ...(!g ? ['nobody in front'] : [g.many > 1 ? `${g.many} people in front, you look at one of them${at === 'me' ? ', and he looks at you' : at === 'page' ? ', and he looks at the page' : ''}` : at === 'page' ? 'one person in front, he looks at the page right now and not at you' : at === 'me' ? 'one person in front, he looks at you' : 'one person in front', g.near > 0.86 ? 'very close' : '', g.hand ? `he holds up a finger or a hand, and your eyes follow it live this very moment, now ${where(g)}` : t < heldTill ? 'your eyes just followed his finger or his hand' : '', t < grewTill ? grew : '', ...now, long])].filter(Boolean).join(', ');
        if (w !== want) {
            want = w;
            since = t;
        }
        if (want !== said && t - since > (!g && /people|person/.test(said) ? /* lost for a moment, on a slow screen: he hasn't left */ 3500 : short.size || g?.hand ? 300 : !/people|person/.test(said) ? 400 : 1200)) {
            said = want;
            o.sees(want);
        }
    }, 400);
    // now and then a small picture, only while they talk: when the talk begins, when something is really different in front of it, and (src/mind/mind.ts, `glance`) as he begins to say something and the last one is old. When it wants one itself it takes it: src/mind/tools/look.ts
    let last = -1e9, sight = '', stays = 0, had = '', busy = false, runs = false;
    const takes = async (why) => { if (busy || !o.looks)
        return; busy = true; last = performance.now(); try {
        const p = await index_1.cam.still();
        if (p && o.talks?.() && o.looks(p))
            o.note?.(`camera: it looked (${why}), ${Math.round(p.length * 0.75 / 1000)} KB`);
    }
    finally {
        busy = false;
    } };
    setInterval(() => {
        const t = performance.now(), on = !!o.talks?.() && index_1.cam.open;
        if (!on) {
            runs = false;
            return;
        }
        const g = index_1.cam.gaze(), now = !g ? 'nobody' : g.hand ? 'a hand' : `${Math.min(3, g.many)} there`;
        if (now !== sight) {
            sight = now;
            stays = t;
        }
        if (!runs) {
            if (g || t - last > 6000) {
                runs = true;
                had = sight;
                void takes('the talk begins');
            }
            return;
        }
        if (sight !== had && t - stays > (sight === 'a hand' ? 700 : 1500) && t - last > 9000) {
            had = sight;
            if (sight !== 'nobody')
                void takes(sight);
        }
    }, 300);
    const early = [], note = (w) => { if (!o.note)
        return; if (window.klTry) {
        early.splice(0).forEach((x) => o.note(x));
        o.note(w);
    }
    else if (early.length < 9)
        early.push(w); };
    setTimeout(() => index_1.cam.start({ waits: () => o.state() === 'opens', note }), 2500);
}

},
"src/stage/state.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.state = exports.FINGER = exports.OPENS = exports.SURE = exports.HE_LEFT = exports.HAND = exports.OVER = void 0;
/** The talk or the writing is over: down again after so long, a talk that only opens anew doesn't send him down and up. */ exports.OVER = 1500;
/** Whoever played stays there and looks: so long since his last touch. */ exports.HAND = 60_000;
/** The camera had him and sees nobody any more for so long: he walked away (he said yes to this on Dec 29, 11:14 AM). Never before SURE since his last touch: a camera misses a man who bends over the glass and reads. main.ts decides it, `left`. */ exports.HE_LEFT = 10_000, exports.SURE = 30_000;
/** A press on Talk to me: so long till the talk is open. */ exports.OPENS = 4000;
/** His Kleegr stays his for so long without a finger (main.ts, `gives`): that isn't about where the robot stands. */ exports.FINGER = 60_000;
const now = () => performance.now();
let show = 'A', k = 0, why = '', since = -1e9, near = false, talkedAt = -1e9, paused = false;
const hears = new Set();
const goes = (to, w) => { if (to === show)
    return false; show = to; why = w; since = now(); talkedAt = -1e9; hears.forEach((f) => { try {
    f(to, w);
}
catch { /* theirs */ } }); return true; };
exports.state = {
    /** Which of the two it is, or is on its way to. */ get show() { return show; },
    /** How far the change is: 0 all of A, 1 all of B, in between while he pulls. */ get k() { return k; }, get moving() { return k !== (show === 'B' ? 1 : 0); },
    /** The same in ARCHITECTURE's words (code/TWO-STATES.md): 'show' = A, 'near' = B. */ get is() { return show === 'A' ? 'show' : 'near'; }, asks(to, w) { return to === 'near' ? this.brings(w || 'touch') : this.leaves(w || 'over'); }, on(f) { return this.hears(f); },
    /** Who asked for it, and when it began (performance.now). */ get why() { return why; }, get since() { return since; },
    /** Somebody stands close right now (CAMERA says so). For whoever wants to know (the showing, a wave of his): it never moves him up. */ get near() { return near; }, get paused() { return paused; },
    /** B, please, at once. Only for what `Brings` names. false: it is B already. */
    brings(w) { return goes('B', w); },
    /** A, please, at once: Start over. Everything else goes by itself (`ticks`). */
    leaves(w) { return goes('A', w); },
    /** CAMERA: somebody stands close and looks this way, or not any more. */
    looks(yes) { near = yes; },
    /** Pause: nobody plays and nobody talks, so he goes down at once. Told five times a second, only the change counts. */ pauses(yes) { if (yes === paused)
        return; paused = yes; if (yes)
        goes('A', 'over'); },
    /** Five times a second, from main.ts. `talks`: a talk runs, or somebody writes. `hand`: how long ago a hand was on his Kleegr, in ms. `left`: he walked away, the camera had him and lost him. */
    ticks(o) {
        const t = now();
        if (o.talks)
            talkedAt = t;
        if (show === 'A' || this.moving)
            return;
        if (t - talkedAt > exports.OVER && (o.left || o.hand > exports.HAND) && t - since > exports.OPENS)
            goes('A', 'over');
    },
    /** pull.ts, in every picture of the change. */ at(n) { k = Math.max(0, Math.min(1, n)); },
    /** Whenever it changes, before anything has moved. Gives back how to stop listening. */ hears(f) { hears.add(f); return () => { hears.delete(f); }; },
};
if (typeof window !== 'undefined')
    Object.assign(window, { klState: exports.state });

},
"src/cam/who.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Watch = void 0;
/** Within a big step. */ const CLOSE = 0.5, /** Still counts as close: he leans back. */ STILL = 0.32, /** A look that misses him, or he glances aside: that isn't gone. */ MISS = 2500, /** So long nobody in the picture: the next one is somebody else. */ OUT = 4000;
class Watch {
    at = -1e9;
    is = false;
    seenAt = -1e9;
    there = false;
    met = false; /** So many walked by and never stopped to look. */
    by = 0;
    /** Does somebody stand close and look over? */ put(g, t) {
        if (g) {
            this.seenAt = t;
            this.there = true;
            if (this.is ? g.near > STILL && !g.away : g.near >= CLOSE && g.stood && !g.away) {
                this.at = t;
                this.is = this.met = true;
            }
        }
        if (this.is && t - this.at > MISS)
            this.is = false;
        if (this.there && t - this.seenAt > OUT) {
            this.there = false;
            if (!this.met)
                this.by++;
            this.met = false;
        }
        return this.is;
    }
}
exports.Watch = Watch;

},
"src/stage/idle.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.idle = idle;
/**
 * WHAT PLAYS WHILE NOBODY TALKS: HIS REAL KLEEGR, not a film any more (Chaim, Dec 29, 7:34 AM: "Maybe we do not need the video at all. Instead, we can have the actual demo system running continuously").
 * It stands where the film stood, with the same four names, so nothing else on the glass had to change. What is shown, and how, is DEMONSTRATION's (window.klRun in his Kleegr); here is only WHEN: the page is open and nobody's visit goes on, no talk, no Pause. It begins on an empty page: whatever the last one made is gone first (`clean`).
 * The way back: `?film` in the address, and his long film plays as before (src/cam/reel.ts).
 */
const cam_1 = req("src/cam/index.ts");
const reel_1 = req("src/cam/reel.ts");
function idle(o) {
    if (/[?&]film\b/.test(location.search)) {
        const f = (0, reel_1.reel)({ ...o, free: () => !o.run()?.on && o.alone() });
        return { off: f.off, get on() { return f.on; }, get shown() { return f.shown; }, get part() { return f.part; } };
    }
    const now = () => performance.now();
    let told = false, nearAt = -1e9;
    // for src/stage/music.ts: the film's music, alone. No picture hangs on it, and it never lies over anything
    const none = document.createElement('video'), film = { video: none, sound: reel_1.SOUND, shown: false, loud: true, get near() { return now() - nearAt < 2500; } };
    Object.assign(window, { klFilm: film });
    /** In our own tests it only runs with ?idle: they look at something else. */ const may = () => (!o.tests || /[?&]idle\b/.test(location.search)) && o.free(), runs = () => !!o.run()?.idle;
    setInterval(() => { const g = cam_1.cam.gaze(); if (g && g.near > 0.17)
        nearAt = now(); o.run()?.idles?.(may()); if (!told && runs()) {
        told = true;
        o.note?.(`Kleegr shows itself, ${(now() / 1000).toFixed(0)} s after the page`);
    } }, 100);
    return { off: () => undefined, shown: false, get on() { return runs() || may(); }, get part() { return runs() ? o.run()?.part ?? '' : ''; } };
}

},
"src/cam/reel.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SOUND = void 0;
exports.reel = reel;
/**
 * HIS LONG FILM while nobody talks and nothing is pressed, also when somebody stands there and looks (Chaim, Dec 28, 10:34 PM: "If somebody stands there but doesn't talk, it's almost like nobody is there because if nobody is there the video plays. It's the same thing: still, people should want to see"). It is the film as it is, nothing of ours on it but the small button (10:32 PM). (Before that,Chaim, Dec 28, 10:16 PM: "While he is waiting for the people, the following video from the link below should be played with his own music. When someone comes, that music will slow down and he will start trying to see if that person wants to talk to him ... this video will only be there playing while no one talks. On the actual video there should be a small play and pause so I can also pause that music as well").)
 * It lies over his Kleegr in the middle and nowhere else. Somebody comes: it goes on, only its music goes down, and the robot says hello over it. He says a word, waves, presses or touches: it is gone that moment, and the next time it goes on where it was.
 * Pause stops the robot alone; the film comes by itself, with its music (Dec 28, 11:28 PM: "when I pause the main music, that means I pause the robot. However the background music needs to play automatically"). Its own small button turns only its music off and on, the picture always goes on (11:30 PM: "it shouldn't pause the video. It should just pause the music but the actual video, I should still be able to see").
 * THE PICTURE HERE IS ALWAYS MUTE. Its music is played by src/stage/music.ts out of the same file, beside the robot's own, so the two never sound at once: it reads window.klFilm.
 * 13 minutes, 97 MB: it streams from our own site and begins at once, and beside that the whole file comes into the device's own store; from then on it plays without internet too. Doesn't it come, everything is as without it: never a black box.
 */
const index_1 = req("src/cam/index.ts");
const store_1 = req("src/cam/store.ts");
/** The very file of his page (kleegr-features.vercel.app), on our own site (branch files-film); his page is only the second way. Since Dec 28, 11:38 PM with the music he likes better ("I like it better than the other music"): the same picture to the letter, other sound, as loud as the first. Another film = a new name, its size, and PARTS below. */
const FILM = { from: ['/film/kleegr-features-c44acfdc.mp4', 'https://kleegr-features.vercel.app/kleegr-features-2.mp4'], size: 96_706_921, type: 'video/mp4' }, BOX = 'kleegr-film', /** Its sound alone and its first picture, made out of that very file. One big file less to open twice. (Dec 28, 11:33 PM it broke off for him: the file was moved at its other address that very minute. Nothing here hangs on that address any more.) */ SOUND = '/film/kleegr-features-c44acfdc-sound.m4a', PICTURE = '/film/kleegr-features-c44acfdc.jpg';
exports.SOUND = SOUND;
/** So long nobody touches or talks until it begins, ms. */ const QUIET = 7000, OUT = 90, /** The page has just come up and nobody is there: a few seconds, no more. */ FRESH = 2500, /** After the robot's Pause: at once, only not under the same finger. */ ASLEEP = 900; /** Never quite 1: then Chrome gives a film to the screen by a way of its own, and on a computer without a graphics chip the robot was gone as long as it played (Dec 28). */
const FULL = '0.999';
/** The picture has stood for so long (the hall's Wi-Fi): it stays as it is, and goes on when AHEAD seconds of it are here, not in little pieces. */ const STUCK = 1500, AHEAD = 8, /** Slow internet at the beginning: so long its first picture stands there, then he waits as without it, and it's not tried again without the film for LATER. */ STANDS = 25_000, LATER = 120_000;
/** Its fifteen parts and the second each begins at, as they stand written in it (looked at every 6 seconds, Dec 28). For the robot, who watches it: to each new part he makes a face. */
const PARTS = [[0, 'Ask AI'], [43, 'Unified Inbox'], [102, 'Estimates & Invoices'], [132, 'Marketing'], [193, 'Dashboard'], [211, 'Tickets'], [265, 'WhatsApp'], [331, 'Meeting Room'], [385, 'Reviews'], [427, 'Automations'], [463, 'Field Services'], [529, 'Tasks'], [577, 'AI'], [709, 'Calendars'], [763, 'Pipeline']];
function reel(o) {
    const quick = /[?&]film\b/.test(location.search), idle = quick && o.tests ? 1500 : QUIET;
    if (o.tests && !quick)
        return { off: () => undefined, on: false, shown: false, part: '' };
    const box = document.createElement('div'), v = document.createElement('video'), b = document.createElement('button');
    box.id = 'reel';
    v.setAttribute('aria-hidden', 'true');
    b.id = 'reel-plays';
    b.type = 'button';
    box.append(v, b);
    Object.assign(box.style, { position: 'absolute', inset: '0', zIndex: '2', opacity: '0', pointerEvents: 'none', /* the film's own dark blue: it stands over the picture too, where his hands hang down, quiet and always the same, and the picture ends cleanly on it. Not its edge drawn on: that was stripes under his chin (TESTING 130) */ background: '#09112c', overflow: 'hidden' });
    Object.assign(v.style, { position: 'absolute', display: 'block', objectFit: 'contain' });
    v.crossOrigin = 'anonymous';
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.disablePictureInPicture = true;
    let pic = false;
    const p = new Image();
    p.onload = () => { pic = true; v.poster = PICTURE; };
    p.src = PICTURE;
    Object.assign(b.style, { position: 'absolute', display: 'grid', placeItems: 'center', padding: '0', border: '0', borderRadius: '50%', background: 'rgba(16,18,40,.5)', color: '#fff', cursor: 'pointer', touchAction: 'manipulation' });
    o.mid.append(box);
    let on = false, seen = performance.now(), stops, /** Where the picture comes from. */ from = 'nowhere', kept = '', stand = 0, again = 0, bad = 0, /** Which of the two addresses. */ way = 0, moved = 0, dry = 0, was = -1, nearAt = -1e9, /** He turned its music off. */ quiet = false, first = true, /** Only its first picture stands there, since when. */ still = 0, tired = 0, holds = false, fresh = true, due = 0;
    const now = () => performance.now(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), slow = () => Math.min(600_000, 20_000 * 2 ** bad++);
    /** From this one on, at the same place. */ const takes = (src, is) => { from = is; holds = false; dry = now(); v.src = src; v.load(); if (on) {
        still ||= now();
        plays();
    } };
    v.addEventListener('progress', () => { dry = now(); });
    v.addEventListener('loadedmetadata', () => { if (stand > 0.5 && stand < v.duration - 1)
        v.currentTime = stand; });
    v.addEventListener('timeupdate', () => { if (v.currentTime > 0)
        stand = v.currentTime; });
    v.addEventListener('error', () => { if (from === 'nowhere')
        return; if (from === 'kept')
        kept = '';
    else
        way = (way + 1) % FILM.from.length; const next = from === 'stream' && way > 0; from = 'nowhere'; again = now() + (next ? 600 : slow()); if (next || bad === 1)
        o.note?.(`film: it didn't come (${v.error?.message || v.error?.code})`); if (on && pic && next)
        still ||= now();
    else
        off('it does not come', false); });
    /** The whole of it onto the device, once (store.ts). Never while somebody talks, and never when the picture itself still waits for its next seconds. */ let tries = 0;
    const keeps = async () => {
        try {
            let whole = false;
            const at = now();
            setTimeout(() => { whole = true; }, quick ? 3000 : 25_000);
            void navigator.storage?.persist?.().catch(() => false);
            const b = await (0, store_1.stores)(FILM, { box: BOX, may: () => whole && navigator.onLine !== false && (on || o.free()) && (from !== 'stream' || v.readyState > 3) });
            kept = URL.createObjectURL(b);
            if (now() - at > 3000)
                o.note?.('film: all of it is on the device');
        }
        catch (e) {
            if (tries++ < 6)
                setTimeout(() => void keeps(), slow());
            else
                o.note?.(`film: only streamed (${e.message})`);
        }
    };
    /** Somebody is within about two and a half meters. In a full hall there's always somebody further off. */ const comes = () => { const g = index_1.cam.gaze(); return !o.asleep?.() && !!g && (g.near > 0.17 || !!g.hand); };
    /** The whole film, nothing cut off, in the place LAYOUT gives it (room.ts, filmOf); without that in the middle. The button lies in its lower right corner, over the little strip at the bottom: at the left the name of each part is written. */
    let sat = '';
    const fits = () => { const w = o.mid.clientWidth, h = o.mid.clientHeight, at = o.mid.style, n = (k) => parseFloat(at.getPropertyValue(`--film-${k}`)), k = Math.min(w / 16, h / 9), r = n('w') > 0 ? { x: n('x'), y: n('y'), w: n('w'), h: n('h') } : { x: (w - k * 16) / 2, y: (h - k * 9) / 2, w: k * 16, h: k * 9 }, is = `${w} ${h} ${Object.values(r).join(' ')}`; if (is === sat)
        return; sat = is; const s = Math.round(Math.max(40, Math.min(60, r.w * 0.053))), px = (x) => `${Math.round(x)}px`; Object.assign(v.style, { left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h) }); Object.assign(b.style, { width: px(s), height: px(s), left: px(r.x + r.w * 0.984 - s), top: px(r.y + r.h * 0.915 - s) }); };
    /** Its music may sound. */ const loud = () => !quiet;
    let shows = '';
    const HORN = '<path d="M4 9.2v5.6c0 .5.4.9.9.9h2.9l4.3 3.7c.6.5 1.5.1 1.5-.7V5.3c0-.8-.9-1.2-1.5-.7L7.8 8.3H4.9c-.5 0-.9.4-.9.9z"/>', LINE = 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"', WAVES = `<path d="M16.4 9.2c1.5 1.6 1.5 4 0 5.6M19 6.7c2.9 3 2.9 7.6 0 10.6" ${LINE}/>`, CROSS = `<path d="M16.6 9.6l4.8 4.8M21.4 9.6l-4.8 4.8" ${LINE}/>`;
    /** A sound gets out of this page: with an open camera also without any touch (MUSIC). */ const sounds = () => { const k = window.klMusic?.is?.state; return k === 'running' || k !== 'suspended' && (navigator.userActivation?.hasBeenActive ?? true); };
    /** Waves as long as one hears it, else a cross: also before the first touch of the day, when no browser lets a sound out. */ const draws = () => { const is = loud() && sounds() ? 'on' : 'off'; if (is === shows)
        return; shows = is; b.innerHTML = `<svg viewBox="0 0 24 24" width="58%" height="58%" fill="currentColor" aria-hidden="true">${HORN}${is === 'on' ? WAVES : CROSS}</svg>`; b.setAttribute('aria-label', is === 'on' ? "Turn the video's music off" : "Turn the video's music on"); };
    /** What stood on it as the finger came down: the same finger lets the sound out. */ let meant = '';
    b.addEventListener('pointerdown', () => { meant = shows; });
    b.addEventListener('click', () => { if (!on)
        return; quiet = (meant || shows) === 'on'; meant = ''; o.note?.(`film: he turned its music ${quiet ? 'off' : 'on'}`); draws(); });
    const up = () => { if (!on) {
        v.pause();
        return;
    } still = 0; holds = false; moved = now(); if (first) {
        first = false;
        o.note?.(`film: it plays, ${from === 'kept' ? 'from the device' : 'streamed'}, ${(now() / 1000).toFixed(0)} s after the page`);
    } }, shows_ = () => { box.style.transition = 'opacity .6s'; box.style.opacity = FULL; box.style.pointerEvents = 'auto'; };
    const plays = () => void v.play().then(() => { if (on)
        shows_(); up(); }, (e) => { if (e.name === 'AbortError' || !on)
        return; off('it may not play', false); seen = now() + 20_000; });
    /** It comes. Not here yet (slow internet): its first picture stands there meanwhile, and the film begins in it. */
    const begins = (late) => { const has = from !== 'nowhere' && v.readyState > 2; if (on || !has && !(late && pic && now() > tired))
        return; on = true; clearTimeout(stops); fits(); draws(); moved = now(); still = has ? 0 : now(); if (!has) {
        o.note?.('film: its first picture stands, the film is on its way');
        shows_();
    } if (from !== 'nowhere')
        plays(); };
    /** `his`: he did it, so the next time one hears it again, whatever he had pressed on it. */ const off = (why, his = true) => { seen = now(); if (his)
        quiet = false; if (!on)
        return; on = false; still = 0; holds = false; fresh = false; const had = box.style.opacity === FULL; box.style.transition = `opacity ${OUT}ms`; box.style.opacity = '0'; box.style.pointerEvents = 'none'; stops = setTimeout(() => v.pause(), OUT + 40); if (had)
        o.note?.(`film: away, ${why}`); };
    addEventListener('resize', fits);
    setInterval(fits, 500);
    document.addEventListener('visibilitychange', () => { if (document.hidden)
        off('the page is hidden', false); });
    setTimeout(() => void keeps(), quick ? 500 : 3000);
    /** The stream, as soon as the page itself has all it needs. */ const gets = (t) => { if (from === 'nowhere' && t > again && t > (quick ? 0 : document.readyState === 'complete' ? 1500 : 4500))
        takes(FILM.from[way], 'stream'); };
    /** It should come, has no picture, and nothing more arrives: once more, from the same place. */ const again_ = (t) => { if (from === 'nowhere' || v.readyState > 2 || t - seen < idle)
        dry = t;
    else if (t - dry > 9000) {
        o.note?.('film: no picture, once more');
        takes(from === 'kept' ? kept : FILM.from[way], from);
    } };
    setInterval(() => {
        if (document.hidden)
            return;
        const t = now(), z = !!o.asleep?.(), who = comes();
        if (who || o.asks?.())
            nearAt = t;
        if (!on) {
            if (kept && from !== 'kept')
                takes(kept, 'kept');
            else
                gets(t);
            if (!o.free()) {
                fresh = false;
                seen = Math.max(seen, t);
                return;
            }
            const rest = Math.min(idle, z ? ASLEEP : fresh ? FRESH : idle);
            if (t - seen <= rest)
                due = 0;
            else
                due ||= t;
            if (due && (t - due > 4000 || (o.ready?.() ?? true)))
                begins(t > 2500 && t - seen > rest + 500);
            if (!on)
                again_(t);
            return;
        }
        if (!o.free() && !o.asks?.()) {
            off('somebody is there');
            return;
        }
        draws();
        if (still) {
            if (t - still > STANDS) {
                tired = t + LATER;
                off('the internet is slow', false);
                from = 'nowhere';
                again = t + 10_000;
                return;
            }
            if (kept && from !== 'kept')
                takes(kept, 'kept');
            else if (holds) {
                const b = v.buffered;
                for (let i = 0; i < b.length; i++)
                    if (v.currentTime >= b.start(i) - 0.1 && v.currentTime <= b.end(i) && b.end(i) - v.currentTime >= Math.min(AHEAD, v.duration - v.currentTime - 0.5)) {
                        holds = false;
                        plays();
                        break;
                    }
            }
            else {
                gets(t);
                again_(t);
            }
            moved = t;
            return;
        }
        if (v.currentTime !== was || v.paused && !v.ended) {
            was = v.currentTime;
            if (v.currentTime > 0)
                moved = t;
        }
        if (v.paused && box.style.opacity === FULL)
            void v.play().catch(() => undefined);
        if (t - moved > STUCK) {
            still = t;
            holds = true;
            v.pause();
            o.note?.(`film: waits for more at ${v.currentTime.toFixed(0)} s`);
            return;
        }
        // it plays all night: at the end of a round it goes over to the one on the device
        if (kept && from === 'stream' && v.duration - v.currentTime < 0.4) {
            stand = 0;
            takes(kept, 'kept');
            void v.play().catch(() => undefined);
        }
    }, 50);
    const film = { video: v, get sound() { return from === 'kept' ? kept : SOUND; }, get shown() { return on && !still; }, get loud() { return loud(); }, get near() { return now() - nearAt < 2500; } };
    Object.assign(window, { klFilm: film });
    // for the glass (LAYOUT: "Start demo" comes up large): html[data-near] as long as somebody stands close and the film plays. Not for whoever only walks past
    let close = 0, closeAt = -1e9;
    setInterval(() => { const t = now(); if (comes()) {
        close ||= t;
        closeAt = t;
    }
    else if (t - closeAt > 900)
        close = 0; const h = document.documentElement, yes = on && !o.asleep?.() && ('near' in h.dataset ? t - closeAt < 4000 : !!close && t - close > 700); if (yes !== ('near' in h.dataset)) {
        if (yes)
            h.dataset.near = '';
        else
            delete h.dataset.near;
    } }, 100);
    return { off, get on() { return on || (from !== 'nowhere' && o.free()); }, get shown() { return on; }, get part() { return on && !still ? PARTS.filter(([s]) => v.currentTime >= s).pop()?.[1] ?? '' : ''; } };
}

},
"src/cam/store.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PIECE = void 0;
exports.stores = stores;
/**
 * A LONG FILM COMES ONTO THE DEVICE, whole, so it plays on when the hall's internet is gone. In pieces of four million letters: each one stays the moment it's here, so a page that opens anew, a talk in between or a line that broke costs one piece at most.
 * While somebody talks nothing of it comes in: the talk has the same Wi-Fi (`may`). The piece on its way then is thrown away at once.
 */
exports.PIECE = 4_000_000;
async function stores(f, o) {
    const box = await (o.caches ?? caches).open(o.box), get = o.fetch ?? fetch, step = o.step ?? 250, wait = (ms) => new Promise((r) => setTimeout(r, ms)), of = f.from[0], n = Math.ceil(f.size / exports.PIECE), key = (i) => `${new URL(of, location.href).href}?piece=${i}`;
    // the version before kept it as one
    for (const u of f.from) {
        const b = await (await box.match(u))?.blob();
        if (b?.size === f.size)
            return b;
    }
    const parts = [], mine = new Set();
    for (let i = 0; i < n; i++)
        mine.add(key(i));
    for (const k of await box.keys())
        if (!mine.has(k.url))
            await box.delete(k);
    let wrong = 0;
    for (let i = 0; i < n;) {
        const a = i * exports.PIECE, z = Math.min(f.size, a + exports.PIECE) - 1, had = await (await box.match(key(i)))?.blob();
        if (had?.size === z - a + 1) {
            parts[i++] = had;
            continue;
        }
        while (!o.may())
            await wait(step);
        const stop = new AbortController(), from = Date.now(), eye = setInterval(() => { if (!o.may() || Date.now() - from > 120_000)
            stop.abort(); }, step);
        try {
            const r = await get(f.from[wrong % f.from.length], { headers: { range: `bytes=${a}-${z}` }, signal: stop.signal, /* past the browser's own store: there it and the picture would wait for each other */ cache: 'no-store', priority: 'low' }), all = Number(/\/(\d+)$/.exec(r.headers.get('content-range') ?? `/${f.size}`)?.[1]);
            if (r.status !== 206 || all !== f.size)
                throw new Error(`${r.status}, ${all}`);
            const b = await r.blob();
            if (b.size !== z - a + 1)
                throw new Error('not whole');
            await box.put(key(i), new Response(b, { headers: { 'content-type': f.type } }));
            wrong = 0;
        }
        catch (e) { /* a talk began: no fault */
            if (!o.may())
                continue;
            if (++wrong > 8)
                throw e;
            await wait(Math.min(60_000, step * 8 * 2 ** wrong));
        }
        finally {
            clearInterval(eye);
        }
    }
    return new Blob(parts, { type: f.type });
}

},
"src/stage/one.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.edgeOf = exports.lies = void 0;
exports.one = one;
/**
 * HE AND KLEEGR ARE ONE THING (Chaim, Dec 29, 7:34 AM: "the robot does not sit well with the screen ... They do not look like they belong together. I want them to feel like one complete system"). What was missing is what every eye looks for: he shines, and nothing beside him was lit; he leans, and nothing gave.
 * So his light lies on the frame of his Kleegr where he is, he throws a soft shadow over the edge, the frame stands before him and not behind him, each hand has its own small dark one under it when it comes down, and the glass gives a little under his weight and springs back.
 * It goes by where he and his hands really are, and by which edge is his: the upper one when he stands over it, the lower one when he stands under it. Nothing of it can be pressed, only transform and opacity move, and what's to read on the page stays as clear as it was.
 */
req("src/stage/one.css");
const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
/** How near a hand is to the edge: 1 it lies on it, 0 it has nothing to do with it. */ const lies = (y, edge, r) => lim(1.25 - Math.abs(y - edge) / (r * 0.24));
exports.lies = lies;
/** Which edge is his, and where it is. */ const edgeOf = (r) => { const y = r.at.low + r.face.y, a = r.at.mid, b = r.at.mid + r.mid; return Math.abs(y - a) <= Math.abs(y - b) ? { y: a, way: 1 } : { y: b, way: -1 }; };
exports.edgeOf = edgeOf;
function one(o) {
    const box = document.createElement('i'), part = (c) => { const e = document.createElement('i'); e.className = c; box.append(e); return e; };
    box.id = 'one';
    box.setAttribute('aria-hidden', 'true');
    const cast = part('cast'), rim = part('rim'), under = [part('under'), part('under')];
    o.shelf.after(box);
    let give = 0, v = 0, kick = 0, last = performance.now(), was = '', sat = [0, 0], size = '';
    const put = (e, t, k) => { if (e.style.transform !== t)
        e.style.transform = t; const q = k < 0.02 ? '0' : k.toFixed(2); if (e.style.opacity !== q)
        e.style.opacity = q; };
    const step = (t) => {
        requestAnimationFrame(step);
        const dt = Math.min(0.05, (t - last) / 1000);
        last = t;
        const r = o.room(), b = o.body(), L = r.lean;
        if (!L || !b || o.off()) {
            if (was !== 'off') {
                was = 'off';
                box.style.display = 'none';
                o.mid.style.translate = '';
                give = v = 0;
            }
            return;
        }
        if (was === 'off')
            box.style.display = '';
        was = 'on';
        const u = L.u, R = r.face.r * (b.slides.size || 1), x = r.face.x + b.slides.x * r.face.r, e = (0, exports.edgeOf)(r), s = `${Math.round(R)} ${Math.round(u * 100)} ${e.way}`;
        if (s !== size) {
            size = s;
            if (b.rim !== undefined)
                b.rim = e.way === 1 ? 7.5 * u : 0;
            box.style.setProperty('--r', `${R}px`);
            box.style.setProperty('--u', `${u}px`);
            box.dataset.way = String(e.way);
        }
        /* his weight: a hand that lies there leans a little, one that comes down fast gives a push */ let weight = 0;
        const on = [b.l, b.r].map((h, i) => { if (!h || h.behindHim)
            return 0; const k = (0, exports.lies)(h.y.x, e.y, R); if (k > 0.7 && sat[i] < 0.3)
            kick += 26; sat[i] = k; weight += k; return k; });
        v += (-(give - weight * 1.1 * u) * 260 - v * 17 + kick * u * 60 * dt * 8) * dt;
        kick *= Math.pow(0.0004, dt);
        give = lim(give + v * dt, -2 * u, 6 * u);
        const g = Math.round(give) * e.way, T = g ? `0 ${g}px` : '';
        if (o.mid.style.translate !== T)
            o.mid.style.translate = T;
        const y = e.y + g;
        put(rim, `translate(${(x - 1.5 * R).toFixed(1)}px,${(y - (e.way === 1 ? 9 * u : 0)).toFixed(1)}px)`, 1);
        put(cast, `translate(${(x - 1.35 * R).toFixed(1)}px,${(y - (e.way === 1 ? 0 : 0.24 * R)).toFixed(1)}px)`, 1);
        [b.l, b.r].forEach((h, i) => { if (h)
            put(under[i], `translate(${(h.x.x - 0.3 * R).toFixed(1)}px,${(y - 0.075 * R + e.way * 0.05 * R).toFixed(1)}px)`, on[i]); });
        const px = L.page.x, w = L.page.w, clip = `inset(0 ${Math.max(0, innerWidth - px - w + 14 * u).toFixed(0)}px 0 ${(px + 14 * u).toFixed(0)}px)` /* not over the round corners */;
        if (box.style.clipPath !== clip)
            box.style.clipPath = clip;
    };
    requestAnimationFrame(step);
    return { gives: (k = 1) => { kick += 26 * k; } };
}

},
"src/stage/one.css":function(exports,req,module){const e=document.createElement('style');e.textContent="/* His light and his shadow on the edge of his Kleegr (one.ts). --r: how big he is, --u: one unit of the glass. */\n#one{position:absolute;inset:0;pointer-events:none;overflow:hidden}#one i{position:absolute;left:0;top:0;opacity:0;will-change:transform,opacity}\n/* the white frame takes his color where he is, brighter at its upper side, like glass */\n#one .rim{width:calc(var(--r)*3);height:calc(var(--u)*9);background:radial-gradient(closest-side,#7d5cff 0,#8a78ffd9 40%,#a9a6ff66 68%,#c3bcff00)}\n/* his light on the page, violet and never grey, and right at the edge a hair of shadow */\n#one .cast{width:calc(var(--r)*2.7);height:calc(var(--r)*.24);background:radial-gradient(50% calc(var(--u)*7) at 50% 0,#2a128a40 0,#2a128a00),radial-gradient(50% 100% at 50% 0,#7a4cff33 0,#7a5cff17 50%,#7a5cff00)}#one[data-way=\"-1\"] .cast{background:radial-gradient(50% calc(var(--u)*7) at 50% 100%,#2a128a40 0,#2a128a00),radial-gradient(50% 100% at 50% 100%,#7a4cff33 0,#7a5cff17 50%,#7a5cff00)}\n#one .under{width:calc(var(--r)*.56);height:calc(var(--r)*.13);border-radius:50%;background:radial-gradient(closest-side,#3a1aa673 0,#4a2ab833 55%,#5b34c800)}\n";document.head.append(e)
},
"src/stage/row.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.row = row;
/**
 * THE ROW AT THE BOTTOM: the logo, "win big", the code, and nothing else (Chaim, Dec 28, 11:28 PM: "The bottom needs to be 100% clean"). They were three things beside each other, and nobody was told what the code has to do with winning. A small arrow by the same hand that wrote "win big" goes from it to the code: no word more, and one knows where to go.
 * It draws itself once when the page comes and then once in a while. It goes by where the two really stand, whoever moves them, and where the two stand too close (a phone) or far apart (lying) it isn't there.
 */
req("src/stage/row.css");
const EACH = 24_000;
function row(win, code) {
    const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
    s.id = 'to';
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('viewBox', '0 0 120 60');
    s.innerHTML = '<path pathLength="1" d="M5 43C26 14 66 8 108 29"/><path pathLength="1" class="tip" d="M90 13.5C97 18 103 23 110 30C102 32 94 36 88 42"/>';
    win.after(s);
    let was = '?';
    const stands = () => { const a = win.getBoundingClientRect(), b = code.getBoundingClientRect(), p = s.parentElement.getBoundingClientRect(), gap = b.left - a.right, w = Math.min(gap * 0.72, b.width * 0.86), x = a.right + (gap - w) / 2 - p.left + gap * 0.02, y = (b.top + b.bottom) / 2 - p.top - w * 0.27, now = a.width && b.width && gap > 56 && gap < b.width * 2.2 ? `${x.toFixed(0)} ${y.toFixed(0)} ${w.toFixed(0)}` : ''; if (now === was)
        return; was = now; s.style.display = now ? '' : 'none'; if (now)
        s.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${(w / 2).toFixed(1)}px`; };
    const draws = () => { if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches)
        return; s.querySelectorAll('path').forEach((e, i) => e.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1 }], { duration: i ? 260 : 620, delay: i ? 560 : 0, easing: i ? 'ease-out' : 'cubic-bezier(.5,0,.3,1)', fill: 'backwards' })); };
    stands();
    setInterval(stands, 300);
    void document.fonts?.ready.then(() => { stands(); draws(); });
    setInterval(draws, EACH);
}

},
"src/stage/row.css":function(exports,req,module){const e=document.createElement('style');e.textContent="/* The arrow from \"win big\" to the code, by the same hand (row.ts). */\n#to{position:absolute;overflow:visible;pointer-events:none}#to path{fill:none;stroke:#8c26f2;stroke-width:6.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 1.2}\n";document.head.append(e)
},
"src/stage/ball.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ball = void 0;
/**
 * THE AI ITSELF: the ball of light in the center of the bottom, with a small face (src/light/light.ts draws the ball, src/face its face: faces.ts which there are, sense.ts which one fits when). Chaim, Dec 28: "I want people to actually see that it's talking, expressing emotions, and performing actions. It should feel alive, not like a static character."
 * In here stands how it behaves. It knows nothing of the pages: main.ts tells it what happens.
 */
const face_1 = req("src/face/face.ts");
const faces_1 = req("src/face/faces.ts");
const words_1 = req("src/face/words.ts");
const sense_1 = req("src/face/sense.ts");
const light_1 = req("src/light/light.ts");
const body_1 = req("src/body/body.ts");
let body = null, spot = { x: 0, y: 0, r: 60 }, finger = { x: 0, y: 0, t: -1e9 }, /** Whoever stands there, as the camera sees him: -1 to 1 from its middle, and how near. */ man = { x: 0, y: 0, near: 0, tilt: 0, many: 1, t: -1e9 }, rests = false, is = 'off', mic = () => 0;
/** It leans over to what it shows, in halves of itself. */ let lean = { x: 0, y: 0, till: 0 };
let written = () => null;
let held = null;
let tapT = -1e9;
let shows = null, glance = 0, voice = () => 0;
let lastIs = null, works = false, face = null, hands = null, stand = null;
/** WAITING IS ONLY: NOBODY THERE, OR PAUSE (Chaim, Dec 28, 10:19 PM: "He keeps on going back to this position like he's waiting even though I'm here and talking with him"). One place decides it, ten times a second. As long as a talk is open he's with him, however long the silence, whether the camera finds the face or not; and a line that drops for a moment is no goodbye. */
/** He plays by himself for a moment, though nobody is there (stage/pull.ts). */ let playsTill = -1e9, played = false;
let ahead;
let gone = true, /** The page itself said goodbye to him. */ byed = false, lazy = true, told = true, talkAt = -1e9, sawAt = -1e9, /** His last finger. */ usedAt = -1e9; /** After a talk, after a face: so long nobody has left yet. */
const STILL = 12_000, LOST = 5_000, /** Nothing at all of anybody. */ LONG = 90_000;
/** He shows Kleegr around in its order, without a word (window.klRun.on). */ let tours = false, /** When he was at it last, and when he showed something. */ toursAt = -1e9;
const nobody = () => { if (rests)
    return true; const t = performance.now(); if (is !== 'off' || tours) {
    talkAt = t;
    return false;
} if (!gone && t - talkAt > LONG && t - sawAt > LONG)
    gone = true; return gone && t - talkAt > (byed ? 1500 : STILL) && t - sawAt > (byed ? 1500 : LOST); };
const minds = () => { const n = nobody() && now() > playsTill; if (n !== told) {
    told = n;
    try {
        window.klTry?.note?.('pose', n ? `waiting, ${rests ? 'on Pause' : 'nobody there'}` : 'with him');
    }
    catch { /* no log here */ }
} if (n === lazy)
    return; lazy = n; if (rests)
    return; sense.alone(n); if (n) {
    if (!played)
        hands?.does('wave', true);
    played = false;
    body?.look(null);
} hands?.waits(n); };
const now = () => performance.now(), there = () => now() - man.t < 1600, at = () => { const on = shows || now() < lean.till; const s = hands?.slides ?? { x: 0, y: 0, size: 1 }; return { x: spot.x + (on ? lean.x * spot.r * 0.3 : 0) + s.x * spot.r, y: s.y * spot.r + spot.y + (on ? lean.y * spot.r * 0.07 : 0), r: spot.r * s.size }; };
/** THE FIVE SECONDS BEFORE HIS FIRST WORD (Chaim, Dec 29, 10:35 AM: "I want a five second delay before the AI starts speaking"): the press did something at once, one sees it on him. Awake and his eyes on the man in the same moment; then he swings up with the page (swing.ts); up there he straightens himself, looks him in the eyes and takes a breath. Whoever speaks first is listened to: then none of the rest. */
let plays_ = false; /** Where the man had his finger last, and now and then at himself. */
const eyes = () => { if (!plays_ || !body)
    return; const t = now(), k = t - finger.t; if (k < 5000)
    body.look({ x: spot.x + finger.x * innerWidth * 0.4, y: spot.y + finger.y * innerHeight * 0.4 }, 1e6);
else if (Math.floor(t / 1000) % 9 < 2)
    body.look('you', 1e6);
else
    body.look({ x: spot.x + Math.sin(t / 2300) * innerWidth * 0.16, y: spot.y + innerHeight * 0.3 }, 1e6); };
setInterval(eyes, 220);
let begins = 0;
const readies = (go = true) => { const n = ++begins; if (!go)
    return; body?.look('you', 1e6); face?.show('interested', 0.9, 2); face?.lifts(0.6); const later = (ms, f) => { setTimeout(() => { if (n === begins && is !== 'off' && is !== 'talks' && is !== 'thinks' && !rests && mic() < 0.12)
    f(); }, ms); }; let tries = 0; const act = () => { if (hands?.acts.is && /^(?:swings|slides)$/.test(hands.acts.is) && ++tries < 10) {
    later(120, act);
    return;
} hands?.acts.starts('readies', { sure: true, k: 1 }); }; later(1500, act); later(3000, () => { body?.look('you', 1e6); face?.show('happy', 0.75, 2.2); }); };
const leans = (s, ms) => { const dx = s.x - spot.x, dy = s.y - spot.y, m = Math.hypot(dx, dy) || 1, k = Math.min(1, m / (spot.r * 3)); lean = { x: (dx / m) * k, y: (dy / m) * k, till: now() + ms }; };
/** What fits, in a face and small moves. */
const sense = new sense_1.Sense({
    /* PAUSE STOPS HIM TOO (Chaim, Dec 29, 7:34 AM, point 4, and 8:06 AM): no new face, no look around, no sigh; a soft breath, till Go on or a wave */ show: (f, k, sec) => { if (rests)
        return; face?.show(f, k, sec); hands?.acts.feels(f, k, sec); }, base: (f, k) => face?.base(f, k),
    move: (m) => { const l = body; if (!l || rests)
        return; const a = hands?.acts; if (m === 'lift') {
        face?.lifts(0.8);
        a?.pushes(0.6);
    }
    else if (m === 'hop' && a)
        a.starts('bounce', { k: 0.8 });
    else {
        l[m]();
        if (m === 'wave')
            hands?.does('wave', true);
        else
            a?.starts(m === 'nod' ? 'nods' : 'shakes', { k: 0.8 });
    } }, does: (m, sure) => (rests ? false : hands?.does(m, sure) ?? false),
    /** Something hurts: whatever it was doing ends, in the middle, too. */ stops: () => hands?.stops(),
    look: (at_, sec) => {
        const l = body;
        if (!l || shows || rests)
            return;
        if (at_ === 'him') {
            l.look('you', sec);
            return;
        }
        const side = (Math.random() - 0.5) * 2, to = at_ === 'page' && now() - usedAt < 15_000 ? /* there where he pressed */ { x: spot.x + finger.x * innerWidth * 0.4, y: spot.y + finger.y * innerHeight * 0.28 } : at_ === 'page' ? { x: spot.x + side * spot.r * 1.2, y: spot.y + spot.r * 3.2 * (stand?.page ?? -1) } : at_ === 'up' ? { x: spot.x + side * spot.r * 2.5, y: spot.y - spot.r * 4 } : { x: spot.x + (side < 0 ? -1 : 1) * spot.r * 4, y: spot.y - spot.r * side };
        l.look(to, sec);
        if (at_ !== 'around')
            leans(to, sec * 850);
    },
});
/** Ten times a second. Talking, it also looks over to what it talks about, and back to him. */
function lives() {
    const l = body, t = now();
    if (!l)
        return;
    minds();
    if (face && hands)
        face.far = hands.tiny;
    if (hands) {
        hands.ears = () => (is === 'listens' ? mic() : 0);
        hands.acts.him(there() ? { x: man.x, many: man.many } : null);
        hands.still = sense.jokes && is === 'talks';
        if (is === 'listens' && mic() > 0.4)
            hands.letsGo();
    }
    if (works && !shows && !rests && hands?.busy === '')
        hands.does('work', true);
    sense.tick(t / 1000, is === 'listens' ? mic() : 0, voice());
    if (is === 'talks' && !rests && shows && t > glance) {
        glance = t + 3400 + Math.random() * 1600;
        const s = shows;
        l.look(s, 1.3);
        setTimeout(() => { if (is === 'talks')
            l.look('you', 9); }, 1300);
    }
}
let regardT = -1e9;
const seen = { x: -1e9, y: 0, n: 0, let: -1e9 }; /** WHAT HE DOES WHEN SOMETHING IS DONE (Chaim, Dec 28, 9:26 PM: "really really dynamic"): in three minutes nearly every time it was the same jump and the same bounce (counted, Dec 29). Dealt like cards: none comes again before all the others were there. `DONE` with his body, `HANDS` with his hands; `LOOKS`: there's only something to look at. */
const DECK = { done: ['proud', '+thumb', 'nods', 'bounce', '+hips', 'bows', '+thumbs'], great: ['+cheer', '+spin', 'jump', '+thumbs', 'proud'], looks: ['leans', 'perks', '+look'] }, dealt = {};
/** The next one; one he can't do just now stays for the next time. */ function deals(of, k) {
    if (rests || !hands)
        return false;
    let l = dealt[of] ?? [];
    if (!l.length)
        l = dealt[of] = [...DECK[of]];
    for (const x of l) {
        const ok = x[0] === '+' ? !hands.busy && !hands.acts.is && (hands.does(x.slice(1), false) || hands.busy !== '') : hands.acts.starts(x, { k });
        if (ok) {
            l.splice(l.indexOf(x), 1);
            return true;
        }
    }
    return false;
}
exports.ball = {
    mount(host) {
        const canvas = document.createElement('canvas');
        host.replaceChildren(canvas);
        face = new face_1.Face(host);
        hands = new body_1.Body(host);
        hands.written = () => written();
        hands.onheld = held;
        hands.lips = () => face?.lips ?? { zoom: 1, side: 0 };
        hands.onlook = (to, s) => body?.look(to, s);
        hands.acts.face = (f, s) => face?.show(f, 0.85, s);
        hands.onface = (w) => { if (faces_1.NAMES.includes(w))
            face?.show(w, 0.9, 3);
        else {
            const q = Object.prototype.hasOwnProperty.call(words_1.WORDS, w) ? words_1.WORDS[w] : null;
            if (q)
                face?.show(q[0], Math.max(0.6, q[1]), 3);
        } };
        hands.waits(true);
        if (stand)
            hands.stands(stand, spot);
        body = new light_1.Light({ host, canvas, face, body: hands, first: (ms) => { const f = ahead; ahead = undefined; f?.(ms); }, line: false, size: () => [host.clientWidth || 1, host.clientHeight || 1], who: () => (now() - finger.t < 2600 ? { x: finger.x, y: finger.y } : there() ? { x: man.x, y: Math.max(-1.6, man.y * 1.6), tilt: man.tilt } : null) });
        body.mouth = true;
        body.places({ home: at, side: at });
        body.stands();
        body.prepare();
        setInterval(lives, 100);
    },
    place(s, /** Where its hands may be, in parts of it: never on a button. */ h) { spot = s; if (h) {
        stand = h;
        hands?.stands(h, s);
    } body?.stands(); },
    /** The edge he leans on goes up or down right now, and he with it (stage/pull.ts). */
    /** Once, in the next picture and before he is drawn in it: what moves together with him stands where he stands, on a slow device too (else his body lay over his Kleegr for one picture when the edge sprang back). Without him it runs by itself. */ next(f) { ahead = f; requestAnimationFrame(() => requestAnimationFrame((ms) => { if (ahead === f) {
        ahead = undefined;
        f(ms);
    } })); },
    lifts(s, h) { const a = at(); spot = s; stand = h; hands?.lifts(h, s); const b = at(); body?.goes(b.x - a.x, b.y - a.y, b.r - a.r); },
    /** Nobody is there, and for so long he doesn't wait but plays. */ plays(ms) { if (rests || !nobody())
        return; playsTill = now() + ms; played = true; minds(); hands?.acts.wakes(); },
    /** The camera sees somebody: where his face is, -1 to 1 from the left and the top of the glass, and how near, 0 to 1. Again at least once a second; null: nobody. Its eyes go with him. */
    follows(p) { if (rests) {
        man.t = -1e9;
        return;
    } /* a number that is none takes the whole face away for good */ /* a number that is none takes the whole face away for good */ if (p && ![p.x, p.y, p.near ?? 0, p.tilt ?? 0].every(Number.isFinite))
        return; if (hands?.follow)
        hands.copies(p ? (p.hand ? { x: 0, y: 0, tilt: p.x * 0.12, turn: p.x * 0.4, nod: p.y * 0.25, [p.x < 0 ? 'l' : 'r']: { x: p.x * 2.8, y: 0.3 + p.y * 2.4, is: 'Pointing_Up' } } : { x: p.x, y: p.y, tilt: (p.tilt ?? 0) * 1.6, turn: p.x * 0.35, nod: 0 }) : null, true); sense.gaze(p ? { x: p.x, y: p.y, near: p.near ?? 0.5, many: p.many, hand: p.hand } : null); if (!p) {
        man.t = -1e9;
        return;
    } const c = (v) => Math.max(-1, Math.min(1, v)); if ((p.near ?? 0.5) > 0.3)
        sawAt = now(); man = { x: c(p.x), y: c(p.y), near: p.near ?? 0.5, tilt: p.tilt ?? 0, many: p.many ?? 1, t: now() }; },
    /** Paused: as if nobody was there (Chaim, 9:24 PM). It waits for somebody, takes notice of nothing but a wave, and lights up when it's called back. */
    rests(on) { if (rests === on)
        return; const l = body; if (on) {
        const w = lastIs;
        this.is('off', () => 0, () => 0);
        lastIs = w;
        rests = lazy = true;
        shows = null;
        works = false;
        hands?.shows(null, 1);
        void l?.point(null);
        l?.look(null);
        sense.alone(true);
        sense.at_work(false, '');
        face?.show('calm', 0.5, 0.1);
        hands?.waits(true);
        if (hands)
            hands.halts = true;
        l?.look({ x: spot.x, y: spot.y + spot.r * 1.2 }, 1e9);
        return;
    } rests = lazy = gone = byed = false; if (hands)
        hands.halts = false; sawAt = now(); const w = lastIs; hands?.waits(false); sense.alone(false); l?.look('you', 5); sense.sees('comes'); hands?.acts.starts('perks', { sure: true }); if (w)
        this.is(...w); },
    /** What is written on the glass right now (clear.ts): his long arm goes between it. */ reads(f) { written = f; if (hands)
        hands.written = f; },
    /** What the man did himself in his Kleegr worked. */ worked() { if (rests)
        return; sense.worked(); if (plays_)
        hands?.nods(); }, /** He got something done with his own finger, a message sent, a day set: a nod and a smile, the cheek stays in the hand. */ done() { if (rests || !plays_)
        return; sense.did(true); hands?.nods(); },
    /** THE MAN PLAYS WITH HIS KLEEGR HIMSELF, and he's up there (Chaim, Dec 29, 11:13 AM): his cheek in his hand he watches, his eyes go with the finger. His hands stay off Kleegr the whole time. */ lets(on) { on = on && !rests && is === 'off' && !tours; if (on === plays_)
        return; plays_ = on; if (hands)
        hands.sits = on; if (face)
        face.keen = on ? 1 : 0; if (on) {
        shows = null;
        hands?.shows(null, 1);
        void body?.point(null);
        eyes();
    } },
    /** A finger came down there, -1 to 1 from it: it looks. `his`: the man's own, not ours. Then he is there, however long he says nothing, and it watches what he does (TESTING 131, Dec 29: it yawned at a man who pressed around in his Kleegr). */ sees(x, y, his = false) { if (!Number.isFinite(x) || !Number.isFinite(y))
        return; finger = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)), t: now() }; if (!his || rests)
        return; sawAt = usedAt = now(); if (now() - toursAt < 500) { /* EVERY TOUCH COUNTS, also one on nothing: he looks there, takes his hands off and gives it over (Chaim, Dec 29, 7:38 AM) */
        toursAt = -1e9;
        this.tours(false);
        shows = null;
        hands?.shows(null, 1);
        void body?.point(null);
        gone = byed = lazy = false;
        sense.alone(false);
        hands?.waits(false);
        body?.look({ x: spot.x + finger.x * innerWidth * 0.4, y: spot.y + finger.y * innerHeight * 0.28 }, 1.6);
        sense.yields();
        hands?.does('yours', true);
        return;
    } hands?.acts.calms(); if (lazy) {
        gone = byed = false;
        minds();
        hands?.acts.starts('perks', { sure: true });
    } sense.used(); },
    /** Somebody comes: it's glad and rocks hello. Everybody is gone: it looks around by itself again. */
    /** His finger is somebody too: whoever presses around in his Kleegr is there, though he says nothing and no camera sees him (TESTING 131: he yawned at a man at work). On Pause nobody is. */ touches() { if (rests)
        return; gone = byed = false; sawAt = now(); minds(); },
    greets() { if (rests) {
        this.rests(false);
        return;
    } gone = byed = lazy = false; sawAt = now(); sense.alone(false); hands?.waits(false); body?.look('you', 5); sense.sees('comes'); hands?.acts.starts('perks', { sure: true }); }, leaves() { gone = byed = true; if (is !== 'off')
        return; talkAt = -1e9; shows = null; hands?.shows(null, 1); void body?.point(null); minds(); },
    is(what, talks, hears) {
        const was = is;
        is = what;
        lastIs = [what, talks, hears];
        if (was === 'off' && what !== 'off' && what !== 'talks' && !rests)
            readies();
        else if (what === 'talks' || what === 'off') {
            readies(false); /* his first word: his hands are free for it, he counts from one */
            if (hands?.acts.is === 'readies')
                hands.letsGo();
        }
        if (rests) {
            is = 'off';
            return;
        }
        if (what !== 'off')
            minds();
        if (what === 'talks' && was === 'thinks')
            hands?.letsGo();
        mic = hears;
        const l = body;
        voice = talks;
        if (!l || was === what)
            return;
        if (was === 'thinks')
            l.think(false);
        sense.state(what);
        if (what === 'opens') {
            l.look('you', 4);
        }
        else if (what === 'listens') {
            l.talk(false);
            l.listen(hears);
            l.look('you', 1e6);
        }
        else if (what === 'talks') {
            l.talk(talks);
            l.look('you', 1e6);
            glance = now() + 1500;
        }
        else {
            l.talk(false);
            l.listen(false);
            if (what === 'thinks') {
                l.think(true);
                l.look('you', 1e6);
            }
            else
                l.look(null);
        }
    },
    /** On his Kleegr something is shown there now (pixels of the glass): it leans over, looks there, and some of its light goes around it. null: it's over. */
    shows(s) {
        if (plays_ && s) { /* he only looks there: his hands stay off while the man plays */
            if (now() - finger.t > 1500)
                body?.look(s, 1.6);
            return;
        }
        const l = body;
        if (!l || (rests && s) /* on Pause his finger goes nowhere, though a light moves on */)
            return;
        if (!s) {
            if (!shows || now() - tapT < 420 /* the push is seen to its end, though what he pressed is gone */)
                return;
            shows = null;
            seen.let = now();
            hands?.shows(null, 1);
            void l.point(null);
            l.look('you', 4);
            return;
        }
        const far = shows ? Math.abs(shows.x - s.x) + Math.abs(shows.y - s.y) + Math.abs(shows.w - s.w) + Math.abs(shows.h - s.h) : 1e9;
        if (far < 1)
            return;
        const same = far < 60;
        shows = s;
        hands?.shows(s, innerWidth);
        if (same) {
            if (tours)
                l.look(s, 1e6);
            else
                l.follow(s);
            return;
        }
        leans({ x: s.x + s.w / 2, y: s.y + s.h / 2 }, 2600);
        if (is === 'off' && !tours && (hands?.tiny ?? 0) > 0.5 && now() - usedAt < 30_000) { /* "Try this one": he has let go of his Kleegr, now he offers him something there. He looks at it, then at him */
            l.look(s, 1.3);
            face?.show('playful', 0.95, 5);
            face?.lifts(0.8);
            setTimeout(() => { if (shows)
                l.look('you', 4); }, 1300);
        }
        else if (tours)
            l.look(s, 1e6);
        else
            void l.point(s);
        glance = now() + 1600;
    },
    /** His arm is in again: he stands below and looks at it, with all of him (Block 14, 2: "then he stands below and looks at it"). Told again as long as it's true. */ regards(p) {
        const t = now();
        if (rests || shows || t - regardT < 350)
            return;
        const fresh = t - regardT > 1600 || Math.hypot(p.x - seen.x, p.y - seen.y) > spot.r * 1.5;
        regardT = t;
        body?.look(p, 0.9);
        hands?.turns(p.x, p.y, 0.8);
        if (is === 'off')
            leans(p, 700);
        if (!fresh)
            return;
        Object.assign(seen, { x: p.x, y: p.y, n: seen.n + 1 });
        if (is === 'off')
            deals(t - seen.let < 1600 ? 'done' : 'looks', 0.8);
    },
    /** The long film plays and nobody is there: which part of it, any word that changes with the part; null: no film. */ watches(part) { sense.watches(part); },
    /** He shows around (Chaim, Dec 28, 10:19 PM: everything in an order, understood without sound): his finger stays on the lit thing till the next one, his eyes too, and nothing flies over the words. */
    tours(on, line = '', /** What he holds up: it says how it stands right now. */ card = '') { sense.at_work(on && is === 'off' && !rests, line, card); if (on)
        toursAt = now(); if (on === tours)
        return; tours = on; if (hands)
        hands.tours = on; if (on) {
        gone = byed = false;
        void body?.point(null);
        minds();
        if (shows)
            body?.look(shows, 1e6);
    }
    else {
        sawAt = now();
        if (shows)
            this.shows(null);
    } },
    /** Both hands on the edge while it goes (swing.ts). */ hangs(p) { hands?.hangs(p); },
    /** Both hands around what he brings (canvas/brings.ts). */ carries(p) { if (!rests || !p)
        hands?.carries(/* somebody writes: his field lies between, what comes comes by itself */ document.documentElement.hasAttribute('data-writes') ? null : p); }, /** He holds a card up beside him (holds.ts). `has`: it has just come into his hand: he looks at it, is pleased, and looks up again. */ holdsUp(p) { hands?.holdsUp(rests ? null : p); }, held(f) { held = f; if (hands)
        hands.onheld = f; }, has(c) { if (rests || !body)
        return; body.look(c, 0.9); /* bad news in his hand is nothing to be pleased about */ /* bad news in his hand is nothing to be pleased about */ if (!sense.bad)
        face?.show('happy', 0.8, 2.6); setTimeout(() => { if (rests || !body)
        return; if (tours && shows)
        body.look(shows, 1e6);
    else
        body.look('you', 4); }, 950); },
    /** What he threw flies off: his eyes go after it (holds.ts). */ after(p) { if (!rests)
        body?.look(p, 0.35); },
    /** His finger is where he points. */ there() { return rests || !hands ? null : hands.there; },
    /** His hand lies on the page there and pulls it along; null: he lets go. */ grabs(p) { if (!rests || !p)
        hands?.grabs(p); },
    /** That is pressed. */ taps() { tapT = now(); body?.tap(); hands?.taps(); }, /** It's pressed in a moment. */ aims() { hands?.aims(); },
    /** It builds something on the page: turned there, both hands at it. */ works(on) { works = on; },
    /** A movement it made up itself (src/body/plan.ts), or from here on it does what the man in front of it does. */ moves(p) { if (is === 'off' && !told)
        sense.busy(); if (rests || !hands)
        return false; const f = p?.follow; hands.follow = f === true; if (f === true)
        sense.alone(false); return f === true || f === false ? true : hands.plays(p); },
    /** It mirrors him right now: only then somebody has to look where his arms are. */ get follow() { return !!hands?.follow; }, /** Where his head and his hands are (src/body/copy.ts); null: not to be seen. */ copies(p) { hands?.copies(p); },
    /** Something good happened: paid, signed, five stars. A big one, and each time another. */ glad() { return deals('great', 0.95); },
    /** One move of its hands or its body: moves.ts knows them. */ does(m, sure = true) { if (!rests)
        hands?.does(m, sure); },
    /** One act of his whole body, by its name (src/body/acts.ts): k how strong, 0 to 1. false: not now. */ acts(name, o) { if (o?.sure && !rests) {
        hands?.gives();
        if (is === 'off' && !told)
            sense.busy();
    } return !rests && !!hands?.acts.starts(name, o); },
    /** The words he's saying and at which one he is: his hands talk along. */ speaks(m) { hands?.acts.speaks(m); },
    /** Another page stands there: it looks up at it, and is pleased. */
    opened: -1e9, opens(s) { this.opened = now(); const l = body; if (!l || is === 'listens')
        return; l.look(s, 1.5); leans(s, 1300); hands?.turns(s.x, s.y, 1.5); if (is !== 'thinks')
        setTimeout(() => { if (!shows && is !== 'thinks')
            l.look('you', 4); }, 1500); },
    /** What it feels, for so many seconds, or one move. */
    feel(m, s) { const l = body; if (!l)
        return; if (m === 'hop' && hands)
        hands.acts.starts('bounce');
    else if (/^(?:nod|shake|wave|hop)$/.test(m))
        l[m]();
    else
        sense.named(m, s); },
    /** What he said, whole; what it says itself, as far as it's written. Its face goes with it. */ he(text) { gone = byed = false; sense.he(text); }, says(text) { sense.it(text); },
    /** What the camera saw him do (src/cam). On Pause nobody is there for it, till he waves. */ seen(e) { if (!rests || e === 'waves')
        sense.sees(e); },
    /** For our own checks: any face, by its name. */ face(f, k = 0.9, s = 4) { face?.show(f, k, s); }, sense,
    get body() { return body; }, get hands() { return hands; },
};

},
"src/face/face.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Face = void 0;
/**
 * HIS FACE, ALIVE. It knows how it feels (show), and does the rest by itself: every part goes where it should like something soft with weight, so one feeling flows into the next, also when it's interrupted; it blinks, its eyes are never quite still, its mouth follows its own voice and keeps the feeling while it talks.
 * light.ts asks it in every picture (step, draw). What it should feel, and when, comes from sense.ts by way of src/stage/ball.ts.
 */
const faces_1 = req("src/face/faces.ts");
const draw_1 = req("src/face/draw.ts");
const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), KEYS = Object.keys(faces_1.CALM);
/** How quick a part is, and how much it swings over. The eyes first, the brows with them, the mouth a little later, the head last: like a man. */
const HOW = { up: [330, 0.82], lo: [300, 0.86], lean: [220, 0.9], big: [230, 0.55], pupil: [120, 0.7], gx: [120, 0.85], gy: [120, 0.85], away: [90, 1], brow: [130, 1], high: [210, 0.62], slope: [170, 0.75], bow: [150, 0.66], open: [190, 0.7], wide: [170, 0.68], round: [220, 0.85], tilt: [60, 0.62], near: [70, 0.6], blush: [16, 1], tear: [22, 1], sweat: [40, 1], zz: [20, 1], star: [110, 0.8], heart: [150, 0.6], dark: [70, 0.78], tongue: [190, 0.7], bounce: [60, 1], shiver: [60, 1], sway: [20, 1] };
class Part {
    x;
    k;
    d;
    v = 0;
    constructor(x, k, d) {
        this.x = x;
        this.k = k;
        this.d = d;
    }
    go(to, dt) { const n = Math.max(1, Math.ceil(dt / 0.017)), h = dt / n, c = 2 * this.d * Math.sqrt(this.k); for (let i = 0; i < n; i++) {
        this.v += ((to - this.x) * this.k - this.v * c) * h;
        this.x += this.v * h;
    } return this.x; }
}
class Face {
    /** How it is when nothing happens: sense.ts makes it a little warmer or more careful. */ rest = faces_1.CALM;
    name = 'calm';
    strength = 0;
    till = 0;
    want = faces_1.CALM;
    now_ = 0;
    parts = new Map();
    f = structuredClone(faces_1.CALM);
    blinkAt = 1.4;
    twice = false;
    shut = 0;
    flick = { x: 0, y: 0, at: 0 };
    flash = 0;
    flashAt = -9;
    says = { v: 0, at: 0, wide: 1, round: 0 };
    loud = 0;
    mouth = { open: new Part(0, 620, 0.62), wide: new Part(1, 260, 0.6), round: new Part(0, 260, 0.8) };
    off = 0;
    canvas;
    c;
    size = 0;
    px = 1;
    clean = true;
    constructor(host) { const c = (this.canvas = document.createElement('canvas')); c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;will-change:transform'; host.append(c); this.c = c.getContext('2d'); }
    /** It feels that, so strongly (0 to 1), for so many seconds; then it goes back by itself. */
    show(name, strength = 0.8, seconds = 2.6) {
        if (name === 'wow' || name === 'startled') {
            this.blinkAt = this.now_ + 1.6;
            this.shut = 0;
        } /* eyes that fly open don't close first */
        else if (name !== this.name && Math.abs(strength) > 0.35 && this.now_ - this.blinkAt < -0.25 && Math.random() < 0.55)
            this.blinkAt = this.now_ + 0.02; /* most people blink when their face changes */
        this.grand = strength >= 1;
        this.big = this.grand ? 1.52 : name === 'bored' || name === 'waits' ? 1.22 : 1;
        this.name = name;
        this.strength = strength;
        this.till = this.now_ + seconds;
        this.want = (0, faces_1.at)(name, strength, this.rest);
    }
    /** He asked to see it: the whole face comes bigger, so one sees it from two meters (Chaim, 9:22 PM, "Can you smile?"). */ big = 1; /** Asked for: also its mouth and its brows are drawn stronger, and stay while he talks (Dec 29: from five steps away the 1.36 of before was a small smile in a big ball). */
    grand = false;
    g_ = new Part(0, 90, 0.8);
    calm_ = 1;
    size_ = new Part(1, 90, 0.62); /** How big it is drawn right now, and how far its mouth stands to the side (draw.ts), for the hand that lies at it. */
    get lips() { return { zoom: this.size_.x, side: this.f.side * 0.5 }; }
    /** How it is by itself from now on. */ base(name, k) { this.calm_ = name === 'bored' || name === 'waits' ? 1.22 : 1; if (this.now_ >= this.till)
        this.big = this.calm_; this.rest = k > 0.01 ? (0, faces_1.at)(name, k) : faces_1.CALM; if (this.now_ >= this.till)
        this.want = this.rest;
    else
        this.want = (0, faces_1.at)(this.name, this.strength, this.rest); }
    /** He is small on the glass (body.ts, `tiny`): his face takes more of him, its lines are bolder. */ far = 0;
    /** He watches a finger: his eyes go with it, clear to see. */ keen = 0;
    /** Up with the brows for a moment: to underline a word, to greet. */ lifts(k = 1) { this.flash = k; this.flashAt = this.now_; }
    /** Shuts both eyes once. */ blinks() { this.blinkAt = this.now_; }
    get over() { return this.now_ >= this.till; }
    step(s) {
        const { t, dt } = s;
        this.now_ = t;
        if (t >= this.till && this.name !== 'calm') {
            this.name = 'calm';
            this.want = this.rest;
            this.big = this.calm_;
            this.grand = false;
        }
        this.size_.go(Math.min(1.9, this.big * (1 + 0.42 * this.far)), dt);
        const G = lim(this.g_.go(this.grand ? 1 : 0, dt));
        const w = this.want;
        // small life: eyes jump a little now and then, brows and corners of the mouth are never quite still
        if (t > this.flick.at) {
            const q = Math.random() < 0.4 ? 0 : 0.09;
            this.flick = { x: (Math.random() - 0.5) * 2 * q, y: (Math.random() - 0.5) * 1.4 * q, at: t + 0.5 + Math.random() * 1.9 };
        }
        const breath = Math.sin(t * 1.3) * 0.5 + Math.sin(t * 0.71 + 2) * 0.5, up = lim(1 - Math.abs(t - this.flashAt - 0.16) / 0.3) * this.flash;
        if (s.talks && s.talk > 0.62 && s.talk > this.loud + 0.16 && t - this.flashAt > 1.5)
            this.lifts(0.3 + 0.3 * Math.random());
        this.loud += (s.talk - this.loud) * Math.min(1, dt * 5);
        for (const k of KEYS) {
            const to = w[k], how = HOW[k] ?? [150, 0.8];
            for (let i = 0; i < (Array.isArray(to) ? 2 : 1); i++) {
                let v = Array.isArray(to) ? to[i] : to;
                if (s.rests) {
                    const c = faces_1.CALM[k];
                    v = Array.isArray(c) ? c[i] : c;
                    if (k === 'up')
                        v = -0.08;
                    else if (k === 'bow')
                        v = 0.3;
                    else if (k === 'wide')
                        v = 0.62;
                }
                else if (k === 'high')
                    v += up * 0.9 + breath * 0.05;
                else if (k === 'brow')
                    v = Math.max(v, up * 0.8);
                else if (k === 'bow')
                    v += breath * 0.03;
                else if (k === 'up' && s.hears)
                    v -= 0.03;
                const id = `${k}${i}`;
                let p = this.parts.get(id);
                if (!p)
                    this.parts.set(id, (p = new Part(v, how[0], how[1])));
                const x = p.go(v, dt);
                if (Array.isArray(to))
                    this.f[k][i] = x;
                else
                    this.f[k] = x;
            }
        }
        // blinking
        const b = t - this.blinkAt;
        this.shut = b < 0 ? 0 : b < 0.065 ? b / 0.065 : b < 0.1 ? 1 : lim(1 - (b - 0.1) / 0.13);
        if (b > 0.24) {
            this.twice = !this.twice && Math.random() < 0.2;
            this.blinkAt = t + (this.twice ? 0.05 : 1.7 + Math.random() * 3.6);
        }
        // its mouth: shut in every pause, every syllable gets another shape, and the smile stays in it
        const v = s.talks ? lim((s.talk - 0.035) * 1.9) : 0, S = this.says;
        if (v > S.v + 0.05 && t - S.at > 0.11) {
            S.at = t;
            const k = Math.random();
            S.wide = k < 0.36 ? 1.12 : k < 0.66 ? 0.62 : 0.9;
            S.round = k < 0.36 ? 0 : k < 0.66 ? 1 : 0.35;
        }
        S.v = v > S.v ? v : S.v + (v - S.v) * Math.min(1, dt * 14);
        const k = lim(v * 5), m = this.mouth, f = this.f;
        this.off += ((s.talks ? 1 : 0) - this.off) * Math.min(1, dt * 9);
        m.open.go(0.7 * Math.pow(v, 0.8) * k, dt);
        m.wide.go(S.wide * 0.92, dt);
        m.round.go(S.round, dt);
        {
            const q = this.off * (1 - 0.6 * G);
            f.open = f.open * (1 - q * 0.9) + Math.max(0, m.open.x) * q;
            f.wide = f.wide + (Math.min(1.1, f.wide) * 0.45 + m.wide.x * 0.55 - f.wide) * k * q;
            f.round = f.round * (1 - q) + m.round.x * k * q;
            f.bow = f.bow * (1 - q * 0.25) - 0.3 * k * m.round.x * q;
            f.tongue *= 1 - q;
            f.teeth *= 1 - q;
            f.wave *= 1 - q * 0.8;
        }
        const z = f.sway, sh = f.shiver;
        return { gx: f.gx + this.flick.x, gy: f.gy + this.flick.y, away: lim(f.away), tilt: f.tilt + z * 0.12 * Math.sin(t * 1.7) + sh * 0.02 * Math.sin(t * 41) + f.bounce * 0.05 * Math.sin(t * 7.5), near: f.near, up: f.bounce * (s.talks ? 0.3 : 1) * 0.55 * Math.sin(t * 15) };
    }
    /** x, y, r: the ball in pixels of the glass. */
    /** Something is before him: the face ends there, in pixels of the glass. */ edge = null;
    draw(x, y, r, o) {
        const c = this.c;
        if (!c)
            return;
        if (o.on < 0.02 || r < 4) {
            this.hide();
            return;
        }
        r *= this.size_.x;
        const need = r * 0.84, px = Math.min(2, Math.max(1, o.px));
        let half = this.size; /* it breathes: a new size only when the old one doesn't fit any more */
        if (need > half || need < half * 0.6)
            half = Math.ceil(need * 1.12);
        if (half !== this.size || px !== this.px) {
            this.size = half;
            this.px = px;
            this.canvas.width = this.canvas.height = Math.round(half * 2 * px);
            this.canvas.style.width = this.canvas.style.height = `${half * 2}px`;
        }
        const X = Math.round(x - half), Y = Math.round(y - half);
        this.canvas.style.transform = `translate(${X}px,${Y}px)`;
        c.setTransform(this.px, 0, 0, this.px, 0, 0);
        c.clearRect(0, 0, half * 2, half * 2);
        this.clean = false;
        const e = this.edge;
        if (e !== null) {
            c.save();
            c.beginPath();
            c.rect(0, 0, half * 2, Math.max(0, e - Y));
            c.clip();
        }
        const F = Math.min(1.15, this.far), ly = o.ly * (1 - 0.6 * F);
        let down = (o.down ?? 0) * (1 - 0.6 * F) - (e === null ? 0 : Math.max(0, this.size_.x - 1) * (0.62 - 0.2 * lim(this.g_.x))); /* a big one goes up, so its chin stays over the edge */
        if (e !== null) { /* and however he leans, listens or nods: his mouth never sinks behind his Kleegr. Only when he himself goes down there, his face goes with him */
            const low = Math.asin(lim((e - y) / (0.96 * r) - 0.09 - 0.11 * lim(this.g_.x), -1, 1)), m = 0.33 + ly * 0.31 + down - low;
            if (m > 0)
                down -= m < 0.5 ? m : Math.max(0, 1 - m);
        }
        (0, draw_1.paint)(c, this.f, { x: x - X, y: y - Y, r, turn: o.turn, lx: o.lx * (1 - 0.35 * F * (1 - this.keen)), ly, yaw: (o.yaw ?? 0) * (1 - 0.3 * F) /* so big a face stays on him when he looks up */, down, on: o.on, blink: this.shut, t: o.t, keen: this.keen, loud: Math.max(lim(this.g_.x), 0.75 * Math.min(1.35, this.far)) });
        if (e !== null)
            c.restore();
    }
    hide() { if (this.clean || !this.c)
        return; this.c.setTransform(1, 0, 0, 1, 0, 0); this.c.clearRect(0, 0, this.canvas.width, this.canvas.height); this.clean = true; }
}
exports.Face = Face;

},
"src/face/faces.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NAMES = exports.FACES = exports.CALM = void 0;
exports.at = at;
exports.CALM = { up: [-1, -1], lo: [1, 1], lean: 0, big: 1, pupil: 1, gx: 0, gy: 0, away: 0, brow: [0, 0], high: [0, 0], slope: [0, 0], bow: 0.5, open: 0, wide: 1, round: 0, skew: 0, side: 0, wave: 0, teeth: 0, tongue: 0, blush: 0, tilt: 0, near: 1, star: 0, heart: 0, tear: 0, sweat: 0, zz: 0, dark: 0, bounce: 0, shiver: 0, sway: 0 };
const is = (p) => ({ ...exports.CALM, ...p });
const all = (l) => Object.fromEntries(Object.entries(l).map(([k, p]) => [k, is(p)]));
exports.FACES = all({
    calm: {},
    // glad
    smile: { lo: [0.72, 0.72], bow: 0.72, wide: 1.12, blush: 0.12 },
    happy: { up: [-0.92, -0.92], lo: [0.42, 0.42], bow: 0.86, wide: 1.25, blush: 0.4 },
    beam: { up: [-0.72, -0.72], lo: [-0.36, -0.36], bow: 0.62, open: 0.6, wide: 1.25, blush: 0.55, tongue: 0.3 },
    laughs: { up: [-0.7, -0.7], lo: [-0.42, -0.42], bow: 0.6, open: 0.84, wide: 1.32, blush: 0.5, tongue: 0.4, brow: [0.5, 0.5], high: [0.35, 0.35], bounce: 1 },
    tears_of_joy: { up: [-0.62, -0.62], lo: [-0.44, -0.44], bow: 0.6, open: 0.9, wide: 1.35, blush: 0.55, tongue: 0.45, brow: [0.6, 0.6], high: [0.35, 0.35], slope: [-0.4, -0.4], tear: 0.9, bounce: 1, tilt: 0.1 },
    giggles: { up: [-0.7, -0.7], lo: [-0.36, -0.36], bow: 1, wide: 0.86, blush: 0.7, bounce: 0.45, tilt: 0.06 },
    excited: { big: 1.12, pupil: 1.1, star: 1, bow: 0.62, open: 0.62, wide: 1.2, blush: 0.4, tongue: 0.25, brow: [0.6, 0.6], high: [0.6, 0.6], near: 1.04 },
    loves_it: { up: [-0.9, -0.9], lo: [0.66, 0.66], heart: 1, bow: 0.92, wide: 1.2, blush: 0.6, big: 1.08 },
    proud: { up: [-0.7, -0.7], lo: [0.55, 0.55], bow: 0.84, wide: 1.14, brow: [0.5, 0.5], high: [0.5, 0.5], blush: 0.35, gy: -0.12, skew: 0.12 },
    cool: { dark: 1, bow: 0.5, wide: 0.95, skew: 0.55, brow: [0.5, 0.7], high: [0.2, 0.6], tilt: -0.07 },
    thankful: { up: [-0.86, -0.86], lo: [0.8, 0.8], pupil: 1.16, star: 0.85, bow: 0.66, wide: 0.92, brow: [0.55, 0.55], high: [0.2, 0.2], slope: [-0.7, -0.7], blush: 0.4, tilt: 0.09 },
    shy: { up: [-0.35, -0.35], lo: [0.7, 0.7], gx: -0.45, gy: 0.6, away: 0.85, bow: 0.8, wide: 0.72, blush: 0.95, tilt: 0.12 },
    relieved: { up: [0.3, 0.3], lo: [0.46, 0.46], bow: 0.45, wide: 0.8, open: 0.16, round: 0.2, brow: [0.45, 0.45], high: [0.25, 0.25], slope: [-0.5, -0.5], sweat: 0.55, near: 0.97 },
    phew: { up: [-0.7, -0.7], lo: [-0.36, -0.36], bow: 0.58, open: 0.5, wide: 1.2, sweat: 0.9, blush: 0.2 },
    // playful
    wink: { up: [-1, 0.24], lo: [0.8, 0.42], bow: 0.84, wide: 1.1, skew: 0.35, blush: 0.25, tilt: 0.09, brow: [0.45, 0] },
    playful: { up: [-1, -0.7], lo: [0.86, -0.36], bow: 0.8, open: 0.34, wide: 1.1, tongue: 1, tilt: 0.12, brow: [0.6, 0], high: [0.6, 0], blush: 0.25 },
    smirk: { up: [-0.78, -0.86], lo: [0.8, 0.76], gx: 0.35, away: 0.35, bow: 0.42, wide: 0.86, skew: 0.95, side: 0.12, brow: [0.45, 0.8], high: [0, 0.7], tilt: -0.05 },
    silly: { big: 1.08, pupil: 0.86, gx: 0, gy: -0.1, bow: 0.5, open: 0.4, wide: 1.05, tongue: 1, skew: 0.4, tilt: -0.17, brow: [0.7, 0.7], high: [0.8, 0.1], slope: [-0.2, 0.4] },
    eye_roll: { up: [-0.55, -0.55], gy: -1.05, gx: 0.35, away: 1, bow: 0.02, wide: 0.74, skew: 0.35, brow: [0.55, 0.55], high: [0.5, 0.5], tilt: 0.06 },
    deadpan: { up: [-0.62, -0.5], lo: [0.74, 0.7], bow: 0, wide: 0.85, brow: [0.5, 0.85], high: [-0.22, 0.72] },
    kiss: { up: [-1, 0.24], lo: [0.8, 0.42], bow: 0.1, open: 0.2, wide: 0.42, round: 1, blush: 0.6, tilt: 0.08 },
    // curious, and thinking
    curious: { up: [-1, -0.86], big: 1.06, pupil: 1.08, bow: 0.3, wide: 0.7, side: 0.08, brow: [0.85, 0.6], high: [0.95, 0.05], slope: [-0.15, 0.2], tilt: 0.14, near: 1.035 },
    interested: { big: 1.07, pupil: 1.12, bow: 0.46, wide: 0.86, tilt: 0.05, near: 1.02 },
    peers: { up: [-0.42, -0.42], lo: [0.55, 0.55], pupil: 1.02, bow: 0.12, wide: 0.6, brow: [0.7, 0.7], high: [-0.15, 0.25], slope: [0.35, 0.1], near: 1.07, tilt: -0.06 },
    asks: { bow: 0.12, open: 0.22, wide: 0.5, round: 0.8, brow: [0.7, 0.7], high: [0.6, 0.6], slope: [-0.35, -0.35], tilt: 0.12, big: 1.05 },
    thinks: { up: [-0.72, -0.72], gx: 0.5, gy: -0.85, away: 1, bow: 0.06, wide: 0.56, side: 0.16, skew: 0.3, brow: [0.55, 0.75], high: [0.05, 0.6], slope: [0.25, -0.1], tilt: -0.07 },
    puzzled: { up: [-0.8, -1], bow: -0.12, wide: 0.66, wave: 0.8, brow: [0.8, 0.8], high: [-0.05, 0.7], slope: [0.45, -0.15], tilt: 0.13 },
    doubts: { up: [-0.36, -0.7], lo: [0.7, 0.8], gx: 0.3, away: 0.3, bow: -0.06, wide: 0.7, skew: 0.35, brow: [0.8, 0.8], high: [-0.2, 0.75], slope: [0.35, 0], tilt: -0.08 },
    idea: { big: 1.12, star: 1, gy: -0.3, away: 0.4, bow: 0.6, open: 0.4, wide: 0.92, brow: [0.8, 0.8], high: [1, 1], near: 1.04 },
    // surprised
    wow: { big: 1.18, pupil: 0.94, bow: 0, open: 0.62, wide: 0.58, round: 1, brow: [0.7, 0.7], high: [0.95, 0.95] },
    amazed: { big: 1.24, pupil: 0.84, bow: 0.1, open: 0.95, wide: 0.7, round: 0.9, brow: [0.85, 0.85], high: [1.15, 1.15], near: 0.95 },
    impressed: { big: 1.05, bow: 0.55, open: 0.2, round: 0.4, wide: 0.66, brow: [0.75, 0.75], high: [0.9, 0.9], tilt: 0.05 },
    mind_blown: { big: 1.22, pupil: 0.74, open: 1, wide: 0.72, round: 1, bow: 0, brow: [0.8, 0.8], high: [1.2, 1.2], shiver: 0.35, near: 1.06 },
    startled: { big: 1.25, pupil: 0.72, bow: -0.1, open: 0.3, wide: 0.7, round: 0.5, wave: 0.4, brow: [0.8, 0.8], high: [1, 1], slope: [-0.4, -0.4], near: 0.92, shiver: 0.3 },
    oops: { big: 1.05, pupil: 0.88, bow: 0.04, open: 0.42, wide: 1.05, teeth: 1, brow: [0.8, 0.8], high: [0.35, 0.35], slope: [-0.6, -0.6], sweat: 0.6, near: 0.96 },
    // with somebody who has it hard
    cares: { up: [-0.84, -0.84], lo: [0.92, 0.92], lean: -0.2, pupil: 1.1, bow: 0.08, wide: 0.72, brow: [0.75, 0.75], high: [0.12, 0.12], slope: [-0.85, -0.85], tilt: 0.11, near: 1.02 },
    comforts: { up: [-0.74, -0.74], lo: [0.8, 0.8], lean: -0.12, pupil: 1.06, bow: 0.38, wide: 0.82, brow: [0.55, 0.55], high: [0.1, 0.1], slope: [-0.7, -0.7], tilt: 0.12, blush: 0.12 },
    worried: { up: [-0.92, -0.92], lean: -0.2, bow: -0.34, wide: 0.7, wave: 0.3, brow: [0.8, 0.8], high: [0.25, 0.25], slope: [-0.95, -0.95], tilt: 0.05 },
    sad: { up: [-0.56, -0.56], lean: -0.42, gy: 0.35, away: 0.4, bow: -0.5, wide: 0.7, brow: [0.75, 0.75], high: [0.05, 0.05], slope: [-0.95, -0.95], tilt: 0.1, near: 0.97 },
    cries: { up: [-0.6, -0.6], lean: -0.42, pupil: 1.12, bow: -0.62, wide: 0.72, wave: 0.2, brow: [0.8, 0.8], high: [0.1, 0.1], slope: [-1, -1], tear: 1, tilt: 0.11, near: 0.97, shiver: 0.12 },
    sorry: { up: [-0.62, -0.62], lean: -0.36, gy: 0.2, away: 0.3, bow: -0.22, wide: 0.66, brow: [0.7, 0.7], high: [0.08, 0.08], slope: [-0.85, -0.85], tilt: 0.12, blush: 0.2, near: 0.98 },
    pleads: { big: 1.12, pupil: 1.2, star: 0.9, bow: -0.16, wide: 0.5, brow: [0.75, 0.75], high: [0.2, 0.2], slope: [-0.95, -0.95], tilt: 0.08 },
    scared: { big: 1.18, pupil: 0.72, bow: -0.3, open: 0.3, wide: 0.8, wave: 0.7, brow: [0.85, 0.85], high: [0.7, 0.7], slope: [-0.9, -0.9], shiver: 0.8, near: 0.92, sweat: 0.5 },
    // on his side: that can't be
    cross: { up: [-0.6, -0.6], lean: 0.6, bow: -0.34, wide: 0.74, brow: [0.9, 0.9], high: [-0.3, -0.3], slope: [0.8, 0.8], near: 1.02 },
    indignant: { up: [-0.8, -0.8], lean: 0.32, bow: -0.2, open: 0.22, wide: 0.72, round: 0.3, brow: [0.85, 0.85], high: [-0.15, -0.15], slope: [0.7, 0.7], shiver: 0.12 },
    determined: { up: [-0.72, -0.72], lo: [0.8, 0.8], lean: 0.28, bow: 0.42, wide: 1.02, skew: 0.2, brow: [0.8, 0.8], high: [-0.15, -0.15], slope: [0.55, 0.55], near: 1.05 },
    // tired, unwell
    /** He waits for somebody, his cheek in his hand, and he likes it: wide awake, one brow up, a small sly smile (Dec 29, 8:20 AM: with the bored one he looked near tears, and that's the first thing whoever walks by sees). */ waits: { up: [-0.78, -0.92], lo: [0.82, 0.9], big: 1.08, pupil: 1.06, bow: 0.44, wide: 0.92, skew: 0.42, side: 0.1, brow: [0.55, 0.9], high: [0.1, 0.85], slope: [0.05, 0.12] },
    /** Nobody comes. */ bored: { up: [-0.24, -0.34], lo: [0.8, 0.82], lean: -0.14, big: 1.1, bow: -0.2, wide: 0.86, skew: 0.2, side: 0.1, brow: [0.85, 0.75], high: [0.02, 0.12], slope: [-0.5, -0.35] },
    sleepy: { up: [-0.06, -0.06], lo: [0.72, 0.72], bow: 0.2, wide: 0.6, tilt: 0.12, sway: 0.7, near: 0.98 },
    yawns: { up: [0.1, 0.1], lo: [0.34, 0.34], bow: -0.05, open: 1, wide: 0.66, round: 1, brow: [0.5, 0.5], high: [0.5, 0.5], slope: [-0.4, -0.4], tilt: 0.08 },
    sleeps: { up: [0.44, 0.44], lo: [0.58, 0.58], bow: 0.3, wide: 0.6, zz: 1, tilt: 0.16, sway: 0.5, near: 0.97 },
    dizzy: { up: [-0.6, -0.9], lo: [0.85, 0.7], pupil: 0.8, bow: 0, wide: 0.86, wave: 1, sway: 1, brow: [0.6, 0.6], high: [0.5, -0.1], slope: [-0.4, 0.2], tilt: 0.06 },
    unwell: { up: [-0.3, -0.3], lo: [0.76, 0.76], lean: -0.22, bow: -0.3, wide: 0.7, wave: 0.6, brow: [0.7, 0.7], high: [0, 0], slope: [-0.8, -0.8], sweat: 0.6, sway: 0.4, tilt: 0.12 },
    freezing: { big: 1, up: [-0.5, -0.5], bow: 0, open: 0.34, wide: 0.9, teeth: 1, brow: [0.7, 0.7], high: [0.1, 0.1], slope: [-0.7, -0.7], shiver: 1 },
});
exports.NAMES = Object.keys(exports.FACES);
/** What can't be there by half: an eye that's shut, a tongue, teeth, a heart, glasses. */ const WHOLE = new Set(['heart', 'star', 'dark', 'teeth', 'tongue', 'zz']);
/** The face at a strength from 0 to 1, over the one it always has. */
function at(name, k, over = exports.CALM) {
    const f = exports.FACES[name], out = {};
    for (const key of Object.keys(exports.CALM)) {
        const a = over[key], b = f[key];
        out[key] = Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * ((key === 'up' || key === 'lo') && f.lo[i] - f.up[i] < 0.6 ? 1 : k)) : a + (b - a) * (WHOLE.has(key) ? 1 : k);
    }
    return out;
}

},
"src/face/draw.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paint = paint;
const INK = '#1a0e4e', /** A soft light around its thin lines: they stay clear among the thousand points. */ LIGHT = '#dfe4ff', TAU = Math.PI * 2, lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), mix = (a, b, k) => a + (b - a) * k;
/** All sizes in parts of the ball: small, he wants it so. */ const EYE_W = 0.102, EYE_H = 0.138, APART = 0.247, HIGH = -0.1, MOUTH_W = 0.112, MOUTH_Y = 0.33, N = 18;
const U = Array.from({ length: N + 1 }, (_, i) => Math.sin((i / N - 0.5) * Math.PI)), ROUND = U.map((u) => Math.sqrt(Math.max(0, 1 - u * u)));
/** A place on the ball that turns with its head: a to the side, b down. How much narrower it looks from here comes back too. */
function spot(p, a, b) {
    const A = a + p.lx * 0.36 + p.yaw, B = b + p.ly * 0.31 + p.down, X = Math.sin(A) * Math.cos(B), Y = Math.sin(B), c = Math.cos(p.turn), s = Math.sin(p.turn), t = Math.min(1, (Math.abs(p.yaw) + Math.abs(p.down)) * 2), v = lim((Math.cos(A) * Math.cos(B) - 0.12) / 0.2);
    return { x: p.x + (X * c - Y * s) * p.r * 0.96, y: p.y + (Y * c + X * s) * p.r * 0.96, k: Math.max(0.45 - 0.33 * t, Math.cos(A) / Math.cos(APART)), h: 1 - t * (1 - Math.max(0.35, Math.cos(B - Math.sign(B) * 0.12))), p: v > 0.99 ? p : { ...p, on: p.on * v } };
}
function line(c, top, low, w) { c.beginPath(); for (let i = 0; i <= N; i++)
    i ? c.lineTo(U[i] * w, top[i]) : c.moveTo(U[i] * w, top[i]); for (let i = N; i >= 0; i--)
    c.lineTo(U[i] * w, low[i]); c.closePath(); }
const A1 = new Float32Array(N + 1), A2 = new Float32Array(N + 1);
function star(c, x, y, r, turn = 0) { c.beginPath(); for (let i = 0; i < 8; i++) {
    const a = turn + (i / 8) * TAU - Math.PI / 2, q = i & 1 ? r * 0.36 : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
} c.closePath(); c.fill(); }
function heart(c, x, y, r) { c.beginPath(); c.moveTo(x, y + r * 0.95); c.bezierCurveTo(x - r * 1.5, y - r * 0.05, x - r * 0.85, y - r * 1.15, x, y - r * 0.42); c.bezierCurveTo(x + r * 0.85, y - r * 1.15, x + r * 1.5, y - r * 0.05, x, y + r * 0.95); c.closePath(); c.fill(); }
function drop(c, x, y, r) { const g = c.createLinearGradient(x, y - r * 1.7, x, y + r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(120,206,255,.98)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - r * 1.8); c.bezierCurveTo(x + r * 0.5, y - r * 0.8, x + r, y - r * 0.4, x + r, y + r * 0.1); c.arc(x, y + r * 0.1, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * 0.4, x - r * 0.5, y - r * 0.8, x, y - r * 1.8); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x - r * 0.32, y + r * 0.1, r * 0.24, 0, TAU); c.fill(); }
function eye(c, f, p, i) {
    const s = i ? 1 : -1, q = spot(p, s * APART, HIGH);
    p = q.p;
    const size = f.big * (0.4 + 0.6 * p.on), w0 = p.r * EYE_W * size * q.k, h = p.r * EYE_H * size * (1 - 0.1 * Math.abs(p.ly)) * q.h;
    if (p.on < 0.02)
        return;
    // a blink brings both lids together a little under the middle, wherever they are
    const up = mix(f.up[i], 0.22, p.blink * lim((f.lo[i] - f.up[i]) * 1.2)), lo = mix(f.lo[i], 0.3, p.blink * lim((f.lo[i] - f.up[i]) * 1.2)), gap = lo - up, shut = 1 - lim((gap - 0.16) / 0.85), w = w0 * (1 + 0.12 * shut), t = w0 * 0.3 * shut;
    for (let j = 0; j <= N; j++) {
        const inner = -s * U[j], r = ROUND[j];
        A2[j] = h * lo * r;
        A1[j] = Math.min(A2[j], Math.max(-h * r, h * (up * r + f.lean * inner * r * 1.1 + Math.abs(f.lean) * 0.25 * r)));
    }
    c.save();
    c.translate(q.x, q.y);
    c.rotate(p.turn);
    c.lineJoin = c.lineCap = 'round';
    line(c, A1, A2, w);
    c.globalAlpha = p.on;
    c.strokeStyle = 'rgba(38,16,112,.10)';
    c.lineWidth = t + w0 * 0.42;
    c.stroke();
    c.lineWidth = t + w0 * 0.22;
    c.stroke();
    const g = c.createLinearGradient(0, -h, 0, h);
    g.addColorStop(0.35, '#fff');
    g.addColorStop(1, shut > 0.6 ? '#fff' : '#ddd9ff');
    c.fillStyle = g;
    c.fill();
    if (t > 0.2) {
        c.strokeStyle = '#fff';
        c.lineWidth = t;
        c.stroke();
    }
    if (shut < 0.97) {
        c.clip();
        const seen = lim((gap - 0.34) / 0.42), pw = w * 0.79 * f.pupil, ph = h * 0.79 * f.pupil, mid = h * lim((up + lo) * 0.5, -0.4, 0.4) * 0.5, x = p.lx * w * (0.25 + 0.24 * (p.keen ?? 0)), y = p.ly * h * (0.24 + 0.1 * (p.keen ?? 0)) + mid, hr = lim(f.heart);
        c.globalAlpha = p.on * seen * (1 - hr);
        const k = c.createLinearGradient(0, y - ph * 0.15, 0, y + ph * 1.12);
        k.addColorStop(0, '#170d46');
        k.addColorStop(1, '#6a3fee');
        c.fillStyle = k;
        c.beginPath();
        c.ellipse(x, y, pw, ph, 0, 0, TAU);
        c.fill();
        c.fillStyle = '#fff';
        const st = lim(f.star), al = p.on * seen * (1 - hr), g1 = lim(1 - st * 1.9), gs = lim(st * 1.9 - 0.45, 0, 1.3); /* the light in it: a round spot shrinks and a star grows out of it */
        c.globalAlpha = al;
        if (g1 > 0.02) {
            c.beginPath();
            c.ellipse(x - pw * 0.32, y - ph * 0.4, pw * 0.34 * g1, ph * 0.34 * g1, 0, 0, TAU);
            c.fill();
        }
        if (gs > 0.02)
            star(c, x - pw * 0.18, y - ph * 0.24, pw * 0.58 * gs * (1 + 0.08 * Math.sin(p.t * 5 + i)), 0.12 * Math.sin(p.t * 1.7));
        c.globalAlpha = al * 0.85;
        c.beginPath();
        c.ellipse(x + pw * 0.36, y + ph * 0.4, pw * (0.17 + 0.1 * st), ph * (0.17 + 0.1 * st), 0, 0, TAU);
        c.fill();
        if (hr > 0.02) {
            c.globalAlpha = p.on * seen * hr;
            c.fillStyle = '#ff4f8b';
            heart(c, x, y, pw * (0.62 + 0.22 * hr) * (1 + 0.07 * Math.sin(p.t * 6)));
        }
    }
    c.restore();
}
function brow(c, f, p, i) {
    const s = i ? 1 : -1, q = spot(p, s * (APART + 0.012), HIGH - EYE_H * f.big - 0.07 - 0.062 * f.high[i]);
    p = q.p;
    const on = lim(f.brow[i]) * p.on;
    if (on < 0.03)
        return;
    const w = p.r * EYE_W * 0.98 * q.k, h = p.r * EYE_H;
    c.save();
    c.translate(q.x, q.y);
    c.rotate(p.turn);
    c.lineCap = 'round';
    const inn = f.slope[i] * h * 0.4, arch = h * (0.2 + 0.1 * Math.max(0, f.high[i])) * (1 - 0.75 * Math.abs(f.slope[i]));
    c.beginPath();
    c.moveTo(-s * w, inn);
    c.quadraticCurveTo(0, -arch * 1.7, s * w, -inn * 0.7);
    c.globalAlpha = on * 0.34;
    c.strokeStyle = LIGHT;
    c.lineWidth = p.r * 0.068;
    c.stroke();
    c.globalAlpha = on * 0.94;
    c.strokeStyle = INK;
    c.lineWidth = p.r * 0.028 * (1 + 0.6 * (p.loud ?? 0));
    c.stroke();
    c.restore();
}
function mouth(c, f, p) {
    const q = spot(p, f.side * 0.5, MOUTH_Y);
    p = q.p;
    if (p.on < 0.02)
        return;
    const G = 1 + 0.42 * (p.loud ?? 0), w = p.r * MOUTH_W * G * Math.max(0.28, f.wide) * lim(q.k * 1.02, 0.5 - 0.35 * Math.min(1, Math.abs(p.yaw) * 2), 1), o = Math.max(0, f.open), r = lim(f.round), t = p.r * 0.0165 * G, W0 = p.r * MOUTH_W * G;
    for (let j = 0; j <= N; j++) {
        const u = U[j], k = 1 - u * u, e = ROUND[j], b = f.bow * w * 0.62 * k - f.skew * u * W0 * 0.24 - Math.max(0, f.skew) * Math.max(0, u) * W0 * 0.1 + f.wave * W0 * 0.13 * Math.sin((u + 0.08 * Math.sin(p.t * 3)) * 5.4) * (0.35 + 0.65 * k);
        A1[j] = b - o * w * mix(0.16 * k, 0.92 * e, r);
        A2[j] = b + o * w * mix(1.06, 1.08, r) * e;
    }
    const low = w * (f.bow * 0.62 + o * 1.06);
    c.save();
    c.translate(q.x, q.y - o * p.r * 0.018);
    c.rotate(p.turn);
    c.globalAlpha = p.on;
    c.lineJoin = c.lineCap = 'round';
    line(c, A1, A2, w);
    c.globalAlpha = p.on * 0.3;
    c.strokeStyle = LIGHT;
    c.lineWidth = t * 4.6;
    c.stroke();
    c.globalAlpha = p.on;
    const out = lim((f.tongue - 0.5) * 2);
    if (out > 0.02) {
        const tw = Math.min(w * 0.46, W0 * 0.5), len = W0 * (0.2 + 0.62 * out), x = w * 0.14;
        c.fillStyle = '#ff6f9f';
        c.beginPath();
        c.moveTo(x - tw, low - W0 * 0.3);
        c.lineTo(x - tw, low + len - tw);
        c.arc(x, low + len - tw, tw, Math.PI, 0, true);
        c.lineTo(x + tw, low - W0 * 0.3);
        c.closePath();
        c.fill();
    }
    line(c, A1, A2, w);
    if (o > 0.015) {
        c.fillStyle = INK;
        c.fill();
        if (o > 0.12 && (f.teeth > 0.03 || f.tongue > 0.03)) {
            c.save();
            c.clip();
            if (f.tongue > 0.03 && f.tongue < 0.75) {
                c.globalAlpha = p.on * lim(f.tongue * 2.4) * lim((o - 0.12) * 4);
                c.fillStyle = '#f0608f';
                c.beginPath();
                c.ellipse(0, low + o * w * 0.12, w * 0.62, o * w * 0.6, 0, 0, TAU);
                c.fill();
            }
            if (f.teeth > 0.03) {
                c.globalAlpha = p.on * lim(f.teeth);
                c.fillStyle = '#fff';
                c.fillRect(-w * 1.1, -w * 1.2, w * 2.2, w * 3);
                c.strokeStyle = 'rgba(26,14,78,.75)';
                c.lineWidth = t * 0.55;
                const m = w * (f.bow * 0.3 + o * 0.46);
                c.beginPath();
                c.moveTo(-w, m);
                c.lineTo(w, m);
                for (const x of [-0.5, 0, 0.5]) {
                    c.moveTo(x * w, -w);
                    c.lineTo(x * w, w * 2);
                }
                c.stroke();
            }
            c.restore();
            line(c, A1, A2, w);
        }
    }
    if (out > 0.02) { /* the lip lies over the tongue only above */
        c.beginPath();
        for (let j = 0; j <= N; j++)
            j ? c.lineTo(U[j] * w, A1[j]) : c.moveTo(U[j] * w, A1[j]);
    }
    c.strokeStyle = INK;
    c.lineWidth = t * 2;
    c.stroke();
    c.restore();
}
function cheeks(c, f, p) { for (const s of [-1, 1]) {
    const q = spot(p, s * (APART + 0.12), 0.13), r = p.r * 0.115, on = lim(f.blush) * q.p.on * 0.62;
    if (on < 0.02)
        continue;
    const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, r);
    g.addColorStop(0, `rgba(255,96,160,${on.toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,96,160,0)');
    c.globalAlpha = 1;
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(q.x, q.y, r, r * 0.74, p.turn, 0, TAU);
    c.fill();
} }
function extras(c, f, p) {
    if (f.tear > 0.03)
        for (const s of f.bounce > 0.5 ? [-1, 1] : [1]) {
            const run = f.bounce > 0.5 ? 0.12 : (p.t * 0.28) % 1, q = spot(p, s * (APART + 0.06), 0.03 + run * 0.24), a = f.bounce > 0.5 ? 1 : lim(run * 6) * lim((1 - run) * 4);
            c.globalAlpha = q.p.on * lim(f.tear) * a;
            drop(c, q.x, q.y, p.r * 0.026);
        }
    if (f.sweat > 0.03) {
        const run = 0.5 + 0.5 * Math.sin(p.t * 1.6), q = spot(p, APART + 0.27, -0.3 + run * 0.035);
        c.globalAlpha = q.p.on * lim(f.sweat);
        drop(c, q.x, q.y, p.r * 0.031);
    }
    if (f.zz > 0.03)
        for (let i = 0; i < 3; i++) {
            const k = (p.t * 0.32 + i / 3) % 1, z = p.r * (0.034 + 0.03 * k), x = p.x + p.r * (0.36 + 0.26 * k + 0.02 * Math.sin(p.t * 2 + i * 2)), y = p.y - p.r * (0.34 + 0.36 * k);
            c.globalAlpha = p.on * lim(f.zz) * lim(k * 5) * lim((1 - k) * 2.4);
            c.strokeStyle = INK;
            c.lineWidth = z * 0.34;
            c.lineCap = c.lineJoin = 'round';
            c.beginPath();
            c.moveTo(x - z, y - z);
            c.lineTo(x + z, y - z);
            c.lineTo(x - z, y + z);
            c.lineTo(x + z, y + z);
            c.stroke();
        }
    if (f.dark > 0.02) {
        const k = lim(f.dark), down = (1 - k) * -0.5, a = spot(p, -APART, HIGH + down), b = spot(p, APART, HIGH + down);
        c.globalAlpha = Math.min(a.p.on, b.p.on) * lim(k * 1.6);
        c.fillStyle = INK;
        c.strokeStyle = INK;
        c.lineWidth = p.r * 0.024;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(a.x, a.y - p.r * 0.05);
        c.lineTo(b.x, b.y - p.r * 0.05);
        c.stroke();
        for (const q of [a, b]) {
            const w = p.r * 0.152 * q.k, h = p.r * 0.112;
            c.save();
            c.translate(q.x, q.y);
            c.rotate(p.turn);
            c.beginPath();
            c.moveTo(-w, -h * 0.72);
            c.quadraticCurveTo(0, -h * 0.9, w, -h * 0.72);
            c.bezierCurveTo(w * 1.06, h * 0.5, w * 0.55, h * 1.05, 0, h * 1.05);
            c.bezierCurveTo(-w * 0.55, h * 1.05, -w * 1.06, h * 0.5, -w, -h * 0.72);
            c.closePath();
            c.fill();
            c.clip();
            c.fillStyle = 'rgba(170,150,255,.42)';
            c.beginPath();
            c.moveTo(-w * 0.75, -h);
            c.lineTo(-w * 0.2, -h);
            c.lineTo(-w * 0.75, h * 1.1);
            c.lineTo(-w * 1.3, h * 1.1);
            c.closePath();
            c.fill();
            c.restore();
        }
    }
}
/** The whole face. The canvas is clean already. */
function paint(c, f, p) { if (p.on < 0.02)
    return; cheeks(c, f, p); if (f.dark < 0.9) {
    eye(c, f, p, 0);
    eye(c, f, p, 1);
} brow(c, f, p, 0); brow(c, f, p, 1); mouth(c, f, p); extras(c, f, p); c.globalAlpha = 1; }

},
"src/face/words.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WORDS = void 0;
exports.bodily = bodily;
exports.happens = happens;
exports.asked = asked;
exports.hears = hears;
exports.says = says;
/** He asks for a face ("show me a sad face", "smile!", "can you wink?"). */
const NAMED = [
    [/\b(?:laugh|crack up)\b/, 'laughs'], [/\b(?:cry|crying|tears?)\b/, 'cries'], [/\b(?:sad|unhappy)\b/, 'sad'], [/\bwink/, 'wink'], [/\b(?:angry|mad|upset|cross)\b/, 'cross'], [/\b(?:surpris\w*|shock\w*|wow)\b/, 'wow'], [/\bmind ?blown\b/, 'mind_blown'], [/\b(?:scared|afraid|frighten\w*)\b/, 'scared'], [/\b(?:tongue|silly|crazy|goofy|funny)\b/, 'playful'], [/\b(?:cool|sunglass\w*|glasses)\b/, 'cool'],
    [/\b(?:curious|interested)\b/, 'curious'], [/\b(?:think\w*)\b/, 'thinks'], [/\b(?:confus\w*|puzzled)\b/, 'puzzled'], [/\b(?:sleep\w*|asleep|tired)\b/, 'sleeps'], [/\byawn/, 'yawns'], [/\b(?:in love|hearts?|love)\b/, 'loves_it'], [/\b(?:shy|embarrass\w*|blush\w*)\b/, 'shy'], [/\b(?:proud)\b/, 'proud'], [/\b(?:sorry|guilty)\b/, 'sorry'], [/\b(?:worr\w*|nervous)\b/, 'worried'], [/\b(?:excited|star)\b/, 'excited'], [/\b(?:roll your eyes|eye ?roll)\b/, 'eye_roll'], [/\b(?:sick|ill)\b/, 'unwell'], [/\b(?:dizzy|drunk)\b/, 'dizzy'], [/\b(?:cold|freez\w*)\b/, 'freezing'], [/\b(?:serious|poker|straight)\b/, 'deadpan'], [/\b(?:smil\w*|happy|cheerful|grin|cheese)\b/, 'beam'], [/\bnod\b/, 'smile', 'nod'], [/\bshake your head\b/, 'doubts', 'shake'], [/\b(?:blink|close your eyes|shut your eyes)\b/, 'relieved'],
];
/** What a face can do, how one can feel, and what stands before it when he wants to see it. */
const DOES = String.raw `(?:faces?|emojis?|emotions?|expressions?|smil\w*|laugh\w*|wink\w*|cry\w*|frown\w*|yawn\w*|blink\w*|nod|tongue|eyes|shake your head|cheese)`, HOW = String.raw `(?:sad|unhappy|happy|cheerful|angry|mad|upset|cross|curious|interested|funny|silly|crazy|goofy|serious|surprised|shocked|shy|embarrassed|scared|afraid|frightened|worried|nervous|sleepy|sleeping|asleep|tired|excited|cool|confused|puzzled|proud|sorry|guilty|sick|dizzy|cold|in love)`, FIRST = String.raw `(?:(?:now|please|ok(?:ay)?|and|then|so|hey|kleegr|assistant|can|could|would|will|you|i|want|to|try|just|also|let me see|let's see|let me|show me|go ahead and|how about you)[ ,]+)*`;
const ASKS = new RegExp(String.raw `\b(?:make|do|show|give|can|could|let me|let's|see|try|put|how|what does|want|able|should|say|stick|roll|close|shut)\b.{0,40}\b${DOES}\b|^${FIRST}(?:${DOES}|(?:look|act|be|get|play|do|seem|(?:make|pretend|look|act)(?: like| as if)? you're)(?: a| an| very| really| more| like| like you're| so)* ${HOW})\b|\bhow (?:do|would) you look\b.{0,24}\b${HOW}\b`);
/** Somebody else's face, or his own: that's talk about his day. */ const OTHERS = /(?<!\b(?:at|for|to|with) (?:my |the |your |our )?)\b(?:customers?|clients?|people|patients?|leads?|reviews?|anybody|somebody|everybody|nobody|they|them|workers?|drivers?|my (?:wife|kids?|son|daughter|boss|partner))\b|\bmakes? (?:me|him|her)\b|\bi (?:get|am|was|feel|laugh|cry)\b|\bi'm\b/;
/** Right after one: "now a sad one", "and angry?" */ const NEXT = new RegExp(String.raw `^(?:(?:now|please|ok(?:ay)?|and|then|or|what about|how about|do|be|try|a|an|the|one|more|again|like|very|really|also)[ ,]+)*(?:${HOW}|${DOES}|love)(?: (?:one|face|now|please|too|again))*$`);
/** He asks its hands or its body for something: "wave to my son", "give me five", "turn around". */
const BODY = [
    [/\bhigh[- ]?five\b|\b(?:give|gimme) (?:me )?(?:a )?five\b/, 'highfive', 'beam'], [/\bthumbs? ?up\b/, 'thumb', 'proud'], [/\b(?:clap|applau\w*)\b/, 'clap', 'excited'], [/\bshrug/, 'shrug', 'puzzled'], [/\b(?:turn|spin|go|twirl) (?:yourself )?(?:a?round|in a circle)\b|\b(?:twirl|do a spin|spin)\b/, 'spin', 'happy'], [/\b(?:dance|dancing)\b/, 'dance', 'excited'], [/\bhands? up\b|\b(?:raise|lift) your hands?\b/, 'cheer', 'happy'], [/\b(?:show me|where are|move|have) (?:your )?hands?\b/, 'cheer', 'happy'], [/\bwav(?:e|ing)\b|\bsay (?:hi|hello|bye|goodbye)\b/, 'wave', 'beam'],
];
const TELLS = /^(?:(?:hey|ok(?:ay)?|now|please|and|so|kleegr|assistant|can|could|would|will|you|do|try to|try|just|also|then|let me see|let's see|show me|i want you to|want you to|go ahead and)[ ,]+)*(?:give|gimme|wave|clap|applaud|shrug|turn|spin|twirl|do|dance|raise|lift|hands?|thumbs?|high|say|show me|where are|move|your|you|have|how|a|go)\b/;
function bodily(text) { const t = flat(text).replace(/[?!.]+$/, ''); if (t.length > 70 || !TELLS.test(t) || /\b(?:don't|stop|not|page|screen|customers?|clients?|lights?)\b/.test(t))
    return null; for (const [re, does, face] of BODY)
    if (re.test(t))
        return { face, k: 0.85, s: 3, w: 10, does }; return null; }
/** What he says. */ const HE = [
    // it's hard for him, or for somebody of his
    [/\b(?:my|our) (?:\w+ ){0,2}(?:wife|husband|father|mother|dad|mom|son|daughter|brother|sister|kid|child|baby|friend|partner|uncle|aunt|zaid\w*|bubb\w*|tatty|mommy|rebbe)\b.{0,24}\b(?:passed|died|dead|niftar|cancer|hospital|very sick|is sick|not well|accident|stroke|dying)\b|\bpassed away\b|\b(?:levaya|sitting shiva|shivah?)\b/, 'sad', 0.72, 5, { w: 8, hard: true }],
    [/\bi(?:'m| am| was| got| have been|'ve been)?\s?(?:now |just |really |so |very |also |currently |been )*(?:unemployed|out of (?:work|a job)|laid off|fired|let go|broke|bankrupt|depressed|sick(?! of| and tired)|not well|struggling|drowning|divorced|homeless|lonely|exhausted|burn(?:t|ed) out|overwhelmed|desperate|stuck)\b|\b(?:look\w*|search\w*|need|want|find\w*) (?:for )?(?:a |some )?(?:new )?(?:job|parnassah?|parnusseh?)\b|\blost my (?:job|business|company|house|money|parnassah?)\b|\b(?:don't|do not|didn't) have (?:a |any )?(?:job|work|money)\b|\b(?:can't|cannot|can not|couldn't) (?:pay|afford|make ends|sleep|cope|take it any)/, 'cares', 0.85, 5, { w: 8, hard: true }],
    [/\bi(?:'m| am) not (?:so |very |really )?(?:happy|good|okay|ok|fine)\b|\b(?:terrible|horrible|awful) (?:day|week|month|year)\b|\bnebach\b|\bcry(?:ing)?\b|\bit(?:'s| is) (?:very |so |really )?hard (?:for me|these days|to live)\b/, 'cares', 0.8, 4.5, { w: 8, hard: true }],
    // it did something wrong
    [/\b(?:you(?:'re| are) not (?:listening|following|looking|answering|hearing|helping|smiling)|you didn't|you don't (?:listen|hear|understand|answer|get)|that's not what i|not what i (?:said|asked|meant)|i (?:said|told you)|i already (?:said|told)|wrong (?:page|business|one|name)|that's wrong|stop (?:telling|talking|it|that)|enough|i can't hear you|it doesn't work|does(?:n't| not) work|makes no sense|not true|you're scripted|same (?:thing|story) again)\b|^no,? (?:no,? )*(?:i'm|it's|that's|not)\b/, ['sorry', 'oops', 'sorry'], 0.75, 3.4, { w: 7 }],
    // he laughs, he jokes
    [/\b(?:ha(?:ha)+|hah|lol|lmao|hilarious)\b|\b(?:that's|you're|you are|this is|so) (?:so |very |really |pretty )*funny\b|\b(?:just |only )?(?:kidding|joking)\b|\ba joke\b/, ['laughs', 'giggles', 'tears_of_joy'], 0.85, 3, { w: 7, light: true }],
    [/\b(?:are you (?:real|human|a (?:real )?(?:person|robot|man|computer|human))|do you (?:sleep|eat|have (?:a )?(?:wife|kids|feelings|name))|how old are you|are you married|who made you|you're (?:a )?(?:robot|cute|adorable|handsome|sweet))\b/, ['smirk', 'giggles', 'shy'], 0.85, 3, { w: 6 }],
    // he likes it
    [/\b(?:i love (?:it|this|that|you)|love it|loving it|in love with)\b/, 'loves_it', 0.85, 2.8, { w: 7 }],
    [/\b(?:amazing|incredible|unbelievable|awesome|fantastic|wow|impressive|genius|gevaldig|geshmak|mamash|insane|out of this world|blows? my mind|mind[- ]?blowing)\b/, ['excited', 'beam', 'proud'], 0.8, 2.8, { w: 7, move: 'hop' }],
    [/\b(?:thank you|thanks|yasher koach|ye?yasher|appreciate)\b/, 'thankful', 0.8, 2.6, { w: 6, move: 'nod' }],
    [/\b(?:beautiful|gorgeous|very nice|nice|great|good job|well done|perfect|excellent|brilliant|i like (?:it|this|that)|smart|clever|shkoyach)\b/, ['happy', 'proud', 'shy', 'smile'], 0.75, 2.6, { w: 6 }],
    [/\b(?:mazel tov|got (?:married|engaged)|just had a (?:baby|boy|girl)|(?:my|our) (?:wedding|simcha|chasun\w*)|bar mitzvah|congratulations|best (?:month|year|week)|business is (?:good|great|booming)|baruch hashem|boruch hashem|bh)\b/, 'beam', 0.8, 3, { w: 6, move: 'hop' }],
    // his business hurts
    [/\b(?:nobody|no one|never|don't|doesn't|won't|didn't) (?:ever |even )?(?:pays?|paid|answers?|calls? (?:me )?back|picks? up|shows? up|show(?:ed)?)\b|\bno[- ]shows?\b|\b(?:stole|steals?|stealing|cheat\w*|ripped off|rip-?off|chutzpah)\b/, ['indignant', 'cross'], 0.7, 3, { w: 6 }],
    [/\b(?:miss(?:ed|ing|es)?|los(?:e|t|ing|es)|forget|forgot\w*|slip\w* through|fall(?:s|ing)? through)\b.{0,30}\b(?:calls?|customers?|clients?|leads?|jobs?|patients?|money|orders?|appointments?|messages?|track|papers?|everything)\b|\b(?:headache|nightmare|mess|chaos|disaster|crazy|problems?|frustrat\w*|annoy\w*|hate|drives? me|behind on|late payments?|too much (?:work|paper\w*)|no time|too busy|slow season|expensive|short on)\b/, ['worried', 'cares', 'oops'], 0.7, 3.2, { w: 5 }],
    [/\b(?:oy|oy vey|gevalt|ouch|oh no|yikes|chas v'?shalom)\b/, ['worried', 'oops'], 0.75, 2.6, { w: 5 }],
    // big, good, new
    [/\b(?:\d[\d,]{2,}|[2-9]\d|hundreds?|thousands?|millions?|dozens|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b.{0,22}\b(?:employees|people|workers|trucks|drivers|customers|clients|calls|locations|stores|branches|patients|students|years|orders|apartments|units|jobs|cars|guys|a day|a week|a month|dollars)\b/, ['impressed', 'wow'], 0.8, 2.8, { w: 5, move: 'lift' }],
    [/\b(?:i don't believe|not sure|i doubt|really\?|sounds too|too good|why should i|what's the catch|prove|skeptic\w*|i don't trust|scam|waste of)\b/, ['smirk', 'curious', 'determined'], 0.7, 2.8, { w: 5 }],
    [/\b(?:secret|between us|don't tell|surprise)\b/, ['peers', 'smirk'], 0.8, 2.8, { w: 5 }],
    [/\b(?:good ?bye|bye|see you|have a (?:good|great|nice)|take care|zei gezunt|good (?:night|shabbos)|gut shabbos|kol tuv)\b/, 'happy', 0.8, 3, { w: 5, move: 'wave' }],
    [/^(?:hey|hi|hello|shalom|sholom|good (?:morning|afternoon|evening)|gut\w* morgen|what's up|how are you|vos machst|ma nishma)\b|\bshalom aleichem\b/, ['happy', 'beam'], 0.8, 2.6, { w: 5, move: 'wave' }],
    [/\bfollow (?:my|the|this) (?:finger|hand)\b|\blook (?:at|over|up|down|here|there|left|right)\b|\bdo you see\b|\bcan you see\b|\bguess (?:what|who)\b/, ['peers', 'curious'], 0.8, 3, { w: 5 }],
    [/\bi(?:'m| am| have| own| run| do|'ve got| got| sell| work| manage| fix| make| build)\b.{2,}/, ['curious', 'interested', 'impressed'], 0.75, 3, { w: 4, move: 'nod' }],
    [/\b(?:show me|let me see|let's see|demonstrate|go ahead|do it|yes please|sure|of course|let's go|yalla|come on)\b/, ['excited', 'determined', 'happy'], 0.65, 2.4, { w: 4, move: 'nod' }],
    [/^(?:no|nope|nah)\b/, ['curious', 'puzzled'], 0.65, 2.4, { w: 4 }], [/^(?:yes|yeah|yep|yup|right|exactly|correct|ok|okay|mm-?hmm|uh-?huh)\b/, ['smile', 'happy'], 0.7, 2, { w: 4, move: 'nod' }],
    [/\?\s*$|^(?:what|how|why|when|where|who|which|can|could|does|do|is|are|will|would)\b/, ['curious', 'interested', 'thinks'], 0.65, 2.4, { w: 3 }],
];
/** What it says itself: its face goes with its own words, and a little before them. */ const ITSELF = [
    [/\b(?:i'm (?:so |really |very )?sorry|sorry (?:to hear|about)|that's (?:hard|rough|tough|not easy)|not easy|i hear you|hang in there|refuah|condolences|hashem should)\b/, 'comforts', 0.8, 3.6, { w: 5 }],
    [/\b(?:sorry|my (?:fault|mistake|bad)|i got (?:that|it) wrong|excuse me|pardon)\b/, 'sorry', 0.75, 2.6, { w: 5 }],
    [/\b(?:ha(?:ha)*|just kidding|i'm kidding|kidding|joking|a joke|don't tell anybody|between us|trust me on)\b/, ['giggles', 'wink', 'smirk'], 0.8, 2.4, { w: 5 }],
    [/\bi (?:don't|do not) (?:sleep|eat|get tired|take (?:off|lunch|vacation)|need coffee)\b|\bi(?:'m| am) (?:a |only a |just a )?(?:ball|robot|computer|the best looking)\b/, ['cool', 'smirk', 'playful'], 0.85, 2.8, { w: 5 }],
    [/\b(?:mazel tov|congrat\w*|amazing|beautiful|love (?:it|that)|baruch hashem|fantastic)\b/, ['beam', 'excited'], 0.75, 2.6, { w: 4 }],
    [/\b(?:wow|no way|whoa|get out|really\?|seriously\?)\b/, ['wow', 'impressed'], 0.8, 2.2, { w: 4, move: 'lift' }],
    // a trouble that is taken away is good news: 'the bill goes out without you chasing', 'no more missed calls'
    [/\b(?:no more|never(?: again| have to| has to)?|stop|instead of|without (?:you|anyone|anybody|you ever)|nobody (?:has to|needs to|gets?)|no one (?:has to|needs to|gets?)|(?:you|they|it|we) (?:don't|doesn't|won't)(?: have to| need to| ever)?|nothing(?: gets?| ever)?|no|not one)(?: [\w']+){0,2}? (?:miss\w*|los(?:e|es|t|ing)|chas(?:e|ing)|slip(?:s|ping)?|fall(?:s|ing)?|forget(?:s|ting)?|forgotten|headaches?|wait(?:ing)?|ring(?:s|ing)? out)\b/, ['happy', 'proud', 'smile'], 0.65, 2.2, { w: 3 }],
    [/\b(?:oy|oy vey|ouch|that hurts|missed calls?|rings? out|walks? away|calls? the next (?:guy|one)|nobody (?:answers|picks up|calls)|goes to your competitor|lost|losing|chas(?:ing|e)|falls? through|headache)\b/, ['worried', 'oops', 'eye_roll'], 0.65, 2.2, { w: 3 }],
    [/\b(?:imagine|picture (?:this|it)|what if|think about it|you know what|here's the thing|listen to this|i got an idea|wait)\b/, ['idea', 'peers'], 0.75, 2.4, { w: 4 }],
    [/\b(?:watch(?: this)?|look(?: at this)?|let me show|i'll show|see that|there (?:you|it|he|she) (?:go|goes|is)|ready\?|let's (?:go|do|build|see|make))\b/, ['excited', 'determined', 'happy'], 0.65, 2.4, { w: 4 }],
    [/\b(?:done|booked|paid|all set|taken care|by itself|while you sleep|don't (?:have to )?worry|relax|never (?:again|miss)|no more|that's it|sorted)\b/, ['proud', 'happy', 'relieved', 'wink'], 0.7, 2.4, { w: 3 }],
    [/\b(?:that's a (?:car|truck|vacation|salary)|every (?:year|month|week)|thousand|dollars|money|how much is that)\b/, ['smirk', 'impressed', 'excited'], 0.65, 2.4, { w: 3 }],
    [/\b(?:i can't (?:see|hear)|i don't (?:know|see|hear)|no idea|not sure|good question)\b/, ['puzzled', 'shy', 'thinks'], 0.75, 2.4, { w: 4 }],
    [/^(?:hm+|let me think|let's see|well)\b/, 'thinks', 0.65, 1.8, { w: 3 }],
    [/\b(?:thank you|thanks)\b/, 'thankful', 0.7, 2.2, { w: 3, move: 'nod' }], [/\b(?:bye|good luck|take care|see you|zei gezunt|have a (?:good|great))\b/, 'happy', 0.8, 3, { w: 4, move: 'wave' }],
    [/^(?:hey|hi|hello|shalom|sholom|good (?:morning|afternoon|evening)|welcome|there (?:you|he) (?:are|is))\b/, ['happy', 'beam'], 0.75, 2.4, { w: 4, move: 'lift' }],
    [/\?\s*$/, ['curious', 'asks', 'interested', 'peers'], 0.7, 2.8, { w: 3 }], [/!\s*$/, ['happy', 'smile', 'excited'], 0.55, 2, { w: 2 }],
];
/** "I'm not unemployed", "no problem", "not a joke": the word is there, the thing isn't. */ const NOT = /\b(?:not|no|never|isn't|aren't|wasn't|don't|without|no more|anymore)\s+(?:\w+\s+)?$/;
const flat = (t) => t.toLowerCase().replace(/[\u2018\u2019]/g, '\'').replace(/[\u201c\u201d"]/g, '').replace(/\b(that|it|he|she|what|there) is\b/g, '$1\'s').replace(/\b(you|we|they) are\b/g, '$1\'re').replace(/\b(do|does|did|is|are|was) not\b/g, '$1n\'t').replace(/\s+/g, ' ').trim();
function first(lines, t, pick) {
    for (const [re, f, k, s, more] of lines) {
        const m = re.exec(t);
        if (!m)
            continue;
        if (NOT.test(t.slice(0, m.index)) && !/^(?:not|no|nobody|never|don't|you|i |what)/.test(m[0]) && (more?.w ?? 0) > 3)
            continue;
        return { face: Array.isArray(f) ? pick(f) : f, k, s, w: 4, ...more };
    }
    return null;
}
/** What happens on his Kleegr while it plays by itself (Chaim, Dec 29, 7:34 AM: "the robot should feel connected to the demonstration"): he sees it as a man at his side would, a breath after it's there. Nothing in here: he only looks on. */
const HAPPENS = [
    [/\b(?:paid|pays|payment is in|receipt|money (?:is|came) in|deposit)\b/, 'proud', 0.95, 2.6, { does: 'cheer' }],
    [/\b(?:(?:pressed|said|says) yes|signs|signed|solved|agreed|booked|won)\b/, 'excited', 0.95, 2.6, { does: 'thumbs' }],
    [/\b(?:(?:isn't|wasn't|not) (?:happy|working|paid|there)|unhappy|complains?|could not|couldn't|did not|didn't|declined|refused|failed|cancell?ed|missed|too late|days late|owes?|nobody (?:picks|picked|answers))\b/, ['worried', 'sad'] /* 'oops' shows its teeth: from three steps away that's a smile */, 0.95, 3.4, { move: 'shake' }],
    [/\b(?:happy|good word|stars?|thank(?:s| you))\b/, ['loves_it', 'beam'], 0.9, 2.6, { does: 'clap' }],
    [/\b(?:wrote|writes|calls?|called|rings|comes in|is in|new customer|answers?|answered)\b/, ['impressed', 'curious', 'wow'], 0.85, 2.4, { move: 'lift' }],
    [/\b(?:done|by itself|without you|at once|by the ai|gets? (?:it|a text))\b/, ['happy', 'proud', 'wink'], 0.85, 2.4, { move: 'nod' }],
];
/** What came last counts: "he pays on his phone, this card is declined" is no payment. `bad`: nothing to smile at as long as it stands there. */
function happens(text, pick) {
    const t = flat(text);
    let at = -1, l = null;
    for (const x of HAPPENS)
        for (const m of t.matchAll(new RegExp(x[0].source, 'g')))
            if (m.index > at && !NOT.test(t.slice(0, m.index))) {
                at = m.index;
                l = x;
            }
    if (!l)
        return null;
    const [, f, k, s, more] = l, bad = [f].flat().includes('worried');
    return { face: Array.isArray(f) ? pick(f) : f, k, s, w: 4, ...more, bad };
}
/** He asks to see a face: exactly that one, and clearly. */
function asked(text, /** He just saw one he asked for. */ after = false) { const t = flat(text).replace(/[?!.,]+$/, ''); if (t.length > 120 || !(ASKS.test(t) || (after && NEXT.test(t))) || OTHERS.test(t) || /\bface ?(?:book|time)\b|\b(?:don't|stop|not)\b.{0,12}\b(?:laugh|smil|cry|wink)/.test(t))
    return null; for (const [re, face, move] of NAMED)
    if (re.test(t))
        return { face, k: 1, s: 5, w: 10, move }; return null; }
function hears(text, pick, after = false) { const t = flat(text); if (!t)
    return null; return bodily(text) ?? asked(text, after) ?? first(HE, t, pick) ?? { face: pick(['interested', 'smile', 'curious']), k: 0.55, s: 2, w: 2, move: t.length > 25 ? 'nod' : undefined, dull: true }; }
function says(text, pick) { const t = flat(text); return t ? first(ITSELF, t, pick) : null; }
/** One word for a feeling, from whoever knows it (the mind that thinks for him, a tool): never spoken. */
exports.WORDS = { calm: ['calm', 0, 1], glad: ['happy', 0.75, 2.8], happy: ['happy', 0.75, 2.8], laughing: ['laughs', 0.8, 2.6], laughs: ['laughs', 0.8, 2.6], joking: ['giggles', 0.8, 2.6], funny: ['playful', 0.8, 2.6], joke: ['giggles', 0.8, 2.6], dry: ['giggles', 0.8, 2.6], teasing: ['smirk', 0.85, 2.6], sly: ['smirk', 0.85, 2.8], wink: ['wink', 0.9, 1.4], curious: ['curious', 0.8, 3], surprised: ['wow', 0.8, 2.2], wow: ['wow', 0.8, 2.2], impressed: ['impressed', 0.85, 2.6], caring: ['cares', 0.85, 4], sad: ['sad', 0.65, 3.6], worried: ['worried', 0.7, 3], sorry: ['sorry', 0.8, 3], thinking: ['thinks', 0.7, 2.4], thinks: ['thinks', 0.7, 2.4], doubtful: ['doubts', 0.75, 2.6], proud: ['proud', 0.75, 2.4], excited: ['excited', 0.75, 2.6], shy: ['shy', 0.8, 2.6], thankful: ['thankful', 0.8, 2.6], indignant: ['indignant', 0.7, 2.6], determined: ['determined', 0.75, 2.6], oops: ['oops', 0.8, 2.4], cool: ['cool', 0.9, 3], sleeps: ['sleeps', 1, 6] };

},
"src/face/sense.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Sense = void 0;
const moves_1 = req("src/body/moves.ts");
const words_1 = req("src/face/words.ts");
/** Letters it says in a second. */ const PACE = 15.5;
class Sense {
    out;
    rnd;
    t = 0;
    till = 0;
    weight = 0;
    lately = [];
    big = -99;
    hardTill = -1;
    soft = '';
    is = 'off';
    isAt = 0;
    here = false;
    left = -99;
    rests = false;
    constructor(out, rnd = Math.random) {
        this.out = out;
        this.rnd = rnd;
    }
    /** What happened last and why, for our own checks. */ log = [];
    pick = (l) => { const fresh = l.filter((f) => !this.lately.includes(f)), q = fresh.length ? fresh : l.filter((f) => f !== this.lately[this.lately.length - 1]); return (q.length ? q : l)[Math.floor(this.rnd() * (q.length || l.length))]; };
    /** Something hard was said a moment ago. */ get hard() { return this.t < this.hardTill; }
    feel(x, why) {
        if (this.rests || (this.t < this.held && x.w < 6))
            return false;
        if (x.hard) {
            this.hardTill = this.t + 45;
            this.joke = 0;
            this.out.stops?.();
        }
        if (x.light)
            this.hardTill = -1;
        let { face, k } = x, move = x.move;
        if (this.hard && x.w < 10 && CHEERFUL.has(face)) {
            face = 'comforts';
            k = 0.7;
            move = undefined;
        }
        if (this.t < this.till && x.w < this.weight)
            return false;
        if (x.dull && this.t - this.big < 1.2)
            return false;
        // big ones are seldom: the next one is quieter, but what he asked for or what's hard for him stays as it is
        if (x.w < 7 && BIG.has(face)) {
            if (this.t - this.big < 7)
                k *= 0.72;
        }
        if (BIG.has(face) || x.w > 6)
            this.big = this.t;
        this.weight = x.w;
        this.till = this.t + (k >= 1 ? x.s : Math.min(x.s, 1.1 + x.w * 0.22));
        this.lately.push(face);
        if (this.lately.length > 3)
            this.lately.shift();
        this.log.push({ t: this.t, face, k: Math.round(k * 100) / 100, why });
        if (this.log.length > 120)
            this.log.shift();
        this.out.show(face, k, x.s, why);
        if (move)
            this.out.move(move);
        // its hands go with a face that is strong enough, not with every one: a man's do too
        const shown = k >= 1 ? ASKED[face] : undefined;
        if (x.does ?? shown)
            this.out.does?.((x.does ?? shown), true);
        else {
            const h = HANDS[face];
            if (h && k >= 0.55 && move !== 'wave' && this.rnd() < h[1] * (x.w >= 6 ? 1.25 : 1))
                this.out.does?.(h[0]);
        }
        return true;
    }
    /* ── the talk ── */
    /** His sentence, as soon as it is there in letters. */ his = '';
    he(text) { const w = text.trim(); if (!w || w === this.his)
        return; this.his = w; this.joke = 0; this.told = -99; this.asked = /\?\s*$/.test(w) || /^(?:what|how|when|where|who|why|which|can|could|do|does|is|are|will|would|should)\b/i.test(w); const x = (0, words_1.hears)(w, this.pick, this.t - this.shown < 40); if (x && x.k >= 1)
        this.shown = this.t; if (x)
        this.feel(x, `he: ${w.slice(0, 60)}`); }
    /** What he said last was a question: an honest one gets an honest face. */ asked = false; /** He saw a face he asked for. */
    shown = -99;
    whole = '';
    read = 0;
    head = 0;
    row = [];
    asksHim = false;
    /** Everything it says so far in this answer. It comes much faster than it's said, so each sentence waits until its voice gets there. */
    it(text) {
        if (!text.startsWith(this.whole.slice(0, 24)) || text.length < this.whole.length || !this.whole) {
            this.read = 0;
            this.head = 0;
            this.row = [];
        }
        this.whole = text;
        const re = /[^.!?\u2026]*[.!?\u2026]+["')\]]*\s*/g;
        re.lastIndex = this.read;
        let m;
        while ((m = re.exec(text)) && m[0]) {
            if (/\b(?:mr|mrs|dr|st)\.\s*$/i.test(m[0]))
                continue;
            this.row.push({ at: this.read, end: re.lastIndex, text: m[0].trim() });
            this.read = re.lastIndex;
        }
    }
    /** Its feeling in one word, from the mind itself. Unknown words do nothing. */ named(word, s) {
        const is = word.toLowerCase().trim(), hand = (0, moves_1.named)(is), w = words_1.WORDS[is];
        if (hand && !(this.hard && hand !== 'heart' && hand !== 'please'))
            this.out.does?.(hand, true);
        if (!w || !w[1])
            return;
        this.told = this.t;
        if (JOKES.test(is) && !this.hard) {
            this.joke = 1;
            this.jokeAt = this.t;
            this.feel({ face: 'deadpan', k: 0.8, s: 9, w: 6 }, `named ${word}: dry`);
            return;
        }
        this.feel({ face: w[0], k: w[1], s: s ?? w[2], w: 6 }, `named ${word}`);
    }
    /** The head named a feeling: for a few seconds its words are not read for another one. */ told = -99;
    /** 0 no joke, 1 it's coming, 2 it's being said and through at `jokeAt`. */ joke = 0;
    jokeAt = 0; /** He's telling one: his body stands still for it (code/HUMOR.md: "The stillness is the joke"). */
    get jokes() { return this.joke > 0; }
    /** Dry (Chaim, Dec 28, 11:51 PM: "more sarcastic, not jokey but sarcastic"; HUMOR): it's out, he keeps the look for a breath, and then at most one corner of his mouth. The real grin comes when the man laughs. */ grins() { this.joke = 0; this.weight = 0; this.feel({ face: 'smirk', k: 0.42, s: 1.8, w: 3 }, 'the dry line is out: one corner of the mouth'); }
    /** What it did on the page worked, or didn't. */ did(ok) { this.feel(ok ? { face: this.pick(['happy', 'proud', 'smile']), k: 0.6, s: 1.8, w: 3 } : { face: 'oops', k: 0.65, s: 1.8, w: 3 }, ok ? 'it worked' : 'it did not work'); }
    state(s) {
        const was = this.is;
        if (s === was)
            return;
        this.held = -1;
        this.is = s;
        this.isAt = this.t;
        this.talked = 0;
        this.still = 0;
        if (s === 'opens')
            this.feel({ face: 'happy', k: 0.7, s: 1.8, w: 4, move: 'hop' }, 'he pressed');
        else if (s === 'off') {
            this.whole = this.his = '';
            this.row = [];
            this.next = this.t + 5;
            this.hardTill = -1;
        }
        else if (s === 'thinks' && was === 'listens')
            this.nods = this.t;
        if (s !== 'talks' && was === 'talks') {
            this.row = [];
            if (this.joke === 2)
                this.jokeAt = Math.max(this.t, this.jokeAt - 0.6) + 1.1;
            else if (this.asksHim)
                this.feel({ face: this.pick(['curious', 'interested']), k: 0.6, s: 3.5, w: 2 }, 'it asked and waits');
            this.asksHim = false;
        }
    }
    /* ── what the camera sees ── */
    sees(e) {
        const free = this.is !== 'thinks', f = (x, why) => this.feel(x, `camera: ${why}`);
        if (e === 'comes') {
            const back = this.t - this.left < 7;
            this.here = true;
            this.next = this.t + 10;
            if (!back && this.is === 'off') { /* the first second: his eyes fly open, then he's glad (N17) */
                this.till = 0;
                f({ face: 'wow', k: 0.95, s: 0.8, w: 5.5, move: 'lift' }, 'somebody comes: he starts');
                this.after = { at: this.t + 0.65, x: { face: this.pick(['beam', 'happy', 'excited']), k: 0.9, s: 3, w: 6, move: 'wave' }, why: 'and he is glad' };
            }
            else
                f(back ? { face: 'beam', k: 0.85, s: 2.4, w: 5, move: 'hop' } : { face: this.pick(['happy', 'beam', 'impressed']), k: 0.8, s: 2.8, w: 5, move: this.is === 'off' ? 'wave' : 'lift' }, back ? 'he is back' : 'somebody comes');
        }
        else if (e === 'leaves') {
            this.left = this.t; /* in a talk the camera only lost him for a moment: he's there */
            if (this.is === 'off') {
                this.here = false;
                f({ face: this.pick(['smile', 'pleads']), k: 0.5, s: 2.2, w: 4 }, 'he leaves');
                this.out.does?.('wave');
            }
            this.next = this.t + 7;
        }
        else if (e === 'stands') {
            if (this.is === 'off')
                f({ face: 'curious', k: 0.75, s: 3, w: 3 }, 'he stays');
        }
        else if (e === 'closer')
            f({ face: this.pick(['impressed', 'curious', 'wow']), k: 0.7, s: 2.2, w: 5, move: 'lift' }, 'he comes closer');
        else if (!free && !/^(?:smiles|laughs)$/.test(e))
            return;
        else if (e === 'yes')
            f({ face: this.pick(['happy', 'smile']), k: 0.75, s: 2, w: 5, move: 'nod' }, 'he nods');
        else if (e === 'no')
            f({ face: this.pick(['puzzled', 'curious', 'doubts']), k: 0.8, s: 3, w: 5 }, 'he shakes his head');
        else if (e === 'smiles')
            f({ face: this.pick(['happy', 'smile', 'beam']), k: 0.75, s: 2.4, w: 5, light: true }, 'he smiles');
        else if (e === 'laughs')
            f({ face: this.pick(['laughs', 'giggles', 'beam']), k: 0.8, s: 2.6, w: 6, light: true }, 'he laughs');
        else if (e === 'waves')
            f({ face: 'beam', k: 0.8, s: 2.4, w: 6, move: 'wave' }, 'he waves');
        else if (e === 'thumb')
            f({ face: this.pick(['proud', 'wink', 'happy']), k: 0.85, s: 2.4, w: 6, move: 'nod', does: 'thumb' }, 'thumb up');
        else if (e === 'finger')
            f({ face: this.pick(['peers', 'curious']), k: 0.7, s: 3, w: 5 }, 'he holds up a finger');
        else if (e === 'surprised')
            f({ face: this.pick(['wow', 'impressed']), k: 0.75, s: 2, w: 5, move: 'lift' }, 'he is surprised');
        else if (e === 'sad')
            f({ face: 'cares', k: 0.7, s: 3.4, w: 5 }, 'he looks sad');
        else if (e === 'holds')
            f({ face: 'peers', k: 0.8, s: 3, w: 5 }, 'he shows something');
    }
    g = null;
    gAt = -99;
    turns = [];
    far = 0;
    played = -99;
    finger = -99;
    close_ = -99;
    many = 0;
    wayX = 0;
    /** Where he is, in every picture; null: nobody. How he moves says something too. */
    gaze(g) {
        const t = this.t;
        if (g?.hand) {
            this.g = null;
            this.gAt = -99;
            if (t > this.finger) {
                this.finger = t + 2.8;
                this.feel({ face: this.pick(['peers', 'curious', 'impressed', 'interested']), k: 0.75, s: 3, w: 5 }, 'camera: it follows his finger');
            }
            return;
        }
        if (!g) {
            if (this.g) {
                this.g = null;
                this.gAt = t;
            }
            return;
        }
        const was = this.g, n = { x: g.x, y: g.y, near: g.near, many: g.many ?? 1 };
        if (!was) {
            const gone = t - this.gAt;
            if (gone > 0.7 && gone < 5 && n.near > 0.35 && t - this.played > 9 && this.is !== 'thinks' && this.is !== 'talks') {
                this.played = t;
                this.feel({ face: this.pick(['beam', 'giggles', 'startled']), k: 0.85, s: 2.2, w: 5, move: 'lift' }, 'camera: gone and there again');
            }
            this.g = n;
            this.far = this.wayX = n.x;
            this.turns = [];
            this.many = n.many;
            return;
        }
        // side to side a few times: he plays with it
        if (Math.abs(n.x - this.far) > 0.3) {
            const d = Math.sign(n.x - this.far);
            if (d !== this.turns[this.turns.length - 1]?.d)
                this.turns.push({ t, x: n.x, d });
            this.far = n.x;
        }
        else if (this.turns.length && (n.x - this.far) * this.turns[this.turns.length - 1].d > 0)
            this.far = n.x;
        this.turns = this.turns.filter((q) => t - q.t < 4.5);
        if (this.turns.length >= 4 && t - this.played > 9) {
            this.played = t;
            this.turns = [];
            this.feel({ face: this.pick(['giggles', 'playful', 'laughs']), k: 0.8, s: 2.6, w: 5 }, 'camera: he moves to and fro');
        }
        if (n.near > 0.86 && t - this.close_ > 14) {
            this.close_ = t;
            this.feel({ face: this.pick(['startled', 'wow', 'shy']), k: 0.65, s: 2, w: 5 }, 'camera: very close');
        }
        if (n.many > this.many && t - this.played > 6) {
            this.played = t;
            this.feel({ face: this.pick(['impressed', 'happy']), k: 0.7, s: 2.2, w: 3, move: 'lift' }, 'camera: one more came');
        }
        this.many = n.many;
        this.g = n;
    }
    /* ── time goes by ── */
    talked = 0;
    still = 0;
    nods = 0;
    small = 0;
    next = 5;
    lastIdle = -1;
    wide = 0;
    /** Nobody is there and the long film plays under him: he looks on. Another part of it: he makes something of it, small, and now and then looks up for somebody (Chaim, Dec 28, 10:32 PM: "our assistant should react to the video"). */ film = null;
    watches(part) { const was = this.film; if (part === was)
        return; this.film = part; if (part === null)
        return; this.next = this.t + (was === null ? 1.5 : 5); if (was === null || this.is !== 'off')
        return; const l = SEES.filter((x) => x[0] !== this.lastSaw), [face, move, does] = l[Math.floor(this.rnd() * l.length)]; this.lastSaw = face; this.out.look('page', 2.6); this.feel({ face, k: 0.8, s: 2.4, w: 2, move }, 'the film goes on'); if (does && this.rnd() < 0.6)
        this.out.does?.(does); }
    /** His Kleegr plays by itself and he is at it: he watches, follows what comes, and has something to say to it with his face. Never bored, never a yawn (Chaim, Dec 29, 7:34 AM, points 3 and 9). */ works = false;
    line = '';
    /** `card`: what he holds up beside him, that is what the page says this very moment. His face goes with that before his words: the same line can stand there while it is declined and while it is paid. */ card = ''; /** It stands badly there right now. */
    bad = false;
    news = -99;
    at_work(on, line = '', card = '') {
        if (on !== this.works) {
            this.works = on;
            this.line = this.card = '';
            this.bad = false;
            this.next = this.t + 1.5;
            this.lastIdle = -1;
        }
        if (!on)
            return;
        const c = card !== this.card, n = line !== this.line;
        if (!c && !n)
            return;
        this.card = card;
        this.line = line;
        if (this.is !== 'off' || this.rests)
            return;
        const x = (c && card ? (0, words_1.happens)(card, this.pick) : null) ?? (n && line ? (0, words_1.happens)(line, this.pick) : null);
        if (n) {
            this.next = this.t + 4;
            if (!x && !card)
                this.bad = false;
        }
        if (!x)
            return;
        /* the line said it already, the card only shows it: he doesn't cheer twice */ if (!n && x.bad === this.bad && this.t - this.news < 4)
            return;
        this.bad = x.bad;
        this.news = this.t;
        this.next = this.t + 4;
        this.after = { at: this.t + (n ? 0.7 : 0.2), x: { ...x, w: 4 }, why: `on his Kleegr: ${(c && card ? card : line).slice(0, 50)}` };
    }
    /** He gives it over: the man wants it himself. */ yields() { this.works = false; this.after = null; this.weight = 0; this.next = this.t + 4; this.feel({ face: 'happy', k: 0.9, s: 2.6, w: 6 }, 'he gives it over'); }
    /** His body does something big for somebody who comes, with its own faces (arrives.ts): so long nothing small goes over it. */ held = -1;
    busy(s = 8) { this.after = null; this.held = this.t + s; }
    lastSaw = ''; /** Something that comes right after the first. */
    after = null;
    rest(on) { this.rests = on; this.next = this.t + 4; }
    /** He plays with his Kleegr himself: it watches, and now and then makes something of what he opened, small. */ usedAt = -99;
    made = -99;
    get uses() { return this.t - this.usedAt < 15; }
    used() { this.usedAt = this.t; this.here = true; if (this.is !== 'off' || this.rests || this.after || this.t - this.made < 4.5)
        return; this.made = this.t; this.next = this.t + 3.5 + this.rnd() * 2; const l = WATCHES.filter((x) => x[1] !== this.lastSaw), [, face, k, s, move] = l[Math.floor(this.rnd() * l.length)]; this.lastSaw = face; this.after = { at: this.t + 0.45, x: { face, k, s, w: 2, move }, why: 'he opened something' }; }
    /** What he did himself worked: it's glad with him. */ worked() { if (this.rests || this.hard || this.is === 'opens')
        return; if (this.is !== 'off') { /* in a talk only for a moment, his words go on */
        this.feel({ face: this.pick(['beam', 'proud', 'excited']), k: 0.75, s: 1.6, w: 4 }, 'it worked');
        return;
    } this.after = null; this.next = this.t + 5; this.made = this.t; this.feel({ face: this.pick(['beam', 'proud', 'excited', 'impressed']), k: 0.85, s: 2.4, w: 4, move: 'nod' }, 'it worked for him'); }
    /** Somebody touched it, or everybody is gone: main.ts knows. */ alone(yes) { this.here = !yes; this.next = this.t + (yes ? 5 : 8); if (yes)
        this.hardTill = -1; }
    /** Ten times a second. mic and level: how loud he talks, and it. */
    tick(t, mic, level) {
        const dt = Math.min(0.5, Math.max(0, t - this.t));
        this.t = t;
        if (t >= this.till)
            this.weight = 0;
        if (this.rests) {
            this.after = null;
            return;
        }
        if (this.after && t >= this.after.at) {
            const a = this.after;
            this.after = null;
            this.weight = 0;
            this.feel(a.x, a.why);
        }
        // how it is by itself: warm in a talk, careful after something hard, else calm
        const soft = this.hard ? 'cares' : this.is === 'off' ? (this.works ? (this.bad ? 'worried' : 'interested') : this.here ? (this.uses ? 'interested' : 'smile') : this.film !== null ? 'interested' : 'waits') : this.is === 'listens' ? 'interested' : 'smile';
        if (soft !== this.soft) {
            this.soft = soft;
            this.out.base((soft || 'calm'), soft === 'cares' ? 0.45 : soft === 'waits' ? 0.95 : soft === 'interested' || soft === 'worried' ? 0.6 : soft ? 0.5 : 0);
        }
        if (this.is === 'talks' || this.row.length)
            this.reads(dt, level);
        if (this.joke === 1 && t - this.jokeAt > 9)
            this.joke = 0;
        if (this.joke === 2 && (level < 0.05 ? t >= this.jokeAt + (this.is === 'talks' ? 1.1 : 0) : t > this.jokeAt + 2))
            this.grins();
        if (this.is === 'listens')
            this.listens(dt, mic);
        else if (this.is === 'thinks')
            this.thinks();
        else if (this.is === 'off')
            this.idles();
    }
    /** Its own words, when its voice gets to them; the face comes a breath before the word. */
    reads(dt, level) {
        if (this.is === 'talks') {
            if (level > 0.03 || this.t - this.isAt < 0.4)
                this.head += dt * PACE;
            else
                this.head += dt * 2;
        }
        else if (this.is !== 'thinks' && this.is !== 'opens')
            this.head += dt * 20; /* he wrote, and reads the answer */
        else
            return;
        while (this.row.length && this.head > this.row[0].at - 4) {
            const s = this.row.shift();
            if (this.head > s.end + 30)
                continue;
            if (this.joke === 1) {
                this.joke = 2;
                this.jokeAt = this.t + (s.end - s.at) / PACE;
            }
            const x = this.t - this.told < 6 ? null : (0, words_1.says)(s.text, this.pick);
            this.asksHim = /\?\s*["']?$/.test(s.text);
            if (this.joke)
                continue;
            /* a short, plain line as his whole answer, and the man asked nothing: that's how he's dry now, and nobody tells the face (a feeling comes only along with something his hands do) */ if (!x && !this.hard && this.is === 'talks' && !this.asked && this.whole.trim().length < 64 && !/[?!\d]/.test(this.whole) && this.t - this.told > 6) {
                this.feel({ face: 'deadpan', k: 0.7, s: 2 + s.text.length / PACE, w: 3 }, `it: short and dry: ${s.text.slice(0, 40)}`);
                this.small = this.t + 3.2;
                continue;
            }
            if (x)
                this.feel(x, `it: ${s.text.slice(0, 60)}`);
            else if (this.t > this.small) {
                this.small = this.t + 3.2;
                this.feel({ face: this.pick(['smile', 'interested', 'happy']), k: 0.5, s: 1.8, w: 1 }, 'it talks on');
            }
        }
    }
    /** He talks: it's with him. A brow when he begins, a small one now and then, a nod where he takes a breath. */
    listens(dt, mic) {
        if (mic > 0.12) {
            if (this.still > 0.7 || !this.talked) {
                this.out.move('lift');
                this.small = this.t + 2.2 + this.rnd() * 1.6;
            }
            this.talked += dt;
            this.still = 0;
        }
        else if (this.talked)
            this.still += dt;
        if (mic > 0.8 && this.t - this.wide > 6) {
            this.wide = this.t;
            this.feel({ face: 'impressed', k: 0.5, s: 1.4, w: 2 }, 'he gets loud');
        }
        if (this.talked > 0.8 && this.still > 0.22 && this.still < 0.6 && this.t - this.nods > 2.6) {
            this.nods = this.t;
            this.out.move('nod');
        }
        if (this.talked > 1.4 && this.still < 0.4 && this.t > this.small) {
            this.small = this.t + 2.6 + this.rnd() * 2.4;
            this.feel({ face: this.pick(this.hard ? ['cares', 'comforts'] : ['interested', 'curious', 'smile', 'impressed', 'peers']), k: 0.55, s: 1.9, w: 2 }, 'he talks on');
        }
        if (!this.talked && this.t - this.isAt > 7 && this.t > this.small) {
            this.small = this.t + 6 + this.rnd() * 4;
            this.feel({ face: this.pick(['curious', 'peers', 'smile', 'asks']), k: 0.6, s: 2.6, w: 1 }, 'he says nothing');
        }
    }
    /** It thinks or builds: only when his words don't stand on its face any more. */ thinks() { if (this.t < this.till || this.t < this.small || this.t - this.isAt < 0.35)
        return; this.small = this.t + 2.3 + this.rnd() * 1.4; this.feel({ face: this.pick(['thinks', 'determined', 'thinks', 'peers']), k: 0.65, s: 2, w: 1 }, 'it thinks'); if (this.rnd() < 0.4)
        this.out.look('page', 1.2); }
    /** Nobody talks. Seldom, small, and never the same thing twice. */
    idles() {
        if (this.t < this.next || this.t < this.till || this.row.length)
            return;
        const some = this.here && !this.works;
        this.next = this.t + (some && !this.uses ? 5.5 : 3.2) + this.rnd() * (some && !this.uses ? 5 : 2.6);
        const l = some ? (this.uses ? WATCHES : MET) : this.works && this.bad ? HOPES : this.works || this.film !== null ? FILM : ALONE;
        let i = Math.floor(this.rnd() * l.length);
        if (i === this.lastIdle)
            i = (i + 1) % l.length;
        this.lastIdle = i;
        const [look, face, k, s, move] = l[i];
        this.out.look(look, s);
        this.feel({ face, k, s, w: 1, move }, some ? 'it wonders about him' : 'nobody there');
    }
}
exports.Sense = Sense;
/** He asked for that face: his hands always do their part, so one sees it from five steps away, where a mouth is only a line. */ const ASKED = { beam: 'smiles', sad: 'weeps', cries: 'weeps', wink: 'shoots', wow: 'gasps', mind_blown: 'gasps', scared: 'gasps', laughs: 'slaps', cross: 'fists', sleeps: 'pillow', yawns: 'yawn', loves_it: 'heart', excited: 'cheer', proud: 'thumbs', puzzled: 'shrug', thinks: 'think', sorry: 'please', cool: 'hips' };
/** Which face takes its hands along, and how often. */ const HANDS = { excited: ['cheer', 0.45], tears_of_joy: ['giggle', 0.6], laughs: ['giggle', 0.35], giggles: ['giggle', 0.55], proud: ['thumb', 0.5], thankful: ['heart', 0.6], loves_it: ['heart', 0.7], cool: ['hips', 0.5], determined: ['hips', 0.5], idea: ['idea', 0.8], thinks: ['think', 0.25], puzzled: ['shrug', 0.5], doubts: ['shrug', 0.45], asks: ['you', 0.5], interested: ['ear', 0.12], wow: ['gasp', 0.5], amazed: ['gasp', 0.7], mind_blown: ['gasp', 0.9], startled: ['gasp', 0.4], oops: ['oops', 0.6], cares: ['heart', 0.75], comforts: ['heart', 0.5], sorry: ['please', 0.6], pleads: ['please', 0.6], impressed: ['clap', 0.15] };
/** The film plays: mostly his eyes are on it, now and then up in the hall for somebody. */ const FILM = [['page', 'interested', 0.7, 4.5], ['page', 'smile', 0.6, 4], ['page', 'curious', 0.7, 4], ['around', 'peers', 0.6, 2.6], ['page', 'impressed', 0.6, 3.6], ['him', 'smile', 0.6, 2], ['page', 'interested', 0.7, 4.5], ['around', 'curious', 0.6, 2.4]];
/** It didn't go well there, and it isn't mended yet: he waits with him, no smile. */ const HOPES = [['page', 'worried', 0.8, 3], ['page', 'doubts', 0.6, 2.6], ['page', 'sad', 0.6, 2.4]];
/** Something new in it. */ const SEES = [['impressed', 'lift'], ['wow', 'lift', 'gasp'], ['happy', 'nod'], ['laughs', undefined, 'giggle'], ['proud', 'nod', 'thumb'], ['excited', 'lift', 'clap'], ['curious'], ['loves_it', undefined, 'clap']];
/** He does something himself in his Kleegr: his eyes are where the finger was. */ const WATCHES = [['page', 'curious', 0.7, 2.6], ['page', 'interested', 0.75, 3, 'nod'], ['page', 'impressed', 0.6, 2.2, 'lift'], ['page', 'smile', 0.6, 2.4], ['page', 'peers', 0.6, 2.2], ['him', 'happy', 0.6, 1.8, 'nod']];
const MET = [['him', 'curious', 0.85, 2.8], ['him', 'happy', 0.7, 2, 'lift'], ['page', 'impressed', 0.6, 2.2], ['him', 'peers', 0.75, 2.6], ['him', 'wink', 0.9, 1], ['him', 'smirk', 0.7, 2.2], ['page', 'curious', 0.7, 2.2], ['him', 'asks', 0.6, 2.4, 'nod']];
/** He waits for somebody (Chaim's picture, 9:24 PM), curious and a little cheeky: his eyes go looking for one, now and then he waves at whoever might come. Never sad, never a yawn. */ const ALONE = [['around', 'waits', 0.97, 3], ['around', 'peers', 0.6, 2.6], ['him', 'smirk', 0.8, 2.6], ['around', 'curious', 0.7, 2.6], ['up', 'waits', 0.97, 2.4], ['him', 'happy', 0.7, 2.4, 'wave'], ['around', 'waits', 0.97, 3.4], ['him', 'wink', 0.9, 1.6]];
/** Words for a joke that comes. */ const JOKES = /^(?:joking|joke|dry|funny|teasing|sly)$/;
/** Not in front of somebody who has it hard. */ const CHEERFUL = new Set(['laughs', 'tears_of_joy', 'giggles', 'beam', 'excited', 'playful', 'silly', 'smirk', 'wink', 'cool', 'eye_roll', 'loves_it', 'proud', 'phew', 'mind_blown', 'happy', 'impressed']);
/** Seldom ones. */ const BIG = new Set(['laughs', 'tears_of_joy', 'beam', 'excited', 'wow', 'amazed', 'mind_blown', 'cool', 'playful', 'silly', 'loves_it', 'cries', 'startled', 'scared', 'indignant', 'cross', 'eye_roll']);

},
"src/body/moves.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moveOf = exports.does = exports.named = exports.MOVES = exports.SOFT = exports.GUN = exports.FLAT = exports.THUMB = exports.POINT = exports.FIST = exports.LOOSE = exports.OPEN = void 0;
const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), sin = Math.sin, both = (p) => ({ l: p, r: p });
/** Shapes. */ exports.OPEN = { c: [0.03, 0, 0.03, 0.06], apart: 0.9, out: 0.6, bent: 0, face: 1 }, exports.LOOSE = { c: [0.24, 0.32, 0.38, 0.42], apart: 0.3, out: 0.32, bent: 0.25, face: -1 }, exports.FIST = { c: [1, 1, 1, 1], apart: 0, out: 0.35, bent: 0.75, face: 1 }, exports.POINT = { c: [0, 0.96, 1, 1], apart: 0, out: 0.35, bent: 0.7, face: 1 }, exports.THUMB = { c: [1, 1, 1, 1], apart: 0, out: 1, bent: 0, face: 1 }, exports.FLAT = { c: [0.05, 0.02, 0.05, 0.1], apart: 0.2, out: 0.4, bent: 0.1, face: 1 }, exports.GUN = { c: [0, 0.96, 1, 1], apart: 0, out: 1, bent: 0, face: 1 }, exports.SOFT = { c: [0.16, 0.12, 0.16, 0.22], apart: 0.45, out: 0.5, bent: 0.1, face: 1 };
exports.MOVES = {
    /** Hello, goodbye. */ wave: { s: 2.1, big: 2, one: true, do: (t) => ({ r: { ...exports.OPEN, x: 1.16, y: -0.62, turn: 0.18 + 0.42 * sin(t * 11) * lim(t * 3) }, tilt: 0.05 }) },
    /** Good. */ thumb: { s: 1.9, big: 2, one: true, do: (t) => ({ r: { ...exports.THUMB, x: 0.98, y: -0.02 - 0.1 * lim(t * 5) + 0.05 * sin(lim(t * 3 - 1) * Math.PI), turn: 1.42, size: 1.08 } }) },
    /** Two of them. */ thumbs: { s: 2, big: 3, do: (t) => ({ ...both({ ...exports.THUMB, x: 1.02, y: -0.04 + 0.05 * sin(t * 9) * lim(1.3 - t), turn: 1.42, size: 1.05 }), up: t < 0.3 ? 0.5 : 0 }) },
    /** Who knows? */ shrug: { s: 2, big: 2, do: (t, k) => ({ ...both({ ...exports.SOFT, x: 1.2, y: -0.14 - 0.1 * lim(t * 4) * lim((1 - k) * 4), turn: 1.2 }), tilt: 0.12 }) },
    /** One finger taps at its temple. Never a hand at the chin: that's how he waits, and he thinks after each sentence (Chaim, Dec 28, 10:19 PM). */ think: { s: 1.5, big: 1, one: true, do: (t) => ({ r: { ...exports.POINT, x: 0.98 + 0.03 * sin(t * 12), y: -0.5, turn: -0.62, size: 0.96 } }) },
    /** That's it! */ idea: { s: 1.9, big: 2, one: true, do: (t) => ({ r: { ...exports.POINT, x: 0.96, y: -0.5 - 0.12 * lim(t * 6), turn: 0.08, size: 1.05 }, up: t < 0.12 ? 0.7 : 0 }) },
    clap: { s: 2, big: 3, do: (t) => { const a = Math.abs(sin(t * 13)); return both({ ...exports.FLAT, x: 0.13 + 0.3 * a, y: 0.52, turn: -0.42 + 0.3 * a, face: 0.62 }); } },
    /** From the heart: he has it hard, or it says thank you. */ heart: { s: 3, big: 1, one: true, do: (t) => ({ r: { ...exports.FLAT, x: 0.2, y: 0.62 + 0.015 * sin(t * 2.4), turn: -1.05, face: -1, size: 1.02 }, tilt: 0.05 }) },
    /** Please, sorry, thank you. */ please: { s: 2.4, big: 2, do: (t) => ({ ...both({ ...exports.FLAT, x: 0.07, y: 0.6 + 0.02 * sin(t * 6), turn: -0.12, face: 0.5 }), down: 0.16 }) },
    /** It laughs behind its hand. */ giggle: { s: 2.1, big: 2, one: true, do: (t) => ({ r: { ...exports.SOFT, x: 0.16, y: 0.46 + 0.02 * sin(t * 22), turn: -0.75, face: -1, size: 0.95 } }) },
    /** Oh no: to its forehead. */ oops: { s: 1.9, big: 2, one: true, do: (t) => ({ r: { ...exports.FLAT, x: 0.3, y: -0.52, turn: -0.6, face: -1, size: 0.98 }, down: 0.14 * lim(t * 4), yaw: 0.16 * sin(t * 6) * lim(1.4 - t) }) },
    /** Both to its cheeks: no! really? */ gasp: { s: 1.9, big: 3, do: (t) => ({ ...both({ ...exports.SOFT, x: 0.74, y: 0.2, turn: -0.22, size: 0.95 }), up: t < 0.12 ? 0.5 : 0 }) },
    /** Up with them. */ cheer: { s: 1.8, big: 3, do: (t) => ({ ...both({ ...exports.OPEN, x: 1.02, y: -0.82 + 0.06 * sin(t * 14), turn: 0.3 + 0.12 * sin(t * 14) }), up: t < 0.12 || (t > 0.55 && t < 0.67) ? 0.8 : 0 }) },
    /** Ready to work: fists at its hips. */ hips: { s: 2.4, big: 1, do: () => both({ ...exports.FIST, x: 0.98, y: 0.34, turn: -1.25, size: 0.9 }) },
    /** A hand behind its ear: tell me. */ ear: { s: 2.6, big: 2, one: true, do: (t) => ({ r: { ...exports.SOFT, x: 1.0, y: -0.16 + 0.015 * sin(t * 3), turn: 0.16, face: 0.62 }, yaw: -0.24, tilt: 0.1 }) },
    /** Quiet now. */ hush: { s: 2, big: 2, one: true, do: () => ({ r: { ...exports.POINT, x: 0.03, y: 0.62, turn: -0.04, size: 0.92 } }) },
    /** You. */ you: { s: 1.5, big: 1, one: true, do: (t) => ({ r: { ...exports.SOFT, x: 0.86, y: 0.16 - 0.08 * lim(t * 5), turn: 0.5, size: 1.12 } }) },
    /** Come, look. */ look: { s: 1.9, big: 1, one: true, do: (t) => ({ r: { ...exports.FLAT, x: 1.14, y: -0.6 - 0.06 * lim(t * 4), turn: 0.55 }, yaw: 0.3, down: -0.24 }) },
    highfive: { s: 2.6, big: 3, one: true, do: (t) => ({ r: { ...exports.OPEN, x: 0.92, y: -0.28, turn: 0.06, size: 1.34 + 0.06 * sin(t * 4) } }) },
    /** Around once. */ spin: { s: 1.7, big: 3, do: () => ({ ...both({ ...exports.SOFT, x: 1.2, y: -0.2, turn: 1.0 }) }) },
    /** It builds something on the page: both hands up there, at it. */ work: { s: 3, big: 1, do: (t) => ({ l: { ...exports.SOFT, x: 0.86, y: -0.72 + 0.07 * sin(t * 9), turn: -0.12, c: [0.3, 0.4, 0.45, 0.5], face: -1 }, r: { ...exports.SOFT, x: 0.86, y: -0.72 + 0.07 * sin(t * 9 + 2.4), turn: -0.12, c: [0.3, 0.4, 0.45, 0.5], face: -1 }, down: -0.42, yaw: 0.34 * sin(t * 1.4) }) },
    /** Hands off, it's yours: up with both, open, and out to the sides. */ yours: { s: 2.2, big: 3, do: (t, k) => { const u = lim(t * 5), o = lim(t * 2.6 - 0.9); return both({ ...exports.OPEN, x: 0.92 + 0.24 * o, y: 0.1 - 0.62 * u + 0.5 * o, turn: 0.05 + 0.95 * o, size: 1.08 }); } },
    // what goes with a face he was asked for: big, long, and never over his eyes or his mouth
    /** Both fingers at the corners of his mouth, and up with them. */ smiles: { s: 4.8, big: 3, do: (t) => ({ ...both({ ...exports.POINT, x: 0.68 - 0.1 * lim(t * 3 - 0.6), y: 0.36 - 0.1 * lim(t * 3 - 0.6) + 0.012 * sin(t * 6), turn: -0.95, size: 0.95 }), tilt: 0.07 * sin(t * 2.2) }) },
    /** Fists beside his eyes, turning: boo hoo. */ weeps: { s: 4.8, big: 3, do: (t) => ({ ...both({ ...exports.FIST, x: 0.82 + 0.02 * sin(t * 8), y: -0.12 + 0.02 * sin(t * 8 + 1), turn: -0.5 + 0.28 * sin(t * 8), size: 0.92 }), down: 0.08 }) },
    /** At him with one finger, twice. */ shoots: { s: 3.2, big: 3, one: true, do: (t) => ({ r: { ...exports.GUN, x: 0.98, y: -0.06 - 0.12 * Math.max(0, sin(lim(t * 2.4 - 0.7, 0, 2) * Math.PI)), turn: -0.75 + 0.35 * Math.max(0, sin(lim(t * 2.4 - 0.7, 0, 2) * Math.PI)), size: 1.18 }, tilt: 0.08 }) },
    /** Both hands flat at its cheeks, as long as it's asked for. */ gasps: { s: 4.4, big: 3, do: (t) => ({ ...both({ ...exports.SOFT, x: 0.86, y: 0.12 + 0.01 * sin(t * 17), turn: -0.12, size: 1.08 }), up: t < 0.12 ? 0.5 : 0 }) },
    /** It can't stop laughing: hands up and flat down on the edge. */ slaps: { s: 4.4, big: 3, do: (t) => { const a = Math.abs(sin(t * 5.2)); return { l: { ...exports.OPEN, x: 1.04, y: 0.34 - 0.62 * a, turn: 0.35 }, r: { ...exports.OPEN, x: 1.04, y: 0.34 - 0.62 * Math.abs(sin(t * 5.2 + 0.9)), turn: 0.35 }, down: 0.1 * sin(t * 5.2), tilt: 0.09 * sin(t * 2.6) }; } },
    /** Fists up at both sides, trembling. */ fists: { s: 4, big: 3, do: (t) => ({ ...both({ ...exports.FIST, x: 1.02, y: -0.06 + 0.02 * sin(t * 26), turn: 0.1 + 0.05 * sin(t * 23), size: 1.12 }), down: 0.08 }) },
    /** Asleep on his two hands. */ pillow: { s: 5, big: 3, do: (t) => ({ l: { ...exports.FLAT, x: 0.62, y: 0.4, turn: -1.1, face: 0.5 }, r: { ...exports.LOOSE, x: 0.98, y: 0.3 }, tilt: -0.24 + 0.02 * sin(t * 1.6), down: 0.1 }) },
    /** A hand before its open mouth, a little lower. */ yawn: { s: 3, big: 2, one: true, do: (t) => ({ r: { ...exports.FLAT, x: 0.62 + 0.03 * sin(t * 5), y: 0.4, turn: -1.05, face: -1 }, tilt: 0.06 }) },
    dance: { s: 5.2, big: 3, legs: true, do: (t) => { const w = sin(t * 6.4), u = Math.abs(w); return { l: { ...exports.SOFT, x: 1.06, y: w > 0 ? -0.72 : 0.0, turn: 0.2 + 0.3 * w }, r: { ...exports.SOFT, x: 1.06, y: w > 0 ? 0.0 : -0.72, turn: 0.2 - 0.3 * w }, yaw: 0.3 * w, tilt: 0.18 * w, up: u < 0.12 ? 0.22 : 0 }; } },
};
/** The mind may name a move in its own word, beside what it says. */ const ALSO = { waves: 'wave', hello: 'wave', bye: 'wave', 'thumbs up': 'thumb', approve: 'thumb', shrugs: 'shrug', applause: 'clap', claps: 'clap', applaud: 'clap', 'high five': 'highfive', turn: 'spin', twirl: 'spin', point: 'look', points: 'look', facepalm: 'oops', quiet: 'hush', listening: 'ear' };
const named = (w) => ((0, exports.does)(w) ? w : Object.prototype.hasOwnProperty.call(ALSO, w) ? ALSO[w] : null);
exports.named = named;
const does = (w) => Object.prototype.hasOwnProperty.call(exports.MOVES, w);
exports.does = does;
const moveOf = (w) => exports.MOVES[w];
exports.moveOf = moveOf;

},
"src/light/light.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Light = void 0;
/**
 * THE LIGHT (Chaim, Dec 27): thousands of points of light with two eyes. It looks, listens, talks, flies somewhere and circles it, turns into things, bursts into a page of Kleegr and comes back.
 * What the others call stands in README.md. In here every point knows two places, where it comes from and where it goes, and both may move meanwhile: so anything can be interrupted at any moment without a jump.
 */
const shapes_1 = req("src/light/shapes.ts");
const gl_1 = req("src/light/gl.ts");
const read_1 = req("src/light/read.ts");
const sound_1 = req("src/light/sound.ts");
const BALL = 0, RING = 1, DUST = 2, SHAPE = 3, SPOT = 4, PAGE = 5, AIR = 6, SPARK = 7;
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), fract = (x) => x - Math.floor(x), ease = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2), out = (k) => 1 - Math.pow(1 - k, 3.2);
const COLORS = [[.50, .14, .93], [.38, .20, .95], [.25, .30, .96], [.14, .43, .94], [.08, .62, .95], [.90, .24, .74]], LEVELS = [[7600, 1.5], [5200, 1.25], [3800, 1], [2500, 1], [1700, 1], [1200, 1]];
/** A number that goes where it should like something with weight. */
class Spring {
    x;
    k;
    d;
    to;
    v = 0;
    constructor(x, k = 90, d = .72, to = x) {
        this.x = x;
        this.k = k;
        this.d = d;
        this.to = to;
    }
    step(dt) { const n = Math.max(1, Math.ceil(dt / .017)), h = dt / n, c = 2 * this.d * Math.sqrt(this.k); for (let i = 0; i < n; i++) {
        this.v += ((this.to - this.x) * this.k - this.v * c) * h;
        this.x += this.v * h;
    } return this.x; }
    set(x) { this.x = this.to = x; this.v = 0; }
}
class Light {
    canvas;
    paint;
    /** Where it lives when it's alone, and where it goes when a page stands open. A place may be an empty box of the page: it fills it. */
    homeAt = () => ({ x: this.W / 2, y: this.H * .44, r: Math.min(this.W * .23, this.H * .15) });
    sideAt = () => ({ x: this.W / 2, y: this.H * .86, r: Math.min(this.W * .115, this.H * .075) });
    W = 1;
    H = 1;
    N;
    n;
    level = 0;
    o;
    // every point
    u;
    P;
    V;
    D;
    seed;
    mem;
    r0;
    r1;
    s0;
    s1;
    q0;
    q1;
    t0;
    du;
    sw;
    ez;
    c0;
    c1;
    own;
    fade;
    at;
    rgb;
    // the ball
    x = new Spring(0, 46, .78);
    y = new Spring(0, 46, .74);
    r = new Spring(100, 80, .62);
    puff = new Spring(1, 190, .36);
    there = new Spring(0, 60, 1);
    full = new Spring(1, 40, 1);
    lx = new Spring(0, 110, .85);
    ly = new Spring(0, 110, .85);
    tilt = new Spring(0, 70, .6);
    /** Its body turned away from him, to the side and down, in radians: the face goes around the ball with it. */ yaw = new Spring(0, 34, .84);
    down = new Spring(0, 42, .86);
    round = 0;
    back = new Float32Array(3 * 32);
    bi = 0;
    hist = new Float32Array(64);
    heard = new Float32Array(64);
    hi = 0;
    spin = 0;
    hearK = new Spring(0, 40, 1);
    thinkK = new Spring(0, 40, 1);
    gather = 1;
    boxes;
    forms;
    bx = 0;
    fx = 0;
    base = { is: 'air', form: 0 };
    voice = new sound_1.Loud();
    ear = new sound_1.Loud();
    now = 0;
    aside = false;
    put = null;
    spotAt = -1;
    run = 0;
    held = new Map();
    // its face
    eyes = { lid: new Spring(0, 260, .9), shut: new Spring(0, 1500, 1), low: new Spring(0, 160, .7), arc: new Spring(0, 420, .9), big: new Spring(1, 200, .5), pupil: new Spring(1, 120, .6), on: new Spring(0, 120, .8), x: new Spring(0, 80, .8), y: new Spring(0, 80, .8), s: new Spring(1, 90, .7), odd: new Spring(0, 90, .7), zz: new Spring(0, 60, 1) };
    /** It has a mouth too: one sees from far away that it talks, and that it's glad (src/look). */ mouth = false; /** How big its face is on it, and whether the mouth is dark like the middle of its eyes. */
    look2 = { size: .56, dark: true };
    lips = { on: new Spring(0, 90, .9), open: new Spring(0, 620, .62), bow: new Spring(.7, 150, .6), wide: new Spring(1, 190, .6), round: new Spring(0, 260, .8) };
    says = { v: 0, at: 0, wide: 1, round: 0 };
    act = { nod: -9, shake: -9, wave: -9 };
    mood = 'calm';
    moodTill = 0;
    blinkAt = 1;
    blinks = 0;
    gaze = null;
    gazeTill = 0;
    idleTo = [0, 0];
    idleAt = 0;
    face = { on: 1, x: 0, y: 0, s: 1, w: 1 };
    away = 0;
    raf = 0;
    last = 0;
    slow = 0;
    frames = 0;
    spent = 0;
    since = 0;
    sparkAt = 0;
    sparkI = 0;
    jobs = [];
    runNo = 0;
    ends = null;
    calm;
    /** Pictures a second, for our own tests. */ fps = 0;
    constructor(o = {}) {
        this.o = o;
        this.canvas = o.canvas ?? document.createElement('canvas');
        const c = this.canvas;
        if (!o.canvas) {
            c.setAttribute('aria-hidden', 'true');
            c.dataset.light = '';
            c.style.cssText = `position:${o.host ? 'absolute' : 'fixed'};left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:60`;
            (o.host ?? document.body).appendChild(c);
        }
        let p = o.paint ?? null;
        try {
            p ??= (0, gl_1.paintGL)(c);
        }
        catch {
            p = null;
        }
        if (!p) {
            if (c.parentNode) {
                const f = c.cloneNode();
                c.replaceWith(f);
                this.canvas = f;
            }
            p = (0, gl_1.paint2D)(this.canvas);
        }
        this.paint = p;
        this.calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
        const nav = typeof navigator === 'undefined' ? null : navigator;
        this.level = p.name === '2d' || p.name === 'none' ? 3 : p.soft ? 3 : nav && ((nav.deviceMemory ?? 8) <= 3 || (nav.hardwareConcurrency ?? 8) <= 4) ? 2 : nav && (nav.hardwareConcurrency ?? 8) < 8 ? 1 : 0;
        try {
            const l = Number(localStorage.getItem('kl.light3'));
            if (localStorage.getItem('kl.light3') !== null && l >= 0 && l < LEVELS.length)
                this.level = l;
        }
        catch { /* it finds out again */ }
        const N = this.N = o.points ?? LEVELS[0][0], f = (k) => new Float32Array(N * k);
        this.n = Math.min(N, LEVELS[this.level][0]);
        this.u = f(3);
        this.P = f(3);
        this.V = f(2);
        this.D = f(3);
        this.seed = f(4);
        this.mem = new Uint8Array(N);
        this.r0 = new Uint8Array(N);
        this.r1 = new Uint8Array(N);
        this.s0 = new Uint8Array(N);
        this.s1 = new Uint8Array(N);
        this.q0 = f(4);
        this.q1 = f(4);
        this.t0 = f(1);
        this.du = f(1).fill(.001);
        this.sw = f(1);
        this.ez = new Uint8Array(N);
        this.c0 = f(3);
        this.c1 = f(3);
        this.own = f(3);
        this.fade = f(1).fill(1);
        this.at = f(6);
        this.rgb = new Uint8Array(N * 4).fill(255);
        const order = (0, shapes_1.shuffle)(N);
        for (let i = 0; i < N; i++) {
            const j = order[i], y = clamp(1 - 2 * (j + .5) / N + (Math.random() - .5) * .07, -.999, .999), r = Math.sqrt(1 - y * y), a = j * 2.39996323 + (Math.random() - .5) * .16 /* strewn like glitter, not in rows */, deep = i % 7 === 3 ? .35 + .6 * Math.random() : 1;
            this.u[i * 3] = Math.cos(a) * r * deep;
            this.u[i * 3 + 1] = y * deep;
            this.u[i * 3 + 2] = Math.sin(a) * r * deep;
            for (let k = 0; k < 4; k++)
                this.seed[i * 4 + k] = Math.random();
            const m = i % 25;
            this.mem[i] = m < 4 ? RING : m < 6 ? DUST : BALL;
            // the colors lie on it like on a planet: purple above, blue below, a little pink
            const k = clamp((y + 1) * 2.1 + (Math.random() - .5) * 1.9, 0, 4.99), b = Math.random() < .055 ? 5 : Math.floor(k);
            this.own.set(COLORS[b], i * 3);
            this.c0.set(COLORS[b], i * 3);
            this.c1.set(COLORS[b], i * 3);
            this.r0[i] = this.r1[i] = AIR;
            this.q1[i * 4] = this.q0[i * 4] = Math.random();
            this.q1[i * 4 + 1] = this.q0[i * 4 + 1] = Math.random();
            this.q1[i * 4 + 2] = this.q0[i * 4 + 2] = Math.random();
        }
        this.boxes = Array.from({ length: 8 }, () => ({ el: null, x: 0, y: 0, w: 10, h: 10, r: 10, on: new Spring(0, 60, 1), born: 0, speed: .4, frame: false, tap: -9 }));
        this.forms = Array.from({ length: 4 }, () => ({ c: null, q: null, born: 0, on: new Spring(0, 50, 1), x: 0, y: 0, s: 1, yaw: 0, pitch: 0, ms: [], body: { x: 0, y: 0, turn: 0, size: 1, alpha: 1 }, what: '', pic: null, stay: false, size: 0 }));
        this.measure();
        const h = this.homeAt();
        this.x.set(h.x);
        this.y.set(h.y);
        this.r.set(h.r);
        for (let i = 0; i < 32; i++)
            this.back.set([h.x, h.y, h.r], i * 3);
        for (let i = 0; i < N; i++) {
            this.goal(i, AIR, 0, this.q1);
            this.P.set(this.g3, i * 3);
        }
        if (o.by !== 'hand') {
            this.last = performance.now();
            this.raf = requestAnimationFrame(this.frame);
        }
    }
    // ── what the others call. Everything answers with a promise: true = it stands there, false = something else came in between ──
    /** Who or what it looks at: 'you' (the person), an element, a point on the screen {x, y}, or null, then it looks around by itself. */
    look(at = null, seconds = 1e9) { this.gaze = at; this.gazeTill = this.now + seconds; }
    /** Somebody talks to it. Give it their loudness 0 to 1 every time you have one, or their sound (AnalyserNode) once. false = they're done. */
    listen(s = true) { const was = this.ear.on; this.ear.set(s); if (!was && this.ear.on) {
        this.puff.v -= 1.1;
        this.look('you');
        this.think(false);
    } }
    /** It talks: its own loudness, or its sound once (him.sound()). false = it's done. */
    talk(s = true) { this.voice.set(s); if (this.voice.on) {
        this.ear.set(null);
        this.think(false);
    } }
    /** It's thinking or building: it looks up and turns fast. */
    think(on = true) { this.thinkK.to = on ? 1 : 0; if (on) {
        this.ear.set(null);
        this.feel('thinks', 1e9);
    }
    else if (this.mood === 'thinks')
        this.feel('calm'); }
    feel(m, seconds = 2.4) { this.mood = m; this.moodTill = this.now + seconds; if (m === 'happy' || m === 'wow' || m === 'laughs')
        this.puff.v += m === 'wow' ? 3.4 : 2.2; }
    /** Paused: it stands there quiet, breathes slowly, its eyes calm and half open, until he wants it again. */ rests(on = true) { this.resting = on; if (on) {
        this.puff.v -= 1.4;
        this.unpoint();
    }
    else {
        this.puff.v += 2.6;
        this.look('you', 4);
    } }
    resting = false;
    /** Yes. */ nod() { this.act.nod = this.now; } /** No. */
    shake() { this.act.shake = this.now; } /** Hello: it rocks from side to side. */
    wave() { this.act.wave = this.now; }
    /** A part of its points flies there and runs around it, and it looks there. null = they come back. `from`: they come out of that place (a word he said) and not out of the ball. */
    point(at = null, from = null) {
        this.runNo++;
        if (!at) {
            this.unpoint();
            return this.when(.5);
        }
        this.wake();
        const old = this.spotAt, b = this.box(at, true), k = this.boxes[b];
        k.speed = clamp(1000 / (2 * (k.w + k.h) + 1), .16, .6);
        this.spotAt = b;
        if (old >= 0)
            this.boxes[old].on.to = 0;
        this.look(at instanceof Object && 'getBoundingClientRect' in at ? at : { x: k.x + k.w / 2, y: k.y + k.h / 2 });
        this.puff.v += 1.3;
        const want = clamp((k.w + k.h) / 4200, .07, .17), src = from ? this.box(from, false) : -1;
        let q = 0;
        for (let i = 0; i < this.N; i++) {
            const was = this.r1[i] === SPOT && old >= 0 && this.s1[i] === old;
            if (!was && (old >= 0 || this.hash(i) > want || this.r1[i] === PAGE))
                continue;
            const s = this.seed[i * 4 + 1], line = (q++) % 5 < 2;
            if (src >= 0)
                this.jump(i, PAGE, src, this.seed[i * 4], .15 + .7 * this.seed[i * 4 + 2]);
            this.to(i, SPOT, b, line ? this.seed[i * 4] : s * s, (this.seed[i * 4 + 2] - .5) * 2, line ? 1 : 0, i & 1 ? .5 : 0, line ? .24 + .26 * s : .3 * s, line ? .5 : .42, .42 * (k.x + k.w / 2 < this.x.x ? -1 : 1), 0);
        }
        return this.when(.75);
    }
    /** The spot it circles moved with the page: it stays with it. */
    follow(s) { if (this.spotAt >= 0)
        Object.assign(this.boxes[this.spotAt], { el: null, x: s.x, y: s.y, w: s.w, h: s.h }); }
    /** Somebody presses what it circles: it closes in and springs open. */
    tap() { if (this.spotAt >= 0)
        this.boxes[this.spotAt].tap = this.now; this.puff.v += 1.4; }
    /** It turns into a thing (phone, whatsapp, text, calendar, money, done, star, person, pipeline, automation, mail, reminder, paper), or, with any other words, into those words: a name. */
    become(what, o = {}) {
        this.wake();
        const name = String(what), known = !o.words && Object.prototype.hasOwnProperty.call(shapes_1.THINGS, name) ? shapes_1.THINGS[name] : null;
        if (o.at)
            this.go(o.at);
        this.runNo++;
        if (this.base.is === 'shape' && this.forms[this.base.form].what === name && !o.size)
            return this.when(.05);
        const f = this.fx = (this.fx + 1) % this.forms.length, F = this.forms[f], c = this.ready(name, known), was = this.base.is === 'shape' ? this.forms[this.base.form] : null;
        if (was)
            was.on.to = 0;
        Object.assign(F, { c, q: c.pts, born: this.now, what: name, stay: true, size: o.size ?? 0 });
        F.on.set(0);
        F.pic = { cut: c, corners: new Float32Array(c.thing.parts.length * 12), alphas: new Float32Array(c.thing.parts.length), on: 0, wipe: 9, shine: -1 };
        F.ms = c.thing.parts.map(() => ({ x: 0, y: 0, turn: 0, size: 1, alpha: 1 }));
        this.base = { is: 'shape', form: f };
        this.full.to = 0;
        this.r.to = this.spotFor().r;
        this.puff.v -= 2.4;
        const writes = !!c.thing.writes, side = Math.random() < .5 ? -1 : 1;
        for (let i = 0; i < this.N; i++) {
            if (this.mem[i] === DUST) {
                if (this.r1[i] !== DUST)
                    this.to(i, DUST, 0, 0, 0, 0, 0, .1, .8, .3, 0);
                continue;
            }
            if (this.r1[i] === PAGE || this.r1[i] === SPOT)
                continue;
            const X = c.pts[i * 4], Y = c.pts[i * 4 + 1], s = this.seed[i * 4 + 3], d = writes ? (X / c.wide + .5) * .62 + s * .1 : .02 + .2 * fract(Math.atan2(Y, X) / TAU + .25) + s * .14;
            this.toShape(i, f, d, writes ? .5 : .58, side * (writes ? .16 : .34));
        }
        this.later(writes ? .3 : .42, () => { if (this.base.is !== 'shape' || this.forms[this.base.form] !== F)
            return; /* something else came meanwhile: it would stay behind for good */ /* something else came meanwhile: it would stay behind for good */ F.on.to = 1; if (!writes)
            this.puff.v += 1.8; });
        return this.when(writes ? 1.25 : .9);
    }
    /** It bursts and becomes this page or piece: the points fly to where its words and pictures are, then it stands there for real. Show the element in the same moment, it stays unseen until the light is there. */
    open(el, o = {}) {
        this.wake();
        this.unpoint();
        const no = ++this.runNo;
        this.look(el, 2.2);
        this.settle();
        if (!o.stay) {
            this.aside = true;
            this.put = null;
        }
        this.held.get(el)?.cancel();
        this.held.delete(el);
        const slow = this.calm ? .4 : 1;
        try {
            el.animate([{ opacity: 0, scale: '.965' }, { opacity: 0, scale: '.965', offset: .42 }, { opacity: 1, scale: '1' }], { duration: 1050 * slow, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
        }
        catch { /* an old screen: it's simply there */ }
        this.bursts(el);
        return this.when(1.05, no);
    }
    /** Only the flight of it, for a page that comes by itself. */
    bursts(el) { this.puff.v -= 2.2; this.eyes.big.v += 3; this.settle(); const b = this.box(el, false); this.fly(b, el, 1); this.sweep(); this.later(.16, () => { this.puff.v += 3.4; }); this.later(.70, () => this.melt(b)); }
    /** They go out where they lie, and light up in the ball again. */
    melt(b) { const B = this.boxes[b]; for (let i = 0; i < this.N; i++)
        if (this.r1[i] === PAGE && this.s1[i] === b) {
            this.gone[i] = 1;
        } B.born = this.now; this.later(.32, () => { for (let i = 0; i < this.N; i++)
        if (this.gone[i] && this.r1[i] === PAGE) {
            if (this.base.is === 'shape') {
                const c = this.forms[this.base.form].c;
                this.jump(i, SHAPE, this.base.form, c.pts[i * 4], c.pts[i * 4 + 1]);
                this.q1.set(c.pts.subarray(i * 4, i * 4 + 4), i * 4);
                this.q0.set(c.pts.subarray(i * 4, i * 4 + 4), i * 4);
                this.c1.set(c.rgb.subarray(i * 3, i * 3 + 3), i * 3);
                this.c0.set(c.rgb.subarray(i * 3, i * 3 + 3), i * 3);
            }
            else {
                this.jump(i, this.mem[i], 0, 0, 0);
                this.c1.set(this.own.subarray(i * 3, i * 3 + 3), i * 3);
                this.c0.set(this.own.subarray(i * 3, i * 3 + 3), i * 3);
            }
            this.fade[i] = -this.seed[i * 4 + 1] * 1.6;
            this.gone[i] = 0;
        } this.dirty = true; }); }
    gone = new Uint8Array(LEVELS[0][0]);
    /** Only the way back, for a page that goes by itself. */
    returns(el) { this.settle(); const b = this.box(el, false); this.fly(b, el, 0); this.sweep(); this.later(.1, () => this.land(b, .34)); this.later(.46, () => { this.puff.v += 3; }); }
    /** The page dissolves into light and flies back into it. It holds the element unseen: take it away when the promise answers. */
    close(el) {
        this.wake();
        this.unpoint();
        const no = ++this.runNo;
        try {
            this.held.get(el)?.cancel();
            this.held.set(el, el.animate([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.97' }], { duration: 380, easing: 'ease-in', fill: 'forwards' }));
        }
        catch { /* gone at once */ }
        this.returns(el);
        return this.when(.95, no);
    }
    /** A piece gets built: a handful of points flies out, draws it, and it pops up. Many at once are fine. */
    make(el) {
        this.wake();
        const b = this.box(el, true), k = this.boxes[b], born = this.now;
        k.speed = .9;
        try {
            el.animate([{ opacity: 0, scale: '.86' }, { opacity: 0, scale: '.86', offset: .5 }, { opacity: 1, scale: '1.035', offset: .8 }, { opacity: 1, scale: '1' }], { duration: 760, easing: 'ease-out', fill: 'backwards' });
        }
        catch { /* it's there */ }
        this.look({ x: k.x + k.w / 2, y: k.y + k.h / 2 }, 1.1);
        this.puff.v += 1.6;
        const pick = Math.random(), mine = [];
        for (let i = 0; i < this.N; i++) {
            if (this.r1[i] === SPOT || this.r1[i] === PAGE || fract(this.hash(i) + pick) > .085)
                continue;
            mine.push(i);
            this.to(i, SPOT, b, this.seed[i * 4], (this.seed[i * 4 + 2] - .5) * 1.4, 1, 0, .16 * this.seed[i * 4 + 3], .42, .5, 0);
        }
        this.later(.72, () => { k.on.to = 0; for (const i of mine)
            if (this.r1[i] === SPOT && this.s1[i] === b && k.born === born)
                this.toBase(i, .25 * this.seed[i * 4 + 1], .55, -.4); });
        return new Promise((r) => this.later(.62, () => r(true)));
    }
    /** A spark runs from one place to the other: a customer on his way, two parts that belong together. */
    send(from, to, color) {
        this.wake();
        const a = this.box(from, false), b = this.box(to, true), k = this.boxes[b], born = this.now, pick = Math.random(), mine = [];
        k.speed = .8;
        for (let i = 0; i < this.N; i++) {
            if (this.r1[i] === SPOT || this.r1[i] === PAGE || fract(this.hash(i) + pick) > .035)
                continue;
            mine.push(i);
            const s = this.seed[i * 4 + 1];
            this.jump(i, PAGE, a, .5 + (this.seed[i * 4] - .5) * .2, .5 + (s - .5) * .2);
            this.to(i, SPOT, b, this.seed[i * 4], (this.seed[i * 4 + 2] - .5) * 1.6, 1, 0, .22 * s * s, .62, .22, 0);
            if (color)
                this.c1.set(color, i * 3);
        }
        this.later(1.15, () => { k.on.to = 0; for (const i of mine)
            if (this.r1[i] === SPOT && this.s1[i] === b && k.born === born)
                this.toBase(i, .2 * this.seed[i * 4 + 1], .6, .4); });
        return new Promise((r) => this.later(.8, () => r(true)));
    }
    /** Everything flies together into the ball: from a thing, from a page, out of the air. Big and alone, unless { aside: true }. */
    home(o = {}) {
        const no = ++this.runNo, air = this.base.is === 'air';
        this.aside = !!o.aside;
        this.put = null;
        this.unpoint();
        this.settle();
        this.there.to = 1;
        for (let i = 0; i < this.N; i++)
            if (this.r1[i] !== this.mem[i])
                this.toBase(i, (air ? .3 : .2) * this.seed[i * 4 + 3], air ? .72 : .6, .45);
        this.later(air ? .55 : .45, () => { this.puff.v += air ? 4.4 : 2.6; });
        this.look('you', 3);
        return this.when(air ? .95 : .8, no);
    }
    /** It simply stands there, whole, in its place: nothing comes flying together (his design: nothing flies around). */
    /** Its home goes, with everything it is doing (stage/pull.ts lifts the edge it leans on): no spring behind, nothing begins anew. */ goes(dx, dy, dr) { if (this.aside || this.put)
        return; this.x.x += dx; this.y.x += dy; this.r.x += dr; }
    stands() { /* the glass has another size: his canvas at once too, not twenty pictures later (a tablet that's turned drew his light beside his face) */ this.since = 99; ++this.runNo; this.settle(); const h = this.homeAt(); this.x.set(h.x); this.y.set(h.y); this.r.set(h.r); for (let i = 0; i < 32; i++)
        this.back.set([h.x, h.y, h.r], i * 3); this.there.set(1); this.eyes.on.set(1); for (let i = 0; i < this.N; i++)
        this.jump(i, this.mem[i], 0, 0, 0); this.fade.fill(1); this.look('you', 3); }
    /** Nobody there: it falls apart and hangs in the air over the whole screen. home() brings it back. */
    air() { const no = ++this.runNo; this.unpoint(); this.settle(); this.base = { is: 'air', form: 0 }; this.there.to = 0; this.puff.v += 4; for (let i = 0; i < this.N; i++)
        this.to(i, AIR, 0, this.seed[i * 4], this.seed[i * 4 + 1], this.seed[i * 4 + 2], 0, .25 * this.seed[i * 4 + 3], 1.3, .5, 1); return this.when(1.3, no); }
    /** Where it lives: 'home' alone and big, 'side' while a page stands there. An empty element, or x, y and r in pixels. */
    places(p) { if (p.home)
        this.homeAt = this.asPlace(p.home); if (p.side)
        this.sideAt = this.asPlace(p.side); if (this.base.is === 'air' && !this.there.x) {
        const h = this.where();
        this.x.set(h.x);
        this.y.set(h.y);
        this.r.set(h.r);
    } }
    /** It flies there and stays until home() or open(). null = back to its own place. */
    go(p) { this.put = p ? this.asPlace(p) : null; return this.when(.7); }
    /** One eye shuts for a moment. */
    wink() { this.winkAt = this.now; }
    /** How full it is. */
    swell(k) { this.puff.to = clamp(k, .6, 1.6); }
    /** It comes up to the glass and knocks on it from inside. */
    knock(times = 3) { this.look('you', 2.4); for (let i = 0; i < times; i++)
        this.later(i * .26, () => { this.puff.v += 4.6; this.ringAt = this.now; }); }
    /** It was a thing long enough: the ball again. What circles something stays there. */
    again() { if (this.base.is !== 'shape')
        return; this.runNo++; this.settle(); this.sweep(); this.later(.42, () => { this.puff.v += 2.4; }); }
    /** Whatever it is right now, it's the ball again, at once. */
    gathers() { this.wake(); this.unpoint(); this.settle(); }
    /** What's still lying around as a thing goes home. */
    sweep() { for (let i = 0; i < this.N; i++)
        if (this.r1[i] === SHAPE && this.base.is !== 'shape')
            this.toBase(i, .2 * this.seed[i * 4 + 3], .58, .4); }
    /** A little happy hop. */
    hop() { this.y.v -= this.r.x * 5.5; this.feel('happy', 1.6); }
    end() { cancelAnimationFrame(this.raf); this.held.forEach((a) => a.cancel()); this.held.clear(); this.paint.end(); this.canvas.remove(); }
    /** For our own tests: how good it draws right now. */
    get state() { return { is: this.base.is, what: this.base.is === 'shape' ? this.forms[this.base.form].what : '', points: this.n, level: this.level, fps: Math.round(this.fps), paint: this.paint.name, x: this.x.x, y: this.y.x, r: this.r.x }; }
    // ── inside ──
    hash(i) { return fract(this.seed[i * 4 + 3] * 7.13 + .37); }
    asPlace(p) { if (typeof p === 'function')
        return p; if ('getBoundingClientRect' in p)
        return () => { const b = this.rect(p); return { x: b.left + b.width / 2, y: b.top + b.height / 2, r: Math.min(b.width, b.height) * .34 }; }; return () => p; }
    rect(e) { if (this.o.rect)
        return this.o.rect(e); const r = e.getBoundingClientRect(), o = this.off(); return { left: r.left - o[0], top: r.top - o[1], width: r.width, height: r.height }; }
    off() { if (!this.o.host)
        return [0, 0]; const b = this.canvas.getBoundingClientRect(); return [b.left, b.top]; }
    where() { return this.put ? this.put() : this.aside ? this.sideAt() : this.homeAt(); }
    spotFor() { return this.where(); }
    wake() { if (this.base.is === 'air')
        void this.home({ aside: this.aside }); }
    settle() { if (this.base.is === 'shape')
        this.forms[this.base.form].on.to = 0; this.base = { is: 'ball', form: 0 }; this.full.to = 1; }
    unpoint() { if (this.spotAt < 0)
        return; const b = this.spotAt; this.spotAt = -1; this.boxes[b].on.to = 0; this.look('you', 2.5); for (let i = 0; i < this.N; i++)
        if (this.r1[i] === SPOT && this.s1[i] === b)
            this.toBase(i, .22 * this.seed[i * 4 + 1], .55, -.4); }
    later(s, f) { this.jobs.push({ at: this.now + s, f }); }
    when(s, no = this.runNo) { return new Promise((r) => this.later(s, () => r(no === this.runNo))); }
    kept = new Map();
    ready(name, known) { if (this.paint.name === 'none')
        return { pts: new Float32Array(this.N * 4), rgb: new Float32Array(this.N * 3), n: this.N, sheet: this.canvas, cols: 1, rows: 1, wide: 1, thing: known ? known() : (0, shapes_1.words)(name) }; let c = this.kept.get(name); if (!c) {
        c = (0, shapes_1.cut)(known ? known() : (0, shapes_1.words)(name), this.N, this.o.make);
        this.kept.set(name, c);
        if (this.kept.size > 24)
            this.kept.delete(this.kept.keys().next().value);
    } return c; }
    /** Draws the things before they're needed, one at a time, so that nothing ever waits. */
    prepare(list = Object.keys(shapes_1.THINGS)) { const l = [...list], one = () => { const w = l.shift(); if (!w)
        return; this.ready(w, Object.prototype.hasOwnProperty.call(shapes_1.THINGS, w) ? shapes_1.THINGS[w] : null); setTimeout(one, 60); }; setTimeout(one, 60); }
    box(at, frame) { let b = this.bx; for (let k = 0; k < 8; k++) {
        b = this.bx = (this.bx + 1) % 8;
        if (b !== this.spotAt && this.now - this.boxes[b].born > 2.2)
            break;
    } const B = this.boxes[b], el = at && 'getBoundingClientRect' in at ? at : null; B.el = el; B.born = this.now; B.on.set(0); B.on.to = frame ? 1 : 0; B.frame = frame && this.o.line !== false; B.tap = -9; B.r = 12; if (el) {
        try {
            B.r = Math.max(6, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 8);
        }
        catch {
            B.r = 10;
        }
        this.measureBox(B);
    }
    else if (at)
        Object.assign(B, { x: at.x, y: at.y, w: at.w, h: at.h, r: at.r ?? 12 }); return b; }
    measureBox(B) { if (!B.el)
        return; if (!B.el.isConnected) {
        B.el = null;
        return;
    } const r = this.rect(B.el); if (r.width || r.height) {
        B.x = r.left;
        B.y = r.top;
        B.w = r.width;
        B.h = r.height;
    } }
    /** A point gets a new goal. Where it is right now is where it starts. */
    to(i, role, slot, a, b, c, d, wait, dur, swirl, ez) {
        const q = i * 4, k = i * 3, e = this.k(i);
        if (this.calm) {
            swirl = 0;
        }
        // from now on the old goal is the last one, and what's missing to it melts away
        if (e < 1) {
            this.goal(i, this.r1[i], this.s1[i], this.q1);
            this.D[k] = this.P[k] - this.g[0];
            this.D[k + 1] = this.P[k + 1] - this.g[1];
            this.D[k + 2] = this.P[k + 2] - this.g[2];
            for (let j = 0; j < 3; j++)
                this.c0[k + j] += (this.c1[k + j] - this.c0[k + j]) * e;
        }
        else {
            this.c0[k] = this.c1[k];
            this.c0[k + 1] = this.c1[k + 1];
            this.c0[k + 2] = this.c1[k + 2];
        }
        this.r0[i] = this.r1[i];
        this.s0[i] = this.s1[i];
        for (let j = 0; j < 4; j++)
            this.q0[q + j] = this.q1[q + j];
        this.r1[i] = role;
        this.s1[i] = slot;
        this.q1[q] = a;
        this.q1[q + 1] = b;
        this.q1[q + 2] = c;
        this.q1[q + 3] = d;
        this.t0[i] = this.now + wait;
        this.du[i] = dur;
        this.sw[i] = swirl;
        this.ez[i] = ez;
        if (role !== SHAPE && role !== PAGE)
            for (let j = 0; j < 3; j++)
                this.c1[k + j] = this.own[k + j];
    }
    /** Put somewhere at once, unseen, and lit up there. */
    jump(i, role, slot, a, b) { const q = i * 4; this.r0[i] = this.r1[i] = role; this.s0[i] = this.s1[i] = slot; this.q0[q] = this.q1[q] = a; this.q0[q + 1] = this.q1[q + 1] = b; this.t0[i] = -9; this.du[i] = .001; this.D.fill(0, i * 3, i * 3 + 3); this.goal(i, role, slot, this.q1); this.P.set(this.g3, i * 3); this.V[i * 2] = this.V[i * 2 + 1] = 0; this.fade[i] = 0; }
    toShape(i, f, wait, dur, swirl) { const c = this.forms[f].c, q = i * 4; this.to(i, SHAPE, f, c.pts[q], c.pts[q + 1], c.pts[q + 2], c.pts[q + 3], wait, dur, swirl, 0); this.c1.set(c.rgb.subarray(i * 3, i * 3 + 3), i * 3); }
    toBase(i, wait, dur, swirl) { if (this.base.is === 'shape' && this.mem[i] !== DUST)
        this.toShape(i, this.base.form, wait, dur, swirl);
    else if (this.base.is === 'air')
        this.to(i, AIR, 0, this.seed[i * 4], this.seed[i * 4 + 1], this.seed[i * 4 + 2], 0, wait, dur + .4, swirl, 0);
    else
        this.to(i, this.mem[i], 0, 0, 0, 0, 0, wait, dur, swirl, 0); }
    /** Points to the places of a page's words, or (out = 0) out of them. */
    fly(b, el, outward) {
        const bits = (0, read_1.read)(el, 260, (e) => this.rect(e), this.W, this.H), B = this.boxes[b], w = bits.map((k) => (k.line ? Math.sqrt(k.w * B.w * Math.min(k.h * B.h, 16)) * 6 + k.w * B.w : (k.w * B.w + k.h * B.h) * .55)), sum = w.reduce((a, c) => a + c, 0) || 1;
        let j = 0, used = 0;
        const share = outward ? .40 : .34, many = Math.round(this.N * share);
        let q = 0;
        const far = Math.hypot(this.W, this.H) * .6;
        for (let i = 0; i < this.N; i++) {
            if (this.mem[i] === DUST || this.hash(i) > share + .08)
                continue;
            let fx, fy, rgb;
            q++;
            if (q % 6 === 0) {
                const v = this.seed[i * 4] * 2 * (B.w + B.h);
                [fx, fy] = v < B.w ? [v / B.w, 0] : v < B.w + B.h ? [1, (v - B.w) / B.h] : v < 2 * B.w + B.h ? [(v - B.w - B.h) / B.w, 1] : [0, (v - 2 * B.w - B.h) / B.h];
                rgb = null;
            }
            else {
                const at = ((q * .6180339) % 1) * sum;
                j = 0;
                used = 0;
                while (j < w.length - 1 && used + w[j] < at)
                    used += w[j++];
                const k = bits[j], s = this.seed[i * 4 + 1], z = this.seed[i * 4 + 2];
                rgb = k.rgb;
                if (k.line) {
                    fx = k.x + k.w * s;
                    fy = k.y + k.h * (.22 + .56 * z);
                }
                else {
                    const v = s * 2 * (k.w * B.w + k.h * B.h), a = k.w * B.w, h = k.h * B.h;
                    [fx, fy] = v < a ? [k.x + v / B.w, k.y] : v < a + h ? [k.x + k.w, k.y + (v - a) / B.h] : v < 2 * a + h ? [k.x + (v - a - h) / B.w, k.y + k.h] : [k.x, k.y + (v - 2 * a - h) / B.h];
                }
            }
            if (outward) {
                const d = Math.hypot(B.x + fx * B.w - this.x.x, B.y + fy * B.h - this.y.x) / far;
                this.to(i, PAGE, b, fx, fy, 0, 0, .14 + .2 * d + .1 * this.seed[i * 4 + 3], .46 + .12 * d, .16 * (this.x.x < this.W / 2 ? 1 : -1), 1);
            }
            else
                this.jump(i, PAGE, b, fx, fy);
            if (rgb)
                this.c1.set(rgb, i * 3), !outward && this.c0.set(rgb, i * 3);
            if (q >= many)
                break;
        }
    }
    land(b, spread) { const B = this.boxes[b], y0 = this.y.x < B.y + B.h / 2 ? 0 : 1; for (let i = 0; i < this.N; i++)
        if (this.r1[i] === PAGE && this.s1[i] === b)
            this.toBase(i, spread * (.7 * Math.abs(y0 - this.q1[i * 4 + 1]) + .3 * this.seed[i * 4 + 3]), .62, .4 * (this.q1[i * 4] < .5 ? -1 : 1)); }
    k(i) { return clamp((this.now - this.t0[i]) / this.du[i]); }
    /** Where a goal is right now: x, y, depth, how bright, how big. */
    g = new Float32Array(5);
    g3 = this.g.subarray(0, 3);
    cs = [1, 0, 1, 0];
    goal(i, role, slot, Q) {
        const g = this.g, q = i * 4, S = this.seed, s0 = S[q], s1 = S[q + 1], s2 = S[q + 2], t = this.now, B = this.back;
        if (role === BALL) {
            const j = ((this.bi - ((s0 * 7) | 0) + 32) & 31) * 3, R = B[j + 2] * this.puff.x, a = this.cs, ux = this.u[i * 3], uy = this.u[i * 3 + 1], uz = this.u[i * 3 + 2], X = ux * a[0] + uz * a[1], Z0 = uz * a[0] - ux * a[1], Y = uy * a[2] - Z0 * a[3], Z = Z0 * a[2] + uy * a[3];
            const far = 1 - (Y * .34 + Z * .94), L = this.hist[(this.hi - ((far * 13) | 0) + 64) & 63], E = this.heard[(this.hi - (((2 - far) * 9) | 0) + 64) & 63];
            let d = .95 + .02 * Math.sin(t * 1.5 + Y * 2.7) + .015 * Math.sin(X * 3.3 - t * 1.1 + Z * 2.1) + L * (.11 + .075 * Math.sin(far * 8 - t * 9) + .05 * (s1 - .5)) - E * (.04 + .04 * Math.sin(far * 7 + t * 7));
            if (this.mood === 'sleeps' || this.resting)
                d += .05 * Math.sin(t * 1.6);
            d *= 1 + this.thinkK.x * .05 * Math.sin(Y * 9 - t * 9);
            const nx = this.sx, ny = this.sy, st = this.st;
            let ox = X * d, oy = Y * d;
            if (st > .001) {
                const al = ox * nx + oy * ny;
                ox = ox * (1 - st * .4) + nx * al * st * 1.4;
                oy = oy * (1 - st * .4) + ny * al * st * 1.4;
            }
            const sq = this.o.body?.acts.now.sq ?? 0;
            ox *= 1 - sq * .45;
            oy *= 1 + sq * .55;
            g[0] = B[j] + ox * R;
            g[1] = B[j + 1] + oy * R;
            g[2] = Z;
            const k = (Z + 1) * .5, tw = s2 > .93 ? .5 + .5 * Math.sin(t * 5 + s1 * 40) : 0;
            g[3] = (.13 + .82 * k * k + .1 * L) * this.full.x;
            g[4] = (.62 + .72 * k + tw * .9 + L * .28) * (.55 + 1.0 * s1 * s1 * s1);
            return;
        }
        if (role === RING) {
            const j = ((this.bi - ((s0 * 11) | 0) + 32) & 31) * 3, sh = this.base.is === 'shape' ? 1.32 : 1, R = B[j + 2] * (1 + (this.puff.x - 1) * 1.4) * sh * (this.r.x < this.W * .15 ? .93 : 1), h = this.hearK.x, th = this.thinkK.x, a = s1 * TAU + t * (.34 + .05 * s2) + this.whirl * (i & 32 ? 1 : -1), c = Math.cos(a), s = Math.sin(a), rr = 1.33 + .09 * s2 * s2, tl = (i & 32 ? -.36 : -.36 + th * 1.5) + .1 * Math.sin(t * .5), ct = Math.cos(tl), sn = Math.sin(tl), ox = c * rr, oy = s * rr * (.30 + .05 * Math.sin(t * .7));
            const from = Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) / Math.PI, E = this.heard[(this.hi - ((from * 26) | 0) + 64) & 63], hr = 1.38 + (E * .46 * (1 - from * .35) + .022) * (s2 * 2 - 1) + .02 * Math.sin(a * 6 + t * 3), hx = c * hr, hy = s * hr;
            g[0] = B[j] + (ox * ct - oy * sn) * R * (1 - h) + hx * R * h;
            g[1] = B[j + 1] + (oy * ct + ox * sn) * R * (1 - h) + hy * R * h;
            g[2] = s * (1 - h) + .6 * h;
            const k = (g[2] + 1) * .5;
            g[3] = (.22 + .74 * k) * (this.base.is === 'shape' ? .8 : 1) * (1 - .55 * (1 - h) * clamp((1.02 - Math.hypot(ox, oy)) * 8) /* in front of him it's only a breath of light: his face is there */);
            g[4] = (.6 + .75 * k + E * h * .5) * (.75 + .5 * s0);
            return;
        }
        if (role === DUST) {
            const j = ((this.bi - ((s0 * 20) | 0) + 32) & 31) * 3, a = s0 * TAU + t * (.10 + .14 * s1) * (i & 1 ? 1 : -1), R = B[j + 2] * (1.42 + s2 * .7 + .1 * Math.sin(t * .8 + s1 * 9) + this.voice.level * .28 * (i & 2 ? 1 : .3) - this.hearK.x * .22), e = (s1 - .5) * 2.3;
            g[0] = B[j] + Math.cos(a) * Math.cos(e) * R;
            g[1] = B[j + 1] + (Math.sin(e) * .95 + Math.sin(a) * .22) * R;
            g[2] = Math.sin(a);
            g[3] = i % 3 ? 0 : (.20 + .22 * Math.sin(t * 1.1 + s1 * 30)) * (1.2 - s2);
            g[4] = .55 + .5 * s0;
            return;
        }
        if (role === SHAPE) {
            const F = this.forms[slot], c = F.c;
            if (!c) {
                g[0] = this.x.x;
                g[1] = this.y.x;
                g[2] = 0;
                g[3] = 0;
                g[4] = 1;
                return;
            }
            let x = Q[q], y = Q[q + 1];
            const pi = Q[q + 2], m = F.ms[pi], p = c.thing.parts[pi], z0 = (s0 - .5) * .07;
            let al = 1;
            if (p?.move) {
                const ax = ((p.at?.[0] ?? 50) - 50) / 100, ay = ((p.at?.[1] ?? 50) - 50) / 100, dx = (x - ax) * m.size, dy = (y - ay) * m.size, co = Math.cos(m.turn), si = Math.sin(m.turn);
                x = ax + dx * co - dy * si + m.x / 100;
                y = ay + dx * si + dy * co + m.y / 100;
                al = m.alpha;
            }
            this.lay(F, x, y, z0);
            const edge = Q[q + 3], fl = .5 + .5 * Math.sin(t * 2.4 + s1 * 50);
            g[3] = (edge ? .95 : .5 + .4 * fl) * al;
            g[4] = (edge ? .98 : .72 + .4 * fl) * clamp(F.s / 330, .75, 1.5);
            if (c.thing.writes) {
                g[0] += (s2 - .5) * 1.5;
            }
            return;
        }
        if (role === SPOT) {
            const k = this.boxes[slot], line = Q[q + 2] > .5, w = k.w + 8, h = k.h + 8, r = Math.min(k.r + 4, w / 2, h / 2), L = 2 * (w + h) - (8 - TAU) * r, age = t - k.born;
            const run = k.speed * 2.6 * (1 - Math.exp(-Math.max(0, age - .2) / 1.3)), rest = clamp((age - 1.1) / 1.5), far = Q[q] * (.30 + .20 * rest);
            let u = line ? Q[q] + t * .012 : run + Q[q + 3] - far, nx = 0, ny = 0, x = 0, y = 0;
            u = fract(u) * L;
            const hw = w - 2 * r, hh = h - 2 * r, arc = r * Math.PI / 2;
            if (u < hw) {
                x = r + u;
                y = 0;
                ny = -1;
            }
            else if ((u -= hw) < arc) {
                const a = -Math.PI / 2 + u / r;
                nx = Math.cos(a);
                ny = Math.sin(a);
                x = w - r + nx * r;
                y = r + ny * r;
            }
            else if ((u -= arc) < hh) {
                x = w;
                y = r + u;
                nx = 1;
            }
            else if ((u -= hh) < arc) {
                const a = u / r;
                nx = Math.cos(a);
                ny = Math.sin(a);
                x = w - r + nx * r;
                y = h - r + ny * r;
            }
            else if ((u -= arc) < hw) {
                x = w - r - u;
                y = h;
                ny = 1;
            }
            else if ((u -= hw) < arc) {
                const a = Math.PI / 2 + u / r;
                nx = Math.cos(a);
                ny = Math.sin(a);
                x = r + nx * r;
                y = h - r + ny * r;
            }
            else if ((u -= arc) < hh) {
                x = 0;
                y = h - r - u;
                nx = -1;
            }
            else {
                u -= hh;
                const a = Math.PI + u / r;
                nx = Math.cos(a);
                ny = Math.sin(a);
                x = r + nx * r;
                y = r + ny * r;
            }
            const tp = t - k.tap, hit = tp < .9 ? (tp < .11 ? -9 * tp / .11 : 26 * Math.exp(-(tp - .11) * 7) * Math.sin((tp - .11) * 9 + .4) * (.5 + s2)) : 0, f = line ? 0 : Q[q], lane = hit + 2 + (line ? Q[q + 1] : Q[q + 1] * (1.2 + 9 * f * f * (1 - rest)) + f * 3 * (1 - rest));
            g[0] = k.x - 4 + x + nx * lane;
            g[1] = k.y - 4 + y + ny * lane;
            g[2] = 1;
            g[3] = line ? .42 + .22 * Math.sin(t * 2 + s2 * 20) : (1 - f * .8) * (1 - rest) + (.55 + .25 * Math.sin(t * 1.6 + s2 * 20)) * rest;
            g[4] = line ? .7 : (1.45 - f * .85) * (1 - rest) + .85 * rest;
            return;
        }
        if (role === PAGE) {
            const k = this.boxes[slot];
            g[0] = k.x + Q[q] * k.w + Math.sin(t * 5 + s1 * 30) * .7;
            g[1] = k.y + Q[q + 1] * k.h + Math.cos(t * 4 + s2 * 30) * .7;
            g[2] = 1;
            g[3] = .78;
            g[4] = .9;
            return;
        }
        // in the air: slowly drifting over the whole screen, near ones bigger
        const de = Q[q + 2];
        g[0] = (fract(Q[q] + t * .006 * (.4 + de) + .02 * Math.sin(t * .3 + s1 * 9)) * 1.1 - .05) * this.W;
        g[1] = (fract(Q[q + 1] - t * .009 * (.4 + de)) * 1.1 - .05) * this.H;
        g[2] = de;
        g[3] = (.16 + .5 * de * de) * (.6 + .4 * Math.sin(t * 1.3 + s1 * 40)) * (i % 3 ? .55 : 1);
        g[4] = .6 + 1.5 * de * de * de;
    }
    /** A place on a thing, turned and with depth. */
    lay(F, x, y, z) { const b = F.body, co = Math.cos(b.turn), si = Math.sin(b.turn), X = (x * co - y * si) * b.size + b.x / 100, Y = (x * si + y * co) * b.size + b.y / 100, cy = Math.cos(F.yaw), sy = Math.sin(F.yaw), Z = z * cy - X * sy, f = 1 / (1 - Z * .28), Y2 = Y * Math.cos(F.pitch); this.g[0] = F.x + (X * cy + z * sy) * F.s * f; this.g[1] = F.y + Y2 * F.s * f; this.g[2] = Z * 2; }
    acted = { x: 0, y: 0, yaw: 0, down: 0, tilt: 0, z: 0 };
    sx = 0;
    sy = 0;
    st = 0;
    whirl = 0;
    measure() { const [w, h] = this.o.size ? this.o.size() : this.o.host ? [this.o.host.clientWidth, this.o.host.clientHeight] : [innerWidth, innerHeight]; this.W = Math.max(1, w); this.H = Math.max(1, h); const dpr = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1; this.paint.size(this.W, this.H, Math.min(LEVELS[this.level][1], dpr)); }
    frame = (ms) => { this.raf = requestAnimationFrame(this.frame); const dt = (ms - this.last) / 1000; this.last = ms; if (dt <= 0)
        return; this.o.first?.(ms); this.watch(dt); this.step(Math.min(dt, .1)); this.draw(); };
    /** Draws less when the screen can't keep up. When less doesn't help, something else is slow there, and it goes back to looking its best. */
    watch(dt) {
        if (dt > .5) {
            this.frames = 0;
            this.spent = 0;
            return;
        }
        this.frames++;
        this.spent += dt;
        if (this.spent < .9)
            return;
        this.fps = this.frames / this.spent;
        this.frames = 0;
        this.spent = 0;
        if (this.now < 2 || this.now < this.leave)
            return;
        if (this.before) {
            const was = this.before;
            this.before = 0;
            if (this.fps < was * 1.15) {
                this.sets(this.level - 1);
                this.leave = this.now + 60;
                return;
            }
        }
        if (this.fps > 43) {
            this.slow = 0;
            return;
        }
        if (++this.slow < 2 || this.level >= LEVELS.length - 1)
            return;
        this.slow = 0;
        this.before = this.fps;
        this.sets(this.level + 1);
        this.leave = this.now + 1;
    }
    before = 0;
    leave = 0;
    sets(l) { this.level = l; this.n = Math.min(this.N, LEVELS[l][0]); this.measure(); this.dirty = true; try {
        localStorage.setItem('kl.light3', String(l));
    }
    catch { /* only for now */ } }
    step(dt) {
        this.now += dt;
        const t = this.now;
        if (this.jobs.length) {
            const due = this.jobs.filter((j) => j.at <= t);
            if (due.length) {
                this.jobs = this.jobs.filter((j) => j.at > t);
                due.sort((a, b) => a.at - b.at).forEach((j) => j.f());
            }
        }
        if (++this.since > 20) {
            this.since = 0;
            this.measure();
        }
        const p = this.where(), A = this.o.body?.acts.now, L = this.acted;
        if (A) { /* his acting goes right through, no spring behind it makes it late */ /* out to the man: bigger, and lower, so that the words over him stay free */
            const az = A.z * p.r;
            p.r += az;
            this.r.x += az - L.z;
            L.z = az;
            const ax = A.x * p.r, ay = -A.y * p.r + az * .3;
            p.x += ax;
            p.y += ay;
            this.x.x += ax - L.x;
            this.y.x += ay - L.y;
            L.x = ax;
            L.y = ay;
        }
        this.x.to = p.x;
        this.y.to = p.y;
        this.r.to = p.r;
        this.x.step(dt);
        this.y.step(dt);
        this.r.step(dt);
        this.puff.step(dt);
        this.puff.x = clamp(this.puff.x, .6, 1.75);
        this.there.step(dt);
        this.full.step(dt);
        this.hearK.to = this.ear.on ? 1 : 0;
        this.hearK.step(dt);
        this.thinkK.step(dt);
        const talk = this.voice.step(t, dt), hear = this.ear.step(t, dt);
        if (talk > .5 && this.voice.on)
            this.puff.v += talk * dt * 5;
        // the past of where it was and how loud it was: the points further back come after it
        this.hold += dt;
        let k = 0;
        while (this.hold > 1 / 60 && k++ < 7) {
            this.hold -= 1 / 60;
            this.bi = (this.bi + 1) & 31;
            this.back[this.bi * 3] = this.x.x;
            this.back[this.bi * 3 + 1] = this.y.x;
            this.back[this.bi * 3 + 2] = this.r.x;
            this.hi = (this.hi + 1) & 63;
            this.hist[this.hi] = talk;
            this.heard[this.hi] = hear;
        }
        this.spin += dt * (.20 + this.thinkK.x * 1.5 + talk * .3);
        this.whirl += dt * this.thinkK.x * 3.2;
        const sp = Math.hypot(this.x.v, this.y.v);
        this.st += (clamp(sp / (this.r.x + 1) * .05, 0, .34) - this.st) * Math.min(1, dt * 12);
        if (sp > 4) {
            this.sx = this.x.v / sp;
            this.sy = this.y.v / sp;
        }
        this.faces(t, dt);
        const yaw = this.spin + this.lx.x * .5 + this.yaw.x + this.round, pit = -this.ly.x * .4 - this.down.x + .12;
        this.cs = [Math.cos(yaw), Math.sin(yaw), Math.cos(pit), Math.sin(pit)];
        for (const B of this.boxes) {
            if (B.on.to || B.on.x > .01 || t - B.born < 2.6)
                this.measureBox(B);
            B.on.step(dt);
        }
        this.forms.forEach((F, i) => { F.on.step(dt); if (F.c && (F.on.x > .003 || t - F.born < 3 || (this.base.is === 'shape' && this.base.form === i)))
            this.pose(F, t); });
        const cut = this.o.body?.cut ?? null, a = this.at, c = this.rgb, melt = Math.exp(-dt * 7), g = this.g, V = this.V, P = this.P, f60 = 1 / Math.max(.004, dt * 60), big = this.n < 1300 ? 1.6 : this.n < 2000 ? 1.45 : this.n < 3000 ? 1.22 : this.n < 6000 ? 1 : .9, scale = clamp(this.r.x / 150, .72, 1.5) * big, wide = clamp(this.W / 700, .8, 1.35) * big;
        let front = 0;
        for (let i = 0; i < this.n; i++) {
            const e = this.k(i), j = i * 3;
            this.goal(i, this.r1[i], this.s1[i], this.q1);
            let x = g[0], y = g[1], z = g[2], al = g[3], s = g[4] * (this.r1[i] <= DUST ? scale : wide);
            const K = e >= 1 ? 1 : this.ez[i] ? out(e) : ease(e);
            if (e < 1) {
                this.goal(i, this.r0[i], this.s0[i], this.q0);
                const s2 = g[4] * (this.r0[i] <= DUST ? scale : wide), X = g[0], Y = g[1], dx = x - X, dy = y - Y, w = this.sw[i] * 4 * K * (1 - K) * (.6 + .8 * this.seed[i * 4]);
                x = X + dx * K - dy * w;
                y = Y + dy * K + dx * w;
                z = g[2] + (z - g[2]) * K;
                al = g[3] + (al - g[3]) * K;
                s = s2 + (s - s2) * K + Math.sin(e * Math.PI) * .35;
            }
            if (this.D[j] || this.D[j + 1]) {
                this.D[j] *= melt;
                this.D[j + 1] *= melt;
                this.D[j + 2] *= melt;
                x += this.D[j];
                y += this.D[j + 1];
                if (Math.abs(this.D[j]) + Math.abs(this.D[j + 1]) < .05)
                    this.D[j] = this.D[j + 1] = 0;
            }
            const vx = (x - P[j]) * f60, vy = (y - P[j + 1]) * f60;
            V[i * 2] += (vx - V[i * 2]) * .55;
            V[i * 2 + 1] += (vy - V[i * 2 + 1]) * .55;
            P[j] = x;
            P[j + 1] = y;
            P[j + 2] = z;
            if (this.gone[i]) {
                if (this.r1[i] !== PAGE)
                    this.gone[i] = 0;
                else
                    this.fade[i] = Math.max(0, this.fade[i] - dt * 4);
            }
            else if (this.fade[i] < 1)
                this.fade[i] = Math.min(1, this.fade[i] + dt * 5);
            const o = i * 6;
            a[o] = x;
            a[o + 1] = y;
            a[o + 2] = s * 1.75;
            a[o + 3] = clamp(al * this.fade[i]); /* behind the edge nobody sees it, unless it belongs to a thing on the page */
            if (cut !== null && y > cut && this.r1[i] <= DUST && (e >= 1 || this.r0[i] <= DUST))
                a[o + 3] = 0;
            const v2 = Math.abs(V[i * 2]) + Math.abs(V[i * 2 + 1]);
            a[o + 4] = v2 > 1.6 ? V[i * 2] : 0;
            a[o + 5] = v2 > 1.6 ? V[i * 2 + 1] : 0;
            const m = i * 4;
            if (e < 1 || this.dirty) {
                c[m] = 255 * (this.c0[j] + (this.c1[j] - this.c0[j]) * K);
                c[m + 1] = 255 * (this.c0[j + 1] + (this.c1[j + 1] - this.c0[j + 1]) * K);
                c[m + 2] = 255 * (this.c0[j + 2] + (this.c1[j + 2] - this.c0[j + 2]) * K);
            }
            else if (this.done[i] !== this.t0[i]) {
                c[m] = 255 * this.c1[j];
                c[m + 1] = 255 * this.c1[j + 1];
                c[m + 2] = 255 * this.c1[j + 2];
                this.done[i] = this.t0[i];
            }
            front++;
        }
        this.dirty = false;
        this.run = fract(this.run + dt * .4);
    }
    /** Its face leans closer or shrinks back: how big the ball is for it. */ closer = 1;
    winkAt = -9;
    ringAt = -9;
    hold = 0;
    dirty = true;
    done = new Float32Array(LEVELS[0][0]).fill(-99);
    /** A thing stands where the ball would be, sways a little, and its parts do what they do. */
    pose(F, t) {
        const c = F.c, th = c.thing, age = t - F.born, my = this.base.is === 'shape' && this.forms[this.base.form] === F;
        if (my || !F.stay) {
            const w = Math.max(.6, th.wide ?? 1), alone = this.r.x > this.W * .15, h = F.size || (th.writes ? (alone ? this.H * .26 : this.r.x * 1.7) : this.r.x * 2.35);
            F.s = Math.min(h, this.W * .9 / w);
            const half = Math.min(this.W / 2, F.s * w / 2 + 14);
            F.x = clamp(this.x.x, half, this.W - half);
            F.y = clamp(this.y.x + (th.writes ? this.r.x * .1 : 0), F.s / 2, this.H - F.s / 2);
            F.s *= 1 + (this.puff.x - 1) * .8;
        }
        F.yaw = th.spins ? (age < 1 ? 0 : ((age - 1) * 2.1 + Math.PI / 2) % Math.PI - Math.PI / 2) : .18 * Math.sin(age * .8) * clamp(age - .8) * (th.writes ? .55 : 1) + this.lx.x * .2;
        F.pitch = .05 * Math.sin(age * .7 + 1);
        const zero = (m) => { m.x = m.y = m.turn = 0; m.size = m.alpha = 1; }, on = Math.max(0, age - .55);
        zero(F.body);
        th.body?.(on, F.body);
        F.body.y += 1.2 * Math.sin(age * 1.8);
        if (this.voice.on)
            F.body.size *= 1 + this.voice.level * .06;
        const pic = F.pic, g = this.g, W = c.wide * 1.12 / 2, H = 1.12 / 2;
        pic.on = clamp(F.on.x) * .93;
        pic.wipe = th.writes ? age * 1.55 - .5 : 9;
        pic.shine = fract(age * .28 - .18) * 3.2 - .9;
        th.parts.forEach((p, i) => { const m = F.ms[i]; zero(m); p.move?.(on, m); m.alpha = clamp(m.alpha); pic.alphas[i] = m.alpha; const ax = ((p.at?.[0] ?? 50) - 50) / 100, ay = ((p.at?.[1] ?? 50) - 50) / 100, co = Math.cos(m.turn), si = Math.sin(m.turn); for (let k = 0; k < 4; k++) {
            const x0 = (k & 1 ? W : -W) - ax, y0 = (k >> 1 ? H : -H) - ay, dx = x0 * m.size, dy = y0 * m.size;
            this.lay(F, ax + dx * co - dy * si + m.x / 100, ay + dx * si + dy * co + m.y / 100, 0);
            pic.corners[i * 12 + k * 3] = g[0];
            pic.corners[i * 12 + k * 3 + 1] = g[1];
            pic.corners[i * 12 + k * 3 + 2] = 1 - g[2] * .14;
        } });
    }
    leant = null;
    /** Where it looks, how it feels, and that it blinks. */
    faces(t, dt) {
        /* what its face and its body lean on top was only for one picture */ if (this.leant !== null) {
            this.tilt.to = this.leant;
            this.leant = null;
        }
        const E = this.eyes;
        if (this.gaze && t > this.gazeTill)
            this.gaze = null;
        if (t > this.moodTill)
            this.mood = this.thinkK.to ? 'thinks' : 'calm';
        let gx = 0, gy = 0;
        const G = this.gaze;
        if (this.mood === 'thinks' && !this.o.face) {
            gx = .55 * Math.sin(t * .9);
            gy = -.8;
        }
        else if (G === 'you' || (!G && (this.voice.on || this.ear.on))) {
            const w = this.o.who?.();
            gx = w ? w.x * .85 : .07 * Math.sin(t * .7);
            gy = w ? w.y * .6 : .06;
        }
        else if (G) {
            let x = 0, y = 0;
            if ('getBoundingClientRect' in G) {
                const b = this.rect(G);
                x = b.left + b.width / 2;
                y = b.top + b.height / 2;
            }
            else if ('w' in G) {
                x = G.x + G.w / 2;
                y = G.y + G.h / 2;
            }
            else {
                x = G.x;
                y = G.y;
            }
            const dx = (x - this.x.x) / (this.W * .42), dy = (y - this.y.x) / (this.H * .3), m = Math.max(1, Math.hypot(dx, dy));
            gx = dx / m;
            gy = dy / m;
        }
        else if (this.o.who?.()) {
            const w = this.o.who();
            gx = w.x * .85;
            gy = w.y * .6;
        }
        else {
            if (t > this.idleAt) {
                this.idleAt = t + 1.1 + Math.random() * 2.6;
                const k = Math.random();
                this.idleTo = k < .45 ? [0, .05] : [(Math.random() - .5) * 1.7, (Math.random() - .55) * .9];
                if (k > .82)
                    this.tilt.to = (Math.random() - .5) * .3;
                else
                    this.tilt.to = 0;
            }
            [gx, gy] = this.idleTo;
        }
        {
            const n = t - this.act.nod, h = t - this.act.shake;
            if (n < .95)
                gy += .85 * Math.sin(n / .95 * TAU * 2) * (1 - n * .5) + .12;
            if (h < 1.1)
                gx += .8 * Math.sin(h / 1.1 * TAU * 2) * (1 - h * .5);
        }
        const face = this.o.face, F = face?.step({ t, dt, talk: this.voice.level, talks: this.voice.on, hears: this.ear.on, rests: this.resting });
        if (F) {
            const a = G && G !== 'you' ? F.away * .25 : F.away, k = 1 - a;
            gx = gx * k + F.gx * (a || 1) * (a ? 1 : .6);
            gy = gy * k + F.gy * (a || 1) * (a ? 1 : .6);
            this.y.v += this.r.x * F.up;
            this.closer = F.near;
        }
        if (this.resting) {
            gx = 0;
            gy = .22;
            this.mood = 'calm';
        }
        {
            const h = this.o.body?.leaning ?? 0;
            if (h)
                gx = h < 0 ? Math.max(gx, -.12) : Math.min(gx, .12); /* his cheek lies in that hand: he looks past it to the other side */
        }
        this.lx.to = clamp(gx, -1, 1);
        this.ly.to = clamp(gy, -1, 1);
        this.lx.step(dt);
        this.ly.step(dt);
        if (this.ear.on)
            this.tilt.to = .13 * Math.sin(t * .8);
        else if (this.voice.on)
            this.tilt.to = .06 * Math.sin(t * 1.7) + .05 * Math.sin(t * 4.3) * this.voice.level;
        if (t - this.act.wave < 1.5)
            this.tilt.to = .34 * Math.sin((t - this.act.wave) * 10.5) * (1 - (t - this.act.wave) / 1.7);
        else if (this.mood === 'laughs')
            this.tilt.to = .07 * Math.sin(t * 15);
        else if (this.mood === 'sorry')
            this.tilt.to = .12;
        const B = this.o.body, st = B?.step(this.stance(t, dt));
        if (st) {
            this.yaw.to = st.yaw;
            this.down.to = st.down;
            if (!st.free) {
                const n = Math.round((this.yaw.x - st.yaw) / TAU);
                if (n)
                    this.yaw.x -= n * TAU; /* once around is where it was */
                const m = Math.round(this.tilt.x / TAU);
                if (m)
                    this.tilt.x -= m * TAU;
            }
            if (st.up)
                this.y.v -= this.r.x * 5.5 * st.up;
            const go = B.round;
            this.round = go < 0 ? 0 : (go < .5 ? 2 * go * go : 1 - 2 * (1 - go) * (1 - go)) * TAU;
            const A = B.acts.now, W = this.acted;
            this.yaw.to += A.yaw;
            this.yaw.x += A.yaw - W.yaw;
            W.yaw = A.yaw;
            this.down.to += A.down;
            this.down.x += A.down - W.down;
            W.down = A.down;
            this.yaw.step(dt);
            this.down.step(dt);
        }
        const lean = this.resting ? undefined : G === 'you' || !G ? this.o.who?.()?.tilt : undefined;
        if (lean !== undefined && t - this.act.wave >= 1.5)
            this.tilt.to = lean + (this.ear.on || this.voice.on ? this.tilt.to * .5 : 0);
        if (F && !this.resting) {
            this.leant = this.tilt.to;
            this.tilt.to = st?.free ? st.tilt + F.tilt * .5 : clamp(this.tilt.to + F.tilt + (st?.tilt ?? 0), -.42, .42);
        }
        {
            const a = B?.acts.now.tilt ?? 0;
            this.tilt.to += a;
            this.tilt.x += a - this.acted.tilt;
            this.acted.tilt = a;
            this.tilt.step(dt);
            this.tilt.to -= a;
        }
        const m = this.mood, hap = m === 'happy' || m === 'laughs' ? 1 : 0, sorry = m === 'sorry' ? 1 : 0;
        if (m === 'laughs' && !this.voice.on)
            this.y.v += this.r.x * .55 * Math.sin(t * 15);
        E.low.to = m === 'happy' && !this.mouth ? 0 : m === 'happy' ? .17 : this.voice.on ? .05 : 0;
        E.arc.to = this.mouth ? (m === 'laughs' ? 1 : 0) : hap;
        E.big.to = m === 'wow' ? 1.18 : this.ear.on ? 1.08 : 1;
        E.pupil.to = m === 'wow' ? (this.mouth ? .95 : .82) : m === 'curious' || this.ear.on ? 1.1 : 1;
        E.odd.to = m === 'curious' ? 1 : 0;
        E.zz.to = m === 'sleeps' ? 1 : 0;
        let shut = 0;
        const lid = this.resting ? .46 : m === 'thinks' ? .16 : m === 'curious' ? .05 : sorry ? .2 : 0;
        if (t > this.blinkAt) {
            const k = t - this.blinkAt;
            if (k < .12) {
                shut = 1;
            }
            else if (m !== 'sleeps') {
                this.blinkAt = t + (this.blinks++ % 4 === 2 ? .16 : 1.7 + Math.random() * 3.4);
            }
        }
        E.shut.to = shut;
        E.lid.to = lid;
        const f = this.base.is === 'shape' ? this.forms[this.base.form].c?.thing.eyes ?? null : null, sh = this.base.is === 'shape';
        E.on.to = this.there.to && (!sh || f) ? 1 : 0;
        for (const s of [E.lid, E.shut, E.low, E.arc, E.big, E.pupil, E.on, E.odd, E.zz])
            s.step(dt);
        { // the mouth follows the sound itself: shut in every pause, and every syllable gets another shape
            const L = this.lips, on = this.voice.on, v = on ? clamp((this.voice.level - .035) * 1.9) : 0, S = this.says, ball = !sh && !!this.there.to;
            if (v > S.v + .05 && t - S.at > .11) {
                S.at = t;
                const k = Math.random();
                S.wide = k < .36 ? 1.12 : k < .66 ? .62 : .9;
                S.round = k < .36 ? 0 : k < .66 ? 1 : .35;
            }
            S.v = v > S.v ? v : S.v + (v - S.v) * Math.min(1, dt * 14);
            const k = clamp(v * 5);
            L.on.to = this.mouth && ball ? 1 : 0;
            L.open.to = on ? .7 * Math.pow(v, .8) : m === 'laughs' ? .42 + .1 * Math.sin(t * 15) : m === 'wow' ? .65 : 0;
            L.bow.to = this.resting ? .3 : sorry ? -.4 : on ? (hap ? .5 : .4) - .3 * k * S.round : m === 'thinks' ? .05 : m === 'curious' ? .2 : hap ? .8 : m === 'wow' ? 0 : this.ear.on ? .45 : .5;
            const w = this.resting ? .62 : m === 'thinks' ? .55 : m === 'wow' ? .55 : m === 'curious' ? .65 : sorry ? .7 : hap ? 1.22 : this.ear.on ? .9 : 1;
            L.wide.to = on ? Math.min(1, w) + (S.wide * .92 - Math.min(1, w)) * k : w;
            L.round.to = on ? S.round * k : m === 'wow' ? 1 : 0;
            for (const s of [L.on, L.open, L.bow, L.wide, L.round])
                s.step(dt);
        }
        // on a thing the eyes sit where the thing has room for them
        if (sh && f) {
            this.mix.to = 1;
            this.fs = f;
            this.eyeOn = this.base.form;
        }
        else if (!sh)
            this.mix.to = 0;
        this.mix.step(dt);
    }
    mix = new Spring(0, 70, .9);
    fs = { x: 50, y: 50, s: 1 }; /** the thing they sit on, or sat on last */
    eyeOn = 0;
    stance(t, dt) { const o = this.eyes.on.x; return { t, dt, x: this.x.x, y: this.y.x, r: this.r.x, tilt: this.tilt.x, yaw: this.yaw.x, lx: this.lx.x, ly: this.ly.x, on: clamp(o) * clamp(this.full.x) * (this.base.is === 'shape' ? 0 : 1), talk: this.voice.level, talks: this.voice.on, hears: this.ear.on, thinks: this.thinkK.to > .5, rests: this.resting, px: typeof devicePixelRatio === 'number' ? devicePixelRatio : 1, W: this.W, H: this.H }; }
    drawn = 0;
    draw() {
        const p = this.paint, t = this.now, R = this.r.x * this.puff.x * this.closer, on = clamp(this.there.x) * clamp(this.full.x), talk = this.voice.level, hear = this.ear.level;
        p.clear();
        const cut = this.o.body?.cut ?? null;
        if (cut !== null)
            p.above?.(cut);
        const sq = this.o.body?.acts.now.sq ?? 0, flat = Math.abs(sq) > .012;
        if (on > .01)
            p.ball({ x: this.x.x, y: this.y.x, r: R * (1 + talk * .05) * (1 - (flat ? sq * .45 : 0)), on, talk: clamp(Math.max(talk * 1.1, 1 - (t - this.ringAt) * 1.6)), hear: clamp(this.hearK.x * (.25 + hear)), hot: clamp(talk * .8 + (this.puff.x - 1) * 1.6), ear: clamp(this.hearK.x), mind: clamp(this.thinkK.x), sx: flat ? 0 : this.sx, sy: flat ? 1 : this.sy, sk: flat ? sq : this.st * .5 }, t);
        if (cut !== null)
            p.above?.(null);
        if (this.o.face)
            this.o.face.edge = cut;
        for (const B of this.boxes)
            if (B.frame && B.on.x > .02)
                p.frame({ x: B.x - 4, y: B.y - 4, w: B.w + 8, h: B.h + 8, r: B.r + 4, on: clamp(B.on.x), run: fract((t - B.born) * B.speed) });
        for (const F of this.forms)
            if (F.c && F.pic && F.on.x > .01)
                p.pic(F.pic);
        p.dots(this.at, this.rgb, 0, this.n);
        const E = this.eyes, eo = clamp(E.on.x), own = this.o.face;
        if (this.o.body) {
            this.o.body.draw(this.stance(t, clamp(t - this.drawn, 0, .1)));
            this.drawn = t;
        }
        if (own) {
            if (this.base.is === 'shape' || clamp(this.mix.x) > .02)
                own.hide();
            else {
                own.draw(this.x.x, this.y.x - talk * .035 * R, R * (1 + talk * .05), { turn: this.tilt.x, lx: this.lx.x, ly: this.ly.x, yaw: this.yaw.x + this.round, down: this.down.x, on: eo * clamp(this.full.x), t, px: typeof devicePixelRatio === 'number' ? devicePixelRatio : 1 });
                return;
            }
        }
        if (eo < .02)
            return;
        const F = this.forms[this.eyeOn], left = this.base.is === 'shape' ? 0 : 1, mx = clamp(this.mix.x), T = this.tilt.x, e = { x: 0, y: 0, w: 0, h: 0, on: eo, lid: 0, low: 0, arc: 0, pupil: E.pupil.x * (this.mouth ? 1.2 : 1), turn: 0, lx: this.lx.x * (this.mouth ? .7 : 1), ly: this.ly.x * (this.mouth ? .7 : 1) }, nod = talk * .035;
        const z = this.mouth ? this.look2.size : 1, apart = this.mouth ? .335 * (.4 + .6 * z) : .335;
        for (const s of [-1, 1]) {
            const a = this.lx.x * .52 + s * apart, b = this.ly.x * .44 - (this.mouth ? .10 : .09) - nod, X = Math.sin(a) * Math.cos(b), Y = Math.sin(b), k = Math.cos(a) / Math.cos(.335);
            let x = this.x.x + (X * Math.cos(T) - Y * Math.sin(T)) * R * .96, y = this.y.x + (Y * Math.cos(T) + X * Math.sin(T)) * R * .96, w = R * (this.mouth ? .182 * z : .172) * Math.max(.45, k), h = R * (this.mouth ? .245 * z : .235) * (1 - .12 * Math.abs(this.ly.x)), tu = T;
            if (mx > .01 && F.c) {
                const q = this.fs, S = F.s * .5 * q.s, ex = (q.x - 50) / 100 + s * .16 * q.s * 1.1 + this.lx.x * .035, ey = (q.y - 50) / 100 + this.ly.x * .025;
                this.lay(F, ex, ey, .06);
                x += (this.g[0] + (this.x.x - F.x) * left - x) * mx;
                y += (this.g[1] + (this.y.x - F.y) * left - y) * mx;
                w += (S * .15 * Math.max(.3, Math.cos(F.yaw)) - w) * mx;
                h += (S * .205 - h) * mx;
                tu = T * (1 - mx) + F.body.turn * mx;
            }
            const wk = t - this.winkAt, zz = Math.max(clamp(E.zz.x), s > 0 ? clamp(Math.min(wk / .06, (.5 - wk) / .07)) : 0);
            const od = 1 + s * .13 * E.odd.x, big = E.big.x * od * (.4 + .6 * eo), bl = clamp(E.lid.x);
            e.x = x;
            e.y = y;
            e.w = w * big * (1 + .08 * clamp(E.shut.x));
            e.h = h * big * (1 - .92 * clamp(E.shut.x) * (1 - clamp(E.arc.x)) * (1 - zz));
            e.lid = bl;
            e.low = clamp(E.low.x, 0, .5);
            e.arc = zz > .02 ? -zz : clamp(E.arc.x);
            e.turn = tu + s * .05 * E.odd.x;
            p.eye(e);
        }
        const L = this.lips, lo = clamp(L.on.x) * eo * (1 - mx);
        if (lo > .02 && p.mouth) {
            const a = this.lx.x * .52, b = this.ly.x * .44 + .14 + .21 * z / .62 - nod, X = Math.sin(a) * Math.cos(b), Y = Math.sin(b);
            p.mouth({ x: this.x.x + (X * Math.cos(T) - Y * Math.sin(T)) * R * .96, y: this.y.x + (Y * Math.cos(T) + X * Math.sin(T)) * R * .96 - Math.max(0, L.open.x) * R * .03, w: R * .20 * z * Math.max(.3, L.wide.x) * Math.max(.5, Math.cos(a)), open: Math.max(0, L.open.x), bow: L.bow.x, on: lo, turn: T, round: clamp(L.round.x), thick: .15, plain: true, dark: this.look2.dark });
        }
    }
}
exports.Light = Light;

},
"src/light/shapes.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.THINGS = exports.DARK = exports.GREEN = exports.PINK = exports.SKY = exports.BLUE = exports.INDIGO = exports.VIOLET = exports.PURPLE = void 0;
exports.words = words;
exports.cut = cut;
exports.shuffle = shuffle;
exports.PURPLE = '#8b3df0', exports.VIOLET = '#6d4df2', exports.INDIGO = '#5a5ff0', exports.BLUE = '#3f8ae8', exports.SKY = '#35b6ee', exports.PINK = '#e255c0', exports.GREEN = '#19b765', exports.DARK = '#1c1552';
const TAU = Math.PI * 2, out = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), pop = (t) => { const x = Math.min(1, Math.max(0, t)); return x === 0 ? 0 : 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2); };
const box = (c, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const fade = (c, a, b, x0 = 15, y0 = 10, x1 = 85, y1 = 90) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const line = (c, x, y, w, h = 4, color = 'rgba(255,255,255,.92)') => { c.fillStyle = color; box(c, x, y, w, h, h / 2); c.fill(); };
const bubble = (c, a, b) => { c.fillStyle = fade(c, a, b); box(c, 10, 14, 80, 60, 24); c.fill(); c.beginPath(); c.moveTo(22, 62); c.quadraticCurveTo(22, 80, 11, 88); c.quadraticCurveTo(34, 88, 46, 72); c.closePath(); c.fill(); };
/** Three dots that hop one after the other: somebody writes. */
const dots = (y) => [0, 1, 2].map((i) => ({ at: [36 + i * 14, y], draw: (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(36 + i * 14, y, 4.4, 0, TAU); c.fill(); }, move: (t, m) => { m.y = -5 * Math.max(0, Math.sin(t * 6 - i * .75)); } }));
const wave = (side, i) => ({ at: [50, 44], draw: (c) => { c.strokeStyle = i ? exports.SKY : exports.BLUE; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.arc(50, 44, 33 + i * 9, side > 0 ? -.55 : Math.PI - .55, side > 0 ? .55 : Math.PI + .55); c.stroke(); }, move: (t, m) => { const k = (t * 1.5 - i * .22) % 1; m.alpha = k < 0 ? 0 : Math.sin(k * Math.PI); m.size = .94 + .1 * k; } });
const star = (c, x, y, r) => { c.beginPath(); for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .47 : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
} c.closePath(); };
const soft = (c, color, w) => { c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = color; c.stroke(); };
const gear = (c, x, y, r, n, color) => { c.fillStyle = color; c.beginPath(); for (let i = 0; i < n * 4; i++) {
    const a = (i - .5) / (n * 4) * TAU, q = i % 4 < 2 ? r : r * .78;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
} c.closePath(); c.fill(); soft(c, color, r * .1); };
exports.THINGS = {
    /** It rings: it shakes in short bursts, and waves go out on both sides. */
    phone: () => ({
        eyes: { x: 50, y: 37, s: .52 }, body: (t, m) => { const k = t % 1.5; if (k < .8)
            m.turn = .1 * Math.sin(k * 46) * Math.sin(k / .8 * Math.PI); },
        parts: [{ draw: (c) => { c.fillStyle = fade(c, exports.PURPLE, exports.BLUE, 28, 5, 72, 95); box(c, 27, 4, 46, 92, 11); c.fill(); } }, { draw: (c) => { c.fillStyle = '#f3efff'; box(c, 31, 11, 38, 74, 5); c.fill(); } },
            { at: [50, 70], draw: (c) => { c.fillStyle = exports.GREEN; c.beginPath(); c.arc(50, 70, 9.5, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(45.6, 70.4); c.lineTo(48.8, 73.4); c.lineTo(54.6, 66.8); c.stroke(); }, move: (t, m) => { m.size = 1 + .13 * Math.sin(t * 8.4); } }, wave(1, 0), wave(-1, 0), wave(1, 1), wave(-1, 1)],
    }),
    whatsapp: () => ({ eyes: { x: 50, y: 35, s: .74 }, wide: 1, parts: [{ draw: (c) => bubble(c, '#3ddc7f', '#12a457') }, ...dots(61)] }),
    text: () => ({ eyes: { x: 50, y: 35, s: .74 }, parts: [{ draw: (c) => bubble(c, exports.SKY, exports.INDIGO) }, ...dots(61)] }),
    /** The days fill up one after the other, then a tick. */
    calendar: () => ({
        eyes: { x: 50, y: 23, s: .5 }, parts: [{ draw: (c) => { c.fillStyle = '#efeaff'; box(c, 10, 12, 80, 80, 11); c.fill(); soft(c, fade(c, exports.PURPLE, exports.BLUE), 3); } }, { draw: (c) => { c.fillStyle = fade(c, exports.PURPLE, exports.BLUE, 10, 0, 90, 0); box(c, 9, 10, 82, 27, 11); c.fill(); c.fillRect(9, 24, 82, 13); c.fillStyle = exports.DARK; box(c, 27, 4, 6, 14, 3); c.fill(); box(c, 67, 4, 6, 14, 3); c.fill(); } },
            ...Array.from({ length: 9 }, (_, i) => { const x = 19 + (i % 3) * 22.5, y = 43 + Math.floor(i / 3) * 15.4, k = [4, 0, 7, 2, 5, 3, 8, 1, 6][i]; return { at: [x + 8.5, y + 5.6], draw: (c) => { c.fillStyle = [exports.PURPLE, exports.SKY, exports.GREEN, exports.INDIGO, exports.PINK, exports.BLUE][k % 6]; box(c, x, y, 17, 11.4, 3.6); c.fill(); }, move: (t, m) => { const a = (t % 6) - .5 - k * .28; m.size = a < 0 ? .3 : pop(a * 2.6); m.alpha = a < 0 ? .14 : 1; } }; })],
    }),
    money: () => ({ spins: true, eyes: null, parts: [{ draw: (c) => { c.fillStyle = fade(c, '#ffd257', '#f2990d'); c.beginPath(); c.arc(50, 50, 45, 0, TAU); c.fill(); } }, { draw: (c) => { c.fillStyle = fade(c, '#ffe694', '#ffc02e'); c.beginPath(); c.arc(50, 50, 36, 0, TAU); c.fill(); } }, { draw: (c) => { c.fillStyle = '#a65f00'; c.font = '800 56px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 50, 53); } }] }),
    done: () => ({ eyes: null, parts: [{ draw: (c) => { c.fillStyle = fade(c, '#34d98a', '#0f9f56'); c.beginPath(); c.arc(50, 50, 44, 0, TAU); c.fill(); } }, { at: [50, 50], draw: (c) => { c.strokeStyle = '#fff'; c.lineWidth = 11; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(29, 52); c.lineTo(44, 66); c.lineTo(72, 35); c.stroke(); }, move: (t, m) => { m.size = pop(t * 2.2 - .2); } }] }),
    star: () => ({ eyes: { x: 50, y: 50, s: .62 }, body: (t, m) => { m.turn = .07 * Math.sin(t * 2.2); }, parts: [{ draw: (c) => { const g = fade(c, '#ffd64d', '#ff9f1a', 30, 5, 70, 95); c.fillStyle = g; star(c, 50, 52, 42); c.fill(); soft(c, g, 9); } }, ...[[14, 16], [87, 20], [82, 84], [15, 80]].map(([x, y], i) => ({ at: [x, y], draw: (c) => { c.fillStyle = [exports.PURPLE, exports.SKY, exports.PINK, exports.INDIGO][i]; star(c, x, y, 7); c.fill(); }, move: (t, m) => { const k = Math.sin(t * 3 + i * 1.7); m.size = .6 + .4 * k; m.alpha = .45 + .55 * k; m.turn = t * .8; } }))] }),
    person: () => ({ eyes: { x: 50, y: 33, s: .62 }, parts: [{ draw: (c) => { c.fillStyle = fade(c, exports.INDIGO, exports.SKY, 10, 60, 90, 96); c.beginPath(); c.moveTo(12, 95); c.bezierCurveTo(12, 62, 88, 62, 88, 95); c.closePath(); c.fill(); } }, { draw: (c) => { c.fillStyle = fade(c, exports.PURPLE, exports.INDIGO, 25, 8, 75, 62); c.beginPath(); c.arc(50, 34, 28, 0, TAU); c.fill(); } }] }),
    /** A card walks through the steps. */
    pipeline: () => ({
        eyes: null, wide: 1.25, parts: [...[0, 1, 2].map((i) => ({ draw: (c) => { const x = -9 + i * 41; c.fillStyle = ['#eee6ff', '#e6eaff', '#e0f3ff'][i]; box(c, x, 8, 36, 84, 7); c.fill(); c.fillStyle = [exports.PURPLE, exports.INDIGO, exports.SKY][i]; box(c, x, 8, 36, 11, 5); c.fill(); for (let k = 0; k < [2, 1, 2][i]; k++) {
                    c.fillStyle = '#fff';
                    box(c, x + 4, 45 + k * 21, 28, 17, 4);
                    c.fill();
                    line(c, x + 8, 50 + k * 21, 15, 3, [exports.PURPLE, exports.INDIGO, exports.SKY][i]);
                    line(c, x + 8, 56 + k * 21, 9, 2.6, '#c9c3e8');
                } } })),
            { at: [9, 32], draw: (c) => { c.fillStyle = exports.PINK; box(c, -5, 23, 28, 18, 4); c.fill(); line(c, -1, 28, 15, 3); line(c, -1, 34, 9, 2.8, 'rgba(255,255,255,.7)'); }, move: (t, m) => { const k = (t % 5) / 5 * 3.4, s = Math.min(2, Math.floor(k)), f = Math.min(1, Math.max(0, (k - s - .55) / .4)), e = f * f * (3 - 2 * f); m.x = (Math.min(2, s + (s < 2 ? e : 0))) * 41; m.y = s < 2 ? -7 * Math.sin(e * Math.PI) : 0; m.turn = s < 2 ? .1 * Math.sin(e * Math.PI) : 0; m.alpha = k > 3.2 ? 1 - (k - 3.2) / .2 : Math.min(1, k * 5); } }],
    }),
    automation: () => ({ eyes: { x: 42, y: 42, s: .5 }, parts: [{ at: [42, 42], draw: (c) => gear(c, 42, 42, 36, 9, fade(c, exports.PURPLE, exports.INDIGO, 8, 8, 76, 76)), move: (t, m) => { m.turn = t * .7; } }, { at: [42, 42], draw: (c) => { c.fillStyle = '#efeaff'; c.beginPath(); c.arc(42, 42, 19, 0, TAU); c.fill(); } }, { at: [79.5, 77], draw: (c) => { gear(c, 79.5, 77, 18.5, 7, fade(c, exports.SKY, exports.BLUE, 60, 60, 98, 98)); c.fillStyle = '#fff'; c.beginPath(); c.arc(79.5, 77, 6.4, 0, TAU); c.fill(); }, move: (t, m) => { m.turn = -t * .7 * 9 / 7 + .22; } }] }),
    mail: () => ({ eyes: { x: 50, y: 40, s: .5 }, wide: 1.2, parts: [{ draw: (c) => { c.fillStyle = fade(c, exports.PURPLE, exports.BLUE); box(c, -6, 14, 112, 72, 10); c.fill(); } }, { at: [50, 16], draw: (c) => { c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 5; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 22); c.lineTo(50, 62); c.lineTo(100, 22); c.stroke(); } }] }),
    reminder: () => ({ eyes: { x: 50, y: 46, s: .6 }, body: (t, m) => { const k = t % 1.8; m.turn = .2 * Math.sin(k * 15) * Math.exp(-k * 2.4); }, parts: [{ at: [50, 84], draw: (c) => { c.fillStyle = '#ff9f1a'; c.beginPath(); c.arc(50, 84, 9, 0, TAU); c.fill(); }, move: (t, m) => { const k = t % 1.8; m.x = -5 * Math.sin(k * 15 - .5) * Math.exp(-k * 2.4); } }, { draw: (c) => { c.fillStyle = fade(c, '#ffd64d', '#ffab1f', 30, 5, 70, 85); c.beginPath(); c.moveTo(12, 80); c.quadraticCurveTo(22, 72, 22, 46); c.bezierCurveTo(22, 4, 78, 4, 78, 46); c.quadraticCurveTo(78, 72, 88, 80); c.closePath(); c.fill(); c.beginPath(); c.arc(50, 11, 6, 0, TAU); c.fill(); } }] }),
    /** His business: the lamp in the door goes on. */
    house: () => ({ eyes: { x: 50, y: 50, s: .52 }, parts: [{ draw: (c) => { c.fillStyle = fade(c, '#efe8ff', '#dfe8ff', 20, 30, 80, 96); box(c, 17, 34, 66, 60, 7); c.fill(); soft(c, fade(c, exports.PURPLE, exports.BLUE), 3); } }, { draw: (c) => { const g = fade(c, exports.PURPLE, exports.INDIGO, 10, 0, 90, 50); c.fillStyle = g; c.beginPath(); c.moveTo(50, 5); c.lineTo(95, 41); c.lineTo(5, 41); c.closePath(); c.fill(); soft(c, g, 7); } }, { draw: (c) => { c.fillStyle = fade(c, exports.SKY, exports.BLUE, 40, 60, 60, 94); box(c, 40, 64, 20, 30, 4); c.fill(); } }, { at: [55, 80], draw: (c) => { c.fillStyle = '#ffd257'; c.beginPath(); c.arc(55, 80, 2.6, 0, TAU); c.fill(); }, move: (t, m) => { m.size = 1 + .25 * Math.sin(t * 4); } }] }),
    /** A price, a form, a bill: a sheet whose lines write themselves. */
    paper: () => ({ eyes: { x: 50, y: 27, s: .5 }, parts: [{ draw: (c) => { c.fillStyle = '#f5f2ff'; box(c, 17, 4, 66, 92, 8); c.fill(); soft(c, fade(c, exports.PURPLE, exports.BLUE), 3.4); } }, ...[0, 1, 2, 3].map((i) => ({ at: [26, 48 + i * 12], draw: (c) => line(c, 26, 46 + i * 12, [44, 36, 47, 24][i], 5, [exports.INDIGO, exports.SKY, '#b9a6f7', exports.GREEN][i]), move: (t, m) => { const k = out(((t % 6) - .3 - i * .35) * 2.4); m.size = Math.max(.02, k); m.alpha = k; } }))] }),
};
/** A name or a few words, in one to three lines, as big as they get. */
function words(s) {
    const all = s.trim().split(/\s+/), long = Math.max(...all.map((w) => w.length)), want = Math.max(long, s.length > 11 ? Math.ceil(s.length / (s.length > 26 ? 3 : 2)) + 1 : s.length), rows = [];
    for (const w of all) {
        const last = rows[rows.length - 1];
        if (last !== undefined && (last + ' ' + w).length <= want)
            rows[rows.length - 1] = last + ' ' + w;
        else
            rows.push(w);
    }
    const n = rows.length, size = 100 / n * .86, wide = Math.max(...rows.map((r) => r.length)) * size * .64 / 100;
    return { writes: true, wide, eyes: null, parts: [{ draw: (c) => {
                    c.textAlign = 'center';
                    c.textBaseline = 'middle';
                    let f = size;
                    c.font = `800 ${f}px Inter, system-ui, sans-serif`;
                    const most = Math.max(...rows.map((r) => c.measureText(r).width));
                    if (most > wide * 98) {
                        f *= wide * 98 / most;
                        c.font = `800 ${f}px Inter, system-ui, sans-serif`;
                    }
                    const w = Math.min(most, wide * 98), g = c.createLinearGradient(50 - w / 2, 0, 50 + w / 2, 0);
                    g.addColorStop(0, exports.PURPLE);
                    g.addColorStop(.5, exports.INDIGO);
                    g.addColorStop(1, '#2f8fe6');
                    c.fillStyle = g;
                    rows.forEach((r, i) => c.fillText(r, 50, 50 + (i - (n - 1) / 2) * f * 1.12));
                } }] };
}
const page = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/** Reads the points of a thing out of its drawing: half of them on the edges, so that one sees from afar what it is. */
function cut(thing, n, make = page) {
    const wide = Math.max(.6, thing.wide ?? 1), H = thing.writes ? 300 : 230, W = Math.round(H * wide * 1.12), k = thing.parts.length, cols = Math.min(k, wide > 2 ? 1 : 4), rows = Math.ceil(k / cols), sheet = make(W * cols, H * rows), sc = sheet.getContext('2d'), one = make(W, H), oc = one.getContext('2d', { willReadFrequently: true });
    const set = (c) => { c.setTransform(H / 112, 0, 0, H / 112, W / 2 - 50 * H / 112, H / 2 - 50 * H / 112); };
    const edge = [], fill = [];
    let ne = 0, nf = 0;
    thing.parts.forEach((p, i) => {
        sc.save();
        sc.setTransform(1, 0, 0, 1, 0, 0);
        sc.beginPath();
        sc.rect((i % cols) * W, Math.floor(i / cols) * H, W, H);
        sc.clip();
        sc.setTransform(H / 112, 0, 0, H / 112, (i % cols) * W + W / 2 - 50 * H / 112, Math.floor(i / cols) * H + H / 2 - 50 * H / 112);
        p.draw(sc);
        sc.restore();
        oc.setTransform(1, 0, 0, 1, 0, 0);
        oc.globalCompositeOperation = 'source-over';
        oc.clearRect(0, 0, W, H);
        set(oc);
        oc.save();
        p.draw(oc);
        oc.restore();
        // what lies under another part that stands still gets no points
        oc.globalCompositeOperation = 'destination-out';
        for (const q of thing.parts.slice(i + 1))
            if (!q.move) {
                oc.save();
                q.draw(oc);
                oc.restore();
            }
        const d = oc.getImageData(0, 0, W, H).data, a = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : d[(y * W + x) * 4 + 3]), e = [], f = [];
        for (let y = 0; y < H; y++)
            for (let x = 0; x < W; x++)
                if (a(x, y) > 120) {
                    const q = (y * W + x) * 4, near = a(x - 3, y) < 120 || a(x + 3, y) < 120 || a(x, y - 3) < 120 || a(x, y + 3) < 120;
                    (near ? e : f).push(x, y, d[q] << 16 | d[q + 1] << 8 | d[q + 2]);
                }
        edge.push(e);
        fill.push(f);
        ne += e.length / 3;
        nf += f.length / 3;
    });
    const pts = new Float32Array(n * 4), rgb = new Float32Array(n * 3), order = shuffle(n);
    let j = 0;
    const want = Math.round(n * Math.min(.62, ne ? .46 : 0));
    const put = (list, total, many, isEdge) => { let done = 0; list.forEach((l, i) => { const have = l.length / 3, take = total ? Math.round(many * have / total) : 0; for (let q = 0; q < take && j < n; q++, done++) {
        const at = Math.min(have - 1, Math.floor((q + Math.random()) * have / take)) * 3, o = order[j++], c = l[at + 2];
        pts[o * 4] = (l[at] + Math.random() - W / 2) / H * 1.12;
        pts[o * 4 + 1] = (l[at + 1] + Math.random() - H / 2) / H * 1.12;
        pts[o * 4 + 2] = i;
        pts[o * 4 + 3] = isEdge;
        rgb[o * 3] = (c >> 16) / 255;
        rgb[o * 3 + 1] = (c >> 8 & 255) / 255;
        rgb[o * 3 + 2] = (c & 255) / 255;
    } }); return done; };
    put(edge, ne, want, 1);
    while (j < n && nf + ne > 0)
        if (!put(nf ? fill : edge, nf || ne, n - j, nf ? 0 : 1))
            break;
    for (let q = j; q < n; q++) {
        const o = order[q], s = order[q % Math.max(1, j)];
        pts.copyWithin(o * 4, s * 4, s * 4 + 4);
        rgb.copyWithin(o * 3, s * 3, s * 3 + 3);
    }
    return { pts, rgb, n, sheet, cols, rows, wide: W / H, thing };
}
function shuffle(n) { const o = new Uint32Array(n); for (let i = 0; i < n; i++)
    o[i] = i; for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)), x = o[i];
    o[i] = o[j];
    o[j] = x;
} return o; }

},
"src/light/gl.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paintGL = paintGL;
exports.paint2D = paint2D;
const QUAD = `attribute vec2 p; uniform vec4 at; uniform vec2 view; varying vec2 v; void main(){ v=p*at.zw; vec2 s=at.xy+p*at.zw; gl_Position=vec4(s.x/view.x*2.-1.,1.-s.y/view.y*2.,0.,1.); }`;
const HEAD = `#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;`;
/** The ball: polished glass with slow colors deep in it, lit from the upper left. Violet above, blue below, a little pink, an edge of light on the side away from the lamp; a glow around it, and rings that go out when it talks and come in when it hears. */
const ORB = `${HEAD} uniform float R,t,on,talk,hear,hot,ear,mind; uniform vec4 squash,cheek;
void main(){ vec2 p=v/R; p-=squash.xy*dot(p,squash.xy)*squash.z; float d=length(p); if(d>2.5) discard;
 vec3 A=vec3(.50,.24,.98),B=vec3(.33,.40,1.),C=vec3(.20,.70,1.),D=vec3(.93,.38,.93); A=mix(A,vec3(.20,.50,1.),ear*.7); D=mix(D,C,ear); A=mix(A,vec3(.45,.20,.96),mind);
 float in_=smoothstep(1.+1.1/R,1.-1.1/R,d), z=sqrt(max(0.,1.-min(1.,d*d))); vec3 n=vec3(p,z);
 vec2 q=p*(1.15-.35*z)+.20*vec2(sin(p.y*2.3+t*.55),cos(p.x*2.5-t*.45)); float h=clamp(.52+.50*q.y+.16*q.x+.07*sin(t*.37),0.,1.);
 vec3 c=mix(mix(A,B,smoothstep(0.,.52,h)),C,smoothstep(.46,1.05,h)); c=mix(c,D,.55*pow(.5+.5*sin(q.x*2.4-q.y*2.0+t*.41),4.)*smoothstep(.8,.1,h));
 float lit=dot(n,vec3(-.42,-.60,.68)), dark=smoothstep(.62,-.55,lit), rim=pow(1.-z,2.6), far=smoothstep(-.1,.95,dot(p,vec2(.52,.80)));
 c=mix(c,c*vec3(.46,.36,.80),dark*.80); c=mix(c,vec3(.74,.80,1.),.30*exp(-dot(p-vec2(0.,.12),p-vec2(0.,.12))*3.2)); c+=vec3(.16,.12,.10)*smoothstep(.35,1.,lit);
 c=mix(c,vec3(.55,.93,1.),rim*far*.85); c=mix(c,vec3(.86,.72,1.),rim*(1.-far)*.55);
 vec2 g1=(p-vec2(-.40,-.60))*mat2(.80,-.60,.60,.80); c=mix(c,vec3(1.),.60*smoothstep(1.,.1,length(g1/vec2(.25,.095)))); c=mix(c,vec3(1.),.55*smoothstep(1.,.3,length((p-vec2(-.70,-.30))/vec2(.055,.075))));
 vec2 ck=vec2(abs(p.x-cheek.x)-cheek.z,p.y-cheek.y); c=mix(c,vec3(1.,.40,.66),cheek.w*exp(-dot(ck*vec2(1.,1.35),ck*vec2(1.,1.35))*34.));
 float body=in_*.985, glow=(1.-in_)*exp(-max(d-1.,0.)*3.4)*(.20+.30*hot+.12*ear)*smoothstep(2.5,1.3,d); vec3 g=mix(mix(vec3(.55,.32,1.),vec3(.36,.56,1.),.5+.5*p.y/max(d,.01)),C,ear*.55);
 float r=0.; if(talk+hear>.01&&d>1.){ float k=(d-1.)/1.35; r=talk*pow(.5+.5*sin((k*3.-t*1.5)*6.283),9.)*(1.-k)*(1.-k)*.26+hear*pow(.5+.5*sin((k*3.+t*1.2)*6.283),9.)*(1.-k)*k*.38; r*=step(k,1.); }
 float a=(body+glow+max(0.,r))*on; gl_FragColor=vec4(mix(mix(g,c,in_),mix(B,C,.4),r/(r+glow+body+.001))*a,a); }`;
/** One eye. All in halves of its own height. */
const EYE = `${HEAD} uniform vec2 half_,look; uniform float one,on,lid,low,arc,pupil,turn; uniform vec3 ink;
float el(vec2 p,vec2 r){ float k=length(p/r), m=length(p/(r*r)); return k*(k-1.)/max(m,.0001); }
void main(){ float s=sin(turn),k=cos(turn); vec2 p=mat2(k,-s,s,k)*v; float px=1.1/one; vec2 h=half_; float d=el(p,h);
 // cheeks push the lower lid up, tired or thinking pulls the upper one down, both are round
 float bow=p.x*p.x/(h.x*h.x); float top=(-h.y+2.*h.y*lid)-p.y+bow*h.y*.10, bot=p.y-(h.y-2.*h.y*low)-bow*h.y*.22*step(.001,low); float e=max(d,max(top,bot));
 float a=smoothstep(px,-px,e), sh=smoothstep(h.x*.6,0.,e)*(1.-a)*.34*smoothstep(.25,1.,h.y/h.x);
 vec2 c=look*vec2(h.x*.34,h.y*.32); vec2 q=p-c; vec2 pr=vec2(h.x*.66,h.y*.66)*pupil; float pd=el(q,pr), pa=smoothstep(px,-px,pd);
 vec3 w=mix(vec3(1.),vec3(.87,.85,1.),smoothstep(-.1,1.1,p.y/h.y)); w=mix(w,vec3(.74,.70,.98),smoothstep(h.y*.34,0.,-top)*step(.02,lid)*.8); vec3 i=mix(ink,vec3(.45,.25,.96),smoothstep(-.05,1.1,q.y/pr.y)*.9);
 vec3 o=mix(w,i,pa); float g1=smoothstep(px,-px,el(q-pr*vec2(-.32,-.40),pr*.36)), g2=smoothstep(px,-px,el(q-pr*vec2(.36,.40),pr*.17)); o=mix(o,vec3(1.),max(g1,g2*.85));
 vec3 sc=vec3(.17,.07,.48); vec4 open=vec4(o*a+sc*sh,a+sh);
 // glad: the eyes are two bows. Shut (below 0): the same bows upside down
 vec2 b=vec2(p.x,p.y*(arc<0.?-1.:1.))-vec2(0.,h.y*(arc<0.?.34:.52)); float bd=abs(length(b/vec2(1.,1.12))-h.x*.98); float ang=smoothstep(.10,-.10,b.y/h.x+.12); vec2 l=vec2(abs(b.x)-h.x*.975,b.y+h.x*.12); float str=mix(length(l),bd,step(b.y,-h.x*.12))-h.x*.27; float ba=smoothstep(px,-px,str), bs=smoothstep(h.x*.5,0.,str)*(1.-ba)*.34; vec4 bow_=vec4(vec3(1.)*ba+sc*bs,ba+bs);
 gl_FragColor=mix(open,bow_,abs(arc))*on; }`;
/** The mouth: a line of light that smiles, and opens as loud as it talks. `bow`: how much it smiles (below 0 it's sorry), `open`: how far it stands open, `round`: an o and not a laugh, all in halves of its width. A brow is the same line, never open, in `skin`. */
const MOUTH = `${HEAD} uniform float w,open,bow,one,on,turn,round_,thick,plain; uniform vec3 ink,skin;
void main(){ float s=sin(turn),k=cos(turn); vec2 p=mat2(k,-s,s,k)*v; float px=1.1/one, u=clamp(p.x/w,-1.,1.), c=1.-u*u, q=sqrt(max(c,0.)), m=bow*w*.62*c, up=m-open*w*mix(.16*c,.92*q,round_), lo=m+open*w*mix(1.06,1.08,round_)*q, t=w*thick;
 float n=1./sqrt(1.+pow(bow*1.24*u,2.)); float d=max((up-p.y),(p.y-lo))*n; d=max(d,(abs(p.x)-w)); float cap=length(vec2(max(abs(p.x)-w,0.),p.y)); float o=(abs(p.x)>w?cap:max(d,0.)+min(d,0.))-t;
 float a=smoothstep(px,-px,o), i=smoothstep(px,-px,o+t*1.55)*smoothstep(.06,.26,open); float bot=w*(bow*.62+open*mix(1.06,1.08,round_)); vec2 tg=(p-vec2(0.,bot))/vec2(w*.60,max(open,.01)*w*.74); float tongue=smoothstep(1.06,.94,length(tg));
 vec3 in_=mix(mix(ink,vec3(1.,.42,.62),tongue),skin,plain);
 float sh=smoothstep(w*.34,0.,o)*(1.-a)*.30*step(.5,skin.r); vec3 sc=vec3(.17,.07,.48); gl_FragColor=vec4(mix(skin,in_,i)*a+sc*sh,a+sh)*on; }`;
/** A rounded frame that glows softly, with a brighter spot running around it. */
const FRAME = `${HEAD} uniform vec2 half_; uniform float r,on,run; void main(){ vec2 q=abs(v)-half_+r; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r; float a=exp(-abs(d)*.16)*.30+smoothstep(1.8,.6,abs(d))*.75; a*=smoothstep(26.,10.,abs(d));
 float an=atan(v.y/half_.y,v.x/half_.x)/6.2832; float h=pow(1.-fract(an-run),6.)+pow(1.-fract(an-run+.5),6.); vec3 c=mix(vec3(.545,.24,.94),vec3(.25,.55,.93),.5+.5*sin(an*12.566+1.)); a*=on*(.42+.8*h); a=min(a,1.); gl_FragColor=vec4(c*a,a); }`;
/** p = x, y, how far, which corner */
const PIC_V = `attribute vec4 p; uniform vec2 view; uniform vec4 cell; varying vec2 v; void main(){ v=cell.xy+vec2(mod(p.w,2.),floor(p.w*.5+.01))*cell.zw; gl_Position=vec4((p.x/view.x*2.-1.)*p.z,(1.-p.y/view.y*2.)*p.z,0.,p.z); }`;
const PIC = `${HEAD} uniform sampler2D s; uniform float on,wipe,shine; uniform vec4 cell; void main(){ vec2 u=(v-cell.xy)/cell.zw; vec4 c=texture2D(s,v); float k=on*smoothstep(wipe+.08,wipe-.02,u.x); float g=smoothstep(.13,.0,abs(u.x+u.y*.35-shine))*.42; c.rgb+=g*c.a*(1.-c.rgb/max(c.a,.001)); gl_FragColor=c*k; }`;
/** A point: a small light, white in its middle. In front of the ball it's a spark in the glass, small and bright, not a colored spot on its face (`orb`: where the ball is, 0 when there's none). Fast ones become a line, as long as they are fast. */
const DOT_V = `attribute vec4 a; attribute vec2 b; attribute vec4 c; uniform vec2 view; uniform float px,most; uniform vec4 orb; varying vec4 col; varying vec3 w; varying float r;
void main(){ float l=length(b), len=min(l*1.5,46.), in_=orb.w*(1.-smoothstep(.96,1.03,distance(a.xy,orb.xy)/max(orb.z,1.))), R=a.z*mix(1.,.66,in_), full=R*2.+len+2.; float ps=min(full*px,most); gl_PointSize=ps; r=R; w=vec3(l>.01?b/l:vec2(1.,0.),len); col=vec4(mix(c.rgb,mix(c.rgb,vec3(1.),.80),in_),a.w*mix(1.,.86,in_)/(1.+len*.022/max(a.z,.6))); gl_Position=vec4(a.x/view.x*2.-1.-(l>.01?b.x/l*len*.5/view.x*2.:0.),1.-a.y/view.y*2.+(l>.01?b.y/l*len*.5/view.y*2.:0.),0.,1.); if(a.w<.004) gl_Position=vec4(9.); }`;
const DOT = `#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec4 col; varying vec3 w; varying float r;
void main(){ float full=r*2.+w.z+2.; vec2 q=(gl_PointCoord-.5)*full; float s=clamp(dot(q,w.xy),-w.z*.5,w.z*.5); float d=length(q-w.xy*s); float tail=w.z>.5?.12+.88*(s/w.z+.5):1.; float a=smoothstep(r+.6,r*.35,d)*tail*col.a; float core=smoothstep(r*.62,0.,d)*.55*tail; gl_FragColor=vec4(mix(col.rgb,vec3(1.),core)*a,a); }`;
function paintGL(canvas, given) {
    const o = { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' };
    const g = given ?? canvas.getContext('webgl', o);
    if (!g)
        return null;
    const fw = g.getExtension('OES_standard_derivatives');
    const prog = (vs, fs) => {
        const mk = (k, s) => { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost())
            throw new Error(g.getShaderInfoLog(x) ?? 'shader'); return x; };
        const p = g.createProgram();
        g.attachShader(p, mk(g.VERTEX_SHADER, vs));
        g.attachShader(p, mk(g.FRAGMENT_SHADER, fs));
        g.bindAttribLocation(p, 0, vs.includes('attribute vec4 a;') ? 'a' : 'p');
        g.linkProgram(p);
        const u = {};
        return { p, u: (n) => (n in u ? u[n] : (u[n] = g.getUniformLocation(p, n))) };
    };
    let P, quad, free, bAt, bRgb, most = 64, tex = new Map(), W = 1, H = 1, px = 1, room = 0;
    void fw;
    const start = () => {
        P = { orb: prog(QUAD, ORB), eye: prog(QUAD, EYE), mouth: prog(QUAD, MOUTH), frame: prog(QUAD, FRAME), pic: prog(PIC_V, PIC), dot: prog(DOT_V, DOT) };
        quad = g.createBuffer();
        g.bindBuffer(g.ARRAY_BUFFER, quad);
        g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
        free = g.createBuffer();
        bAt = g.createBuffer();
        bRgb = g.createBuffer();
        room = 0;
        tex = new Map();
        most = g.getParameter(g.ALIASED_POINT_SIZE_RANGE)[1];
        g.disable(g.DEPTH_TEST);
        g.enable(g.BLEND);
        g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
        g.clearColor(0, 0, 0, 0);
    };
    start();
    canvas.addEventListener?.('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener?.('webglcontextrestored', start);
    const info = g.getExtension('WEBGL_debug_renderer_info'), name = String(g.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : g.RENDERER) ?? '');
    const on = (q, x, y, w, h) => { g.useProgram(q.p); g.bindBuffer(g.ARRAY_BUFFER, quad); g.enableVertexAttribArray(0); g.disableVertexAttribArray(1); g.disableVertexAttribArray(2); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.uniform4f(q.u('at'), x, y, w, h); g.uniform2f(q.u('view'), W, H); };
    const strip = () => g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    const picture = (c) => {
        let t = tex.get(c);
        if (t) {
            g.bindTexture(g.TEXTURE_2D, t);
            return;
        }
        t = g.createTexture();
        tex.set(c, t);
        if (tex.size > 14) {
            const [k, v] = tex.entries().next().value;
            g.deleteTexture(v);
            tex.delete(k);
        }
        g.bindTexture(g.TEXTURE_2D, t);
        g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c.sheet);
        for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]])
            g.texParameteri(g.TEXTURE_2D, k, v);
    };
    const four = new Float32Array(16);
    let orb = [0, 0, 1, 0];
    return {
        soft: /swiftshader|llvmpipe|software|basic render/i.test(name), name,
        size(w, h, p) { W = w; H = h; px = p; const a = Math.max(1, Math.round(w * p)), b = Math.max(1, Math.round(h * p)); if (canvas.width !== a || canvas.height !== b) {
            canvas.width = a;
            canvas.height = b;
        } g.viewport(0, 0, a, b); },
        above(y) { if (y === null) {
            g.disable(g.SCISSOR_TEST);
            return;
        } g.enable(g.SCISSOR_TEST); g.scissor(0, Math.max(0, canvas.height - Math.round(y * px)), canvas.width, canvas.height); },
        clear() { orb = [0, 0, 1, 0]; g.disable(g.SCISSOR_TEST); g.clear(g.COLOR_BUFFER_BIT); },
        ball(b, t) { const k = 2.5; orb = [b.x, b.y, b.r, b.on]; on(P.orb, b.x, b.y, b.r * k, b.r * k); g.uniform1f(P.orb.u('R'), b.r); g.uniform1f(P.orb.u('t'), t); g.uniform1f(P.orb.u('on'), b.on); g.uniform1f(P.orb.u('talk'), b.talk); g.uniform1f(P.orb.u('hear'), b.hear); g.uniform1f(P.orb.u('hot'), b.hot); g.uniform1f(P.orb.u('ear'), b.ear); g.uniform1f(P.orb.u('mind'), b.mind); g.uniform4f(P.orb.u('squash'), b.sx, b.sy, b.sk, 0); g.uniform4f(P.orb.u('cheek'), b.cx ?? 0, b.cy ?? 0, b.cw ?? 0, b.ck ?? 0); strip(); },
        eye(e) { const q = P.eye, k = Math.max(e.w, e.h) * 1.75; on(q, e.x, e.y, k, k); g.uniform2f(q.u('half_'), e.w, e.h); g.uniform2f(q.u('look'), e.lx, e.ly); g.uniform1f(q.u('one'), px); g.uniform1f(q.u('on'), e.on); g.uniform1f(q.u('lid'), e.lid); g.uniform1f(q.u('low'), e.low); g.uniform1f(q.u('arc'), e.arc); g.uniform1f(q.u('pupil'), e.pupil); g.uniform1f(q.u('turn'), e.turn); g.uniform3f(q.u('ink'), .085, .05, .27); strip(); },
        mouth(m) { const q = P.mouth, k = m.w * (1.7 + m.open * 1.2); on(q, m.x, m.y, k, k); g.uniform1f(q.u('w'), m.w); g.uniform1f(q.u('open'), m.open); g.uniform1f(q.u('bow'), m.bow); g.uniform1f(q.u('one'), px); g.uniform1f(q.u('on'), m.on); g.uniform1f(q.u('turn'), m.turn); g.uniform1f(q.u('round_'), m.round ?? 0); g.uniform1f(q.u('thick'), m.thick ?? .125); g.uniform1f(q.u('plain'), m.plain ? 1 : 0); if (m.dark)
            g.uniform3f(q.u('skin'), .11, .06, .32);
        else
            g.uniform3f(q.u('skin'), 1, 1, 1); g.uniform3f(q.u('ink'), .16, .05, .30); strip(); },
        frame(f) { const q = P.frame; on(q, f.x + f.w / 2, f.y + f.h / 2, f.w / 2 + 28, f.h / 2 + 28); g.uniform2f(q.u('half_'), f.w / 2, f.h / 2); g.uniform1f(q.u('r'), Math.min(f.r, f.w / 2, f.h / 2)); g.uniform1f(q.u('on'), f.on); g.uniform1f(q.u('run'), f.run); strip(); },
        pic(p) {
            const q = P.pic, c = p.cut, n = c.thing.parts.length;
            g.useProgram(q.p);
            picture(c);
            g.uniform1i(q.u('s'), 0);
            g.uniform2f(q.u('view'), W, H);
            g.uniform1f(q.u('wipe'), p.wipe);
            g.uniform1f(q.u('shine'), p.shine);
            g.bindBuffer(g.ARRAY_BUFFER, free);
            g.enableVertexAttribArray(0);
            g.disableVertexAttribArray(1);
            g.disableVertexAttribArray(2);
            for (let i = 0; i < n; i++) {
                const a = p.alphas[i] * p.on;
                if (a < .004)
                    continue;
                const u = (i % c.cols) / c.cols, v = Math.floor(i / c.cols) / c.rows, du = 1 / c.cols, dv = 1 / c.rows;
                for (let k = 0; k < 4; k++) {
                    four[k * 4] = p.corners[i * 12 + k * 3];
                    four[k * 4 + 1] = p.corners[i * 12 + k * 3 + 1];
                    four[k * 4 + 2] = p.corners[i * 12 + k * 3 + 2];
                    four[k * 4 + 3] = k;
                }
                g.bufferData(g.ARRAY_BUFFER, four, g.STREAM_DRAW);
                g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0);
                g.uniform4f(q.u('cell'), u, v, du, dv);
                g.uniform1f(q.u('on'), a);
                strip();
            }
        },
        dots(at, rgb, from, n) {
            if (n <= 0)
                return;
            const q = P.dot;
            g.useProgram(q.p);
            g.uniform2f(q.u('view'), W, H);
            g.uniform1f(q.u('px'), px);
            g.uniform1f(q.u('most'), most);
            g.uniform4f(q.u('orb'), orb[0], orb[1], orb[2], orb[3]);
            if (room !== at.length) {
                room = at.length;
                g.bindBuffer(g.ARRAY_BUFFER, bAt);
                g.bufferData(g.ARRAY_BUFFER, at.byteLength, g.DYNAMIC_DRAW);
                g.bindBuffer(g.ARRAY_BUFFER, bRgb);
                g.bufferData(g.ARRAY_BUFFER, rgb.byteLength, g.DYNAMIC_DRAW);
            }
            const la = 0, lb = g.getAttribLocation(q.p, 'b'), lc = g.getAttribLocation(q.p, 'c');
            g.bindBuffer(g.ARRAY_BUFFER, bAt);
            g.bufferSubData(g.ARRAY_BUFFER, 0, at.subarray(from * 6, (from + n) * 6));
            g.enableVertexAttribArray(la);
            g.enableVertexAttribArray(lb);
            g.enableVertexAttribArray(lc);
            g.vertexAttribPointer(la, 4, g.FLOAT, false, 24, 0);
            g.vertexAttribPointer(lb, 2, g.FLOAT, false, 24, 16);
            g.bindBuffer(g.ARRAY_BUFFER, bRgb);
            g.bufferSubData(g.ARRAY_BUFFER, 0, rgb.subarray(from * 4, (from + n) * 4));
            g.vertexAttribPointer(lc, 4, g.UNSIGNED_BYTE, true, 0, 0);
            g.drawArrays(g.POINTS, 0, n);
        },
        end() { g.getExtension('WEBGL_lose_context')?.loseContext(); },
    };
}
/** The same on a screen without WebGL: fewer points, no glass, but it lives. */
function paint2D(canvas) {
    const c = canvas.getContext?.('2d');
    if (!c?.createRadialGradient) {
        const no = () => undefined;
        return { soft: true, name: 'none', size: no, clear: no, ball: no, eye: no, frame: no, pic: no, dots: no, end: no };
    }
    let px = 1, W = 1, H = 1;
    // the glass inside, reckoned as in ORB on a few points and drawn big and soft; the points as small stamps, round and with a light middle
    const S = 64, mk = (w, h = w) => { try {
        const e = document.createElement('canvas');
        e.width = w;
        e.height = h;
        const k = e.getContext('2d');
        return k ? [e, k] : null;
    }
    catch {
        return null;
    } };
    const glass = mk(S), data = glass?.[1].createImageData(S, S), halo = mk(256), stamps = new Map();
    let drawn = -1, bx = 0, by = 0, br = 0;
    if (halo) {
        const g = halo[1].createRadialGradient(128, 128, 0, 128, 128, 128), n = 24;
        for (let i = 0; i <= n; i++) {
            const d = i / n * 2.5, e = Math.max(0, Math.min(1, (2.5 - d) / 1.2));
            g.addColorStop(i / n, `rgba(112,80,246,${(d < .94 ? 0 : Math.exp(-Math.max(d - .96, 0) * 3.1) * .24 * e * e * (3 - 2 * e)).toFixed(4)})`);
        }
        halo[1].fillStyle = g;
        halo[1].fillRect(0, 0, 256, 256);
    }
    const inside = (t, ear, mind) => {
        if (!glass || !data)
            return;
        const mix = (a, b, k) => a + (b - a) * k, step = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
        const B = [.33, .40, 1], C = [.20, .70, 1], A = [.50, .24, .98].map((v, i) => mix(mix(v, [.20, .50, 1][i], ear * .7), [.45, .20, .96][i], mind)), D = [.93, .38, .93].map((v, i) => mix(v, C[i], ear));
        for (let j = 0; j < S; j++)
            for (let i = 0; i < S; i++) {
                const x = (i + .5) / S * 2 - 1, y = (j + .5) / S * 2 - 1, z = Math.sqrt(1 - Math.min(1, x * x + y * y)), w = 1.15 - .35 * z, qx = x * w + .2 * Math.sin(y * 2.3 + t * .55), qy = y * w + .2 * Math.cos(x * 2.5 - t * .45), h = Math.max(0, Math.min(1, .52 + .5 * qy + .16 * qx + .07 * Math.sin(t * .37))), o = (j * S + i) * 4;
                const k1 = step(0, .52, h), k2 = step(.46, 1.05, h), pink = .55 * (.5 + .5 * Math.sin(qx * 2.4 - qy * 2 + t * .41)) ** 4 * step(.8, .1, h), lit = x * -.42 + y * -.6 + z * .68, dark = step(.62, -.55, lit) * .8, rim = (1 - z) ** 2.6, far = step(-.1, .95, x * .52 + y * .8), pale = .3 * Math.exp(-(x * x + (y - .12) ** 2) * 3.2), gx = (x + .4) * .8 - (y + .6) * .6, gy = (x + .4) * .6 + (y + .6) * .8, shine = .6 * step(1, .1, Math.hypot(gx / .25, gy / .095));
                for (let k = 0; k < 3; k++) {
                    let v = mix(mix(mix(A[k], B[k], k1), C[k], k2), D[k], pink);
                    v = mix(v, v * [.46, .36, .8][k], dark);
                    v = mix(v, [.74, .8, 1][k], pale) + [.16, .12, .1][k] * step(.35, 1, lit);
                    v = mix(mix(v, [.55, .93, 1][k], rim * far * .85), [.86, .72, 1][k], rim * (1 - far) * .55);
                    data.data[o + k] = 255 * mix(v, 1, shine);
                }
                data.data[o + 3] = 251;
            }
        glass[1].putImageData(data, 0, 0);
    };
    const stamp = (r, g, b) => {
        const key = (r >> 4) << 8 | (g >> 4) << 4 | b >> 4, was = stamps.get(key);
        if (was)
            return was;
        const e = mk(24);
        if (!e)
            return null;
        const k = e[1], f = k.createRadialGradient(12, 12, 0, 12, 12, 11), pale = (v, q) => Math.round(v + (255 - v) * q);
        f.addColorStop(0, `rgba(${pale(r, .55)},${pale(g, .55)},${pale(b, .55)},1)`);
        f.addColorStop(.35, `rgba(${pale(r, .22)},${pale(g, .22)},${pale(b, .22)},1)`);
        f.addColorStop(.62, `rgba(${r},${g},${b},.92)`);
        f.addColorStop(1, `rgba(${r},${g},${b},0)`);
        k.fillStyle = f;
        k.fillRect(0, 0, 24, 24);
        stamps.set(key, e[0]);
        return e[0];
    };
    const oval = (x, y, a, b, t, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), t, 0, 7); c.fill(); };
    return {
        soft: true, name: '2d', size(w, h, p) { W = w; H = h; px = p; const a = Math.round(w * p), b = Math.round(h * p); if (canvas.width !== a || canvas.height !== b) {
            canvas.width = a;
            canvas.height = b;
        } }, above(y) { if (y === null)
            c.restore();
        else {
            c.save();
            c.beginPath();
            c.rect(0, 0, W, Math.max(0, y));
            c.clip();
        } }, clear() { c.setTransform(px, 0, 0, px, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); },
        ball(b, t) {
            bx = b.x;
            by = b.y;
            br = b.r * 1.07;
            if (Math.abs(t - drawn) > .09) {
                drawn = t;
                inside(t, b.ear, b.mind);
            }
            c.globalAlpha = Math.min(1, b.on * (1 + b.hot * .8));
            c.imageSmoothingEnabled = true;
            c.imageSmoothingQuality = 'high';
            if (halo)
                c.drawImage(halo[0], b.x - b.r * 2.5, b.y - b.r * 2.5, b.r * 5, b.r * 5);
            for (const [much, way] of [[b.talk, 1], [b.hear, -1]])
                if (much > .02)
                    for (let i = 0; i < 3; i++) {
                        const k = (((t * .5 * way + i / 3) % 1) + 1) % 1;
                        c.globalAlpha = Math.min(.4, much * (way > 0 ? (1 - k) * (1 - k) * .4 : (1 - k) * k));
                        c.strokeStyle = '#4a8cf7';
                        c.lineWidth = b.r * .07;
                        c.beginPath();
                        c.arc(b.x, b.y, b.r * (1 + k * 1.2), 0, 7);
                        c.stroke();
                    }
            c.globalAlpha = b.on;
            c.save();
            c.beginPath();
            c.arc(b.x, b.y, b.r * .985, 0, 7);
            c.clip();
            if (glass)
                c.drawImage(glass[0], b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
            if (b.ck)
                for (const q of [-1, 1]) {
                    const X = b.x + ((b.cx ?? 0) + q * (b.cw ?? 0)) * b.r, Y = b.y + (b.cy ?? 0) * b.r, e = b.r * .3, f = c.createRadialGradient(X, Y, 0, X, Y, e);
                    f.addColorStop(0, `rgba(255,92,158,${(.9 * b.ck).toFixed(3)})`);
                    f.addColorStop(1, 'rgba(255,92,158,0)');
                    c.fillStyle = f;
                    c.fillRect(X - e, Y - e, 2 * e, 2 * e);
                }
            c.restore();
        },
        eye(e) { c.globalAlpha = e.on; if (Math.abs(e.arc) > .5) {
            const up = e.arc > 0 ? 1 : -1;
            c.strokeStyle = '#fff';
            c.lineWidth = e.w * .5;
            c.lineCap = 'round';
            c.beginPath();
            c.arc(e.x, e.y + e.h * .4 * up, e.w, Math.PI * (up > 0 ? 1.04 : .04), Math.PI * (up > 0 ? 1.96 : .96));
            c.stroke();
            return;
        } const k = Math.max(.06, 1 - e.lid - e.low * .7), y = e.y + e.h * (e.lid - e.low * .7); oval(e.x, y, e.w, e.h * k, e.turn, '#fff'); oval(e.x + e.lx * e.w * .36, y + e.ly * e.h * .34 * k, e.w * .6 * e.pupil, e.h * .6 * k * e.pupil, e.turn, '#1c1552'); if (k > .5)
            oval(e.x + e.lx * e.w * .36 - e.w * .2, y + e.ly * e.h * .34 - e.h * .24, e.w * .2, e.h * .2, 0, '#fff'); },
        mouth(m) {
            const w = m.w, o = m.round ?? 0, n = 14, up = [], lo = [];
            for (let i = 0; i <= n; i++) {
                const u = Math.sin((i / n - .5) * Math.PI), k = 1 - u * u, q = Math.sqrt(k), b = m.bow * w * .62 * k;
                up.push([u * w, b - m.open * w * (.16 * k * (1 - o) + .92 * q * o)]);
                lo.push([u * w, b + m.open * w * (1.06 + .02 * o) * q]);
            }
            c.save();
            c.translate(m.x, m.y);
            c.rotate(m.turn);
            c.globalAlpha = m.on;
            c.beginPath();
            up.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
            if (m.open > .02) {
                for (let i = n; i >= 0; i--)
                    c.lineTo(lo[i][0], lo[i][1]);
                c.closePath();
            }
            if (m.plain && m.open > .02) {
                c.fillStyle = m.dark ? '#1c0f52' : '#fff';
                c.fill();
            }
            else if (m.open > .1) {
                c.fillStyle = '#290d4d';
                c.fill();
                c.save();
                c.clip();
                c.fillStyle = '#ff6b9e';
                c.beginPath();
                c.ellipse(0, w * (m.bow * .62 + m.open * 1.06), w * .6, m.open * w * .74, 0, 0, 7);
                c.fill();
                c.restore();
                up.forEach(([x, y], i) => (i ? c.lineTo(x, y) : (c.beginPath(), c.moveTo(x, y))));
                for (let i = n; i >= 0; i--)
                    c.lineTo(lo[i][0], lo[i][1]);
                c.closePath();
            }
            c.strokeStyle = m.dark ? '#1c0f52' : '#fff';
            c.lineWidth = w * 2 * (m.thick ?? .125);
            c.lineCap = c.lineJoin = 'round';
            c.stroke();
            c.restore();
        },
        frame(f) { c.globalAlpha = f.on * .8; c.strokeStyle = '#7a4df2'; c.lineWidth = 2.5; c.strokeRect(f.x, f.y, f.w, f.h); },
        pic(p) { const t = p.cut, w = t.sheet.width / t.cols, h = t.sheet.height / t.rows; t.thing.parts.forEach((_, i) => { const a = p.alphas[i] * p.on, k = p.corners, o = i * 12; if (a < .01)
            return; c.save(); c.globalAlpha = a; c.transform((k[o + 3] - k[o]) / w, (k[o + 4] - k[o + 1]) / w, (k[o + 6] - k[o]) / h, (k[o + 7] - k[o + 1]) / h, k[o], k[o + 1]); const q = Math.max(0, Math.min(1, p.wipe + .05)); if (q > 0)
            c.drawImage(t.sheet, (i % t.cols) * w, Math.floor(i / t.cols) * h, w * q, h, 0, 0, w * q, h); c.restore(); }); },
        dots(at, rgb, from, n) { for (let i = from; i < from + n; i++) {
            const o = i * 6, a = at[o + 3];
            if (a < .02)
                continue;
            const in_ = br && Math.hypot(at[o] - bx, at[o + 1] - by) < br * .99; /* on the ball sparks, beside it the ring, faint */
            c.globalAlpha = (a > 1 ? 1 : a) * (in_ ? .8 : .5);
            const s = at[o + 2] * (in_ ? .66 : 1) + .7, pale = (v) => (in_ ? v + (255 - v) * .8 : v), e = stamp(pale(rgb[i * 4]), pale(rgb[i * 4 + 1]), pale(rgb[i * 4 + 2]));
            if (!e)
                return;
            c.drawImage(e, at[o] - s, at[o + 1] - s, s * 2, s * 2);
        } }, end() { },
    };
}

},
"src/light/read.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.read = read;
const BRAND = [[.545, .24, .94], [.36, .36, .95], [.25, .55, .92], [.2, .7, .93]];
const plain = (e) => e.getBoundingClientRect();
function read(el, most = 260, rect = plain, W = innerWidth, H = innerHeight) {
    const all = rect(el), R = all.left + all.width, B = all.top + all.height, out = [];
    if (all.width < 2 || all.height < 2)
        return out;
    const add = (r, line, rgb) => { const x = Math.max(r.left, all.left, 0), y = Math.max(r.top, all.top, 0), X = Math.min(r.left + r.width, R, W), Y = Math.min(r.top + r.height, B, H); if (X - x < 3 || Y - y < 2)
        return; out.push({ x: (x - all.left) / all.width, y: (y - all.top) / all.height, w: (X - x) / all.width, h: (Y - y) / all.height, line, rgb }); };
    try {
        const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), texts = [], boxes = [];
        let n, seen = 0;
        while ((n = walk.nextNode()) && seen++ < 6000) {
            if (n.nodeType === 3) {
                if (n.nodeValue.trim())
                    texts.push(n);
            }
            else if (/^(?:IMG|SVG|BUTTON|INPUT|CANVAS|VIDEO|TR|LI)$/i.test(n.tagName) || n.hasAttribute('data-light'))
                boxes.push(n);
        }
        const some = (l, k) => (l.length <= k ? l : Array.from({ length: k }, (_, i) => l[Math.floor(i * l.length / k)])), range = document.createRange();
        some(texts, Math.round(most * .7)).forEach((t, i) => { range.selectNodeContents(t); add(rect(range), true, BRAND[i % 4]); });
        some(boxes, Math.round(most * .3)).forEach((b, i) => add(rect(b), false, BRAND[(i + 1) % 4]));
    }
    catch { /* a page from somewhere else can't be read: rows of lines will do */ }
    if (out.length < 5)
        for (let i = 0; i < 9; i++)
            out.push({ x: .06, y: .08 + i * .1, w: [.5, .82, .7, .88, .6, .78, .84, .45, .7][i], h: .03, line: true, rgb: BRAND[i % 4] });
    return out;
}

},
"src/light/sound.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Loud = void 0;
class Loud {
    level = 0;
    from = null;
    wave = null;
    top = .12;
    /** true = it's on but nobody knows how loud: it moves by itself, like speech. */
    set(s) { this.from = s; }
    get on() { return this.from !== null && this.from !== undefined && this.from !== false; }
    step(t, dt) {
        const s = this.from;
        let v = 0;
        if (typeof s === 'number')
            v = s;
        else if (typeof s === 'function')
            v = s();
        else if (s === true)
            v = Math.max(0, .42 + .4 * Math.sin(t * 17) * Math.sin(t * 5.3) + .3 * Math.sin(t * 8.1)) * (Math.sin(t * 1.9) > -.86 ? 1 : 0);
        else if (s && typeof s === 'object') {
            const n = Math.min(1024, s.fftSize);
            if (this.wave?.length !== n)
                this.wave = new Float32Array(n);
            s.getFloatTimeDomainData(this.wave);
            let q = 0;
            for (let i = 0; i < n; i++)
                q += this.wave[i] * this.wave[i];
            q = Math.sqrt(q / n);
            this.top = Math.max(.05, q, this.top * Math.pow(.86, dt));
            v = q < .004 ? 0 : Math.pow(q / this.top, .7);
        }
        v = Math.min(1, Math.max(0, v));
        this.level += (v - this.level) * (1 - Math.exp(-dt * (v > this.level ? 38 : 13)));
        return this.level;
    }
}
exports.Loud = Loud;

},
"src/body/body.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Body = void 0;
/**
 * HIS HANDS AND HOW HE STANDS (Chaim, Dec 28, 7:57 PM: "it could actually talk and show on the screen. I want this body to be able to turn around, make more movements, and be more active").
 * Two arms with hands, two legs that stand on the floor (limbs.ts). By themselves they hang there and breathe; when he talks they talk with him; what he shows he goes to with one finger, and his body turns there; then he turns back to whoever he talks with.
 * light.ts asks it in every picture (step, draw), src/stage/ball.ts tells it what happens. Everything goes on springs, so a move can be broken off at any moment.
 */
const hand_1 = req("src/body/hand.ts");
const moves_1 = req("src/body/moves.ts");
const copy_1 = req("src/body/copy.ts");
const limbs_1 = req("src/body/limbs.ts");
const plan_1 = req("src/body/plan.ts");
const acts_1 = req("src/body/acts.ts");
const way_1 = req("src/body/way.ts");
class S {
    x;
    k;
    d;
    v = 0;
    constructor(x, k = 120, d = 0.74) {
        this.x = x;
        this.k = k;
        this.d = d;
    }
    go(to, dt, k = this.k) { const n = Math.max(1, Math.ceil(dt / 0.017)), h = dt / n, c = 2 * this.d * Math.sqrt(k); for (let i = 0; i < n; i++) {
        this.v += ((to - this.x) * k - this.v * c) * h;
        this.x += this.v * h;
    } return this.x; }
    set(x) { this.x = x; this.v = 0; }
}
const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
/** How big a hand is, in parts of the ball, when he is big. */ const HAND = 0.31;
class Hand {
    side;
    x = new S(0, 95, 0.78);
    y = new S(0, 95, 0.76);
    turn = new S(2.7, 95, 0.7);
    size = new S(0.9, 130, 0.62);
    c = [0, 1, 2, 3].map((i) => new S(0.3, 210 - i * 22, 0.72));
    apart = new S(0.3, 150);
    out = new S(0.3, 170);
    bent = new S(0.3, 170);
    face = new S(-1, 85, 0.85);
    born = false;
    back = false;
    el;
    g;
    half = 0;
    px = 1;
    clean = true;
    constructor(host, side) {
        this.side = side;
        const e = (this.el = document.createElement('canvas'));
        e.setAttribute('aria-hidden', 'true');
        e.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;will-change:transform;z-index:2';
        host.append(e);
        this.g = e.getContext('2d');
    }
    draw(size, on, px, turn) {
        const g = this.g;
        if (!g)
            return;
        if (on < 0.02 || size < 3) {
            this.hide();
            return;
        }
        const need = Math.ceil(size * this.size.x * 1.6) + 3;
        let h = this.half;
        if (need > h || need < h * 0.55)
            h = Math.ceil(need * 1.15);
        px = Math.min(2, Math.max(1, px));
        if (h !== this.half || px !== this.px) {
            this.half = h;
            this.px = px;
            this.el.width = this.el.height = Math.round(h * 2 * px);
            this.el.style.width = this.el.style.height = `${h * 2}px`;
        }
        const X = Math.round(this.x.x - h), Y = Math.round(this.y.x - h);
        this.el.style.transform = `translate(${X}px,${Y}px)`;
        g.setTransform(this.px, 0, 0, this.px, 0, 0);
        g.clearRect(0, 0, h * 2, h * 2);
        this.clean = false;
        const l = { x: this.x.x - X, y: this.y.x - Y, size: size * this.size.x, turn, side: this.side, on, c: this.c.map((s) => s.x), apart: lim(this.apart.x, 0, 1.6), out: this.out.x, bent: lim(this.bent.x), face: this.face.x };
        (0, hand_1.hand)(g, l);
    }
    /** Pointing, it goes over the button and the field, not behind them. */ over(to) { if (this.el.parentElement !== to)
        to.append(this.el); }
    /** Behind him or in front. */ behind(yes) { if (yes === this.back)
        return; this.back = yes; this.el.style.zIndex = yes ? '-1' : '2'; }
    get behindHim() { return this.back; }
    hide() { this.born = false; if (this.clean || !this.g)
        return; this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.clearRect(0, 0, this.el.width, this.el.height); this.clean = true; }
}
/** His chin in one hand, the elbow of it on the other arm. The fingers drum a little. */
const CHIN = (t, lx, ly) => { const d = Math.sin(t * 0.47) > 0.8 ? 1 : 0, f = (i) => 0.52 + 0.05 * i + d * 0.16 * Math.sin(t * 13 - i * 0.9); return { l: { c: [f(0), f(1), f(2), f(3)], apart: 0.15, out: 0.55, bent: 0.15, face: 1, x: 0.42 - lx * 0.2, y: 0.37 + ly * 0.24, turn: -0.5, size: 1.2 }, r: { ...moves_1.LOOSE, x: -0.36, y: 0.95, turn: -1.5, size: 1.05 } }; };
/** The same at an edge, like the boy in Chaim's picture: the elbow on it, his wrist under his chin, the half closed fingers up along his cheek, the corner of his mouth lies on the hand (upright beside his face it read as "stop": ORDERS, LAYOUT, Dec 28). Now and then the fingers drum. The other arm lies along the edge. */
const ELBOW = (t) => { const d = Math.sin(t * 0.47) > 0.8 ? 1 : 0, f = (i) => 0.34 + 0.05 * i - d * 0.13 * Math.max(0, Math.sin(t * 13 - i * 0.9)); return { l: { c: [f(0), f(1), f(2), f(3)], apart: 0, out: 0.1, bent: 0.4, face: -1, x: 0.4, y: 0.5, turn: 0.3, size: 1.5 }, r: { ...moves_1.LOOSE, x: 0.02, y: 0, turn: -1.52, size: 1 } }; };
/** Where that hand lies, from the corner of his mouth, in parts of the ball. */ const CHEEK = { x: 0.32, y: 0.2, turn: 0.33 };
/** What the rest of him does when his hands do that. */ const ALONG = { cheer: 'jump', thumbs: 'bounce', idea: 'perks', gasp: 'startled', giggle: 'laughs', clap: 'bounce', oops: 'caught' };
/** A push of the finger: in, it stays a blink, out and a little off it. */ const push = (t) => (t < 0 || t > 0.52 ? 0 : t < 0.07 ? t / 0.07 : t < 0.15 ? 1 : t < 0.3 ? 1 - 1.55 * ((t - 0.15) / 0.15) : -0.55 * (1 - (t - 0.3) / 0.22));
class Body {
    l;
    r;
    now = 0;
    move = null;
    stand = { x: 1.12, y: 0.3, low: 0.5, gap: 0, far: 1.5, floor: 1.6, walk: 0.2 };
    limbs;
    wx = 0;
    sit = new S(0, 70, 0.72);
    lazy = false;
    idle = { at: 9, x: 0 };
    /** What it shows, in pixels of the glass. */ spot = null;
    spotAt = -9;
    tapAt = -9;
    from = 'below';
    with = 1; /** Page or thing it looks at, for a moment. */
    to = null;
    loud = 0;
    beatAt = -9;
    beat = { l: 0, r: 0, kind: 0 };
    up = 0;
    spins = -9;
    lastBig = -99;
    last = '';
    /** For our own checks. */ log = [];
    /** It looks there. */ onlook = () => { };
    host; /** Over the buttons: only an arm that points. */
    top;
    constructor(host) { this.host = host; this.top = host; if (host.parentElement) {
        const o = (this.top = document.createElement('div'));
        o.setAttribute('aria-hidden', 'true');
        o.className = 'over';
        o.style.cssText = 'position:absolute;inset:0;z-index:4;pointer-events:none';
        host.after(o);
    } this.limbs = new limbs_1.Limbs(host, this.top); this.l = new Hand(host, -1); this.r = new Hand(host, 1); }
    /** His acting, on top of everything in here (acts.ts, lane MOVES). */ acts = new acts_1.Acts(); /** How loud the man is. */
    ears = () => 0;
    puffs = 0;
    home = { x: 0, y: 0, r: 60 }; /** Where his hands may be, and where the ball is at rest, in pixels of the glass. */
    stands(s, home) { this.stand = s; this.home = home; this.limbs.anew(); this.l.born = this.r.born = false; }
    /** The edge goes up or down under his hands and he goes with it (stage/pull.ts): nothing begins anew. */ lifts(s, home) { this.stand = s; this.home = home; }
    /** HE IS SMALL (nobody talks, his Kleegr is the big one): 1, still smaller up to 1.5, and 0 when he is the big one. His face, his hands and his arm are bigger on him then, so one sees from five meters what he does. */ get tiny() { const W = typeof innerWidth === 'number' ? innerWidth : 0, H = typeof innerHeight === 'number' ? innerHeight : 0, m = Math.min(W, 0.7 * H); return m ? lim((0.172 - this.home.r / m) / 0.055, 0, 1.5) : 0; }
    /** What is written on the glass (stage/clear.ts); then his arm goes between it (way.ts). */ written = () => null;
    way = null;
    wayAt = -9; /** The thing under his finger is moving. */
    glides = -9;
    /** From under the page: where he stands for it, which arm, and how it gets there. */ finds(i) {
        const S0 = this.spot;
        if (!S0 || this.stand.page === 1 || this.behind || this.tiny < 0.2)
            return (this.way = null);
        if (S0.y + S0.h / 2 > this.home.y)
            return (this.way = this.under(S0, i.r));
        if (this.way?.key === 'floor')
            this.way = null;
        const age = i.t - this.spotAt;
        if (this.way && i.t - this.wayAt < (age < 2 ? 0.6 : 1.6)) {
            const W0 = this.wayTo, w0 = this.way.key, /* the same place on the thing, also when it got bigger: Kleegr comes closer, and the tip lay where its end had been */ d = w0[0] === 'u' ? S0.x + S0.w * (parseFloat(w0.slice(1)) || 0.5) - W0.x - W0.w * (parseFloat(w0.slice(1)) || 0.5) : w0[0] === 'r' ? S0.x + S0.w - W0.x - W0.w : S0.x - W0.x, e = w0[0] === 'u' ? S0.y + S0.h - W0.y - W0.h : S0.y + S0.h / 2 - W0.y - W0.h / 2;
            if (d || e) {
                this.glides = i.t;
                const w = this.way;
                this.way = { ...w, tip: { x: w.tip.x + d, y: w.tip.y + e }, hand: { x: w.hand.x + d, y: w.hand.y + e }, bend: w.bend && (w.key.endsWith('side') ? { x: w.bend.x, y: w.bend.y + e } : { x: w.bend.x + d, y: w.bend.y }) };
                this.wayTo = S0;
            }
            return this.way;
        }
        const w = this.written();
        if (!w)
            return (this.way = null);
        this.wayAt = i.t;
        this.wayTo = S0;
        const k = this.stand.walk * i.r, x = this.home.x;
        this.way = (0, way_1.way)(S0, w, { U: HAND * (1 + 0.58 * this.tiny) * i.r * 1.02, arm: i.r * 0.05 * (1 + 0.8 * this.tiny), r: i.r, y: this.home.y + 0.1 * i.r, from: this.sign?.s === -1 ? x - k * 0.15 : x - k, to: this.sign?.s === 1 ? x + k * 0.15 : x + k /* never into what he holds up */, now: x + this.wx * i.r, W: i.W, only: this.sign ? -this.sign.s : undefined }, this.way); /* no way there for his arm: then he just looks, and nothing breaks (EYES, Dec 29: the picture he is drawn in stopped with an error) */
        if (this.way)
            this.with = this.way.side;
        return this.way;
    }
    /** What lies lower than he stands: the code in the row. His arm goes down beside him and along over the row, under the two buttons; straight there it came out of his eye and lay over them (ORDERS, Dec 29). */
    under(b, r) { const U = HAND * (1 + 0.58 * this.tiny) * r * 1.02; /* he stands on the sign with his words: down beside it, never through it (LIVE, Dec 29, 11:06 AM), and his finger comes from above */ /* he stands on the sign with his words: down beside it, never through it (LIVE, Dec 29, 11:06 AM), and his finger comes from above */ const H = this.home, g = this.written()?.boxes.find((q) => q.y > H.y + r * 1.2 && q.w > 2 * r && q.x < H.x && q.x + q.w > H.x && q.y + q.h <= b.y + 4); if (g) {
        const s1 = b.x + b.w / 2 < H.x ? -1 : 1, x = s1 > 0 ? Math.max(b.x + b.w * 0.55, g.x + g.w + U * 0.62) : Math.min(b.x + b.w * 0.45, g.x - U * 0.62), tip = { x: lim(x, b.x + U * 0.3, b.x + b.w - U * 0.3), y: b.y + 3 }, turn = Math.PI;
        this.with = s1;
        return { tip, turn, hand: (0, way_1.handAt)(tip, turn, s1, U), side: s1, stand: H.x, bend: { x: tip.x - 0.315 * U * s1 * 0.6, y: g.y - r * 0.12 }, key: 'floor', over: 0 };
    } const side = b.x + b.w / 2 < this.home.x ? -1 : 1, turn = side * 1.72, tip = { x: side > 0 ? b.x + 2 : b.x + b.w - 2, y: b.y + Math.min(b.h * 0.2, U * 0.5) }, hand = (0, way_1.handAt)(tip, turn, side, U), low = Math.min(b.y - r * 0.08, this.home.y + (this.stand.floor - 0.12) * r); this.with = side; return { tip, turn, hand, side, stand: this.home.x, bend: { x: this.home.x + side * 1.5 * r, y: low }, key: 'floor', over: 0 }; }
    /** The elbow bends once his hand is nearly there, and never jumps. */ bent = 0;
    bentKey = '';
    elbow(a, b, r, dt) {
        const w = this.way, e = w?.bend;
        if (!w || !e) {
            this.bent = 0;
            return undefined;
        }
        if (this.bentKey !== w.key) {
            this.bentKey = w.key;
            this.bent = 0;
        }
        const near = Math.hypot(b.x - w.hand.x, b.y - w.hand.y) < r * 1.1;
        this.bent = lim(this.bent + (near ? dt * 4.5 : -dt * 4.5));
        if (this.bent <= 0.01)
            return undefined;
        const dx = b.x - a.x, dy = b.y - a.y, q = lim(((e.x - a.x) * dx + (e.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0.1, 0.9), k = this.bent * this.bent * (3 - 2 * this.bent);
        return { x: a.x + dx * q + (e.x - a.x - dx * q) * k, y: a.y + dy * q + (e.y - a.y - dy * q) * k };
    }
    wayTo = { x: 0, y: 0, w: 0, h: 0 };
    /** He shows around: his finger stays on the thing till the next one comes. */ tours = false;
    /** He tells a joke with a straight face: nothing moves till it's out. */ still = false; /** The man begins to speak: what he was doing just so lets go. */
    letsGo() { if (this.move && !this.sure && this.now - this.move.at > 0.5)
        this.move = null; }
    sure = false;
    /** Something bigger comes: the small move he is at (the wave of his hello) goes over into it. */ gives() { this.move = null; }
    /** One move. Seldom ones only now and then, unless he asked for it (`sure`). */
    does(is, sure = false) {
        if (this.sits && !sure)
            return false; /* he watches: no wave, no thumb by itself */
        if (this.sign && !(0, moves_1.moveOf)(is).one) {
            if (!/^(?:cheer|clap|thumbs)$/.test(is))
                return false;
            is = 'thumb';
        } /* one hand holds the card up: he is glad with the other one, not with both arms (ORDERS, Dec 29) */
        if ((this.plan || this.still) && !sure)
            return false;
        const m = (0, moves_1.moveOf)(is), t = this.now;
        if (!sure) {
            if (this.spot && t - this.spotAt < 4)
                return false;
            if (this.move && t - this.move.at < this.move.s * 0.8 && (0, moves_1.moveOf)(this.move.is).big >= m.big)
                return false;
            if (is === this.last && t - this.lastBig < 9)
                return false;
            if (m.big > 1 && t - this.lastBig < (m.big === 3 ? 7 : 3))
                return false;
        }
        this.sure = sure;
        this.move = { is, at: t, s: m.s, side: this.sign ? -this.sign.s : m.one && Math.random() < 0.4 ? -1 : 1 };
        if (m.big > 1)
            this.lastBig = t;
        this.last = is;
        if (is === 'spin')
            this.spins = t;
        this.log.push({ t, is });
        if (this.log.length > 80)
            this.log.shift();
        {
            const a = ALONG[is];
            if (a)
                this.acts.starts(a, { sure, faced: !sure });
        } // acts
        return true;
    }
    /** It shows that: a finger goes there. null: back. */
    shows(s, W) {
        const was = this.spot;
        this.spot = s;
        if (!s)
            return;
        const jump = !was || Math.abs(was.x - s.x) + Math.abs(was.y - s.y) + Math.abs(was.w - s.w) + Math.abs(was.h - s.h) > 60;
        if (!jump)
            return;
        this.off = Infinity;
        this.spotAt = this.now;
        this.way = null;
        const c = s.x + s.w / 2;
        const under = s.y + s.h / 2 > this.home.y;
        this.from = c < W * 0.24 && s.w < W * 0.3 ? 'right' : under ? 'above' : 'below';
        this.with = this.from === 'right' ? (under ? -1 : 1) : c < W * (s.w < W * 0.16 ? 0.46 : 0.5) /* a small thing in the middle: the arm at our right, which hangs down through the free middle and not over what one reads at the left (VISION, V14, Dec 29) */ ? -1 : 1;
        if (this.sign)
            this.with = -this.sign.s;
        if (this.move)
            this.move = null;
    }
    /** A movement somebody made up himself, step by step (plan.ts). false: nothing in it. */
    plays(p) { const q = (0, plan_1.planned)(p); if (!q)
        return false; this.plan = { ...q, from: this.now, step: -1, next: null }; this.move = null; if (q.legs && this.stand.edge !== undefined && this.onTop.x < 0.8)
        this.plan.from += 0.5; /* he hops up first */ /* he hops up first */ this.log.push({ t: this.now, is: `made up, ${q.s.toFixed(1)} s` }); return true; }
    /** He wants something else, or that's enough. */ stops() { this.plan = null; this.move = null; }
    plan = null; /** A new step wants another face. */
    onface = () => { };
    /** Slides sideways and how big it is, for whoever places the ball. */ get slides() { const n = this.plan?.next, w = this.stand, k = this.small, leg = (w.floor - 1) * k; if (w.edge !== undefined) {
        const u = this.high, low = lim(this.sit.x, 0, 1.05); /* down behind it, or on his feet on it; in between a jump that clears it */
        return { x: this.wx, y: -0.25 * this.eased.x + low * 0.92 * (1 - u) + (w.edge - w.floor * k + low * leg * 0.93 + (n ? ((1 - Math.cos(n.tilt)) / 2) * leg : 0)) * u - Math.sin(u * Math.PI) * 0.3, size: (k - 0.2 * this.eased.x) * (n ? 1 + (n.size - 1) * (0.3 + 0.7 * u) : 1) };
    } return { x: this.wx, y: lim(this.sit.x, 0, 1.05) * leg * 0.93 + (n ? ((1 - Math.cos(n.tilt)) / 2) * leg : 0), size: n?.size ?? 1 }; }
    /** Nobody is there, or he's told to pause: he waits for somebody, his chin in his hand (Chaim's picture, Dec 28, 9:24 PM). */ waits(yes) { if (yes && !this.lazy) {
        this.plan = null;
        this.follow = false;
    } this.lazy = yes; }
    /** How big his face is drawn right now and where its mouth stands (face/face.ts). */ lips = () => ({ zoom: 1, side: 0 });
    /** The side of the hand his cheek lies in; 0: in none. */ get leaning() { return this.bored ? this.leans : 0; }
    /** While he waits he comes up and is smaller: his whole round head stands over the edge, and one sees the arm that carries it. */ eased = new S(0, 38, 1);
    /** Behind the edge (0), or up on it with his legs (1). */ onTop = new S(0, 150, 0.9);
    get high() { return lim(this.onTop.x); }
    get behind() { return this.stand.edge !== undefined && this.onTop.x < 0.5; }
    /** How small he is up there, so that all of him has room between the edge and the words over him. */ get small() { const e = this.stand.edge; return e === undefined ? 1 : 1 + ((this.stand.hop ? this.stand.hop.r / this.home.r : (1 + e) / (this.stand.floor + 1.02)) - 1) * this.high; }
    /** Where what's behind the edge ends, in pixels of the glass; null: nothing before him. */ get cut() { const e = this.stand.edge; return e === undefined ? null : this.home.y + e * this.home.r + this.high * this.home.r * 0.05 - this.rim; } /** The frame of his Kleegr stands before him, too: so high it is, in pixels (stage/one.ts). */
    rim = 0;
    /** Only where he leans on the edge: small under his Kleegr he stands and looks out for somebody (that small, his hand lay over his mouth). */ get bored() { return (this.lazy || (this.sits && !this.sign && !this.bar && !this.grab && !/^(?:swings|slides|pulls|pushes)$/.test(this.acts.is))) && this.stand.page !== -1 && !this.move && !this.plan && !this.spot && !this.follow; }
    /** On which hand he leans, -1 the one at our left; after a while he takes the other. And now and then he sighs: up with a deep breath, and down. */ leans = -1;
    other = 16;
    sighs = 9;
    /** HE LETS HIM PLAY (Chaim, Dec 29, 11:13 AM: "When I play around with the system itself, it should be waiting for me and participating", "that waiting expression that we made yesterday"): the same pose, his cheek in his hand, but awake: no sigh, no drumming. His eyes and his head go with the man's finger, and he nods when something is done (`nods`). */ sits = false;
    nodAt = -9;
    nods() { this.nodAt = this.now; }
    get nod() { const k = (this.now - this.nodAt) / 1.25; return k <= 0 || k >= 1 ? 0 : (1 - Math.cos(k * Math.PI * 4)) * (0.5 - 0.17 * k); /* twice, the second one smaller */ }
    /** Pause: he keeps his pose, and only breathes. */ halts = false;
    boredom(t) { if (this.halts) {
        this.other = Math.max(this.other, t + 13);
        this.sighs = Math.max(this.sighs, t + 7);
        return;
    } if (t > this.other) {
        if (this.other > 0)
            this.leans = this.leans === 1 ? -1 : 1;
        this.other = t + 13 + Math.random() * 9;
    } if (this.sits && !this.lazy) {
        this.sighs = t + 7;
        if (this.other < t + 9)
            this.other = t + 30;
        return;
    } if (t > this.sighs + 2.4)
        this.sighs = t + 7 + Math.random() * 7; }
    sigh(t) { const k = (t - this.sighs) / 2.4; return k <= 0 || k >= 1 ? 0 : k < 0.36 ? -Math.sin((k / 0.36) * Math.PI) * 0.7 : Math.sin(((k - 0.36) / 0.64) * Math.PI); }
    /** He does what the man in front of him does, as a mirror (Chaim, 9:25 PM: "he should be able to follow my movements"). */ follow = false;
    exact = -9;
    seen = null;
    copies(p, /** Only roughly, out of where his head or one finger is: what is seen exactly goes before it. */ rough = false) { if (rough && this.exact > this.now - 0.9)
        return; if (!rough)
        this.exact = this.now; if (!p) {
        this.seen = null;
        return;
    } if (![p.x, p.y].every(Number.isFinite))
        return; const was = this.seen, dt = was ? Math.max(0.01, this.now - was.at) : 1; this.seen = { p, at: this.now, y: p.y, v: was && dt < 0.5 ? (p.y - was.y) / dt / Math.max(0.05, p.w || 0.25) : 0 }; }
    get mirror() { return this.follow && this.seen && this.now - this.seen.at < 0.9 ? this.seen.p : null; }
    /** It's pressed. */ taps() { this.tapAt = this.now; const a = this.acts.is; if (!/^(?:pulls|pushes|laughs|jump)$/.test(a))
        this.acts.starts('pokes', { sure: true, k: 1 }); }
    grab = null;
    load = null; /** He carries that with both hands, in pixels of the glass (canvas/brings.ts); null: it lies. */
    carries(p) { this.load = p ? { ...p, at: this.now } : null; }
    sign = null; /** He holds something up beside him with that hand (stage/holds.ts): there on the glass; null: he lets go. `shut`: it's in his hand. The other one goes on pointing. */
    holdsUp(p) { this.sign = p ? { ...p, at: this.sign?.s === p.s ? this.sign.at : this.now } : null; if (p && this.spot && this.with === p.s) {
        this.with = -p.s;
        this.way = null;
    } } /** Where that hand is, in every picture. */
    onheld = null;
    bar = null;
    hung = -9; /** Both hands hold the edge of his Kleegr while it goes (stage/swing.ts), in pixels of the glass; null: he lets go. */
    hangs(p) { if (p && !this.bar)
        this.hung = this.now; this.bar = p; }
    off = Infinity; /** His finger lies on what he shows. null: he shows nothing. */
    get there() { return this.spot ? this.off < Math.max(9, this.home.r * 0.09) : null; } /** His hand lies there, in pixels of the glass, and pulls. */
    grabs(p) { if (!p) {
        this.grab = null;
        return;
    } this.grab = { ...p, s: this.grab?.s ?? (p.x > this.home.x ? 1 : -1), at: this.now }; }
    aimAt = -9; /** It will be pressed in a moment: his arm shoots there. */
    aims() { this.aimAt = this.now; }
    /** It turns there for so long: a page that opened. */ turns(x, y, s) { this.to = { x, y, till: this.now + s }; }
    get busy() { return this.plan ? 'made up' : this.move?.is ?? (this.spot ? 'shows' : ''); }
    /** How it stands. The body goes first, the hands come after. */
    step(i) { const s = this.stance(i); if (this.behind) { /* his face stays over the edge: down there he looks with his eyes */
        s.down = Math.min(s.down - 0.06, 0.02 - 0.31 * Math.max(0, i.ly) /* as far as the face goes down with a look (face/draw.ts) */); /* a nod is a nod, over the edge too */
        if (this.sits && !this.lazy)
            s.down += 0.24 * this.nod;
        if (!s.free) {
            s.tilt = lim(s.tilt, -0.4, 0.4);
            const look = 0.36 * i.lx;
            s.yaw = (this.bored && !i.talks ? /* his cheek lies in his hand: his eyes go looking, his head stays */ this.leans * (this.sits && !this.lazy ? lim(this.leans * (s.yaw + look * 1.1), -0.38, 0.13) : lim(this.leans * (s.yaw + look * 0.5), -0.2, 0.07)) : lim(s.yaw + look, -0.52, 0.52)) - look; /* both eyes stay whole */
        }
    } this.bows = s.down; return s; }
    bows = 0;
    stance(i) {
        this.acts.step({ t: i.t, dt: i.dt, talks: i.talks, hears: i.hears, thinks: i.thinks, rests: i.rests || (this.lazy && !i.talks), talk: i.talk, mic: this.ears(), points: !!this.spot, busy: !!this.plan || !!this.mirror || this.sits, still: this.still, wx: this.wx, walk: this.stand.walk, page: this.stand.page ?? -1, over: (this.home.y - this.home.r) / this.home.r - 0.06, free: this.stand.free, edge: this.behind ? this.stand.edge : undefined }); // acts
        this.now = i.t;
        const t = i.t;
        this.eased.go(this.bored && !i.talks && this.behind ? 1 : 0, i.dt);
        if (this.stand.edge !== undefined)
            this.onTop.go((this.move && (0, moves_1.moveOf)(this.move.is).legs) || this.plan?.legs ? 1 : 0, i.dt);
        this.walks(i);
        const st = { yaw: 0, down: 0, tilt: 0, up: 0, free: false };
        if (i.rests) {
            this.move = null;
            this.plan = null;
            return st;
        }
        if (this.plan) {
            const P = this.plan, k = t - P.from;
            if (k > P.s) {
                this.plan = null;
                this.puffs = P.s > 2.6 ? t + 0.15 : 0;
            }
            else {
                const n = (P.next = P.at(k));
                if (n.no !== P.step) {
                    P.step = n.no;
                    st.up = n.up * 1.5;
                    if (n.face)
                        this.onface(n.face);
                }
                return { ...st, yaw: n.yaw, down: n.down, tilt: n.tilt, free: true };
            }
        }
        {
            const c = this.mirror;
            if (c && !this.move && !this.spot) {
                const b = (0, copy_1.copied)(c);
                if (this.seen.v < -3.2 && t - this.up > 0.7) {
                    this.up = t;
                    st.up = 0.8;
                }
                return { ...st, yaw: b.yaw, down: b.down, tilt: b.tilt, free: true };
            }
        }
        if (this.move && t - this.move.at > this.move.s)
            this.move = null;
        const m = this.move;
        // to what it shows, and back to him when it talks with him; now and then over there again
        if (this.bored) {
            this.boredom(t);
            const g = this.sigh(t);
            st.tilt = this.leans * ((this.behind ? 0.25 : 0.2) - 0.012 * Math.sin(t * 0.8) + 0.05 * g);
            st.down = 0.06 + 0.12 * g;
            st.yaw = (this.behind ? 0.03 : 0.1) * Math.sin(t * 0.33);
            if (this.sits && !this.lazy) {
                st.down += 0.05 * lim(i.ly, -1, 1) + (this.behind ? 0 : 0.24 * this.nod);
                st.yaw = 0;
                st.tilt -= this.leans * 0.05;
            }
            return st;
        }
        const S0 = this.spot, at = S0 ? { x: S0.x + S0.w / 2, y: S0.y + S0.h / 2 } : this.to && t < this.to.till ? this.to : null;
        if (at) {
            const age = t - this.spotAt, dx = at.x - i.x, dy = at.y - i.y, d = Math.hypot(dx, dy) || 1, there = !S0 ? 1 : age < 1.7 || !i.talks ? 1 : 0.42 + 0.4 * lim(Math.sin(age * 0.9) * 3 - 1.6);
            st.yaw = lim((dx / d) * 0.75 + this.with * (dy > 0 ? 0.08 : 0.42), -0.95, 0.95) * there;
            st.down = lim((dy / d) * 0.62, -0.62, 0.3) * there;
            st.tilt = lim(dx / d, -1, 1) * 0.13 * there;
            if (this.way) { /* his arm goes up beside his face, not before an eye */
                st.yaw = lim((dx / d) * 0.2 - this.with * 0.16, -0.32, 0.32);
                st.tilt = this.with * -0.05;
                st.down = Math.max(st.down, -0.3);
            }
        }
        if (m) {
            const q = (0, moves_1.moveOf)(m.is).do(t - m.at, (t - m.at) / m.s);
            st.yaw += (q.yaw ?? 0) * m.side;
            st.down += (q.down ?? 0) * (/^(?:look|work)$/.test(m.is) && this.stand.page === 1 ? -1 : 1);
            st.tilt += (q.tilt ?? 0) * m.side;
        }
        if (this.puffs && t > this.puffs) {
            this.puffs = 0;
            this.acts.starts('puffs', { sure: true });
        } // acts: that was hard work
        return st;
    }
    /** Where he walks to, and whether he sits: a few steps toward what he shows, now and then one just so. */
    walks(i) {
        const w = this.stand.walk, n = this.plan?.next, S0 = this.spot, c = this.mirror;
        let to = 0;
        if (n)
            to = n.x * w;
        else if (c && !S0)
            to = lim((c.x * i.W * 0.5) / i.r, -w, w);
        else if (S0 && this.finds(i))
            to = lim((this.way.stand - this.home.x) / i.r, -w, w);
        else if (S0)
            to = lim((S0.x + S0.w / 2 - this.home.x) / i.r - (this.from === 'below' ? 0 : this.with * 0.85) /* he stands beside it, so his arm hangs down there and not over his face */, -w, w);
        else if (this.bored && this.behind)
            to = this.leans * Math.min(0.12, w); /* his weight lies on that arm */
        else if (!i.rests && !this.lazy && !i.hears) {
            if (i.t > this.idle.at)
                this.idle = { at: i.t + 5 + Math.random() * 8, x: Math.random() < 0.5 ? 0 : (Math.random() - 0.5) * Math.min(1, 1.6 * w) };
            to = this.idle.x;
        }
        if (!n && !c && !S0 && !i.rests && !this.lazy)
            to = lim(to * 0.5 + this.acts.goes, -w, w); // acts
        if (this.sign && !n && this.sign.s * to > 0.12)
            to = this.sign.s * 0.12;
        const w_ = this.behind, d = to - this.wx, v = n || c ? 5 : 1.7;
        this.wx += lim(d * 6, -v, v) * i.dt;
        const m = this.move;
        this.sit.go(n ? n.low : c && !S0 ? (w_ ? Math.pow(lim(c.low ?? 0), 1.8) /* behind the edge a small dip doesn't hide his mouth */ : lim((c.low ?? 0) * 0.95)) : this.bored && w_ ? 0.03 + 0.02 * Math.sin(i.t * 1.05) + 0.1 * this.sigh(i.t) : this.bored ? 0.2 + 0.05 * Math.sin(i.t * 1.05) + 0.22 * this.sigh(i.t) : i.rests ? (w_ ? 0.2 : 1) : S0 || m ? 0 : w_ ? 0.02 + 0.02 * Math.sin(i.t * 1.35) : 0.05 + 0.05 * Math.sin(i.t * 1.35), i.dt);
    }
    /** The page is under him: what he does at it he does down there. */ toPage(is, q) { if (this.stand.page !== 1 || !/^(?:look|work)$/.test(is))
        return q; const f = (h) => (h ? { ...h, x: (h.x ?? 1) * 0.95, y: 0.12 - (h.y ?? 0) * 0.75, turn: Math.PI - (h.turn ?? 0) } : undefined); return { ...q, l: f(q.l), r: f(q.r) }; }
    /** Goes around once, 0 to 1; -1: not now. */ get round() { const k = (this.now - this.spins) / 1.15; return k >= 0 && k < 1 ? k : -1; }
    draw(i) {
        if (i.on < 0.02) {
            this.hide();
            return;
        }
        const SIZE = HAND * (1 + 0.58 * this.tiny);
        this.limbs.fat = 1 + 0.8 * this.tiny;
        const { t, dt, r } = i, m = this.move, q = m ? this.toPage(m.is, (0, moves_1.moveOf)(m.is).do(t - m.at, (t - m.at) / m.s)) : null, one = m ? (0, moves_1.moveOf)(m.is).one : false, w = this.stand;
        // it talks: a hand goes up a little with a loud word, one, the other, both
        this.loud += (i.talk - this.loud) * Math.min(1, dt * 4);
        const B = this.beat;
        if (this.still)
            this.beatAt = -9;
        else if (i.talks && i.talk > 0.3 && i.talk > this.loud + 0.07 && t - this.beatAt > 0.5 + 0.5 * B.kind) {
            this.beatAt = t;
            const k = Math.random();
            B.kind = Math.random();
            B.l = k < 0.42 ? 0 : 1;
            B.r = k > 0.3 && k < 0.62 ? 0 : 1;
            if (k > 0.9)
                B.l = B.r = 0;
        }
        const hold = i.talks ? lim(1.25 - (t - this.beatAt) * 0.8) : 0;
        const low = lim(this.sit.x, 0, 1.05), N0 = this.plan?.next, edgeY = w.edge === undefined ? 0 : this.home.y + w.edge * this.home.r, floor = w.edge === undefined ? this.home.y + w.floor * this.home.r : edgeY, leans = this.behind;
        this.limbs.show(true);
        this.limbs.edge(this.cut);
        if (w.edge !== undefined && this.onTop.x < 0.04)
            this.limbs.noLegs();
        else
            this.limbs.legs({ t, dt, x: i.x, y: i.y, r, tilt: i.tilt, yaw: this.round >= 0 ? this.round * Math.PI * 2 : i.yaw, on: i.on, floor, leg: (w.floor - 1.07) * this.home.r * 1.08 * this.small, low: w.edge === undefined ? low : low * this.high, l: N0?.fl, r2: N0?.fr, taps: this.bored && !this.halts && Math.sin(t * 0.55) > 0.72 ? 1 : N0 ? 0 : this.acts.foot });
        for (const h of [this.l, this.r]) {
            const s = h.side, N = this.plan?.next, C = N ? null : this.mirror, B0 = !N && this.bored && !i.talks, own = N ? (s === 1 ? N.r : N.l) : C && !m ? (0, copy_1.copied)(C)[s === 1 ? 'r' : 'l'] : (B0 ? (leans ? ELBOW : CHIN)(this.sits && !this.lazy ? 0 : t, -this.leans * i.lx, i.ly)[s === this.leans ? 'l' : 'r'] : undefined), mine = own ?? (q ? (m.side === 1 ? (s === 1 ? q.r : q.l) : s === 1 ? q.l : q.r) : undefined), breath = Math.sin(t * 1.35 + (s > 0 ? 0.6 : 0)) * 0.02, b = (s > 0 ? B.r : B.l) * hold;
            let act = null;
            const arm = this.acts.swing(s);
            const rest = { ...moves_1.LOOSE, x: w.x, y: w.y + breath, turn: 2.62 + 0.05 * Math.sin(t * 0.9 + s), size: 0.86 };
            let p = rest;
            if (i.rests)
                p = { ...rest, y: w.y + 0.06 + breath, size: 0.8 };
            else if (mine)
                p = { ...rest, ...mine, size: mine.size ?? 1 };
            else if (m && !one)
                p = rest;
            else if ((act = this.spot && s === this.with ? null : this.acts.hand(s)))
                p = { ...rest, ...act.p, size: act.p.size ?? 1 }; // acts
            else if (i.talks && b > 0.02)
                p = { ...rest, ...moves_1.SOFT, x: w.x - 0.04 + 0.05 * b, y: w.y - 0.22 * b - 0.1 * i.talk, turn: 2.62 + (0.95 - 2.62) * lim(b * 1.4), size: 0.92 + 0.08 * b, face: b > 0.35 ? 1 : -1 };
            else if (i.hears)
                p = { ...rest, x: w.x - 0.06, turn: 2.3, c: [0.3, 0.36, 0.4, 0.44] };
            p.x += arm.x + (p.x > 0.55 ? 0.22 * this.tiny : 0) /* so big a hand hangs beside his face, not before it */;
            p.y += arm.y; // acts: his arms swing when he walks
            // never on a button: beside the ball it stays above `low`, and inside `far`
            const inBall = Math.hypot(p.x, p.y) < 0.95;
            if (!inBall) {
                p.x = Math.min(p.x, /* up there he's smaller, and has more room beside him */ N && this.onTop.x > 0.5 ? Math.min(1.35, w.far / this.small) : w.far);
                if (p.x > w.gap)
                    p.y = Math.min(p.y, w.low);
            }
            if (leans && !B0 && !act?.holds && p.y > 0.36)
                p = { ...p, y: 0.36 + (p.y - 0.36) * 0.35 }; /* over the edge, not under it */
            // the ball turns, its hands with it: they go around it, and behind
            const go = this.round, turned = Math.abs(i.yaw), a = go >= 0 ? (go < 0.5 ? 2 * go * go : 1 - 2 * (1 - go) * (1 - go)) * Math.PI * 2 : i.yaw * (B0 ? 1 : lim(0.35 + (turned - 0.95) * 0.9, 0.35, 1)), X = s * p.x, z = Math.sin(a) * -X, co = Math.cos(a), ct = Math.cos(i.tilt), sn = Math.sin(i.tilt), px = X * co, py = p.y + (go >= 0 || turned > 1.2 ? -z * 0.1 : 0);
            let x = i.x + (px * ct - py * sn) * r, y = i.y + (py * ct + px * sn) * r, turn = s * p.turn + i.tilt * 0.6, k = 0, size = p.size * (go >= 0 ? 1 - z * 0.12 : 1);
            h.behind(z > 0.3);
            const G = !N && !i.rests && this.grab && this.grab.s === s && t - this.grab.at < 0.4 ? this.grab : null, H2 = this.bar, C2 = !N && !i.rests && this.load && t - this.load.at < 0.4 ? this.load : null, U3 = !N && !i.rests && !H2 && this.sign?.s === s ? this.sign : null, far = !!H2 || !!C2 || !!U3 || !!G || (!N && !!this.spot && s === this.with && !i.rests);
            h.over(far ? this.top : this.host);
            // what it shows: its finger goes to it, touches it, and after a while comes home; the light stays around it
            const S0 = N ? null : this.spot, age = t - this.spotAt;
            if (H2) { /* both hands on the edge he hangs on or stands over: his fingers go over it, away from him */
                x = H2.x + s * H2.half;
                y = H2.y + 0.05 * r;
                turn = Math.atan2(x - i.x, i.y - y);
                p = { ...p, ...moves_1.LOOSE, c: [0.42, 0.44, 0.47, 0.5], face: -1 };
                size = 1.1;
                k = t - this.hung < 0.3 ? 700 : 2600;
            }
            else if (C2) { /* both hands around what he brings, at its sides, a little under its middle */
                const half = Math.min(C2.w / 2, 1.5 * r);
                x = C2.x + s * half;
                y = C2.y + Math.min(C2.h * 0.18, 0.2 * r);
                turn = s * -2.25;
                p = { ...p, ...moves_1.FLAT, face: -1 };
                size = 1.08;
                k = 2400;
            }
            else if (U3) { /* what he holds up: his palm behind its near edge, the thumb over it (the thumb is the card's own, stage.css). Before it's there his hand waits open */
                x = U3.x - s * (U3.shut ? 0.04 : 0.12) * r;
                y = U3.y + 0.02 * r * Math.sin(t * 1.35);
                turn = s * 1.12;
                p = { ...p, ...moves_1.FLAT, face: 1, ...(U3.shut ? {} : { apart: 0.8 }) };
                size = 1.06;
                k = t - U3.at < 0.9 ? 130 : 300;
            }
            else if (G) { /* flat on the page, and it goes with him */
                x = G.x;
                y = G.y;
                turn = s * Math.PI - lim(Math.atan2(G.x - i.x, G.y - i.y) * 0.6, -0.6, 0.6);
                p = { ...p, ...moves_1.FLAT, face: -1 };
                size = 1.04;
                k = 900;
            }
            else if (S0 && s === this.with && !i.rests) {
                const tap = t - this.tapAt, press = push(tap), stay = this.tours || leans /* behind the screen: as long as the light is on it, the finger touches it; from afar it aimed past it (EYES, Dec 29) */ || age < 9 || tap < 1.2, U = SIZE * r * 1.02, reach = U * (0.98 + 0.05 * Math.sin(t * 5) * (age > 0.7 ? 1 : 0));
                if (stay && this.way) { /* small, under his Kleegr: way.ts found it */
                    const q1 = this.way, d1 = press * Math.min(16, U * 0.4);
                    turn = q1.turn;
                    x = q1.hand.x + Math.sin(turn) * d1;
                    y = q1.hand.y - Math.cos(turn) * d1 - U * 0.03 * Math.sin(t * 5);
                    p = { ...p, ...moves_1.POINT, size: 1.02 };
                    size = 1.02 - 0.09 * press;
                    k = tap < 0.6 ? 1500 : t - this.aimAt < 0.5 ? 620 : t - this.glides < 0.25 && age > 0.35 ? 520 : 110;
                }
                else if (stay) {
                    let tx, ty, a0;
                    if (this.from === 'right') {
                        tx = Math.min(S0.x + S0.w + 3 - press * Math.min(26, S0.w * 0.3), i.W - U * 1.6);
                        ty = S0.y + S0.h / 2;
                        a0 = S0.y + S0.h / 2 > this.home.y ? -1.82 : -1.32;
                    }
                    else {
                        const wide = S0.w > U * 7;
                        tx = lim(wide ? S0.x + S0.w * (i.x < S0.x + S0.w / 2 ? 0.4 : 0.6) : S0.x + S0.w / 2, U, i.W - U);
                        if (this.from === 'above') {
                            ty = S0.y - 3 + press * Math.min(22, S0.h * 0.6);
                            const high = leans && ty < edgeY + U * 1.7; /* no room for his hand beside it at the edge of the glass: then from his own side */ /** So much of the glass his whole hand takes beside its finger. */
                            const O = U * 1.68, free = s > 0 && w.signs ? /* between him and his two signs, not half under them (TESTING 133, Dec 29) */ Math.min(i.W - O, this.home.x + w.signs.x * this.home.r - U * 1.75) : i.W - O, room = s > 0 ? free >= S0.x + Math.min(S0.w * 0.3, U * 0.4) : O <= S0.x + S0.w - Math.min(S0.w * 0.3, U * 0.4);
                            if (high)
                                tx = room ? lim(S0.x + S0.w * (0.5 + s * 0.38), O, free) : S0.x + S0.w * (0.5 - s * 0.3);
                            a0 = high ? /* high on the page, right under his face: the hand comes in from the side, never over his mouth */ s * (Math.PI + (room ? 1.25 : -0.75)) : s * Math.PI - lim(Math.atan2(tx - i.x, ty - i.y) * 0.6, -0.6, 0.6);
                        }
                        else {
                            ty = S0.y + S0.h + 3 - press * Math.min(22, S0.h * 0.6);
                            a0 = lim(Math.atan2(tx - i.x, i.y - ty) * 0.6, -0.6, 0.6);
                        }
                        /* a small thing right under the edge of the glass, or so far out that his hand has no room over it: his hand lies beside it, on his own side, and the finger touches its near edge. Else the hand covered the very button, or the tip ended 55 px before it (EYES on the live page, Dec 29, 12:05 AM) */ const c0 = S0.x + S0.w / 2;
                        if (this.from === 'above' && S0.w < Math.max(U * 3.4, i.W * 0.16) && (s > 0 ? S0.x > U * 1.5 : S0.x + S0.w < i.W - U * 1.5) && ((leans && ty < edgeY + U * 1.7) || c0 < U || c0 > i.W - U)) {
                            const off = S0.w < U * 0.6 ? 7 : 1;
                            tx = (s > 0 ? S0.x - off : S0.x + S0.w + off) + s * press * Math.min(14, S0.w * 0.3);
                            ty = S0.y + S0.h / 2;
                            a0 = s * 1.95;
                        }
                    }
                    turn = a0; /* the tip of its finger lies there, not the middle of its hand */
                    x = tx - Math.sin(a0) * reach + 0.315 * U * s * Math.cos(a0);
                    y = ty + Math.cos(a0) * reach + 0.315 * U * s * Math.sin(a0);
                    p = { ...p, ...moves_1.POINT, size: 1.02 };
                    size = 1.02 - 0.09 * press;
                    k = tap < 0.6 ? 1500 : t - this.aimAt < 0.5 ? 620 : 72;
                }
                else {
                    const dx = S0.x + S0.w / 2 - i.x, dy = S0.y + S0.h / 2 - i.y, under = dy > 0, a1 = Math.atan2(dx, -dy), a0 = under && a1 * s < 0 ? a1 + s * Math.PI * 2 : a1, up = i.talks ? 0.35 + 0.65 * lim(Math.sin(age * 0.9) * 3 - 1.2) : 1;
                    p = { ...p, ...moves_1.POINT };
                    const X2 = under ? s * 0.98 : lim(Math.sin(a0) * 1.12 + s * 0.35, -w.far, w.far), Y2 = under ? 0.55 : Math.min(-Math.cos(a0) * 1.0, w.low);
                    x = i.x + (s * p.x * (1 - up) + X2 * up) * r;
                    y = i.y + (w.y * (1 - up) + Y2 * up) * r;
                    let aim = a0;
                    if (under) { /* from where his hand is, not from his middle: else the finger points past it */
                        aim = Math.atan2(S0.x + S0.w / 2 - x, y - S0.y - S0.h / 2);
                        if (aim * s < 0)
                            aim += s * Math.PI * 2;
                    }
                    turn = up > 0.5 ? aim : s * 2.3;
                    if (up <= 0.5)
                        p = { ...p, ...moves_1.LOOSE };
                    size = 0.98;
                }
            }
            // no hand lower than his own feet, so none on a button under him
            if (!k && !leans)
                y = Math.min(y, floor - SIZE * r * 0.62);
            if (B0 && leans && s === this.leans) { /* the hand his cheek lies in goes by where his mouth really is (face/draw.ts), never by a place on the ball: its palm beside the corner of his mouth and under his cheek, its fingers up the cheek and under his eye. Fixed numbers laid it over his mouth whenever he looked that way (on the live page, Dec 29, 1:10 AM) */
                const { zoom: z1, side } = this.lips(), A = s * (side + i.lx * 0.36 + i.yaw), B1 = 0.33 + i.ly * 0.31 + this.bows - Math.max(0, z1 - 1) * 0.62, hx = Math.sin(A) * Math.cos(B1) * z1 + CHEEK.x + 0.11 * z1, hy = Math.sin(B1) * z1 + CHEEK.y;
                x = i.x + s * (hx * ct - hy * Math.abs(sn)) * r;
                y = i.y + (hy * ct + hx * Math.abs(sn)) * r;
                turn = s * CHEEK.turn + i.tilt;
                if (this.sits && !this.lazy)
                    y = Math.min(y, edgeY - 0.36 * r); /* he nods into his hand, the hand stays off his Kleegr */
            }
            const lies = B0 && leans && s !== this.leans;
            const lets = this.sits && !this.lazy;
            if (lies) {
                x = i.x + s * 0.35 * r;
                y = edgeY - (lets ? 0.2 : 0.02) * r; /* the man plays: not a hair of his arm over Kleegr's upper line */
                turn = s * -1.52;
            }
            if (leans && !k && !lies) { /* nothing of Kleegr lies under his hands: at rest they lie on the edge, fingers inwards, and in a talk they stay over it (VISION, Dec 29); only what he does with it himself reaches down */
                const on = !own && !m && !act && !i.rests && !(i.talks && b > 0.02);
                if (on) {
                    x = i.x + s * 0.74 * r;
                    turn = s * -1.62;
                }
                y = Math.min(y, edgeY - (h.behindHim ? 0.5 : act || mine ? -0.12 : on ? 0.4 : 0.5 + 0.42 * Math.max(0, -Math.cos(turn))) * SIZE * r);
            }
            if (w.edge !== undefined && !k)
                y = Math.max(y, this.home.y - this.home.r * 0.74); // acts: no hand on the words over him
            if (w.signs && !k && this.onTop.x < 0.04) {
                const H = this.home, half = 0.35 * H.r;
                if (y + half > H.y + w.signs.y0 * H.r && y - half < H.y + w.signs.y1 * H.r)
                    x = Math.min(x, H.x + w.signs.x * H.r - half);
            }
            if (turned > 1 && !k)
                k = 420;
            if (!h.born) {
                h.born = true;
                h.x.set(x);
                h.y.set(y);
                h.turn.set(turn);
            }
            const fast = mine || act?.quick ? 1 : 0, soft = k || (act?.holds ? 1800 : 0) || (C && !m ? 58 /* the camera sees him only about six times a second: he glides from one to the next */ : 95 + 60 * fast);
            h.x.go(x, dt, soft);
            h.y.go(y, dt, soft);
            if (this.spot && s === this.with && !C2 && !G && !H2 && !U3)
                this.off = Math.hypot(h.x.x - x, h.y.x - y);
            h.turn.go(turn, dt, fast ? 170 : 95);
            h.size.go(size, dt);
            for (let j = 0; j < 4; j++)
                h.c[j].go(p.c[j], dt);
            h.apart.go(p.apart, dt);
            h.out.go(p.out, dt);
            h.bent.go(p.bent, dt);
            h.face.go(p.face, dt);
            h.draw(SIZE * r, i.on, i.px, h.turn.x);
            if (U3)
                this.onheld?.(h.x.x + s * (U3.shut ? 0.04 : 0.12) * r, h.y.x);
            {
                const up1 = !!this.way && far, zs = Math.sin(a) * -s * 0.86, sx = up1 ? s * 0.96 : s * 0.88 * co, sy = 0.1, U = SIZE * r * h.size.x * 0.4;
                const sh1 = { x: i.x + (sx * ct - sy * sn) * r, y: i.y + (sy * ct + sx * sn) * r };
                this.limbs.arm(s, sh1, { x: h.x.x - Math.sin(h.turn.x) * U, y: h.y.x + Math.cos(h.turn.x) * U }, r, z > 0.3 || zs > 0.45 || (leans && this.acts.now.y < -0.2) /* acts: he's down there, and so are his arms */, i.on, 1, B0 && leans ? { x: i.x + s * (lies ? 0.86 : 0.62) * r, y: edgeY - (lets ? 0.24 : lies ? -0.02 : 0.03) * r } : B0 ? { x: i.x + (s * (s === this.leans ? 0.5 : 0.62) * ct - 0.9 * sn) * r, y: i.y + (0.9 * ct + s * (s === this.leans ? 0.5 : 0.62) * sn) * r } : undefined, far, far && !G && !H2 && !U3 ? this.elbow(sh1, { x: h.x.x, y: h.y.x }, r, dt) : undefined);
            }
        }
    }
    hide() { this.l.hide(); this.r.hide(); this.limbs.show(false); }
}
exports.Body = Body;

},
"src/body/hand.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hand = hand;
const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
/** Where the fingers grow, how long, how thick. */ const ROOT = [[-0.315, -0.3], [-0.108, -0.36], [0.108, -0.345], [0.305, -0.26]], LONG = [0.62, 0.7, 0.64, 0.5], FAT = [0.205, 0.21, 0.205, 0.185], TH = 0.215;
/** Around all of it one fine line, so it stands clear on a white page; between the fingers only a soft fold. */ const RIM = '#7257d8', FOLD = '#c3b6f3';
/** The joints of a finger, seen from in front: a bent one gets shorter, then comes back over the palm. */
function joints(i, s) {
    const b = lim(s.c[i], -0.1, 1), a = (i - 1.45) * 0.2 * s.apart, [x, y] = ROOT[i], L = LONG[i], q = [], parts = [0.46, 0.3, 0.24], turn = [1.45, 1.75, 0.9];
    let X = x, Y = y, w = 0;
    q.push(X, Y);
    for (let k = 0; k < 3; k++) {
        w += b * turn[k];
        const d = Math.cos(w) * L * parts[k], side = Math.sin(a);
        X += side * d;
        Y -= Math.cos(a) * d;
        q.push(X, Y);
    }
    return q;
}
function thumb(s) { const a = -(0.12 + 1.42 * lim(s.out, 0, 1.15)), x = -0.3, y = 0.14, L1 = 0.27, L2 = 0.29, b = lim(s.bent) * 2.1, X = x + Math.sin(a) * L1, Y = y - Math.cos(a) * L1; return [x + 0.08, y + 0.05, X, Y, X + Math.sin(a + b) * L2, Y - Math.cos(a + b) * L2]; }
function path(c, q, n = q.length) { c.beginPath(); c.moveTo(q[0], q[1]); if (n >= 8) {
    c.lineTo((q[0] + q[2]) / 2, (q[1] + q[3]) / 2);
    c.quadraticCurveTo(q[2], q[3], (q[2] + q[4]) / 2, (q[3] + q[5]) / 2);
    c.quadraticCurveTo(q[4], q[5], q[6], q[7]);
}
else
    for (let i = 2; i < n; i += 2)
        c.lineTo(q[i], q[i + 1]); }
function palm(c) { c.beginPath(); c.moveTo(-0.36, -0.3); c.bezierCurveTo(-0.3, -0.42, 0.28, -0.44, 0.39, -0.25); c.bezierCurveTo(0.45, 0.02, 0.4, 0.24, 0.26, 0.36); c.bezierCurveTo(0.12, 0.45, -0.14, 0.45, -0.27, 0.34); c.bezierCurveTo(-0.42, 0.2, -0.43, -0.12, -0.36, -0.3); c.closePath(); }
/** Its middle stands at x, y of this canvas. */
function hand(c, h) {
    if (h.on < 0.02 || h.size < 2)
        return;
    const s = h.size * (0.5 + 0.5 * h.on), wide = Math.sign(h.face || 1) * Math.max(0.42, Math.abs(h.face)), back = h.face < 0, line = Math.min(0.06, Math.max(0.034, 1.15 / s)), F = [0, 1, 2, 3].map((i) => joints(i, h)), T = thumb(h);
    c.save();
    c.translate(h.x, h.y);
    c.rotate(h.turn);
    c.scale(s * h.side * Math.abs(wide), s);
    c.lineCap = c.lineJoin = 'round';
    c.globalAlpha = h.on;
    const g = c.createLinearGradient(-0.2, -1, 0.25, 0.5);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.5, '#faf8ff');
    g.addColorStop(1, '#d5caff');
    const stroke = (q, w, ink, n) => { path(c, q, n); c.lineWidth = w; c.strokeStyle = ink; c.stroke(); };
    // a soft dark light behind all of it, so that it stands clear on a page and in front of the ball
    c.globalAlpha = h.on * 0.1;
    for (const q of F)
        stroke(q, 0.36, '#2b1290');
    stroke(T, 0.36, '#2b1290');
    palm(c);
    c.lineWidth = 0.16;
    c.strokeStyle = '#2b1290';
    c.stroke();
    c.globalAlpha = h.on;
    const under = [0, 1, 2, 3].filter((i) => back || h.c[i] < 0.62), over = [0, 1, 2, 3].filter((i) => !back && h.c[i] >= 0.62), cuff = 0.25 / (0.35 + 0.65 * Math.abs(wide));
    // the cuff: the glove ends there and his arm begins
    const band = (y, a, b, ink, w) => { c.beginPath(); c.moveTo(-b, y); c.quadraticCurveTo(0, y + a, b, y); c.lineWidth = w; c.strokeStyle = ink; c.stroke(); };
    band(0.47, 0.05, cuff, RIM, 0.2 + line * 2);
    // the outline of the whole hand first, then everything white over it
    for (const i of under)
        stroke(F[i], FAT[i] + line * 2, RIM);
    stroke(T, TH + line * 2, RIM);
    palm(c);
    c.lineWidth = line * 2;
    c.strokeStyle = RIM;
    c.stroke();
    const shade = c.createLinearGradient(-cuff, 0, cuff, 0);
    shade.addColorStop(0, '#ffffff');
    shade.addColorStop(1, '#c9bdf8');
    band(0.47, 0.05, cuff, shade, 0.2);
    const lay = (q, w) => { stroke(q, w + line * 1.1, FOLD); stroke(q, w, g); };
    if (back)
        lay(T, TH);
    for (const i of [3, 2, 1, 0])
        if (under.includes(i))
            stroke(F[i], FAT[i], g);
    // the folds between fingers that lie side by side: a hair of shade along one side of each, never into the palm
    c.lineCap = 'butt';
    for (const i of [1, 2, 3])
        if (under.includes(i) && under.includes(i - 1)) {
            const q = F[i], p2 = F[i - 1];
            c.beginPath();
            for (let k = 0; k < 3; k++) {
                const x = (q[k * 2] + p2[k * 2]) / 2, y = (q[k * 2 + 1] + p2[k * 2 + 1]) / 2;
                k ? c.lineTo(x, y) : c.moveTo(x, y);
            }
            if (Math.hypot(q[4] - p2[4], q[5] - p2[5]) < (FAT[i] + FAT[i - 1]) / 2 + line * 2) {
                c.lineWidth = line * 1.15;
                c.strokeStyle = FOLD;
                c.stroke();
            }
        }
    c.lineCap = 'round';
    palm(c);
    c.fillStyle = g;
    c.fill();
    for (const i of [3, 2, 1, 0])
        if (over.includes(i))
            lay(F[i], FAT[i]);
    if (!back) {
        lay(T, TH);
        c.beginPath();
        c.arc(T[0] + 0.05, T[1] + 0.03, TH * 0.66, 0, 7);
        c.fillStyle = g;
        c.fill();
    }
    c.restore();
}

},
"src/body/copy.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.copied = copied;
/** HE FOLLOWS HIS MOVEMENTS (Chaim, Dec 28, 9:25 PM). Where the man's head and hands are (CAMERA works it out on the device, no picture leaves it), as positions for the round little one. All as in a mirror: his arm at our left is `l`. */
const moves_1 = req("src/body/moves.ts");
const lim = (x, a, b) => (x < a ? a : x > b ? b : x), n = (x, or = 0) => (typeof x === 'number' && Number.isFinite(x) ? x : or), ease = (x) => { const k = lim(x, 0, 1); return k * k * (3 - 2 * k); };
const two = { c: [0, 0, 1, 1], apart: 1.5, out: 0.35, bent: 0.75, face: 1 }, horns = { c: [0, 1, 1, 0], apart: 0.9, out: 1, bent: 0, face: 1 };
const IS = { Open_Palm: moves_1.OPEN, Closed_Fist: moves_1.FIST, Pointing_Up: moves_1.POINT, Thumb_Up: moves_1.THUMB, Thumb_Down: moves_1.THUMB, Victory: two, ILoveYou: horns };
/** A person's arms are long and his head is small; here the head is all of him. So a hand beside his shoulder stands beside the ball, one over his head over the ball. */
function hand(h, s) {
    if (!h || !Number.isFinite(h.x) || !Number.isFinite(h.y))
        return undefined;
    const up = 1 - ease((h.y - 1.2) / 1.5), f = IS[h.is ?? ''] ?? (up > 0.4 ? moves_1.SOFT : moves_1.LOOSE), c = h.curl?.length === 4 && h.curl.every(Number.isFinite) ? h.curl.map((x) => lim(x, 0, 1)) : f.c, out = s * h.x;
    // a hand before his face lies before the face, one beside him never inside the ball
    let x = lim(out * 0.62, -0.7, 1.62);
    const y = lim(-0.1 + h.y * 0.5, -1.55, 0.98);
    if (out > 0.75)
        x = Math.max(x, Math.sqrt(Math.max(0, 1 - y * y)) * 0.98);
    return { ...f, c: [...c], x, y, turn: h.is === 'Thumb_Down' ? 3.1 : 2.6 * (1 - up) + lim(out * 0.12, -0.3, 0.6) * up, size: 1, abs: true };
}
function copied(p) { return { yaw: lim(n(p.turn) * 1.1, -0.95, 0.95), down: lim(n(p.nod) * 0.9, -0.5, 0.35), tilt: lim(n(p.tilt) * 1.2, -0.7, 0.7), l: hand(p.l, -1), r: hand(p.r, 1) }; }

},
"src/body/limbs.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Limbs = void 0;
/**
 * HIS ARMS AND LEGS (Chaim, Dec 28, 8:14 PM: "add to him hands and legs so it makes him a little bit more characteristic"). Soft round tubes in the ball's own violet, white shoes like his hands. The arm goes from his shoulder to wherever his hand is, however far; the feet stand on the floor and take steps by themselves when he moves over them, so any movement somebody makes up walks right.
 * Plain SVG lines, one sheet behind him and one in front: nothing to paint anew that doesn't move.
 */
const NS = 'http://www.w3.org/2000/svg', lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), f1 = (x) => (Math.round(x * 10) / 10).toString();
const set = (e, a) => { for (const k in a) {
    const v = String(a[k]);
    if (e.getAttribute(k) !== v)
        e.setAttribute(k, v);
} };
const sheet = (host, z) => { const s = document.createElementNS(NS, 'svg'); set(s, { 'aria-hidden': 'true', width: '100%', height: '100%' }); s.style.cssText = `position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:${z}`; host.append(s); return s; };
/* WHAT HE IS MADE OF (Chaim, Dec 28, 9:26 PM: "more attractive"): arms and legs of the same polished glass as the ball, round by four strokes laid over each other toward the lamp at the upper left, no drawn outline. Where a limb begins it has the ball's own color and melts into it. Only plain gradients: no filter, no shadow, nothing a tablet has to blur. */
const mk = (tag, a = {}) => { const e = document.createElementNS(NS, tag); set(e, a); return e; };
let ids = 0;
const fades = (up, tag, stops, a = {}) => { const id = `klg${++ids}`, e = mk(tag, { id, ...a }); for (const [at, color, k] of stops)
    e.append(mk('stop', { offset: at, 'stop-color': color, 'stop-opacity': k ?? 1 })); up.append(e); return { e, url: `url(#${id})` }; };
/** Over his body, into the light: how far, how wide, in parts of the limb. */ const LAYERS = [[0, 1], [0.07, 0.8], [0.15, 0.46], [0.235, 0.13]];
const COATS = {
    arm: [[[0.05, '#4f63ea', 0], [0.17, '#5250e6', 0.22], [0.26, '#5042de', 0.85], [0.31, '#4f3cda'], [1, '#4a2bc9']], [[0.05, '#6f86ff', 0], [0.17, '#7372fd', 0.3], [0.27, '#775df7'], [1, '#7a4cf2']], [[0.14, '#a5a8ff', 0], [0.36, '#9a86ff', 0.9], [1, '#a07dff']], [[0.2, '#fff', 0], [0.46, '#fff', 0.7], [1, '#fff', 0.78]]],
    leg: [[[0, '#2c4fd0'], [0.45, '#4a38d6'], [1, '#4a2bc9']], [[0, '#3560de'], [0.5, '#6a50f0'], [1, '#7a4cf2']], [[0, '#4377ea', 0.4], [0.55, '#907cff', 0.9], [1, '#a07dff']], [[0.3, '#fff', 0], [0.6, '#fff', 0.75], [1, '#fff', 0.85]]],
};
/** One arm or leg. */
class Tube {
    g = mk('g');
    l = [];
    c = [];
    at = null;
    constructor(kind) { const defs = mk('defs'); this.g.append(defs); for (const coat of COATS[kind]) {
        const f = fades(defs, 'radialGradient', coat, { gradientUnits: 'userSpaceOnUse' }), p = mk('path', { fill: 'none', stroke: f.url, 'stroke-linecap': 'round' });
        this.c.push(f.e);
        this.l.push(p);
        this.g.append(p);
    } }
    hide() { set(this.g, { opacity: '0' }); }
    draw(on, a, q, b, w, k) {
        if (this.at !== on) {
            on.prepend(this.g);
            this.at = on;
        }
        const R = w * 4.2;
        for (let i = 0; i < 4; i++) {
            const [o, W] = LAYERS[i], x = -o * w * 0.8, y = -o * w * 0.7;
            set(this.c[i], { cx: f1(a.x), cy: f1(a.y), r: f1(R) });
            set(this.l[i], { d: `M${f1(a.x + x)} ${f1(a.y + y)}Q${f1(q.x + x)} ${f1(q.y + y)} ${f1(b.x + x)} ${f1(b.y + y)}`, 'stroke-width': f1(W * w * 1.14) });
        }
        set(this.g, { opacity: k.toFixed(2) });
    }
}
/** The arm drawn out (Chaim, 8:22 PM: "almost like a telescopic stick"): four pieces, each one sliding out of the thicker one before it, a white ring at every end. They come out one after the other. */
class Stick {
    g = mk('g');
    l = [];
    at = null;
    on = false;
    c = [];
    elbow = [mk('circle', { fill: '#5a34d6' }), mk('circle', { fill: '#8f6bf8' }), mk('circle', { fill: '#fff', opacity: 0.75 })];
    constructor() { const defs = mk('defs'); this.g.append(defs); for (let i = 0; i < 4; i++)
        this.l.push(['#4c2dcc', '#7a50f4', '#a88cff', '#8d79e2', '#f6f3ff'].map((c, k) => mk('path', { fill: 'none', stroke: c, 'stroke-linecap': k === 2 || (i === 0 && k < 2) ? 'round' : 'butt' }))); for (const q of [...this.l].reverse())
        this.g.append(...q); for (let k = 0; k < 3; k++) {
        const f = fades(defs, 'radialGradient', COATS.arm[k], { gradientUnits: 'userSpaceOnUse' });
        this.c.push(f.e);
        set(this.l[0][k], { stroke: f.url });
    } this.g.append(...this.elbow); }
    hide() { if (this.on) {
        this.on = false;
        set(this.g, { opacity: '0' });
    } }
    draw(on, a, b, w, least, k, bend) {
        if (this.at !== on) {
            on.prepend(this.g);
            this.at = on;
        }
        this.on = true;
        set(this.g, { opacity: k.toFixed(2) });
        for (const e of this.c)
            set(e, { cx: f1(a.x), cy: f1(a.y), r: f1(w * 4.2) });
        for (const [n, e] of this.elbow.entries())
            set(e, bend ? { cx: f1(bend.x - n * w * 0.12), cy: f1(bend.y - n * w * 0.12), r: f1(w * [0.78, 0.58, 0.17][n]), visibility: 'visible' } : { visibility: 'hidden' });
        const A0 = a;
        if (bend) { /* the first piece ends at the elbow, the other three go on from there */
            const q = this.l[0], ex = bend.x - A0.x, ey = bend.y - A0.y, el = Math.hypot(ex, ey) || 1, W = w * 1.14, path = (o) => `M${f1(A0.x - (ey / el) * o)} ${f1(A0.y + (ex / el) * o)}L${f1(bend.x - (ey / el) * o)} ${f1(bend.y + (ex / el) * o)}`;
            set(q[0], { d: path(0), 'stroke-width': f1(W) });
            set(q[1], { d: path(W * 0.08), 'stroke-width': f1(W * 0.78) });
            set(q[2], { d: path(W * 0.2), 'stroke-width': f1(W * 0.26) });
            set(q[3], { opacity: 0 });
            set(q[4], { opacity: 0 });
            a = bend;
        }
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, first = bend ? 0 : Math.min(d, least), rest = (d - first) / 3, side = -uy * -0.6 + ux * -0.8 > 0 ? 1 : -1, at = (s, o = 0) => `${f1(a.x + ux * s - uy * o * side)} ${f1(a.y + uy * s + ux * o * side)}`;
        for (let i = bend ? 1 : 0; i < 4; i++) {
            const from = i ? first + rest * (i - 1) - w * 0.4 : 0, to = i ? first + rest * i : first, W = w * [1.14, 0.92, 0.74, 0.58][i], q = this.l[i], path = (o, cut = 0) => `M${at(from + cut, o)}L${at(to - cut, o)}`;
            set(q[0], { d: path(0), 'stroke-width': f1(W) });
            set(q[1], { d: path(W * 0.08), 'stroke-width': f1(W * 0.78) });
            set(q[2], { d: path(W * 0.2, W * 0.4), 'stroke-width': f1(W * 0.26) });
            const e = i < 3 ? 1 : 0;
            set(q[3], { d: `M${at(to - W * 0.42)}L${at(to + W * 0.1)}`, 'stroke-width': f1(W * 1.3), opacity: e });
            set(q[4], { d: `M${at(to - W * 0.34)}L${at(to + W * 0.02)}`, 'stroke-width': f1(W * 1.2), opacity: e });
        }
    }
}
/** One shoe. Its ankle is 0,0; from in front (0) it's round, from the side (±1) long, `sole` 1: he sits and one sees it from below. White leather, a toe cap, a violet sole and collar. */
class Shoe {
    g = mk('g');
    a;
    b;
    c;
    e;
    h;
    s;
    at = null;
    constructor() {
        const defs = mk('defs'), up = fades(defs, 'linearGradient', [[0, '#ffffff'], [0.55, '#fbf9ff'], [1, '#cdc0fa']], { x1: 0.3, y1: 0, x2: 0.7, y2: 1 }), low = fades(defs, 'linearGradient', [[0, '#9a7bff'], [1, '#5a33dc']], { x1: 0, y1: 0, x2: 0, y2: 1 }), ring = fades(defs, 'linearGradient', [[0, '#a98fff'], [1, '#5b36dd']], { x1: 0, y1: 0, x2: 1, y2: 0.4 });
        this.g.append(defs);
        this.c = mk('path', { fill: ring.url });
        this.a = mk('path', { fill: up.url, stroke: '#7f69e0', 'stroke-linejoin': 'round' });
        this.e = mk('path', { fill: 'none', stroke: '#b4a4f2', 'stroke-linecap': 'round' });
        this.s = mk('path', { fill: 'none', stroke: '#7d59f0', 'stroke-linecap': 'round' });
        this.h = mk('path', { fill: 'none', stroke: '#fff', 'stroke-linecap': 'round' });
        this.b = mk('path', { fill: low.url });
        this.g.append(this.c, this.a, this.e, this.h, this.s, this.b);
    }
    hide() { set(this.g, { opacity: '0' }); }
    draw(on, at, s, turn, side, sole, k) {
        if (this.at !== on) {
            on.append(this.g);
            this.at = on;
        }
        const w = 0.2 + 0.055 * Math.abs(side), x = side * 0.1, h = 0.15 + sole * 0.12, t = -0.06 - sole * 0.1, n = (v) => f1(v * s), l = x - w, r = x + w, sits = sole > 0.5, low = 0.09 * sole;
        set(this.a, { d: `M${n(l)} ${n(h - low)}C${n(l - 0.02)} ${n(t + 0.03 - 0.03 * side)} ${n(-0.09 + x * 0.3)} ${n(t)} ${n(x * 0.5)} ${n(t)}C${n(0.09 + x * 0.3)} ${n(t)} ${n(r + 0.02)} ${n(t + 0.03 + 0.03 * side)} ${n(r)} ${n(h - low)}Q${n(r)} ${n(h)} ${n(r - low)} ${n(h)}H${n(l + low)}Q${n(l)} ${n(h)} ${n(l)} ${n(h - low)}Z`, 'stroke-width': f1(Math.max(0.9, s * 0.014)) });
        // the collar around his ankle, behind the leather
        set(this.c, { d: `M${n(x * 0.45 - 0.088)} ${n(t - 0.018)}Q${n(x * 0.45)} ${n(t - 0.05)} ${n(x * 0.45 + 0.088)} ${n(t - 0.018)}V${n(t + 0.05)}H${n(x * 0.45 - 0.088)}Z`, opacity: sits ? 0 : 1 });
        // the toe cap, the laces over it, one glint on the leather
        const e0 = l + 0.012, e1 = r - 0.012, ey = h - 0.03, X = x * 0.62;
        set(this.e, { d: `M${n(e0)} ${n(ey)}C${n(e0 + 0.09)} ${n(h - 0.1)} ${n(e1 - 0.09)} ${n(h - 0.1)} ${n(e1)} ${n(ey)}`, 'stroke-width': f1(Math.max(0.8, s * 0.01)), opacity: sits ? 0 : 1 });
        set(this.s, { d: `M${n(X - 0.034)} ${n(t + 0.05)}H${n(X + 0.034)}M${n(X * 1.15 - 0.046)} ${n(t + 0.09)}H${n(X * 1.15 + 0.046)}`, 'stroke-width': f1(s * 0.02), opacity: sits ? 0 : 1 });
        set(this.h, { d: `M${n(l + 0.055)} ${n(h - 0.085)}Q${n(l + 0.075)} ${n(t + 0.075)} ${n(x * 0.5 - 0.075)} ${n(t + 0.045)}`, 'stroke-width': f1(s * 0.018), opacity: sits ? 0 : 0.95 });
        const y = h - 0.02, u = sits ? { a: t + 0.07, b: h - 0.04 } : { a: y, b: y + 0.058 }, m = sits ? 0.06 : -0.012;
        set(this.b, { d: `M${n(l + m + 0.03)} ${n(u.a)}H${n(r - m - 0.03)}Q${n(r - m)} ${n(u.a)} ${n(r - m)} ${n((u.a + u.b) / 2)}Q${n(r - m)} ${n(u.b)} ${n(r - m - 0.04)} ${n(u.b)}H${n(l + m + 0.04)}Q${n(l + m)} ${n(u.b)} ${n(l + m)} ${n((u.a + u.b) / 2)}Q${n(l + m)} ${n(u.a)} ${n(l + m + 0.03)} ${n(u.a)}Z` });
        set(this.g, { transform: `translate(${f1(at.x)} ${f1(at.y)}) rotate(${f1((turn * 180) / Math.PI)})`, opacity: k.toFixed(2) });
    }
}
/** What he throws on the floor: a wide soft one under himself, a small dark one under each foot. They go with him, and get smaller and paler when he or a foot goes up. */
class Shade {
    e;
    constructor(on) { const g = mk('g'), defs = mk('defs'), wide = fades(defs, 'radialGradient', [[0, '#3a1aa6', 0.34], [0.5, '#4a2ab8', 0.16], [1, '#5b34c8', 0]]), foot = fades(defs, 'radialGradient', [[0, '#26107a', 0.55], [0.55, '#2f1690', 0.3], [1, '#3a1aa6', 0]]); g.append(defs); this.e = [wide, foot, foot].map((f) => mk('ellipse', { fill: f.url })); g.append(...this.e); on.prepend(g); }
    hide() { for (const e of this.e)
        set(e, { opacity: '0' }); }
    draw(i, x, y, rx, ry, k) { set(this.e[i], { cx: f1(x), cy: f1(y), rx: f1(rx), ry: f1(ry), opacity: k.toFixed(2) }); }
}
class Foot {
    side;
    x = 0;
    y = 0;
    turn = 0;
    from = 0;
    to = 0;
    go = -1;
    lift = 0;
    born = false;
    tube = new Tube('leg');
    shoe = new Shoe();
    constructor(side) {
        this.side = side;
    }
}
class Limbs {
    back;
    front;
    arms = { l: new Tube('arm'), r: new Tube('arm') };
    sticks = { l: new Stick(), r: new Stick() };
    feet = [new Foot(-1), new Foot(1)];
    shown = true;
    lastX = 0;
    vx = 0;
    shade;
    /** Over the buttons. */ high;
    constructor(host, top = host) { this.high = sheet(top, 1); this.back = sheet(host, -1); this.front = sheet(host, 1); this.ground = sheet(host, -2); this.shade = new Shade(this.ground); }
    ground;
    /** He stands behind something: what's behind him and his legs end at its upper edge, in pixels of the glass. null: nothing before him. */ cut = '';
    edge(y) { const c = y === null ? '' : `inset(-9999px -9999px calc(100% - ${f1(y)}px) -9999px)`; if (c === this.cut)
        return; this.cut = c; for (const s of [this.back, this.ground])
        s.style.clipPath = c; }
    /** No legs to be seen, no shadow. */ noLegs() { this.anew(); this.shade.hide(); for (const f of this.feet) {
        f.tube.hide();
        f.shoe.hide();
    } }
    /** How much thicker his arms are on him when he is small. */ fat = 1;
    anew() { for (const f of this.feet)
        f.born = false; }
    show(on) { if (on === this.shown)
        return; this.shown = on; this.back.style.display = this.front.style.display = this.high.style.display = on ? '' : 'none'; if (!on)
        this.anew(); }
    /** From his shoulder to the wrist of that hand. */
    arm(side, shoulder, wrist, r, behind, on, /** Which way his elbow goes: 1 out and down, -1 up. */ way = 1, /** The elbow itself, when it rests on something. */ elbow, /** It points: over the buttons, not behind them. */ points = false, /** Drawn out, it has an elbow there (way.ts). */ bend) {
        const f = this.fat;
        if (elbow) {
            const n = side === 1 ? 'r' : 'l';
            this.sticks[n].hide();
            this.arms[n].draw(this.front, shoulder, { x: 2 * elbow.x - (shoulder.x + wrist.x) / 2, y: 2 * elbow.y - (shoulder.y + wrist.y) / 2 }, wrist, r * 0.105 * f, on);
            return;
        }
        const dx = wrist.x - shoulder.x, dy = wrist.y - shoulder.y, d = Math.hypot(dx, dy) || 1, L = r * 0.92, off = d < L ? Math.sqrt(L * L - d * d) * 0.62 : Math.min(d * 0.05, r * 0.2), nx = -dy / d, ny = dx / d;
        let s = nx * side * 0.8 + ny * way * 0.6 >= 0 ? 1 : -1;
        if (d >= L)
            s = ny >= 0 ? 1 : -1;
        const n = side === 1 ? 'r' : 'l';
        if (d > L * 1.7) {
            this.arms[n].hide();
            this.sticks[n].draw(points ? this.high : behind ? this.back : this.front, shoulder, wrist, r * 0.105 * f, L * 0.9, on, bend);
            return;
        }
        this.sticks[n].hide();
        this.arms[n].draw(points ? this.high : behind ? this.back : this.front, shoulder, { x: (shoulder.x + wrist.x) / 2 + nx * off * s, y: (shoulder.y + wrist.y) / 2 + ny * off * s }, wrist, r * lim(0.105 * Math.sqrt(L / Math.max(L, d * 0.75)), 0.066, 0.105) * (1 + (f - 1) * 0.6), on);
    }
    legs(i) {
        const { r, t } = i, sn = Math.sin(i.tilt), co = Math.cos(i.tilt), turned = lim((1 - co) * 1.6 - 0.35), L = i.leg, v = (i.x - this.lastX) / Math.max(0.008, i.dt);
        this.lastX = i.x;
        this.vx += (lim(v, -6 * r, 6 * r) - this.vx) * Math.min(1, i.dt * 12);
        const cy = Math.cos(i.yaw), sy = Math.sin(i.yaw), sits = lim((i.low - 0.6) / 0.4);
        const air = Math.max(0, i.floor - r * 0.16 - i.y - (r * 0.9 + L * 1.02)); // he's in the air as far as his legs don't reach
        {
            const up = lim(air / r + (i.low > 0.5 ? 0 : lim((i.floor - i.y) / r - 1.9, 0, 1)));
            this.shade.draw(0, i.x, i.floor, r * (1.02 - 0.35 * up), r * 0.1, i.on * (1 - 0.6 * up));
        }
        for (const [n, f] of this.feet.entries()) {
            const s = f.side, other = this.feet[1 - n], want = s === 1 ? i.r2 : i.l, wide = 0.33 + 0.16 * sits, home = i.x - sn * r * 0.62 * (1 - turned) + (want?.x !== undefined ? want.x * r : s * wide * r * (cy < 0 ? -1 : 1) * (0.35 + 0.65 * Math.abs(cy)));
            if (!f.born) {
                f.born = true;
                f.x = f.to = home;
                f.go = -1;
            }
            if (air > r * 0.03 || want?.x !== undefined || turned > 0.2) {
                f.x += (home - f.x) * Math.min(1, i.dt * 14);
                f.to = f.x;
                f.go = -1;
                f.lift *= 0.8;
            }
            else {
                const far = home + this.vx * 0.13 - f.x;
                if (f.go < 0 && Math.abs(far) > r * 0.17 && (other.go < 0 || other.go > 0.6)) {
                    f.go = 0;
                    f.from = f.x;
                }
                if (f.go >= 0) {
                    f.to = home + this.vx * 0.1;
                    f.go += i.dt / 0.2;
                    const k = lim(f.go), e = k * k * (3 - 2 * k);
                    f.x = f.from + (f.to - f.from) * e;
                    f.lift = Math.sin(k * Math.PI) * 0.17;
                    if (k >= 1)
                        f.go = -1;
                }
                else
                    f.lift *= Math.pow(0.0001, i.dt);
            }
            const depth = -sy * s * 0.07, tap = i.taps > 0 && s === 1 ? Math.max(0, Math.sin(t * 7.5)) * 0.24 * i.taps : 0;
            let X = f.x, Y = i.floor - r * (0.17 + f.lift + (want?.up ?? 0) - depth) - air, turn = f.go >= 0 ? lim(this.vx / r, -1, 1) * 0.22 * Math.cos(lim(f.go) * Math.PI) * -1 : -s * tap;
            // head over heels: they go with him
            if (turned > 0) {
                const lx = s * 0.33 * r, ly = r * 0.9 + L * 0.9, bx = i.x + lx * co - ly * sn, by = i.y + ly * co + lx * sn;
                X += (bx - X) * turned;
                Y += (by - Y) * turned;
                turn += i.tilt * turned;
            }
            const hx = s * 0.3 * cy, hy = 0.9, hip = { x: i.x + (hx * co - hy * sn) * r, y: i.y + (hy * co + hx * sn) * r }, dx = X - hip.x, dy = Y - hip.y, d = Math.hypot(dx, dy) || 1, bend = d < L ? Math.sqrt(L * L - d * d) * 0.7 : 0, out = sy > 0.45 ? 1 : sy < -0.45 ? -1 : s, nx = -dy / d, ny = dx / d, w = (nx * out >= 0 ? 1 : -1) * bend, sheet = sits > 0.5 ? this.front : this.back;
            f.tube.draw(sheet, hip, { x: (hip.x + X) / 2 + nx * w, y: Math.min((hip.y + Y) / 2 + ny * w, Y + r * 0.1) /* his knee never hangs below his sole */ }, { x: X, y: Y - r * 0.02 }, r * 0.12, i.on);
            {
                const h = lim((i.floor - r * 0.17 - Y) / (r * 0.4));
                this.shade.draw(n === 0 ? 1 : 2, X + r * 0.01, i.floor + r * 0.012, r * (0.27 - 0.08 * h), r * 0.042, i.on * (1 - h) * (1 - sits));
            }
            f.shoe.draw(sheet, { x: X, y: Y }, r, turn, lim(sy * 1.3 + s * 0.24, -1, 1), sits, i.on);
        }
    }
}
exports.Limbs = Limbs;

},
"src/body/plan.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.planned = planned;
/**
 * MOVING FREELY (Chaim, Dec 28, 8:04 PM: "I want to see you dancing", and it said "I'm just the voice on this screen"). Whoever talks makes the movement up himself, step by step, out of positions: where each hand is and how it's shaped, how the body turns, leans, jumps, slides. Nothing in here knows a dance.
 * Everything is measured on its own body: 0,0 its middle, -1 and 1 its edges, y down. What comes in may be anything, so every number is held inside what can be seen, and nothing in here ever throws.
 */
const moves_1 = req("src/body/moves.ts");
const stunts_1 = req("src/body/stunts.ts");
const two = { c: [0, 0, 1, 1], apart: 1.5, out: 0.35, bent: 0.75, face: 1 };
const SHAPES = { open: moves_1.OPEN, soft: moves_1.SOFT, loose: moves_1.LOOSE, relaxed: moves_1.LOOSE, fist: moves_1.FIST, point: moves_1.POINT, one: moves_1.POINT, thumb: moves_1.THUMB, flat: moves_1.FLAT, two, peace: two, three: { ...two, c: [0, 0, 0, 1], apart: 0.9 }, four: { ...moves_1.OPEN, out: 0.2, bent: 0.9, apart: 0.7 }, five: moves_1.OPEN, call: { c: [1, 1, 1, 0.02], apart: 0.9, out: 0.8, bent: 0, face: 1 }, horns: { c: [0, 1, 1, 0], apart: 0.9, out: 0.35, bent: 0.75, face: 1 }, ok: { c: [0.5, 0.04, 0.02, 0.04], apart: 1, out: 0.35, bent: 0.35, face: 1 }, pinch: { c: [0.42, 0.5, 0.55, 0.6], apart: 0.1, out: 0.3, bent: 0.3, face: 1 } };
const num = (v, a, b, or) => { const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN; return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : or; }, has = (v) => v !== undefined && v !== null && v !== '';
const RAD = Math.PI / 180, KEYS = ['left', 'right', 'turn', 'nod', 'lean', 'jump', 'low', 'x', 'size', 'face', 'do', 'left_foot', 'right_foot'];
function handAt(h, side, was) {
    if (!has(h))
        return was;
    const a = typeof h === 'string' ? { shape: h } : typeof h === 'object' ? h : {}, sh = SHAPES[String(a.shape ?? '').toLowerCase().trim()] ?? (was ? null : moves_1.SOFT), form = sh ? { ...sh, c: [...sh.c] } : { c: was.c, apart: was.apart, out: was.out, bent: was.bent, face: Math.abs(was.face ?? 1) };
    // x is said as one sees it from in front; in here each hand counts from the middle to its own side
    const x = has(a.x) ? num(a.x, -1.6, 1.6, side) * side : was?.x ?? 1.1, y = num(a.y, -1.7, 1.15, was?.y ?? 0.1), turn = has(a.turn) ? num(a.turn, -720, 720, 0) * RAD * side : was?.turn ?? 0.15;
    return { ...form, face: a.back ? -1 : form.face, x, y, turn, size: num(a.size, 0.6, 1.7, 1), abs: true };
}
const footAt = (f) => { if (!f || typeof f !== 'object')
    return undefined; const a = f; return { x: has(a.x) ? num(a.x, -1.3, 1.3, 0) : undefined, up: num(a.up, 0, 1, 0) }; };
/** The whole of it, made safe: how long it takes, and how it is at any moment. null: nothing in it that moves. */
function planned(p) {
    try {
        const raw = p?.steps ?? p, l = (Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? [raw] : []).filter((q) => q && typeof q === 'object' && KEYS.some((k) => has(q[k]))).flatMap((q) => { const d = q.do, k = typeof d === 'string' ? (0, stunts_1.stunt)(d) : null; return k ?? [q]; }).slice(0, 40);
        if (!l.length)
            return null;
        const wrong = p?.fails === true ? stunts_1.TUMBLES : [];
        if (wrong.length && l.length > 2)
            l.splice(Math.max(2, Math.ceil(l.length * 0.6)));
        if (wrong.length)
            l.push(...wrong);
        const times = wrong.length ? 1 : Math.round(num(p?.times, 1, 12, 1)), list = [];
        let t = 0, was = { yaw: 0, down: 0, tilt: 0, up: 0, x: 0, size: 1, face: '', low: 0, no: 0 }, base = 0;
        for (let n = 0; n < times && t < 24; n++) {
            if (n)
                base = Math.round(was.yaw / 360 / RAD) * 360; /* around again, and not back */
            for (const q of l) {
                const name = typeof q.do === 'string' ? (0, moves_1.named)(q.do.toLowerCase().trim()) : null, m = name ? (0, moves_1.moveOf)(name) : undefined, s = num(q.s, 0.12, 6, m ? Math.min(m.s, 2) : 0.5);
                if (t + s > 30)
                    break;
                was = { l: handAt(q.left, -1, was.l), r: handAt(q.right, 1, was.r), yaw: has(q.turn) ? (base + num(q.turn, -1440, 1440, 0)) * RAD : was.yaw, down: has(q.nod) ? num(q.nod, -50, 50, 0) * RAD : was.down, tilt: has(q.lean) ? num(q.lean, -720, 720, 0) * RAD : was.tilt, up: num(q.jump, 0, 1, 0), x: has(q.x) ? num(q.x, -1, 1, 0) : was.x, size: has(q.size) ? num(q.size, 0.7, 1.15, 1) : was.size, face: typeof q.face === 'string' ? q.face.toLowerCase().trim() : '', low: has(q.low) ? num(q.low, 0, 1, 0) : was.low, fl: footAt(q.left_foot), fr: footAt(q.right_foot), no: list.length };
                list.push({ from: t, s, do: m, now: was });
                t += s;
            }
        }
        if (!list.length)
            return null;
        const end = t;
        return { s: end + 0.15, legs: list.some((e) => e.do?.legs || e.now.fl || e.now.fr || e.now.low > 0.2 || e.now.up > 0.45 || Math.abs(e.now.tilt) > 0.9), at(time) { let i = list.length - 1; while (i > 0 && list[i].from > time)
                i--; const e = list[i]; if (!e.do)
                return e.now; const k = Math.max(0, time - e.from), d = e.do.do(k, Math.min(1, k / e.s)); return { ...e.now, l: d.l ? { ...d.l, abs: true } : e.now.l, r: d.r ? { ...d.r, abs: true } : e.now.r, yaw: e.now.yaw + (d.yaw ?? 0), down: e.now.down + (d.down ?? 0), tilt: e.now.tilt + (d.tilt ?? 0), up: Math.max(e.now.up, d.up ?? 0) }; } };
    }
    catch {
        return null;
    }
}

},
"src/body/stunts.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stunt = exports.TUMBLES = exports.STUNTS = void 0;
const sides = (y, turn = 90) => ({ left: { x: -1.2, y, turn: -turn, shape: 'open' }, right: { x: 1.2, y, turn, shape: 'open' } });
const over = (y) => ({ left: { x: -0.8, y: -1.2 + y, shape: 'open' }, right: { x: 0.8, y: -1.2 + y, shape: 'open' } });
const LAND = [{ s: 0.16, low: 0.55, ...sides(0.1) }, { s: 0.35, low: 0, left: { x: -1.02, y: -0.85, shape: 'open' }, right: { x: 1.02, y: -0.85, shape: 'open' }, face: 'proud' }];
exports.STUNTS = {
    headstand: [{ s: 0.35, low: 0.6, left: { x: -0.7, y: 0.95, turn: 180, shape: 'flat' }, right: { x: 0.7, y: 0.95, turn: 180, shape: 'flat' }, face: 'determined' }, { s: 0.55, low: 0, lean: 190, left: { x: -0.95, y: -0.9, turn: 0, shape: 'flat' }, right: { x: 0.95, y: -0.9, turn: 0, shape: 'flat' } }, { s: 0.4, lean: 172 }, { s: 0.4, lean: 186, face: 'proud' }, { s: 0.5, lean: 176, left_foot: { x: -0.7, up: 0 }, right_foot: { x: 0.7, up: 0 } }, { s: 0.5, lean: 184 }, { s: 0.55, lean: 360, jump: 0.3 }, ...LAND.map((q) => ({ ...q, lean: 360 }))],
    cartwheel: [{ s: 0.3, x: -0.8, low: 0.4, ...over(0.2), face: 'determined' }, { s: 0.75, x: 0.7, lean: 360, low: 0, ...sides(-0.5, 40) }, ...LAND.map((q) => ({ ...q, lean: 360, x: 0.7 })), { s: 0.4, lean: 360, x: 0 }],
    flip: [{ s: 0.32, low: 0.7, ...sides(0.5), face: 'determined' }, { s: 0.55, low: 0, jump: 1, lean: 360, ...over(0) }, ...LAND.map((q) => ({ ...q, lean: 360 }))],
    backflip: [{ s: 0.32, low: 0.7, ...sides(0.5), face: 'determined' }, { s: 0.55, low: 0, jump: 1, lean: -360, ...over(0) }, ...LAND.map((q) => ({ ...q, lean: -360 }))],
    roll: [{ s: 0.3, low: 0.9, x: -0.7, nod: 30 }, { s: 0.9, low: 0.95, lean: 720, x: 0.7, left: { x: -0.4, y: 0.7, shape: 'fist' }, right: { x: 0.4, y: 0.7, shape: 'fist' } }, ...LAND.map((q) => ({ ...q, lean: 720, x: 0.7 })), { s: 0.4, lean: 720, x: 0 }],
    pushups: [{ s: 0.4, low: 0.9, lean: 78, left: { x: -0.75, y: 0.98, turn: 180, shape: 'flat' }, right: { x: 0.2, y: 1.05, turn: 180, shape: 'flat' }, face: 'determined' }, ...[0, 1, 2].flatMap((i) => [{ s: 0.36, low: 0.5, lean: 74 }, { s: 0.3, low: 1, lean: 82, face: i === 2 ? 'dizzy' : undefined }]), { s: 0.5, low: 0.2, lean: 0 }],
    squats: [0, 1, 2, 3].flatMap((i) => [{ s: 0.36, low: 0.72, left: { x: -0.5, y: 0.1, turn: 0, shape: 'fist' }, right: { x: 0.5, y: 0.1, turn: 0, shape: 'fist' }, face: i ? undefined : 'determined' }, { s: 0.32, low: 0 }]),
    jumping_jacks: [0, 1, 2, 3].flatMap((i) => [{ s: 0.28, jump: 0.35, left: { x: -0.85, y: -1.15, shape: 'open' }, right: { x: 0.85, y: -1.15, shape: 'open' }, left_foot: { x: -0.75 }, right_foot: { x: 0.75 }, face: i ? undefined : 'happy' }, { s: 0.28, jump: 0.2, left: { x: -1.05, y: 0.45, turn: -170, shape: 'open' }, right: { x: 1.05, y: 0.45, turn: 170, shape: 'open' }, left_foot: { x: -0.25 }, right_foot: { x: 0.25 } }]),
    splits: [{ s: 0.35, ...sides(-0.3), low: 0.2, face: 'determined' }, { s: 0.5, low: 1, left_foot: { x: -1.25 }, right_foot: { x: 1.25 }, ...sides(-0.5) }, { s: 0.7, low: 1, left_foot: { x: -1.25 }, right_foot: { x: 1.25 }, face: 'mind_blown', left: { x: -0.9, y: -0.9, shape: 'open' }, right: { x: 0.9, y: -0.9, shape: 'open' } }, { s: 0.5, low: 1, left_foot: { x: -1.25 }, right_foot: { x: 1.25 }, face: 'oops' }, ...LAND],
    moonwalk: [{ s: 0.35, turn: 78, x: 0.8, lean: -6, face: 'cool', left: { x: -0.6, y: 0.5, shape: 'loose' }, right: { x: 0.35, y: -0.95, turn: 100, shape: 'pinch' } }, { s: 0.55, turn: 78, x: 0.25, lean: 5 }, { s: 0.55, turn: 78, x: -0.3, lean: -5 }, { s: 0.55, turn: 78, x: -0.8, lean: 5 }, { s: 0.35, turn: 360, x: -0.8, jump: 0.3 }, { s: 0.4, turn: 360, x: 0, ...sides(-0.4, 50) }],
    robot: [{ s: 0.3, left: { x: -1.1, y: 0.0, turn: 0, shape: 'flat' }, right: { x: 1.1, y: 0.5, turn: 180, shape: 'flat' }, lean: 0, face: 'deadpan' }, { s: 0.3, turn: 35 }, { s: 0.3, left: { x: -1.1, y: 0.5, turn: 180, shape: 'flat' }, right: { x: 1.1, y: 0.0, turn: 0, shape: 'flat' } }, { s: 0.3, turn: -35 }, { s: 0.25, lean: 14 }, { s: 0.25, lean: -14 }, { s: 0.3, lean: 0, turn: 0, low: 0.4 }, { s: 0.3, low: 0, left: { x: -1.1, y: 0.0, turn: 0, shape: 'flat' } }],
    fly: [{ s: 0.35, low: 0.6, ...sides(0.5), face: 'determined' }, ...[0, 1, 2, 3, 4].flatMap((i) => [{ s: 0.2, low: 0, jump: 0.55, ...sides(-0.55, 50), face: i ? undefined : 'excited', x: i * 0.3 - 0.6 }, { s: 0.2, ...sides(0.35, 130) }]), ...LAND],
    faint: [{ s: 0.4, right: { x: 0.35, y: -0.62, turn: -60, shape: 'flat', back: true }, lean: 8, face: 'dizzy' }, { s: 0.35, lean: -10 }, { s: 0.45, lean: 96, low: 1, left: { x: -1.1, y: 0.2, shape: 'loose' }, right: { x: 1.15, y: 0.3, shape: 'loose', turn: 150 }, face: 'sleeps' }, { s: 1.1, lean: 92, low: 1 }, { s: 0.4, lean: 92, low: 1, face: 'peers' }, { s: 0.5, lean: 0, low: 0, jump: 0.2, face: 'giggles' }],
};
/** It didn't work out: he wobbles, sits down hard, looks around, and gets up as if he had meant it. */
exports.TUMBLES = [{ s: 0.22, lean: 24, ...sides(-0.3), face: 'startled' }, { s: 0.22, lean: -26, ...sides(-0.5) }, { s: 0.2, lean: 30, ...sides(-0.2) }, { s: 0.35, lean: 0, low: 1, jump: 0, left: { x: -1.05, y: 0.75, turn: -150, shape: 'flat' }, right: { x: 1.05, y: 0.75, turn: 150, shape: 'flat' }, face: 'oops' }, { s: 0.7, low: 1, turn: 35, face: 'dizzy' }, { s: 0.5, low: 1, turn: -35 }, { s: 0.45, low: 0, turn: 0, jump: 0.2, left: { x: -1.0, y: 0.32, shape: 'fist' }, right: { x: 1.0, y: 0.32, shape: 'fist' }, face: 'cool' }];
const ALSO = { handstand: 'headstand', 'head stand': 'headstand', 'stand on your head': 'headstand', 'upside down': 'headstand', somersault: 'flip', 'front flip': 'flip', 'back flip': 'backflip', salto: 'flip', 'forward roll': 'roll', 'push ups': 'pushups', 'push-ups': 'pushups', pushup: 'pushups', squat: 'squats', 'jumping jacks': 'jumping_jacks', split: 'splits', 'moon walk': 'moonwalk', flies: 'fly', faints: 'faint' };
const stunt = (w) => { const k = w.toLowerCase().trim(), n = Object.prototype.hasOwnProperty.call(ALSO, k) ? ALSO[k] : k.replace(/[ -]/g, '_'); return Object.prototype.hasOwnProperty.call(exports.STUNTS, n) ? exports.STUNTS[n] : null; };
exports.stunt = stunt;

},
"src/body/acts.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Acts = exports.acted = exports.FINGERS = exports.LEANING = exports.ACTS = exports.at = void 0;
const moves_1 = req("src/body/moves.ts");
const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), sin = Math.sin, KEYS = ['x', 'y', 'yaw', 'down', 'tilt', 'sq', 'z'];
const at = (l, t) => { if (!l)
    return 0; if (t <= l[0][0])
    return l[0][1]; for (let i = 1; i < l.length; i++)
    if (t < l[i][0]) {
        const [a, u] = l[i - 1], [b, v, e] = l[i], k = (t - a) / (b - a);
        return u + (v - u) * (e === 'i' ? k * k : e === 'o' ? k * (2 - k) : e === 'l' ? k : k * k * (3 - 2 * k));
    } return l[l.length - 1][1]; };
exports.at = at;
/** To and fro n times from a to b, dying away. */ const shakes = (a, b, n, k, keep = 0.8) => { const o = a > 0 ? [[0, 0], [a, 0]] : [[0, 0]], d = (b - a) / (n + 0.5); for (let i = 0; i < n; i++)
    o.push([a + d * (i + 0.5), k * (i % 2 ? -1 : 1) * keep ** i]); o.push([b, 0]); return o; };
/* ── shapes of his hands ── */
const HANG = { ...moves_1.LOOSE, x: 0.5, y: 0.8, turn: 3.05, size: 0.92 }, HIPS = { ...moves_1.FIST, x: 0.99, y: 0.3, turn: -1.25, size: 0.9 }, UP = { ...moves_1.OPEN, x: 1.02, y: -0.86, turn: 0.28, size: 1.08 }, BACK = { ...moves_1.LOOSE, x: 1.12, y: 0.42, turn: 2.2 }, WIDE = { ...moves_1.OPEN, x: 1.24, y: -0.2, turn: 0.95, size: 1.04 }, KNEES = { ...moves_1.FLAT, x: 0.56, y: 0.86, turn: 2.9, face: -1, size: 0.9 };
const two = { c: [0, 0, 1, 1], apart: 1.5, out: 0.35, bent: 0.75, face: 1 }, COUNT = [moves_1.POINT, two, { ...two, c: [0, 0, 0, 1], apart: 0.9 }, { ...moves_1.OPEN, out: 0.2, bent: 0.9, apart: 0.7 }, moves_1.OPEN], PINCH = { c: [0.42, 0.5, 0.55, 0.6], apart: 0.1, out: 0.3, bent: 0.3, face: 1 };
/** A hand high up that waves. */ const CALL = (x, y, turn) => ({ ...moves_1.OPEN, x, y, turn, size: 1.14 });
/** The library. Each one is drawn as if he did it to our right; he does it to either side. */
exports.ACTS = {
    /** Joy: down into his knees, up with everything, lands soft. */
    jump: { s: 1.35, big: 3, face: [[0, 'excited']], y: [[0, 0], [0.2, -0.24], [0.27, 0.02, 'i'], [0.5, 0.52, 'o'], [0.73, 0, 'i'], [0.83, -0.2, 'o'], [1.02, 0.04], [1.35, 0]], sq: [[0, 0], [0.2, -0.13], [0.29, 0.14], [0.5, 0.02], [0.7, 0.1], [0.82, -0.17], [1.02, 0.06], [1.18, -0.02], [1.35, 0]], down: [[0, 0], [0.2, 0.16], [0.4, -0.2], [0.8, 0.1], [1.35, 0]], l: [[0, BACK], [0.2, UP], [0.78, { ...moves_1.SOFT, x: 1.2, y: 0.1, turn: 1.1 }], [1.1, null]], r: [[0, BACK], [0.2, UP], [0.78, { ...moves_1.SOFT, x: 1.2, y: 0.1, turn: 1.1 }], [1.1, null]] },
    /** Glad: two small ones, one foot, the other foot. */
    bounce: { s: 1.05, big: 2, face: [[0, 'happy']], y: [[0, 0], [0.12, -0.12], [0.31, 0.2, 'o'], [0.47, -0.11, 'i'], [0.65, 0.15, 'o'], [0.81, -0.08, 'i'], [1.05, 0]], sq: [[0, 0], [0.12, -0.07], [0.24, 0.06], [0.46, -0.08], [0.58, 0.04], [0.78, -0.05], [1, 0]], tilt: [[0, 0], [0.31, 0.2], [0.65, -0.17], [1.05, 0]], l: [[0.1, { ...moves_1.SOFT, x: 1.14, y: 0.12, turn: 1.0 }], [0.8, null]], r: [[0.1, { ...moves_1.SOFT, x: 1.14, y: 0.12, turn: 1.0 }], [0.8, null]] },
    /** Bad news: one last breath in, and the air goes out of him. */
    slump: { s: 3.0, big: 2, face: [[0.1, 'sad']], y: [[0, 0], [0.24, 0.06], [0.75, -0.36], [0.95, -0.31], [2.2, -0.33], [3, 0]], sq: [[0, 0], [0.24, 0.07], [0.78, -0.17], [1.0, -0.12], [2.2, -0.13], [3, 0]], down: [[0, 0], [0.24, -0.08], [0.9, 0.42], [2.2, 0.36], [3, 0]], tilt: [[0, 0], [0.9, 0.17], [1.7, 0.12], [3, 0]], l: [[0.3, HANG], [2.5, null]], r: [[0.3, HANG], [2.5, null]] },
    /** What was that! Off the floor and away from it, stays so for a moment, then he wants to know. */
    startled: { s: 1.9, big: 3, face: [[0, 'startled'], [1.2, 'curious']], y: [[0, 0], [0.13, 0.28, 'o'], [0.3, -0.06, 'i'], [0.42, 0.03], [1.0, 0.03], [1.35, -0.05], [1.9, 0]], x: [[0, 0], [0.16, -0.24, 'o'], [0.95, -0.24], [1.35, 0.08], [1.9, 0]], sq: [[0, 0], [0.1, 0.17], [0.32, -0.1], [0.46, 0.07], [1.0, 0.06], [1.4, -0.03], [1.9, 0]], down: [[0, 0], [0.12, -0.2], [0.95, -0.15], [1.35, 0.13], [1.9, 0]], tilt: [[0, 0], [0.14, -0.16], [0.95, -0.12], [1.35, 0.12], [1.9, 0]], l: [[0, WIDE], [1.0, { ...moves_1.SOFT, x: 0.9, y: 0.12, turn: 0.4 }], [1.6, null]], r: [[0, WIDE], [1.0, { ...moves_1.SOFT, x: 0.9, y: 0.12, turn: 0.4 }], [1.6, null]] },
    /** Is anybody there? Far out to the side, a hand over his eyes. */
    peek: { s: 3.0, big: 2, face: [[0.3, 'peers']], x: [[0, 0], [0.25, -0.07], [0.75, 0.42], [2.2, 0.4], [3, 0]], tilt: [[0, 0], [0.25, -0.07], [0.8, 0.36], [2.2, 0.32], [2.75, -0.03], [3, 0]], yaw: [[0, 0], [0.7, 0.42], [1.35, 0.1], [1.9, 0.5], [2.6, 0], [3, 0]], y: [[0, 0], [0.25, -0.05], [0.8, 0.04], [2.2, 0.03], [3, 0]], r: [[0.35, { ...moves_1.FLAT, x: 0.52, y: -0.46, turn: -1.25, face: -1, size: 0.96 }], [2.3, null]], l: [[0.35, { ...moves_1.SOFT, x: 1.16, y: 0.1, turn: 1.3 }], [2.3, null]] },
    /** Say that again: closer, an ear for it. */
    leans: { s: 2.2, big: 1, face: [[0, 'interested']], y: [[0, 0], [0.18, 0.03], [0.6, -0.12], [1.6, -0.11], [2.2, 0]], down: [[0, 0], [0.18, -0.05], [0.6, 0.14], [1.6, 0.12], [2.2, 0]], tilt: [[0, 0], [0.6, 0.17], [1.6, 0.15], [2.2, 0]], x: [[0, 0], [0.6, 0.12], [1.6, 0.11], [2.2, 0]] },
    /** Yes: with all of him, not only his eyes. */ nods: { s: 0.9, big: 1, y: [[0, 0], [0.16, -0.08], [0.36, 0.01], [0.54, -0.06], [0.9, 0]], down: [[0, 0], [0.16, 0.24], [0.36, -0.03], [0.54, 0.16], [0.9, 0]], sq: [[0, 0], [0.18, -0.04], [0.38, 0.02], [0.9, 0]] },
    /** No. */ shakes: { s: 1.1, big: 1, yaw: shakes(0, 1.1, 4, 0.36), tilt: shakes(0.05, 1.1, 4, 0.05) },
    /** Something moves over there: he grows for a moment. */ perks: { s: 0.9, big: 1, y: [[0, 0], [0.1, -0.05], [0.28, 0.09, 'o'], [0.6, 0.02], [0.9, 0]], sq: [[0, 0], [0.1, -0.05], [0.26, 0.11], [0.6, 0.02], [0.9, 0]], down: [[0, 0], [0.26, -0.12], [0.9, 0]] },
    /** Caught: he freezes, looks whether anybody saw it, and puts himself straight. */
    caught: { s: 3.0, big: 2, face: [[0, 'oops'], [2.0, 'cool']], yaw: [[0, 0], [0.55, 0], [0.75, 0.62], [1.2, 0.6], [1.42, -0.55], [1.8, -0.5], [2.1, 0], [3, 0]], sq: [[0, 0], [0.08, 0.05], [0.55, 0.04], [0.8, -0.05], [1.9, -0.05], [2.25, 0.08], [2.7, 0.04], [3, 0]], y: [[0, 0], [0.08, 0.03], [0.55, 0.03], [0.8, -0.1], [1.9, -0.1], [2.25, 0.05], [3, 0]], down: [[0, 0], [2.0, 0], [2.3, -0.12], [3, 0]], l: [[0, { ...moves_1.OPEN, x: 1.12, y: 0.3, turn: 1.5 }], [0.8, { ...moves_1.LOOSE, x: 0.86, y: 0.5, turn: 2.8 }], [2.0, HIPS], [2.8, null]], r: [[0, { ...moves_1.OPEN, x: 1.12, y: 0.3, turn: 1.5 }], [0.8, { ...moves_1.LOOSE, x: 0.86, y: 0.5, turn: 2.8 }], [2.0, HIPS], [2.8, null]] },
    /** Insulted, for fun: his back, one eye over the shoulder. Ends the moment somebody speaks to him. */
    sulks: { s: 4.4, big: 3, face: [[0, 'cross'], [2.2, 'smirk']], yaw: [[0, 0], [0.18, -0.15], [0.75, 2.75], [1.9, 2.75], [2.3, 1.12], [2.95, 1.12], [3.25, 2.6], [3.5, 2.5], [4.2, 0], [4.4, 0]], down: [[0, 0], [0.7, -0.14], [3.6, -0.1], [4.4, 0]], y: [[0, 0], [0.18, 0.04], [0.8, -0.03], [3.6, -0.03], [4.4, 0]], sq: [[0, 0], [0.2, 0.06], [0.8, -0.03], [4.4, 0]], l: [[0.1, HIPS], [3.6, null]], r: [[0.1, HIPS], [3.6, null]] },
    /** That one was mine: chest out, up on his toes and back. */
    proud: { s: 2.4, big: 2, face: [[0, 'proud']], y: [[0, 0], [0.2, -0.06], [0.55, 0.1], [1.0, 0.03], [1.4, 0.09], [1.8, 0.02], [2.4, 0]], sq: [[0, 0], [0.2, -0.05], [0.55, 0.09], [1.8, 0.05], [2.4, 0]], down: [[0, 0], [0.2, 0.08], [0.6, -0.24], [1.8, -0.2], [2.4, 0]], tilt: [[0, 0], [0.6, 0.07], [1.4, -0.06], [2.4, 0]], l: [[0.1, HIPS], [2.0, null]], r: [[0.1, HIPS], [2.0, null]] },
    /** A bow, one size too deep: round as he is, he nearly rolls over. */
    bows: { s: 2.8, big: 3, face: [[0, 'happy'], [0.95, 'startled'], [1.7, 'giggles']], down: [[0, 0], [0.2, -0.16], [0.8, 0.85], [1.05, 1.12], [1.45, 0.75], [2.1, -0.1], [2.8, 0]], y: [[0, 0], [0.2, 0.05], [0.8, -0.24], [1.05, -0.2], [1.45, -0.22], [2.1, 0.03], [2.8, 0]], sq: [[0, 0], [0.2, 0.05], [0.8, -0.08], [1.6, -0.05], [2.1, 0.05], [2.8, 0]], tilt: [[0, 0], [0.95, 0], [1.1, 0.24], [1.3, -0.2], [1.5, 0.1], [1.75, 0], [2.8, 0]], r: [[0.1, { ...moves_1.FLAT, x: 0.1, y: 0.62, turn: -1.3, face: -1 }], [0.95, WIDE], [1.6, null]], l: [[0.1, { ...moves_1.SOFT, x: 1.22, y: -0.1, turn: 1.2 }], [0.95, WIDE], [1.6, null]] },
    /** That fell flat: hands before his eyes, and a look out between them. */
    hides: { s: 3.2, big: 2, face: [[0, 'worried'], [1.5, 'peers']], y: [[0, 0], [0.4, -0.16], [2.5, -0.13], [3.2, 0]], sq: [[0, 0], [0.4, -0.07], [2.5, -0.05], [3.2, 0]], down: [[0, 0], [0.4, 0.2], [1.5, 0.14], [2.5, 0.05], [3.2, 0]], tilt: [[0, 0], [1.5, 0], [1.8, 0.12], [2.5, 0.1], [3.2, 0]], l: [[0, { ...moves_1.FLAT, x: 0.25, y: -0.03, turn: -0.1, face: -1, size: 1.16 }], [2.6, null]], r: [[0, { ...moves_1.FLAT, x: 0.25, y: -0.03, turn: -0.1, face: -1, size: 1.16 }], [1.5, { ...moves_1.FLAT, x: 0.66, y: 0.16, turn: 0.3, face: -1, size: 1 }], [2.6, null]] },
    /** He laughs with his belly. */ laughs: { s: 1.9, big: 2, face: [[0, 'laughs']], y: [[0, 0], [0.15, 0.04], ...[0.3, 0.45, 0.6, 0.75, 0.9, 1.05, 1.2, 1.35].map((t, i) => [t, (i % 2 ? 0.05 : -0.08) * (1 - i * 0.07)]), [1.9, 0]], down: [[0, 0], [0.3, -0.18], [1.0, 0.14], [1.9, 0]], sq: [[0, 0], [0.2, 0.04], ...[0.3, 0.45, 0.6, 0.75, 0.9, 1.05, 1.2, 1.35].map((t, i) => [t, i % 2 ? 0.03 : -0.05]), [1.9, 0]], tilt: [[0, 0], [0.5, 0.12], [1.2, -0.08], [1.9, 0]], l: [[0.05, { ...moves_1.FLAT, x: 0.42, y: 0.56, turn: -1.1, face: -1 }], [1.5, null]] },
    /** That's over: all the air in, all of it out. */ sighs: { s: 2.0, big: 1, face: [[0.4, 'relieved']], y: [[0, 0], [0.5, 0.07], [1.05, -0.12], [2, 0]], sq: [[0, 0], [0.5, 0.09], [1.05, -0.07], [2, 0]], down: [[0, 0], [0.5, -0.14], [1.1, 0.12], [2, 0]] },
    /** He won't have that: one foot down, fists. */ stomps: { s: 1.3, big: 2, face: [[0, 'indignant']], y: [[0, 0], [0.2, 0.2, 'o'], [0.32, -0.18, 'i'], [0.5, 0.02], [0.66, 0.16, 'o'], [0.78, -0.16, 'i'], [1.0, 0.02], [1.3, 0]], sq: [[0, 0], [0.2, 0.05], [0.33, -0.13], [0.5, 0.04], [0.66, 0.04], [0.79, -0.11], [1.0, 0.03], [1.3, 0]], tilt: [[0, 0], [0.2, 0.18], [0.34, 0.02], [0.66, -0.18], [0.8, -0.02], [1.3, 0]], down: [[0, 0], [0.3, 0.16], [1.3, 0]], l: [[0, { ...moves_1.FIST, x: 1.02, y: 0.46, turn: 2.9 }], [1.0, null]], r: [[0, { ...moves_1.FIST, x: 1.02, y: 0.46, turn: 2.9 }], [1.0, null]] },
    /** How can that be: he scratches his head. */ scratches: { s: 2.4, big: 1, face: [[0, 'puzzled']], tilt: [[0, 0], [0.4, -0.15], [1.8, -0.13], [2.4, 0]], x: [[0, 0], [0.4, -0.06], [2.4, 0]], down: [[0, 0], [0.4, -0.1], [2.4, 0]], r: [[0, { ...moves_1.SOFT, x: 0.66, y: -0.66, turn: -0.75, face: -1 }], [0.6, { ...moves_1.SOFT, x: 0.72, y: -0.72, turn: -0.62, face: -1, c: [0.5, 0.5, 0.5, 0.5] }], [0.8, { ...moves_1.SOFT, x: 0.64, y: -0.66, turn: -0.78, face: -1 }], [1.0, { ...moves_1.SOFT, x: 0.72, y: -0.72, turn: -0.62, face: -1, c: [0.5, 0.5, 0.5, 0.5] }], [1.2, { ...moves_1.SOFT, x: 0.64, y: -0.66, turn: -0.78, face: -1 }], [1.7, null]] },
    /** Down there, on his Kleegr, something is new: he bends over and looks at it. */
    looks_over: { s: 2.3, big: 1, face: [[0.3, 'impressed']], y: [[0, 0], [0.16, 0.03], [0.6, -0.15], [1.6, -0.13], [2.3, 0]], x: [[0, 0], [0.6, 0.16], [1.6, 0.15], [2.3, 0]], tilt: [[0, 0], [0.16, -0.04], [0.6, 0.2], [1.6, 0.17], [2.3, 0]], down: [[0, 0], [0.16, -0.06], [0.6, 0.46], [1.6, 0.42], [2.3, 0]], yaw: [[0, 0], [0.6, 0.22], [1.6, 0.2], [2.3, 0]], r: [[0.15, { ...moves_1.FLAT, x: 0.7, y: 0.8, turn: 2.7, face: -1, size: 0.92 }], [1.7, null]] },
    /* waiting for an answer: each a little less patient than the one before */
    taps: { s: 3.0, big: 1, face: [[0.2, 'eye_roll']], foot: [[0, 0], [0.3, 1], [2.6, 1], [2.8, 0]], tilt: [[0, 0], [0.4, 0.07], [2.5, 0.07], [3, 0]], yaw: [[0, 0], [0.8, 0], [1.1, 0.4], [1.9, 0.4], [2.2, 0], [3, 0]], l: [[0, HIPS], [2.6, null]], r: [[0, HIPS], [2.6, null]] },
    /** What time is it? */ watch: { s: 2.6, big: 1, face: [[0.2, 'peers'], [1.7, 'asks']], l: [[0, { ...moves_1.FIST, x: 0.3, y: 0.7, turn: -1.35, face: -1, size: 0.96 }], [1.9, null]], r: [[0.25, { ...moves_1.POINT, x: 0.52, y: 0.92, turn: -0.7, size: 0.9 }], [0.8, { ...moves_1.POINT, x: 0.45, y: 0.83, turn: -0.7, size: 0.9 }], [1.0, { ...moves_1.POINT, x: 0.52, y: 0.92, turn: -0.7, size: 0.9 }], [1.2, { ...moves_1.POINT, x: 0.45, y: 0.83, turn: -0.7, size: 0.9 }], [1.6, null]], down: [[0, 0], [0.4, 0.34], [1.5, 0.3], [1.8, -0.05], [2.6, 0]], yaw: [[0, 0], [0.4, -0.2], [1.5, -0.2], [1.8, 0], [2.6, 0]], tilt: [[0, 0], [0.4, -0.06], [1.8, 0.1], [2.6, 0]] },
    stretches: { s: 2.8, big: 2, face: [[0.4, 'yawns']], y: [[0, 0], [0.3, -0.08], [1.0, 0.1], [1.7, 0.1], [2.0, -0.1, 'i'], [2.3, 0.02], [2.8, 0]], sq: [[0, 0], [0.3, -0.05], [1.0, 0.15], [1.7, 0.16], [2.0, -0.09], [2.3, 0.03], [2.8, 0]], down: [[0, 0], [1.0, -0.26], [1.7, -0.26], [2.1, 0.1], [2.8, 0]], tilt: [[0, 0], [1.0, 0.1], [1.6, -0.1], [2.1, 0], [2.8, 0]], l: [[0.15, { ...moves_1.FIST, x: 0.72, y: -0.96, turn: -0.1 }], [1.8, null]], r: [[0.15, { ...moves_1.FIST, x: 0.72, y: -0.96, turn: -0.1 }], [1.8, null]] },
    /** On his heels, on his toes, hands behind him, whistling. */ rocks: { s: 3.6, big: 1, face: [[0.2, 'smirk']], y: [0, 0.06, -0.02, 0.07, -0.02, 0.06, 0].map((v, i) => [i * 0.6, v]), down: [0, -0.1, 0.08, -0.1, 0.08, -0.1, 0].map((v, i) => [i * 0.6, v]), sq: [0, 0.03, -0.02, 0.03, -0.02, 0.03, 0].map((v, i) => [i * 0.6, v]), l: [[0, { ...moves_1.LOOSE, x: 0.74, y: 0.6, turn: 2.2 }], [3.2, null]], r: [[0, { ...moves_1.LOOSE, x: 0.74, y: 0.6, turn: 2.2 }], [3.2, null]] },
    /** After something hard: hands on his knees, he gets his breath back. */
    /** Gone behind something, and slowly up again: is it still there? */ ducks: { s: 3.0, big: 3, face: [[0, 'startled'], [1.0, 'peers'], [2.1, 'giggles']], y: [[0, 0], [0.12, 0.05], [0.42, -0.5, 'i'], [2.0, -0.42], [2.3, 0.08], [3.0, 0]], sq: [[0, 0], [0.12, 0.05], [0.45, -0.17], [2.0, -0.14], [2.3, 0.1], [3.0, 0]], yaw: [[0, 0], [1.0, 0], [1.3, 0.35], [1.7, -0.35], [2.0, 0], [3, 0]], l: [[0, { ...moves_1.FLAT, x: 0.4, y: 0.1, turn: -0.2, face: -1 }], [1.0, null]], r: [[0, { ...moves_1.FLAT, x: 0.4, y: 0.1, turn: -0.2, face: -1 }], [1.0, null]] },
    /** You there! Both arms over his head, all of him with them: for somebody far away. */
    hails: { s: 2.3, big: 3, face: [[0, 'beam'], [1.5, 'happy']], y: [[0, 0], [0.18, -0.12], [0.4, 0.06, 'o'], [0.62, -0.04], [0.84, 0.06], [1.06, -0.04], [1.28, 0.06], [1.5, -0.04], [1.72, 0.05], [2.3, 0]], z: [[0, 0], [0.18, -0.04], [0.5, 1, 'o'], [1.7, 1], [2.3, 0]], x: [[0, 0], [0.4, 0.09], [0.84, -0.09], [1.28, 0.09], [1.72, -0.07], [2.3, 0]], tilt: [[0, 0], [0.4, 0.17], [0.84, -0.17], [1.28, 0.17], [1.72, -0.12], [2.3, 0]], sq: [[0, 0], [0.18, -0.1], [0.42, 0.05], [0.62, -0.03], [1.06, -0.03], [2.3, 0]], l: [[0, CALL(1.16, -0.52, 0.55)], [0.3, CALL(0.86, -0.7, -0.15)], [0.62, CALL(1.2, -0.46, 0.7)], [0.94, CALL(0.86, -0.7, -0.15)], [1.26, CALL(1.2, -0.46, 0.7)], [1.58, CALL(0.9, -0.68, 0)], [1.95, null]], r: [[0, CALL(0.86, -0.7, -0.15)], [0.3, CALL(1.16, -0.52, 0.55)], [0.62, CALL(0.86, -0.7, -0.15)], [0.94, CALL(1.2, -0.46, 0.7)], [1.26, CALL(0.86, -0.7, -0.15)], [1.58, CALL(1.16, -0.5, 0.55)], [1.95, null]] },
    /** Who's that? A hand over his eyes, out to him, one look here, one there. It's you! */
    spots: { s: 2.8, big: 3, face: [[0, 'curious'], [1.5, 'wow'], [2.05, 'beam']], z: [[0, 0], [0.16, -0.05], [0.6, 0.95, 'o'], [1.5, 1], [1.66, 1.15, 'o'], [2.2, 0.8], [2.8, 0]], yaw: [[0, 0], [0.3, -0.42], [0.72, -0.4], [1.0, 0.42], [1.36, 0.4], [1.56, 0], [2.8, 0]], x: [[0, 0], [0.4, -0.08], [1.05, 0.1], [1.56, 0], [2.8, 0]], y: [[0, 0], [0.5, -0.05], [1.5, -0.05], [1.66, 0.06, 'o'], [1.9, 0], [2.8, 0]], tilt: [[0, 0], [0.45, -0.1], [1.05, 0.1], [1.56, 0], [1.85, 0.1], [2.8, 0]], sq: [[0, 0], [0.4, -0.05], [1.45, -0.05], [1.66, 0.06], [2.0, -0.03], [2.8, 0]], r: [[0, { ...moves_1.FLAT, x: 0.5, y: -0.5, turn: -1.42, face: -1, size: 1.12 }], [1.52, CALL(1.12, -0.5, 0.5)], [1.8, CALL(0.98, -0.6, 0.0)], [2.05, CALL(1.12, -0.5, 0.5)], [2.35, null]] },
    /** Come here, you: a hand that calls, a wink. */
    beckons: { s: 1.9, big: 2, face: [[0.1, 'wink'], [1.1, 'playful']], z: [[0, 0], [0.4, 0.6, 'o'], [1.4, 0.6], [1.9, 0]], tilt: [[0, 0], [0.4, 0.15], [1.4, 0.13], [1.9, 0]], x: [[0, 0], [0.4, -0.13], [1.4, -0.13], [1.9, 0]], yaw: [[0, 0], [0.4, -0.12], [1.4, -0.12], [1.9, 0]], y: [[0, 0], [0.31, 0.02], [0.62, -0.05], [0.94, 0.02], [1.25, -0.05], [1.9, 0]], r: [[0, { ...moves_1.OPEN, x: 1.0, y: -0.28, turn: 0.15, size: 1.18, face: -1, becks: true }], [1.55, null]] },
    /** There, that's where you press: he makes room for it, his finger goes to it twice, and he looks at the man again. */
    invites: { s: 3.2, big: 2, face: [[0.1, 'happy'], [1.7, 'playful']], x: [[0, 0], [0.4, -0.2], [2.7, -0.2], [3.2, 0]], tilt: [[0, 0], [0.4, -0.1], [2.7, -0.08], [3.2, 0]], yaw: [[0, 0], [0.35, 0.42], [1.2, 0.4], [1.55, -0.05], [3.2, 0]], y: [[0, 0], [0.5, -0.03], [0.72, 0.03], [0.95, -0.03], [1.17, 0.03], [1.5, 0], [3.2, 0]], r: [[0, { ...moves_1.POINT, x: 0.98, y: 0.16, turn: 1.42, size: 1.16 }], [0.6, { ...moves_1.POINT, x: 1.14, y: 0.16, turn: 1.42, size: 1.16 }], [0.85, { ...moves_1.POINT, x: 1.0, y: 0.16, turn: 1.42, size: 1.16 }], [1.1, { ...moves_1.POINT, x: 1.14, y: 0.16, turn: 1.42, size: 1.16 }], [2.7, null]] },
    /** Just called, and in a moment he talks (Chaim, Dec 29, 10:35 AM: five seconds first): he settles, shakes himself straight and smooths himself down, comes a little nearer, looks the man in the eyes, takes a breath. FACE. */
    readies: { s: 3.3, big: 2, face: [[0, 'interested'], [1.05, 'happy']], y: [[0, 0], [0.2, -0.07], [0.5, 0.05, 'o'], [0.95, 0.02], [1.5, 0], [1.9, 0], [2.45, 0.05, 'o'], [2.75, 0.05], [3.3, 0]], sq: [[0, 0], [0.2, -0.07], [0.5, 0.05], [0.95, 0.02], [1.9, 0], [2.45, 0.085, 'o'], [2.75, 0.08], [3.05, -0.015], [3.3, 0]], tilt: [[0, 0], [0.26, 0], [0.4, 0.075], [0.55, -0.07], [0.7, 0.05], [0.85, -0.03], [1, 0], [1.5, 0.05], [2.9, 0.04], [3.3, 0]], down: [[0, 0], [0.3, 0.12], [0.8, 0.14], [1.15, -0.05], [1.9, 0], [2.45, -0.07], [3.0, 0.05], [3.3, 0]], z: [[0, 0], [0.9, 0], [1.4, 0.4, 'o'], [2.9, 0.4], [3.3, 0.15]], l: [[0.15, { ...moves_1.FLAT, x: 0.86, y: -0.12, turn: 2.75, face: -1, size: 0.96 }], [0.5, { ...moves_1.FLAT, x: 0.96, y: 0.42, turn: 2.85, face: -1, size: 0.96 }], [1.1, null]], r: [[0.15, { ...moves_1.FLAT, x: 0.86, y: -0.12, turn: 2.75, face: -1, size: 0.96 }], [0.5, { ...moves_1.FLAT, x: 0.96, y: 0.42, turn: 2.85, face: -1, size: 0.96 }], [1.1, null]] },
    /** A push of his finger goes through all of him. */ pokes: { s: 0.6, big: 1, y: [[0, 0], [0.07, -0.05], [0.18, -0.045], [0.36, 0.03], [0.6, 0]], down: [[0, 0], [0.07, 0.1], [0.18, 0.08], [0.4, -0.02], [0.6, 0]], sq: [[0, 0], [0.07, -0.05], [0.3, 0.04], [0.6, 0]] },
    /* he handles the screen (src/stage/pull.ts has the edge on the same clock). Without an edge there's nothing to hold */ pulls: { s: 0.9, big: 2, y: [[0, 0], [0.2, -0.05], [0.5, 0.05], [0.9, 0]] }, pushes: { s: 0.9, big: 2, y: [[0, 0], [0.2, 0.05], [0.5, -0.05], [0.9, 0]] }, dips: { s: 0.9, big: 2, y: [[0, 0], [0.4, -0.05], [0.9, 0]] }, tugs: { s: 0.9, big: 2, y: [[0, 0], [0.4, 0.05], [0.9, 0]] },
    puffs: { s: 3.4, big: 2, face: [[0, 'phew']], y: [[0, 0], [0.35, -0.24], ...[0.65, 0.95, 1.25, 1.55, 1.85, 2.15].map((t, i) => [t, i % 2 ? -0.26 : -0.17]), [2.6, -0.1], [3.4, 0]], sq: [[0, 0], [0.35, -0.08], ...[0.65, 0.95, 1.25, 1.55, 1.85, 2.15].map((t, i) => [t, i % 2 ? -0.09 : 0.03]), [2.6, 0], [3.4, 0]], down: [[0, 0], [0.35, 0.32], [1.7, 0.26], [2.6, -0.04], [3.4, 0]], l: [[0, KNEES], [2.4, null]], r: [[0, KNEES], [1.7, { ...moves_1.FLAT, x: 0.24, y: -0.52, turn: -0.95, face: -1 }], [2.1, { ...moves_1.FLAT, x: 0.8, y: -0.5, turn: 0.3, face: -1 }], [2.5, null]] },
    /** The change to B (stage/swing.ts): up on his toes, a long pull down into his knees, a leap, and he drops behind the edge. Where he is says swing.ts, here is only how he looks doing it. */ swings: { s: 2.4, big: 3, face: [[0, 'determined'], [1.36, 'excited'], [1.96, 'beam']], sq: [[0, 0], [0.12, -0.16], [0.3, 0.16], [0.44, 0.1], [0.6, -0.1], [0.8, 0.04], [0.92, 0.1], [1.34, -0.26], [1.52, 0.2], [1.76, 0.1], [2.06, -0.17], [2.2, 0.05], [2.4, 0]], tilt: [[0, 0], [0.44, 0.1], [0.66, -0.12], [0.88, 0.06], [1.3, 0], [1.6, 0.2], [1.84, -0.08], [2.06, 0]], down: [[0, 0], [0.14, 0.1], [0.3, -0.34], [0.86, -0.3], [1.34, 0.2], [1.56, -0.26], [1.94, 0.18], [2.3, 0]] },
    /** And back to A: a jump over the edge, down on his feet, and he lifts it with his whole strength up over his head. */ slides: { s: 1.7, big: 3, face: [[0, 'playful'], [0.56, 'determined'], [1.28, 'proud']], sq: [[0, 0], [0.12, -0.14], [0.3, 0.16], [0.52, 0.1], [0.7, -0.26], [0.98, -0.04], [1.24, 0.15], [1.42, 0.03], [1.7, 0]], tilt: [[0, 0], [0.24, 0.14], [0.48, -0.12], [0.7, 0], [1.7, 0]], down: [[0, 0], [0.2, 0.14], [0.66, 0.24], [1.2, -0.3], [1.45, 0]] },
};
const GRIP = { ...moves_1.LOOSE, c: [0.5, 0.52, 0.55, 0.6], x: 0.72, edge: 0.03, turn: 0.12, face: -1, size: 1 }, HOLD = { ...GRIP, holds: true }, DRUM = { ...GRIP, x: 0.8, turn: 0.35, drums: true }, SLAP = (t, up) => [t, up ? { ...moves_1.FLAT, x: 0.86, y: 0.02, turn: 0.5, size: 1.06 } : { ...moves_1.FLAT, x: 0.8, edge: 0.0, turn: 0.9, face: -1, size: 1.06 }], BANG = (t, up) => [t, up ? { ...moves_1.FIST, x: 0.88, y: -0.12, turn: 0.1, size: 1.06 } : { ...moves_1.FIST, x: 0.8, edge: 0.02, turn: 0.4, size: 1.06 }];
/** The same ones when he leans over the edge of his Kleegr, big, without legs and with his head right under the line: down instead of up, to the side, and his hands on the edge. */
exports.LEANING = {
    jump: { s: 1.7, big: 3, face: [[0, 'excited']], y: [[0, 0], [0.3, -0.62], [0.36, -0.6], [0.62, 0.06, 'o'], [0.86, -0.16], [1.1, 0.05], [1.36, -0.05], [1.7, 0]], sq: [[0, 0], [0.3, -0.13], [0.5, 0.15], [0.66, 0.05], [0.86, -0.1], [1.1, 0.06], [1.7, 0]], tilt: [[0, 0], [0.62, 0], [0.86, 0.1], [1.1, -0.09], [1.36, 0.04], [1.7, 0]], l: [[0, GRIP], [0.34, UP], [1.2, null]], r: [[0, GRIP], [0.34, UP], [1.2, null]] },
    bounce: { s: 1.25, big: 2, face: [[0, 'happy']], x: [[0, 0], [0.25, 0.11], [0.6, -0.1], [0.92, 0.05], [1.25, 0]], y: [[0, 0], [0.12, -0.1], [0.27, 0.03], [0.43, -0.1], [0.6, 0.03], [0.77, -0.07], [0.95, 0.02], [1.25, 0]], sq: [[0, 0], [0.12, -0.06], [0.27, 0.05], [0.43, -0.06], [0.6, 0.05], [0.77, -0.04], [1.25, 0]], tilt: [[0, 0], [0.27, 0.19], [0.6, -0.17], [0.92, 0.08], [1.25, 0]] },
    slump: { s: 3.2, big: 2, face: [[0.1, 'sad']], y: [[0, 0], [0.24, 0.04], [0.85, -0.24], [2.4, -0.22], [3.2, 0]], sq: [[0, 0], [0.24, 0.06], [0.9, -0.15], [2.4, -0.12], [3.2, 0]], tilt: [[0, 0], [0.95, 0.2], [1.8, 0.15], [3.2, 0]], x: [[0, 0], [0.95, 0.08], [2.4, 0.07], [3.2, 0]], l: [[0.3, { ...moves_1.FLAT, x: 0.8, edge: 0.0, turn: 1.3, face: -1, size: 1 }], [2.7, null]], r: [[0.3, { ...moves_1.FLAT, x: 0.8, edge: 0.0, turn: 1.3, face: -1, size: 1 }], [2.7, null]] },
    startled: { s: 2.7, big: 3, face: [[0, 'startled'], [1.1, 'peers'], [2.0, 'curious']], y: [[0, 0], [0.12, 0.05, 'o'], [0.55, 0.05], [0.85, -0.6, 'i'], [1.75, -0.52], [2.2, 0.02], [2.7, 0]], x: [[0, 0], [0.14, -0.16, 'o'], [0.55, -0.16], [0.85, 0], [2.7, 0]], sq: [[0, 0], [0.1, 0.17], [0.55, 0.09], [0.9, -0.12], [1.75, -0.08], [2.2, 0.06], [2.7, 0]], tilt: [[0, 0], [0.14, -0.13], [0.55, -0.1], [0.85, 0], [2.7, 0]], yaw: [[0, 0], [1.0, 0], [1.2, 0.32], [1.55, -0.32], [1.8, 0], [2.7, 0]], l: [[0, WIDE], [0.55, GRIP], [2.3, null]], r: [[0, WIDE], [0.55, GRIP], [2.3, null]] },
    ducks: { s: 3.8, big: 3, face: [[0, 'oops'], [1.5, 'peers'], [2.9, 'giggles']], y: [[0, 0], [0.14, 0.04], [0.7, -1.86, 'i'], [1.3, -1.86], [1.75, -0.62], [2.65, -0.6], [2.95, 0.05, 'o'], [3.3, -0.06], [3.8, 0]], z: [[0, 0], [2.65, 0], [2.95, 0.9, 'o'], [3.3, 0.7], [3.8, 0]], sq: [[0, 0], [0.14, 0.08], [0.6, -0.1], [2.65, -0.06], [2.92, 0.14], [3.3, -0.05], [3.8, 0]], yaw: [[0, 0], [1.75, 0], [2.0, 0.42], [2.4, -0.42], [2.65, 0], [3.8, 0]], l: [[0, GRIP], [2.75, { ...moves_1.OPEN, x: 1.0, y: -0.2, turn: 0.35, size: 1.05 }], [3.4, null]], r: [[0, GRIP], [2.75, { ...moves_1.OPEN, x: 1.0, y: -0.2, turn: 0.35, size: 1.05 }], [3.4, null]] },
    hides: { s: 3.8, big: 2, face: [[0, 'oops'], [1.5, 'worried'], [2.9, 'giggles']], y: [[0, 0], [0.14, 0.04], [0.7, -1.86, 'i'], [1.7, -1.86], [2.3, -0.62], [2.95, -0.6], [3.4, 0], [3.8, 0]], yaw: [[0, 0], [2.3, 0], [2.5, 0.3], [2.75, -0.3], [2.95, 0], [3.8, 0]], l: [[0, GRIP], [3.3, null]], r: [[0, GRIP], [3.3, null]] },
    laughs: { ...exports.ACTS.laughs, s: 2.2, y: [[0, 0], ...[0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.05, 1.2, 1.35, 1.5].map((t, i) => [t, (i % 2 ? 0.02 : -0.11) * (1 - i * 0.05)]), [2.2, 0]], tilt: [[0, 0], [0.4, 0.15], [1.2, -0.1], [2.2, 0]], sq: [[0, 0], ...[0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.05, 1.2, 1.35, 1.5].map((t, i) => [t, i % 2 ? 0.05 : -0.06]), [2.2, 0]], /* he bangs on the edge */ r: [SLAP(0.05, true), SLAP(0.3, false), SLAP(0.48, true), SLAP(0.66, false), SLAP(0.84, true), SLAP(1.02, false), SLAP(1.2, true), SLAP(1.38, false), [1.8, null]], l: [[0.05, GRIP], [1.8, null]] },
    stomps: { s: 1.5, big: 2, face: [[0, 'indignant']], y: [[0, 0], [0.22, 0.05], [0.36, -0.12, 'i'], [0.6, 0.02], [0.82, 0.04], [0.96, -0.12, 'i'], [1.2, 0.01], [1.5, 0]], sq: [[0, 0], [0.22, 0.06], [0.37, -0.1], [0.6, 0.04], [0.82, 0.05], [0.97, -0.1], [1.2, 0.03], [1.5, 0]], l: [BANG(0, true), BANG(0.26, false), BANG(0.55, true), BANG(0.86, false), [1.25, null]], r: [BANG(0, true), BANG(0.26, false), BANG(0.55, true), BANG(0.86, false), [1.25, null]] },
    readies: { ...exports.ACTS.readies, x: [[0, 0]], l: [[0.15, { ...moves_1.FLAT, x: 0.9, y: -0.3, turn: 2.75, face: -1, size: 0.96 }], [0.5, { ...moves_1.FLAT, x: 0.98, y: 0.16, turn: 2.85, face: -1, size: 0.96 }], [1.05, GRIP], [3.1, null]], r: [[0.15, { ...moves_1.FLAT, x: 0.9, y: -0.3, turn: 2.75, face: -1, size: 0.96 }], [0.5, { ...moves_1.FLAT, x: 0.98, y: 0.16, turn: 2.85, face: -1, size: 0.96 }], [1.05, GRIP], [3.1, null]] },
    looks_over: { s: 2.6, big: 1, face: [[0.3, 'impressed']], x: [[0, 0], [0.16, -0.04], [0.65, 0.2], [1.9, 0.18], [2.6, 0]], tilt: [[0, 0], [0.16, -0.05], [0.65, 0.3], [1.9, 0.27], [2.6, 0]], down: [[0, 0], [0.65, 0.14], [1.9, 0.12], [2.6, 0]], y: [[0, 0], [0.65, 0.03], [1.9, 0.03], [2.6, 0]], l: [[0.1, GRIP], [2.1, null]], r: [[0.1, GRIP], [2.1, null]] },
    peek: { ...exports.ACTS.peek, x: [[0, 0], [0.25, -0.06], [0.75, 0.3], [2.2, 0.28], [3, 0]], tilt: [[0, 0], [0.25, -0.06], [0.8, 0.27], [2.2, 0.24], [2.75, -0.03], [3, 0]], l: [[0.2, GRIP], [2.5, null]] },
    taps: { s: 3.4, big: 1, face: [[0.2, 'eye_roll']], tilt: [[0, 0], [0.5, 0.1], [2.8, 0.1], [3.4, 0]], yaw: [[0, 0], [0.8, 0], [1.2, 0.35], [2.1, 0.35], [2.5, 0], [3.4, 0]], y: [[0, 0], [0.5, -0.05], [2.8, -0.05], [3.4, 0]], l: [[0, GRIP], [3, null]], r: [[0, DRUM], [3, null]] },
    rocks: { s: 3.8, big: 1, face: [[0.2, 'smirk']], x: [0, 0.1, -0.1, 0.1, -0.08, 0].map((v, i) => [i * 0.76, v]), tilt: [0, 0.12, -0.12, 0.12, -0.1, 0].map((v, i) => [i * 0.76, v]), l: [[0, DRUM], [3.4, null]], r: [[0, DRUM], [3.4, null]] },
    bows: { ...exports.ACTS.bows, y: [[0, 0], [0.2, 0.04], [0.8, -0.34], [1.05, -0.44], [1.45, -0.34], [2.1, 0.03], [2.8, 0]], down: [[0, 0], [0.2, -0.1], [0.8, 0.34], [1.45, 0.3], [2.1, -0.08], [2.8, 0]], r: [[0.1, { ...moves_1.FLAT, x: 0.62, edge: 0.0, turn: -1.3, face: -1 }], [0.95, WIDE], [1.6, null]] },
    /** Hands on the edge, down to get under it, and up with it: one pull, and with all of him the second one. */
    pulls: { s: 1.55, big: 2, face: [[0.05, 'determined'], [0.98, 'proud']], y: [[0, 0], [0.24, -0.15], [0.32, -0.17], [0.58, 0.0, 'o'], [0.7, -0.06], [0.94, 0.04, 'o'], [1.16, -0.04], [1.55, 0]], sq: [[0, 0], [0.26, -0.1], [0.34, -0.11], [0.56, 0.05], [0.7, -0.05], [0.92, 0.06], [1.14, -0.05], [1.55, 0]], down: [[0, 0], [0.24, 0.16], [0.6, -0.08], [0.7, 0.05], [0.94, -0.16], [1.55, 0]], tilt: [[0, 0], [0.32, 0.06], [0.6, -0.05], [0.72, 0.05], [0.96, -0.02], [1.55, 0]], l: [[0, GRIP], [0.2, HOLD], [1.24, null]], r: [[0, GRIP], [0.2, HOLD], [1.24, null]] },
    /** Over it, his weight on both hands, and down it goes; it lands, and he pops up behind it. */
    pushes: { s: 1.5, big: 2, face: [[0.05, 'playful'], [0.86, 'happy']], y: [[0, 0], [0.22, 0.06], [0.32, 0.06], [0.66, -0.14, 'i'], [0.84, 0.03, 'o'], [1.08, -0.04], [1.5, 0]], sq: [[0, 0], [0.24, 0.05], [0.62, -0.08], [0.7, -0.12], [0.86, 0.05], [1.1, -0.05], [1.5, 0]], down: [[0, 0], [0.26, 0.12], [0.66, 0.2], [0.86, -0.12], [1.5, 0]], l: [[0, GRIP], [0.18, HOLD], [1.0, null]], r: [[0, GRIP], [0.18, HOLD], [1.0, null]] },
    /** For himself: down with it, a look over it to both sides, and it slips out of his hands. */
    dips: { s: 3.3, big: 2, face: [[0.1, 'playful'], [0.9, 'peers'], [2.2, 'oops'], [2.7, 'giggles']], y: [[0, 0], [0.26, 0.08], [0.75, -0.08], [1.1, 0.02], [2.05, 0.02], [2.3, 0.03, 'o'], [2.6, -0.08], [3.3, 0]], sq: [[0, 0], [0.26, 0.03], [0.75, -0.07], [1.1, 0], [2.1, -0.05], [2.34, 0.05], [2.6, -0.06], [3.3, 0]], yaw: [[0, 0], [0.9, 0], [1.2, 0.36], [1.5, 0.34], [1.8, -0.34], [2.05, -0.3], [2.3, 0], [3.3, 0]], tilt: [[0, 0], [0.9, 0], [1.2, 0.08], [1.8, -0.08], [2.3, 0], [3.3, 0]], l: [[0, GRIP], [0.22, HOLD], [2.12, { ...moves_1.OPEN, x: 1.08, y: -0.34, turn: 0.4, size: 1.05 }], [2.75, null]], r: [[0, GRIP], [0.22, HOLD], [2.12, { ...moves_1.OPEN, x: 1.08, y: -0.34, turn: 0.4, size: 1.05 }], [2.75, null]] },
    /** It doesn't give. Once more, with everything. Then it has to stay. */
    tugs: { s: 3.0, big: 2, face: [[0.05, 'determined'], [1.0, 'indignant'], [1.75, 'phew']], y: [[0, 0], [0.3, -0.14], [0.5, 0.07, 'o'], [0.66, 0.04], [0.92, -0.16], [1.14, 0.1, 'o'], [1.28, 0.05], [1.42, 0.11], [1.62, -0.02], [2.2, -0.12], [3.0, 0]], sq: [[0, 0], [0.3, -0.1], [0.5, 0.05], [0.66, 0.02], [0.92, -0.12], [1.14, 0.06], [1.28, 0.01], [1.42, 0.07], [1.66, -0.08], [2.2, -0.06], [3.0, 0]], tilt: [[0, 0], [0.5, 0.05], [0.9, 0], [1.14, 0.09], [1.28, -0.07], [1.42, 0.08], [1.62, 0], [3.0, 0]], down: [[0, 0], [0.3, 0.14], [0.5, -0.08], [0.92, 0.16], [1.14, -0.12], [1.66, 0.1], [3.0, 0]], l: [[0, GRIP], [0.2, HOLD], [2.4, null]], r: [[0, GRIP], [0.2, HOLD], [1.72, { ...moves_1.FLAT, x: 0.62, y: -0.62, turn: -0.7, face: -1 }], [2.4, null]] },
    puffs: { ...exports.ACTS.puffs, y: [[0, 0], [0.35, -0.16], ...[0.65, 0.95, 1.25, 1.55, 1.85, 2.15].map((t, i) => [t, i % 2 ? -0.18 : -0.08]), [2.6, -0.05], [3.4, 0]], down: [[0, 0], [0.35, 0.1], [2.6, 0], [3.4, 0]], l: [[0, GRIP], [2.4, null]] },
};
/** For the checks. */ exports.FINGERS = COUNT;
const acted = (w) => Object.prototype.hasOwnProperty.call(exports.ACTS, w);
exports.acted = acted;
/** How it feels to have that face: good or bad (-1 to 1), how much is going on in him (0 to 1), and what his body may do with it. */
const FEELS = {
    smile: [0.35, 0.3], happy: [0.6, 0.5, ['bounce', 'perks']], beam: [0.9, 0.8, ['jump', 'bounce']], excited: [0.9, 1, ['jump', 'bounce']], loves_it: [0.9, 0.8, ['jump', 'bounce']], proud: [0.7, 0.5, ['proud', 'proud', 'bows']], cool: [0.5, 0.4, ['proud', 'rocks']], thankful: [0.6, 0.4, ['bows', 'nods']],
    laughs: [0.8, 0.9, ['laughs']], tears_of_joy: [0.9, 1, ['laughs']], giggles: [0.7, 0.7, ['laughs', 'bounce']], playful: [0.7, 0.8, ['bounce', 'peek']], silly: [0.7, 0.9, ['bounce']], wink: [0.5, 0.4], smirk: [0.4, 0.4, ['rocks']], shy: [0.2, 0.3, ['hides', 'caught']],
    curious: [0.3, 0.5, ['leans', 'leans', 'perks']], interested: [0.3, 0.5, ['leans']], peers: [0.2, 0.5, ['leans']], asks: [0.2, 0.4, ['leans']], impressed: [0.6, 0.6, ['perks', 'leans']], idea: [0.6, 0.9, ['perks']], puzzled: [-0.1, 0.4, ['scratches']], doubts: [-0.2, 0.4, ['scratches']], thinks: [0, 0.3],
    wow: [0.5, 0.9, ['startled', 'perks']], amazed: [0.7, 1, ['startled']], mind_blown: [0.7, 1, ['startled']], startled: [0, 1, ['startled']], scared: [-0.5, 1, ['startled']], oops: [-0.3, 0.7, ['caught']], eye_roll: [-0.1, 0.4], indignant: [-0.4, 0.8, ['stomps']], cross: [-0.6, 0.8, ['stomps']],
    cares: [-0.45, 0.2, ['leans']], comforts: [-0.3, 0.2, ['leans']], worried: [-0.5, 0.5, ['slump']], sad: [-0.8, 0.1, ['slump']], cries: [-1, 0.2, ['slump']], sorry: [-0.6, 0.2, ['slump']], pleads: [-0.4, 0.3], relieved: [0.4, 0.2, ['sighs']], phew: [0.4, 0.3, ['sighs']], determined: [0.4, 0.7, ['nods']], sleepy: [-0.1, 0], yawns: [-0.1, 0, ['stretches']],
};
class S {
    x;
    k;
    d;
    v = 0;
    constructor(x, k, d) {
        this.x = x;
        this.k = k;
        this.d = d;
    }
    go(to, dt) { const n = Math.max(1, Math.ceil(dt / 0.017)), h = dt / n, c = 2 * this.d * Math.sqrt(this.k); for (let i = 0; i < n; i++) {
        this.v += ((to - this.x) * this.k - this.v * c) * h;
        this.x += this.v * h;
    } return this.x; }
}
/** What a word is, as far as a hand is concerned. */ const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, first: 1, second: 2, third: 3, once: 1, twice: 2, both: 2 };
const YOU = /^(?:you|your|yours|yourself|you're|you've|you'll|you'd)$/, ME = /^(?:me|my|mine|myself|i)$/, NOT = /^(?:no|not|never|none|nothing|nobody|without|zero|can't|don't|doesn't|won't|didn't|isn't|stop|gone)$/, ALL = /^(?:all|every|everything|everybody|everyone|everywhere|whole|always|entire|anything|anywhere|together|full)$/, BIG = /^(?:big|bigger|biggest|huge|more|most|grow|grows|growing|great|long|lots|many|hundreds?|thousands?|million)$/, SMALL = /^(?:small|little|tiny|just|only|quick|short|bit|less|few|single|simple|exactly)$/, NEXT = /^(?:then|next|after|afterwards|automatically|goes|sends?|again|keeps|follows|comes)$/, TURN = /^(?:but|instead|or|though|however|except|rather|while)$/, HERE = /^(?:here|there|this|look|see|watch|these|that's|here's)$/, SMALLS = new Set('a an the to of in on at is are was be it its it\'s and so for with from as by if up do does did has have had he she they we us our their his her him them that what which who when where how can could would will'.split(' '));
class Acts {
    rnd;
    now = { x: 0, y: 0, yaw: 0, down: 0, tilt: 0, sq: 0, z: 0 }; /** Where he goes by himself, in parts of the ball. */
    goes = 0; /** How much he taps his foot. */
    foot = 0; /** For our own checks. */
    log = [];
    t = 0;
    runs = [];
    lastAt = -99;
    bigAt = -99;
    had = [];
    feel = { v: new S(0, 9, 1), a: new S(0.3, 9, 1), v0: 0, a0: 0.3, till: 0 };
    hip = new S(0, 13, 0.85);
    shift = { at: 2, to: 0 };
    on = new S(1, 60, 1);
    ear = new S(0, 26, 0.8);
    side = { to: 1, at: 0, x: new S(0, 16, 0.9) };
    jelly = new S(0, 190, 0.26);
    sways = new S(0, 24, 0.7);
    turns = new S(0, 24, 0.75);
    gait = new S(0, 60, 1);
    steps = 0;
    was = { wx: 0, talks: false, hears: false, thinks: false, talk: 0 };
    /** It makes that face, for so long. */ face = () => { };
    constructor(rnd = Math.random) {
        this.rnd = rnd;
    }
    /** The one door. sure: somebody asked for it. false: not now. */
    starts(name, o = {}) {
        const a = (this.ctx?.edge !== undefined ? exports.LEANING[name] : undefined) ?? exports.ACTS[name], t = this.t, sure = !!o.sure;
        if (!this.ctx && !sure)
            return false;
        if (this.ctx && (this.ctx.rests || this.ctx.busy || (this.ctx.still && !sure)))
            return false;
        if (!sure) {
            if (t - this.lastAt < (a.big === 1 ? 1.1 : 1.8) || (a.big > 1 && t - this.bigAt < (a.big === 3 ? 9 : 5)) || (this.ctx?.points && a.big > 1) || (this.had[0] === name && t - this.lastAt < 14))
                return false;
        }
        for (const q of this.runs)
            q.out = true;
        this.runs = this.runs.slice(-2);
        this.runs.push({ a, faces: o.faced ? [] : [...(a.face ?? [])], name, from: t, k: lim(o.k ?? 0.9, 0.2, 1.15) * (0.92 + 0.16 * this.rnd()), side: o.side ?? (this.rnd() < 0.5 ? 1 : -1), pace: o.pace ?? 0.94 + 0.14 * this.rnd(), w: 1, out: false });
        this.lastAt = t;
        if (a.big > 1)
            this.bigAt = t;
        this.had = [name, ...this.had].slice(0, 3);
        this.log.push({ t, is: name });
        if (this.log.length > 80)
            this.log.shift();
        return true;
    }
    /** He's spoken to, or something else counts now: what he was doing lets go. */ letsGo() { for (const r of this.runs)
        r.out = true; }
    /** He was waiting, and now he's himself again, this very moment. */ wakes() { if (this.ctx)
        this.ctx = { ...this.ctx, rests: false }; }
    /** Which one, for whoever wants to know. */ get is() { const r = this.runs[this.runs.length - 1]; return r && !r.out ? r.name : ''; }
    /** The face he makes now, how strongly, for how long: his body feels the same. */
    feels(f, k, s) {
        const q = FEELS[f];
        if (!q)
            return;
        this.feel.v0 = q[0] * k;
        this.feel.a0 = q[1] * lim(k * 1.2);
        this.feel.till = this.t + s + 0.6;
        if (!q[2] || k >= 1 /* he was asked for this face: nothing may duck away with it */)
            return;
        const l = q[2].filter((n) => !this.had.slice(0, 2).includes(n) || q[2].length === 1), n = l[Math.floor(this.rnd() * l.length)] ?? q[2][0];
        // a small face stays in his face; a strong one goes through all of him
        if (k >= 0.5 && this.rnd() < (exports.ACTS[n].big === 1 ? 0.6 : exports.ACTS[n].big === 2 ? 0.7 : 0.8) * lim((k - 0.35) * 2.4))
            this.starts(n, { k: 0.45 + 0.6 * k, faced: true });
    }
    /** Where the man stands, -1 to 1 from the middle, and how many there are. null: nobody seen. */ him(p) { if (!p) {
        this.man = null;
        return;
    } const n = p.many ?? 1; if (this.man && n > this.man.many)
        this.starts('perks', { side: p.x > 0 ? 1 : -1 }); this.man = { x: lim(p.x, -1, 1), many: n }; }
    man = null;
    over = { x: 0, at: 0 };
    /** A little push from outside: a finger, a word, the floor. */ pushes(k = 1) { this.jelly.v += 1.5 * k; }
    /* ── his hands talk along ── */
    say = null;
    saidAt = -9;
    rank = 0; /** A step to the side with a new thought, in parts of how far he may go. */
    stroll = 0;
    bends = new S(0, 40, 0.7);
    lows = new S(0, 40, 0.7);
    hand1 = 1;
    spoken = '';
    word = -1;
    words = null;
    /** The words of the sentence he's saying, and at which one he is (klAi.mouth). */ speaks(m) { if (!m) {
        this.words = null;
        return;
    } if (m.id !== this.spoken) {
        this.spoken = m.id;
        this.word = -1;
        this.counted = 0;
    } this.words = m; this.lists(m.words); const n = Math.floor(m.at + m.rate * 0.28); /* a hand sets out before the word is there */ /* a hand sets out before the word is there */ for (let i = this.word + 1; i <= n && i < m.words.length; i++) {
        this.word = i;
        if (i >= n - 2)
            this.meets(m.words, i);
    } }
    /** He names several things in a row, whatever they are (Chaim, Dec 28, 10:04 PM: "he wants to say we have conversations, pipelines, and email blasting"): the fingers go along. Which word begins the how manieth one. */
    counts = new Map();
    counted = 0;
    lists(w) {
        if (w.length === this.counted)
            return;
        this.counted = w.length;
        this.counts.clear();
        const and = (x) => /^(?:and|or|plus|&)$/i.test(x);
        for (let a = 0, b = 0; b < w.length; b++) {
            if (!/[.!?:]["')]*$/.test(w[b]) && b < w.length - 1)
                continue;
            const cut = [];
            for (let i = a; i < b; i++)
                if (/[,;]$/.test(w[i]))
                    cut.push(i);
            const last = cut[cut.length - 1];
            if (cut.length) {
                const from = cut.map((c) => c + 1); /* a, b and c */
                const x = w.findIndex((q, i) => i > last + 1 && i < b && and(q));
                if (x > 0 && !and(w[last + 1]))
                    from.push(x + 1);
                const heads = [cut[0], ...from.map((i) => (and(w[i]) ? i + 1 : i))], size = heads.slice(1).map((h, i) => (heads[i + 2] ?? b + 1) - h);
                const plain = [w[a], ...heads.slice(1).map((h) => w[h])].every((q, n) => !(x > 0 ? /^(?:if|when|because|but|which|so|well|oh|yes|yeah|no|okay|ok|right|then|look|see)\b/i : /^(?:if|when|because|but|which|so|well|oh|yes|yeah|no|okay|ok|right|then|look|see|i|i'm|i'll|you|you're|he|they|it|it's|that|that's|this|there|not)\b/i).test(q) || (n === 0 && a !== cut[0]));
                if (plain && heads.length >= 3 && size.slice(0, -1).every((n) => n >= 1 && n <= 5) && size[size.length - 1] <= 7)
                    heads.forEach((h, n) => { /* "... and everything in one place": no finger any more, both hands go together around it (Chaim, Dec 28, 10:02 PM) */ if (n < heads.length - 1 || !/^(?:everything|all|everybody|everyone)\b/i.test(w[h]))
                        this.counts.set(h, n + 1); });
            }
            a = b + 1;
        }
    }
    meets(w, i) {
        const c = this.ctx;
        if (!c || c.still || c.busy || c.rests || !c.talks)
            return;
        const raw = w[i], x = raw.toLowerCase().replace(/[\u2019]/g, '\'').replace(/[^a-z0-9']/g, ''), next = (w[i + 1] ?? '').toLowerCase(), gap = this.t - this.saidAt, end = /[.!?]["')]*$/.test(raw), E = 0.75 + 0.35 * this.feel.a.x, h = this.hand1, one = (p, q) => (h === 1 ? { r: p, r2: q, s: 1.1, k: E, yaw: 0.24, tilt: 0.09 } : { l: p, l2: q, s: 1.1, k: E, yaw: -0.24, tilt: -0.09 }), both = (p, q) => ({ l: p, r: p, l2: q, r2: q, s: 1.2, k: E });
        let g = null, least = 0.8, rank = 1;
        const steps = (d) => { this.stroll = lim(this.stroll + d, -0.5, 0.5); };
        const many = this.counts.get(i);
        if (many) {
            const n = COUNT[(many - 1) % 5], q = { ...n, x: 0.98, y: -0.3, turn: 0.1, size: 1.14 }, p = { ...n, x: 0.96, y: -0.12, turn: 0.1, size: 1.04 }, other = many > 5 ? { ...moves_1.OPEN, x: 1.0, y: -0.24, turn: 0.15, size: 1.08 } : undefined;
            g = { ...(h === 1 ? { r: p, r2: q, l: other } : { l: p, l2: q, r: other }), s: 2.2, k: E, yaw: 0.12 * h, tilt: 0.05 * h * (many % 2 ? 1 : -1) };
            least = 0.05;
            rank = 4;
        }
        else if (this.rank === 4 && gap < 1.9 && [...this.counts.keys()].some((k) => k > i && k - i < 6))
            return; // still counting
        else if (/\?["')]*$/.test(raw)) {
            g = { ...both({ ...moves_1.SOFT, x: 1.0, y: 0.22, turn: 0.7 }, { ...moves_1.SOFT, x: 1.16, y: 0.06, turn: 1.3 }), s: 1.8, tilt: 0.15 * h, down: 0.12, low: 0.1 };
            least = 0.3;
            rank = 3;
        }
        else if (NUM[x] && !/^(?:hundred|thousand|million|percent|o'clock|thing|of|day|place)/.test(next)) {
            g = { ...one({ ...COUNT[NUM[x] - 1], x: 0.98, y: -0.14, turn: 0.1, size: 1.02 }, { ...COUNT[NUM[x] - 1], x: 1.0, y: -0.34, turn: 0.12, size: 1.14 }), s: 1.3 };
            least = 0.12;
            rank = 3;
        }
        else if (NOT.test(x)) {
            g = { ...both({ ...moves_1.FLAT, x: 0.3, y: 0.44, turn: 0.2 }, { ...moves_1.FLAT, x: 1.22, y: 0.4, turn: 1.55 }), s: 0.95, shakes: 1 };
            least = 0.4;
            rank = 2;
        }
        else if (ALL.test(x)) {
            g = { ...both({ ...moves_1.OPEN, x: 0.7, y: 0.2, turn: 0.3 }, { ...moves_1.OPEN, x: 1.3, y: -0.3, turn: 0.8, size: 1.1 }), s: 1.3, down: -0.14, low: -0.05 };
            least = 0.4;
            rank = 2;
        }
        else if (TURN.test(x)) {
            this.hand1 = h === 1 ? -1 : 1;
            this.shift = { at: this.t + 3, to: -Math.sign(this.shift.to || 1) * 0.9 };
            g = { ...(h === 1 ? { l: { ...moves_1.SOFT, x: 1.1, y: 0.0, turn: 0.9 } } : { r: { ...moves_1.SOFT, x: 1.1, y: 0.0, turn: 0.9 } }), s: 1.1, k: E, yaw: -0.3 * h, tilt: -0.13 * h };
            rank = 2;
            steps(-0.28 * h);
        }
        else if (BIG.test(x))
            g = { ...both({ ...moves_1.SOFT, x: 0.8, y: 0.2, turn: 0.05, face: 0.5 }, { ...moves_1.SOFT, x: 1.32, y: -0.08, turn: 0.12, face: 0.6, size: 1.08 }), s: 1.1, down: -0.08 };
        else if (SMALL.test(x))
            g = one({ ...PINCH, x: 0.96, y: 0.16, turn: 0.1 }, { ...PINCH, x: 0.96, y: -0.14, turn: 0.05, size: 1.08 });
        else if (NEXT.test(x)) {
            this.hand1 = h === 1 ? -1 : 1;
            g = { ...one({ ...moves_1.SOFT, x: 1.04, y: 0.14, turn: 0.8 }), rolls: h, s: 1.15 };
            steps(0.22 * h);
        }
        else if (HERE.test(x) && !c.points)
            g = one({ ...moves_1.SOFT, x: 0.98, y: 0.3, turn: c.page === 1 ? 2.0 : 0.9, face: 1 }, { ...moves_1.SOFT, x: 1.14, y: c.page === 1 ? 0.52 : -0.3, turn: c.page === 1 ? 2.3 : 0.5 });
        else if (YOU.test(x)) {
            g = one({ ...moves_1.SOFT, x: 0.9, y: 0.34, turn: 0.9 }, { ...moves_1.SOFT, x: 0.82, y: 0.2, turn: 0.42, size: 1.16 });
            least = 1.3;
        }
        else if (ME.test(x)) {
            g = one({ ...moves_1.FLAT, x: 0.24, y: 0.56, turn: -1.0, face: -1 });
            least = 2.4;
        }
        else if (!SMALLS.has(x) && x.length > 4) {
            const u = -0.05 + 0.2 * this.rnd(), v = this.rnd();
            g = v < 0.3 ? both({ ...moves_1.SOFT, x: 1.0, y: u + 0.14, turn: 0.6 }, { ...moves_1.SOFT, x: 1.08, y: u + 0.02, turn: 0.85 }) : v < 0.65 ? one({ ...PINCH, x: 0.98, y: u - 0.12, turn: 0.2 }, { ...PINCH, x: 0.98, y: u + 0.12, turn: 0.35 }) : one({ ...moves_1.SOFT, x: 1.02, y: u + 0.12, turn: 0.6 }, { ...moves_1.SOFT, x: 1.12, y: u - 0.04, turn: 0.95 });
            least = 1.25;
            if (v > 0.8)
                this.hand1 = h === 1 ? -1 : 1;
        }
        if (g && gap > (rank > this.rank ? Math.min(least, 0.22) : least)) {
            this.rank = rank;
            this.say = { ...g, from: this.t };
            this.saidAt = this.t;
            this.sways.v += (g.tilt ?? 0) * 5;
            this.jelly.v += 0.95 * E;
        }
        else if (!SMALLS.has(x) && x.length > 3)
            this.jelly.v += 0.4 * E;
        if (end)
            this.jelly.v -= 0.6;
    }
    ctx = null;
    /** On the edge it stays where it is while the rest of him goes down behind it; and none goes down behind it. */ lies(p, side) {
        const c = this.ctx, e = c.edge, t = this.t;
        if (p.becks) {
            const w = 0.5 + 0.5 * sin(t * 10);
            p = { ...p, c: [0.08 + 0.72 * w, 0.06 + 0.74 * w, 0.08 + 0.74 * w, 0.12 + 0.72 * w], turn: (p.turn ?? 0) - 0.22 * w, y: (p.y ?? 0) + 0.05 * w };
        }
        if (p.drums)
            p = { ...p, /* never one finger by itself in the air */ c: [0, 1, 2, 3].map((i) => 0.5 + 0.17 * sin(t * 12 - i * 0.6 + (side > 0 ? 0 : 1.6))) };
        if (e === undefined)
            return p; /* he leans, the edge doesn't */
        const T = this.now.tilt, y = (e + this.now.y - side * (p.x ?? 0.7) * sin(T)) / Math.cos(T);
        return p.edge !== undefined ? { ...p, y: y - p.edge } : (p.y ?? 0) > y - 0.02 ? { ...p, y: y - 0.02 } : p;
    }
    /** Where that hand goes now, on top of hanging down. null: nothing special. */
    hand(side) {
        const c = this.ctx, t = this.t;
        if (!c || c.busy || c.rests)
            return null;
        for (let i = this.runs.length - 1; i >= 0; i--) {
            const q = this.runs[i];
            if (q.out)
                continue;
            const l = (side * q.side === 1 ? q.a.r : q.a.l) ?? null, T = (t - q.from) * q.pace;
            if (!l || q.k < 0.4)
                continue;
            let p;
            for (const [a, h] of l)
                if (T >= a)
                    p = h;
            if (p)
                return { p: this.lies(p, side), quick: true, holds: p.holds };
        }
        if (c.still)
            return null;
        const g = this.say, age = g ? t - g.from : 9;
        if (g && age < g.s) {
            const a = side === 1 ? g.r : g.l, b = side === 1 ? g.r2 : g.l2;
            let p = age > 0.17 && b ? b : a;
            if (p) {
                const roll = g.rolls === side ? age * 9 : 0;
                if ((p.y ?? 0) < 0.42)
                    p = { ...p, y: 0.42 + ((p.y ?? 0) - 0.42) * (0.95 + 0.5 * this.feel.a.x) };
                return { p: roll ? { ...p, x: (p.x ?? 1) + 0.12 * Math.cos(roll), y: (p.y ?? 0) + 0.17 * sin(roll) } : { ...p, y: (p.y ?? 0) + 0.012 * sin(t * 5) }, quick: true };
            }
        }
        if (c.edge !== undefined && !(c.talks && t - this.saidAt < 1.9))
            return null; // his hands lie on the edge by themselves
        // between two words he keeps them half up, as somebody who isn't through yet
        if (c.talks && t - this.saidAt < 1.9 && this.words)
            return { p: { ...moves_1.SOFT, x: 1.0, y: 0.34 + 0.02 * sin(t * 2 + side), turn: 1.35, size: 0.92, face: 1 }, quick: false };
        if (c.hears && this.ear.x > 0.5 && !this.runs.length)
            return side === this.side.to ? { p: HIPS, quick: false } : null;
        return null;
    }
    /** His arms while he walks. */ swing(side) { if (this.ctx?.edge !== undefined)
        return { x: 0, y: 0 }; const g = this.gait.x * this.on.x, a = sin(this.steps) * side; return { x: 0.08 * a * g, y: -0.1 * Math.max(0, a) * g }; }
    quiet = 0;
    bored = 0; /** The man does something himself: nothing impatient now. */
    calms() { this.quiet = this.bored = 0; }
    /** Fifteen to sixty times a second, before he's drawn. */
    step(c) {
        this.ctx = c;
        const { dt } = c, t = (this.t = c.t), o = this.now, was = this.was;
        for (const k of KEYS)
            o[k] = 0;
        const on = this.on.go(c.rests || c.busy ? 0 : c.points ? 0.55 : c.still ? 0.15 : 1, dt);
        if (c.rests || c.busy) {
            this.letsGo();
            this.say = null;
        }
        if (c.hears && !was.hears) {
            this.quiet = 0;
        }
        if ((c.mic > 0.12 && c.hears) || c.talks || c.thinks || c.rests || c.busy || c.points) {
            this.quiet = 0;
            this.bored = 0;
        }
        else
            this.quiet += dt;
        if (c.hears && c.mic > 0.3)
            for (const r of this.runs)
                if (/^(?:sulks|watch|taps|stretches|rocks|peek|puffs|bows|proud)$/.test(r.name))
                    r.out = true;
        // how he feels goes over into how he stands, and fades
        const F = this.feel;
        if (t > F.till) {
            F.v0 *= Math.pow(0.4, dt);
            F.a0 += (0.3 - F.a0) * Math.min(1, dt);
        }
        const v = F.v.go(F.v0, dt), a = F.a.go(F.a0, dt);
        o.y += v < 0 ? 0.13 * v : 0.025 * v;
        o.sq += 0.035 * v;
        o.down += v < 0 ? -0.15 * v : -0.05 * v;
        // breath, and his weight from foot to foot
        const b = sin(t * (1.5 + 0.9 * a));
        o.sq += 0.014 * b;
        o.y += 0.008 * b;
        if (t > this.shift.at) {
            const to = -Math.sign(this.shift.to || this.rnd() - 0.5) * (0.45 + 0.55 * this.rnd());
            this.shift = { to: this.rnd() < 0.18 ? 0 : to, at: t + (c.talks ? 1.6 : 2.6) + this.rnd() * (c.talks ? 2.2 : 3.4) };
        }
        const h0 = this.hip.x, h = this.hip.go(this.shift.to, dt);
        const hh = h * (c.talks ? 1.35 : 1);
        o.x += (c.edge !== undefined ? 0.08 : 0.1) * hh;
        o.tilt += (c.edge !== undefined ? 0.09 : 0.07) * hh;
        o.y -= 0.03 * lim(Math.abs(h - this.shift.to)) + 0.01 * Math.abs(h0);
        // somebody speaks: closer, an ear for him, now the one, now the other
        const L = this.ear.go(c.hears && !c.points ? (c.mic > 0.12 ? 1 : 0.55) : 0, dt);
        if (t > this.side.at)
            this.side = { ...this.side, to: -this.side.to, at: t + 3 + 3 * this.rnd() };
        const sd = this.side.x.go(this.side.to, dt);
        o.y -= 0.08 * L;
        o.down += 0.08 * L;
        o.tilt += 0.085 * L * sd;
        o.x += 0.05 * L * sd;
        o.yaw -= 0.1 * L * sd;
        o.sq -= 0.02 * L;
        // his own voice goes through him
        if (c.talks && !this.words && c.talk > 0.35 && was.talk <= 0.35 && t - this.saidAt > 1.0 && !c.still) {
            this.saidAt = t;
            this.jelly.v += 0.6;
            const x = this.hand1, q = { ...moves_1.SOFT, x: 1.08, y: 0.0 + 0.16 * this.rnd(), turn: 0.85 };
            this.say = { ...(this.rnd() < 0.3 ? { l: q, r: q } : x === 1 ? { r: q } : { l: q }), s: 0.9 + 0.5 * this.rnd(), k: 1, yaw: 0.1 * x, tilt: 0.05 * x, from: t };
            if (this.rnd() < 0.35)
                this.hand1 = x === 1 ? -1 : 1;
        }
        const g = this.say && t - this.say.from < this.say.s ? this.say : null;
        o.tilt += this.sways.go(g?.tilt ?? 0, dt);
        o.yaw += this.turns.go((g?.yaw ?? 0) + (g?.shakes ? 0.3 * sin((t - g.from) * 13) * lim(1.4 - (t - g.from) * 1.6) : 0), dt);
        o.down += this.bends.go(g?.down ?? 0, dt);
        o.y -= this.lows.go(g?.low ?? 0, dt);
        if (!c.talks)
            this.stroll *= Math.pow(0.3, dt);
        const j = this.jelly.go(0, dt);
        o.sq += lim(j, -0.13, 0.13);
        o.y += 0.7 * lim(j, -0.13, 0.13);
        // where he goes by himself: over to the man; to and fro while he thinks
        if (c.thinks && !c.points && !c.busy) {
            if (!was.thinks)
                this.over = { x: this.over.x, at: t + 0.9 };
            else if (t > this.over.at)
                this.over = { x: (this.goes > 0 ? -1 : /* over the edge the two cards stand at his right: his hand can't go along there and would come under his mouth */ c.edge === undefined ? 1 : 0.55) * (0.35 + 0.3 * this.rnd()) * Math.min(1, c.walk * 1.4), at: t + 1.7 + 0.9 * this.rnd() };
        }
        else {
            const to = lim((this.man ? this.man.x * 0.9 : 0) + this.stroll, -1, 1) * c.walk * 0.85;
            if (was.thinks)
                this.over = { x: to, at: t + 1 };
            else if (Math.abs(to - this.over.x) > 0.13 && t > this.over.at)
                this.over = { x: to, at: t + 1.1 };
        }
        this.goes = this.over.x;
        // he walks: up and down with each step, leaning into it, his face goes first
        const vx = (c.wx - was.wx) / Math.max(0.008, dt), G = this.gait.go(lim(Math.abs(vx) / 0.7), dt);
        this.steps += Math.abs(vx) * dt * 8.5;
        o.y += G * (0.07 * Math.abs(sin(this.steps)) - 0.03);
        o.tilt += G * 0.06 * sin(this.steps);
        this.lean.go(lim(vx, -1.4, 1.4), dt);
        o.tilt += 0.07 * this.lean.x;
        if (!c.points)
            o.yaw += 0.42 * lim(this.lean.x, -1, 1);
        // nobody says anything: he waits, a little less patient each time
        if (!c.rests && !c.busy && !c.points && !c.talks && !c.thinks && (c.hears || this.man) && this.quiet > (this.bored ? 7.5 : c.hears ? 9 : 7) + 3 * this.rnd() && !this.runs.length) {
            this.quiet = 0;
            const l = /* somebody stands there, silent or not: no finger drums, no look at the watch, no yawn. That looks as if he waited (Chaim, Dec 28, 10:19 PM: "like he's waiting even though I'm here") */ this.bored < 1 || c.hears ? ['rocks', 'leans'] : ['peek', 'rocks', 'leans'], f = l.filter((n) => !this.had.includes(n));
            this.bored++;
            this.starts((f.length ? f : l)[Math.floor(this.rnd() * (f.length || l.length))], { k: 0.85, side: this.man && Math.abs(this.man.x) > 0.2 ? (this.man.x > 0 ? 1 : -1) : undefined });
        }
        for (const k of KEYS)
            o[k] *= on;
        // the acts, on top; one that lets go fades out from wherever it was
        this.foot = 0;
        for (const r of this.runs) {
            if (r.out)
                r.w = Math.max(0, r.w - dt / 0.26);
            const T = (t - r.from) * r.pace, m = r.w * r.w * (3 - 2 * r.w) * r.k;
            for (const k of KEYS)
                o[k] += (0, exports.at)(r.a[k], T) * m * (k === 'sq' ? 1.35 : 1) * (k === 'x' || k === 'yaw' || k === 'tilt' ? r.side : 1);
            this.foot = Math.max(this.foot, (0, exports.at)(r.a.foot, T) * r.w);
            if (r.faces.length && T >= r.faces[0][0]) {
                const f = r.faces.shift()[1];
                if (!r.out)
                    this.face(f, Math.min(2.4, r.a.s - T + 0.3));
            }
        }
        if (this.runs.length)
            this.runs = this.runs.filter((r) => r.w > 0 && (t - r.from) * r.pace < r.a.s);
        if (c.edge !== undefined) {
            if (o.y > 0)
                o.y *= 0.5;
            o.y = Math.min(o.y, 0.075);
            if (o.down > 0)
                o.down *= 0.55;
        }
        else
            o.y = Math.min(o.y, Math.max(0.04, c.over));
        o.sq = lim(o.sq, -0.24, 0.24); /* only as far as there's room under the words */
        o.z = lim(o.z, -0.3, 1.2) * (c.free === undefined ? 0.12 : lim(c.free / 0.7 + 0.03, 0.05, 0.22));
        was.wx = c.wx;
        was.talks = c.talks;
        was.hears = c.hears;
        was.thinks = c.thinks;
        was.talk = c.talk;
        return o;
    }
    lean = new S(0, 30, 0.7);
}
exports.Acts = Acts;

},
"src/body/way.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handAt = void 0;
exports.way = way;
const lim = (x, a, b) => (x < a ? a : x > b ? b : x);
/** The middle of the hand whose finger touches `tip` and points along `turn` (the same as in body.ts). */
const handAt = (tip, turn, s, U) => ({ x: tip.x - Math.sin(turn) * U * 0.98 + 0.315 * U * s * Math.cos(turn), y: tip.y + Math.cos(turn) * U * 0.98 + 0.315 * U * s * Math.sin(turn) });
exports.handAt = handAt;
const wrist = (h, turn, U) => ({ x: h.x - Math.sin(turn) * U * 0.4, y: h.y + Math.cos(turn) * U * 0.4 });
/** How much is written under these lines and this hand. */
const covers = (near, line, fat, hand, half) => {
    let n = 0;
    const on = (x, y, a) => near.some((b) => x > b.x - a && x < b.x + b.w + a && y > b.y - a * 0.4 && y < b.y + b.h + a * 0.4);
    for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i], d = Math.hypot(b.x - a.x, b.y - a.y), k = Math.max(1, Math.ceil(d / 7));
        for (let j = 0; j < k; j++)
            if (on(a.x + ((b.x - a.x) * j) / k, a.y + ((b.y - a.y) * j) / k, fat))
                n += d / k;
    }
    for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++)
            if (on(hand.x + (i / 2) * half, hand.y + (j / 2) * half, 0))
                n += half * 0.12;
    return n;
};
/** How near this line comes to a point. */ const face = (l, c) => { let d = Infinity; for (let i = 1; i < l.length; i++) {
    const a = l[i - 1], b = l[i], vx = b.x - a.x, vy = b.y - a.y, k = lim(((c.x - a.x) * vx + (c.y - a.y) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    d = Math.min(d, Math.hypot(a.x + vx * k - c.x, a.y + vy * k - c.y));
} return d; };
function way(s, w, o, was) {
    const { U, r } = o, tips = [], m = U * 0.75, low = s.y + s.h + 3, right = s.x + s.w, mid = s.y + s.h / 2;
    for (const k of [0.5, 0.32, 0.68, 0.16, 0.84]) {
        const x = s.x + s.w * k;
        if (x > m && x < o.W - m && (k === 0.5 || s.w > U * 0.5))
            tips.push([`u${k}`, { x, y: low }, 0]);
    }
    for (const t of [0.95, 1.4]) {
        if (right + U * 1.9 < o.W)
            tips.push([`r${t}`, { x: right + 2, y: mid }, -t]);
        if (s.x - U * 1.9 > 0)
            tips.push([`l${t}`, { x: s.x - 2, y: mid }, t]);
    }
    if (!tips.length)
        tips.push(['u0.5', { x: lim(s.x + s.w / 2, m, o.W - m), y: low }, 0]);
    const reach = U * 6 + r * 2, x0 = Math.min(s.x, o.from) - reach, x1 = Math.max(right, o.to) + reach, near = w.boxes.filter((b) => b.x < x1 && b.x + b.w > x0 && b.y + b.h > s.y - U && !( /* its own words stay free by themselves */b.x >= s.x - 1 && b.x + b.w <= right + 1 && b.y >= s.y - 1 && b.y + b.h <= low));
    let best = null, least = Infinity, kept = null, keeps = Infinity;
    for (const [name, tip, t0] of tips)
        for (const side of o.only ? [o.only] : [1, -1]) {
            const tries = (bent, stand0) => {
                let turn = t0, hand = (0, exports.handAt)(tip, turn, side, U), wr = wrist(hand, turn, U);
                const stand = lim(stand0, o.from, o.to), sh = { x: stand + side * 0.96 * r, y: o.y }, far = Math.abs(wr.x - sh.x);
                if (bent && (far < r * 0.6 || w.edge + r * 0.2 < wr.y))
                    return; /* he has come up to the edge himself: around it his arm would go in a corner */
                if (bent === 'edge' && o.y < w.edge + r * 0.6)
                    return;
                if (!t0 && !bent) {
                    turn = lim(Math.atan2(wr.x - sh.x, sh.y - wr.y) * 0.8, -0.7, 0.7);
                    hand = (0, exports.handAt)(tip, turn, side, U);
                    wr = wrist(hand, turn, U);
                }
                if (bent === 'side') { /* straight up beside him, then along between two rows */
                    if (!t0 || (wr.x - sh.x) * t0 < 0 || sh.y - wr.y < r * 1.5)
                        return;
                }
                const top = o.y - 1.32 * r;
                if (bent === 'over' && wr.y > top - r * 0.3)
                    return;
                const bend = bent === 'over' ? /* straight up beside his head, and only over it to the other side */ { x: sh.x + side * r * 0.06, y: top } : bent === 'edge' ? { x: wr.x, y: Math.min(w.edge + r * 0.12, sh.y - r * 0.1) } : bent ? { x: sh.x, y: wr.y } : undefined, over = covers(near, bend ? [sh, bend, wr] : [sh, wr], o.arm, hand, U * 0.5), key = `${name}${side}${bent}`;
                { /* a wrist bends only so far: his hand goes on where his arm comes from */
                    const e = bend ?? sh, d = Math.hypot(wr.x - e.x, wr.y - e.y) || 1;
                    if (((wr.x - e.x) * Math.sin(turn) - (wr.y - e.y) * Math.cos(turn)) / d < 0.1)
                        return;
                }
                const cost = over * 1.6 + (bent ? r * 0.7 : 0) + (t0 ? r * 0.35 : 0) + Math.abs(stand - o.now) * 0.12 + (name.startsWith('u') ? Math.abs(tip.x - s.x - s.w / 2) * 0.1 : 0) + (far > 2 * r && !bent ? far * 0.1 : 0) + /* never before his own face (LIVE, Dec 29, 11:06 AM: "his arm lies over his eye"), whatever is written there */ (face(bend ? [sh, bend, wr] : [sh, wr], { x: stand, y: o.y - 0.12 * r }) < 0.76 * r ? r * 14 : 0) + (Math.sign((bend ?? wr).x - stand) !== side ? r * 0.9 : 0), one = { tip, turn, hand, side, stand, bend, key, over };
                if (cost < least) {
                    least = cost;
                    best = one;
                }
                if (key === was?.key && cost < keeps) {
                    kept = one;
                    keeps = cost;
                }
            };
            const at = wrist((0, exports.handAt)(tip, t0, side, U), t0, U).x - side * 0.96 * r;
            tries('', at);
            tries('edge', at);
            tries('over', at);
            if (t0)
                for (const k of [o.from, o.now, o.to])
                    tries('side', k);
        }
    /* he doesn't change his mind for a word */ if (!best && o.only)
        return way(s, w, { ...o, only: undefined }, was);
    return kept && keeps < least + r * 2.2 ? kept : best;
}

},
"src/stage/arrives.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fits = fits;
exports.arrives = arrives;
/** How long each takes, in seconds, till he is free again. */ const LONG = { hails: 2.3, spots: 2.7, ducks: 3.5, dips: 2.9, flips: 3.0 };
/** What fits him: how far he stands, how many they are. */
function fits(g, had, rnd = Math.random) { const l = g.near < 0.3 ? ['flips', 'hails', 'spots', 'dips'] : (g.many ?? 1) > 1 ? ['hails', 'dips', 'flips', 'ducks'] : g.near < 0.55 ? ['spots', 'ducks', 'dips', 'flips', 'hails'] : ['ducks', 'dips', 'hails'], f = l.filter((x) => !had.slice(0, 2).includes(x)); return (f.length ? f : l)[Math.floor(rnd() * (f.length || l.length))]; }
/** Whoever only looks over from afar gets one, and then for so long none (a hall is full of people); when he comes near there's another one for him. */ const FAR = 24_000;
/** While he stands small under his Kleegr (state.ts, A): only what goes on his feet, with nothing to hide behind. */ const FEET = ['hails', 'spots'];
function arrives(o) {
    let asks = 0, run = 0, had = [], left = -1e9, till = 0, busy = 0;
    const now = () => performance.now();
    const does = (b, g) => (b === 'dips' ? o.pull('dips') : b === 'flips' ? o.ball.moves({ steps: [{ do: 'flip' }, { s: 0.45, lean: 360, low: 0, left: { x: -1.3, y: -0.2, turn: -75, shape: 'open' }, right: { x: 1.3, y: -0.2, turn: 75, shape: 'open' }, left_foot: { x: -0.85 }, right_foot: { x: 0.85 }, face: 'beam' }, { s: 0.45, lean: 360, nod: 38, low: 0.3, left: { x: -1.1, y: 0.35, turn: -120, shape: 'flat' }, right: { x: 0.3, y: 0.55, turn: -60, shape: 'flat' } }, { s: 0.35, lean: 360, nod: 0, low: 0 }] }) : o.ball.acts(b, { sure: true, k: 1, side: g.x < 0 ? -1 : 1 }));
    const comes = (/** For our own look at it. */ which) => {
        const t = now();
        if ((!o.quiet() || t < busy) && !which)
            return; /* gone for a moment only: he's glad (sense.ts), and no show again */
        if (!which && t - left < 9000 && had.length)
            return;
        const my = ++run;
        busy = t + 5600; /* he goes on with what he began when the man comes nearer meanwhile */
        const goes = (ms, f) => setTimeout(() => { if (my === run && (which || (o.quiet() && o.gaze())))
            f(); }, ms);
        goes(420, () => { const g = o.gaze() ?? { x: 0, near: 0.4 }, low = !!o.low?.(), b = which ?? (low ? FEET.find((x) => x !== had[0]) : fits(g, had)); had = [b, ...had].slice(0, 3); const ok = does(b, g) || o.ball.acts('hails', { sure: true, k: 1 }); o.note?.(`somebody comes: he ${b}${ok ? '' : ', not now'}`); const s = LONG[b] * 1000; /* down there he greets and goes on with his work: only a hand on Kleegr or a talk brings him up (state.ts) */ /* down there he greets and goes on with his work: only a hand on Kleegr or a talk brings him up (state.ts) */ if (low && !which) {
            busy = now() + s;
            return;
        } goes(s, () => o.ball.acts('beckons', { sure: true, k: 1, side: g.x < -0.15 ? -1 : 1 })); goes(s + 1900, () => { if (o.sign())
            till = now() + 2600;
        else
            o.ball.acts('invites', { sure: true, k: 1, side: 1 }); /* the two cards stand at his right */ }); });
    };
    /* only for our own look at the page (?test&face): a browser without a camera sees somebody look over from afar, go, and somebody else stand there, again and again */
    if (typeof location !== 'undefined' && /[?&]test\b/.test(location.search) && /[?&]face\b/.test(location.search)) {
        const c = window.klCam, t0 = now();
        if (c)
            c.gaze = () => { const s = ((now() - t0) / 1000) % 80, m = { y: 0, lean: 0, many: 1, says: '' }; return s > 8 && s < 24 ? { ...m, x: -0.4, near: 0 } : s > 48 && s < 64 ? { ...m, x: 0.35, near: 0.6 } : null; };
    }
    /* the finder says "comes" at two meters; who looks over from five is only a gaze */ let since = 0, farAt = -1e9;
    setInterval(() => { const g = o.gaze(), t = now(); if (!g) {
        since = 0;
        return;
    } since ||= t; if (t - since > 350 && t - since < 1500 && t > busy && t - farAt > FAR && t - left > 6000 && o.quiet()) {
        farAt = t;
        o.ball.greets();
        comes();
    } }, 120);
    o.on((e) => { if (e.is === 'leaves') {
        left = now();
        till = 0;
        run++;
    }
    else if (e.is === 'comes')
        comes(); });
    return { comes, /** He's up and asks somebody over: his hands don't point at Kleegr meanwhile. */ get asks() { return now() < asks && o.quiet(); }, /** Where his finger lies while he asks him over, when it's on his Kleegr (Show demo); null: nowhere. */ points: () => (now() < till && o.quiet() ? o.sign() : null), /** He's at it, or it was just now: nothing else of ours in between. */ get busy() { return now() < busy + 9000; }, stops: () => { run++; till = 0; } };
}

},
"src/stage/pull.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EDGE = exports.drop = void 0;
exports.reach = reach;
exports.lifted = lifted;
exports.pull = pull;
const acts_1 = req("src/body/acts.ts");
/** Where the words over him end. */ const words = (r) => r.says.y + r.says.h;
/** So far it goes up on this glass, in pixels. 0: not here (lying his words stand beside him, on a phone there's no room). */
function reach(_r) { return 0; /* his Kleegr is equally high now, whoever is there: it only goes up and down as a whole (Chaim, Dec 29, 7:34 AM; state.ts) */ }
/** And down, for fun: more of him is seen. */ const drop = (r) => (r.lean && !r.under && r.kind !== 'phone' ? Math.round(Math.min(0.42 * r.face.r, 0.24 * r.mid)) : 0);
exports.drop = drop;
/** The same room with the edge d pixels higher (below 0: lower). What hangs on the edge, the small ones at the left and the two signs at the right, goes along; the row at the bottom stays. */
function lifted(r, d) {
    const L = r.lean;
    if (!L || !d)
        return r;
    const low = r.low - d;
    if (d < 0)
        return { ...r, low, mid: r.mid + d, at: { ...r.at, mid: r.at.mid - d } };
    const over = Math.min(r.low - 1.56 * r.face.r - words(r), 40 * L.u), R = Math.min(r.face.r, Math.max(0.5 * r.face.r, (low - words(r) - over) / 1.56)), k = R / r.face.r, y = (b) => ({ ...b, y: b.y - d });
    return { ...r, low, mid: r.mid + d, high: (r.mid + d) / r.z, at: { ...r.at, mid: r.at.mid - d }, face: { x: r.face.x, y: low - 0.56 * R, r: R }, small: y(r.small), again: y(r.again), grown: y(r.grown), talk: y(r.talk), write: y(r.write), lean: { ...L, hop: { x: L.hop.x, r: L.hop.r * k, y: low - 1.7 * L.hop.r * k } } };
}
/** How the edge goes while his body does it (acts.ts, the same names, the same clock): 1 = all the way up, 0 = where it belongs, below 0 = `drop`. */
exports.EDGE = {
    /* he takes hold, leans into it, two pulls, and it sits */ pulls: [[0, 0], [0.24, 0], [0.32, -0.03], [0.6, 0.56, 'o'], [0.68, 0.54], [0.94, 1.025, 'o'], [1.1, 1]],
    /* both hands on top, his weight on it, and it lands */ pushes: [[0, 1], [0.22, 1], [0.3, 1.025], [0.66, -0.05, 'i'], [0.8, 0.018], [0.94, 0]],
    /* down with it, he looks over, and lets go: it springs back by itself */ dips: [[0, 0], [0.3, 0], [0.75, -0.9], [0.9, -0.84], [2.0, -1], [2.12, -1], [2.36, 0.05, 'i'], [2.5, -0.05], [2.64, 0]],
    /* he tries, it doesn't give; he spits into his hands, no; once more */ tugs: [[0, 0], [0.34, 0], [0.5, 0.05], [0.66, 0], [0.95, 0], [1.12, 0.07], [1.3, 0.02], [1.42, 0.08], [1.62, 0]],
};
/** ms */ const QUIET = 45_000, /** From one move to the next one up. */ REST = 15_000, /** Longer than this no press is. */ HELD = 1200, /** So long it glides back to its place. */ BACK = 260;
function pull(o) {
    let d = 0, up = false, moves = null, lastAt = -1e9, showAt = -1e9, playAt = 0, alone = 0;
    const now = () => performance.now();
    const target = () => (up ? reach(o.base()) : 0);
    const ends = (is) => { moves = null; up = is === 'pulls'; d = target(); const s = o.mid.style; s.transform = s.willChange = ''; o.shelf.style.height = o.shelf.style.overflow = ''; /* its new place and no more transform in one picture: nothing may glide there */ /* its new place and no more transform in one picture: nothing may glide there */ o.hangs.forEach((e) => { e.style.transition = 'none'; e.style.transform = ''; }); setTimeout(() => o.hangs.forEach((e) => (e.style.transition = '')), 120); o.stands(); o.ball.lifts(lifted(o.base(), d)); o.looks(); };
    const step = (t) => {
        const m = moves;
        if (!m)
            return;
        if (m.held !== undefined) {
            if (now() - m.held < HELD) {
                o.ball.next(step);
                return;
            }
            goes();
        }
        const r = o.base(), T = Math.max(0, (t - m.from) / 1000), l = exports.EDGE[m.is], p = (0, acts_1.at)(l, T), b = m.back, end = b ? t - b.from >= BACK : T >= l[l.length - 1][0];
        d = b ? Math.round(b.d * (1 - Math.min(1, Math.max(0, (t - b.from) / BACK))) ** 2 * 2) / 2 : Math.round((p > 0 || m.is === 'pulls' || m.is === 'pushes' ? p * (m.is === 'tugs' || m.is === 'dips' ? Math.max(70, reach(r)) : reach(r)) : p * (0, exports.drop)(r)) * 2) / 2;
        if (end) {
            ends(m.is);
            return;
        }
        if (d !== m.last) {
            m.last = d;
            o.mid.style.transform = `translate3d(0,${r.at.mid - d - m.t0}px,0)`;
            for (const e of o.hangs)
                e.style.transform = d - m.h > 0.2 || d - m.h < -0.2 ? `translate3d(0,${-(d - m.h)}px,0)` : '';
            o.ball.lifts(lifted(r, d));
            o.looks();
        }
        o.ball.next(step);
    };
    /**
     * A PRESS DOES WHAT IT SAYS, ALSO WHILE HE PULLS AT THE GLASS (TESTING, Dec 29: the first press on "Fold the menu" only woke him). The page went on under the finger, so it came up beside what it had pressed, and nothing was pressed. Now the glass stands still from the moment a finger lies on it till it's off again. What he only played is over then: it glides back. A real pull goes on from where it stood.
     */
    const goes = () => { const m = moves; if (!m || m.held === undefined)
        return; const t = now(); m.from += t - m.held; m.held = undefined; if (m.is === 'dips' || m.is === 'tugs')
        m.back ??= { from: t, d }; ends_(m); };
    /** A clock ends every move, whatever draws. */ const ends_ = (m) => { const l = exports.EDGE[m.is], from = m.from; setTimeout(() => { if (moves === m && m.from === from && m.held === undefined)
        ends(m.is); }, m.back ? BACK + 400 : Math.max(0, l[l.length - 1][0] * 1000 - (now() - from)) + 400); };
    const holds = () => { const m = moves; if (!m || m.held !== undefined)
        return; const t = (m.held = now()); setTimeout(() => { if (moves === m && m.held === t)
        goes(); }, HELD); };
    const starts = (is) => {
        const r = o.base();
        if (moves || !r.lean || (is === 'pulls' && (up || !reach(r))) || (is === 'pushes' && !up) || ((is === 'dips' || is === 'tugs') && (up || !(0, exports.drop)(r))))
            return false;
        if (is === 'dips' || is === 'tugs')
            o.ball.plays(4200);
        /* the hands are busy with something bigger: then it goes without them, never the other way round */ o.ball.acts(is, { sure: true, k: 1, pace: 1 });
        const L = lifted(r, target()), tall = is === 'pulls' ? reach(r) : is === 'pushes' ? 0 : 0, h = L.mid + tall; /* what is below the lower edge while it goes is cut there, not by a mask */
        const s = o.shelf.style;
        s.height = `${r.at.mid + r.mid + 9 * r.lean.u}px`;
        s.overflow = 'hidden';
        if (tall) {
            o.mid.style.height = o.box.style.height = `${h}px`;
            o.frame.style.height = `${Math.round(h / r.z)}px`;
        }
        o.mid.style.willChange = 'transform';
        moves = { is, from: now(), h: d, t0: L.at.mid, last: NaN };
        lastAt = now();
        if (tall)
            showAt = lastAt; /* up is for showing: not down again before it began */
        o.note?.(`the screen: he ${is === 'pulls' ? 'pulls it up' : is === 'pushes' ? 'pushes it down' : is === 'dips' ? 'plays with it, down and up' : 'plays with it, it is stuck'}`);
        o.ball.next(step);
        ends_(moves);
        return true;
    };
    setInterval(() => {
        const t = now(), s = o.sees();
        if (s.shows || s.run)
            showAt = t;
        if (moves || document.hidden)
            return;
        if (s.here || s.still) {
            alone = 0;
        }
        else if (!alone) {
            alone = t;
            playAt = t + 14_000 + Math.random() * 20_000;
        }
        if (s.run) {
            if (!up && !s.still)
                starts('pulls');
            return;
        }
        if (s.still || s.finger < 20_000) {
            playAt = Math.max(playAt, t + 20_000); /* he writes: his field stands at the edge, so it lies where it is */
            return;
        }
        if (up) {
            if (s.low ? t - lastAt > 1500 : t - showAt > QUIET)
                starts('pushes');
            return;
        }
        if (s.here && !s.low && s.shows && t - lastAt > REST) {
            starts('pulls');
            return;
        }
        if (alone && !s.shows && t > playAt) {
            playAt = t + 38_000 + Math.random() * 50_000;
            starts(Math.random() < 0.62 ? 'dips' : 'tugs');
        }
    }, 150);
    return { /** The room as it stands right now. */ of: (r) => { if (moves) { /* something else sets the glass while he pulls: then it's up at once, and never falls back and comes up again */
            up = moves.is === 'pulls';
            moves = null;
            o.mid.style.transform = o.mid.style.willChange = o.shelf.style.height = o.shelf.style.overflow = '';
            o.hangs.forEach((e) => (e.style.transform = ''));
        } d = up ? reach(r) : 0; up = d > 0; return lifted(r, d); }, starts, /** A finger comes down on the glass, and it's off again. */ holds, goes, get up() { return up; }, get moving() { return !!moves; }, get d() { return d; } };
}

},
"src/stage/swing.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WAYS = void 0;
exports.swing = swing;
/**
 * THE CHANGE (Chaim, Dec 29, 7:34 AM, 7: "It should look like the robot is physically pulling or moving the screen into position, making the transition feel natural and impressive"). Between A, his Kleegr on top and he small under it, and B, Kleegr further down and he over it: ONE movement. HE GRABS THE WHOLE SCREEN (Chaim, 10:36 AM): he looks up, both hands far apart take the lower edge over his head, one short tug and it hardly gives, then with his whole weight down to the floor, it bumps, and he swings himself up over it; back he jumps over, takes it at the floor and lifts it up.
 * WHEN is state.ts, WHERE is room.ts (LAYOUT): in here is only the way between. His Kleegr is never loaded, laid out or drawn anew while it moves: only a transform goes. He, his hands and the edge are set in the same picture, just before he is drawn (ball.next). A clock ends it, also where no picture is drawn. MOVES keeps this file.
 */
const acts_1 = req("src/body/acts.ts");
const room_1 = req("src/stage/room.ts");
const state_1 = req("src/stage/state.ts");
/** Degrees. */ const LEANS = 1.1;
exports.WAYS = {
    /* the lower edge is right over his head: he takes it with both hands, pulls it down to the floor with his whole weight, leaps up past it, his hands on the upper edge, and drops behind it */
    B: { s: 2.3, edge: [[0, 0], [0.36, 0], [0.44, -0.012], [0.62, 0.075, 'o'], [0.8, 0.045], [0.9, 0.05], [1.36, 1.035, 'i'], [1.47, 0.982, 'o'], [1.58, 1.006], [1.68, 1]], he: [[0, 0], [1.36, 0], [1.78, 1, 'o'], [2.06, 2.06, 'i'], [2.17, 1.98], [2.3, 2]], size: [[0, 0], [1.34, 0], [1.8, 1]], low: [0.2, 1.38], top: [1.66, 2.02], over: 1.76, sets: 0.3, goes: 0.24, comes: [1.7, 2.06], still: 1.68, lean: [[0, 0], [0.36, 0], [0.5, 0.9], [0.66, -0.7], [0.86, -0.4], [1.2, 0.35], [1.36, 0], [1.44, 0.3], [1.54, 0]], act: 'swings' },
    /* a jump over the edge, down before it, on his feet; he takes the lower edge from the floor and lifts it up over his head */
    A: { s: 1.6, edge: [[0, 1], [0.66, 1], [0.74, 1.012], [1.22, -0.014, 'l'], [1.36, 0]], he: [[0, 2], [0.14, 2.1], [0.38, 1, 'o'], [0.68, 0, 'i'], [1.6, 0]], size: [[0, 1], [0.32, 1], [0.68, 0]], low: [0.56, 1.32], top: [0.02, 0.4], over: 0.38, sets: 0.3, goes: 0.24, comes: [1.12, 1.44], still: 1.36, lean: [[0, 0], [0.66, 0], [0.84, -0.5], [1.1, 0.35], [1.3, 0]], act: 'slides' },
};
function swing(o) {
    let on = null, stands = state_1.state.show;
    const now = () => performance.now();
    /** Where he is, in pixels of the glass. */ const spot = (r) => ({ x: r.face.x, y: r.at.low + r.face.y, r: r.face.r });
    const ends = () => { const m = on; if (!m)
        return; on = null; stands = m.to; o.mid.style.transform = o.mid.style.pointerEvents = ''; o.low.style.opacity = ''; o.stands(m.to); const r = o.room(m.to); o.ball.hangs(null); o.ball.lifts(spot(r), (0, room_1.handsOf)(r)); state_1.state.at(m.to === 'B' ? 1 : 0); o.looks(); /* he was called back meanwhile */ /* he was called back meanwhile */ if (state_1.state.show !== m.to)
        begins();
    else
        o.done?.(m.to); };
    const step = () => {
        const m = on;
        if (!m)
            return;
        const w = exports.WAYS[m.to], T = (now() - m.from) / 1000;
        if (T >= w.s) {
            ends();
            return;
        }
        if (!m.set && T >= w.sets) {
            m.set = true;
            stands = m.to;
            o.stands(m.to);
        }
        const { a, b } = m, p = (0, acts_1.at)(w.edge, T), y = a.at.mid + (b.at.mid - a.at.mid) * p, q = (0, acts_1.at)(w.he, T), z = (0, acts_1.at)(w.size, T), A = spot(a), B = spot(b), r = A.r + (B.r - A.r) * z, /** Over the edge: his feet just clear it. */ top = b.at.mid - 1.22 * r, Y = q <= 1 ? A.y + (top - A.y) * q : top + (B.y - top) * (q - 1), X = A.x + (B.x - A.x) * Math.min(1, q), behind = m.to === 'B' ? T >= w.over : T < w.over;
        const big_ = Math.round((0, acts_1.at)(w.lean, T) * LEANS * 500) / 500;
        o.mid.style.transform = `translate3d(0,${Math.round((y - o.room(stands).at.mid) * 2) / 2}px,0)${big_ ? ` rotate(${big_.toFixed(3)}deg)` : ''}`;
        if (T >= w.still)
            o.mid.style.pointerEvents = '';
        o.low.style.opacity = String(m.set ? Math.max(0, Math.min(1, (T - w.comes[0]) / (w.comes[1] - w.comes[0]))) : Math.max(0, 1 - T / w.goes));
        /* over the edge he belongs to B: it cuts him off there, wherever it is this moment; before it he hangs or stands as in A */ const h = (0, room_1.handsOf)(behind ? b : a);
        if (behind) {
            h.edge = (y - Y) / r;
            h.y = h.edge - 0.1;
        }
        const f = o.falls(Math.min(0.05, Math.max(0.001, T - m.t)));
        m.t = T;
        o.ball.lifts({ x: X + f.x, y: Y + f.y, r }, h);
        const has = (g) => T >= g[0] && T <= g[1], low = has(w.low);
        o.ball.hangs(low || has(w.top) ? { x: X, y: low ? y + a.mid : y, half: (low ? 1.55 : 0.95) * r } : null);
        state_1.state.at(p);
        o.looks();
        o.ball.next(step);
    };
    const begins = () => {
        if (on || state_1.state.show === stands)
            return;
        if (!o.free()) {
            setTimeout(begins, 120);
            return;
        }
        const to = state_1.state.show;
        on = { to, from: now(), t: 0, set: false, a: o.room('A'), b: o.room('B') }; /* a finger that comes down on it while it goes would press something else than he meant */
        o.mid.style.pointerEvents = 'none';
        o.ball.plays(2600);
        o.ball.acts(exports.WAYS[to].act, { sure: true, k: 1, pace: 1 });
        o.note?.(to === 'B' ? 'the change: he pulls the screen down and swings up' : 'the change: he pushes the screen up and goes down');
        const m = on;
        setTimeout(() => { if (on === m)
            ends(); }, exports.WAYS[to].s * 1000 + 700);
        o.ball.next(step);
    };
    /* its own layer from the beginning: made only for the movement, the picture was put together anew in its first moment */ o.mid.style.willChange = 'transform';
    state_1.state.hears(() => begins());
    return { /** The state everything is put for right now; while he pulls it's the old one, then the new. */ get stands() { return stands; }, get moving() { return !!on; }, /** The glass got another size: at once where it belongs. */ settles() { if (!on)
            return; on = null; stands = state_1.state.show; o.mid.style.transform = o.mid.style.pointerEvents = ''; o.low.style.opacity = ''; o.ball.hangs(null); state_1.state.at(stands === 'B' ? 1 : 0); } };
}

},
"src/stage/room.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PHONE = exports.OVER = exports.PAGE = void 0;
exports.handsOf = handsOf;
exports.roomOf = roomOf;
exports.filmOf = filmOf;
/**
 * WHERE EVERYTHING STANDS on the glass, from the top down: the AI, the real Kleegr, and the row with the logo, "win big" and the code (Chaim, Dec 28, 9:14 PM: "the whole AI agent will be on top, the screen will be in the center, and the bottom will be the QR code with the logo ... when I look up, I'm looking directly into the AI. I look down and I'm looking to the screen": the camera sits over the glass).
 * `?before` behind the address, or OVER = false in here, is the order from before: the row on top, the AI at the bottom. All in pixels of this glass.
 * The middle is always one page of a computer, `Room.page` wide, made smaller to fit. PAGE in the order from before and at most.
 * Standing it's NEAR wide since Dec 29: what is written on his Kleegr is 1.8 times as big, for whoever walks by. Kleegr knows that width itself (useShell `narrow`): the menu is a strip of pictures, a finger on it brings all of it (k.tsx).
 */
exports.PAGE = 1692;
const NEAR = +(/[?&]page=(\d+)/.exec(typeof location === 'undefined' ? '' : location.search)?.[1] ?? 960);
/** Standing, his Kleegr is the page of a regular computer, so wide. */ const LAID = +(/[?&]page=(\d+)/.exec(typeof location === 'undefined' ? '' : location.search)?.[1] ?? 1280);
/** He stands over his Kleegr, on its upper edge. */ exports.OVER = !(typeof location !== 'undefined' && /[?&]before\b/.test(location.search));
/** Narrower than this and standing: a phone in a hand. */ exports.PHONE = 500;
/** The two side by side in a row, `w` wide in all. */ const pair = (x, y, w, h, gap) => [box(x, y, (w - gap) / 2, h), box(x + (w + gap) / 2, y, (w - gap) / 2, h)];
/** "win big" as wide as it's written, right in the middle between the logo and the code. */ const midst = (W, a, b, size) => W - (a + b) / 2 - 1.16 * size;
const box = (x, y, w, h) => ({ x, y, w, h });
/** THE WHITE PART at the bottom (Chaim, Dec 29, 7:52 AM: "I don't like that you make the QR code and the logo so small ... That space, that white part, should be much bigger", and two minutes later "Just need it a little bit bigger."): `D` high, a tenth of the glass, and the three fill it: the code as high as it goes, to scan from two steps away, the logo, and "win big" as big as fits between them. */
const foot = (W, m, y, D) => {
    const w = W - 2 * m, q = D * 0.88, e = (D - q) / 2, lw = Math.min((D * 0.7) / 0.329, w * 0.42), a = m + 2 * e, c = W - m - e - q, size = Math.min(D * 0.68, (c - a - lw - 0.16 * D) / 2.5);
    return { bar: box(m, y, w, D), logo: box(a, y + (D - lw * 0.329) / 2, lw, lw * 0.329), code: box(c, y + e, q, q), win: { right: midst(W, a + lw, c, size), y: y + D * 0.5, size } };
};
/** The same row on the standing glass, twice as high: the logo as wide as the free half, "win big" as big under it, the code as high as the row (Chaim, Dec 29, 10:29 AM: "the Kleegr logo and the Win Big section still have not been made bigger as I wanted"). */
const field = (W, m, y, D) => {
    const w = W - 2 * m, e = D * 0.06, q = Math.min(D - 2 * e, w * 0.31), c = W - m - e - q, a = m + D * 0.1, free = c - a, /* its g hangs down: "win big" begins behind it, or, where the row is short for its height, under it with the g between the two words */ under = free < 2.45 * D, LONG = 2.36, HIGH = 0.329;
    const lw = under ? Math.min(free * 0.77, 1.62 * D) : Math.min(free * 0.63, 1.98 * D), size = under ? Math.min(0.53 * D, (free - 0.62 * lw) / 1.75) : Math.min(0.62 * D, (free - 0.835 * lw - 0.12 * D) / LONG);
    return { bar: box(m, y, w, D), logo: box(a, y + (under ? 0.075 : 0.1) * D, lw, lw * HIGH), code: box(c, y + (D - q) / 2, q, q), win: { right: W - Math.min(under ? a + 0.835 * lw + 1.2 * size : W, /* the code needs its white around it */ c - 0.1 * D), y: y + (under ? 0.75 : 0.72) * D, size } };
};
/** The top as in the picture Chaim sent on Dec 28, 12:26 PM ("the top part is really good"): measured there, for a glass 1080 wide. The logo, "win big" beside the code, the three letters in the corner. TOP high. */
const TOP = 171;
/** The code, that far from the right edge: the three letters stand beside it. */ const EDGE = 222;
const crown = (W, k) => ({ logo: box(36 * k, 45 * k, 250 * k, 250 * 0.329 * k), code: box(W - EDGE * k, 28 * k, 118 * k, 118 * k), win: { right: (EDGE + 18) * k, y: 87 * k, size: 62 * k }, sign: { right: 13 * k, y: 9 * k, size: 24 * k } });
/** How long his legs are, in parts of the ball. */ const LEG = 0.64;
/** Where its hands hang and how low they may come, in parts of the ball: never on the button, the field or the words. */
function handsOf(r) {
    if (r.under) {
        const f = r.face, far = (r.kind === 'phone' ? r.W - f.x - 12 : r.talk.x - f.x) / f.r - 0.12;
        return { x: 0.92, y: 0.42, low: 1.2, gap: 0, far: Math.min(1.7, far), floor: 1.62, walk: Math.max(0.2, Math.min(0.5, far - 1.2)), page: -1 };
    }
    if (r.lean) {
        const f = r.face, edge = (r.low - f.y) / f.r, x = r.lean.hands;
        return { x, y: edge - 0.1, low: 9, gap: 0, far: Math.min(1.5, f.x / f.r - 0.17, /* standing, his hands talk beside the two signs at the right, not behind them */ r.kind === 'tall' ? Math.max(0.85, (r.talk.x - f.x) / f.r - 0.1) : 9), floor: 1.68, walk: Math.min(/* lying: never into the words at his sides */ r.split ? 0.24 : 0.5, r.kind === 'tall' ? /* not behind the buttons */ Math.max(0, (r.talk.x - f.x) / f.r - 1.08) : Math.max(0, (f.x - r.lean.page.x) / f.r - 1.15)), page: 1, edge, free: r.split ? (f.y - f.r) / f.r : (f.y - f.r - r.says.y - r.says.h) / f.r, hop: { ...r.lean.hop, y: r.at.low + r.lean.hop.y }, signs: r.kind === 'tall' ? { x: (r.talk.x - f.x) / f.r, y0: (r.talk.y - f.y) / f.r, y1: (r.write.y + r.write.h - f.y) / f.r } : undefined };
    }
    const f = r.face, page = -1;
    const top = (r.talk.y - f.y) / f.r, side = Math.min(f.x, r.kind === 'phone' ? f.x : f.x - (r.talk.x + r.talk.w)) / f.r;
    if (r.kind === 'phone')
        return { x: 1.1, y: Math.min(0.44, top - 0.5), low: top - 0.3, gap: 0, floor: top - 0.03, walk: side - 1.3, far: Math.max(1.12, side - 0.24), page };
    if (r.kind === 'wide')
        return { x: Math.min(1.2, side - 0.2), y: 0.3, low: 0.7, gap: 0, floor: (r.low - f.y) / f.r - 0.06, walk: Math.max(0, side - 1.3), far: Math.max(1.05, side - 0.17), page };
    return { x: 0.9, y: 0.5, low: top - 0.28, gap: side - 0.09, far: 1.6, floor: Math.min(1.68, (r.low - f.y) / f.r - 0.08), walk: Math.max(0.12, side - 1.12), page };
}
/** Who stands over whom. On a phone with the page big the one row stays under it, at his thumb. */
const at = (top, mid, low, over = exports.OVER) => (over ? { low: 0, mid: low, top: low + mid } : { top: 0, mid: top, low: top + mid });
/**
 * HE LEANS OVER HIS KLEEGR (Chaim, Dec 28, 10:01 PM, out of three pictures: "Number 2"). From behind, big, his hands on its upper edge, his line over him; Kleegr is a card in his light room, and under it one white row: logo, "Talk to me", "Write to me", "win big", the code. Start over, Pause and Record are small, at the left over the page.
 * Who writes gets the field right under his hands, over the page's upper edge: there no keyboard of a tablet covers it, and nothing has to move.
 */
/** The strip he is in, taken from over his Kleegr to under it: everything in it keeps its place, he stands on his legs in front. Lying glass and phones. */
function sunk(r) {
    const L = r.lean, gap = Math.round((r.kind === 'phone' ? 14 : 16) * L.u), Z = r.low - gap, k = r.kind === 'phone' ? r.talk.y + r.talk.h : 0, R = Math.min(r.face.r, (Z - k - 14 * L.u) / 2.72);
    return { ...r, under: true, low: Z, at: { mid: gap, low: gap + r.mid, top: gap + r.mid + Z }, face: { x: r.face.x, y: Z - 2 - 1.62 * R, r: R } };
}
/** HIS KLEEGR IS A BOARD OF ITS OWN (Chaim, Dec 29, 2:43 PM: "a little bit of a gap so we can see that this is like a separate board"): so much of the light room is seen between its edge and the white part with the logo and the code, a fiftieth of the glass. The room comes from the robot's strip: Kleegr, the logo and the code stay as big as they are. `EDGE_`: its white edge, stage.css. */
const GAP = 0.02, EDGE_ = 8.5;
function leaning(W, H, under = false) {
    const cx = W / 2, right = (e) => W - e, up = (low, r, x = cx) => ({ x, y: low - 1.7 * r, r });
    if (W >= H) {
        const u = Math.max(Math.min(1.3, W / exports.PAGE, H / 900), Math.min(0.5, W / exports.PAGE)), m = 16 * u, mw = W - 2 * m, D = Math.max(92 * u, 0.11 * H), y0 = GAP * H + EDGE_ * 0.8 * u, F = Math.round(D + y0 + 10 * u), low = Math.round(204 * u - (y0 - 12 * u)), mid = H - low - F, page = Math.round(Math.max(1180, Math.min(exports.PAGE, (mw / mid) * 760))), z = mw / page, R = (low - 12 * u) / 1.56, s = 48 * u, sy = low - s - 14 * u, g = 10 * u, at_ = m + 20 * u, R0 = right(m + 20 * u), { bar, ...three } = foot(W, m, y0, D);
        return { kind: 'wide', W, H, top: F, mid, low, at: at(F, mid, low), z, high: mid / z, page, ...three, sign: { right: 12 * u, y: 8 * u, size: 16 * u },
            face: { x: cx, y: low - 0.56 * R, r: R }, says: box(28 * u, 22 * u, W - 56 * u, sy - 40 * u), talk: box(R0 - 374 * u, sy, 186 * u, s), write: box(R0 - 178 * u, sy, 178 * u, s), /* who writes: in the same row, from him to the edge, the field where he pressed; it lay over Kleegr's top line, and the next press beside it shut it (REMARKS 20) */ aside: box(cx + 1.55 * R, sy, s, s), grown: box(cx + 1.55 * R + s + g, sy, R0 - cx - 1.55 * R - s - g, s), line: 41 * u, font: 31 * u, small: { ...box(at_ + s + g, sy, s, s), gap: g }, again: box(at_, sy, s, s), split: true, lean: { u: 0.8 * u, page: { x: m, w: mw }, bar: { ...bar, y: low + mid + y0 }, hop: up(low, (low - 10 * u) / 2.74), gap: 2.75 * R, hands: 0.86, sign: 21 * u } };
    }
    if (W < exports.PHONE) {
        // a phone: the row at the bottom is two, one to press and one to scan; the small ones go up into the corner, his hands need the edge
        const m = 9, mw = W - 2 * m, z = mw / NEAR, mid = Math.round(Math.min(1058 * z, 0.46 * H)), k = Math.min(1.12, W / 360), D = Math.max(74, 0.105 * H), ph = 46, rest = H - mid, line = 25 * k, s = 34, spare = Math.max(0, rest - D - 24 - 0.4 * W * 1.56 - 130 - ph - 10), F = Math.round(D + 22 + spare * 0.3), low = rest - F, head = 10 + s + 6 + line * 1.2 + ph + 10, R = Math.min(W * 0.43, (low - head - 8) / 1.56), y0 = (F - D) * 0.45, y1 = low + mid + y0, { bar: _, ...three } = foot(W, m, y0, D), free = low - 1.56 * R - ph - 12, [a, b] = pair(m, low - 1.56 * R - ph - 8, mw, ph, 10), wy = Math.max(10 + s + 4, (free + s) / 2 - line * 0.7);
        return { kind: 'phone', W, H, top: F, mid, low, at: at(F, mid, low), z, high: mid / z, page: NEAR, ...three, sign: { right: 8, y: 6, size: 11 },
            face: { x: cx, y: low - 0.56 * R, r: R }, says: box(12, 10 + s + 2, W - 24, free - s - 16), talk: a, write: b, grown: box(m + 4, low + 8, mw - 8, 52), line, font: 17.5, small: { ...box(m + s + 8, 9, s, s), gap: 8 }, again: box(m, 9, s, s), split: false, lean: { u: 0.55, page: { x: m, w: mw }, bar: box(m, y1, mw, D), hop: up(low, Math.min(W * 0.3, (low - head) / 2.8)), gap: 0, hands: Math.min(0.84, (cx - 26) / R - 0.1), sign: 17 } };
    }
    /* standing: the show screen, a tablet. HIS KLEEGR IS A REGULAR SCREEN, lying, as wide as the glass, 16 to 10, and always all of it (Chaim, Dec 29, 10:29 AM: "I want it to be wider and narrower, more like a standard horizontal display ... The main screen should always be fully visible"): the page of a computer, LAID wide, only drawn smaller. Under it the white part with a much bigger logo and "win big" (the same message). `Z` = his own strip between the two, equally high at the top and at the bottom: nobody there, Kleegr stands on top and he under it, on the sign with his words; somebody there, he has pulled it down and leans over it, the sign over his head. Only the strips change places, Kleegr never its size */
    const u = Math.min(W / 1080, H / 1420), m = 12 * u, mw = W - 2 * m, z = mw / LAID, mid = Math.round(mw * 0.625), D = 0.18 * H, y0 = GAP * H + EDGE_ * u, F = Math.round(D + y0 + 14 * u), G = Math.round(30 * u) /* the three holy letters stand free over his Kleegr (TESTING, fault 166) */, Z = H - F - mid - G, e = m + 8 * u, lean = { u, page: { x: m, w: mw }, gap: 0, sign: 23 * u }, { bar, ...three } = field(W, m, y0, D);
    /** The two cards at his right: beside each other, on a taller glass one over the other. Pause and Start over above them: his left side is free for what he holds up (`Room.card`). */
    const high = Z > 640 * u, c = (high ? 212 : 146) * u, ch = (high ? 150 : 132) * u, s = 58 * u, cards = (low) => ({ talk: box(right(e + (high ? c : 2 * c + 12 * u)), low - ch - (high ? ch + 14 * u : 0), c, ch), write: box(right(e + c), low - ch, c, ch), small: { ...box(right(e + s), low - ch - (high ? ch + 14 * u : 0) - s - 16 * u, s, s), gap: 12 * u }, again: box(right(e + 2 * s + 12 * u), low - ch - (high ? ch + 14 * u : 0) - s - 16 * u, s, s) });
    if (under) {
        const bh = Math.min(0.36 * Z, 250 * u), by = Z - bh, R = Math.min(0.355 * by, 172 * u), y = by + 3 * u - 1.62 * R;
        return { kind: 'tall', under: true, W, H, top: F, mid, low: Z, at: { mid: G, low: G + mid, top: G + mid + Z }, z, high: mid / z, page: LAID, ...three, ...cards(by - 20 * u), card: box(e, 22 * u, cx - 1.75 * R - e, by - 42 * u), sign: { right: 14 * u, y: 3 * u, size: 17 * u },
            face: { x: cx, y, r: R }, says: box(e, by, W - 2 * e, bh), grown: box(m + 30 * u, 20 * u, mw - 60 * u, 96 * u), line: 0.29 * bh, more: { y: by + 0.08 * bh, size: 0.24 * bh, pad: 0.33 * bh }, font: 36 * u, split: false, lean: { ...lean, bar: { ...bar, y: G + mid + Z + y0 }, hop: { x: cx, y, r: R }, hands: 0.9 } };
    }
    /* a little to the left: his right hand has room beside the two cards */ const fx = cx - (high ? 44 : 74) * u, low = Z + G, by = 34 * u, R = Math.min((0.52 * low) / 1.56, 245 * u), bh = Math.min(low - 1.56 * R - by - 26 * u, 260 * u), line = Math.min(0.42 * bh, 74 * u), size = Math.min(0.46 * line, 28 * u), pad = (bh - line - 1.5 * size) / 2, sy = by + (low - 1.56 * R - 26 * u - by - bh) / 2;
    return { kind: 'tall', W, H, top: F, mid, low, at: at(F, mid, low), z, high: mid / z, page: LAID, ...three, ...cards(low - 24 * u), card: box(e, low - 1.3 * R - 24 * u, fx - 1.3 * R - e, 1.3 * R), sign: { right: 14 * u, y: 7 * u, size: 20 * u },
        face: { x: fx, y: low - 0.56 * R, r: R }, says: box(e, sy, W - 2 * e, bh), /* who writes: before him, under his mouth, up to the two cards; nothing lies on his Kleegr */ grown: box(e, low - 70 * u, right(e + (high ? c : 2 * c + 12 * u)) - 14 * u - e, 66 * u), line, more: { y: sy + pad + line + 0.2 * size, size, pad }, font: 38 * u, split: false,
        lean: { ...lean, bar: { ...bar, y: low + mid + y0 }, hop: up(low, (low - by - bh - 20 * u) / 2.76, fx), hands: 0.84 } };
}
function roomOf(W, H, /** Only on a phone: the middle stands there big. */ big = false, /** A: nobody there, his Kleegr on top and he small under it. */ show = 'B') {
    const cx = W / 2, under = show === 'A';
    if (exports.OVER && !(big && W < exports.PHONE && W < H)) {
        const r = leaning(W, H, under);
        return { ...(under && !r.under ? sunk(r) : r), show };
    }
    if (W >= H) {
        // lying: a thin top, the page as big as on a computer, and one row at the bottom with the AI in its center
        const u = Math.max(Math.min(1.3, W / exports.PAGE, H / 900), Math.min(0.5, W / exports.PAGE)), t = 0.62 * u, top = Math.round(TOP * t), low = Math.round(240 * u), mid = H - top - low, z = W / exports.PAGE, r = 86 * u, y = 93 * u, side = 166 * u, w = Math.min(430 * u, cx - side - 20 * u), bar = 86 * u, by = 109 * u;
        return { kind: 'wide', W, H, top, mid, low, at: at(top, mid, low), z, high: mid / z, page: exports.PAGE, ...crown(W, t), face: { x: cx, y, r }, says: box(20 * u, 30 * u, W - 40 * u, 68 * u), talk: box(cx - side - w, by, w, bar), write: box(cx + side, by, w, bar), grown: box(cx + side, by, cx - side - 24 * u, bar), line: 39 * u, font: 35 * u, small: { ...box(22 * u, low - 74 * u, 54 * u, 54 * u), gap: 12 * u }, again: box(W - 22 * u - 54 * u, low - 74 * u, 54 * u, 54 * u), split: true };
    }
    const phone = W < exports.PHONE, u = W / 1080, z = W / exports.PAGE;
    if (phone && big) {
        // the page as high as the glass allows, one row under it: he moves it with a finger
        const low = 64, mid = H - low;
        return { ...roomOf(W, H), lean: undefined, top: 0, mid, low, at: at(0, mid, low, false), z: mid / 1058, high: 1058, page: exports.PAGE, talk: box(10, 8, W - 20, 48) };
    }
    const mid = Math.round(1058 * z), rest = H - mid;
    if (phone) {
        // a phone: the same, only that the two stand under it, still at its left and at its right
        const k = u * 1.45, top = Math.round(TOP * k), low = rest - top, r = Math.min(W * 0.32, low * 0.182), bar = 54, gap = 8, all = 30 + r * 0.3 + 2 * r + r * LEG + bar, y = Math.max(10, (low - all) * 0.48), fy = y + 30 + r * 1.3, by = fy + r * (1 + LEG), w = (W - 24 - gap) / 2;
        return { kind: 'phone', W, H, top, mid, low, at: at(top, mid, low), z, high: 1058, page: exports.PAGE, ...crown(W, k), face: { x: cx, y: fy, r }, says: box(12, Math.max(4, y - 34), W - 24, 30 + Math.min(34, y)), talk: box(12, by, w, bar), write: box(12 + w + gap, by, w, bar), grown: box(12, by, W - 24, bar), line: 22, font: 17.5, small: { ...box(12, low - 46, 36, 36), gap: 8 }, again: box(W - 12 - 36, low - 46, 36, 36), split: false };
    }
    // standing, as the show screen, whose lower edge is about two feet above the floor: all of it as high as it goes. The line, under it the AI, big, in the center of the glass, the button and the field at both sides of it
    const k = Math.min(u, (rest * 0.17) / TOP), top = Math.round(TOP * k), low = rest - top, v = Math.min(u, low / 1000), r = Math.min(258 * u, low * 0.28), line = 70 * v, small = 31 * v, y = Math.max(26 * u, (low - line * 1.2 - small * 1.5 - 44 * v - 2 * r) * 0.34), fy = y + line * 1.2 + small * 1.5 + 44 * v + r, bar = Math.max(56, 122 * u), by = fy + 0.4 * r - bar / 2;
    const up = Math.max(0, by - fy), half = Math.sqrt(Math.max(0, r * r - up * up)), w = Math.min(390 * u, cx - half - 34 * u + 0.2 * bar - 26 * u), side = cx - 26 * u - w, gy = Math.min(low - bar - 14 * u, fy + r + 40 * v), from = Math.max(24 * u, y - 60 * v);
    return { kind: 'tall', W, H, top, mid, low, at: at(top, mid, low), z, high: 1058, page: exports.PAGE, ...crown(W, k), face: { x: cx, y: fy - r * 0.04, r: r * 0.88 }, says: box(40 * u, from, W - 80 * u, y + line * 1.2 + small * 1.5 - from), talk: box(cx - side - w, by, w, bar), write: box(cx + side, by, w, bar), grown: box(56 * u, gy, W - 112 * u, bar), line, more: { y: y + line * 1.2 + 6 * v, size: small, pad: y - from }, font: Math.min(42 * u, w * 0.134), small: { ...box(26 * u, low - 94 * u, 68 * u, 68 * u), gap: 14 * u }, again: box(W - 26 * u - 68 * u, low - 94 * u, 68 * u, 68 * u), split: false };
}
/** Where his long film stands while nobody talks (Chaim, Dec 28, 10:16 PM): in his Kleegr's place, 16 to 9 and whole. He leans over its upper edge: over it stays the strip his hands hang down in, so they never lie on the picture or on its small button. In pixels of the middle (#mid). */
function filmOf(r) { const W = r.lean?.page.w ?? r.W, h = Math.min(r.mid - (r.lean ? 0.17 * r.face.r : 0), (W * 9) / 16), w = (h * 16) / 9; return box((W - w) / 2, r.mid - h, w, h); }

},
"src/stage/comes.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toward = toward;
exports.comes = comes;
/** What his arm does by itself, how much of the rest he goes, and how far he stays under the lit thing: in parts of him, and of the way. */ const ARM = 3, GOES = 0.68, UNDER = 2.3;
/** How far from where he stands, for that thing. */
function toward(h, b, w) {
    /* lying, the thing is far to the side: his arm went in a corner across the whole page (LAYOUT, Dec 29). He goes up over his words and the buttons first and then along to it, and stays beside it */
    if (w?.lies && Math.max(b.x - h.x, h.x - b.x - b.w) > 3.2 * h.r) {
        const to = b.x > h.x ? b.x - (2 + w.walk) * h.r : b.x + b.w + (2 + w.walk) * h.r;
        return { x: Math.max(1.5 * h.r, Math.min(w.W - 1.5 * h.r, to)) - h.x, /* his feet on the lower edge, never higher */ y: Math.min(0, w.edge - 1.75 * h.r - h.y) };
    }
    const px = Math.max(b.x, Math.min(b.x + b.w, h.x)), low = b.y + b.h, d = Math.hypot(px - h.x, low - h.y);
    if (low > h.y - ARM * h.r && d < ARM * 1.4 * h.r)
        return { x: 0, y: 0 };
    /* only till his head looks over the lower edge: higher up he stood on the very things he shows (STRONGER, Dec 29, 8:43 AM; Chaim: "stay at the bottom of the screen, occasionally pointing"). Sideways his own feet take him (body.ts, `slides`) */ return { x: 0, y: Math.max(Math.min(0, low + UNDER * h.r - h.y) * GOES, w ? Math.min(0, w.edge + 0.35 * h.r - h.y) : -1e9) };
}
function comes(o) {
    let box = null, to = { x: 0, y: 0 }, had = 0, on = false, t0 = 0, last = 0;
    const d = { x: 0, y: 0, vx: 0, vy: 0 };
    /** One picture further; `home`: somebody else moves him now, quickly back to nothing. */
    const goes = (dt, home = false) => { const k = home ? 420 : 46, c = 2 * Math.sqrt(k) * (home ? 1 : 0.78), T = home ? { x: 0, y: 0 } : to; for (let n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n; n > 0; n--) {
        d.vx += ((T.x - d.x) * k - d.vx * c) * h;
        d.vy += ((T.y - d.y) * k - d.vy * c) * h;
        d.x += d.vx * h;
        d.y = Math.min(0, d.y + d.vy * h);
    } };
    const shade = (r) => { if (o.shade)
        o.shade.style.opacity = d.y > -4 ? '' : String(Math.max(0.12, 1 + d.y / (4 * r))); };
    const step = (ms) => {
        if (!on)
            return;
        if (!o.free()) {
            on = false;
            return;
        }
        const h = o.home(), dt = Math.min(0.05, Math.max(0.001, (ms - last) / 1000));
        last = ms; /* the arm is in again: down on his feet, from there he looks at it (Block 14, 2) */
        if (!box && performance.now() - had > 350)
            to = { x: 0, y: 0 };
        goes(dt);
        const up = Math.min(1, -d.y / (2 * h.r));
        if (!to.x && !to.y && Math.hypot(d.x, d.y) < 0.6 && Math.hypot(d.vx, d.vy) < 8) {
            d.x = d.y = d.vx = d.vy = 0;
            on = false;
            o.lifts(h);
            shade(h.r);
            return;
        }
        o.lifts({ x: h.x + d.x, y: h.y + d.y + Math.sin((ms - t0) / 430) * 0.07 * h.r * up, r: h.r });
        shade(h.r);
        o.next(step);
    };
    return {
        /** That thing is lit now, null: nothing. Gives it back, so it stands in one line. */
        looks(b) { /* his finger pointed into the bare color (VISION V1, Dec 29): his hands stay down till there is something */ if (b && o.covered?.())
            return this.looks(null); box = b; if (b)
            had = performance.now(); if (!o.free())
            return b; const h = o.home(); if (b) {
            const n = toward(h, b, o.wide?.()); /* a thing that trembles doesn't move him */
            if (Math.hypot(n.x - to.x, n.y - to.y) > 0.45 * h.r || (!n.x && !n.y))
                to = n;
        } if (!on && (to.x || to.y || d.x || d.y)) {
            on = true;
            t0 = last = performance.now();
            o.next(step);
        } return b; },
        /** The change begins from where he is: how far he still is from his place (stage/swing.ts, in every picture). */ falls(dt) { goes(dt, true); to = { x: 0, y: 0 }; const h = o.home(); if (Math.hypot(d.x, d.y) < 0.6)
            d.x = d.y = d.vx = d.vy = 0; shade(h.r); return d; },
        get up() { return on; },
    };
}

},
"src/stage/holds.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MELTS = exports.FLIES = exports.GOES = exports.COMES = void 0;
exports.inside = inside;
exports.place = place;
exports.flight = flight;
exports.into = into;
exports.holds = holds;
const lim = (x, a, b) => (x < a ? a : x > b ? b : x), hits = (a, b, m) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;
/** In the room that is kept for it. */ function inside(o) { const K = o.kept, s = K.x + K.w / 2 < o.him.x ? -1 : 1, free = s < 0 ? o.him.x - 1.55 * o.him.r - K.x : K.x + K.w - o.him.x - 1.55 * o.him.r, k = Math.max(0.4, Math.min(1.25, K.w / o.w, K.h / o.h, free / o.w)); /* near him: that edge he holds */ /* near him: that edge he holds */ const edge = s < 0 ? Math.max(K.x + o.w * k, Math.min(K.x + K.w, o.him.x - 1.55 * o.him.r)) : Math.min(K.x + K.w - o.w * k, Math.max(K.x, o.him.x + 1.55 * o.him.r)); return { x: edge + (s * o.w * k) / 2, y: K.y + K.h / 2, k, s }; }
/** Beside him, as big as it goes, over nothing that stands there: `taken` are his line and the buttons, `strip` the room between Kleegr and the row at the bottom. null: there's none, then his line has to carry it. `was`: the side he holds one at now. */
function place(o) {
    const { him, strip: S } = o, R = him.r, m = R * 0.08;
    let best = null, least = Infinity;
    for (const k of [1.25, 1.1, 1, 0.9, 0.8, 0.7, 0.62]) {
        const w = o.w * k, h = o.h * k;
        for (const s of [1, -1])
            for (let gap = 1.55; gap < 2.45; gap += 0.12) {
                const x = him.x + s * (gap * R + w / 2);
                if (x - w / 2 < S.x + m || x + w / 2 > S.x + S.w - m)
                    continue;
                for (let y = S.y + m + h / 2; y <= S.y + S.h - m - h / 2 + 0.5; y += Math.max(3, h * 0.06)) {
                    if (o.taken.some((t) => hits({ x: x - w / 2, y: y - h / 2, w, h }, t, m)))
                        continue;
                    const c = Math.abs(y - (him.y - 0.35 * R)) / R + (gap - 1.55) * 0.6 + (1.25 - k) * 4 + (o.was && o.was !== s ? 0.5 : 0) + (s < 0 ? 0.05 : 0);
                    if (c < least) {
                        least = c;
                        best = { x, y, k, s };
                    }
                }
            }
    }
    return best;
}
/** How long it's on its way to him, and how long it goes. */ exports.COMES = 0.8, exports.GOES = 0.28;
/** Where it is at `t` seconds of its way, out of its place in Kleegr into his hand: first it lifts off, then it swings over. `z`: how big, `o`: how much of it one sees. */
function flight(t, from, to, w, h) {
    const q = lim(t / exports.COMES, 0, 1), e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
    if (!from)
        return { x: to.x, y: to.y + (1 - e) * h * 0.5, z: to.k * (0.7 + 0.3 * e), turn: 0, o: lim(q * 3, 0, 1) };
    const z0 = lim(Math.min(from.w / w, from.h / h), 0.22, 1) * 1.02, x0 = from.x + from.w / 2, y0 = from.y + from.h / 2, lift = Math.sin(Math.PI * Math.min(1, q * 1.15)) * h * 0.12;
    return { x: x0 + (to.x - x0) * e, y: y0 + (to.y - y0) * e - lift, z: z0 + (to.k - z0) * Math.pow(e, 0.8), turn: to.s * -0.05 * Math.sin(Math.PI * e), o: lim(q * 7, 0, 1) };
}
/** HE PUTS IT IN (Chaim, Dec 29, 2:07 PM: "Why don't you just put it in?"): so long it flies, and so long it melts into the thing itself. */ exports.FLIES = 0.95, exports.MELTS = 0.22;
/** Where it is at `t` seconds of its way out of his hand to its place in Kleegr: an arc, smaller on the way, and at the end it takes on the shape of the thing it becomes. `a`: how much of its words one still sees. */
function into(t, from, to, w, h) {
    const q = lim(t / exports.FLIES, 0, 1), e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2, tx = to.x + to.w / 2, ty = to.y + to.h / 2, far = Math.hypot(tx - from.x, ty - from.y), k1 = lim(Math.min(to.w / w, to.h / h), 0.12, from.k), z = from.k + (k1 - from.k) * Math.pow(e, 1.15), s = lim((q - 0.68) / 0.32, 0, 1), f = s * s * (3 - 2 * s);
    return { x: from.x + (tx - from.x) * e, y: from.y + (ty - from.y) * e - Math.sin(Math.PI * e) * Math.min(far * 0.2, h * 1.1), zx: z + (to.w / w - z) * f, zy: z + (to.h / h - z) * f, turn: Math.sin(Math.PI * e) * lim((tx - from.x) / Math.max(1, far), -1, 1) * 0.1, a: 1 - lim(s * 1.5, 0, 1), o: 1 - lim((t - exports.FLIES) / exports.MELTS, 0, 1) };
}
/** `hers`: what is to be held right now. `can`: not on Pause, not while the page is pulled, nor while he writes. */
function holds(o) {
    const now = o.now ?? (() => performance.now() / 1000);
    let el = null, is = null, key = '', at = null, t0 = 0, w = 0, h = 0, got = false, vx = 0, X = 0, turn = 0, T = 0, sees = '', other = false, flying = false, quit = null;
    const finds = () => { const K = o.kept?.(); return !w || !h ? null : K && K.w > 40 && K.h > 20 ? inside({ w, h, him: o.him(), kept: K }) : place({ w, h, him: o.him(), strip: o.strip(), taken: o.taken(), was: at?.s }); }, grip = () => ({ x: at.x - (at.s * w * at.k) / 2, y: at.y + h * at.k * 0.2 }), sets = (x, y, z, a, op) => { if (el) {
        el.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px) rotate(${a.toFixed(4)}rad) scale(${z.toFixed(3)})`;
        el.style.opacity = op.toFixed(2);
    } };
    const drops = () => { const e = el; if (e) {
        const was = e.style.transform;
        e.style.transition = `transform ${exports.GOES}s ease-in,opacity ${exports.GOES}s ease-in`;
        e.style.transform = `${was} translateY(${Math.round(h * 0.16)}px) scale(.9)`;
        e.style.opacity = '0';
        setTimeout(() => e.remove(), exports.GOES * 1000 + 60);
    } el = null; is = at = null; key = ''; got = false; o.hand.holds(null); };
    const puts = (c) => {
        const into = o.into();
        if (!into)
            return;
        const u = o.unit(), e = document.createElement('div');
        e.className = 'card';
        e.setAttribute('aria-hidden', 'true');
        e.style.fontSize = `${58 * u}px`;
        const a = document.createElement('b');
        a.textContent = c.a;
        e.append(a);
        if (c.b) {
            const b = document.createElement('span');
            b.textContent = c.b;
            e.append(b);
        }
        const th = document.createElement('i');
        e.append(th);
        e.style.opacity = '0';
        into.append(e);
        w = e.offsetWidth;
        h = e.offsetHeight;
        let p = finds();
        if (c.b) { /* a narrow room: his second line in two, and all of it bigger */
            const w1 = w, h1 = h, p1 = p;
            e.dataset.narrow = '';
            w = e.offsetWidth;
            h = e.offsetHeight;
            p = finds();
            if (p1 && (!p || p.k < p1.k * 1.12)) {
                delete e.dataset.narrow;
                w = w1;
                h = h1;
                p = p1;
            }
        }
        if (!p) {
            e.remove();
            return;
        }
        e.dataset.side = String(p.s);
        el = e;
        is = c;
        at = p;
        got = false;
        t0 = T = now();
        vx = turn = 0; /* it comes up in his own hand: on its way out of Kleegr it lay over Kleegr for most of a second (LIVE, Dec 29, 12:08 PM), and nothing ever does (Chaim) */
        X = p.x;
    };
    return {
        get box() { return at && is ? { x: at.x - (w * at.k) / 2, y: at.y - (h * at.k) / 2, w: w * at.k, h: h * at.k } : null; }, get is() { return is; }, get has() { return got && !!is && !flying; },
        flies(to) {
            const e = el, c = at;
            if (!e || !c || !got || flying)
                return Promise.resolve(false);
            flying = true;
            const from = { x: X, y: c.y, k: c.k }, W = w, H = h, t1 = now(), words = [...e.children];
            let last = null, none = 0, there = false;
            e.style.transition = 'none';
            return new Promise((ok) => {
                const done = () => { flying = false; quit = null; if (el === e) {
                    el = null;
                    is = at = null;
                    got = false;
                } e.remove(); o.hand.holds(null); if (!there)
                    ok(false); };
                quit = done;
                const step = () => {
                    if (!flying || quit !== done)
                        return;
                    const t = now() - t1, x = there ? last : to();
                    if (x === undefined) {
                        done();
                        return;
                    }
                    if (x) {
                        last = x;
                        none = 0;
                    }
                    else if (!there && ++none > 24) {
                        done();
                        return;
                    }
                    if (last) {
                        const p = into(t, from, last, W, H);
                        e.style.transform = `translate(${(p.x - W / 2).toFixed(1)}px,${(p.y - H / 2).toFixed(1)}px) rotate(${p.turn.toFixed(4)}rad) scale(${p.zx.toFixed(4)},${p.zy.toFixed(4)})`;
                        e.style.opacity = p.o.toFixed(2);
                        for (const y of words)
                            y.style.opacity = p.a.toFixed(2); /* he gives it a throw, then his hand is free */
                        if (t < 0.2)
                            o.hand.holds({ x: p.x - (c.s * W * p.zx) / 2, y: p.y + H * p.zy * 0.2, s: c.s, shut: t < 0.1 });
                        else
                            o.hand.holds(null);
                        if (t < exports.FLIES)
                            o.hand.sees?.({ x: p.x, y: p.y });
                    }
                    if (!there && t >= exports.FLIES) {
                        there = true;
                        ok(true);
                    }
                    if (t >= exports.FLIES + exports.MELTS) {
                        done();
                        return;
                    }
                    requestAnimationFrame(step);
                };
                step();
            });
        },
        tick() {
            if (flying) {
                if (!o.can())
                    quit?.();
                return;
            }
            const q = o.can() ? o.other?.() ?? null : null;
            if (q) {
                if (is)
                    drops();
                key = '';
                const s = q.x + q.w / 2 < o.him().x ? -1 : 1;
                other = true; /* his hand lies over that one: only his fingertips on its edge, no word under them */
                o.hand.holds({ x: (s < 0 ? q.x + q.w : q.x) - s * o.him().r * 0.24, y: q.y + q.h * 0.66, s, shut: true });
                return;
            }
            if (other) {
                other = false;
                o.hand.holds(null);
            }
            const c = o.can() ? o.wants() : null, k = c?.a?.trim() ? `${c.a}|${c.b ?? ''}` : '';
            const v = JSON.stringify([o.strip(), o.him().r].map((x) => (typeof x === 'number' ? Math.round(x) : [x.x, x.y, x.w, x.h].map(Math.round))));
            /* the glass is another one now, or he stands elsewhere: it finds its place anew */ if (is && v !== sees) {
                sees = v;
                const p = finds();
                if (!p) {
                    drops();
                    return;
                }
                if (p.s !== at.s) {
                    const c1 = is;
                    drops();
                    puts({ ...c1, at: null });
                    if (is)
                        key = k;
                    return;
                }
                at = p;
            }
            sees = v;
            if (k === key) {
                if (is) {
                    const g = grip();
                    o.hand.holds({ ...g, s: at.s, shut: got });
                }
                return;
            }
            const was = at;
            if (is)
                drops();
            at = was;
            key = '';
            if (!k) {
                at = null;
                return;
            }
            puts(c);
            if (is) {
                key = k;
                const g = grip();
                o.hand.holds({ ...g, s: at.s, shut: false });
            }
            else { /* no room now: his line carries it, and it isn't tried ten times a second */
                key = k;
                at = null;
            }
        },
        moves(hx, hy) {
            if (!el || !at || flying)
                return;
            const t = now(), dt = lim(t - T, 0.001, 0.05);
            T = t;
            if (!got) {
                const f = flight(t - t0, null, at, w, h);
                sets(f.x, f.y, f.z, f.turn, f.o);
                X = f.x;
                const g = grip();
                if (t - t0 >= exports.COMES && (Math.hypot(hx - g.x, hy - g.y) < h * 0.5 || t - t0 > exports.COMES + 0.8)) {
                    got = true;
                    o.hand.holds({ ...g, s: at.s, shut: true });
                    o.hand.has({ x: at.x, y: at.y });
                }
                return;
            }
            /* it goes with his hand, and swings a hair behind it */ const g = grip(), x = at.x + hx - g.x, y = at.y + hy - g.y;
            vx += ((x - X) / dt - vx) * Math.min(1, dt * 8);
            X = x;
            turn += (lim(vx * 0.0006, -0.09, 0.09) + 0.012 * Math.sin(t * 1.1) - turn) * Math.min(1, dt * 7);
            sets(x, y, at.k, turn, 1);
        },
    };
}

},
"src/stage/clear.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clear = clear;
function clear(o) {
    let last = null, at = -1e9;
    return () => {
        const t = performance.now();
        if (t - at < 330)
            return last;
        at = t;
        try {
            const d = o.frame.contentDocument, f = o.frame.getBoundingClientRect(), z = o.z(), boxes = [];
            if (!d?.body)
                return (last = null);
            const mid = o.frame.parentElement?.getBoundingClientRect() ?? f, edge = Math.min(f.bottom, mid.bottom), W = f.width / z, H = (edge - f.top) / z, walk = d.createTreeWalker(d.body, 4 /* words */), range = d.createRange();
            for (let n = walk.nextNode(), i = 0; n && i < 4000; n = walk.nextNode(), i++) {
                if (!n.nodeValue?.trim() || /^(?:SCRIPT|STYLE)$/.test(n.parentElement?.tagName ?? ''))
                    continue;
                range.selectNodeContents(n);
                for (const b of Array.from(range.getClientRects()))
                    if (b.width > 2 && b.height > 2 && b.right > 0 && b.left < W && b.bottom > 0 && b.top < H)
                        boxes.push({ x: f.left + b.left * z, y: f.top + b.top * z, w: b.width * z, h: b.height * z });
            }
            for (const e of o.own()) {
                const b = e?.getBoundingClientRect();
                if (b && b.width > 4 && b.height > 4 && getComputedStyle(e).visibility !== 'hidden')
                    boxes.push({ x: b.left, y: b.top, w: b.width, h: b.height });
            }
            return (last = { edge, boxes });
        }
        catch {
            return (last = null);
        }
    };
}

},
"src/stage/glads.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.glads = glads;
/** SOMETHING WORKED IN HIS KLEEGR: it says so itself with a green tick (his line at the top, "Your Status is up", "3 tasks are made"), and the robot is glad with him, whoever did it and whether a talk is open or not. Knows no page and no words: only "a new message of its own, with a tick in it". Not while his Kleegr plays by itself (there his face goes with the line of each step). */
function glads(o) {
    let was = null, text = '', first = true;
    const looks = () => {
        try {
            const l = o.doc()?.querySelectorAll('[role="status"]') ?? [], e = Array.from(l).filter((x) => x.querySelector('svg[class*="check"]')).pop() ?? null, w = e?.textContent?.replace(/\d+/g, '') ?? '';
            if (!e) {
                was = null;
                first = false;
                return;
            } /* the same one drawn anew, or with one more who saw it, is no news */
            if (e === was && w === text)
                return;
            const old = w === text && !!was;
            was = e;
            text = w;
            if (!old && !first && !o.off())
                o.glad();
            first = false;
        }
        catch { /* the page is just coming */ }
    };
    setInterval(looks, 450);
    return looks;
}

},
"src/body/lives.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.meets = meets;
exports.lives = lives;
const words_1 = req("src/face/words.ts");
/** What happened, to what his body does with it. What it means (good, bad) his face reads out of the sentence itself. */
const GOOD = /\b(?:paid|signed|said yes|took a time)\b|\b[45] stars\b/;
function meets(ball, e) {
    const f = e.text ? (0, words_1.says)(e.text, (l) => l[0]) : null;
    /* money came in, he signed, he said yes: that's a good minute, and he shows it. He stood there with a long face while "Paid $32" turned green (INBOX, Dec 29, 1:39 AM) */ if (e.kind === 'made' && e.by === 'customer' && GOOD.test(e.text ?? '')) {
        if (!ball.glad?.())
            ball.acts('bounce', { k: 0.9 });
        ball.feel?.('happy', 3);
        return;
    }
    if (e.kind === 'failed')
        ball.acts('caught');
    else if (e.kind === 'call') {
        if (!ball.acts('perks'))
            return;
        if (f && e.news)
            setTimeout(() => ball.hands?.acts.feels(f.face, Math.max(0.6, f.k), 2.5), 1200);
    }
    else if (e.kind === 'wrote') {
        ball.acts('perks');
        setTimeout(() => ball.acts('looks_over'), 1200);
    }
    else if (e.kind === 'made') {
        if (e.by === 'kleegr')
            ball.acts('startled', { k: 0.5 });
        else
            ball.acts('looks_over', { k: e.by === 'he' ? 0.6 : 0.85 });
    }
    else if (e.kind === 'touch')
        ball.acts('looks_over', { k: 0.6 });
}
function lives(ball, inside) {
    let had = null;
    setInterval(() => { try {
        const w = inside(), m = w?.klMoment;
        ball.speaks(w?.klAi?.mouth?.() ?? null);
        if (m && m !== had) {
            had = m;
            m.on((e) => { try {
                meets(ball, e);
            }
            catch { /* his body is no reason to stop */ } });
        }
    }
    catch { /* the page is just coming */ } }, 80);
}

},
"src/strong/word.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.back = exports.STILL = exports.SHOWS = exports.cantTalk = exports.SLOW = void 0;
exports.word = word;
/**
 * NEVER A WORD OF A MACHINE ON THE GLASS (STRONG, Dec 28). "No internet right now", "I can't talk right now": whoever read that walked on. The line comes back by itself (mind.ts, again); as long as it's away he stays himself: a light word stands there, he moves, and his Kleegr goes on under every finger.
 * There is no AI to think of anything in that moment, so the word has to lie ready: one light line about himself. Never a told joke (Chaim threw those out; seen by SCREEN at 1:54 AM, one after the other while the credit was used up).
 */
const OWN = ['My head went for a coffee. It will be right back.', 'Hold that thought. I lost mine for a second.', 'Go on, touch anything. I am right behind you.', 'Even I have to breathe sometimes.'];
/** A slow way counts like none after so long, ms. */ exports.SLOW = 4500;
let is = '', at = -1e9, n = Math.floor(Math.random() * OWN.length);
/** What stands there this moment. Another one after half a minute. */
function word(now = performance.now()) { if (is && now - at < 30_000)
    return is; at = now; is = OWN[n++ % OWN.length]; return is; }
/** WHEN HE CAN'T ANSWER FOR LONGER (NIGHT A10: no credit for the AI, or their side is down): honest and light, and what still works. He shows Kleegr then without his voice. */
const CANT = ['I lost my voice for a moment. My hands still work, so watch.', 'No voice right now. So I show, you look, and nobody interrupts.'], /** Only the internet is gone, in the middle of a talk: then he shows nothing by himself (TESTING 188), so he promises nothing either. */ WORKS = 'My voice is out for a bit. Everything here still works, press anything.';
let cant = '', c = Math.floor(Math.random() * CANT.length); /** Stays the same one until he's back. */
const cantTalk = (shows = true) => (shows ? (cant ||= CANT[c++ % CANT.length]) : WORKS);
exports.cantTalk = cantTalk;
/** After so long without an answer he shows it by himself, ms; and so long nobody touched anything. */ exports.SHOWS = 5000, exports.STILL = 3500;
/** He's back: the next time it's a new one. */ const back = () => { is = cant = ''; };
exports.back = back;

},
"src/stage/stays.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.screen = void 0;
exports.stays = stays;
/**
 * A WHOLE DAY ALONE (STRATEGY, Dec 28: nobody of us stands there with a keyboard). The screen doesn't fall asleep; his Kleegr comes back when it didn't load; without internet the page opens from the device (keeper.js); and a newer version comes by itself, only while nobody is there.
 * What a page can't do: open the browser again when it closed itself, or stop a screen that was told in its own settings to switch off.
 */
const q = new URLSearchParams(location.search), tests = q.has('test');
/** This is the screen at the show: ?screen behind the address, remembered on the device. It goes full screen with the first touch of the day. */
exports.screen = (() => { try {
    if (q.has('screen'))
        localStorage.setItem('kl.screen', '1');
    return localStorage.getItem('kl.screen') === '1';
}
catch {
    return q.has('screen');
} })();
let awake = false, asking = false;
async function wake() {
    const w = navigator.wakeLock;
    if (awake || asking || !w || document.visibilityState !== 'visible')
        return;
    asking = true;
    try {
        const l = await w.request('screen');
        awake = true;
        l.addEventListener('release', () => { awake = false; });
    }
    catch { /* the next touch, or in a moment */ }
    asking = false;
}
const full = () => { if (!exports.screen || tests || document.fullscreenElement)
    return; const e = document.documentElement; try {
    void (e.requestFullscreen?.({ navigationUI: 'hide' }) ?? e.webkitRequestFullscreen?.());
}
catch { /* it stays as it is */ } };
/** The time this version was made, as it lies on the server. null: no internet, or something else came. */
const made = async () => { try {
    const r = await fetch(`made.txt?${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(8000) }), t = (await r.text()).trim();
    return r.ok && /^20\d\d-\d\d-\d\dT/.test(t) ? t : null;
}
catch {
    return null;
} };
function stays(o) {
    void wake();
    setInterval(() => void wake(), 15_000);
    document.addEventListener('visibilitychange', () => { awake = false; void wake(); });
    for (const n of ['pointerup', 'keydown'])
        addEventListener(n, () => { void wake(); full(); }, { capture: true, passive: true });
    o.frame.addEventListener('load', () => { try {
        o.frame.contentWindow.addEventListener('pointerup', () => { void wake(); full(); }, { capture: true, passive: true });
    }
    catch { /* it didn't come: below */ } });
    // his Kleegr didn't come (the internet went in the middle): again. A slow line gets its time: as long as it's still coming nobody starts it anew before 90 seconds
    let came = 0, began = performance.now();
    o.frame.addEventListener('load', () => { came = performance.now(); });
    setInterval(() => { const t = performance.now(); if (o.stands() || document.hidden) {
        began = t;
        return;
    } if (came > began ? t - came < 12_000 : t - began < 90_000)
        return; began = t; came = 0; o.frame.src = o.src; }, 3000);
    if (tests)
        return;
    // the newest version, and a page that grew too big over the day: only while nobody is there, and never twice in ten minutes
    let mine = null, seen = performance.now();
    const again = () => { try {
        if (Date.now() - Number(sessionStorage.getItem('kl.again') ?? 0) < 600_000)
            return;
        sessionStorage.setItem('kl.again', String(Date.now()));
    }
    catch {
        return;
    } location.reload(); };
    // once for each version, however long ago the last time was: a page that stays the old one all the same doesn't turn in circles. It opens anew by itself, so Chrome lets it keep the sound it got with the first touch
    const newer = (t) => { try {
        if (sessionStorage.getItem('kl.for') === t)
            return;
        sessionStorage.setItem('kl.for', t);
        if (document.documentElement.hasAttribute('data-paused'))
            sessionStorage.setItem('kl.paused', '1');
    }
    catch {
        return;
    } location.reload(); };
    let waits = '', waitsFrom = 0;
    setInterval(() => { /* a round that never ends doesn't keep it away for good */ if (waits && o.still() && (!o.watched?.() || performance.now() - waitsFrom > 900_000)) {
        const t = waits;
        waits = '';
        newer(t);
    } }, 400);
    const look = async () => { const t = await made(); if (!t)
        return; mine ??= t; if (t !== mine) {
        if (!waits)
            waitsFrom = performance.now();
        waits = t;
    } };
    void look();
    setInterval(() => { if (!document.hidden && (o.still() || !mine))
        void look(); }, 45_000);
    document.addEventListener('visibilitychange', () => { if (document.hidden)
        seen = performance.now();
    else if (performance.now() - seen > 20_000 && o.still())
        void look(); });
    setInterval(() => { const m = performance.memory; if (m && m.usedJSHeapSize > 0.7 * m.jsHeapSizeLimit && o.nobody())
        again(); }, 60_000);
    const s = navigator.serviceWorker;
    if (!s)
        return;
    if (q.has('nokeep')) {
        void s.getRegistration('./').then((r) => r?.unregister());
        return;
    }
    setTimeout(() => { void s.register('keeper.js', { scope: './', updateViaCache: 'none' }).catch(() => undefined); }, 9000);
}

},
"src/stack/cards.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hooks = hooks;
exports.packed = packed;
exports.cards = cards;
/**
 * THE CARDS OF WHAT HE RUNS IT WITH, on the glass (N14). They hang in the two free corners beside the robot's head, each with its name; when he shows the part that does it, the card flies into Kleegr there and the corner says how many are in. What he keeps stays outside, with a green plug on it. `big`: all of them in the middle over his Kleegr, one after the other goes in, and at the end it says "5 things, one place".
 * It draws what `klStack` in his Kleegr says (keep.ts) and decides nothing. Everything lies under his hands, takes no finger, and goes with the room when he pulls the screen (`place`).
 */
req("src/stack/cards.css");
const SIGN = {
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>', pen: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 18c2-4 3-4 3-2s1 2 2 1 1-1 3 1"/>', mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>', chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1z"/>', web: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>', form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/>', people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    money: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>', check: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', cap: '<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>', head: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="2" y="14" width="5" height="7" rx="2"/><rect x="17" y="14" width="5" height="7" rx="2"/>', table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
    paper: '<path d="M4 4a2 2 0 0 1 2-2h12v20H6a2 2 0 0 1-2-2z"/><path d="M8 2v20M12 7h3M12 11h3"/>', board: '<rect x="3" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="12" rx="1"/><rect x="17" y="3" width="4" height="7" rx="1"/>', video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4z"/>', tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-8 8l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 8-8z"/>', plug: '<path d="M12 22v-5M9 8V2M15 8V2M6 8h12v3a6 6 0 0 1-12 0z"/>', app: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
};
const KIND = [[/phone system|which ad/i, 'phone'], [/booking|event/i, 'calendar'], [/sign(?:ing)? papers/i, 'pen'], [/emails? to/i, 'mail'], [/texts? to|chat on|whatsapp/i, 'chat'], [/reviews/i, 'star'], [/website|one offer|facebook/i, 'web'], [/forms/i, 'form'], [/customer list|customers sign/i, 'people'], [/bills|payroll|register/i, 'money'], [/tasks|complaints/i, 'check'], [/courses/i, 'cap'], [/picks up/i, 'head'], [/lists/i, 'table'], [/paper/i, 'paper'], [/whiteboard/i, 'board'], [/video/i, 'video'], [/crew/i, 'tool']], BYNAME = [[/calendar/i, 'calendar'], [/gmail|outlook/i, 'mail'], [/whatsapp|telegram|slack/i, 'chat'], [/quickbooks|xero|wave|stripe|square|paypal/i, 'money'], [/facebook|instagram|tiktok|linkedin|shopify|woo/i, 'web']];
const signOf = (c) => SIGN[(KIND.find(([r]) => r.test(c.kind)) ?? BYNAME.find(([r]) => r.test(c.name)))?.[1] ?? 'app'], svg = (d, w = 2.1) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`, TICK = '<path d="m5 13 4 4L19 7"/>';
/** "Booking is in Kleegr": Booking. */ const ownOf = (c) => ({ Lists: 'Your lists', Paper: 'Every note', Whiteboard: 'The board', 'Customer list and sales': 'Your customers', 'Somebody who picks up the phone': 'The AI that picks up', 'Which ad rings': 'Which ad rang', 'A place where customers sign in': 'Customer login', 'One inbox for WhatsApp': 'WhatsApp' })[c.kind] ?? c.line.replace(/ (?:is|are) in Kleegr.*$/, '').replace(/^The /, '').replace(/^./, (x) => x.toUpperCase());
const make = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; }, words = (cls, t) => { const e = document.createElement('span'); e.className = cls; e.textContent = t; return e; };
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
/** Where they hang: rows beside his head, from under his words down to what one presses. The left side first, then the right, from the bottom up where it's nearest to his Kleegr. `w`: how wide one may be there. */
function hooks(r, h, /** The narrowest one that's still read. */ least, /** He holds something up at his left: that place is taken. */ holds = false, /** He writes: lying, the field takes the right side. */ writes = false) {
    if (!r.lean)
        return [];
    const u = r.lean.u, gap = 10 * u, out = [];
    if (r.kind === 'wide') { /* lying: one row, between the small buttons and him, and between him and the two signs */
        const y = r.small.y + (r.small.h - h) / 2, body = 1.5 * r.face.r;
        for (const right of writes ? [false] : [false, true]) {
            let a = right ? r.face.x + body : r.small.x + r.small.w + 1.5 * gap;
            const b = right ? r.talk.x - 1.5 * gap : r.face.x - body, n = Math.floor((b - a + gap) / (least * 1.2 + gap));
            if (n < 1)
                continue;
            const w = Math.min(least * 1.7, (b - a + gap) / n - gap);
            for (let i = 0; i < n; i++, a += w + gap)
                out.push({ x: right ? b - (i + 1) * w - i * gap : a, y, w, right });
        }
        return out;
    }
    if (r.kind === 'phone')
        return [];
    const m = r.lean.page.x, top = r.says.y + r.says.h + 12 * u, /* the right side ends where the first thing stands that one presses (Pause and Start over are there since Dec 29, a card lay under them for 20 seconds: TESTING 235); the left one is free down to his hands on the edge, or to what he holds up */ ends = (right) => (right ? Math.min(...[r.talk, r.write, r.small, r.again].filter((b) => b.x > r.face.x).map((b) => b.y)) - 14 * u : r.card ? (holds ? r.card.y + r.card.h / 2 - 76 * u : r.low - 90 * u) : Math.min(r.small.y, r.again.y) - 14 * u), side = (right) => { const l = []; for (let y = top; y + h <= ends(right); y += h + gap) { /* as wide as he leaves free at its nearest edge, with a little air */
        const near = clamp(r.face.y, y, y + h) - r.face.y, half = Math.sqrt(Math.max(0, (1.06 * r.face.r) ** 2 - near * near)), w = Math.min(330 * u, r.face.x - half - m);
        if (w >= least)
            l.push({ x: right ? r.W - m - w : m, y, w, right });
    } return l; };
    const a = side(false), b = side(true);
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        if (a[i])
            out.push(a[i]);
        if (b[i])
            out.push(b[i]);
    }
    return out;
}
/** Lying, and more of them than places of one size: each as wide as its name is, first at the left of him, then at the right. */
function packed(l, widths, gap) {
    const sides = [false, true].map((right) => { const mine = l.filter((k) => k.right === right); return mine.length ? { right, a: Math.min(...mine.map((k) => k.x)), b: Math.max(...mine.map((k) => k.x + k.w)), y: mine[0].y } : null; }), out = [];
    for (const w of [...widths].sort((x, y) => y - x)) {
        const s = sides.find((x) => x && x.b - x.a >= w);
        if (!s) {
            out.push(undefined);
            continue;
        }
        out.push(s.right ? { x: s.b - w, y: s.y, w, right: true } : { x: s.a, y: s.y, w, right: false });
        if (s.right)
            s.b -= w + gap;
        else
            s.a += w + gap;
    }
    return out;
}
function cards(a) {
    const box = make(''), veil = make('st-big'), ring = make('st-ring');
    box.id = 'stack';
    box.setAttribute('aria-hidden', 'true');
    box.append(ring);
    veil.id = 'stack-big';
    veil.setAttribute('role', 'status');
    { /* under his hands, over his Kleegr */
        const ball = document.getElementById('ball');
        if (ball) {
            ball.before(veil);
            ball.after(box);
        }
        else
            document.body.append(veil, box);
    }
    const all = new Map();
    let sum = null, door = null, s = null, stage = '', run = 0, mode = '';
    const mid = () => { const r = a.room(); return { x: r.lean?.page.x ?? 0, y: r.at.mid, w: r.lean?.page.w ?? r.W, h: r.mid }; };
    /** One point of the big picture: by its width, and lying, where it's low, by its height. */ const unit = () => { const m = mid(); return Math.min(m.w / 1024, m.h / 620); };
    const plain = (c) => { const e = make('st-card', `<i>${svg(signOf(c))}</i>`); e.append(words('', c.name)); e.dataset.goes = c.goes; box.append(e); return e; };
    /** A ring of light where one goes in. */ const hits = (p) => { ring.style.transform = `translate(${p.x}px,${p.y}px)`; ring.classList.remove('on'); void ring.offsetWidth; ring.classList.add('on'); };
    function place() {
        const r = a.room();
        if (!r || !s)
            return;
        const u = r.lean?.u ?? 0.6, h = (r.kind === 'wide' ? 56 : 62) * u;
        box.style.setProperty('--u', `${u}px`);
        veil.style.setProperty('--m', `${unit()}px`);
        const up = !a.off() && !s.big && !s.usual;
        box.toggleAttribute('data-up', up);
        const live = [...all.values()].filter((o) => !o.gone), into = s.cards.filter((c) => c.in).length, held = !!document.querySelector('.over>.card'), pens = document.documentElement.hasAttribute('data-writes'), l = hooks(r, h, (r.kind === 'wide' ? 150 : 128) * u, held, pens);
        let tag = null;
        if (into) {
            tag = sum ??= box.appendChild(make('st-sum'));
            const w = s.all ? `${into} things,\u00a0one place` : `${into} in Kleegr`;
            if (tag.dataset.w !== w) {
                tag.dataset.w = w;
                tag.innerHTML = `<i>${svg(TICK, 3)}</i>`;
                tag.append(words('', w));
                tag.toggleAttribute('data-all', s.all);
                tag.classList.remove('pop');
                void tag.offsetWidth;
                tag.classList.add('pop');
            }
        }
        else if (sum) {
            sum.remove();
            sum = null;
        }
        /* the widest one gets the widest place, up beside his forehead; of two places as good the left one. Too many for this glass: a little smaller */
        const row = [...(tag ? [tag] : []), ...live.map((o) => o.e)];
        let hs = h, hooks_ = l;
        if (row.length > l.length && r.kind !== 'phone') {
            hs = (r.kind === 'wide' ? 44 : 50) * u;
            hooks_ = hooks(r, hs, 104 * u, held, pens);
        }
        if (stage)
            veil.style.top = `${mid().y}px`;
        const wide = new Map(row.map((e) => { e.style.setProperty('--h', `${hs}px`); e.style.maxWidth = 'none'; return [e, e.offsetWidth]; })), places = r.kind === 'wide' ? packed(hooks_, row.map((e) => wide.get(e) + 1), 8 * u) : [...hooks_].sort((a, b) => b.w - a.w || a.y - b.y || +a.right - +b.right), order = [...row].sort((a, b) => wide.get(b) - wide.get(a));
        order.forEach((e, i) => { const k = places[i]; e.toggleAttribute('data-none', !k); if (!k)
            return; e.style.maxWidth = `${k.w}px`; const w = Math.min(k.w, wide.get(e) || k.w), t = `translate(${Math.round(k.right ? k.x + k.w - w : k.x)}px,${Math.round(k.y)}px)`; if (e.style.transform !== t) {
            const fresh = !e.style.transform;
            if (fresh) {
                e.style.transition = 'none';
                e.style.transform = t;
                void e.offsetWidth;
                e.style.transition = '';
                e.style.setProperty('--wait', `${(row.indexOf(e) % 6) * 90}ms`);
                e.classList.add('comes');
            }
            else
                e.style.transform = t;
        } });
    }
    /** It leaves its corner and goes into the page, there where he shows it. */
    function flies(o, wait) {
        o.gone = true;
        const go = () => {
            const m = mid(), t = a.at(), p = t ? { x: clamp(t.x + t.w / 2, m.x + 40, m.x + m.w - 40), y: clamp(t.y + t.h / 2, m.y + 30, m.y + m.h - 30) } : { x: m.x + m.w / 2, y: m.y + m.h * 0.34 }, b = o.e.getBoundingClientRect();
            if (still() || !b.width || a.off()) {
                o.e.remove();
                place();
                return;
            }
            const q = { x: b.left + b.width / 2, y: b.top + b.height / 2 }, dx = p.x - q.x, dy = p.y - q.y, at = o.e.style.transform;
            o.e.style.zIndex = '4';
            o.e.style.transition = 'none';
            const f = o.e.animate([{ transform: at, opacity: 1, offset: 0 }, { transform: `${at} translate(0,${-16}px) scale(1.12)`, opacity: 1, offset: 0.26, easing: 'cubic-bezier(.5,0,.75,.4)' }, { transform: `${at} translate(${dx * 0.55}px,${dy * 0.42}px) scale(.96)`, opacity: 1, offset: 0.66 }, { transform: `${at} translate(${dx}px,${dy}px) scale(.2)`, opacity: 0.2, offset: 1 }], { duration: 950, easing: 'ease-out', fill: 'forwards' });
            f.onfinish = () => { o.e.remove(); hits(p); place(); };
        };
        setTimeout(go, wait);
    }
    /** How high the words of the silent showing are, at the foot of his Kleegr: they stay free. */ const footOf = () => { try {
        const f = a.inside()?.document.querySelector('#run .foot');
        return f ? f.offsetHeight * a.room().z : 0;
    }
    catch {
        return 0;
    } };
    /* ── all of them, big, in the middle ── */
    function lays() {
        if (!s)
            return;
        const n = ++run, m = mid(), k = unit(), l = s.cards, cols = l.length > 6 ? 3 : 2, inRun = !!a.inside()?.klRun?.on, low = inRun ? footOf() : 0, H = m.h - low, W = m.w, gap = 16 * k, top = (inRun ? 88 : 128) * k, foot = (inRun ? 106 : 142) * k, rows = Math.ceil(l.length / cols), h = Math.min(108 * k, (H - top - foot - (rows - 1) * gap) / rows), w = (W - 2 * 40 * k - (cols - 1) * gap) / cols, y0 = top + (H - top - foot - rows * h - (rows - 1) * gap) / 2;
        Object.assign(veil.style, { left: `${m.x}px`, top: `${m.y}px`, width: `${W}px`, height: `${inRun ? H + low * 0.4 : m.h}px`, borderRadius: `${20 * (a.room()?.lean?.u ?? 1)}px` });
        veil.toggleAttribute('data-foot', inRun);
        veil.style.setProperty('--foot', `${low * 0.4}px`);
        veil.replaceChildren();
        const t = make('st-title');
        t.textContent = s.usual ? 'What a business runs on today' : 'What you run it with today';
        t.style.top = `${(inRun ? 30 : 66) * k}px`; /* a name and two lines under it need 98 points: a lower card has smaller words, never cut ones */
        veil.style.setProperty('--f', `${Math.min(1, h / (98 * k))}`);
        veil.append(t);
        l.forEach((c, i) => { const row = Math.floor(i / cols), many = Math.min(cols, l.length - row * cols), x = (W - many * w - (many - 1) * gap) / 2 + (i % cols) * (w + gap), e = make('st-one', `<i>${svg(signOf(c))}</i>`), b = make('st-w'); b.append(words('st-n', c.name), words('st-l', c.line)); e.append(b); e.dataset.goes = c.goes; Object.assign(e.style, { left: `${x}px`, top: `${y0 + row * (h + gap)}px`, width: `${w}px`, height: `${h}px` }); e.style.setProperty('--wait', `${200 + i * 130}ms`); veil.append(e); const o = all.get(c.id); if (o)
            o.big = e; });
        const home = make('st-home'), logo = document.createElement('img');
        logo.src = a.logo;
        logo.alt = '';
        home.append(logo, words('st-c', ''));
        Object.assign(home.style, { left: `${W / 2 - 150 * k}px`, width: `${300 * k}px`, top: `${H - foot + 18 * k}px`, height: `${foot - 38 * k}px` });
        veil.append(home);
        veil.dataset.on = '';
        void n;
    }
    function goes() {
        if (!s)
            return;
        const n = run, home = veil.querySelector('.st-home'), title = veil.querySelector('.st-title');
        if (!home)
            return;
        const l = s.cards.filter((c) => c.goes === 'in'), stays = s.cards.filter((c) => c.goes !== 'in'), k = unit(), hb = home.getBoundingClientRect(), quick = !!a.inside()?.klRun?.on, each = still() ? 0 : quick ? 260 : 420;
        let in_ = 0;
        l.forEach((c, i) => setTimeout(() => { const e = all.get(c.id)?.big; if (n !== run || !e)
            return; const b = e.getBoundingClientRect(), dx = hb.left + hb.width / 2 - b.left - b.width / 2, dy = hb.top + hb.height / 2 - b.top - b.height / 2; const f = e.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-10px) scale(1.05)', opacity: 1, offset: 0.28, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: `translate(${dx}px,${dy}px) scale(.12)`, opacity: 0.1 }], { duration: still() ? 1 : 720, easing: 'ease-out', fill: 'forwards' }); f.onfinish = () => { if (n !== run)
            return; e.style.visibility = 'hidden'; in_++; const t = home.querySelector('.st-c'); t.textContent = String(in_); home.classList.remove('hit'); void home.offsetWidth; home.classList.add('hit'); if (in_ === l.length)
            done(); }; }, 150 + i * each));
        if (!l.length)
            done();
        /** They're in. The house stands in the middle, big, and what he keeps lies beside it, on its plug. */
        function done() {
            setTimeout(() => {
                if (n !== run || !home)
                    return;
                const m = mid(), H = m.h - (quick ? footOf() : 0), W = m.w, sh = Math.min(92 * k, (H * 0.36) / Math.max(1, Math.ceil(stays.length / 2)) - 12 * k), rows = Math.ceil(stays.length / 2);
                if (title) {
                    title.textContent = in_ > 1 ? `${in_} things, one place` : in_ ? 'It’s all in one place' : 'They all stay, connected';
                    title.classList.add('st-end');
                    title.style.top = `${H * (stays.length ? 0.1 : 0.16)}px`;
                }
                home.classList.add('st-hero');
                Object.assign(home.style, { left: `${W / 2 - 220 * k}px`, width: `${440 * k}px`, top: `${H * (stays.length ? 0.29 : 0.38)}px`, height: `${Math.min(132 * k, H * 0.22)}px` });
                /* what is in there now, by Kleegr's own words for it */ const has = make('st-has');
                l.forEach((c, i) => { const e = make('st-in', `<i>${svg(signOf(c))}</i>`); e.append(words('', ownOf(c))); e.style.setProperty('--wait', `${250 + i * 90}ms`); has.append(e); });
                has.style.top = `${H * (stays.length ? 0.29 : 0.38) + Math.min(132 * k, H * 0.22) + 22 * k}px`;
                veil.append(has);
                const y = H - 34 * k - rows * sh - (rows - 1) * 12 * k, w = Math.min(470 * k, (W - 92 * k) / Math.min(2, stays.length || 1));
                stays.forEach((c, i) => { const e = all.get(c.id)?.big; if (!e)
                    return; const row = Math.floor(i / 2), many = Math.min(2, stays.length - row * 2); e.classList.add('st-keep'); Object.assign(e.style, { left: `${(W - many * w - (many - 1) * 12 * k) / 2 + (i % 2) * (w + 12 * k)}px`, top: `${y + row * (sh + 12 * k)}px`, width: `${w}px`, height: `${sh}px` }); e.style.setProperty('--f', `${Math.min(1, sh / (98 * k))}`); if (c.goes === 'beside')
                    e.append(make('st-plug', svg(SIGN.plug))); });
                door?.gathered();
                if (!quick)
                    setTimeout(() => { if (n === run)
                        door?.shuts(); }, 7500);
            }, 260);
        }
    }
    const shuts = () => { run++; delete veil.dataset.on; setTimeout(() => { if (!('on' in veil.dataset))
        veil.replaceChildren(); }, 420); };
    function draws() {
        s = door?.get() ?? null;
        if (!s)
            return;
        const ids = new Set(s.cards.map((c) => c.id));
        for (const [id, o] of all)
            if (!ids.has(id)) {
                all.delete(id);
                if (!o.gone) {
                    o.e.classList.add('bye');
                    setTimeout(() => o.e.remove(), 300);
                }
            }
        let flying = 0;
        for (const c of s.cards) {
            let o = all.get(c.id);
            if (!o)
                all.set(c.id, (o = { c, e: plain(c), gone: false }));
            o.c = c;
            o.e.toggleAttribute('data-seen', c.seen && c.goes !== 'in');
            if (c.seen && c.goes === 'beside' && !o.e.querySelector('b')) {
                const b = document.createElement('b');
                b.innerHTML = svg(SIGN.plug);
                o.e.append(b);
            }
            if (c.in && !o.gone) {
                if (s.big || stage) {
                    o.gone = true;
                    o.e.remove();
                }
                else
                    flies(o, 320 * flying++);
            }
        }
        if (s.big !== stage) {
            const was = stage;
            stage = s.big;
            document.documentElement.toggleAttribute('data-tools', !!stage);
            if (stage === 'lays')
                lays();
            else if (stage === 'goes') {
                if (!was)
                    lays();
                goes();
            }
            else
                shuts();
        }
        place();
    }
    /* his Kleegr may begin anew: then its new door */ setInterval(() => { const d = a.inside()?.klStack ?? null; if (d && d !== door) {
        door = d;
        d.on(draws);
        draws();
    } const m = `${a.off()}${!!document.querySelector('.over>.card')}${document.documentElement.hasAttribute('data-writes')}`; if (m !== mode) {
        mode = m;
        place();
    } }, 400);
    /* a finger anywhere puts the big one away */ veil.addEventListener('pointerdown', () => door?.shuts());
    addEventListener('resize', () => { if (stage)
        door?.shuts(); });
    return { place };
}

},
"src/stack/cards.css":function(exports,req,module){const e=document.createElement('style');e.textContent="/* The cards of what he runs it with (cards.ts). --u: one unit of the glass, --m: one of his Kleegr's 1024 */\n#stack{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:0;transition:opacity .3s}#stack[data-up]{opacity:1}\n.st-card,.st-sum{position:absolute;left:0;top:0;height:var(--h);width:max-content;display:flex;align-items:center;gap:calc(var(--u)*11);padding:0 calc(var(--u)*20) 0 calc(var(--u)*9);border-radius:calc(var(--u)*18);background:#fff;color:#1d1040;box-shadow:0 0 0 1.5px #ddd3fa,0 calc(var(--u)*10) calc(var(--u)*26) #4a2bb026;font-weight:700;font-size:calc(var(--h)*.42);letter-spacing:-.015em;white-space:nowrap;transition:transform .45s cubic-bezier(.3,1.2,.4,1),opacity .3s}\n.st-card>span,.st-sum>span{overflow:hidden;text-overflow:ellipsis}.st-card[data-none],.st-sum[data-none]{opacity:0;visibility:hidden;transition:none}\n.st-card>i,.st-sum>i{flex:none;display:grid;place-items:center;width:calc(var(--h) - var(--u)*18);height:calc(var(--h) - var(--u)*18);border-radius:calc(var(--u)*12);background:#efe8ff;color:#6a3cf5}.st-card svg,.st-sum svg{width:58%;height:58%}\n.st-card>b{flex:none;display:grid;place-items:center;width:calc(var(--u)*30);height:calc(var(--u)*30);margin-right:calc(var(--u)*-8);border-radius:50%;background:#d9f7e9;color:#0b8059}\n.st-card.comes{animation:st-in .5s cubic-bezier(.2,1.4,.4,1) var(--wait,0ms) backwards}@keyframes st-in{from{opacity:0;scale:.5}}.st-card.bye{opacity:0;scale:.8;transition:.28s}\n.st-sum{background:linear-gradient(100deg,#7a3ff2,#4d63ff);color:#fff;box-shadow:0 calc(var(--u)*10) calc(var(--u)*28) #5b2fe052}.st-sum>i{background:#ffffff33;color:#fff;border-radius:50%}.st-sum.pop{animation:st-pop .5s}@keyframes st-pop{40%{scale:1.12}}\n.st-ring{position:absolute;left:0;top:0;width:0;height:0;opacity:0;z-index:3}.st-ring::before{content:'';position:absolute;left:calc(var(--u)*-90);top:calc(var(--u)*-90);width:calc(var(--u)*180);height:calc(var(--u)*180);border-radius:50%;border:calc(var(--u)*6) solid #7a3ff2;background:#7a3ff22e}.st-ring.on{animation:st-ring .7s ease-out}@keyframes st-ring{0%{opacity:1;scale:.15}100%{opacity:0;scale:1.25}}\n\n/* all of them, in the middle over his Kleegr */\n#stack-big{position:absolute;z-index:1;overflow:hidden;visibility:hidden;opacity:0;pointer-events:none;background:radial-gradient(ellipse at 50% 115%,#6a3cf5 0,#33157f 46%,#180a43 100%);color:#fff;transition:opacity .4s,visibility 0s .4s}#stack-big[data-on]{visibility:visible;opacity:1;pointer-events:auto;transition:opacity .4s}#stack-big>*{position:absolute}#stack-big[data-foot]{-webkit-mask:linear-gradient(#000 calc(100% - var(--foot)),#0000);mask:linear-gradient(#000 calc(100% - var(--foot)),#0000)}\n.st-title{left:0;right:0;text-align:center;font-weight:700;font-size:calc(var(--m)*40);line-height:1.15;letter-spacing:-.02em}.st-title.st-end{font-size:calc(var(--m)*76);animation:st-in .55s cubic-bezier(.2,1.3,.4,1)}\n.st-one{display:flex;align-items:center;gap:calc(var(--m)*18);padding:0 calc(var(--m)*22) 0 calc(var(--m)*18);border-radius:calc(var(--m)*22);background:#fff;color:#170b33;box-shadow:0 calc(var(--m)*10) calc(var(--m)*30) #0b033052;animation:st-in .5s cubic-bezier(.2,1.3,.4,1) var(--wait,0ms) backwards;transition:left .6s,top .6s,width .6s,height .6s}\n.st-one>i{flex:none;display:grid;place-items:center;width:calc(var(--m)*64);height:calc(var(--m)*64);border-radius:calc(var(--m)*17);background:#efe8ff;color:#6a3cf5}.st-one>i svg{width:56%;height:56%}.st-one:not([data-goes=in])>i{background:#d9f7e9;color:#0b8059}\n.st-w{min-width:0;flex:1}.st-n,.st-l{display:block}.st-n{font-weight:700;font-size:calc(var(--m)*29*var(--f,1));line-height:1.2;letter-spacing:-.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.st-l{font-weight:500;font-size:calc(var(--m)*21*var(--f,1));line-height:1.22;color:#54497a;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n.st-plug{flex:none;display:grid;place-items:center;width:calc(var(--m)*40);height:calc(var(--m)*40);border-radius:50%;background:#0d8a68;color:#fff}.st-plug svg{width:58%;height:58%}\n.st-home{display:flex;align-items:center;justify-content:center;gap:calc(var(--m)*18);border-radius:calc(var(--m)*28);background:#fff;box-shadow:0 0 0 calc(var(--m)*7) #ffffff30,0 0 calc(var(--m)*70) #a98bff;transition:left .6s,top .6s,width .6s,height .6s}.st-home img{height:44%}\n.st-has{left:4%;right:4%;display:flex;flex-wrap:wrap;justify-content:center;gap:calc(var(--m)*10)}.st-in{display:flex;align-items:center;gap:calc(var(--m)*9);height:calc(var(--m)*46);padding:0 calc(var(--m)*18) 0 calc(var(--m)*12);border-radius:99px;background:#ffffff24;box-shadow:inset 0 0 0 1px #ffffff3d;font-weight:600;font-size:calc(var(--m)*23);white-space:nowrap;animation:st-in .45s cubic-bezier(.2,1.3,.4,1) var(--wait,0ms) backwards}.st-in>i{display:grid;width:calc(var(--m)*25);height:calc(var(--m)*25)}.st-in svg{width:100%;height:100%}\n.st-c{display:grid;place-items:center;min-width:calc(var(--m)*50);height:calc(var(--m)*50);border-radius:calc(var(--m)*25);background:linear-gradient(100deg,#7a3ff2,#4d63ff);font-weight:700;font-size:calc(var(--m)*28)}.st-c:empty{display:none}.st-hero .st-c{display:none}.st-home.hit{animation:st-pop .34s}.st-hero img{height:56%}\n@media (prefers-reduced-motion:reduce){.st-card,.st-one,.st-sum,.st-home,.st-in{animation:none!important;transition:none!important}}\n";document.head.append(e)
},
"src/stage/words.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Words = void 0;
exports.next = next;
exports.asked = asked;
/** So long the last page stays, ms. */ const STAYS = 3500, /** No letter for so long: what is there is all of it. */ STILL = 1200, /** Seconds for a word one reads, letters in a second that he says. */ READS = 0.27, SPEAKS = 15, /** Letters at least before a comma. */ FEW = 18;
/** "Mr.", "a.m.", "2.": no sentence ends there. */ const NOT = /(?:^|[\s("\u201c])(?:(?:mr|mrs|ms|dr|st|no|inc|vs|etc|e\.g|i\.e|a\.m|p\.m|[a-z]|\d{1,2})\.)$/i;
/** Where the sentences end, and where one could take a breath. */
function ends(t) {
    const whole = [], breath = [];
    for (const m of t.matchAll(/\S+\s*/g)) {
        const w = m[0].trimEnd(), at = m.index + m[0].length, upTo = t.slice(0, m.index + w.length);
        if (/[.!?\u2026]+["'\u201d\u2019)]*$/.test(w) && !NOT.test(upTo))
            whole.push(at);
        else if (/[,;:]["'\u201d\u2019)]*$|^[\u2013\u2014-]+$|[\u2013\u2014]$/.test(w))
            breath.push(at);
    }
    return { whole, breath };
}
/** The next page out of `t`. `open`: more of it is still coming, so what has no end yet waits ('' = nothing whole is there yet). */
function next(t, fits, open = false) {
    const e = ends(t), whole = !open && t.trim() && e.whole[e.whole.length - 1] !== t.length ? [...e.whole, t.length] : e.whole, upTo = (n) => t.slice(0, n), good = (l, small) => l.filter((n) => fits(upTo(n).trim(), small)).pop();
    const all = good(whole, 1);
    if (all)
        return upTo(all);
    const first = whole[0];
    if (first && fits(upTo(first).trim(), 0.72))
        return upTo(first);
    const commas = e.breath.filter((n) => (!first || n < first) && upTo(n).trim().length >= FEW && (first ? t.slice(n, first).trim().length >= 12 : true));
    if (!first && open && !commas.some((n) => !fits(t.trim(), 0.72) && n < t.length))
        return '';
    const part = good(commas, 1) ?? good(commas, 0.72);
    if (part)
        return upTo(part);
    if (!first)
        return '';
    return upTo(first); /* no comma in all of it: the glass makes it smaller (fits, main.ts) */
}
/** What he asked or offered last. */
function asked(t) { let from = 0, is = ''; for (const n of ends(t).whole) {
    const s = t.slice(from, n).trim();
    if (/\?["'\u201d\u2019)]*$/.test(s))
        is = s;
    from = n;
} return is; }
class Words {
    whole = '';
    shown = '';
    from = 0;
    since = 0;
    grew = 0;
    is = 'reads';
    fits;
    constructor(fits) { this.fits = fits; }
    clear() { this.whole = this.shown = ''; this.from = 0; this.is = 'reads'; }
    /** All of it so far. `live`: he's still at it. */
    takes(it, now, live) {
        if (!it) {
            this.clear();
            return;
        }
        if (it === this.whole)
            return;
        const goes = !!this.whole && it.startsWith(this.whole.slice(0, 40));
        if (!goes) {
            this.clear();
            this.since = now;
        }
        else if (this.is === 'asks') {
            this.shown = '';
            this.is = 'reads';
            this.since = now;
        }
        this.whole = it;
        this.grew = now;
        const had = this.shown;
        this.shown = next(it.slice(this.from), this.fits, live);
        if (!had)
            this.since = now;
    }
    /** Time goes on. `voice`: he's heard, not only read. `over`: the talk is over. 'new': other words stand there now; 'done': nothing is left to say. */
    tick(now, o) {
        if (!this.whole)
            return '';
        const open = o.live && now - this.grew < STILL, long = o.voice ? (this.shown.length / SPEAKS) * 1000 : 500 + (this.shown.match(/\S+/g)?.length ?? 0) * READS * 1000, stood = now - this.since;
        if (this.is === 'reads') {
            const rest = this.whole.slice(this.from + this.shown.length);
            if (rest.trim()) {
                if (this.shown && stood < Math.max(1300, long))
                    return '';
                const n = next(rest, this.fits, open);
                if (!n)
                    return '';
                this.from += this.shown.length;
                this.shown = n;
                this.since = now;
                return 'new';
            }
            if (o.live || stood < Math.max(STAYS, long))
                return '';
            const q = asked(this.whole);
            if (!q)
                return o.voice || o.over ? 'done' : '';
            const same = q === this.shown.trim();
            this.is = 'asks';
            this.from = this.whole.length;
            this.shown = q;
            this.since = now;
            return same ? '' : 'new';
        }
        return o.over && stood > 2 * STAYS ? 'done' : '';
    }
    /** On Pause nothing goes on. */ holds(ms) { this.since += ms; this.grew += ms; }
}
exports.Words = Words;

},
"src/stage/out.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EVERY = exports.BETWEEN = exports.STAYS = void 0;
exports.out = out;
/**
 * A DRY LINE OVER HIM WHILE NOBODY IS HERE (HUMOR, Dec 29; Chaim, 7:43 AM: our booth stands almost at the exit). Ten seconds one of src/run/leaving.ts, ten seconds the words that always stand there, and on. In today's place, over his head; in the new order of the glass LAYOUT's bubble takes the same lines.
 * It gives way at once: somebody close, a talk, Pause, a finger, or plain words of the showing (they go first; this one comes between two scenes).
 */
const leaving_ts_1 = req("src/run/leaving.ts");
/** How long it stands, how long the other words do, and how often it's looked at, ms. */
exports.STAYS = 10_000, exports.BETWEEN = 10_000, exports.EVERY = 200;
function out(p, line = (now) => (0, leaving_ts_1.leaving)(false, now)) {
    let mine = '', since = -1, was = false;
    return (now) => {
        const free = p.free();
        if (mine) {
            /* somebody else put his words there: they are his */ if (p.words.whole !== mine) {
                mine = '';
                since = now;
                was = free;
                return;
            }
            if (!free || now - since >= exports.STAYS) {
                mine = '';
                since = now;
                was = free;
                p.say();
                return;
            }
            /* its last piece stands: it stays till its time is over */ if (p.words.whole.trim().endsWith(p.words.shown.trim()))
                p.words.holds(exports.EVERY);
            return;
        }
        if (free !== was) {
            was = free;
            since = now;
            return;
        }
        if (!free || p.words.whole || now - since < exports.BETWEEN)
            return;
        mine = line(now);
        since = now;
        p.say(mine);
    };
}

},
"src/run/leaving.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Leaving = exports.LEAST = exports.STANDS = exports.SLOWER = exports.PASSING = void 0;
exports.leaving = leaving;
/**
 * THE LINE BESIDE HIM WHILE NOBODY TALKS (HUMOR, Dec 29). Our booth stands almost at the exit: whoever comes by is tired and on his way out (Chaim, 7:43 AM). Dry, a little sarcastic, always on his side; read in passing, in two seconds, from the side. Only written, never said, no AI: nothing in here costs anything.
 * NOT FOR A TALK: there he makes his own out of what the man says, so none of these goes into anything the AI reads.
 * Never about how somebody looks, his age, his family, his faith, his money; nothing one knows from somewhere. What stands here has to be true: no feature is promised.
 */
/** For whoever walks by. Neighbours are about different things, so two in a row never sound alike. */
exports.PASSING = [
    "The exit isn't going anywhere.",
    'No brochure. You are welcome.',
    'The office survived without you. Probably.',
    'Forty screens today. This one looks back.',
    "Don't stop. I'm only running a whole business here.",
    'How many pens does a man need?',
    'Go, go. The traffic is waiting for you.',
    "You're tired. Kleegr isn't.",
    "You'll read all those papers tomorrow. Sure.",
    "I'd walk you out. They don't let me.",
    'Did you sit down today? Me neither.',
    'You saw everything. Almost.',
    "I won't give you anything to carry.",
    'Nobody brought me a coffee either.',
    'Sixty business cards. One drawer.',
    "Your car is still where you left it.",
    'Everybody gave you a pen. Nobody asked your name.',
    "Everybody's leaving. I'm not offended.",
    'My feet are fine, thanks for asking.',
    "You're not running. You're just walking fast.",
    'No speech. Just look.',
    'The pile on your desk says hello.',
    'I do nothing. I only point.',
    'Look back once. It costs nothing.',
    'I also wanted to leave early.',
    "Keep your badge. I scan nothing.",
    'Walk slowly. You earned it.',
    'It does the work. I take the credit.',
    'The parking lot can wait one minute.',
    'You made it to the door. I live here.',
];
/** For whoever slows down or stands: now it invites him. */
exports.SLOWER = [
    'You slowed down. I saw that.',
    'What do you do for a living? I have time.',
    "I'd offer you a chair, if I had one.",
    "Touch it. That's what it's for.",
    'Ask me something hard.',
    "Only looking? Perfect. Look here.",
    'You have one question. Everybody has one.',
    "Press anything. Nobody broke it yet.",
    "Still here? Then let's talk.",
    "I don't bite. I'm behind glass.",
    "Tell me what you do. I'll show you the rest.",
    "Talk to me. I was quiet long enough.",
];
/** How long one stands, ms, and how long at least before the other kind takes its place: nobody loses it in the middle of reading. */
exports.STANDS = 20_000, exports.LEAST = 3000;
/** Walks through both lists, none twice before all were there; where it was is kept, so a page opened anew doesn't begin with the same one again. */
class Leaving {
    is = '';
    slow = false;
    since = -1e9;
    at;
    keep;
    constructor(at = [0, 0], keep = () => { }) { this.keep = keep; this.at = [0, 1].map((i) => (Number.isInteger(at?.[i]) && at[i] >= 0 ? at[i] : 0)); }
    /** What stands there now. `slow` = somebody slows down or stands. Ask as often as you like. */
    line(now, slow = false, /** Another one, however long the last one stood. */ next = false) {
        const age = now - this.since;
        if (!this.is || next || age >= exports.STANDS || (slow && !this.slow && age >= exports.LEAST)) {
            const i = slow ? 1 : 0, l = slow ? exports.SLOWER : exports.PASSING;
            this.is = l[this.at[i] % l.length];
            this.at = this.at.map((n, k) => (k === i ? (n + 1) % l.length : n));
            this.slow = slow;
            this.since = now;
            this.keep(this.at);
        }
        return this.is;
    }
}
exports.Leaving = Leaving;
const PLACE = 'kl-leaving';
let one = null;
/** The one on this glass. */
function leaving(slow = false, now = performance.now(), next = false) {
    one ??= new Leaving((() => { try {
        return JSON.parse(localStorage.getItem(PLACE) || '[0,0]');
    }
    catch {
        return [0, 0];
    } })(), (at) => { try {
        localStorage.setItem(PLACE, JSON.stringify(at));
    }
    catch { /* then it begins anew */ } });
    return one.line(now, slow, next);
}

},
"src/stage/music.ts":function(exports,req,module){"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/** HOW LOUD, 0 to 1: its normal volume. The one number to change. (For a try without touching the code: ?music=0.5 behind the address, ?music=0 for none.) */
const LOUD = 0.2;
/** What's left of it in a talk, and while he's on the phone with a customer. 0.3 = 10 dB less, nearly 30 under the robot's voice. At 0.15 he took it for cut off (Dec 29, 2:27 PM: "Its music gets cut off when he starts talking"): it has to be heard all the way, only softer. */ const LOW = 0.3, CALL = 0.2;
/** How long a slide takes over the whole way, in seconds: down as a talk begins, up when it's over, Pause, and in again. */ const DOWN = 5, UP = 7, OFF = 0.8, ON = 3;
/** Where the piece begins and how long one round is, in seconds. */ const FROM = 1, ROUND = 4838400 / 44100;
/** The talk is over: so long it still stays down, ms. A talk that is only set up anew lets nothing up. */ const AFTER = 2000;
const asked = new URLSearchParams(location.search).get('music'), loud = asked === null || !Number.isFinite(Number(asked)) ? LOUD : Math.max(0, Math.min(1, Number(asked)));
let piece = null, room = null, next = null, nextAt = 0, given = null, want = -1, /** Where the slide comes from and goes to, and from when to when (performance.now). */ slide = { from: 0, to: 0, at: 0, till: 0 }, /** Since when no talk is on; 0: one is. */ overAt = -1e9, /** It has played: then nobody but the tablet itself can have stopped it. */ ran = false, askedAt = 0, /** Pause, or turned off. */ held = false, heldAt = 0, /** At the film's small button. */ off = false, filmWas = false, loudWas = true, /** The microphone is open, and since when that is so or not so. */ ear = false, earAt = -1e9;
let clock = -1, clockAt = 0, anew = 0, told = -1, heardAt = 0;
const note = (w) => { try {
    window.klTry?.note?.(w);
}
catch { /* no log here */ } };
/** He turned it off at the film's button: only a press on that button while the film stands there turns it on again, not that the film went and came. */
const KEPT = 'kl.music';
try {
    off = sessionStorage.getItem(KEPT) === 'off';
}
catch { /* then on */ }
const turns = (o) => { if (o === off)
    return; off = o; note(`music: turned ${o ? 'off' : 'on'} by hand`); try {
    if (o)
        sessionStorage.setItem(KEPT, 'off');
    else
        sessionStorage.removeItem(KEPT);
}
catch { /* only till the page is new */ } };
function button() { const f = window.klFilm, is = !!f?.shown; if (is) {
    if (!f.loud)
        turns(true);
    else if (filmWas && !loudWas)
        turns(false);
    loudWas = f.loud;
} filmWas = is; }
/** No such button any more on this page: then Go on, pressed after a Pause, turns it on. */ addEventListener('click', (e) => { if (off && held && !window.klFilm && e.target?.closest?.('#pause[aria-label="Go on"]'))
    turns(false); }, { capture: true });
/** HOW LOUD IT MAY BE THIS MOMENT, as a part of LOUD. Nobody else says it. */
function level() {
    let w = null;
    try {
        w = document.getElementById('kleegr').contentWindow;
    }
    catch { /* the middle isn't there yet */ }
    const ai = w?.klAi, a = ai?.get(), call = w?.kleegrCall?.(), t = performance.now();
    button();
    const h = document.hidden || (a ? a.paused || off : off);
    if (h !== held) {
        held = h;
        heldAt = t;
        if (!held)
            resumes();
    }
    if (a && a.ear !== ear) {
        ear = a.ear;
        earAt = t;
    }
    if (held)
        return 0;
    if (!ai || !a)
        return 1;
    if (room && given !== ai) {
        given = ai;
        ai.music?.(room.out.stream);
    }
    if (!a.hears)
        heardAt = 0;
    else if (!heardAt)
        heardAt = t;
    else if (t - heardAt > 4000 && told !== a.visit) {
        told = a.visit;
        note(`music: ${room?.ctx.state}, ${t - clockAt < 500 ? 'plays' : 'STANDS STILL'}, at ${(room?.gain.gain.value ?? 0).toFixed(3)} of ${loud}, ${room?.ear ? 'the same way out as the voice' : 'NOT the same way out as the voice'}${a.song ? ', comes loud into the microphone' : ''}`);
    }
    if (a.rests === 'call' || (call && call !== 'over')) {
        overAt = t;
        return CALL;
    }
    // the talk is on, or it's just opening: down, and it stays there. What the ear hears beside a talk pulls at nothing
    if (a.state !== 'off') {
        overAt = 0;
        return LOW;
    }
    overAt ||= t;
    return t - overAt < AFTER && want < 0.99 * loud ? want / loud : 1;
}
/** The only one that starts it. */ function resumes() { if (room && !held && !document.hidden && room.ctx.state !== 'running') {
    if (!ear)
        room.ear = false; /* it gets its way out anew with this */
    void room.ctx.resume().catch(() => undefined);
} }
/** How loud it is on its slide at this moment: the same step for the ear all the way. */ const FLOOR = 0.02 * loud, /** A slide into silence ends 34 dB down, there nobody hears it any more: so Pause is a slide too and no cut. */ on = (t) => { const k = t >= slide.till ? 1 : t <= slide.at ? 0 : (t - slide.at) / (slide.till - slide.at), a = Math.max(slide.from, FLOOR), b = Math.max(slide.to, FLOOR); return k === 1 ? slide.to : slide.from || k ? a * (b / a) ** k : 0; };
/** The rest of the slide in this room, from now on. */
function plays(r) { const g = r.gain.gain, t = r.ctx.currentTime, now = performance.now(); g.cancelScheduledValues(t); if (slide.till <= now) {
    g.setValueAtTime(slide.to, t);
    return;
} g.setValueAtTime(Math.max(on(now), FLOOR), t); g.exponentialRampToValueAtTime(Math.max(slide.to, FLOOR), t + (slide.till - now) / 1000); if (!slide.to)
    g.setValueAtTime(0, t + (slide.till - now) / 1000); }
/** From wherever it is right now. Only a part of the way = a part of the time. */
function to(p, secs) { const now = performance.now(), v = on(now), way = v > 0 && p > 0 ? Math.min(1, Math.abs(Math.log(p / v)) / Math.log(1 / LOW)) : 1; slide = { from: v, to: p, at: now, till: now + Math.max(0.3, secs * way) * 1000 }; if (room)
    plays(room); if (old)
    plays(old); }
function build(from) {
    const ctx = new AudioContext({ latencyHint: ear ? 'interactive' : 'playback' }), gain = ctx.createGain(), mix = ctx.createGain(), out = ctx.createMediaStreamDestination(), s = ctx.createBufferSource();
    gain.gain.value = 0;
    mix.gain.value = 0;
    gain.connect(mix);
    mix.connect(ctx.destination);
    mix.connect(out); /* a new one begins by itself where sound is allowed, also on a page nobody has in front (LOG, 9:53 AM) */
    if (document.hidden)
        void ctx.suspend().catch(() => undefined);
    s.buffer = piece;
    s.loop = true;
    s.loopStart = FROM;
    s.loopEnd = FROM + ROUND;
    s.connect(gain);
    s.start(0, FROM + (from % ROUND));
    return { ctx, gain, mix, out, from, ear };
}
const at = (r) => r.from + r.ctx.currentTime;
let /** The one that goes, till it's gone. */ old = null;
/** One goes over into the other. The volume isn't touched by it: the slide goes on in both. */
function moves(r, secs) { const was = room; room = r; given = null; clock = -1; clockAt = performance.now(); plays(r); const line = (x, a, b) => { const g = x.mix.gain, t = x.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(a, t); g.linearRampToValueAtTime(b, t + secs); }; line(r, 0, 1); if (!was)
    return; line(was, was.mix.gain.value, 0); old = was; setTimeout(() => { if (old === was)
    old = null; void was.ctx.close().catch(() => undefined); }, secs * 1000 + 300); }
/**
 * WHY IT "STARTED AND GOT CUT OFF" ON HIS TABLET (Chaim, Dec 28, 9:38 PM). Chrome on Android gives each sound its way out when it begins: as music, or, while a microphone is open, as a call (audio_manager_android.cc, communication_mode_is_on_). Ours began before he pressed, as music; the press opens the microphone, the tablet goes over to a call, and what still runs as music is no longer what it lets one hear. The robot's voice begins after it, so that one is heard.
 * So the first time the microphone opens the piece moves over into a room that's built after it, at the same bar, and there it STAYS (Chaim, Dec 29, 2:27 PM: "this transitioning is still bad"). It doesn't go back when the microphone shuts: until then it went over at each opening and each shutting, on that afternoon four times in fifteen seconds, and each time one hears it. Is the microphone open before the first note (ear.ts, SOUND), then there's one room for the whole day and only the volume glides.
 */
function ways(now) {
    if (next) {
        const r = next;
        if (r.ctx.state === 'running' && r.ctx.currentTime > 0.03) {
            next = null; /* what runs may be cut already, so quickly */
            moves(r, 0.25);
            note('music: went over, microphone open');
        }
        else if (now - nextAt > 2500) {
            next = null;
            void r.ctx.close().catch(() => undefined);
            note('music: could not go over');
        }
        return;
    }
    if (!room || !ran || room.ear || !ear || held || document.hidden || nextAt >= earAt || old)
        return;
    nextAt = now;
    next = build(at(room) + 0.1);
    void next.ctx.resume().catch(() => undefined);
}
function follow() {
    if (!room)
        return;
    const now = performance.now(), p = level() * loud, runs = room.ctx.state === 'running';
    if (room.ctx.currentTime !== clock || !runs || document.hidden) {
        clock = room.ctx.currentTime;
        clockAt = now;
    }
    if (held) {
        if (next) {
            const r = next;
            next = null;
            void r.ctx.close().catch(() => undefined);
        }
        if (runs && now - heldAt > OFF * 1000 + 100)
            void room.ctx.suspend();
        if (old && now - heldAt > OFF * 1000 + 100)
            void old.ctx.suspend();
    }
    else if (runs)
        ran = true;
    else if (!document.hidden && now - askedAt > 2000) {
        askedAt = now;
        resumes();
    }
    // it says "running" and nothing moves any more: then it's built anew, from the same place
    if (!held && now - clockAt > 2000 && now - anew > 5000) {
        anew = now;
        note('music stood still, begun anew');
        moves(build(at(room)), 0.6);
        resumes();
        return;
    }
    ways(now);
    if (Math.abs(p - want) < 1e-6 || (p > 0 && !runs))
        return;
    to(p, !p ? OFF : p < want ? DOWN : want > 0 ? UP : ON);
    want = p;
}
/** The microphone may be opened by itself on this page: then not a note before it, three seconds at most. */ async function opens() { try {
    if ((await navigator.permissions.query({ name: 'microphone' })).state !== 'granted')
        return;
}
catch {
    return;
} for (let i = 0; i < 30 && !ear; i++) {
    level();
    await new Promise((x) => setTimeout(x, 100));
} }
async function start() {
    if (!(loud > 0))
        return;
    const r = await fetch('/api/v-more?music=1');
    if (!r.ok)
        return;
    piece = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await r.arrayBuffer());
    await opens();
    moves(build(0), 0.05);
    want = 0;
    clockAt = performance.now();
    resumes();
    setTimeout(() => note(ran ? 'music: plays without a touch' : 'music: waits for the first touch'), 4000);
    setInterval(follow, 60);
    // every touch asks again until it plays, also after the tablet took the sound away
    const go = () => { level(); resumes(); }, on = (w) => ['pointerup', 'touchend', 'click', 'keydown'].forEach((e) => w.addEventListener(e, go, { capture: true, passive: true }));
    on(window);
    const f = document.getElementById('kleegr'), inner = () => { try {
        on(f.contentWindow);
    }
    catch { /* never */ } };
    inner();
    f.addEventListener('load', inner);
    document.addEventListener('visibilitychange', () => { if (document.hidden)
        void room?.ctx.suspend();
    else
        go(); });
}
// after the page stands: the first screen waits for nothing
setTimeout(() => { void start().catch(() => undefined); }, 1500);
/** For our own tests. */ Object.assign(window, { klMusic: { get is() { return { state: room?.ctx.state ?? 'none', /** on its slide, as it's heard */ now: room ? on(performance.now()) : 0, want, loud, level: level(), off, ear: room?.ear, /** ms until the slide is through */ left: Math.max(0, slide.till - performance.now()) }; }, get node() { return room?.gain ?? null; } } });

}},C={};const req=(n)=>{if(C[n])return C[n].exports;const m=C[n]={exports:{}};M[n](m.exports,req,m);return m.exports};req("src/stage/main.ts")})();