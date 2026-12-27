/** Three small buttons in the corner, so Chaim can try all of them in one visit. Only where the page asks for them: his own page does, the show's screen doesn't. */
import { Stage } from './Stage';
import { all, useVersion, versions } from './index';
const on = () => /[?#&]versions\b/.test(`${location.search}${location.hash}`) || !!(window as { klPicks?: boolean }).klPicks;
export function Switch() { const v = useVersion((s) => s.v); if (all.length < 2 || !on()) return null; return <Stage className="vs-pick"><nav aria-label="Versions">{all.map((x) => <button key={x.id} type="button" aria-pressed={x === v} onClick={() => versions.set(x.id)}>{x.id}</button>)}</nav></Stage>; }
