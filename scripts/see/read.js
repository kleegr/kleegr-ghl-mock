/* The reader of badges in its own corner: Tesseract (Apache License 2.0, npm tesseract.js-core 7.0.0) stands in front of this. In comes a part of the camera's picture, out come his name and his company. Nothing leaves the device.
   Put together with src/see/badge.ts by scripts/see/eyes.mjs, so the page itself never waits for any of these sums. */
import { bigger, clear, cut, nameOf, where } from '../../src/see/badge';

let api_ = null, M_ = null;
const starts = async (wasm, words) => {
  M_ = await self.TesseractCore({ wasmBinary: wasm, print() {}, printErr() {} }); M_.FS.writeFile('eng.traineddata', new Uint8Array(words)); api_ = new M_.TessBaseAPI(); if (api_.Init(null, 'eng', 1) === -1) throw new Error('no words'); api_.SetVariable('debug_file', '/dev/null');
};
/** Gray points, w x h: every line it reads, with how sure it is and how high its letters are. */
const lines = ({ p, w, h }, as) => {
  const head = new TextEncoder().encode(`P5\n${w} ${h}\n255\n`), f = new Uint8Array(head.length + p.length); f.set(head); f.set(p, head.length); M_.FS.writeFile('/input', f); if (api_.SetImageFile(1, 0) === 1) throw new Error('no picture');
  /* nobody holds it straight: it's turned the way its lines run */ let turn = 0; try { api_.SetVariable('tessedit_pageseg_mode', '3'); api_.FindLines(); turn = api_.GetGradient ? api_.GetGradient() : 0; } catch { /* then as it is */ } api_.SetVariable('tessedit_pageseg_mode', as); if (Math.abs(turn) > 0.35) turn = 0; api_.SetImageFile(1, Math.abs(turn) > 0.008 ? turn : 0); api_.Recognize(null);
  const o = JSON.parse(api_.GetJSONText()); api_.Clear(); return (o.blocks || []).flatMap((b) => b.paragraphs.flatMap((q) => q.lines)).map((l) => ({ text: l.text.trim(), sure: l.confidence / 100, x: l.bbox.x0, y: l.bbox.y0, w: l.bbox.x1 - l.bbox.x0, h: l.bbox.y1 - l.bbox.y0, high: (l.rowAttributes && l.rowAttributes.rowHeight) || 0, words: l.words.map((x) => ({ text: x.text, sure: x.confidence / 100, h: x.bbox.y1 - x.bbox.y0 })) }));
};
/** So little of it looks written on: then it isn't read at all. */ const LEAST = 0.22;
const looks = (rgba, w, h) => {
  const g = clear(rgba, w, h), at = where(g), none = { name: '', company: '', sure: 0, words: '', n: at.n, at }; if (at.n < LEAST) return none;
  /* by itself it's brighter and darker than the whole picture was */ const part = cut(g, at), fit = (n) => { const by = Math.max(0.4, Math.min(3, Math.sqrt(n / (part.w * part.h)))); return by > 1.1 || by < 0.9 ? bigger(part, by) : part; }; let l = lines(fit(900000), '11'), a = nameOf(l);
  /* not sure yet: once more, as one block and in another size */ if (a.sure < 0.86 || !a.company) { const m = lines(fit(480000), '6'), b = nameOf(m); if (b.sure > a.sure + 0.02 || (b.sure > a.sure - 0.05 && b.company && !a.company)) { l = m; a = b; } }
  return { ...none, ...a, words: l.filter((x) => x.sure > 0.6 && x.text.replace(/[^\p{L}]/gu, '').length > 1).map((x) => x.text).join(', ').slice(0, 240) };
};
self.onmessage = async (e) => { const d = e.data; try { if (d.wasm) { await starts(d.wasm, d.words); postMessage({ ready: true }); return; } const t = performance.now(), r = looks(new Uint8Array(d.p), d.w, d.h); postMessage({ id: d.id, ...r, ms: performance.now() - t }); } catch (x) { postMessage({ id: d.id, bad: String((x && x.message) || x) }); } };
