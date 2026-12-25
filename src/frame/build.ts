/**
 * It starts empty, and Kleegr gets built in front of him (his words, Dec 24, 9:07 PM: "I want it to build it for me. It should be a blank screen").
 * empty: only "Tell me what you want." and two or three things to pick. builds: one real piece of Kleegr after the other, alone and big.
 * whole: his pieces have grown together, now all of Kleegr stands there. How the pieces stand: Stage.tsx.
 */
import { create } from 'zustand';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { openIndustry } from '@/store/industry';
import { light } from '@/people/lit';
import { lent, useLive } from '@/people/live';

export type Name = 'deal' | 'talk' | 'paper' | 'board';
interface State {
  at: 'empty' | 'builds' | 'whole'; pieces: Name[];
  /** The invitation to put a finger on it, big, until he did. */ invites: boolean;
  /** What he can pick now. They carry the talk alone, also for one who hears nothing in the hall. From the third piece on the last one is always "Free demo". */ picks: string[];
  /** He pressed the ball once: he knows that one can talk to it. */ knows: boolean;
  paper?: ID;
}
/** The first thing one can say, or pick: what he wants, not what he is. */
export const WANTS = ['Stop losing customers', 'Get paid', 'Answer my calls'], FREE = 'Free demo';
export const useBuild = create<State>()(() => ({ at: 'empty', pieces: [], invites: false, picks: WANTS, knows: false }));
const set = useBuild.setState, get = useBuild.getState, S = useStore.getState;
const nap = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The one visit that's laid out by hand (a contractor whose customer took the price and disappeared). Real records, real steps, nothing painted. */
export const WHO = 'c_29', WAITS = ['Estimate is out', 'Signed'];
const deal = () => S().opportunities.find((o) => o.contactId === WHO);

const types = (on: boolean) => useLive.setState((x) => { const typing = { ...x.typing }; if (on) typing[WHO] = '...'; else delete typing[WHO]; return { typing }; });

let turn = 0, ours = false;
export const Build = {
  /** Back to the empty screen. */
  clear() { if (ours) return; turn++; lent.id = null; set({ at: 'empty', pieces: [], invites: false, picks: WANTS, knows: false, paper: undefined }); },
  whole() { turn++; lent.id = null; const his = get().pieces.length ? deal()?.id : undefined; set({ at: 'whole', invites: true, picks: ['Answer my calls', 'Get paid', FREE] }); if (his) setTimeout(() => light({ card: his }), 1100); /* his own card, that he brought there himself */ },
  touched() { if (get().invites) set({ invites: false }); },
  knows() { set({ knows: true }); },
  /** The next piece comes, and does its one thing. */
  async next() {
    const my = ++turn, n = get().pieces.length, still = async (ms: number) => { await nap(ms); return my === turn; };
    if (!n) { ours = true; openIndustry('construction'); set({ at: 'builds', pieces: ['deal'], picks: [], invites: false, knows: true }); await nap(1200); ours = false; lent.id = WHO; /* here nobody answers by himself, the story does */ if (my === turn) set({ invites: true }); return; }
    if (n === 1) {
      set({ pieces: ['deal', 'talk'], invites: false }); if (!(await still(1400))) return; S().write(WHO, 'Hi Diane, any questions on the estimate?', { channel: 'sms' });
      if (!(await still(1100))) return; types(true); if (!(await still(1500))) return; types(false); S().hear(WHO, 'Looks good. Where do I sign?', { channel: 'sms' }); if (await still(1200)) set({ picks: ['Let her sign'] }); return;
    }
    if (n === 2) {
      const paper = S().addPaper({ contactId: WHO, title: 'Attic, $31,500', body: 'Two bedrooms, one bathroom, six weeks.' }).id; S().sendPaper(paper);
      set({ pieces: ['deal', 'talk', 'paper'], paper, picks: [] }); if (await still(1500)) set({ picks: ['Get paid', 'Answer my calls', FREE] }); return;
    }
    if (n === 3) { set({ pieces: ['deal', 'talk', 'paper', 'board'], picks: ['Put it together', 'Answer my calls', FREE] }); if (!(await still(1500))) return; const o = deal(), to = S().pipelines.find((p) => p.id === o?.pipelineId)?.stages.find((x) => x.name === WAITS[1]); if (o && to && o.stageId !== to.id) S().moveOpportunity(o.id, to.id); return; }
    this.whole();
  },
};
if (typeof window !== 'undefined' && import.meta.env?.VITE_PAGE) Object.assign(window, { kleegrBuild: Build });
