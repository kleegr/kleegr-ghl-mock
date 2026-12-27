/**
 * "Post a Reel about the new kitchen", "put up a status: two openings tomorrow", "have the AI call Klein", "what happens when nobody picks up", "somebody writes me on Instagram": said the usual way,
 * done at once, before anybody thinks about it, and without internet. Anything it isn't sure of it leaves alone, that goes on as always.
 */
import type { Args, Ctx } from '@/assistant/types';
import { fullName, look } from '@/assistant/people';

type Order = { name: string; args: Args };
const NET: [RegExp, string][] = [[/\binsta(?:gram)?\b|\big\b/i, 'instagram'], [/\bfacebook\b|\bfb\b/i, 'facebook'], [/\btik ?tok\b/i, 'tiktok'], [/\bgoogle\b/i, 'google'], [/\byou ?tube\b/i, 'youtube'], [/\blinked ?in\b/i, 'linkedin'], [/\bpinterest\b/i, 'pinterest']];
const NETS = '(?:insta(?:gram)?|ig|facebook|fb|tik ?tok|google|you ?tube|linked ?in|pinterest|social media)', WHEN = /\s*\b(?:for |on )?((?:today|tomorrow|tonight|(?:this |next )?(?:sun|mon|tues|wednes|thurs|fri)day)(?: (?:morning|afternoon|evening|night))?(?: at \d{1,2}(?::\d\d)?(?: ?[ap]\.?m\.?)?)?|at \d{1,2}(?::\d\d)?(?: ?[ap]\.?m\.?)?)\b/i;
const up = (t: string) => t.trim().replace(/^./, (x) => x.toUpperCase()), clean = (t: string) => t.replace(/^[\s,:"'“]+|[\s,"'”]+$/g, '').replace(/\s+/g, ' ');
/** The words themselves, after a colon or "saying". */
const said = (w: string): [string, string] => { const m = w.match(/^(.*?)(?::\s*|\s+(?:saying|that says|to say|which says)(?: that)?\s+)(.{4,})$/i); return m ? [m[1], up(clean(m[2]))] : [w, '']; };

export function channelOrder(w0: string, c: Ctx): Order[] | undefined {
  const w = w0.replace(/[?!.]+$/, '').trim(), [head, words] = said(w), makes = /^(?:let'?s |now |and |so |i(?:'d| would)? (?:want|like) (?:you )?to |we (?:want|need) to |show me (?:how )?(?:you )?)?(?:make|create|do|write|put|upload|post|publish|share|schedule|plan)\b/i.test(head); let m: RegExpMatchArray | null;
  if (/\bhow (?:do|can|would|to)\b/i.test(w)) return undefined;      // he asks how: that's shown, step by step (shows/list.ts)
  // "post it everywhere and on my status: we're open on Sunday": both, one after the other
  if (makes && /\beverywhere\b|\ball (?:my |our |the )?(?:pages|places|channels)\b/i.test(head)) {
    const kind = /\breels?\b/i.test(head) ? 'reel' : '', too = /\b(?:status|whats ?app)\b/i.test(head), about = clean(head.match(/\babout (.+?)(?: (?:everywhere|on (?:all|my|our|the)\b).*)?$/i)?.[1] ?? '').replace(/^(?:our|my|the)\s+/i, ''), end = words && !/[.!?]$/.test(words) ? `${words}.` : words;
    return [{ name: 'post.write', args: { about, where: kind ? 'instagram, facebook, tiktok and youtube' : 'instagram, facebook and google', ...(end ? { words: end } : {}), ...(kind ? { kind } : {}) } }, ...(too && (words || about) ? [{ name: 'status.post', args: { words: words || up(about), ...(kind ? { picture: `a video of ${about || words}` } : about ? { picture: `a photo of ${about}` } : {}) } }] : [])];
  }
  // a WhatsApp Status
  if (makes && /\bstatus\b/i.test(head) && !/\bstatus of\b/i.test(head)) {
    const at = head.match(WHEN)?.[1], h = at ? head.replace(WHEN, ' ') : head, pic = h.match(/\b(?:with|of) ((?:an? |the )?(?:video|film|clip|picture|photo)s?\b.*)$/i)?.[1], of = clean((pic ?? '').replace(/^(?:an? |the )?(?:video|film|clip|picture|photo)s?\s*(?:of|from|about|with)?\s*/i, '').replace(/^(?:our|my|the)\s+/i, '')), about = clean((h.match(/\babout (.+)$/i)?.[1] ?? '').replace(/\s+with (?:an? )?(?:video|film|clip|picture|photo)\b.*$/i, '')), t = words || (about ? up(about) : of ? `Look: ${of}` : ''); if (!t) return undefined;
    return [{ name: 'status.post', args: { words: t, ...(at ? { when: at } : {}), ...(pic ? { picture: `${/video|film|clip/i.test(pic) ? 'a video' : 'a photo'} of ${of || about.replace(/^(?:our|my|the)\s+/i, '') || t}` } : {}) } }];
  }
  // a post, a Reel, a Story
  const net = NET.filter(([r]) => r.test(head)).map(([, n]) => n), kind = /\breels?\b/i.test(head) ? 'reel' : /\bstor(?:y|ies)\b/i.test(head) && (net.length || /\b(?:post|put up|share)\b/i.test(head)) ? 'story' : '', film = /\b(?:video|film|clip)\b/i.test(head);
  if (makes && !/\b(?:whats ?app|review|ad|ads|campaign|page|listing|calendar|automation|workflow|blog)\b/i.test(head) && (kind || net.length || /\ba (?:new )?(?:social (?:media )?)?post\b(?! ?(?:card|office|it))/i.test(head))) {
    const at = head.match(WHEN)?.[1], h = (at ? head.replace(WHEN, ' ') : head).replace(new RegExp(`\\s*\\b(?:on|to|for|in|and)\\s+(?:my |our |the )?${NETS}(?:\\s*(?:,|and)\\s*(?:on )?${NETS})*(?: page| account)?\\b`, 'gi'), ' '), about = clean(h.match(/\b(?:about|of|showing|with|for) (.+)$/i)?.[1] ?? '').replace(/^(?:our|my|the)\s+/i, '');
    return [{ name: 'post.write', args: { about: film && !kind ? (about ? `a video of ${about}` : 'a video') : about, ...(words ? { words: /[.!?]$/.test(words) ? words : `${words}.` } : {}), ...(net.length ? { where: net.join(' and ') } : {}), ...(kind ? { kind } : {}), when: at ?? 'now' } }];
  }
  // what people wrote under it
  if ((m = head.match(/^(?:answer|reply to|respond to) (?:all )?(?:the |my |our |that |this )?(last|newest|open|new)? ?comments?\b(.*)$/i))) { const one = m[1] ? !/open|new$/i.test(m[1]) : /\bcomment\b/i.test(head), t = words || clean(m[2].replace(/^(?: on (?:instagram|facebook))?,?\s*(?:with )?/i, '')); return [{ name: 'talkback.answer', args: { which: one ? 'the last one' : 'all the open ones', ...(t.length > 3 ? { words: up(t) } : {}) } }]; }
  // the phone
  if ((m = w.match(/^(?:have|let|get|make) (?:the |your |my |our )?(?:ai|robot|assistant|agent)(?: on the phone)? (?:call|phone|ring) (.+?)(?:,? (?:about|for|because of|and (?:ask|tell) (?:him|her|them)(?: about)?) (.+))?$/i))) { const p = look(m[1], c.store().contacts); if (p?.hit && !p.more.length) return [{ name: 'phone.call', args: { who: fullName(p.hit), talks: 'ai', ...(m[2] ? { about: m[2] } : {}) } }]; }
  const see = /^(?:(?:and |so |now )?(?:what happens|what does (?:it|the ai) do|what if|show me(?: what happens)?|let me (?:see|hear)|how does it (?:go|sound|work))\b.*?\b(?:when|if|how)?\b)/i.test(w);
  if ((see || /^(?:a|some|one)/i.test(w)) && /\b(?:nobody|no one|we don'?t|i don'?t|i can'?t|we can'?t|we miss|i miss|missed)\b/i.test(w) && /\b(?:calls?|phone|picks? up|answers?)\b/i.test(w) && !/how many|list|which/i.test(w)) return [{ name: 'call.comes-in', args: { answered: 'nobody', why: 'I need somebody. Please call me back.' } }];
  if ((see && /\b(?:somebody|someone|a customer|customers|people|a client|clients|the phone)\b.*\b(?:calls?|rings?|phones?)\b/i.test(w)) || /^(?:let |have )?(?:somebody|someone|a customer|a client) (?:calls?|rings?|phones?)(?: (?:me|us|in|the (?:office|business)))?(?: now)?$/i.test(w)) return [{ name: 'call.comes-in', args: { answered: /\b(?:i pick|i answer|let me answer)\b/i.test(w) ? 'visitor' : 'ai', why: '' } }];
  if ((m = w.match(/^(?:.*?\b(?:what happens|what if|show me|let|have)\b.*?)?\b(?:somebody|someone|a customer|a client|people)(?: new)? (?:writes?|texts?|messages?|sends? (?:me|us) (?:an? )?(?:message|whats ?app|text))(?: (?:to )?(?:me|us))?(?: (?:on|in|by|over|through) (whats ?app|insta(?:gram)?|facebook|messenger|text|email))?(?: now)?$/i))) return [{ name: 'message.comes-in', args: m[1] ? { channel: m[1] } : {} }];
  return undefined;
}
