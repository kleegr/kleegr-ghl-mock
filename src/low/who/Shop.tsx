/**
 * What stands around the storekeeper and isn't he: the light blue wall out of his picture, and his counter, which runs over the whole width of the glass. `Still` is his picture, cut out of its
 * background, standing in until somebody makes him alive (body.ts, `enters`). How both pictures were made: demo-system/character/five/cut out (BUILD)/cut.py.
 */
import type { Room } from './body';
import counter from './keeper/counter.webp';
import still from './keeper/him.webp';

/** counter.webp in the picture's own points: 620 more to the left and to the right, from 1440 down to 1958, with a hole where his picture stands. */
const COUNTER = { x: -620, y: 1440, w: 2392, h: 518 }, HIM = { x: 0, y: 230, w: 1178, h: 1498 };
const at = (r: Room, b: typeof HIM): React.CSSProperties => ({ position: 'absolute', left: r.pic.x + b.x * r.pic.k, top: r.pic.y + b.y * r.pic.k, width: b.w * r.pic.k, height: b.h * r.pic.k, maxWidth: 'none' });
export const Counter = ({ r }: { r: Room }) => <img className="w5-counter" src={counter} alt="" draggable={false} style={at(r, COUNTER)} />;
export const Still = (r: Room) => <img className="w5-still" src={still} alt="" draggable={false} style={at(r, HIM)} />;
