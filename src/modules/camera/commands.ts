/** What the one who talks may do with the camera (src/see). A picture only after a clear yes of theirs: the thinking part passes on what they said, and it's read here once more. */
import { Problem, type Command } from '@/assistant/types';
import { see } from '@/see';

/** A yes that is one. "Yeah, but not me", "maybe later", "no no" isn't. */
const NO = /\b(?:no|nope|nah|not|don'?t|do not|never|later|maybe|stop|rather|without|neyn|nisht|nein|lo)\b/i, YES = /\b(?:yes|yeah|yep|yup|sure|ok(?:ay)?|go ahead|go for it|please|do it|take (?:it|one|a|my|our|the)|let'?s|of course|why not|fine|absolutely|ya|yo|ken|picture|photo|selfie|another|one more|again)\b/i;
export const yes = (said: string): boolean => { const s = said.toLowerCase().replace(/[\u2019`]/g, '\'').replace(/why not|no problem|not a problem/g, 'sure'); return YES.test(s) && !NO.test(s); };
export const commands: Command[] = [
  { name: 'picture.ask', looks: true, does: 'he asks the people in front whether he should take a real picture of them; the question and an easy no stand on the glass. Never twice after a no', run: () => { if (see.camera !== 'on') throw new Problem('I can\u2019t see right now, so no picture.'); if (see.picture.refused) throw new Problem('They said no before. Leave it.'); if (!see.picture.ask()) throw new Problem('That\u2019s going on already.'); return { did: `Asked on the glass: ${see.picture.at.say}` }; } },
  { name: 'picture.take', looks: true, does: 'he takes out his phone and the camera really takes a picture of the people in front, three, two, one. Only after they clearly said yes or asked for it themselves; for a child a parent has to say it', needs: { said: 'their own words with the yes, exactly' }, async run(a) {
    if (!yes(String(a.said ?? ''))) { if (see.picture.at.is !== 'rest') see.picture.no(); throw new Problem('That was no clear yes, so no picture.'); }
    const ok = see.picture.at.is === 'asks' ? see.picture.yes() : see.picture.at.is === 'shows' ? see.picture.again() : await see.wanted(); if (!ok) throw new Problem('I can\u2019t see right now, so no picture.'); return { did: 'His phone is out, the picture is taken in five seconds. Say nothing long now: "Look up here."' }; } },
  { name: 'picture.away', looks: true, does: 'the picture goes away, or no picture after all: they said no, stop, or they\'re done with it', run: () => { const at = see.picture.at.is; if (at === 'rest') throw new Problem('There\u2019s no picture right now.'); if (at === 'shows') see.picture.away(); else see.picture.no(); return { did: at === 'shows' ? 'The picture is gone, nothing is kept.' : 'No picture. That\u2019s fine.' }; } },
];
