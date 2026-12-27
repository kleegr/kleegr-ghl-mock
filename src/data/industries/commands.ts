/** Lane DATA. What the AI that answers his customers writes, word for word: one answer, or a whole talk (the examples of every trade, example.ts). */
import { fullName } from '@/assistant/people';
import { focus } from '@/assistant/hands/screen';
import { Problem, type Command, type Ctx } from '@/assistant/types';
import { people } from '@/people/think';
import { useLive, writes } from '@/people/live';
import { given } from '@/store/ai';
import { landed } from '@/power/air';
import { remembers } from '@/power/remember';
import { openSized } from '@/store/sized';
import type { Contact } from '@/types';

const str = (v: unknown) => String(v ?? '').trim(), wait = (ms: number, s: AbortSignal) => new Promise<void>((ok) => { if (s.aborted || !people.pace) return ok(); const t = setTimeout(ok, ms * people.pace); s.addEventListener('abort', () => { clearTimeout(t); ok(); }, { once: true }); });
const chat = (c: Ctx, p: Contact) => c.store().conversations.filter((v) => v.contactId === p.id && !v.group).sort((q, r) => +new Date(r.lastMessageAt) - +new Date(q.lastMessageAt))[0];
/** The AI writes: it goes out where they wrote last, and stands there with the AI's name, not with his. */
function answered(c: Ctx, p: Contact, words: string, file?: string) {
  const s = c.store(), x = chat(c, p), id = x?.id ?? s.startConversation({ contactId: p.id, channel: 'whatsapp', body: words }).id, attachments = file ? [file] : undefined;
  if (x) { const last = s.messages.filter((m) => m.conversationId === id && !m.event).slice(-1)[0]; s.sendMessage(id, words, { channel: last && last.channel !== 'call' ? last.channel : x.channel, attachments }); }
  const m = c.store().messages.filter((y) => y.conversationId === id && y.direction === 'outbound').slice(-1)[0]; if (!m || m.body !== words) throw new Problem('That didn\'t go out.');
  c.patch({ messages: c.store().messages.map((y) => (y.id === m.id ? { ...y, attachments, by: undefined, auto: c.store().chatAgents[0]?.name ?? 'Front desk' } : y)) });
}
/** "Here it is [COI.pdf]": the paper that goes along stands behind the words. */
const parted = (l: string) => { const m = l.match(/^(.*?)\s*\[([^\]]+)\]$/); return m ? { words: m[1], file: m[2] } : { words: l, file: undefined }; };

export const commands: Command[] = [
  { name: 'message.answered', does: 'the AI that answers his customers writes to one of them, with the words you give it: it stands there as the AI\'s, not as his. What he wants to send himself is message.send', needs: { who: 'the customer', words: 'what the AI writes, short', 'file?': 'a paper that goes along, its name' }, screen: '/conversations',
    async run(a, c) { const p = c.find(str(a.who)), words = str(a.words); if (!words) throw new Problem('What should it write?'); answered(c, p, words, str(a.file) || undefined); const v = chat(c, p); if (v) await focus(c, 'conversation', v.id, { text: fullName(p) }); return { did: `the AI wrote to ${fullName(p)}: "${words.slice(0, 160)}"${a.file ? `, with ${str(a.file)}` : ''}`, point: { text: words.slice(0, 60) } }; } },
  { name: 'message.talk', does: 'plays a whole talk between a customer and the AI that answers his customers, word for word, line after line, on WhatsApp: "show me how it asks them for the address". You write both sides, four lines or so', needs: { who: 'the customer', lines: 'every line, with | between them, the customer\'s lines begin with >: "> Can I get a COI? | Of course. Who is it for? | > Kestrel Builders"', 'channel?': 'whatsapp when nothing stands here, text, email' }, screen: '/conversations',
    async run(a, c) {
      const typed = str(a.lines).split('|').map((l) => l.trim()).filter((l) => l.replace(/^>\s*/, '')); if (!typed.length) throw new Problem('What do they write?'); const p = str(a.who) ? c.make(str(a.who)) : c.find(''), w = str(a.channel), channel = /mail/i.test(w) ? 'email' as const : /text|sms/i.test(w) ? 'sms' as const : 'whatsapp' as const, lines = remembers(p, typed, channel) /* a line from weeks ago, and the answer knows it */, was = chat(c, p); given.add(p.id); useLive.getState().show(p.id, channel === 'email' ? 'mail' : channel === 'sms' ? 'texts' : 'whatsapp');
      try {
        if (was) await focus(c, 'conversation', was.id, { text: fullName(p) }); let n = 0;
        for (const l of lines) { if (c.signal.aborted) break; if (n) await wait(l.startsWith('>') ? 700 : 900 + Math.min(1100, l.length * 12), c.signal); if (l.startsWith('>')) await writes(p.id, l.replace(/^>\s*/, ''), { channel }); else { const x = parted(l); answered(c, p, x.words, x.file); } if (!n++ && !was) { const v = chat(c, p); if (v) await focus(c, 'conversation', v.id, { text: fullName(p) }); } }
        await landed(c.signal);
      } finally { setTimeout(() => given.delete(p.id), 400); }
      const last = parted(lines[lines.length - 1]).words.replace(/^>\s*/, ''); return { did: `${fullName(p)} and the AI wrote back and forth, ${lines.length} lines, the last one: "${last.slice(0, 120)}"`, point: { text: last.slice(0, 60) } };
    } },
  { name: 'business.size', does: 'makes his Kleegr as big as he really is, once he said how many people, places or jobs at once: a man alone gets little, a company with many projects, stores or people gets the records it really has (projects with subs, changes and payments by stage; stores with departments, wholesale and returns), several boards, approvals, who sees what, and a page with numbers for the boss. It starts his Kleegr new in that size, so do it before anything gets built in it', needs: { 'people?': 'how many work there, a number', 'places?': 'how many stores, offices, buildings', 'jobs?': 'how many projects, orders or loans at once', 'does?': 'his trade, when nothing is open yet', 'name?': 'the name of his business', 'runs?': 'what he runs it on today, his words', 'sees?': 'who has to see what or say yes, his words', 'said?': 'what gets lost or bothers him, his words' }, screen: '/',
    async run(a) {
      const n = (v: unknown) => { const m = str(v).replace(/,/g, '').match(/\d+/); return m ? Number(m[0]) : /\b(?:just|only) me|myself|alone\b/i.test(str(v)) ? 1 : undefined; }, r = openSized({ does: str(a.does) || undefined, name: str(a.name) || undefined, people: n(a.people), places: n(a.places), jobs: n(a.jobs), runs: str(a.runs), sees: str(a.sees), said: str(a.said) }); if (!r) throw new Problem('What does he do? First his trade.');
      return { did: `his Kleegr stands there ${{ small: 'small and simple', middle: 'the size of his company', big: 'big, with everything a company like that runs on' }[r.size]}. ${r.why}${r.parts.length ? ` There now: ${r.parts.slice(0, 6).map((p) => p.name).join(', ')}.` : ''} ${r.left}`, made: r.parts.slice(0, 6).map((p) => ({ say: p.name, path: p.page, id: p.from })) };
    } },
];
