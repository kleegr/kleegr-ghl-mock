/** Everything of him that needs the 3D engine, in one: scripts/make-him.sh packs it into ../engine.js, so the demo itself needs no new package. */
export { WebGLRenderer, LinearSRGBColorSpace, Texture, CanvasTexture } from 'three';
export { unpack } from './kit.js';
export { Stage } from './stage.js';
export { Lips } from './voice.js';
export { man } from './man.js';
export { light } from './light.js';
