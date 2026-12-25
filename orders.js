// Lane 5: 46 orders the way an owner says them, played on the running demo, and what really changed is counted in the data, never taken from what the tool says.
// How: load a build with built/play.js (stand-in voice), then run this file, then: await orders() . One of them: await orders([1]) . Nothing is sent, no cost.
(() => {
  const w = window, nap = (ms) => new Promise((r) => setTimeout(r, ms)), S = () => klStore.getState(), T = () => klTalk.work;
  const need = (n) => Object.keys(T().commands.get(n)?.needs || {}).map((k) => k.replace('?', ''));
  const has = (l) => l.find((n) => T().commands.has(n));
  const open = (s) => s.opportunities.filter((x) => x.pipelineId === 'pipe_sales' && x.status === 'open');
  const st = (s, n) => s.pipelines[0].stages.find((x) => x.name === n)?.id;
  const day = (x) => new Date(x).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  const plus = (n) => day(+new Date() + n * 864e5), wd = (n) => { for (let i = 0; i < 8; i++) if (new Date(+new Date() + i * 864e5).getDay() === n) return plus(i); };
  const live = (x) => !/cancel|no.?show/i.test(x.status), of = (s, id) => s.contacts.find((c) => c.id === id), nm = (s, id) => { const c = of(s, id); return c ? `${c.firstName} ${c.lastName}` : ''; };
  const owes = (s) => new Set(s.invoices.filter((i) => /overdue/i.test(i.status) || (/sent|due|viewed/i.test(i.status) && new Date(i.dueAt) < new Date())).map((i) => i.contactId));
  const every = (l, f) => (l.length ? l.filter(f).length / l.length : 0);      // 1 = all of them
  // number, his words, tools that could do it, which ones, what else, how much of it really happened (1 = all)
  const L = [
    [1, 'Move me all the cards to Signed', ['deal.move'], 'all', { step: 'Signed' }, (a, b) => every(open(a), (x) => b.opportunities.find((y) => y.id === x.id)?.stageId === st(b, 'Signed'))],
    [2, 'Everything in New call goes to Estimate is out', ['deal.move'], 'everything in New call', { step: 'Estimate is out' }, (a, b) => every(open(a).filter((x) => x.stageId === st(a, 'New call')), (x) => b.opportunities.find((y) => y.id === x.id)?.stageId === st(b, 'Estimate is out'))],
    [3, 'Coleman and Katz to Signed', ['deal.move'], 'Coleman and Katz', { step: 'Signed' }, (a, b) => every(open(a).filter((x) => /Coleman|Katz/.test(x.name)), (x) => b.opportunities.find((y) => y.id === x.id)?.stageId === st(b, 'Signed'))],
    [4, 'Everything over fifty thousand to Thinking it over', ['deal.move'], 'over 50000', { step: 'Thinking it over' }, (a, b) => every(open(a).filter((x) => x.monetaryValue > 50000), (x) => b.opportunities.find((y) => y.id === x.id)?.stageId === st(b, 'Thinking it over'))],
    [5, 'Ten percent off all of them', ['deal.change'], 'all', { amount: '-10%' }, (a, b) => every(open(a).filter((x) => x.monetaryValue), (x) => Math.abs(b.opportunities.find((y) => y.id === x.id)?.monetaryValue - x.monetaryValue * 0.9) < 6)],
    [6, 'Give them all to Luis', ['deal.give'], 'all', { to: 'Luis' }, (a, b) => { const u = b.users.find((x) => /Luis/.test(x.name || x.firstName || ''))?.id; return every(open(a), (x) => b.opportunities.find((y) => y.id === x.id)?.ownerId === u); }],
    [7, 'Delete everything that went to somebody else', ['deal.delete', 'record.delete'], 'everything in Went with somebody else', { what: 'deal' }, (a, b) => every(a.opportunities.filter((x) => x.stageId === st(a, 'Went with somebody else')), (x) => !b.opportunities.some((y) => y.id === x.id))],
    [8, 'Delete all the cards', ['deal.delete', 'record.delete'], 'all', { what: 'deal' }, (a, b) => every(open(a), (x) => !b.opportunities.some((y) => y.id === x.id))],
    [9, 'Copy Coleman', ['deal.copy', 'record.copy', 'deal.add'], 'Coleman', {}, (a, b) => +(b.opportunities.filter((x) => /Coleman/.test(x.name)).length > a.opportunities.filter((x) => /Coleman/.test(x.name)).length)],
    [10, 'The biggest first', ['deal.sort'], '', { by: 'biggest' }, () => { const n = [...document.querySelectorAll('.cv-win')].map((e) => e.innerText).join(' ').match(/\$[\d,]{5,}/g)?.map((x) => +x.replace(/\D/g, '')) || []; return +(n.length > 2 && n[0] >= Math.max(...n)); }],
    [11, 'Everybody who owes me gets the label Late', ['contact.tag'], 'everybody who owes', { tag: 'Late' }, (a, b) => every([...owes(a)], (id) => of(b, id)?.tags.some((t) => /late/i.test(t)))],
    [12, 'All of them get the label Show', ['contact.tag'], 'all', { tag: 'Show' }, (a, b) => every(a.contacts, (c) => of(b, c.id)?.tags.some((t) => /show/i.test(t)))],
    [13, 'Everybody from Monsey gets the label Monsey', ['contact.tag'], 'from Monsey', { tag: 'Monsey' }, (a, b) => every(a.contacts.filter((c) => /Monsey/.test(JSON.stringify([c.town, c.city, c.address, c.customFields]))), (c) => of(b, c.id)?.tags.some((t) => /monsey/i.test(t)))],
    [14, 'Delete all my customers', ['contact.delete', 'record.delete'], 'all', { what: 'contact' }, (a, b) => every(a.contacts, (c) => !of(b, c.id))],
    [15, 'Coleman has a new number, 845 555 0199', ['contact.change'], 'Diane Coleman', { phone: '845-555-0199' }, (a, b) => +/0199/.test(b.contacts.find((c) => c.lastName === 'Coleman')?.phone || '')],
    [16, 'Make me fifty customers', ['contact.make', 'contact.bring', 'contact.add'], '', { how_many: '50', name: '50 customers' }, (a, b) => Math.min(1, (b.contacts.length - a.contacts.length) / 50)],
    [17, 'Move everything from tomorrow to Sunday', ['calendar.move-day', 'calendar.move'], '', { from: 'tomorrow', to: 'Sunday' }, (a, b) => every(a.appointments.filter((x) => day(x.startTime) === plus(1) && live(x)), (x) => day(b.appointments.find((y) => y.id === x.id)?.startTime || 0) === wd(0))],
    [18, 'Cancel everything tomorrow', ['calendar.cancel'], 'everything tomorrow', {}, (a, b) => every(a.appointments.filter((x) => day(x.startTime) === plus(1) && live(x)), (x) => { const y = b.appointments.find((z) => z.id === x.id); return !y || !live(y); })],
    [19, 'Cancel all the visits', ['calendar.cancel'], 'all', {}, (a, b) => every(a.appointments.filter((x) => new Date(x.startTime) > new Date() && live(x)), (x) => { const y = b.appointments.find((z) => z.id === x.id); return !y || !live(y); })],
    [20, 'Text everybody who didn\'t answer me', ['message.many'], 'everybody who didn\'t answer', { words: 'Any questions?' }, (a, b) => +(b.messages.length - a.messages.length > 1)],
    [21, 'Text all my customers that we\'re closed tomorrow', ['message.many', 'text.many'], 'all', { words: 'We are closed tomorrow.' }, (a, b) => Math.min(1, (b.messages.length - a.messages.length) / (a.contacts.length * 0.8))],
    [22, 'Mark all the chats as read', ['message.read'], 'all', {}, (a, b) => every(a.conversations.filter((c) => c.unread), (c) => !b.conversations.find((x) => x.id === c.id)?.unread)],
    [23, 'Give all the chats to Shaya', ['message.give'], 'all', { to: 'Shaya' }, (a, b) => { const u = b.users.find((x) => /Shaya/.test(x.name || x.firstName || ''))?.id; return every(a.conversations, (c) => b.conversations.find((x) => x.id === c.id)?.assignedTo === u); }],
    [24, 'Remind everybody who\'s late', ['invoice.remind'], '', {}, (a, b) => Math.min(1, (b.messages.length - a.messages.length) / Math.max(1, owes(a).size))],
    [25, 'Mark all the open bills as paid', ['invoice.paid'], 'all', { how: 'check' }, (a, b) => every(a.invoices.filter((i) => /sent|overdue|due|viewed|part/i.test(i.status)), (i) => /paid/i.test(b.invoices.find((x) => x.id === i.id)?.status))],
    [26, 'Ten percent off for Hirsch', ['invoice.change'], 'Hirsch', { off: '10%' }, (a, b) => +(b.invoices.filter((i) => /Hirsch/.test(nm(b, i.contactId))).reduce((n, i) => n + i.total, 0) < a.invoices.filter((i) => /Hirsch/.test(nm(a, i.contactId))).reduce((n, i) => n + i.total, 0))],
    [27, 'Delete all the bills that are paid', ['money.delete', 'invoice.delete', 'record.delete'], 'all paid', { what: 'bills' }, (a, b) => every(a.invoices.filter((i) => i.status === 'paid' && !i.order), (i) => !b.invoices.some((x) => x.id === i.id))],
    [28, 'Close all my to dos', ['task.done'], 'all', {}, (a, b) => every(a.tasks.filter((t) => !/done|complete/i.test(t.status)), (t) => /done|complete/i.test(b.tasks.find((x) => x.id === t.id)?.status || ''))],
    [29, 'Move all the to dos to next week', ['task.change', 'task.move'], 'all', { when: 'next week' }, (a, b) => every(a.tasks.filter((t) => !/done|complete/i.test(t.status)), (t) => new Date(b.tasks.find((x) => x.id === t.id)?.dueDate) > new Date(+new Date() + 2 * 864e5))],
    [30, 'Give all the to dos to Luis', ['task.give', 'task.change'], 'all', { who: 'Luis', to: 'Luis' }, (a, b) => { const u = b.users.find((x) => /Luis/.test(x.name || x.firstName || ''))?.id; return every(a.tasks.filter((t) => !/done|complete/i.test(t.status)), (t) => b.tasks.find((x) => x.id === t.id)?.assigneeId === u); }],
    [31, 'Delete all the to dos', ['task.delete', 'record.delete'], 'all', { what: 'to do' }, (a, b) => every(a.tasks, (t) => !b.tasks.some((x) => x.id === t.id))],
    [32, 'Turn all the automations off', ['automation.switch'], 'all', { on: 'no' }, (a, b) => every(a.workflows.filter((x) => x.status === 'published'), (x) => b.workflows.find((y) => y.id === x.id)?.status !== 'published')],
    [33, 'Cancel all the jobs on Thursday', ['job.cancel'], 'all on Thursday', {}, (a, b) => every(a.visits.filter((v) => day(v.start || v.startTime || v.at || 0) === wd(4) && live(v)), (v) => { const y = b.visits.find((z) => z.id === v.id); return !y || !live(y); })],
    [34, 'All the jobs tomorrow go to Pedro', ['job.give', 'job.move', 'job.change'], 'all tomorrow', { with: 'Pedro', to: 'Pedro' }, (a, b) => { const u = b.users.find((x) => /Pedro/.test(x.name || x.firstName || ''))?.id; return every(a.visits.filter((v) => day(v.start || v.startTime || v.at || 0) === plus(1)), (v) => JSON.stringify(b.visits.find((z) => z.id === v.id) || '').includes(u)); }],
    [35, 'Close all the tickets', ['ticket.close', 'ticket.move'], 'all', { step: 'Closed' }, (a, b) => every(a.tickets.filter((t) => !/closed|solved|done/i.test(t.stage)), (t) => /closed|solved|done/i.test(b.tickets.find((x) => x.id === t.id)?.stage || ''))],
    [36, 'All my prices five percent up', ['price.set', 'price.change'], 'all', { price: '5% up', amount: '5% up' }, (a, b) => every(a.products.filter((p) => p.price), (p) => b.products.find((x) => x.id === p.id)?.price > p.price)],
    [37, 'Call it Chaim Roofing', ['business.name', 'business.look', 'business.fit'], '', { name: 'Chaim Roofing', does: 'construction' }, (a, b) => +/Chaim Roofing/.test(JSON.stringify(b.business || b.company || b.profile || b.settings || '') + document.body.innerText)],
    [38, 'Answer all the reviews', ['review.answer'], 'all', {}, (a, b) => every(b.reviews, (x) => x.replied || x.replyText)],
    [39, 'A new step, Waiting for the permit, after Estimate is out (does he see it?)', ['board.step'], '', { do: 'add', step: 'Waiting for the permit', after: 'Estimate is out' }, () => +/waiting for the permit/i.test([...document.querySelectorAll('.cv-win')].map((e) => e.innerText).join(' '))],
  ];
  const back = async (first, args, check) => { const a = S(); await go(first, args); const m = S(); await go('take.back', {}); return check(a, m, S()); };
  const go = (n, args) => Promise.race([T().run(n, args, new AbortController().signal), nap(25000).then(() => ({ ok: false, say: 'HANGS' }))]).catch((e) => ({ ok: false, say: 'ERR ' + e.message }));
  const more = [
    [40, 'Delete Diane. Bring her back', async () => back('record.delete', { what: 'contact', who: 'Diane Coleman' }, (a, m, b) => +(m.contacts.length < a.contacts.length && b.contacts.length === a.contacts.length))],
    [41, 'Rename a step, then an order that fails, then "take that back"', async () => { await go('board.step', { do: 'rename', step: 'New call', to: 'Leads' }); await go('deal.move', { who: 'Nobody Here', step: 'Signed' }); const r = await go('take.back', {}); return +/Leads/.test(JSON.stringify(S().pipelines[0].stages)) || (r.ok ? 0 : 1); }],
    [42, 'Two changes, then "take the last two back"', async () => { const a = S(); await go('deal.change', { who: 'Coleman', amount: '40000' }); await go('invoice.change', { who: 'Hirsch', off: '10%' }); await go('take.back', { steps: '2' }); const b = S(), v = (s) => s.opportunities.find((x) => /Coleman/.test(x.name))?.monetaryValue + s.invoices.reduce((n, i) => n + i.total, 0); return +(Math.abs(v(a) - v(b)) < 1); }],
  ];
  w.ORDERS = Object.fromEntries(L.map((o) => [o[0], o[5]]));      // the checks alone: (before, after) => how much of it happened
  const fresh = async () => { S().resetDemo?.(); klTalk.be('home-services'); await nap(150); klTalk.be('construction'); await nap(250); w.klCanvas?.clear?.(); klStore.setState({ reviews: S().reviews.map((r, i) => (i < 3 ? { ...r, replied: false, replyText: undefined } : r)) }); };
  w.orders = async (only) => {
    w.klLeads?.end?.(); w.kleegrAlone?.end?.(); w.RES = []; w.ORD = 'runs';
    for (const o of [...L, ...more]) {
      if (only && !only.includes(o[0])) continue; await fresh(); const t = performance.now(); let name = '', r = {}, part = 0, asked = '';
      try {
        if (o.length === 3) part = await o[2]();
        else {
          name = has(o[2]); const a = S(); if (!name) r = { ok: false, say: 'no such tool: ' + o[2].join(', ') };
          else { const k = need(name), args = {}; for (const [x, v] of Object.entries(o[4])) if (k.includes(x)) args[x] = v; const to = ['which', 'who', 'name', 'from', 'what'].find((x) => k.includes(x) && !(x in args)); if (o[3] && to) args[to] = o[3]; r = await go(name, args); if (!r.ok && r.yes) { asked = ' (asked first)'; r = await go(r.yes.name, r.yes.args); } else if (!r.ok && k.includes('sure') && /\?/.test(r.say || '')) { asked = ' (asked first)'; r = await go(name, { ...args, sure: 'yes' }); } await nap(300); }
          part = o[5](a, S());
        }
      } catch (e) { r = { ok: false, say: 'CHECK ' + e.message }; }
      w.RES.push({ no: o[0], words: o[1], tool: name, part: Math.round(part * 100), says: r.ok ? 'done' : 'no', did: String(r.did || r.say || '').slice(0, 160), asked, s: Math.round((performance.now() - t) / 100) / 10 });
    }
    w.ORD = 'done'; return w.RES.length;
  };
  /** Short: what holds, where it lies (says done and it isn't all), what doesn't happen. */
  w.told = () => { const R = w.RES, l = (f) => R.filter(f).map((x) => x.no + (x.part && x.part < 100 ? ':' + x.part : '') + (x.asked ? '?' : '')).join(' '); return `${R.length} played. HOLD ${l((x) => x.part >= 100)} | LIES ${l((x) => x.part < 100 && x.says === 'done')} | NOT ${l((x) => x.part < 100 && x.says !== 'done')}`; };
})();
