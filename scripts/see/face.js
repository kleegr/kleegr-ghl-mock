/* The finer look at one face in its own corner: does he smile, is his mouth open, are his eyes open? MediaPipe's face landmarks (Apache License 2.0, npm @mediapipe/tasks-vision 1.5.0, model face_landmarker) in front of this, five numbers out of it.
   It doesn't know who anybody is, and nothing leaves the device. Put together by scripts/see/eyes.mjs. */
let face_ = null;
self.onmessage = async (e) => {
  const d = e.data; try {
    if (d.wasm) { const at = URL.createObjectURL(new Blob([d.wasm], { type: 'application/wasm' })); face_ = await vision_.FaceLandmarker.createFromOptions({ wasmLoaderPath: '', wasmBinaryPath: at }, { baseOptions: { modelAssetBuffer: new Uint8Array(d.words), delegate: 'CPU' }, runningMode: 'IMAGE', numFaces: 1, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true, minFaceDetectionConfidence: 0.3, minFacePresenceConfidence: 0.3 }); URL.revokeObjectURL(at); postMessage({ ready: true }); return; }
    const t = performance.now(), r = face_.detect(new ImageData(new Uint8ClampedArray(d.p), d.w, d.h)), b = {}; for (const c of (r.faceBlendshapes[0] || { categories: [] }).categories) b[c.categoryName] = c.score; const m = r.facialTransformationMatrixes[0] && r.facialTransformationMatrixes[0].data;
    /* how far his nose points away from us: the third column of the turn */ const z = m ? Math.max(-1, Math.min(1, m[10] / Math.hypot(m[8], m[9], m[10]))) : 1;
    postMessage({ id: d.id, fine: r.faceBlendshapes.length ? { smile: (b.mouthSmileLeft + b.mouthSmileRight) / 2, open: b.jawOpen, blink: Math.max(b.eyeBlinkLeft, b.eyeBlinkRight), turned: Math.min(1, Math.acos(z) / 1.1) } : null, ms: performance.now() - t });
  } catch (x) { postMessage({ id: d.id, bad: String((x && x.message) || x) }); }
};
