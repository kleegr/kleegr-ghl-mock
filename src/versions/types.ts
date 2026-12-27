/**
 * THREE VERSIONS TO PICK FROM (Chaim, Dec 27, 1:30 AM: "2 or 3 different versions so I can hopefully like one better than the other"). One page, one brain: what's said, understood, opened, built, and the order
 * of it is the same in all of them and isn't touched here. A version is only how it LOOKS and FEELS. It hands over this one thing and lives in its own folder (src/versions/two, …/three).
 */
import type { ComponentType } from 'react';
import type { Act, ActId } from '@/director/types';
import type { Desk, Glass } from '@/frame/parts';
import type { Light } from '@/light';
import type { Page } from './page';

export interface Version {
  id: 1 | 2 | 3; /** Two words, for us. */ name: string;
  /** Everything one sees besides Kleegr and the logo on top: over the whole glass, 1080 wide in its own units (Stage.tsx), fingers go through where nothing is. All it has to know and all it can do stands in `p` (page.ts). */ Page: ComponentType<{ p: Page }>;
  /** Drawn under Kleegr: the room it stands in. */ Back?: ComponentType<{ p: Page }>;
  /** Where Kleegr stands on the glass (on one that's wider than high it may say nothing), and how wide it is inside (1200: well to read; less gets bigger). Nothing said: under the logo, as wide as the glass, 610 left under it. */ desk?: (g: Glass) => Desk | undefined;
  /** Who shows things: flies or reaches to what's talked about, presses it, turns into something, brings Kleegr and takes it away (src/light/index.ts says each one). Nothing said: the living light. Then the Page gives it a box (`light.mount`) and a place (`light.place`). */ guide?: Partial<Light>; /** What plays when nobody stands there, instead of act 0. */ idle?: Act;
  /** An act's own drawing in this version's look, instead of the one of its lane. null: none. */ own?: Partial<Record<ActId, ComponentType<{ stop: string; done: string[]; held: boolean; view: string }> | null>>;
}
