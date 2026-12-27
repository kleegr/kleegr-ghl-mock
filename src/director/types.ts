/**
 * ONE STOP, the one thing every act is made of (demo-system/EXPERIENCE.md, Chaim, Dec 27, 12:59 AM). An act is a list of them. Whoever makes an act hands over that list and his own drawing, nothing else:
 * the director (director.ts) plays it, stands still in the same moment when somebody talks or touches, lets him have his answer, and goes on where it was.
 */
import type { ComponentType } from 'react';
import type { Target } from '@/assistant/types';
import type { useStore } from '@/store/useStore';

/** Who has the glass. 'light': only the light, big, Kleegr is inside of it. 'kleegr': Kleegr as big as it goes, the light under it. 'own': only the act's own drawing, and the light where the act wants it. */
export type View = 'light' | 'kleegr' | 'own';
export type ActId = 'idle' | 'hello' | 'tour' | 'build' | 'works' | 'end';

/** What a stop gets to work with. Everything in it stops by itself when somebody talks: a `wait`, a `press`, a `run` that was under way throws `Held`, so nobody has to look after that. */
export interface Ctx {
  /** His trade by its key ('plumbing'), '' = nobody knows it yet. */ trade: string;
  /** What he told so far: does ("kitchens"), name ("Weiss Kitchens"), team ("6"), reach ("whatsapp"), hurts ("nobody picks up") ... The talk writes into it, and `ask` of a stop too. */ knows: Record<string, string>;
  /** Somebody can hear it. false: `say` stands there to be read. */ voice: boolean;
  /** This stop was held in the middle and begins once more: what stands there already isn't made twice. */ again: boolean;
  /** Everything in his Kleegr. */ store: () => ReturnType<typeof useStore.getState>;
  /** The act's own notes, from stop to stop (the customer of the tour, what was built). Gone when somebody new comes. */ keep: Record<string, unknown>;
  signal: AbortSignal;
  /** Opens a real page, and it's over when it stands there. */ go(page: string): Promise<void>;
  /** The light flies there and circles it. */ point(spot: Target): Promise<boolean>;
  /** It flies there and presses. */ press(spot: Target): Promise<boolean>;
  /** It writes into a field, letter by letter. */ type(spot: Target, words: string): Promise<boolean>;
  /** One of the AI's commands on the real Kleegr ('deal.move', { which, step }): what it did, in words. */ run(name: string, args: Record<string, unknown>): Promise<{ ok: boolean; did: string }>;
  /** Another sentence in the middle of a stop. Over when it was said, or read. */ say(line: string): Promise<void>;
  /** At this pace: 1 = as at the show. */ wait(ms: number): Promise<void>;
}
type Now<T> = T | ((c: Ctx) => T);

export interface Stop {
  /** One word, once in its act: 'call'. */ id: string;
  /** What it is, for the map and for "Back to ...": "The first call". Four words at most. */ name: string;
  /** Who has the glass. Nothing said: 'kleegr' when there's a page, else as before. */ view?: View;
  /** The real page: '/calendars'. */ page?: Now<string | undefined>;
  /** Where the light goes, as the hand finds things: 'contacts.add' (data-tour), { id }, { text: 'New', near: 'Klein' }, a real element. */ spot?: Now<Target | undefined>;
  /** The thought. The voice says it in its own words, without a voice it stands there as it is: one sentence, 14 words at most, for his trade. '' = it only happens. */ say?: Now<string>;
  /** What happens on the page while it's said. Has to bear being cut and being called again (`c.again`). */ do?: (c: Ctx) => Promise<void> | void;
  /** What the light turns into on the way: 'phone', 'message', 'calendar', 'coin', 'star', 'person', 'gear' ... (light/index.ts has the list). */ light?: Now<string | undefined>;
  /** One small question behind it. His answer goes into `knows[key]`. Nobody answers in 8 seconds (14 when somebody stands there and moves): it goes on, and the buttons stay a while. */ ask?: Now<{ key: string; q: string; answers?: string[] } | undefined>;
  /** Nothing to show here for him: the next one. */ skip?: (c: Ctx) => boolean;
  /** Which one comes next by its id. Nothing said: the one behind it. '' = the act is over. */ next?: (c: Ctx) => string | undefined;
  /** It stays at least so long, in ms (900). */ least?: number;
}
export interface Act {
  id: ActId; /** For us and for the voice: "The way of one customer". */ title: string;
  /** Worked out new every time it begins, so it can be about his trade. */ stops: (c: Ctx) => Stop[];
  /** Round and round, until somebody comes (act 0). */ loop?: boolean;
  /** The act's own drawing, there as long as the act is: over the whole glass, under the light, fingers go through where nothing is. A map, a scene. */ Own?: ComponentType<{ /** The stop that plays. */ stop: string; /** Those that are through. */ done: string[]; /** It stands still, somebody talks. */ held: boolean; view: View }>;
  /** Its own drawing shows what can be answered, so the page doesn't show it a second time. */ picks?: boolean;
  /** Before the first stop, and when it's over or left. */ begins?: (c: Ctx) => void; ends?: () => void;
}
