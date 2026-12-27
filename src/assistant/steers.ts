/** Words that only steer the show: they happen in the same second, nobody thinks about them. Everything with more in it is an order or a question, and the talk takes it. */
import type { ActId } from '@/director/types';

const LEAD = '^\\W*(?:(?:ok(?:ay)?|so|and|yes|yeah|yep|sure|please|now|great|nice|wow|cool|alright|all right|good|fine|nu|um|uh)[,.! ]+)*', END = '(?:[, ]+(?:please|now|then|already|thanks|thank you))*\\W*$', whole = (w: string) => new RegExp(`${LEAD}(?:${w})${END}`, 'i');
const SKIP = whole('skip(?: (?:it|this|that|this one|that one|this part|that part))?|next(?: one)?|(?:i|we) (?:know|have|got) (?:that|this|it)(?: (?:already|one))?|i(?:\'ve| have) seen (?:that|this)(?: already)?|i get it|(?:i )?got it,? next|enough (?:of|with) (?:that|this)|something else|what else(?: (?:is there|can it do|do you have|you got))?|move on'),
  ON = whole('go on|continue|keep going|go ahead|carry on|show me more|more|i\'m listening|let\'s go on|let\'s continue|back to (?:it|that|the (?:show|tour))'),
  LEAVE = whole('stop(?: (?:it|this|that|the (?:show|tour)))?|stop talking|enough|that\'s enough|wait|hold on|one second|one minute'),
  BUILD = whole('(?:can you |could you |go |just |let\'s )?(?:build|make|show|do|set up) (?:me )?(?:mine|my own|it for (?:me|my business|us)|one for (?:me|us|my business)|my (?:own )?(?:kleegr|system|one))|let me see (?:mine|my own)|(?:i want to see|show me) (?:how )?(?:it would look|what it looks like|how it looks) (?:for|by|with) (?:me|us|my business)|what(?: would| does|\'s) (?:it|that) look like (?:for|by) (?:me|us|my business)|build it|let\'s build it'),
  WORKS = whole('(?:let me |let\'s |i want to |can i |show me |now )?(?:see|watch)? ?(?:it|how it) works?|(?:let me |let\'s |i want to |can i )?(?:see|watch) it (?:run|work|working|live)|does it (?:really )?work|show me it working'),
  TOUR = whole('(?:just )?(?:show me|let me see) (?:everything|the whole (?:thing|system)|all of it|what (?:it|you|this|kleegr) can do|what you(?:\'ve)? got|how (?:it|this|kleegr) works|the tour)|what (?:is|can) (?:this|kleegr|it)(?: do)?|what does (?:this|it|kleegr) do|what is it|give me (?:a|the) (?:tour|overview)|(?:start|do) the tour'),
  FINISH = whole('(?:how do i|where do i|can i|i want to|let me) (?:sign up|get (?:it|this|started|one)|buy (?:it|this|one)|start)|i(?:\'ll| will) take it|i want (?:it|this|one|that)(?: one)?|sign me up|i(?:\'m| am) in|book (?:me )?a demo|i want a demo');
/** `plays`: a part of the show is on or stands still. "Wait" and "what else" mean the show only then. */
export function steers(words: string, plays: boolean, _stop = ''): 'skip' | 'on' | 'leave' | ActId | '' {
  const w = words.trim().split(/(?<=[.!?])\s+/).filter((x) => /\w/.test(x)).pop()?.replace(/[\u2019`]/g, '\'') ?? ''; if (!w || w.split(/\s+/).length > 12) return '';
  if (FINISH.test(w)) return 'end'; if (BUILD.test(w)) return 'build'; if (plays) { if (SKIP.test(w)) return 'skip'; if (ON.test(w)) return 'on'; if (LEAVE.test(w)) return 'leave'; if (WORKS.test(w)) return 'works'; return ''; } if (TOUR.test(w)) return 'tour'; return '';
}
