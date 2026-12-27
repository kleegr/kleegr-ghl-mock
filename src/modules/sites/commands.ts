/** What the AI can do with the website, forms, the customers' booking page, the shop's outside. */
import { standsUp } from '@/acts/build/asked';
import { isName } from '@/assistant/mean';
import type { Command, Ctx } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { focus } from '@/assistant/hands/screen';
import { fullName } from '@/utils';
import { formFrom } from './Forms';
import { slugOf } from './LivePage';
import { mailOf } from '@/data/addresses';
import { tools } from './more.commands';
import { asked } from './asked.commands';

const str = (v: unknown) => String(v ?? '').trim(), yes = (v: unknown) => !!v && !/^no/i.test(str(v));

// pages are made, changed and taken back by page.make, page.change and page.back in modules/ai/commands.ts
export const commands: Command[] = [
  ...tools,
  ...asked,
  { name: 'form.fill', does: 'shows what happens when somebody signs up on the website: opens the page and fills the form in, and the contact, the deal, the text and the task are there', needs: { 'who?': 'first and last name of the one who signs up', 'what?': 'which service he wants' }, screen: '/sites/sign-up',
    async run(a, c) {
      const s = c.store(), pg = s.pages.find((p) => slugOf(p.slug) === 'sign-up') ?? s.pages.find((p) => p.blocks.some((b) => b.kind === 'form')), f = s.forms.find((x) => x.id === pg?.blocks.find((b) => b.kind === 'form')?.formId) ?? s.forms[0]; if (!f) throw new Problem('There is no form yet.', { name: 'form.make', args: { about: 'a price' } });
      if (str(a.who) && !isName(str(a.who))) throw new Problem('Who signs up? Say a first and a last name.'); const name = str(a.who) || 'Berish Halpern', w = str(a.what).toLowerCase(), v: Record<string, string> = {}; for (const q of f.fields) v[q.id] = /name/i.test(q.name) ? name : /phone|cell/i.test(q.name) ? '(845) 555-0188' : /mail/i.test(q.name) ? mailOf(name) : q.type === 'choice' ? q.options?.find((o) => w && (o.toLowerCase().includes(w) || w.includes(o.toLowerCase()))) ?? q.options?.[0] ?? '' : q.type === 'yesno' ? 'Yes' : q.must ? str(a.what) || 'As soon as you can' : '';
      for (const q of f.fields.filter((x) => /name/i.test(x.name))) await c.hand.fill(q.name, v[q.id]); const id = c.store().submitForm(f.id, v), n = c.store(), d = n.opportunities.find((o) => o.contactId === id), st = n.pipelines.flatMap((p) => p.stages).find((x) => x.id === d?.stageId);
      return { did: `${name} signed up. ${d ? `On the board: ${d.name}${d.monetaryValue ? `, $${d.monetaryValue.toLocaleString('en-US')}` : ''}, ${st?.name}. ` : ''}The text went out, and somebody has the task to call`, point: { id: f.id } };
    } },
  { name: 'form.show', does: 'opens the page where people sign up, so that the visitor fills it in himself with his finger', screen: '/sites/sign-up', looks: true, run: () => ({ did: 'the sign-up page is open, he can fill it in', point: 'form.fill' }) },
  { name: 'booking.show', does: 'opens the page where a customer picks his own time, so that the visitor books something himself', screen: '/book', looks: true, run: () => ({ did: 'the booking page is open: pick what, a day, an hour, a first name', point: 'book.page' }) },
  { name: 'form.make', does: 'builds a form with the questions he needs: camp, intake, order, permission slip', needs: { about: 'what for', 'questions?': 'the questions with ; between, think of good ones yourself', 'website?': 'yes when it should stand on the website' }, screen: '/sites?tab=forms',
    async run(a, c) { const q = (Array.isArray(a.questions) ? a.questions.map(str) : str(a.questions).split(/;|\n/)).map((x) => x.trim()).filter(Boolean), f = c.store().addForm(formFrom(`${str(a.about)}${q.length ? ` with ${q.join(', ')}` : ''}`)); if (yes(a.website)) { const p = c.store().pages[0]; if (p) c.store().addBlock(p.id, { kind: 'form', title: f.name, formId: f.id }, Math.max(1, p.blocks.length - 1)); } if (!(await standsUp(c, 'form', f.id, f.fields.map((x) => x.name)))) await focus(c, 'form', f.id, { text: f.name }); return { did: `the form "${f.name}" asks: ${f.fields.map((x) => x.name).join(', ')}${yes(a.website) ? '. It stands on the website' : ''}`, point: { id: f.id } }; } },
  { name: 'form.answers', does: 'reads who filled in a form or a survey, and what they said', needs: { 'which?': 'its name' }, screen: '/sites?tab=forms', looks: true,
    run(a, c) { const s = c.store(), all = [...s.forms, ...s.surveys, ...s.quizzes], w = str(a.which).toLowerCase(), f = all.find((x) => w && x.name.toLowerCase().includes(w)) ?? [...all].sort((x, y) => y.rows.length - x.rows.length)[0]; if (!f?.rows.length) return { did: 'nobody filled one in yet' }; return { did: `"${f.name}": ${f.rows.length} people. Last: ${f.rows.slice(0, 3).map((r) => { const p = s.contacts.find((x) => x.id === r.contactId); return `${p ? fullName(p).trim() : 'somebody'}${f.fields.filter((q) => q.type === 'choice' && r.values[q.id]).slice(0, 1).map((q) => `, ${r.values[q.id]}`)}`; }).join('; ')}` }; } },
];
