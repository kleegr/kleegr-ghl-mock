/**
 * The character's place (Chaim, Dec 26, 9:15 PM: "a character that stays at the bottom of the page"). The lane that builds him in sets `guest.Draw`, before the page is drawn or later with `invite`:
 * from then on the four switches stand left and right, the ball is gone, and the middle is his, from under the sentence down to the lower edge of the glass. Nothing else is drawn there.
 * All in units: 1080 are the whole width of the glass. His feet stand at y + h. He may reach over the edges (pointing, waving): the place cuts nothing off. Touches go through him unless he takes them.
 *   begin(), useVoice() in ../shared: a talk, and what the voice does right now ('listening', 'thinking', 'talking' ...), for his mouth and his eyes.
 */
import type { ComponentType } from 'react';

export interface Place { x: number; y: number; w: number; h: number; phone: boolean }
export const guest: { Draw: ComponentType<Place> | null } = { Draw: null };
