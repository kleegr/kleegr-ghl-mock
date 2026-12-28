/** Which version stands there. It changes while it runs, the talk goes on. `v=2` behind the address begins with it, `versions` shows the three small buttons (only on Chaim's page, not at the show). */
import { useEffect } from 'react';
import { create } from 'zustand';
import { near } from '@/canvas/near';
import { guides, light } from '@/light';
import { director, useDirector } from '@/director/director';
import { act as idle } from '@/acts/plays';
import { demo, useBall } from '@/low/shared';
import { him } from '@/assistant/him';
import { taps } from '@/low/light/taps';
import { wire } from '@/director/wire';
import { parts, runs } from '@/agents/visit';
import { start as after } from '@/modules/after';
import { layout } from '@/frame/parts';
import { Safe } from '@/utils/Safe';
import { Own } from './Own';
import { usePage } from './page';
import { Switch } from './Switch';
import { version as one } from './one';
import { version as two } from './two';
import { version as three } from './three';
import { version as quiet } from './quiet';
import { isNew, look } from '@/look';
import { one as ONE } from '@/one';
import type { Version } from './types';
import './versions.css';

him.demo = demo; parts.plays = idle;
/** One page now (demo-system/ONE.md). The three stay for us to look things up in. */
export const all: Version[] = (ONE ? [isNew() ? look : quiet] : [one, two, three]).filter((v): v is Version => !!v);
const said = /[?#&]v=([123])\b/.exec(typeof location === 'undefined' ? '' : `${location.search}${location.hash}`)?.[1];
const kept = () => { try { return sessionStorage.getItem('kl.version'); } catch { return null; } };
const of = (n: unknown) => all.find((v) => v.id === Number(n)) ?? all[0];
export const useVersion = create<{ v: Version }>()(() => ({ v: of(said ?? kept()) }));
function put(v: Version): void { const h = document.documentElement; for (const x of [1, 2, 3]) h.classList?.toggle(`v${x}`, x === v.id); guides(v.guide); near.way = light.way; layout(v.desk); director.add(v.idle ?? idle); }
export const versions = { set(n: number): void { const v = of(n); if (v === useVersion.getState().v) return; try { sessionStorage.setItem('kl.version', String(n)); } catch { /* then it's the first again next time */ } const empty = useDirector.getState().act === 'idle'; if (empty) director.leave(); put(v); useVersion.setState({ v }); if (empty) void director.play('idle'); } };
if (typeof window !== 'undefined') Object.assign(window, { klVersions: versions });

export function Versions() {
  const v = useVersion((s) => s.v), p = usePage(), Back = v.Back; useBall(null);
  useEffect(() => { put(useVersion.getState().v); const off = [ONE ? () => undefined : taps(p.note) /* nobody tells him what he presses */, ONE ? runs() : wire(), after() /* the email to our team about whoever just left */]; return () => { off.forEach((f) => f()); document.documentElement.classList.remove('v1', 'v2', 'v3'); layout(undefined); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{Back && <Safe name="room" small key={`b${v.id}`}><Back p={p} /></Safe>}<Safe name={`version ${v.id}`} small key={v.id}><v.Page p={p} /></Safe><Own v={v} p={p} /><Switch /></>;
}
