/** The finder in its own corner, so the page never stutters. Gets the numbers once, then small pictures, gives back where faces are. */
import { open, type Net } from './engine/net';
let net: Promise<Net> | undefined;
onmessage = async (e: MessageEvent) => { const d = e.data; try { if (d.model) { net = open(d.model); postMessage({ kind: (await net).kind }); return; } const t = performance.now(), n = await net!; postMessage({ id: d.id, faces: d.looks.map((l: { p: ArrayBuffer; w: number; h: number; gain: number }) => n.find(new Uint8Array(l.p), l.w, l.h, l.gain, 0.4)), ms: performance.now() - t }); } catch (x) { postMessage({ id: d.id, bad: String(x) }); } };
