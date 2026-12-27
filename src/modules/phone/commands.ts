/** The AI on the phone system: the call list, voicemails, numbers, what happens when nobody picks up, ready answers. */
import { Problem, type Command } from '@/assistant/types';
import { fullName } from '@/assistant/people';
import { dayName } from '@/assistant/time';
import { focus } from '@/assistant/hands/screen';
import { num } from '@/assistant/num';
import type { PhoneRules } from '@/types';

const str = (v: unknown) => String(v ?? '').trim(), on = (v: unknown) => /^(y|on|true|sure|ok)/i.test(str(v));
export const commands: Command[] = [
  { name: 'phone.calls', does: 'opens a call and reads what was said, or lists the missed ones and the voicemails', needs: { 'who?': 'name', 'which?': 'the last one, missed, voicemail, or answered by the AI' }, screen: '/phone', looks: true,
    async run(a, c) {
      const s = c.store(), p = str(a.who) ? c.find(str(a.who)) : undefined, w = str(a.which).toLowerCase(), l = s.calls.filter((x) => (!p || x.contactId === p.id) && (/miss/.test(w) ? x.direction === 'missed' : /voice ?mail/.test(w) ? !!x.voicemailTranscript : /\bai\b/.test(w) ? !!x.ai : true)); if (!l.length) throw new Problem(p ? `${fullName(p)} hasn't called yet.` : 'There are none.');
      /* a cut in the middle turns "at 12" into "at 1": whole sentences, else whole words */ const short = (x: string) => { if (x.length <= 95) return x; let out = ''; for (const y of x.split(/(?<=[.?])\s+/)) { if ((out + y).length > 95) break; out += `${out ? ' ' : ''}${y}`; } return out || x.slice(0, 95).replace(/\s+\S*$/, ''); }, last = /\b(?:last|newest|latest|this)\b/.test(w) && !p ? [...l].sort((x, y) => +new Date(y.createdAt) - +new Date(x.createdAt)).find((x) => x.lines?.length || x.summary || x.voicemailTranscript) : undefined;
      const who = (id: string) => { const x = s.contacts.find((y) => y.id === id); return x ? fullName(x) : 'somebody'; }, one = last ?? l[0]; if (p || last || l.length === 1) { await focus(c, 'call', one.id, { text: who(one.contactId) }); return { did: `${who(one.contactId)}, ${dayName(new Date(one.createdAt))}: ${one.voicemailTranscript ? `left a voicemail: "${one.voicemailTranscript}"` : one.lines?.length ? one.lines.slice(0, 8).map((x) => `${x.who === 'us' ? 'we' : 'he'}: ${x.text}`).join(' / ') : one.summary ?? one.direction}`, point: { id: one.id } }; }
      return { ids: l.flatMap((x) => [x.id, x.contactId ?? '']), did: `${l.length} calls: ${l.slice(0, 5).map((x) => `${who(x.contactId)}, ${dayName(new Date(x.createdAt))}${x.voicemailTranscript ? `: "${short(x.voicemailTranscript)}"` : x.summary ? `: ${short(x.summary).replace(/\.$/, '')}` : ''}`).join('; ')}` };
    } },
  { name: 'phone.rules', does: 'sets what happens when the phone rings: how long, who it rings at, what the voicemail says, who picks up after hours, the text after a missed call, if calls get recorded', needs: { 'seconds?': 'how long it rings', 'ring?': 'everybody at once, or one after the other', 'voicemail?': 'the words, or off', 'after?': 'after hours: ai or voicemail', 'text?': 'the WhatsApp after a missed call', 'record?': 'yes or no' }, screen: '/settings/phones',
    run(a, c) {
      const p: Partial<PhoneRules> = {}, did: string[] = [], n = num(a.seconds); if (n) { p.timeout = Math.min(60, Math.max(5, n)); did.push(`it rings ${p.timeout} seconds`); } if (str(a.ring)) { p.ring = /turn|after|other|one/i.test(str(a.ring)) && !/once|same/i.test(str(a.ring)) ? 'turn' : 'all'; did.push(p.ring === 'all' ? 'at everybody at once' : 'at one after the other'); }
      if (str(a.voicemail)) { if (/^(off|no)$/i.test(str(a.voicemail))) { p.voicemail = false; did.push('no voicemail'); } else { p.voicemail = true; p.voicemailWords = str(a.voicemail); did.push(`the voicemail says "${p.voicemailWords}"`); } } if (str(a.after)) { p.afterHours = /voice ?mail/i.test(str(a.after)) ? 'voicemail' : 'ai'; did.push(`after hours ${p.afterHours === 'ai' ? 'the phone AI picks up' : 'it goes to voicemail'}`); } if (str(a.text)) { p.whatsappReply = str(a.text); did.push(`after a missed call goes out: "${p.whatsappReply}"`); } if (str(a.record)) { p.record = on(a.record); did.push(p.record ? 'calls get recorded' : 'calls don\'t get recorded'); }
      if (!did.length) throw new Problem('What should happen when it rings?'); c.store().setPhoneRules(p); return { did: did.join(', ') };
    } },
  { name: 'phone.number', does: 'adds a phone number for something of its own: a second office, an ad, one of his people', needs: { name: 'what it\'s for', 'area?': 'area code' }, screen: '/settings/phones', run(a, c) { c.store().addNumber(str(a.name), str(a.area).replace(/\D/g, '').slice(0, 3) || undefined); const x = c.store().phoneNumbers.slice(-1)[0]; return { did: `${x.number} is there, for "${x.label}"`, point: { text: x.number } }; } },
  { name: 'snippet.add', does: 'saves a ready answer, so nobody types it again', needs: { name: 'short', words: 'the answer, {first} is the first name' }, screen: '/conversations', run(a, c) { if (!str(a.words)) throw new Problem('What should it say?'); const x = c.store().addSnippet(str(a.name) || str(a.words).slice(0, 24), str(a.words)); return { did: `ready answer "${x.name}": "${x.body}"` }; } },
];
