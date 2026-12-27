// after at.js: his first talk (Dec 25, 12:15 PM), sentence by sentence, with the orders the AI gives now. await t1(1) ... t1(8)
const w = window; const L = [
  ['I want to see the system', 'TELL: Here it is.\nDO: canvas.whole {}'],
  ["I'm a plumber. What can you give me", 'TELL: Now it is a plumber\'s.\nDO: business.fit {"does":"plumber"}'],
  ['I want to see a system, not a call', 'TELL: This is your day.\nDO: screen.open {"where":"calendar"}\nASK: How many jobs a day?'],
  ['show me how Kleegr can give me a good system, from scheduling, invoicing, billing, etcetera', 'TELL: Here is who goes where.\nDO: screen.open {"where":"calendar"}\nTELL: And your bills.\nDO: screen.open {"where":"invoices"}'],
  ['Yes, show me', 'TELL: The job is done, the bill goes out.\nDO: canvas.show {"piece":"invoice.owing"}'],
  ['who called today', 'TELL: These.\nDO: screen.open {"where":"conversations"}'],
  ['move me all the cards to the last step', 'TELL: All of them, watch.\nDO: deal.move {"which":"all","step":"Put in and paid"}'],
  ['take that back', 'TELL: Back they go.\nDO: take.back {}'],
];
w.t1 = async (n, ms = 3500) => { if (n === 1 && !w.began) { w.began = 1; await klTalk.start(); await nap(800); } const r = await he(L[n - 1][0], L[n - 1][1], ms); return [L[n - 1][0], '->', told2(r), '| glass:', w.klGlass?.() || 'seen', '|', location.pathname, document.querySelector('.sy-top b')?.innerText, klCanvas.standing().filter((x) => x.where === 'big').map((x) => x.piece).join(), errs.join()].join(' '); };
return 'ok';
