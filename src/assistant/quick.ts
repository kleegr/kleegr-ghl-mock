/* Answers to tap, for when it's too loud to talk or somebody doesn't like to. They come out of what was just asked. */
const cap = (s: string) => { const t = s.replace(/^(the|a|an) /i, (x) => x.toLowerCase()).trim(); return t ? t[0].toUpperCase() + t.slice(1) : ''; }, few = (s: string) => s.trim().split(/\s+/).length;
/** Monroe and Highview Road keep their big letters, however they were written down. */
export const proper = (s: string, names: string[]) => names.reduce((t, n) => (n.length > 3 ? t.replace(new RegExp(`\\b${n.replace(/[^\w ]/g, '.')}\\b`, 'gi'), n) : t), s);
/** Is it asking for his business? Then the row on top is what he presses. */
export const asksTrade = (line: string) => { const low = ((line.match(/[^.!?]*\?/g) || []).pop() || '').toLowerCase(); return /what (do|kind|type|sort|line|business|is it you|'s your)|which business|your business\?|do you do\b/.test(low) && /\b(do|business|trade|line of|company)\b/.test(low); };
export function answers(line: string, bothers: string[] = []): string[] {
  const q = (line.match(/[^.!?]*\?/g) || []).pop()?.trim().replace(/^[\s"“,—-]+/, ''); if (!q) return []; const low = q.toLowerCase();
  if (/what (do|kind|type|sort|line|business|is it you|'s your)|which business|your business\?|do you do\b/.test(low) && /\b(do|business|trade|line of|company)\b/.test(low) && !/what does your/.test(low)) return []; // his business stands in the row on top, or he says it
  if (/\b(bothers?|bugs|hurts?|annoys|worst|hardest|biggest|headache|drives you|goes wrong|went wrong)\b/.test(low) && bothers.length) return bothers;
  if (/\bhow many\b/.test(low)) return ['Two or three', 'Five to ten', 'More than ten'];
  if (/\bwho\b.*\b(answers?|picks? up|calls?|handles?|does|writes?)\b/.test(low)) return ['I do', 'Somebody in the office', 'Nobody, really'];
  const hour = '(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon|\\d{1,2}(?::\\d\\d)?)(?: ?[ap]\\.?m\\.?| thirty)?', hours = /\b(instead|works?|better|time|o'?clock|taken|[ap]\.?m|free|at)\b/i.test(line) && q.match(new RegExp(`\\b(?:at |is |would |does )?(${hour}),? or (?:maybe |rather |at )?(${hour})\\b(?! (?:people|men|guys|workers|days|weeks|customers|of))`, 'i'));
  if (hours) return [`At ${hours[1].toLowerCase()}`, `At ${hours[2].toLowerCase()}`].map((x) => x.replace(/ ?([ap])\.?m\.?$/, (_m, p: string) => ` ${p.toUpperCase()}M`));
  const or = q.match(/^(.*?),? or (?:rather |maybe |do you want |should it be )?([^,?]{2,40})\?$/i);
  if (or && !/^not$/i.test(or[2])) { const left = or[1].split(/,|—|:|\b(?:see|want|watch|with|prefer|take|first|is it|call|show you|start|today|hear)\b/i).pop() || ''; if (left.trim() && few(left) < 7 && few(or[2]) < 7) return [cap(left), cap(or[2])]; }
  if (/\b(?:want|wanna|like|should i|shall i|shall we)\b(?: me)?(?: to)? (?:ask|tell|send|text|write|move|book|switch|turn|put|answer|let|add|change|charge|make|take|give|remind|order|cancel|set|call (?!your own))/.test(low)) return ['Yes, do it', 'Not now', 'Show me something else'];
  if (/^(so |and |okay,? |now,? )*(do you )?(want|wanna|like|care)\b|\bwant (to|me to)\b|\bshould i show\b|\bshall i\b|\bready\b|\bcurious\b/.test(low)) return ['Yes, show me', 'Something else', 'What does it cost?'];
  if (/^(.*[,—] ?)?(so |and |but |then |okay,? )*(do|does|did|is|are|was|should|shall|can|could|would|will|have|has|right|true)\b/.test(low) || /, (right|no|yes|correct)\?$/.test(low)) return ['Yes', 'No', 'Show me something else'];
  return [];
}
