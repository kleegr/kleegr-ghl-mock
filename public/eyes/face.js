/* MediaPipe, Apache License 2.0, see LICENSES.txt */
{ const real = self.fetch, no = () => Promise.reject(new TypeError('nothing leaves this device')); self.fetch = (u, ...a) => (/^blob:/.test(String((u && u.url) || u)) ? real.call(self, u, ...a) : no()); const X = self.XMLHttpRequest; if (X) { const o = X.prototype.open; X.prototype.open = function (m, u, ...a) { if (!/^blob:/.test(String(u))) throw new TypeError('nothing leaves this device'); return o.call(this, m, u, ...a); }; } for (const k of ['WebSocket', 'EventSource', 'WebTransport', 'importScripts', 'Worker']) try { Object.defineProperty(self, k, { value: undefined }); } catch { /* it isn't there */ } try { Object.defineProperty(Object.getPrototypeOf(self.navigator), 'sendBeacon', { value: () => false }); } catch { /* it isn't there */ } }
// This code implements the `-sMODULARIZE` settings by taking the generated
// JS program code (INNER_JS_CODE) and wrapping it in a factory function.

// Single threaded MINIMAL_RUNTIME programs do not need access to
// document.currentScript, so a simple export declaration is enough.
var ModuleFactory = (() => {
  // When MODULARIZE this JS may be executed later,
  // after document.currentScript is gone, so we save it.
  // In EXPORT_ES6 mode we can just use 'import.meta.url'.
  var _scriptName = globalThis.document?.currentScript?.src;
  return async function(moduleArg = {}) {
    var Module = moduleArg;
// include: shell.js
// include: minimum_runtime_check.js
// end include: minimum_runtime_check.js
// The Module object: Our interface to the outside world. We import
// and export values on it. There are various ways Module can be used:
// 1. Not defined. We create it here
// 2. A function parameter, function(moduleArg) => Promise<Module>
// 3. pre-run appended it, var Module = {}; ..generated code..
// 4. External script tag defines var Module.
// We need to check if Module already exists (e.g. case 3 above).
// Substitution will be replaced with actual code on later stage of the build,
// this way Closure Compiler will not mangle it (e.g. case 4. above).
// Note that if you want to run closure, and also to use Module
// after the generated code, you will need to define   var Module = {};
// before the code. Then that object will be used in the code, and you
// can continue to use Module afterwards as well.
// Determine the runtime environment we are in. You can customize this by
// setting the ENVIRONMENT setting at compile time.
// Attempt to auto-detect the environment
var ENVIRONMENT_IS_WEB = !!globalThis.window;

var ENVIRONMENT_IS_WORKER = !!globalThis.WorkerGlobalScope;

// N.b. Electron.js environment is simultaneously a NODE-environment, but
// also a web environment.
var ENVIRONMENT_IS_NODE = globalThis.process?.versions?.node && globalThis.process?.type != "renderer";

// --pre-jses are emitted after the Module integration code, so that they can
// refer to Module (if they choose; they can also define Module)
var programArgs = [];

var thisProgram = "./this.program";

var quit_ = (status, toThrow) => {
  throw toThrow;
};

if (typeof __filename !== "undefined") {
  // Node
  _scriptName = __filename;
} else if (ENVIRONMENT_IS_WORKER) {
  _scriptName = self.location.href;
}

// `/` should be present at the end if `scriptDirectory` is not empty
var scriptDirectory = "";

function locateFile(path) {
  if (Module["locateFile"]) {
    return Module["locateFile"](path, scriptDirectory);
  }
  return scriptDirectory + path;
}

// Hooks that are implemented differently in different runtime environments.
var readAsync, readBinary;

if (ENVIRONMENT_IS_NODE) {
  // These modules will usually be used on Node.js. Load them eagerly to avoid
  // the complexity of lazy-loading.
  var fs = require("node:fs");
  scriptDirectory = __dirname + "/";
  // include: node_shell_read.js
  readBinary = filename => {
    // We need to re-wrap `file://` strings to URLs.
    filename = isFileURI(filename) ? new URL(filename) : filename;
    var ret = fs.readFileSync(filename);
    return ret;
  };
  readAsync = async (filename, binary = true) => {
    // See the comment in the `readBinary` function.
    filename = isFileURI(filename) ? new URL(filename) : filename;
    var ret = fs.readFileSync(filename, binary ? undefined : "utf8");
    return ret;
  };
  // end include: node_shell_read.js
  if (process.argv.length > 1) {
    thisProgram = process.argv[1].replace(/\\/g, "/");
  }
  programArgs = process.argv.slice(2);
  quit_ = (status, toThrow) => {
    process.exitCode = status;
    throw toThrow;
  };
} else // Note that this includes Node.js workers when relevant (pthreads is enabled).
// Node.js workers are detected as a combination of ENVIRONMENT_IS_WORKER and
// ENVIRONMENT_IS_NODE.
if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
  try {
    scriptDirectory = new URL(".", _scriptName).href;
  } catch {}
  {
    // include: web_or_worker_shell_read.js
    if (ENVIRONMENT_IS_WORKER) {
      readBinary = url => {
        var xhr = new XMLHttpRequest;
        xhr.open("GET", url, false);
        xhr.responseType = "arraybuffer";
        xhr.send(null);
        return new Uint8Array(/** @type{!ArrayBuffer} */ (xhr.response));
      };
    }
    readAsync = async url => {
      // Fetch has some additional restrictions over XHR, like it can't be used on a file:// url.
      // See https://github.com/github/fetch/pull/92#issuecomment-140665932
      // Cordova or Electron apps are typically loaded from a file:// url.
      // So use XHR on webview if URL is a file URL.
      if (isFileURI(url)) {
        return new Promise((resolve, reject) => {
          var xhr = new XMLHttpRequest;
          xhr.open("GET", url, true);
          xhr.responseType = "arraybuffer";
          xhr.onload = () => {
            if (xhr.status == 200 || (xhr.status == 0 && xhr.response)) {
              // file URLs can return 0
              resolve(xhr.response);
              return;
            }
            reject(xhr.status);
          };
          xhr.onerror = reject;
          xhr.send(null);
        });
      }
      var response = await fetch(url, {
        credentials: "same-origin"
      });
      if (response.ok) {
        return response.arrayBuffer();
      }
      throw new Error(response.status + " : " + response.url);
    };
  }
} else {}

var out = console.log.bind(console);

var err = console.error.bind(console);

// end include: shell.js
// include: preamble.js
// === Preamble library stuff ===
// Documentation for the public APIs defined in this file must be updated in:
//    site/source/docs/api_reference/preamble.js.rst
// A prebuilt local version of the documentation is available at:
//    site/build/text/docs/api_reference/preamble.js.txt
// You can also build docs locally as HTML or other formats in site/
// An online HTML version (which may be of a different version of Emscripten)
//    is up at https://emscripten.org/docs/api_reference/preamble.js.html
var wasmBinary;

// Wasm globals
var wasmModule;

//========================================
// Runtime essentials
//========================================
// whether we are quitting the application. no code should run after this.
// set in exit() and abort()
var ABORT = false;

// set by exit() and abort().  Passed to 'onExit' handler.
// NOTE: This is also used as the process return code in shell environments
// but only when noExitRuntime is false.
var EXITSTATUS;

// In STRICT mode, we only define assert() when ASSERTIONS is set.  i.e. we
// don't define it at all in release modes.  This matches the behaviour of
// MINIMAL_RUNTIME.
// TODO(sbc): Make this the default even without STRICT enabled.
/** @type {function(*, string=)} */ function assert(condition, text) {
  if (!condition) {
    // This build was created without ASSERTIONS defined.  `assert()` should not
    // ever be called in this configuration but in case there are callers in
    // the wild leave this simple abort() implementation here for now.
    abort(text);
  }
}

/**
 * Indicates whether filename is delivered via file protocol (as opposed to http/https)
 * @noinline
 */ var isFileURI = filename => filename.startsWith("file://");

// include: runtime_common.js
// include: runtime_exceptions.js
// Base Emscripten EH error class
class EmscriptenEH {}

class EmscriptenSjLj extends EmscriptenEH {}

// end include: runtime_exceptions.js
// include: runtime_debug.js
// end include: runtime_debug.js
// Memory management
var runtimeInitialized = false;

// When ALLOW_MEMORY_GROWTH is enabled, the conversion from Wasm
// memory to ArrayBuffer requires some additional logic.
function getMemoryBuffer() {
  return wasmMemory.buffer;
}

function updateMemoryViews() {
  // If we already have a heap that is resizeable/growable buffer we don't
  // need to do anything in updateMemoryViews.
  if (HEAP8?.buffer?.resizable) return;
  var b = getMemoryBuffer();
  HEAP8 = new Int8Array(b);
  HEAP16 = new Int16Array(b);
  Module["HEAPU8"] = HEAPU8 = new Uint8Array(b);
  HEAPU16 = new Uint16Array(b);
  HEAP32 = new Int32Array(b);
  Module["HEAPU32"] = HEAPU32 = new Uint32Array(b);
  Module["HEAPF32"] = HEAPF32 = new Float32Array(b);
  Module["HEAPF64"] = HEAPF64 = new Float64Array(b);
}

// include: memoryprofiler.js
// end include: memoryprofiler.js
// end include: runtime_common.js
function preRun() {
  var preRun = Module["preRun"];
  if (preRun) {
    if (typeof preRun === "function") preRun = [ preRun ];
    onPreRuns.push(...preRun);
  }
  // Begin ATPRERUNS hooks
  callRuntimeCallbacks(onPreRuns);
}

function initRuntime() {
  runtimeInitialized = true;
  // Begin ATINITS hooks
  if (!Module["noFSInit"] && !FS.initialized) FS.init();
  TTY.init();
  // End ATINITS hooks
  wasmExports["td"]();
  // Begin ATPOSTCTORS hooks
  FS.ignorePermissions = false;
}

function postRun() {
  var postRun = Module["postRun"];
  if (postRun) {
    if (typeof postRun === "function") postRun = [ postRun ];
    onPostRuns.push(...postRun);
  }
  // Begin ATPOSTRUNS hooks
  callRuntimeCallbacks(onPostRuns);
}

/**
 * @param {string|number=} what
 */ function abort(what) {
  Module["onAbort"]?.(what);
  what = `Aborted(${what})`;
  // TODO(sbc): Should we remove printing and leave it up to whoever
  // catches the exception?
  err(what);
  ABORT = true;
  what += ". Build with -sASSERTIONS for more info.";
  // Use a wasm runtime error, because a JS error might be seen as a foreign
  // exception, which means we'd run destructors on it. We need the error to
  // simply make the program stop.
  // FIXME This approach does not work in Wasm EH because it currently does not assume
  // all RuntimeErrors are from traps; it decides whether a RuntimeError is from
  // a trap or not based on a hidden field within the object. So at the moment
  // we don't have a way of throwing a wasm trap from JS. TODO Make a JS API that
  // allows this in the wasm spec.
  throw new WebAssembly.RuntimeError(what);
}

var wasmBinaryFile;

function findWasmBinary() {
  return locateFile("vision_wasm_internal.wasm");
}

function getBinarySync(file) {
  if (readBinary) {
    return readBinary(file);
  }
  // Throwing a plain string here, even though it not normally advisable since
  // this gets turning into an `abort` in instantiateArrayBuffer.
  throw "both async and sync fetching of the wasm failed";
}

async function getWasmBinary(binaryFile) {
  // If we don't have the binary yet, load it asynchronously using readAsync.
  if (!wasmBinary) {
    // Fetch the binary using readAsync
    try {
      // Await so a rejection is caught and falls back to getBinarySync.
      return await readAsync(binaryFile);
    } catch {}
  }
  // Otherwise, getBinarySync should be able to get it synchronously
  return getBinarySync(binaryFile);
}

async function instantiateArrayBuffer(binaryFile, imports) {
  try {
    var binary = await getWasmBinary(binaryFile);
    var instance = await WebAssembly.instantiate(binary, imports);
    return instance;
  } catch (reason) {
    err(`failed to asynchronously prepare wasm: ${reason}`);
    abort(reason);
  }
}

async function instantiateAsync(binary, binaryFile, imports) {
  if (!binary && !isFileURI(binaryFile) && !ENVIRONMENT_IS_NODE) {
    try {
      var response = fetch(binaryFile, {
        credentials: "same-origin"
      });
      var instantiationResult = await WebAssembly.instantiateStreaming(response, imports);
      return instantiationResult;
    } catch (reason) {
      // We expect the most common failure cause to be a bad MIME type for the binary,
      // in which case falling back to ArrayBuffer instantiation should work.
      err(`wasm streaming compile failed: ${reason}`);
      err("falling back to ArrayBuffer instantiation");
    }
  }
  return instantiateArrayBuffer(binaryFile, imports);
}

function getWasmImports() {
  // prepare imports
  var imports = {
    "a": wasmImports
  };
  return imports;
}

// Create the wasm instance.
// Receives the wasm imports, returns the exports.
async function createWasm() {
  // Load the wasm module and create an instance of using native support in the JS engine.
  // handle a generated wasm instance, receiving its exports and
  // performing other necessary setup
  function receiveInstance(instance) {
    wasmExports = instance.exports;
    assignWasmExports(wasmExports);
    updateMemoryViews();
    return wasmExports;
  }
  var info = getWasmImports();
  // User shell pages can write their own Module.instantiateWasm = function(imports, successCallback) callback
  // to manually instantiate the Wasm module themselves. This allows pages to
  // run the instantiation parallel to any other async startup actions they are
  // performing.
  // Also pthreads and wasm workers initialize the wasm instance through this
  // path.
  var instantiateWasm = Module["instantiateWasm"];
  if (instantiateWasm) {
    return new Promise(resolve => {
      instantiateWasm(info, (inst, mod) => {
        wasmModule = mod;
        resolve(receiveInstance(inst));
      });
    });
  }
  wasmBinaryFile ??= findWasmBinary();
  var result = await instantiateAsync(wasmBinary, wasmBinaryFile, info);
  wasmModule = result.module;
  return receiveInstance(result.instance);
}

// Globals used by JS i64 conversions (see makeSetValue)
var tempDouble;

var tempI64;

// end include: preamble.js
// Begin JS library code
/** @type {!Int32Array} */ var HEAP32;

/** @type {!Uint32Array} */ var HEAPU32;

const SDL_FULLSCREEN = 8388608;

function getFullscreenElement() {
  return document.fullscreenElement ?? document.webkitFullscreenElement;
}

var preloadPlugins = [];

class ExitStatus {
  name="ExitStatus";
  constructor(status) {
    this.message = `Program terminated with exit(${status})`;
    this.status = status;
  }
}

var handleException = e => {
  // Certain exception types we do not treat as errors since they are used for
  // internal control flow.
  // 1. ExitStatus, which is thrown by exit()
  // 2. "unwind", which is thrown by emscripten_unwind_to_js_event_loop() and others
  //    that wish to return to JS event loop.
  if (e instanceof ExitStatus || e == "unwind") {
    return EXITSTATUS;
  }
  quit_(1, e);
};

var runtimeKeepaliveCounter = 0;

var keepRuntimeAlive = () => noExitRuntime || runtimeKeepaliveCounter > 0;

var _proc_exit = code => {
  EXITSTATUS = code;
  if (!keepRuntimeAlive()) {
    Module["onExit"]?.(code);
    ABORT = true;
  }
  quit_(code, new ExitStatus(code));
};

/** @param {boolean|number=} implicit */ var exitJS = (status, implicit) => {
  EXITSTATUS = status;
  _proc_exit(status);
};

var maybeExit = () => {
  if (!keepRuntimeAlive()) {
    try {
      _exit(EXITSTATUS);
    } catch (e) {
      handleException(e);
    }
  }
};

var callUserCallback = (func, ...args) => {
  if (ABORT) {
    return;
  }
  try {
    return func(...args);
  } catch (e) {
    handleException(e);
  } finally {
    maybeExit();
  }
};

/** @param {number=} timeout */ var safeSetTimeout = (func, timeout) => {
  var id = safeSetTimeout.nextId++;
  safeSetTimeout.pending.set(id, setTimeout(() => {
    safeSetTimeout.pending.delete(id);
    callUserCallback(func);
  }, timeout));
  return id;
};

var Browser = {
  useWebGL: false,
  isFullscreen: false,
  pointerLock: false,
  moduleContextCreatedCallbacks: [],
  preloadedImages: {},
  preloadedAudios: {},
  getCanvas: () => Module["canvas"],
  init() {
    if (Browser.initted) return;
    Browser.initted = true;
    // Support for plugins that can process preloaded files. You can add more of these to
    // your app by creating and appending to preloadPlugins.
    // Each plugin is asked if it can handle a file based on the file's name. If it can,
    // it is given the file's raw data. When it is done, it calls a callback with the file's
    // (possibly modified) data. For example, a plugin might decompress a file, or it
    // might create some side data structure for use later (like an Image element, etc.).
    var imagePlugin = {};
    imagePlugin["canHandle"] = name => !Module["noImageDecoding"] && /\.(jpg|jpeg|png|bmp|webp)$/i.test(name);
    imagePlugin["handle"] = async (byteArray, name) => {
      var b = new Blob([ byteArray ], {
        type: Browser.getMimetype(name)
      });
      if (b.size !== byteArray.length) {
        // Safari bug #118630
        // Safari's Blob can only take an ArrayBuffer
        b = new Blob([ (new Uint8Array(byteArray)).buffer ], {
          type: Browser.getMimetype(name)
        });
      }
      var url = URL.createObjectURL(b);
      return new Promise((resolve, reject) => {
        var img = new Image;
        img.onload = () => {
          var canvas = /** @type {!HTMLCanvasElement} */ (document.createElement("canvas"));
          canvas.width = img.width;
          canvas.height = img.height;
          var ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          Browser.preloadedImages[name] = canvas;
          URL.revokeObjectURL(url);
          resolve(byteArray);
        };
        img.onerror = event => {
          err(`Image ${url} could not be decoded`);
          reject();
        };
        img.src = url;
      });
    };
    preloadPlugins.push(imagePlugin);
    var audioPlugin = {};
    audioPlugin["canHandle"] = name => !Module["noAudioDecoding"] && name.slice(-4) in {
      ".ogg": 1,
      ".wav": 1,
      ".mp3": 1
    };
    audioPlugin["handle"] = async (byteArray, name) => new Promise((resolve, reject) => {
      var done = false;
      function finish(audio) {
        if (done) return;
        done = true;
        Browser.preloadedAudios[name] = audio;
        resolve(byteArray);
      }
      var b = new Blob([ byteArray ], {
        type: Browser.getMimetype(name)
      });
      var url = URL.createObjectURL(b);
      // XXX we never revoke this!
      var audio = new Audio;
      audio.addEventListener("canplaythrough", () => finish(audio));
      // use addEventListener due to chromium bug 124926
      audio.onerror = event => {
        if (done) return;
        err(`warning: browser could not fully decode audio ${name}, trying slower base64 approach`);
        function encode64(data) {
          var BASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
          const PAD = "=";
          var ret = "";
          var leftchar = 0;
          var leftbits = 0;
          for (var byte of data) {
            leftchar = (leftchar << 8) | byte;
            leftbits += 8;
            while (leftbits >= 6) {
              var curr = (leftchar >> (leftbits - 6)) & 63;
              leftbits -= 6;
              ret += BASE[curr];
            }
          }
          if (leftbits == 2) {
            ret += BASE[(leftchar & 3) << 4];
            ret += PAD + PAD;
          } else if (leftbits == 4) {
            ret += BASE[(leftchar & 15) << 2];
            ret += PAD;
          }
          return ret;
        }
        audio.src = "data:audio/x-" + name.slice(-3) + ";base64," + encode64(byteArray);
        finish(audio);
      };
      audio.src = url;
      // workaround for chrome bug 124926 - we do not always get oncanplaythrough or onerror
      safeSetTimeout(() => {
        finish(audio);
      }, 1e4);
    });
    preloadPlugins.push(audioPlugin);
    // Canvas event setup
    function pointerLockChange() {
      var canvas = Browser.getCanvas();
      Browser.pointerLock = document.pointerLockElement === canvas;
    }
    var canvas = Browser.getCanvas();
    if (canvas) {
      // forced aspect ratio can be enabled by defining 'forcedAspectRatio' on Module
      // Module['forcedAspectRatio'] = 4 / 3;
      document.addEventListener("pointerlockchange", pointerLockChange);
      if (Module["elementPointerLock"]) {
        canvas.addEventListener("click", ev => {
          if (!Browser.pointerLock && Browser.getCanvas().requestPointerLock) {
            Browser.getCanvas().requestPointerLock();
            ev.preventDefault();
          }
        });
      }
    }
  },
  createContext(/** @type {HTMLCanvasElement} */ canvas, useWebGL, setInModule, webGLContextAttributes) {
    if (useWebGL && Module["ctx"] && canvas == Browser.getCanvas()) return Module["ctx"];
    // no need to recreate GL context if it's already been created for this canvas.
    var ctx;
    var contextHandle;
    if (useWebGL) {
      // For GLES2/desktop GL compatibility, adjust a few defaults to be different to WebGL defaults, so that they align better with the desktop defaults.
      var contextAttributes = {
        antialias: false,
        alpha: false,
        majorVersion: (typeof WebGL2RenderingContext !== "undefined") ? 2 : 1
      };
      if (webGLContextAttributes) {
        for (var attribute in webGLContextAttributes) {
          contextAttributes[attribute] = webGLContextAttributes[attribute];
        }
      }
      // This check of existence of GL is here to satisfy Closure compiler, which yells if variable GL is referenced below but GL object is not
      // actually compiled in because application is not doing any GL operations. TODO: Ideally if GL is not being used, this function
      // Browser.createContext() should not even be emitted.
      if (typeof GL !== "undefined") {
        contextHandle = GL.createContext(canvas, contextAttributes);
        if (contextHandle) {
          ctx = GL.getContext(contextHandle).GLctx;
        }
      }
    } else {
      ctx = canvas.getContext("2d");
    }
    if (!ctx) return null;
    if (setInModule) {
      Module["ctx"] = ctx;
      if (useWebGL) GL.makeContextCurrent(contextHandle);
      Browser.useWebGL = useWebGL;
      Browser.moduleContextCreatedCallbacks.forEach(callback => callback());
      Browser.init();
    }
    return ctx;
  },
  fullscreenHandlersInstalled: false,
  lockPointer: undefined,
  resizeCanvas: undefined,
  requestFullscreen(lockPointer, resizeCanvas) {
    Browser.lockPointer = lockPointer;
    Browser.resizeCanvas = resizeCanvas;
    if (typeof Browser.lockPointer === "undefined") Browser.lockPointer = true;
    if (typeof Browser.resizeCanvas === "undefined") Browser.resizeCanvas = false;
    var canvas = Browser.getCanvas();
    function fullscreenChange() {
      Browser.isFullscreen = false;
      var canvasContainer = canvas.parentNode;
      if (getFullscreenElement() === canvasContainer) {
        canvas.exitFullscreen = Browser.exitFullscreen;
        if (Browser.lockPointer) canvas.requestPointerLock?.();
        Browser.isFullscreen = true;
        if (Browser.resizeCanvas) {
          Browser.setFullscreenCanvasSize();
        } else {
          Browser.updateCanvasDimensions(canvas);
        }
      } else {
        // remove the full screen specific parent of the canvas again to restore the HTML structure from before going full screen
        canvasContainer.parentNode.insertBefore(canvas, canvasContainer);
        canvasContainer.parentNode.removeChild(canvasContainer);
        if (Browser.resizeCanvas) {
          Browser.setWindowedCanvasSize();
        } else {
          Browser.updateCanvasDimensions(canvas);
        }
      }
    }
    if (!Browser.fullscreenHandlersInstalled) {
      Browser.fullscreenHandlersInstalled = true;
      document.addEventListener("fullscreenchange", fullscreenChange);
      document.addEventListener("webkitfullscreenchange", fullscreenChange);
    }
    // create a new parent to ensure the canvas has no siblings. this allows browsers to optimize full screen performance when its parent is the full screen root
    var canvasContainer = document.createElement("div");
    canvas.parentNode.insertBefore(canvasContainer, canvas);
    canvasContainer.appendChild(canvas);
    // use parent of canvas as full screen root to allow aspect ratio correction (Firefox stretches the root to screen size)
    // Safari didn't support Element.requestFullscreen until 16.4
    // See: https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen
    /** @suppress {checkTypes} */ canvasContainer.requestFullscreen ??= (canvasContainer["webkitRequestFullscreen"] ? () => canvasContainer["webkitRequestFullscreen"](Element.ALLOW_KEYBOARD_INPUT) : null) ?? (canvasContainer["webkitRequestFullScreen"] ? () => canvasContainer["webkitRequestFullScreen"](Element.ALLOW_KEYBOARD_INPUT) : null);
    canvasContainer.requestFullscreen();
  },
  exitFullscreen() {
    // This is workaround for chrome. Trying to exit from fullscreen
    // not in fullscreen state will cause 'TypeError: Document not active'
    // in chrome. See https://github.com/emscripten-core/emscripten/pull/8236
    if (!Browser.isFullscreen) {
      return false;
    }
    var CFS = document.exitFullscreen ?? document["webkitCancelFullScreen"];
    CFS.call(document);
    return true;
  },
  getMimetype(name) {
    return {
      "jpg": "image/jpeg",
      "jpeg": "image/jpeg",
      "png": "image/png",
      "bmp": "image/bmp",
      "ogg": "audio/ogg",
      "wav": "audio/wav",
      "mp3": "audio/mpeg"
    }[name.slice(name.lastIndexOf(".") + 1)];
  },
  getMouseWheelDelta(event) {
    var delta = 0;
    switch (event.type) {
     case "DOMMouseScroll":
      // 3 lines make up a step
      delta = event.detail / 3;
      break;

     case "mousewheel":
      // 120 units make up a step
      delta = event.wheelDelta / 120;
      break;

     case "wheel":
      delta = event.deltaY;
      switch (event.deltaMode) {
       case 0:
        // DOM_DELTA_PIXEL: 100 pixels make up a step
        delta /= 100;
        break;

       case 1:
        // DOM_DELTA_LINE: 3 lines make up a step
        delta /= 3;
        break;

       case 2:
        // DOM_DELTA_PAGE: A page makes up 80 steps
        delta *= 80;
        break;

       default:
        abort("unrecognized mouse wheel delta mode: " + event.deltaMode);
      }
      break;

     default:
      abort("unrecognized mouse wheel event: " + event.type);
    }
    return delta;
  },
  mouseX: 0,
  mouseY: 0,
  mouseMovementX: 0,
  mouseMovementY: 0,
  touches: {},
  lastTouches: {},
  calculateMouseCoords(pageX, pageY) {
    // Calculate the movement based on the changes
    // in the coordinates.
    var canvas = Browser.getCanvas();
    var rect = canvas.getBoundingClientRect();
    var adjustedX = pageX - (window.scrollX + rect.left);
    var adjustedY = pageY - (window.scrollY + rect.top);
    // the canvas might be CSS-scaled compared to its backbuffer;
    // SDL-using content will want mouse coordinates in terms
    // of backbuffer units.
    adjustedX = adjustedX * (canvas.width / rect.width);
    adjustedY = adjustedY * (canvas.height / rect.height);
    return {
      x: adjustedX,
      y: adjustedY
    };
  },
  setMouseCoords(pageX, pageY) {
    const {x, y} = Browser.calculateMouseCoords(pageX, pageY);
    Browser.mouseMovementX = x - Browser.mouseX;
    Browser.mouseMovementY = y - Browser.mouseY;
    Browser.mouseX = x;
    Browser.mouseY = y;
  },
  calculateMouseEvent(event) {
    // event should be mousemove, mousedown or mouseup
    if (Browser.pointerLock) {
      // When the pointer is locked, calculate the coordinates
      // based on the movement of the mouse.
      Browser.mouseMovementX = event.movementX;
      Browser.mouseMovementY = event.movementY;
      // add the mouse delta to the current absolute mouse position
      Browser.mouseX += Browser.mouseMovementX;
      Browser.mouseY += Browser.mouseMovementY;
    } else {
      if (event.type === "touchstart" || event.type === "touchend" || event.type === "touchmove") {
        var touch = event.touch;
        if (touch === undefined) {
          return;
        }
        var coords = Browser.calculateMouseCoords(touch.pageX, touch.pageY);
        if (event.type === "touchstart") {
          Browser.lastTouches[touch.identifier] = coords;
          Browser.touches[touch.identifier] = coords;
        } else if (event.type === "touchend" || event.type === "touchmove") {
          var last = Browser.touches[touch.identifier];
          last ||= coords;
          Browser.lastTouches[touch.identifier] = last;
          Browser.touches[touch.identifier] = coords;
        }
        return;
      }
      Browser.setMouseCoords(event.pageX, event.pageY);
    }
  },
  resizeListeners: [],
  updateResizeListeners() {
    var canvas = Browser.getCanvas();
    Browser.resizeListeners.forEach(listener => listener(canvas.width, canvas.height));
  },
  setCanvasSize(width, height, noUpdates = undefined) {
    var canvas = Browser.getCanvas();
    Browser.updateCanvasDimensions(canvas, width, height);
    if (!noUpdates) Browser.updateResizeListeners();
  },
  setFullscreenCanvasSize() {
    // check if SDL is available
    if (typeof SDL !== "undefined") {
      var flags = HEAPU32[((SDL.screen) >> 2)];
      flags = flags | SDL_FULLSCREEN;
      HEAP32[((SDL.screen) >> 2)] = flags;
    }
    Browser.updateCanvasDimensions(Browser.getCanvas());
    Browser.updateResizeListeners();
  },
  setWindowedCanvasSize() {
    // check if SDL is available
    if (typeof SDL !== "undefined") {
      var flags = HEAPU32[((SDL.screen) >> 2)];
      flags = flags & ~SDL_FULLSCREEN;
      HEAP32[((SDL.screen) >> 2)] = flags;
    }
    Browser.updateCanvasDimensions(Browser.getCanvas());
    Browser.updateResizeListeners();
  },
  updateCanvasDimensions(canvas, wNative = undefined, hNative = undefined) {
    if (wNative && hNative) {
      canvas.widthNative = wNative;
      canvas.heightNative = hNative;
    } else {
      wNative = canvas.widthNative;
      hNative = canvas.heightNative;
    }
    var w = wNative;
    var h = hNative;
    if ((getFullscreenElement() === canvas.parentNode) && (typeof screen !== "undefined")) {
      var factor = Math.min(screen.width / w, screen.height / h);
      w = Math.round(w * factor);
      h = Math.round(h * factor);
    }
    if (Browser.resizeCanvas) {
      if (canvas.width != w) canvas.width = w;
      if (canvas.height != h) canvas.height = h;
      if (typeof canvas.style !== "undefined") {
        canvas.style.removeProperty("width");
        canvas.style.removeProperty("height");
      }
    } else {
      if (canvas.width != wNative) canvas.width = wNative;
      if (canvas.height != hNative) canvas.height = hNative;
      if (typeof canvas.style !== "undefined") {
        if (w != wNative || h != hNative) {
          canvas.style.setProperty("width", w + "px", "important");
          canvas.style.setProperty("height", h + "px", "important");
        } else {
          canvas.style.removeProperty("width");
          canvas.style.removeProperty("height");
        }
      }
    }
  }
};

/** @type {!Int8Array} */ var HEAP8;

var callRuntimeCallbacks = callbacks => {
  while (callbacks.length > 0) {
    // Pass the module as the first argument.
    callbacks.shift()(Module);
  }
};

var onPostRuns = [];

var onPreRuns = [];

var noExitRuntime = true;

var stackRestore = val => __emscripten_stack_restore(val);

var stackSave = () => _emscripten_stack_get_current();

class ExceptionInfo {
  // excPtr - Thrown object pointer to wrap. Metadata pointer is calculated from it.
  constructor(excPtr) {
    this.excPtr = excPtr;
    this.ptr = excPtr - 24;
  }
  set_type(type) {
    HEAPU32[(((this.ptr) + (4)) >> 2)] = type;
  }
  get_type() {
    return HEAPU32[(((this.ptr) + (4)) >> 2)];
  }
  set_destructor(destructor) {
    HEAPU32[(((this.ptr) + (8)) >> 2)] = destructor;
  }
  get_destructor() {
    return HEAPU32[(((this.ptr) + (8)) >> 2)];
  }
  set_caught(caught) {
    caught = caught ? 1 : 0;
    HEAP8[(this.ptr) + (12)] = caught;
  }
  get_caught() {
    return HEAP8[(this.ptr) + (12)] != 0;
  }
  set_rethrown(rethrown) {
    rethrown = rethrown ? 1 : 0;
    HEAP8[(this.ptr) + (13)] = rethrown;
  }
  get_rethrown() {
    return HEAP8[(this.ptr) + (13)] != 0;
  }
  // Initialize native structure fields. Should be called once after allocated.
  init(type, destructor) {
    this.set_adjusted_ptr(0);
    this.set_type(type);
    this.set_destructor(destructor);
  }
  set_adjusted_ptr(adjustedPtr) {
    HEAPU32[(((this.ptr) + (16)) >> 2)] = adjustedPtr;
  }
  get_adjusted_ptr() {
    return HEAPU32[(((this.ptr) + (16)) >> 2)];
  }
}

var uncaughtExceptionCount = 0;

var __Unwind_RaiseException = ex => {
  abort();
};

var ___cxa_throw = (ptr, type, destructor) => {
  var info = new ExceptionInfo(ptr);
  // Initialize ExceptionInfo content after it was allocated in __cxa_allocate_exception.
  info.init(type, destructor);
  uncaughtExceptionCount++;
  __Unwind_RaiseException(ptr);
};

const EACCES = 2;

const EAGAIN = 6;

const EBADF = 8;

const EBUSY = 10;

const EEXIST = 20;

const EFBIG = 22;

const EINVAL = 28;

const EIO = 29;

const EISDIR = 31;

const ELOOP = 32;

const EMFILE = 33;

const EMLINK = 34;

const ENODEV = 43;

const ENOENT = 44;

const ENOMEM = 48;

const ENOSYS = 52;

const ENOTDIR = 54;

const ENOTEMPTY = 55;

const ENOTTY = 59;

const EPERM = 63;

const ESPIPE = 70;

const EXDEV = 75;

const FS_MAX_OPEN_FDS = 4096;

var FS_createDataFile = (...args) => FS.createDataFile(...args);

var FS_handledByPreloadPlugin = async (byteArray, fullname) => {
  // Ensure plugins are ready.
  if (typeof Browser !== "undefined") Browser.init();
  for (var plugin of preloadPlugins) {
    if (plugin["canHandle"](fullname)) {
      return plugin["handle"](byteArray, fullname);
    }
  }
  // If no plugin handled this file then return the original/unmodified
  // byteArray.
  return byteArray;
};

var PATH = {
  isAbs: path => path.charAt(0) === "/",
  splitPath: filename => {
    var splitPathRe = /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;
    return splitPathRe.exec(filename).slice(1);
  },
  normalizeArray: (parts, allowAboveRoot) => {
    // if the path tries to go above the root, `up` ends up > 0
    var up = 0;
    for (var i = parts.length - 1; i >= 0; i--) {
      var last = parts[i];
      if (last === ".") {
        parts.splice(i, 1);
      } else if (last === "..") {
        parts.splice(i, 1);
        up++;
      } else if (up) {
        parts.splice(i, 1);
        up--;
      }
    }
    // if the path is allowed to go above the root, restore leading ..s
    if (allowAboveRoot) {
      for (;up; up--) {
        parts.unshift("..");
      }
    }
    return parts;
  },
  normalize: path => {
    var isAbsolute = PATH.isAbs(path), trailingSlash = path.slice(-1) === "/";
    // Normalize the path
    path = PATH.normalizeArray(path.split("/").filter(p => !!p), !isAbsolute).join("/");
    if (!path && !isAbsolute) {
      path = ".";
    }
    if (path && trailingSlash) {
      path += "/";
    }
    return (isAbsolute ? "/" : "") + path;
  },
  dirname: path => {
    var result = PATH.splitPath(path), root = result[0], dir = result[1];
    if (!root && !dir) {
      // No dirname whatsoever
      return ".";
    }
    if (dir) {
      // It has a dirname, strip trailing slash
      dir = dir.slice(0, -1);
    }
    return root + dir;
  },
  basename: path => path && path.match(/([^\/]+|\/)\/*$/)[1],
  join: (...paths) => PATH.normalize(paths.join("/")),
  join2: (l, r) => PATH.normalize(l + "/" + r)
};

var PATH_FS = {
  resolve: (...args) => {
    var resolvedPath = "", resolvedAbsolute = false;
    for (var i = args.length - 1; i >= -1 && !resolvedAbsolute; i--) {
      var path = (i >= 0) ? args[i] : FS.cwd();
      // Skip empty and invalid entries
      if (typeof path !== "string") {
        throw new TypeError("Arguments to path.resolve must be strings");
      } else if (!path) {
        return "";
      }
      resolvedPath = path + "/" + resolvedPath;
      resolvedAbsolute = PATH.isAbs(path);
    }
    // At this point the path should be resolved to a full absolute path, but
    // handle relative paths to be safe (might happen when process.cwd() fails)
    resolvedPath = PATH.normalizeArray(resolvedPath.split("/").filter(p => !!p), !resolvedAbsolute).join("/");
    return ((resolvedAbsolute ? "/" : "") + resolvedPath) || ".";
  },
  relative: (from, to) => {
    from = PATH_FS.resolve(from).slice(1);
    to = PATH_FS.resolve(to).slice(1);
    function trim(arr) {
      var start = 0;
      for (;start < arr.length; start++) {
        if (arr[start] !== "") break;
      }
      var end = arr.length - 1;
      for (;end >= 0; end--) {
        if (arr[end] !== "") break;
      }
      if (start > end) return [];
      return arr.slice(start, end - start + 1);
    }
    var fromParts = trim(from.split("/"));
    var toParts = trim(to.split("/"));
    var length = Math.min(fromParts.length, toParts.length);
    var samePartsLength = length;
    for (var i = 0; i < length; i++) {
      if (fromParts[i] !== toParts[i]) {
        samePartsLength = i;
        break;
      }
    }
    var outputParts = [];
    for (var i = samePartsLength; i < fromParts.length; i++) {
      outputParts.push("..");
    }
    outputParts = outputParts.concat(toParts.slice(samePartsLength));
    return outputParts.join("/");
  }
};

var dependenciesPromise = null;

var dependenciesPromiseResolve = null;

var resolveRunDependencies = async () => dependenciesPromise;

var runDependencies = 0;

var removeRunDependency = id => {
  runDependencies--;
  Module["monitorRunDependencies"]?.(runDependencies);
  if (!runDependencies) {
    dependenciesPromiseResolve();
  }
};

var addRunDependency = id => {
  if (!runDependencies) {
    dependenciesPromise = new Promise(resolve => dependenciesPromiseResolve = resolve);
  }
  runDependencies++;
  Module["monitorRunDependencies"]?.(runDependencies);
};

var asyncLoad = async url => {
  var arrayBuffer = await readAsync(url);
  return new Uint8Array(arrayBuffer);
};

var getUniqueRunDependency = id => id;

var FS_preloadFile = async (parent, name, url, canRead = undefined, canWrite = undefined, dontCreateFile = undefined, canOwn = undefined, preFinish = undefined) => {
  // TODO we should allow people to just pass in a complete filename instead
  // of parent and name being that we just join them anyways
  var fullname = name ? PATH_FS.resolve(PATH.join2(parent, name)) : parent;
  var dep = getUniqueRunDependency(`cp ${fullname}`);
  // might have several active requests for the same fullname
  addRunDependency(dep);
  try {
    var byteArray = url;
    if (typeof url === "string") {
      byteArray = await asyncLoad(url);
    }
    byteArray = await FS_handledByPreloadPlugin(byteArray, fullname);
    preFinish?.();
    if (!dontCreateFile) {
      FS_createDataFile(parent, name, byteArray, canRead, canWrite, canOwn);
    }
  } finally {
    removeRunDependency(dep);
  }
};

var FS_createPreloadedFile = (parent, name, url, canRead = undefined, canWrite = undefined, onload = undefined, onerror = undefined, dontCreateFile = undefined, canOwn = undefined, preFinish = undefined) => {
  FS_preloadFile(parent, name, url, canRead, canWrite, dontCreateFile, canOwn, preFinish).then(onload).catch(onerror);
};

var lengthBytesUTF8 = str => {
  var len = 0;
  for (var i = 0; i < str.length; ++i) {
    var u = str.codePointAt(i);
    if (u <= 127) {
      len++;
    } else if (u <= 2047) {
      len += 2;
    } else if (u <= 65535) {
      len += 3;
    } else {
      len += 4;
      // Gotcha: if codePoint is over 0xFFFF, it is represented as a surrogate pair in UTF-16.
      // We need to manually skip over the second code unit for correct iteration.
      i++;
    }
  }
  return len;
};

var stringToUTF8Array = (str, heap, outIdx, maxBytesToWrite) => {
  // Parameter maxBytesToWrite is not optional. Negative values, 0, null,
  // undefined and false each don't write out any bytes.
  if (!(maxBytesToWrite > 0)) return 0;
  var startIdx = outIdx;
  var endIdx = outIdx + maxBytesToWrite - 1;
  // -1 for string null terminator.
  for (var i = 0; i < str.length; ++i) {
    // For UTF8 byte structure, see http://en.wikipedia.org/wiki/UTF-8#Description
    // and https://www.ietf.org/rfc/rfc2279.txt
    // and https://tools.ietf.org/html/rfc3629
    var u = str.codePointAt(i);
    if (u <= 127) {
      if (outIdx >= endIdx) break;
      heap[outIdx++] = u;
    } else if (u <= 2047) {
      if (outIdx + 1 >= endIdx) break;
      heap[outIdx++] = 192 | (u >> 6);
      heap[outIdx++] = 128 | (u & 63);
    } else if (u <= 65535) {
      if (outIdx + 2 >= endIdx) break;
      heap[outIdx++] = 224 | (u >> 12);
      heap[outIdx++] = 128 | ((u >> 6) & 63);
      heap[outIdx++] = 128 | (u & 63);
    } else {
      if (outIdx + 3 >= endIdx) break;
      heap[outIdx++] = 240 | (u >> 18);
      heap[outIdx++] = 128 | ((u >> 12) & 63);
      heap[outIdx++] = 128 | ((u >> 6) & 63);
      heap[outIdx++] = 128 | (u & 63);
      // Gotcha: if codePoint is over 0xFFFF, it is represented as a surrogate pair in UTF-16.
      // We need to manually skip over the second code unit for correct iteration.
      i++;
    }
  }
  // Null-terminate the pointer to the buffer.
  heap[outIdx] = 0;
  return outIdx - startIdx;
};

/** @type {function(string, boolean=, number=)} */ var intArrayFromString = (stringy, dontAddNull, length) => {
  var len = length > 0 ? length : lengthBytesUTF8(stringy) + 1;
  var u8array = new Array(len);
  var numBytesWritten = stringToUTF8Array(stringy, u8array, 0, u8array.length);
  if (dontAddNull) u8array.length = numBytesWritten;
  return u8array;
};

var FS_fileDataToTypedArray = data => {
  if (typeof data === "string") {
    data = intArrayFromString(data, true);
  }
  if (!data.subarray) {
    data = new Uint8Array(data);
  }
  return data;
};

const S_IRUGO = 292;

const S_IWUGO = 146;

const S_IXUGO = 73;

var FS_getMode = (canRead, canWrite) => {
  var mode = 0;
  if (canRead) mode |= S_IRUGO | S_IXUGO;
  if (canWrite) mode |= S_IWUGO;
  return mode;
};

const O_APPEND = 1024;

const O_CREAT = 64;

const O_RDONLY = 0;

const O_RDWR = 2;

const O_TRUNC = 512;

const O_WRONLY = 1;

var FS_modeStringToFlags = str => {
  if (typeof str !== "string") return str;
  var flagModes = {
    "r": O_RDONLY,
    "r+": O_RDWR,
    "w": O_TRUNC | O_CREAT | O_WRONLY,
    "w+": O_TRUNC | O_CREAT | O_RDWR,
    "a": O_APPEND | O_CREAT | O_WRONLY,
    "a+": O_APPEND | O_CREAT | O_RDWR
  };
  var flags = flagModes[str];
  if (typeof flags === "undefined") {
    throw new Error(`Unknown file open mode: ${str}`);
  }
  return flags;
};

const MAP_PRIVATE = 2;

const SEEK_CUR = 1;

const SEEK_END = 2;

const S_IFDIR = 16384;

const S_IFLNK = 40960;

const S_IRWXUGO = 511;

var alignMemory = (size, alignment) => Math.ceil(size / alignment) * alignment;

/** @type {!Uint8Array} */ var HEAPU8;

var zeroMemory = (ptr, size) => HEAPU8.fill(0, ptr, ptr + size);

var mmapAlloc = size => {
  size = alignMemory(size, 65536);
  var ptr = _emscripten_builtin_memalign(65536, size);
  if (ptr) zeroMemory(ptr, size);
  return ptr;
};

var MEMFS = {
  ops_table: null,
  mount(mount) {
    return MEMFS.createNode(null, "/", S_IFDIR | S_IRWXUGO, 0);
  },
  createNode(parent, name, mode, dev = undefined) {
    if (FS.isBlkdev(mode) || FS.isFIFO(mode)) {
      // not supported
      throw new FS.ErrnoError(EPERM);
    }
    MEMFS.ops_table ||= {
      dir: {
        node: {
          getattr: MEMFS.node_ops.getattr,
          setattr: MEMFS.node_ops.setattr,
          lookup: MEMFS.node_ops.lookup,
          mknod: MEMFS.node_ops.mknod,
          rename: MEMFS.node_ops.rename,
          unlink: MEMFS.node_ops.unlink,
          rmdir: MEMFS.node_ops.rmdir,
          readdir: MEMFS.node_ops.readdir,
          symlink: MEMFS.node_ops.symlink
        },
        stream: {
          llseek: MEMFS.stream_ops.llseek
        }
      },
      file: {
        node: {
          getattr: MEMFS.node_ops.getattr,
          setattr: MEMFS.node_ops.setattr
        },
        stream: {
          llseek: MEMFS.stream_ops.llseek,
          read: MEMFS.stream_ops.read,
          write: MEMFS.stream_ops.write,
          mmap: MEMFS.stream_ops.mmap,
          msync: MEMFS.stream_ops.msync
        }
      },
      link: {
        node: {
          getattr: MEMFS.node_ops.getattr,
          setattr: MEMFS.node_ops.setattr,
          readlink: MEMFS.node_ops.readlink
        },
        stream: {}
      },
      chrdev: {
        node: {
          getattr: MEMFS.node_ops.getattr,
          setattr: MEMFS.node_ops.setattr
        },
        stream: FS.chrdev_stream_ops
      }
    };
    var node = FS.createNode(parent, name, mode, dev);
    if (FS.isDir(node.mode)) {
      node.node_ops = MEMFS.ops_table.dir.node;
      node.stream_ops = MEMFS.ops_table.dir.stream;
      node.contents = {};
    } else if (FS.isFile(node.mode)) {
      node.node_ops = MEMFS.ops_table.file.node;
      node.stream_ops = MEMFS.ops_table.file.stream;
      // The actual number of bytes used in the typed array, as opposed to
      // contents.length which gives the whole capacity.
      node.usedBytes = 0;
      // The byte data of the file is stored in a typed array.
      // Note: typed arrays are not resizable like normal JS arrays are, so
      // there is a small penalty involved for appending file writes that
      // continuously grow a file similar to std::vector capacity vs used.
      node.contents = MEMFS.emptyFileContents ??= new Uint8Array(0);
    } else if (FS.isLink(node.mode)) {
      node.node_ops = MEMFS.ops_table.link.node;
      node.stream_ops = MEMFS.ops_table.link.stream;
    } else if (FS.isChrdev(node.mode)) {
      node.node_ops = MEMFS.ops_table.chrdev.node;
      node.stream_ops = MEMFS.ops_table.chrdev.stream;
    }
    node.atime = node.mtime = node.ctime = Date.now();
    // add the new node to the parent
    if (parent) {
      parent.contents[name] = node;
      parent.atime = parent.mtime = parent.ctime = node.atime;
    }
    return node;
  },
  getFileDataAsTypedArray(node) {
    return node.contents.subarray(0, node.usedBytes);
  },
  expandFileStorage(node, newCapacity) {
    var prevCapacity = node.contents.length;
    if (prevCapacity >= newCapacity) return;
    // No need to expand, the storage was already large enough.
    // Don't expand strictly to the given requested limit if it's only a very
    // small increase, but instead geometrically grow capacity.
    // For small filesizes (<1MB), perform size*2 geometric increase, but for
    // large sizes, do a much more conservative size*1.125 increase to avoid
    // overshooting the allocation cap by a very large margin.
    const CAPACITY_DOUBLING_MAX = 1024 * 1024;
    newCapacity = Math.max(newCapacity, (prevCapacity * (prevCapacity < CAPACITY_DOUBLING_MAX ? 2 : 1.125)) >>> 0);
    if (prevCapacity) newCapacity = Math.max(newCapacity, 256);
    // At minimum allocate 256b for each file when expanding.
    var oldContents = MEMFS.getFileDataAsTypedArray(node);
    node.contents = new Uint8Array(newCapacity);
    // Allocate new storage.
    node.contents.set(oldContents);
  },
  resizeFileStorage(node, newSize) {
    if (node.usedBytes == newSize) return;
    var oldContents = node.contents;
    node.contents = new Uint8Array(newSize);
    // Allocate new storage.
    node.contents.set(oldContents.subarray(0, Math.min(newSize, node.usedBytes)));
    // Copy old data over to the new storage.
    node.usedBytes = newSize;
  },
  node_ops: {
    getattr(node) {
      var attr = {};
      // device numbers reuse inode numbers.
      attr.dev = FS.isChrdev(node.mode) ? node.id : 1;
      attr.ino = node.id;
      attr.mode = node.mode;
      attr.nlink = 1;
      attr.uid = 0;
      attr.gid = 0;
      attr.rdev = node.rdev;
      if (FS.isDir(node.mode)) {
        attr.size = 4096;
      } else if (FS.isFile(node.mode)) {
        attr.size = node.usedBytes;
      } else if (FS.isLink(node.mode)) {
        attr.size = node.link.length;
      } else {
        attr.size = 0;
      }
      attr.atime = new Date(node.atime);
      attr.mtime = new Date(node.mtime);
      attr.ctime = new Date(node.ctime);
      // NOTE: In our implementation, st_blocks = Math.ceil(st_size/st_blksize),
      //       but this is not required by the standard.
      attr.blksize = 4096;
      attr.blocks = Math.ceil(attr.size / attr.blksize);
      return attr;
    },
    setattr(node, attr) {
      for (const key of [ "mode", "atime", "mtime", "ctime" ]) {
        if (attr[key] != null) {
          node[key] = attr[key];
        }
      }
      if (attr.size !== undefined) {
        MEMFS.resizeFileStorage(node, attr.size);
      }
    },
    lookup(parent, name) {
      // This error may happen quite a bit. To avoid overhead we reuse it (and
      // suffer a lack of stack info).
      if (!MEMFS.doesNotExistError) {
        MEMFS.doesNotExistError = new FS.ErrnoError(ENOENT);
        /** @suppress {checkTypes} */ MEMFS.doesNotExistError.stack = "<generic error, no stack>";
      }
      throw MEMFS.doesNotExistError;
    },
    mknod(parent, name, mode, dev = undefined) {
      return MEMFS.createNode(parent, name, mode, dev);
    },
    rename(old_node, new_dir, new_name) {
      var new_node;
      try {
        new_node = FS.lookupNode(new_dir, new_name);
      } catch (e) {}
      if (new_node && FS.isDir(old_node.mode)) {
        // if we're overwriting a directory at new_name, make sure it's empty.
        for (var i in new_node.contents) {
          throw new FS.ErrnoError(ENOTEMPTY);
        }
      }
      // do the internal rewiring
      delete old_node.parent.contents[old_node.name];
      new_dir.contents[new_name] = old_node;
      old_node.name = new_name;
      new_dir.ctime = new_dir.mtime = old_node.parent.ctime = old_node.parent.mtime = Date.now();
    },
    unlink(parent, name) {
      delete parent.contents[name];
      parent.ctime = parent.mtime = Date.now();
    },
    rmdir(parent, name) {
      var node = FS.lookupNode(parent, name);
      for (var i in node.contents) {
        throw new FS.ErrnoError(ENOTEMPTY);
      }
      delete parent.contents[name];
      parent.ctime = parent.mtime = Date.now();
    },
    readdir(node) {
      return [ ".", "..", ...Object.keys(node.contents) ];
    },
    symlink(parent, newname, oldpath) {
      var node = MEMFS.createNode(parent, newname, S_IRWXUGO | S_IFLNK, 0);
      node.link = oldpath;
      return node;
    },
    readlink(node) {
      if (!FS.isLink(node.mode)) {
        throw new FS.ErrnoError(EINVAL);
      }
      return node.link;
    }
  },
  stream_ops: {
    read(stream, buffer, offset, length, position) {
      var contents = stream.node.contents;
      if (position >= stream.node.usedBytes) return 0;
      var size = Math.min(stream.node.usedBytes - position, length);
      buffer.set(contents.subarray(position, position + size), offset);
      return size;
    },
    write(stream, buffer, offset, length, position, canOwn) {
      // If the buffer is located in main memory (HEAP), and if
      // memory can grow, we can't hold on to references of the
      // memory buffer, as they may get invalidated. That means we
      // need to copy its contents.
      if (buffer.buffer === HEAP8.buffer) {
        canOwn = false;
      }
      if (!length) return 0;
      var node = stream.node;
      node.mtime = node.ctime = Date.now();
      if (canOwn) {
        node.contents = buffer.subarray(offset, offset + length);
        node.usedBytes = length;
      } else if (!node.usedBytes && !position) {
        // If this is a simple first write to an empty file, do a fast set since we don't need to care about old data.
        node.contents = buffer.slice(offset, offset + length);
        node.usedBytes = length;
      } else {
        MEMFS.expandFileStorage(node, position + length);
        // Use typed array write which is available.
        node.contents.set(buffer.subarray(offset, offset + length), position);
        node.usedBytes = Math.max(node.usedBytes, position + length);
      }
      return length;
    },
    llseek(stream, offset, whence) {
      var position = offset;
      if (whence === SEEK_CUR) {
        position += stream.position;
      } else if (whence === SEEK_END) {
        if (FS.isFile(stream.node.mode)) {
          position += stream.node.usedBytes;
        }
      }
      if (position < 0) {
        throw new FS.ErrnoError(EINVAL);
      }
      return position;
    },
    mmap(stream, length, position, prot, flags) {
      if (!FS.isFile(stream.node.mode)) {
        throw new FS.ErrnoError(ENODEV);
      }
      var ptr;
      var allocated;
      var contents = stream.node.contents;
      // Only make a new copy when MAP_PRIVATE is specified.
      if (!(flags & MAP_PRIVATE) && contents.buffer === HEAP8.buffer) {
        // We can't emulate MAP_SHARED when the file is not backed by the
        // buffer we're mapping to (e.g. the HEAP buffer).
        allocated = false;
        ptr = contents.byteOffset;
      } else {
        allocated = true;
        ptr = mmapAlloc(length);
        if (!ptr) {
          throw new FS.ErrnoError(ENOMEM);
        }
        if (contents) {
          // Try to avoid unnecessary slices.
          if (position > 0 || position + length < contents.length) {
            if (contents.subarray) {
              contents = contents.subarray(position, position + length);
            } else {
              contents = contents.slice(position, position + length);
            }
          }
          HEAP8.set(contents, ptr);
        }
      }
      return {
        ptr,
        allocated
      };
    },
    msync(stream, buffer, offset, length, mmapFlags) {
      MEMFS.stream_ops.write(stream, buffer, 0, length, offset, false);
      // should we check if bytesWritten and length are the same?
      return 0;
    }
  }
};

const NAME_MAX = 255;

const O_ACCMODE = 2097155;

const O_DIRECTORY = 65536;

const O_EXCL = 128;

const O_NOFOLLOW = 131072;

const POLLNVAL = 32;

const PROT_WRITE = 2;

const SEEK_SET = 0;

const SYMLOOP_MAX = 40;

const S_IALLUGO = 4095;

const S_IFBLK = 24576;

const S_IFCHR = 8192;

const S_IFIFO = 4096;

const S_IFMT = 61440;

const S_IFREG = 32768;

const S_IFSOCK = 49152;

const S_ISVTX = 512;

const B38400 = 15;

const CREAD = 128;

const CSIZE = 48;

const ECHO = 8;

const ECHOCTL = 512;

const ECHOE = 16;

const ECHOK = 32;

const ECHOKE = 2048;

const ENXIO = 60;

var FS_stdin_getChar_buffer = [];

var FS_stdin_getChar = () => {
  if (!FS_stdin_getChar_buffer.length) {
    var result = null;
    if (ENVIRONMENT_IS_NODE) {
      // we will read data by chunks of BUFSIZE
      var BUFSIZE = 256;
      var buf = Buffer.alloc(BUFSIZE);
      var bytesRead = 0;
      try {
        bytesRead = fs.readSync(process.stdin.fd, buf, 0, BUFSIZE);
      } catch (e) {
        // Cross-platform differences: on Windows, reading EOF throws an
        // exception, but on other OSes, reading EOF returns 0. Uniformize
        // behavior by treating the EOF exception to return 0.
        if (e.toString().includes("EOF")) bytesRead = 0; else throw e;
      }
      if (bytesRead > 0) {
        result = buf.toString("utf-8", 0, bytesRead);
      }
    } else if (globalThis.window?.prompt) {
      // Browser.
      result = window.prompt("Input: ");
      // returns null on cancel
      if (result !== null) {
        result += "\n";
      }
    } else {}
    if (!result) {
      return null;
    }
    FS_stdin_getChar_buffer = intArrayFromString(result, true);
  }
  return FS_stdin_getChar_buffer.shift();
};

const ICANON = 2;

const ICRNL = 256;

const IEXTEN = 32768;

const IMAXBEL = 8192;

const ISIG = 1;

const IUTF8 = 16384;

const IXON = 1024;

const ONLCR = 4;

const OPOST = 1;

var UTF8Decoder = new TextDecoder;

/**
   * heapOrArray is either a regular array, or a JavaScript typed array view.
   * @param {number} idx
   * @param {number=} maxBytesToRead
   * @param {boolean=} ignoreNul
   * @return {number}
   */ var findStringEnd = (heapOrArray, idx, maxBytesToRead, ignoreNul) => {
  var maxIdx = idx + maxBytesToRead;
  if (ignoreNul) return maxIdx;
  // TextDecoder needs to know the byte length in advance, it doesn't stop on
  // null terminator by itself.
  // As a tiny code save trick, compare idx against maxIdx using a negation,
  // so that maxBytesToRead=undefined/NaN means Infinity.
  while (heapOrArray[idx] && !(idx >= maxIdx)) ++idx;
  return idx;
};

/**
   * Given a pointer 'idx' to a null-terminated UTF8-encoded string in the given
   * array that contains uint8 values, returns a copy of that string as a
   * Javascript String object.
   * heapOrArray is either a regular array, or a JavaScript typed array view.
   * @param {number=} idx
   * @param {number=} maxBytesToRead
   * @param {boolean=} ignoreNul - If true, the function will not stop on a NUL character.
   * @return {string}
   */ var UTF8ArrayToString = (heapOrArray, idx = 0, maxBytesToRead, ignoreNul) => {
  var endPtr = findStringEnd(heapOrArray, idx, maxBytesToRead, ignoreNul);
  return UTF8Decoder.decode(heapOrArray.buffer ? heapOrArray.subarray(idx, endPtr) : new Uint8Array(heapOrArray.slice(idx, endPtr)));
};

var TTY = {
  ttys: [],
  init() {},
  shutdown() {},
  register(dev, ops) {
    TTY.ttys[dev] = {
      input: [],
      output: [],
      ops
    };
    FS.registerDevice(dev, TTY.stream_ops);
  },
  stream_ops: {
    open(stream) {
      var tty = TTY.ttys[stream.node.rdev];
      if (!tty) {
        throw new FS.ErrnoError(ENODEV);
      }
      stream.tty = tty;
      stream.seekable = false;
    },
    close(stream) {
      // flush any pending line data
      stream.tty.ops.fsync(stream.tty);
    },
    fsync(stream) {
      stream.tty.ops.fsync(stream.tty);
    },
    read(stream, buffer, offset, length, pos) {
      if (!stream.tty || !stream.tty.ops.get_char) {
        throw new FS.ErrnoError(ENXIO);
      }
      var bytesRead = 0;
      for (var i = 0; i < length; i++) {
        var result;
        try {
          result = stream.tty.ops.get_char(stream.tty);
        } catch (e) {
          throw new FS.ErrnoError(EIO);
        }
        if (result === undefined && !bytesRead) {
          throw new FS.ErrnoError(EAGAIN);
        }
        if (result === null || result === undefined) break;
        bytesRead++;
        buffer[offset + i] = result;
        // We currently only support canonical mode (ICANON), where
        // read(2) returns as soon as a line delimiter is read.
        if (result === 10) break;
      }
      if (bytesRead) {
        stream.node.atime = Date.now();
      }
      return bytesRead;
    },
    write(stream, buffer, offset, length, pos) {
      if (!stream.tty || !stream.tty.ops.put_char) {
        throw new FS.ErrnoError(ENXIO);
      }
      try {
        for (var i = 0; i < length; i++) {
          stream.tty.ops.put_char(stream.tty, buffer[offset + i]);
        }
      } catch (e) {
        throw new FS.ErrnoError(EIO);
      }
      if (length) {
        stream.node.mtime = stream.node.ctime = Date.now();
      }
      return i;
    }
  },
  default_tty_ops: {
    get_char(tty) {
      return FS_stdin_getChar();
    },
    put_char(tty, val) {
      if (val === null || val === 10) {
        out(UTF8ArrayToString(tty.output));
        tty.output = [];
      } else {
        if (val != 0) tty.output.push(val);
      }
    },
    fsync(tty) {
      if (tty.output?.length > 0) {
        out(UTF8ArrayToString(tty.output));
        tty.output = [];
      }
    },
    ioctl_tcgets(tty) {
      // typical setting
      return {
        c_iflag: ICRNL | IXON | IMAXBEL | IUTF8,
        c_oflag: OPOST | ONLCR,
        c_cflag: B38400 | CSIZE | CREAD,
        c_lflag: ISIG | ICANON | ECHO | ECHOE | ECHOK | ECHOCTL | ECHOKE | IEXTEN,
        c_cc: [ 3, 28, 127, 21, 4, 0, 1, 0, 17, 19, 26, 0, 18, 15, 23, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0 ]
      };
    },
    ioctl_tcsets(tty, optional_actions, data) {
      // currently just ignore
      return 0;
    },
    ioctl_tiocgwinsz(tty) {
      return [ 24, 80 ];
    }
  },
  default_tty1_ops: {
    put_char(tty, val) {
      if (val === null || val === 10) {
        err(UTF8ArrayToString(tty.output));
        tty.output = [];
      } else {
        if (val != 0) tty.output.push(val);
      }
    },
    fsync(tty) {
      if (tty.output?.length > 0) {
        err(UTF8ArrayToString(tty.output));
        tty.output = [];
      }
    }
  }
};

var initRandomFill = () => {
  // This block is not needed on v19+ since crypto.getRandomValues is builtin
  if (ENVIRONMENT_IS_NODE) {
    var nodeCrypto = require("node:crypto");
    return view => (nodeCrypto.randomFillSync(view), 0);
  }
  return view => (crypto.getRandomValues(view), 0);
};

var randomFill = view => (randomFill = initRandomFill())(view);

var FS = {
  root: null,
  mounts: [],
  devices: {},
  streams: [],
  nextInode: 1,
  nameTable: [],
  currentPath: "/",
  initialized: false,
  ignorePermissions: true,
  syncFSRequests: 0,
  ErrnoError: class {
    name="ErrnoError";
    // We set the `name` property to be able to identify `FS.ErrnoError`
    // - the `name` is a standard ECMA-262 property of error objects. Kind of good to have it anyway.
    // - when using PROXYFS, an error can come from an underlying FS
    // as different FS objects have their own FS.ErrnoError each,
    // the test `err instanceof FS.ErrnoError` won't detect an error coming from another filesystem, causing bugs.
    // we'll use the reliable test `err.name == "ErrnoError"` instead
    constructor(errno) {
      this.errno = errno;
    }
  },
  FSStream: class {
    shared={};
    get object() {
      return this.node;
    }
    set object(val) {
      this.node = val;
    }
    get isRead() {
      return (this.flags & O_ACCMODE) !== O_WRONLY;
    }
    get isWrite() {
      return (this.flags & O_ACCMODE) !== O_RDONLY;
    }
    get isAppend() {
      return (this.flags & O_APPEND);
    }
    get flags() {
      return this.shared.flags;
    }
    set flags(val) {
      this.shared.flags = val;
    }
    get position() {
      return this.shared.position;
    }
    set position(val) {
      this.shared.position = val;
    }
  },
  FSNode: class {
    node_ops={};
    stream_ops={};
    readMode=S_IRUGO | S_IXUGO;
    writeMode=S_IWUGO;
    mounted=null;
    constructor(parent, name, mode, rdev) {
      if (!parent) {
        parent = this;
      }
      this.parent = parent;
      this.mount = parent.mount;
      this.id = FS.nextInode++;
      this.name = name;
      this.mode = mode;
      this.rdev = rdev;
      this.atime = this.mtime = this.ctime = Date.now();
    }
    get read() {
      return (this.mode & this.readMode) === this.readMode;
    }
    set read(val) {
      val ? this.mode |= this.readMode : this.mode &= ~this.readMode;
    }
    get write() {
      return (this.mode & this.writeMode) === this.writeMode;
    }
    set write(val) {
      val ? this.mode |= this.writeMode : this.mode &= ~this.writeMode;
    }
    get isFolder() {
      return FS.isDir(this.mode);
    }
    get isDevice() {
      return FS.isChrdev(this.mode);
    }
    // The per-inode readiness wait-queue. The node carries a Set of listener
    // entries {cb}; producers (SOCKFS, PIPEFS) call notifyListeners on a
    // readiness transition, and poll()/epoll consume it. It lives on the node
    // (not the fd) so dup'd fds share one queue. Only nodes that derive real
    // readiness (sockets, pipes, and an epoll's own node) ever use this -
    // always-ready types (regular files, ttys) never register or notify.
    addListener(cb, exclusive = false) {
      var entry = {
        cb,
        exclusive
      };
      var listeners = (this.listeners ??= new Set);
      listeners.add(entry);
      return {
        listeners,
        entry
      };
    }
    notifyListeners(flags) {
      // Iterates the set without copying, which is safe ONLY under a
      // load-bearing contract that every internal listener must honour:
      //   1. A listener must not run user code synchronously (a poll waiter only
      //      resolves a Promise; an epoll registration only re-lists +
      //      re-notifies; the epoll callback only schedules a tick). User code
      //      runs on a later tick, never inside this loop.
      //   2. A listener may delete entries only from ITS OWN waiter, never from
      //      a sibling node's set that may be mid-iteration. (Deleting an entry
      //      of the set being iterated here is fine - a Set tolerates removal of
      //      a not-yet-visited entry mid-iteration; mutating a *different* node's
      //      set is fine because that set is not being iterated.)
      // Violating either gives silently skipped wakeups that are near-impossible
      // to reproduce. Any new producer/listener must preserve it.
      if (!this.listeners) return;
      // Fire every non-exclusive listener. Among EPOLLEXCLUSIVE registrations
      // (one fd watched by several epolls) wake only one, rotating round-robin
      // per node, to avoid a thundering herd. (Only epoll registrations are ever
      // exclusive; poll waiters and a node's own consumers are not.)
      var excl;
      for (var entry of this.listeners) {
        if (entry.exclusive) (excl ||= []).push(entry); else entry.cb(flags);
      }
      if (excl) {
        var i = (this.exclTurn || 0) % excl.length;
        this.exclTurn = i + 1;
        excl[i].cb(flags);
      }
    }
  },
  lookupPath(path, opts = {}) {
    if (!path) {
      throw new FS.ErrnoError(ENOENT);
    }
    opts.follow_mount ??= true;
    if (!PATH.isAbs(path)) {
      path = FS.cwd() + "/" + path;
    }
    // limit max consecutive symlinks to SYMLOOP_MAX.
    linkloop: for (var nlinks = 0; nlinks < SYMLOOP_MAX; nlinks++) {
      // split the absolute path
      var parts = path.split("/").filter(p => !!p);
      // start at the root
      var current = FS.root;
      var current_path = "/";
      for (var i = 0; i < parts.length; i++) {
        var islast = (i === parts.length - 1);
        if (islast && opts.parent) {
          // stop resolving
          break;
        }
        if (parts[i] === ".") {
          continue;
        }
        if (parts[i] === "..") {
          current_path = PATH.dirname(current_path);
          if (FS.isRoot(current)) {
            path = current_path + "/" + parts.slice(i + 1).join("/");
            // We're making progress here, don't let many consecutive ..'s
            // lead to ELOOP
            nlinks--;
            continue linkloop;
          } else {
            current = current.parent;
          }
          continue;
        }
        current_path = PATH.join2(current_path, parts[i]);
        try {
          current = FS.lookupNode(current, parts[i]);
        } catch (e) {
          // if noent_okay is true, suppress a ENOENT in the last component
          // and return an object with an undefined node. This is needed for
          // resolving symlinks in the path when creating a file.
          if ((e?.errno === ENOENT) && islast && opts.noent_okay) {
            return {
              path: current_path
            };
          }
          throw e;
        }
        // jump to the mount's root node if this is a mountpoint
        if (FS.isMountpoint(current) && (!islast || opts.follow_mount)) {
          current = current.mounted.root;
        }
        // by default, lookupPath will not follow a symlink if it is the final path component.
        // setting opts.follow = true will override this behavior.
        if (FS.isLink(current.mode) && (!islast || opts.follow)) {
          if (!current.node_ops.readlink) {
            throw new FS.ErrnoError(ENOSYS);
          }
          var link = current.node_ops.readlink(current);
          if (!PATH.isAbs(link)) {
            link = PATH.dirname(current_path) + "/" + link;
          }
          path = link + "/" + parts.slice(i + 1).join("/");
          continue linkloop;
        }
      }
      return {
        path: current_path,
        node: current
      };
    }
    throw new FS.ErrnoError(ELOOP);
  },
  getPath(node) {
    var path;
    while (true) {
      if (FS.isRoot(node)) {
        var mount = node.mount.mountpoint;
        if (!path) return mount;
        return mount[mount.length - 1] !== "/" ? `${mount}/${path}` : mount + path;
      }
      path = path ? `${node.name}/${path}` : node.name;
      node = node.parent;
    }
  },
  hashName(parentid, name) {
    var hash = 0;
    for (var i = 0; i < name.length; i++) {
      hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0;
    }
    return ((parentid + hash) >>> 0) % FS.nameTable.length;
  },
  hashAddNode(node) {
    var hash = FS.hashName(node.parent.id, node.name);
    node.name_next = FS.nameTable[hash];
    FS.nameTable[hash] = node;
  },
  hashRemoveNode(node) {
    var hash = FS.hashName(node.parent.id, node.name);
    if (FS.nameTable[hash] === node) {
      FS.nameTable[hash] = node.name_next;
    } else {
      var current = FS.nameTable[hash];
      while (current) {
        if (current.name_next === node) {
          current.name_next = node.name_next;
          break;
        }
        current = current.name_next;
      }
    }
  },
  lookupNode(parent, name) {
    var errCode = FS.mayLookup(parent);
    if (errCode) {
      throw new FS.ErrnoError(errCode);
    }
    var hash = FS.hashName(parent.id, name);
    for (var node = FS.nameTable[hash]; node; node = node.name_next) {
      var nodeName = node.name;
      if (node.parent.id === parent.id && nodeName === name) {
        return node;
      }
    }
    // if we failed to find it in the cache, call into the VFS
    return FS.lookup(parent, name);
  },
  createNode(parent, name, mode, rdev = undefined) {
    var node = new FS.FSNode(parent, name, mode, rdev);
    FS.hashAddNode(node);
    return node;
  },
  destroyNode(node) {
    FS.hashRemoveNode(node);
  },
  isRoot(node) {
    return node === node.parent;
  },
  isMountpoint(node) {
    return !!node.mounted;
  },
  isFile(mode) {
    return (mode & S_IFMT) === S_IFREG;
  },
  isDir(mode) {
    return (mode & S_IFMT) === S_IFDIR;
  },
  isLink(mode) {
    return (mode & S_IFMT) === S_IFLNK;
  },
  isChrdev(mode) {
    return (mode & S_IFMT) === S_IFCHR;
  },
  isBlkdev(mode) {
    return (mode & S_IFMT) === S_IFBLK;
  },
  isFIFO(mode) {
    return (mode & S_IFMT) === S_IFIFO;
  },
  isSocket(mode) {
    return (mode & S_IFSOCK) === S_IFSOCK;
  },
  flagsToPermissionString(flag) {
    var perms = [ "r", "w", "rw" ][flag & 3];
    if ((flag & O_TRUNC)) {
      perms += "w";
    }
    return perms;
  },
  nodePermissions(node, perms) {
    if (FS.ignorePermissions) {
      return 0;
    }
    // return 0 if any user, group or owner bits are set.
    if (perms.includes("r") && !(node.mode & S_IRUGO)) {
      return EACCES;
    }
    if (perms.includes("w") && !(node.mode & S_IWUGO)) {
      return EACCES;
    }
    if (perms.includes("x") && !(node.mode & S_IXUGO)) {
      return EACCES;
    }
    return 0;
  },
  mayLookup(dir) {
    if (!FS.isDir(dir.mode)) return ENOTDIR;
    var errCode = FS.nodePermissions(dir, "x");
    if (errCode) return errCode;
    if (!dir.node_ops.lookup) return EACCES;
    return 0;
  },
  mayCreate(dir, name) {
    if (!FS.isDir(dir.mode)) {
      return ENOTDIR;
    }
    try {
      var node = FS.lookupNode(dir, name);
      return EEXIST;
    } catch (e) {}
    return FS.nodePermissions(dir, "wx");
  },
  mayDelete(dir, name, isdir) {
    var node;
    try {
      node = FS.lookupNode(dir, name);
    } catch (e) {
      return e.errno;
    }
    var errCode = FS.nodePermissions(dir, "wx");
    if (errCode) {
      return errCode;
    }
    if (isdir) {
      if (!FS.isDir(node.mode)) {
        return ENOTDIR;
      }
      if (FS.isRoot(node) || FS.getPath(node) === FS.cwd()) {
        return EBUSY;
      }
    } else if (FS.isDir(node.mode)) {
      return EISDIR;
    }
    return 0;
  },
  mayOpen(node, flags) {
    if (!node) {
      return ENOENT;
    }
    if (FS.isLink(node.mode)) {
      return ELOOP;
    }
    var mode = FS.flagsToPermissionString(flags);
    if (FS.isDir(node.mode)) {
      // opening for write
      // TODO: check for O_SEARCH? (== search for dir only)
      if (mode !== "r" || (flags & (O_TRUNC | O_CREAT))) {
        return EISDIR;
      }
    }
    return FS.nodePermissions(node, mode);
  },
  checkOpExists(op, err) {
    if (!op) {
      throw new FS.ErrnoError(err);
    }
    return op;
  },
  nextfd() {
    for (var fd = 0; fd <= FS_MAX_OPEN_FDS; fd++) {
      if (!FS.streams[fd]) {
        return fd;
      }
    }
    throw new FS.ErrnoError(EMFILE);
  },
  getStreamChecked(fd) {
    var stream = FS.getStream(fd);
    if (!stream) {
      throw new FS.ErrnoError(EBADF);
    }
    return stream;
  },
  getStream: fd => FS.streams[fd],
  createStream(stream, fd = -1) {
    // clone it, so we can return an instance of FSStream
    stream = Object.assign(new FS.FSStream, stream);
    if (fd == -1) {
      fd = FS.nextfd();
    }
    stream.fd = fd;
    FS.streams[fd] = stream;
    return stream;
  },
  closeStream(fd) {
    FS.streams[fd] = null;
  },
  dupStream(origStream, fd = -1) {
    var stream = FS.createStream(origStream, fd);
    stream.stream_ops?.dup?.(stream);
    return stream;
  },
  doSetAttr(stream, node, attr) {
    var setattr = stream?.stream_ops.setattr;
    var arg = setattr ? stream : node;
    setattr ??= node.node_ops.setattr;
    FS.checkOpExists(setattr, EPERM);
    try {
      setattr(arg, attr);
    } catch (e) {
      if (e instanceof RangeError) {
        throw new FS.ErrnoError(EFBIG);
      }
      throw e;
    }
  },
  chrdev_stream_ops: {
    open(stream) {
      var device = FS.getDevice(stream.node.rdev);
      // override node's stream ops with the device's
      stream.stream_ops = device.stream_ops;
      // forward the open call
      stream.stream_ops.open?.(stream);
    },
    llseek() {
      throw new FS.ErrnoError(ESPIPE);
    }
  },
  major: dev => ((dev) >> 8),
  minor: dev => ((dev) & 255),
  makedev: (ma, mi) => ((ma) << 8 | (mi)),
  registerDevice(dev, ops) {
    FS.devices[dev] = {
      stream_ops: ops
    };
  },
  getDevice: dev => FS.devices[dev],
  getMounts(mount) {
    var mounts = [];
    var check = [ mount ];
    while (check.length) {
      var m = check.pop();
      mounts.push(m);
      check.push(...m.mounts);
    }
    return mounts;
  },
  syncfs(populate, callback) {
    if (typeof populate === "function") {
      callback = populate;
      populate = false;
    }
    FS.syncFSRequests++;
    if (FS.syncFSRequests > 1) {
      err(`warning: ${FS.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);
    }
    var mounts = FS.getMounts(FS.root.mount);
    var completed = 0;
    function doCallback(errCode) {
      FS.syncFSRequests--;
      return callback(errCode);
    }
    function done(errCode) {
      if (errCode) {
        if (!done.errored) {
          done.errored = true;
          return doCallback(errCode);
        }
        return;
      }
      if (++completed >= mounts.length) {
        doCallback(null);
      }
    }
    // sync all mounts
    for (var mount of mounts) {
      if (mount.type.syncfs) {
        mount.type.syncfs(mount, populate, done);
      } else {
        done(null);
      }
    }
  },
  mount(type, opts, mountpoint) {
    var root = mountpoint === "/";
    var pseudo = !mountpoint;
    var node;
    if (root && FS.root) {
      throw new FS.ErrnoError(EBUSY);
    } else if (!root && !pseudo) {
      var lookup = FS.lookupPath(mountpoint, {
        follow_mount: false
      });
      mountpoint = lookup.path;
      // use the absolute path
      node = lookup.node;
      if (FS.isMountpoint(node)) {
        throw new FS.ErrnoError(EBUSY);
      }
      if (!FS.isDir(node.mode)) {
        throw new FS.ErrnoError(ENOTDIR);
      }
    }
    var mount = {
      type,
      opts,
      mountpoint,
      mounts: []
    };
    // create a root node for the fs
    var mountRoot = type.mount(mount);
    mountRoot.mount = mount;
    mount.root = mountRoot;
    if (root) {
      FS.root = mountRoot;
    } else if (node) {
      // set as a mountpoint
      node.mounted = mount;
      // add the new mount to the current mount's children
      if (node.mount) {
        node.mount.mounts.push(mount);
      }
    }
    return mountRoot;
  },
  unmount(mountpoint) {
    var lookup = FS.lookupPath(mountpoint, {
      follow_mount: false
    });
    if (!FS.isMountpoint(lookup.node)) {
      throw new FS.ErrnoError(EINVAL);
    }
    // destroy the nodes for this mount, and all its child mounts
    var node = lookup.node;
    var mount = node.mounted;
    var mounts = FS.getMounts(mount);
    for (var [hash, current] of Object.entries(FS.nameTable)) {
      while (current) {
        var next = current.name_next;
        if (mounts.includes(current.mount)) {
          FS.destroyNode(current);
        }
        current = next;
      }
    }
    // no longer a mountpoint
    node.mounted = null;
    // remove this mount from the child mounts
    var idx = node.mount.mounts.indexOf(mount);
    node.mount.mounts.splice(idx, 1);
  },
  lookup(parent, name) {
    return parent.node_ops.lookup(parent, name);
  },
  mknod(path, mode, dev) {
    var lookup = FS.lookupPath(path, {
      parent: true
    });
    var parent = lookup.node;
    var name = PATH.basename(path);
    if (!name) {
      throw new FS.ErrnoError(EINVAL);
    }
    if (name === "." || name === "..") {
      throw new FS.ErrnoError(EEXIST);
    }
    var errCode = FS.mayCreate(parent, name);
    if (errCode) {
      throw new FS.ErrnoError(errCode);
    }
    if (!parent.node_ops.mknod) {
      throw new FS.ErrnoError(EPERM);
    }
    return parent.node_ops.mknod(parent, name, mode, dev);
  },
  statfs(path) {
    return FS.statfsNode(FS.lookupPath(path, {
      follow: true
    }).node);
  },
  statfsStream(stream) {
    // We keep a separate statfsStream function because noderawfs overrides
    // it. In noderawfs, stream.node is sometimes null. Instead, we need to
    // look at stream.path.
    return FS.statfsNode(stream.node);
  },
  statfsNode(node) {
    // NOTE: None of the defaults here are true. We're just returning safe and
    //       sane values. Currently nodefs and rawfs replace these defaults,
    //       other file systems leave them alone.
    var rtn = {
      bsize: 4096,
      frsize: 4096,
      blocks: 1e6,
      bfree: 5e5,
      bavail: 5e5,
      files: FS.nextInode,
      ffree: FS.nextInode - 1,
      fsid: 42,
      flags: 2,
      namelen: NAME_MAX
    };
    if (node.node_ops.statfs) {
      Object.assign(rtn, node.node_ops.statfs(node.mount.opts.root));
    }
    return rtn;
  },
  create(path, mode = S_IRUGO | S_IWUGO) {
    mode &= S_IALLUGO;
    mode |= S_IFREG;
    return FS.mknod(path, mode, 0);
  },
  mkdir(path, mode = S_IRWXUGO) {
    mode &= S_IRWXUGO | S_ISVTX;
    mode |= S_IFDIR;
    return FS.mknod(path, mode, 0);
  },
  mkdirTree(path, mode = S_IRWXUGO) {
    var dirs = path.split("/");
    var d = "";
    for (var dir of dirs) {
      if (!dir) continue;
      if (d || PATH.isAbs(path)) d += "/";
      d += dir;
      try {
        FS.mkdir(d, mode);
      } catch (e) {
        if (e.errno != EEXIST) throw e;
      }
    }
  },
  mkdev(path, mode, dev = undefined) {
    if (typeof dev === "undefined") {
      dev = mode;
      mode = S_IRUGO | S_IWUGO;
    }
    mode |= S_IFCHR;
    return FS.mknod(path, mode, dev);
  },
  symlink(oldpath, newpath) {
    if (!PATH_FS.resolve(oldpath)) {
      throw new FS.ErrnoError(ENOENT);
    }
    var lookup = FS.lookupPath(newpath, {
      parent: true
    });
    var parent = lookup.node;
    if (!parent) {
      throw new FS.ErrnoError(ENOENT);
    }
    var newname = PATH.basename(newpath);
    var errCode = FS.mayCreate(parent, newname);
    if (errCode) {
      throw new FS.ErrnoError(errCode);
    }
    if (!parent.node_ops.symlink) {
      throw new FS.ErrnoError(EPERM);
    }
    return parent.node_ops.symlink(parent, newname, oldpath);
  },
  link(oldpath, newpath, flags) {
    var lookup = FS.lookupPath(newpath, {
      parent: true
    });
    var parent = lookup.node;
    if (!parent) {
      throw new FS.ErrnoError(ENOENT);
    }
    var newname = PATH.basename(newpath);
    var errCode = FS.mayCreate(parent, newname);
    if (errCode) {
      throw new FS.ErrnoError(errCode);
    }
    // Hardlinks are only supported by filesystem backends that provide a
    // `link` node op (e.g. NODERAWFS backed by the host). NODEFS omits it:
    // a host hardlink cannot be confined to the mount root.
    if (!parent.node_ops.link) {
      throw new FS.ErrnoError(EMLINK);
    }
    return parent.node_ops.link(parent, newname, oldpath, flags);
  },
  rename(old_path, new_path) {
    var old_dirname = PATH.dirname(old_path);
    var new_dirname = PATH.dirname(new_path);
    var old_name = PATH.basename(old_path);
    var new_name = PATH.basename(new_path);
    // parents must exist
    var lookup, old_dir, new_dir;
    // let the errors from non existent directories percolate up
    lookup = FS.lookupPath(old_path, {
      parent: true
    });
    old_dir = lookup.node;
    lookup = FS.lookupPath(new_path, {
      parent: true
    });
    new_dir = lookup.node;
    if (!old_dir || !new_dir) throw new FS.ErrnoError(ENOENT);
    // need to be part of the same mount
    if (old_dir.mount !== new_dir.mount) {
      throw new FS.ErrnoError(EXDEV);
    }
    // source must exist
    var old_node = FS.lookupNode(old_dir, old_name);
    // old path should not be an ancestor of the new path
    var relative = PATH_FS.relative(old_path, new_dirname);
    if (relative.charAt(0) !== ".") {
      throw new FS.ErrnoError(EINVAL);
    }
    // new path should not be an ancestor of the old path
    relative = PATH_FS.relative(new_path, old_dirname);
    if (relative.charAt(0) !== ".") {
      throw new FS.ErrnoError(ENOTEMPTY);
    }
    // see if the new path already exists
    var new_node;
    try {
      new_node = FS.lookupNode(new_dir, new_name);
    } catch (e) {}
    // early out if nothing needs to change
    if (old_node === new_node) {
      return;
    }
    // we'll need to delete the old entry
    var isdir = FS.isDir(old_node.mode);
    var errCode = FS.mayDelete(old_dir, old_name, isdir);
    if (errCode) {
      throw new FS.ErrnoError(errCode);
    }
    // need delete permissions if we'll be overwriting.
    // need create permissions if new doesn't already exist.
    errCode = new_node ? FS.mayDelete(new_dir, new_name, isdir) : FS.mayCreate(new_dir, new_name);
    if (errCode) {
      throw new FS.ErrnoError(errCode);
    }
    if (!old_dir.node_ops.rename) {
      throw new FS.ErrnoError(EPERM);
    }
    if (FS.isMountpoint(old_node) || (new_node && FS.isMountpoint(new_node))) {
      throw new FS.ErrnoError(EBUSY);
    }
    // if we are going to change the parent, check write permissions
    if (new_dir !== old_dir) {
      errCode = FS.nodePermissions(old_dir, "w");
      if (errCode) {
        throw new FS.ErrnoError(errCode);
      }
    }
    // remove the node from the lookup hash
    FS.hashRemoveNode(old_node);
    // do the underlying fs rename
    try {
      old_dir.node_ops.rename(old_node, new_dir, new_name);
      // The replaced node is stale now. Evict it only after the rename
      // succeeded: backends like NODEFS report node.id as st_ino.
      if (new_node) {
        FS.hashRemoveNode(new_node);
      }
      // update old node (we do this here to avoid each backend
      // needing to)
      old_node.parent = new_dir;
    } catch (e) {
      throw e;
    } finally {
      // add the node back to the hash (in case node_ops.rename
      // changed its name)
      FS.hashAddNode(old_node);
    }
  },
  rmdir(path) {
    var lookup = FS.lookupPath(path, {
      parent: true
    });
    var parent = lookup.node;
    var name = PATH.basename(path);
    var node = FS.lookupNode(parent, name);
    var errCode = FS.mayDelete(parent, name, true);
    if (errCode) {
      throw new FS.ErrnoError(errCode);
    }
    if (!parent.node_ops.rmdir) {
      throw new FS.ErrnoError(EPERM);
    }
    if (FS.isMountpoint(node)) {
      throw new FS.ErrnoError(EBUSY);
    }
    parent.node_ops.rmdir(parent, name);
    FS.destroyNode(node);
  },
  readdir(path) {
    var lookup = FS.lookupPath(path, {
      follow: true
    });
    var node = lookup.node;
    var readdir = FS.checkOpExists(node.node_ops.readdir, ENOTDIR);
    return readdir(node);
  },
  unlink(path) {
    var lookup = FS.lookupPath(path, {
      parent: true
    });
    var parent = lookup.node;
    if (!parent) {
      throw new FS.ErrnoError(ENOENT);
    }
    var name = PATH.basename(path);
    var node = FS.lookupNode(parent, name);
    var errCode = FS.mayDelete(parent, name, false);
    if (errCode) {
      // According to POSIX, we should map EISDIR to EPERM, but
      // we instead do what Linux does (and we must, as we use
      // the musl linux libc).
      throw new FS.ErrnoError(errCode);
    }
    if (!parent.node_ops.unlink) {
      throw new FS.ErrnoError(EPERM);
    }
    if (FS.isMountpoint(node)) {
      throw new FS.ErrnoError(EBUSY);
    }
    parent.node_ops.unlink(parent, name);
    FS.destroyNode(node);
  },
  readlink(path) {
    var lookup = FS.lookupPath(path);
    var link = lookup.node;
    if (!link) {
      throw new FS.ErrnoError(ENOENT);
    }
    if (!link.node_ops.readlink) {
      throw new FS.ErrnoError(EINVAL);
    }
    return link.node_ops.readlink(link);
  },
  stat(path, dontFollow = false) {
    var lookup = FS.lookupPath(path, {
      follow: !dontFollow
    });
    var node = lookup.node;
    var getattr = FS.checkOpExists(node.node_ops.getattr, EPERM);
    return getattr(node);
  },
  fstat(fd) {
    var stream = FS.getStreamChecked(fd);
    var node = stream.node;
    var getattr = stream.stream_ops.getattr;
    var arg = getattr ? stream : node;
    getattr ??= node.node_ops.getattr;
    FS.checkOpExists(getattr, EPERM);
    return getattr(arg);
  },
  lstat(path) {
    return FS.stat(path, true);
  },
  doChmod(stream, node, mode, dontFollow = false) {
    FS.doSetAttr(stream, node, {
      mode: (mode & S_IALLUGO) | (node.mode & ~S_IALLUGO),
      ctime: Date.now(),
      dontFollow
    });
  },
  chmod(path, mode, dontFollow = false) {
    var node;
    if (typeof path === "string") {
      var lookup = FS.lookupPath(path, {
        follow: !dontFollow
      });
      node = lookup.node;
    } else {
      node = path;
    }
    FS.doChmod(null, node, mode, dontFollow);
  },
  lchmod(path, mode) {
    FS.chmod(path, mode, true);
  },
  fchmod(fd, mode) {
    var stream = FS.getStreamChecked(fd);
    FS.doChmod(stream, stream.node, mode, false);
  },
  doChown(stream, node, dontFollow = false) {
    FS.doSetAttr(stream, node, {
      timestamp: Date.now(),
      dontFollow
    });
  },
  chown(path, uid, gid, dontFollow = false) {
    var node;
    if (typeof path === "string") {
      var lookup = FS.lookupPath(path, {
        follow: !dontFollow
      });
      node = lookup.node;
    } else {
      node = path;
    }
    FS.doChown(null, node, dontFollow);
  },
  lchown(path, uid, gid) {
    FS.chown(path, uid, gid, true);
  },
  fchown(fd, uid, gid) {
    var stream = FS.getStreamChecked(fd);
    FS.doChown(stream, stream.node, false);
  },
  doTruncate(stream, node, len) {
    if (FS.isDir(node.mode)) {
      throw new FS.ErrnoError(EISDIR);
    }
    if (!FS.isFile(node.mode)) {
      throw new FS.ErrnoError(EINVAL);
    }
    var errCode = FS.nodePermissions(node, "w");
    if (errCode) {
      throw new FS.ErrnoError(errCode);
    }
    FS.doSetAttr(stream, node, {
      size: len,
      timestamp: Date.now()
    });
  },
  truncate(path, len) {
    if (len < 0) {
      throw new FS.ErrnoError(EINVAL);
    }
    var node;
    if (typeof path === "string") {
      var lookup = FS.lookupPath(path, {
        follow: true
      });
      node = lookup.node;
    } else {
      node = path;
    }
    FS.doTruncate(null, node, len);
  },
  ftruncate(fd, len) {
    var stream = FS.getStreamChecked(fd);
    if (len < 0 || (stream.flags & O_ACCMODE) === O_RDONLY) {
      throw new FS.ErrnoError(EINVAL);
    }
    FS.doTruncate(stream, stream.node, len);
  },
  utime(path, atime, mtime, dontFollow = false) {
    var lookup = FS.lookupPath(path, {
      follow: !dontFollow
    });
    FS.doSetAttr(null, lookup.node, {
      atime,
      mtime,
      dontFollow
    });
  },
  open(path, flags, mode = S_IRUGO | S_IWUGO) {
    if (path === "") {
      throw new FS.ErrnoError(ENOENT);
    }
    flags = FS_modeStringToFlags(flags);
    if ((flags & O_CREAT)) {
      mode = (mode & S_IALLUGO) | S_IFREG;
    } else {
      mode = 0;
    }
    var node;
    var isDirPath;
    if (typeof path === "object") {
      node = path;
    } else {
      isDirPath = path.endsWith("/");
      // noent_okay makes it so that if the final component of the path
      // doesn't exist, lookupPath returns `node: undefined`. `path` will be
      // updated to point to the target of all symlinks.
      ({node, path} = FS.lookupPath(path, {
        follow: !(flags & O_NOFOLLOW),
        noent_okay: true
      }));
    }
    // perhaps we need to create the node
    var created = false;
    if ((flags & O_CREAT)) {
      if (node) {
        // if O_CREAT and O_EXCL are set, error out if the node already exists
        if ((flags & O_EXCL)) {
          throw new FS.ErrnoError(EEXIST);
        }
      } else if (isDirPath) {
        throw new FS.ErrnoError(EISDIR);
      } else {
        // node doesn't exist, try to create it
        // Ignore the permission bits here to ensure we can `open` this new
        // file below. We use chmod below to apply the permissions once the
        // file is open.
        node = FS.mknod(path, mode | S_IRWXUGO, 0);
        created = true;
      }
    }
    if (!node) {
      throw new FS.ErrnoError(ENOENT);
    }
    // can't truncate a device
    if (FS.isChrdev(node.mode)) {
      flags &= ~O_TRUNC;
    }
    // if asked only for a directory, then this must be one
    if ((flags & O_DIRECTORY) && !FS.isDir(node.mode)) {
      throw new FS.ErrnoError(ENOTDIR);
    }
    // check permissions, if this is not a file we just created now (it is ok to
    // create and write to a file with read-only permissions; it is read-only
    // for later use)
    if (!created) {
      var errCode = FS.mayOpen(node, flags);
      if (errCode) {
        throw new FS.ErrnoError(errCode);
      }
    }
    // do truncation if necessary
    if ((flags & O_TRUNC) && !created) {
      FS.truncate(node, 0);
    }
    // we've already handled these, don't pass down to the underlying vfs
    flags &= ~(O_EXCL | O_TRUNC | O_NOFOLLOW);
    // register the stream with the filesystem
    var stream = FS.createStream({
      node,
      path: FS.getPath(node),
      // we want the absolute path to the node
      flags,
      seekable: true,
      position: 0,
      stream_ops: node.stream_ops,
      // used by the file family libc calls (fopen, fwrite, ferror, etc.)
      ungotten: [],
      error: false
    });
    // call the new stream's open function
    if (stream.stream_ops.open) {
      stream.stream_ops.open(stream);
    }
    if (created) {
      FS.chmod(node, mode & S_IRWXUGO);
    }
    return stream;
  },
  close(stream) {
    if (FS.isClosed(stream)) {
      throw new FS.ErrnoError(EBADF);
    }
    if (stream.getdents) stream.getdents = null;
    // free readdir state
    // The fd is going away: wake anything waiting on it (poll/epoll) with
    // POLLNVAL so a blocking wait unblocks and an epoll registration is evicted
    // on its next derive. Only sockets/pipes/epoll ever carry a wait-queue, so
    // for every other stream (incl. nodeless noderawfs stdio) this is a no-op.
    stream.node?.notifyListeners(POLLNVAL);
    try {
      if (stream.stream_ops.close) {
        stream.stream_ops.close(stream);
      }
    } catch (e) {
      throw e;
    } finally {
      FS.closeStream(stream.fd);
    }
    stream.fd = null;
  },
  isClosed(stream) {
    return stream.fd === null;
  },
  llseek(stream, offset, whence) {
    if (FS.isClosed(stream)) {
      throw new FS.ErrnoError(EBADF);
    }
    if (!stream.seekable || !stream.stream_ops.llseek) {
      throw new FS.ErrnoError(ESPIPE);
    }
    if (whence != SEEK_SET && whence != SEEK_CUR && whence != SEEK_END) {
      throw new FS.ErrnoError(EINVAL);
    }
    stream.position = stream.stream_ops.llseek(stream, offset, whence);
    stream.ungotten = [];
    return stream.position;
  },
  read(stream, buffer, offset, length, position = undefined) {
    if (length < 0 || position < 0) {
      throw new FS.ErrnoError(EINVAL);
    }
    if (FS.isClosed(stream)) {
      throw new FS.ErrnoError(EBADF);
    }
    if ((stream.flags & O_ACCMODE) === O_WRONLY) {
      throw new FS.ErrnoError(EBADF);
    }
    if (FS.isDir(stream.node.mode)) {
      throw new FS.ErrnoError(EISDIR);
    }
    if (!stream.stream_ops.read) {
      throw new FS.ErrnoError(EINVAL);
    }
    var seeking = typeof position !== "undefined";
    if (!seeking) {
      position = stream.position;
    } else if (!stream.seekable) {
      throw new FS.ErrnoError(ESPIPE);
    }
    var bytesRead = stream.stream_ops.read(stream, buffer, offset, length, position);
    if (!seeking) stream.position += bytesRead;
    return bytesRead;
  },
  write(stream, buffer, offset, length, position = undefined, canOwn = undefined) {
    if (length < 0 || position < 0) {
      throw new FS.ErrnoError(EINVAL);
    }
    if (FS.isClosed(stream)) {
      throw new FS.ErrnoError(EBADF);
    }
    if ((stream.flags & O_ACCMODE) === O_RDONLY) {
      throw new FS.ErrnoError(EBADF);
    }
    if (FS.isDir(stream.node.mode)) {
      throw new FS.ErrnoError(EISDIR);
    }
    if (!stream.stream_ops.write) {
      throw new FS.ErrnoError(EINVAL);
    }
    if (stream.seekable && stream.flags & O_APPEND) {
      // seek to the end before writing in append mode
      FS.llseek(stream, 0, SEEK_END);
    }
    var seeking = typeof position !== "undefined";
    if (!seeking) {
      position = stream.position;
    } else if (!stream.seekable) {
      throw new FS.ErrnoError(ESPIPE);
    }
    var bytesWritten = stream.stream_ops.write(stream, buffer, offset, length, position, canOwn);
    if (!seeking) stream.position += bytesWritten;
    return bytesWritten;
  },
  mmap(stream, length, position, prot, flags) {
    // User requests writing to file (prot & PROT_WRITE != 0).
    // Checking if we have permissions to write to the file unless
    // MAP_PRIVATE flag is set. According to POSIX spec it is possible
    // to write to file opened in read-only mode with MAP_PRIVATE flag,
    // as all modifications will be visible only in the memory of
    // the current process.
    if ((prot & PROT_WRITE) && !(flags & MAP_PRIVATE) && (stream.flags & O_ACCMODE) !== O_RDWR) {
      throw new FS.ErrnoError(EACCES);
    }
    if ((stream.flags & O_ACCMODE) === O_WRONLY) {
      throw new FS.ErrnoError(EACCES);
    }
    if (!stream.stream_ops.mmap) {
      throw new FS.ErrnoError(ENODEV);
    }
    if (!length) {
      throw new FS.ErrnoError(EINVAL);
    }
    return stream.stream_ops.mmap(stream, length, position, prot, flags);
  },
  msync(stream, buffer, offset, length, mmapFlags) {
    if (!stream.stream_ops.msync) {
      return 0;
    }
    return stream.stream_ops.msync(stream, buffer, offset, length, mmapFlags);
  },
  ioctl(stream, cmd, arg) {
    if (!stream.stream_ops.ioctl) {
      throw new FS.ErrnoError(ENOTTY);
    }
    return stream.stream_ops.ioctl(stream, cmd, arg);
  },
  readFile(path, opts = {}) {
    opts.flags ??= O_RDONLY;
    opts.encoding ??= "binary";
    if (opts.encoding !== "utf8" && opts.encoding !== "binary") {
      abort(`Invalid encoding type "${opts.encoding}"`);
    }
    var stream = FS.open(path, opts.flags);
    var stat = FS.stat(path);
    var length = stat.size;
    var buf = new Uint8Array(length);
    FS.read(stream, buf, 0, length, 0);
    if (opts.encoding === "utf8") {
      buf = UTF8ArrayToString(buf);
    }
    FS.close(stream);
    return buf;
  },
  writeFile(path, data, opts = {}) {
    opts.flags ??= O_TRUNC | O_CREAT | O_WRONLY;
    var stream = FS.open(path, opts.flags, opts.mode);
    data = FS_fileDataToTypedArray(data);
    FS.write(stream, data, 0, data.byteLength, undefined, opts.canOwn);
    FS.close(stream);
  },
  cwd: () => FS.currentPath,
  chdir(path) {
    var lookup = FS.lookupPath(path, {
      follow: true
    });
    if (lookup.node === null) {
      throw new FS.ErrnoError(ENOENT);
    }
    if (!FS.isDir(lookup.node.mode)) {
      throw new FS.ErrnoError(ENOTDIR);
    }
    var errCode = FS.nodePermissions(lookup.node, "x");
    if (errCode) {
      throw new FS.ErrnoError(errCode);
    }
    FS.currentPath = lookup.path;
  },
  createDefaultDirectories() {
    FS.mkdir("/tmp");
    FS.mkdir("/home");
    FS.mkdir("/home/web_user");
  },
  createDefaultDevices() {
    // create /dev
    FS.mkdir("/dev");
    // setup /dev/null
    FS.registerDevice(FS.makedev(1, 3), {
      read: () => 0,
      write: (stream, buffer, offset, length, pos) => length,
      llseek: () => 0
    });
    FS.mkdev("/dev/null", FS.makedev(1, 3));
    // setup /dev/tty and /dev/tty1
    // stderr needs to print output using err() rather than out()
    // so we register a second tty just for it.
    TTY.register(FS.makedev(5, 0), TTY.default_tty_ops);
    TTY.register(FS.makedev(6, 0), TTY.default_tty1_ops);
    FS.mkdev("/dev/tty", FS.makedev(5, 0));
    FS.mkdev("/dev/tty1", FS.makedev(6, 0));
    // setup /dev/[u]random
    // use a buffer to avoid overhead of individual crypto calls per byte
    var randomBuffer = new Uint8Array(1024), randomLeft = 0;
    var randomByte = () => {
      if (!randomLeft) {
        randomFill(randomBuffer);
        randomLeft = randomBuffer.byteLength;
      }
      return randomBuffer[--randomLeft];
    };
    FS.createDevice("/dev", "random", randomByte);
    FS.createDevice("/dev", "urandom", randomByte);
    // we're not going to emulate the actual shm device,
    // just create the tmp dirs that reside in it commonly
    FS.mkdir("/dev/shm");
    FS.mkdir("/dev/shm/tmp");
  },
  createSpecialDirectories() {
    // create /proc/self/fd which allows /proc/self/fd/6 => readlink gives the
    // name of the stream for fd 6 (see test_unistd_ttyname)
    FS.mkdir("/proc");
    var proc_self = FS.mkdir("/proc/self");
    FS.mkdir("/proc/self/fd");
    FS.mount({
      mount() {
        var node = FS.createNode(proc_self, "fd", S_IFDIR | S_IRWXUGO, S_IXUGO);
        node.stream_ops = {
          llseek: MEMFS.stream_ops.llseek
        };
        node.node_ops = {
          lookup(parent, name) {
            var fd = +name;
            var stream = FS.getStreamChecked(fd);
            var ret = {
              parent: null,
              mount: {
                mountpoint: "fake"
              },
              node_ops: {
                readlink: () => stream.path
              },
              id: fd + 1
            };
            ret.parent = ret;
            // make it look like a simple root node
            return ret;
          },
          readdir() {
            return Array.from(FS.streams.entries()).filter(([k, v]) => v).map(([k, v]) => k.toString());
          }
        };
        return node;
      }
    }, {}, "/proc/self/fd");
  },
  createStandardStreams(input, output, error) {
    // TODO deprecate the old functionality of a single
    // input / output callback and that utilizes FS.createDevice
    // and instead require a unique set of stream ops
    // by default, we symlink the standard streams to the
    // default tty devices. however, if the standard streams
    // have been overwritten we create a unique device for
    // them instead.
    if (input) {
      FS.createDevice("/dev", "stdin", input);
    } else {
      FS.symlink("/dev/tty", "/dev/stdin");
    }
    if (output) {
      FS.createDevice("/dev", "stdout", null, output);
    } else {
      FS.symlink("/dev/tty", "/dev/stdout");
    }
    if (error) {
      FS.createDevice("/dev", "stderr", null, error);
    } else {
      FS.symlink("/dev/tty1", "/dev/stderr");
    }
    // open default streams for the stdin, stdout and stderr devices
    var stdin = FS.open("/dev/stdin", O_RDONLY);
    var stdout = FS.open("/dev/stdout", O_WRONLY);
    var stderr = FS.open("/dev/stderr", O_WRONLY);
  },
  staticInit() {
    FS.nameTable.length = 4096;
    FS.mount(MEMFS, {}, "/");
    FS.createDefaultDirectories();
    FS.createDefaultDevices();
    FS.createSpecialDirectories();
  },
  init(input = undefined, output = undefined, error = undefined) {
    FS.initialized = true;
    // Allow Module.stdin etc. to provide defaults, if none explicitly passed to us here
    input ??= Module["stdin"];
    output ??= Module["stdout"];
    error ??= Module["stderr"];
    FS.createStandardStreams(input, output, error);
  },
  quit() {
    FS.initialized = false;
    // force-flush all streams, so we get musl std streams printed out
    // close all of our streams
    for (var stream of FS.streams) {
      if (stream) {
        FS.close(stream);
      }
    }
  },
  analyzePath(path, dontResolveLastLink = false) {
    // operate from within the context of the symlink's target
    try {
      var lookup = FS.lookupPath(path, {
        follow: !dontResolveLastLink
      });
      path = lookup.path;
    } catch (e) {}
    var ret = {
      isRoot: false,
      exists: false,
      error: 0,
      name: null,
      path: null,
      object: null,
      parentExists: false,
      parentPath: null,
      parentObject: null
    };
    try {
      var lookup = FS.lookupPath(path, {
        parent: true
      });
      ret.parentExists = true;
      ret.parentPath = lookup.path;
      ret.parentObject = lookup.node;
      ret.name = PATH.basename(path);
      lookup = FS.lookupPath(path, {
        follow: !dontResolveLastLink
      });
      ret.exists = true;
      ret.path = lookup.path;
      ret.object = lookup.node;
      ret.name = lookup.node.name;
      ret.isRoot = lookup.path === "/";
    } catch (e) {
      ret.error = e.errno;
    }
    return ret;
  },
  createPath(parent, path, canRead = undefined, canWrite = undefined) {
    parent = typeof parent === "string" ? parent : FS.getPath(parent);
    var parts = path.split("/").reverse();
    while (parts.length) {
      var part = parts.pop();
      if (!part) continue;
      var current = PATH.join2(parent, part);
      try {
        FS.mkdir(current);
      } catch (e) {
        if (e.errno != EEXIST) throw e;
      }
      parent = current;
    }
    return current;
  },
  createFile(parent, name, properties, canRead = undefined, canWrite = undefined) {
    var path = PATH.join2(typeof parent === "string" ? parent : FS.getPath(parent), name);
    var mode = FS_getMode(canRead, canWrite);
    return FS.create(path, mode);
  },
  createDataFile(parent, name, data = undefined, canRead = undefined, canWrite = undefined, canOwn = undefined) {
    var path = name;
    if (parent) {
      parent = typeof parent === "string" ? parent : FS.getPath(parent);
      path = name ? PATH.join2(parent, name) : parent;
    }
    var mode = FS_getMode(canRead, canWrite);
    var node = FS.create(path, mode);
    if (data) {
      data = FS_fileDataToTypedArray(data);
      // make sure we can write to the file
      FS.chmod(node, mode | S_IWUGO);
      var stream = FS.open(node, O_TRUNC | O_CREAT | O_WRONLY);
      FS.write(stream, data, 0, data.length, 0, canOwn);
      FS.close(stream);
      FS.chmod(node, mode);
    }
  },
  createDevice(parent, name, input = undefined, output = undefined) {
    var path = PATH.join2(typeof parent === "string" ? parent : FS.getPath(parent), name);
    var mode = FS_getMode(!!input, !!output);
    FS.createDevice.major ??= 64;
    var dev = FS.makedev(FS.createDevice.major++, 0);
    // Create a fake device that a set of stream ops to emulate
    // the old behavior.
    FS.registerDevice(dev, {
      open(stream) {
        stream.seekable = false;
      },
      close(stream) {
        // flush any pending line data
        if (output?.buffer?.length) {
          output(10);
        }
      },
      read(stream, buffer, offset, length, pos) {
        var bytesRead = 0;
        for (var i = 0; i < length; i++) {
          var result;
          try {
            result = input();
          } catch (e) {
            throw new FS.ErrnoError(EIO);
          }
          if (result === undefined && !bytesRead) {
            throw new FS.ErrnoError(EAGAIN);
          }
          if (result === null || result === undefined) break;
          bytesRead++;
          buffer[offset + i] = result;
        }
        if (bytesRead) {
          stream.node.atime = Date.now();
        }
        return bytesRead;
      },
      write(stream, buffer, offset, length, pos) {
        for (var i = 0; i < length; i++) {
          try {
            output(buffer[offset + i]);
          } catch (e) {
            throw new FS.ErrnoError(EIO);
          }
        }
        if (length) {
          stream.node.mtime = stream.node.ctime = Date.now();
        }
        return i;
      }
    });
    return FS.mkdev(path, mode, dev);
  },
  forceLoadFile(obj) {
    if (obj.isDevice || obj.isFolder || obj.link || obj.contents) return true;
    if (globalThis.XMLHttpRequest) {
      abort("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");
    } else {
      // Command-line.
      try {
        obj.contents = readBinary(obj.url);
      } catch (e) {
        throw new FS.ErrnoError(EIO);
      }
    }
  },
  createLazyFile(parent, name, url, canRead = undefined, canWrite = undefined) {
    // Lazy chunked Uint8Array (implements get and length from Uint8Array).
    // Actual getting is abstracted away for eventual reuse.
    class LazyUint8Array {
      lengthKnown=false;
      chunks=[];
      // Loaded chunks. Index is the chunk number
      get(idx) {
        if (idx > this.length - 1 || idx < 0) {
          return undefined;
        }
        var chunkOffset = idx % this.chunkSize;
        var chunkNum = (idx / this.chunkSize) | 0;
        return this.getter(chunkNum)[chunkOffset];
      }
      setDataGetter(getter) {
        this.getter = getter;
      }
      cacheLength() {
        // Find length
        var xhr = new XMLHttpRequest;
        xhr.open("HEAD", url, false);
        xhr.send(null);
        if (!(xhr.status >= 200 && xhr.status < 300 || xhr.status === 304)) abort(`Couldn't load ${url}. Status: ${xhr.status}`);
        var datalength = Number(xhr.getResponseHeader("Content-length"));
        var header;
        var hasByteServing = (header = xhr.getResponseHeader("Accept-Ranges")) && header === "bytes";
        var usesGzip = (header = xhr.getResponseHeader("Content-Encoding")) && header === "gzip";
        var chunkSize = 1024 * 1024;
        // Chunk size in bytes
        if (!hasByteServing) chunkSize = datalength;
        // Function to get a range from the remote URL.
        var doXHR = (from, to) => {
          if (from > to) abort(`invalid range (${from}, ${to}) or no bytes requested!`);
          if (to > datalength - 1) abort(`only ${datalength} bytes available! programmer error!`);
          // TODO: Use mozResponseArrayBuffer, responseStream, etc. if available.
          var xhr = new XMLHttpRequest;
          xhr.open("GET", url, false);
          if (datalength !== chunkSize) xhr.setRequestHeader("Range", `bytes=${from}-${to}`);
          // Some hints to the browser that we want binary data.
          xhr.responseType = "arraybuffer";
          if (xhr.overrideMimeType) {
            xhr.overrideMimeType("text/plain; charset=x-user-defined");
          }
          xhr.send(null);
          if (!(xhr.status >= 200 && xhr.status < 300 || xhr.status === 304)) abort(`Couldn't load ${url}. Status: ${xhr.status}`);
          if (xhr.response !== undefined) {
            return new Uint8Array(/** @type{Array<number>} */ (xhr.response || []));
          }
          return intArrayFromString(xhr.responseText ?? "", true);
        };
        var lazyArray = this;
        lazyArray.setDataGetter(chunkNum => {
          var start = chunkNum * chunkSize;
          var end = (chunkNum + 1) * chunkSize - 1;
          // including this byte
          end = Math.min(end, datalength - 1);
          // if datalength-1 is selected, this is the last block
          if (typeof lazyArray.chunks[chunkNum] === "undefined") {
            lazyArray.chunks[chunkNum] = doXHR(start, end);
          }
          if (typeof lazyArray.chunks[chunkNum] === "undefined") abort("doXHR failed!");
          return lazyArray.chunks[chunkNum];
        });
        if (usesGzip || !datalength) {
          // if the server uses gzip or doesn't supply the length, we have to download the whole file to get the (uncompressed) length
          chunkSize = datalength = 1;
          // this will force getter(0)/doXHR do download the whole file
          datalength = this.getter(0).length;
          chunkSize = datalength;
          out("LazyFiles on gzip forces download of the whole file when length is accessed");
        }
        this._length = datalength;
        this._chunkSize = chunkSize;
        this.lengthKnown = true;
      }
      get length() {
        if (!this.lengthKnown) {
          this.cacheLength();
        }
        return this._length;
      }
      get chunkSize() {
        if (!this.lengthKnown) {
          this.cacheLength();
        }
        return this._chunkSize;
      }
    }
    if (globalThis.XMLHttpRequest) {
      if (!ENVIRONMENT_IS_WORKER) abort("Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc");
      var lazyArray = new LazyUint8Array;
      var properties = {
        isDevice: false,
        contents: lazyArray
      };
    } else {
      var properties = {
        isDevice: false,
        url
      };
    }
    var node = FS.createFile(parent, name, properties, canRead, canWrite);
    // This is a total hack, but I want to get this lazy file code out of the
    // core of MEMFS. If we want to keep this lazy file concept I feel it should
    // be its own thin LAZYFS proxying calls to MEMFS.
    if (properties.contents) {
      node.contents = properties.contents;
    } else if (properties.url) {
      node.contents = null;
      node.url = properties.url;
    }
    // Add a function that defers querying the file size until it is asked the first time.
    Object.defineProperties(node, {
      usedBytes: {
        get: function() {
          return this.contents.length;
        }
      }
    });
    // override each stream op with one that tries to force load the lazy file first
    var stream_ops = {};
    for (const [key, fn] of Object.entries(node.stream_ops)) {
      stream_ops[key] = (...args) => {
        FS.forceLoadFile(node);
        return fn(...args);
      };
    }
    function writeChunks(stream, buffer, offset, length, position) {
      var contents = stream.node.contents;
      if (position >= contents.length) return 0;
      var size = Math.min(contents.length - position, length);
      if (contents.slice) {
        // normal array
        for (var i = 0; i < size; i++) {
          buffer[offset + i] = contents[position + i];
        }
      } else {
        for (var i = 0; i < size; i++) {
          // LazyUint8Array from sync binary XHR
          buffer[offset + i] = contents.get(position + i);
        }
      }
      return size;
    }
    // use a custom read function
    stream_ops.read = (stream, buffer, offset, length, position) => {
      FS.forceLoadFile(node);
      return writeChunks(stream, buffer, offset, length, position);
    };
    // use a custom mmap function
    stream_ops.mmap = (stream, length, position, prot, flags) => {
      FS.forceLoadFile(node);
      var ptr = mmapAlloc(length);
      if (!ptr) {
        throw new FS.ErrnoError(ENOMEM);
      }
      writeChunks(stream, HEAP8, ptr, length, position);
      return {
        ptr,
        allocated: true
      };
    };
    node.stream_ops = stream_ops;
    return node;
  }
};

const AT_FDCWD = -100;

var UTF8ToString_cache = {};

/**
   * Given a pointer 'ptr' to a null-terminated UTF8-encoded string in the
   * emscripten HEAP, returns a copy of that string as a Javascript String object.
   *
   * @param {number} ptr
   * @param {number=} maxBytesToRead - An optional length that specifies the
   *   maximum number of bytes to read. You can omit this parameter to scan the
   *   string until the first 0 byte. If maxBytesToRead is passed, and the string
   *   at [ptr, ptr+maxBytesToReadr[ contains a null byte in the middle, then the
   *   string will cut short at that byte index.
   * @param {boolean=} ignoreNul - If true, the function will not stop on a NUL character.
   * @return {string}
   */ var UTF8ToString = (ptr, maxBytesToRead, ignoreNul) => {
  // Only cache full string reads (when maxBytesToRead is omitted).
  // We use `== null` here since its shorter than `=== undefined`
  var useCache = maxBytesToRead == null && ptr >= 1024 && ptr < 1158272;
  if (useCache) {
    var rtn = UTF8ToString_cache[ptr];
    if (rtn != null) {
      return rtn;
    }
  }
  if (!ptr) return "";
  var end = findStringEnd(HEAPU8, ptr, maxBytesToRead, ignoreNul);
  var rtn = UTF8Decoder.decode(HEAPU8.subarray(ptr, end));
  if (useCache) {
    UTF8ToString_cache[ptr] = rtn;
  }
  return rtn;
};

var SYSCALLS = {
  currentUmask: 18,
  calculateAt(dirfd, path, allowEmpty = false) {
    if (PATH.isAbs(path)) {
      return path;
    }
    // relative path
    var dir;
    if (dirfd === AT_FDCWD) {
      dir = FS.cwd();
    } else {
      var dirstream = SYSCALLS.getStreamFromFD(dirfd);
      dir = dirstream.path;
    }
    if (path.length == 0) {
      if (!allowEmpty) {
        throw new FS.ErrnoError(ENOENT);
      }
      return dir;
    }
    return dir + "/" + path;
  },
  writeStat(buf, stat) {
    HEAPU32[((buf) >> 2)] = stat.dev;
    HEAPU32[(((buf) + (4)) >> 2)] = stat.mode;
    HEAPU32[(((buf) + (8)) >> 2)] = stat.nlink;
    HEAPU32[(((buf) + (12)) >> 2)] = stat.uid;
    HEAPU32[(((buf) + (16)) >> 2)] = stat.gid;
    HEAPU32[(((buf) + (20)) >> 2)] = stat.rdev;
    (tempI64 = [ stat.size >>> 0, (tempDouble = stat.size, (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
    HEAP32[(((buf) + (24)) >> 2)] = tempI64[0], HEAP32[(((buf) + (28)) >> 2)] = tempI64[1]);
    HEAP32[(((buf) + (32)) >> 2)] = 4096;
    HEAP32[(((buf) + (36)) >> 2)] = stat.blocks;
    var atime = stat.atime.getTime();
    var mtime = stat.mtime.getTime();
    var ctime = stat.ctime.getTime();
    (tempI64 = [ Math.floor(atime / 1e3) >>> 0, (tempDouble = Math.floor(atime / 1e3), 
    (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
    HEAP32[(((buf) + (40)) >> 2)] = tempI64[0], HEAP32[(((buf) + (44)) >> 2)] = tempI64[1]);
    HEAPU32[(((buf) + (48)) >> 2)] = (atime % 1e3) * 1e3 * 1e3;
    (tempI64 = [ Math.floor(mtime / 1e3) >>> 0, (tempDouble = Math.floor(mtime / 1e3), 
    (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
    HEAP32[(((buf) + (56)) >> 2)] = tempI64[0], HEAP32[(((buf) + (60)) >> 2)] = tempI64[1]);
    HEAPU32[(((buf) + (64)) >> 2)] = (mtime % 1e3) * 1e3 * 1e3;
    (tempI64 = [ Math.floor(ctime / 1e3) >>> 0, (tempDouble = Math.floor(ctime / 1e3), 
    (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
    HEAP32[(((buf) + (72)) >> 2)] = tempI64[0], HEAP32[(((buf) + (76)) >> 2)] = tempI64[1]);
    HEAPU32[(((buf) + (80)) >> 2)] = (ctime % 1e3) * 1e3 * 1e3;
    (tempI64 = [ stat.ino >>> 0, (tempDouble = stat.ino, (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
    HEAP32[(((buf) + (88)) >> 2)] = tempI64[0], HEAP32[(((buf) + (92)) >> 2)] = tempI64[1]);
    return 0;
  },
  writeStatFs(buf, stats) {
    HEAPU32[(((buf) + (4)) >> 2)] = stats.bsize;
    HEAPU32[(((buf) + (60)) >> 2)] = stats.bsize;
    (tempI64 = [ stats.blocks >>> 0, (tempDouble = stats.blocks, (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
    HEAP32[(((buf) + (8)) >> 2)] = tempI64[0], HEAP32[(((buf) + (12)) >> 2)] = tempI64[1]);
    (tempI64 = [ stats.bfree >>> 0, (tempDouble = stats.bfree, (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
    HEAP32[(((buf) + (16)) >> 2)] = tempI64[0], HEAP32[(((buf) + (20)) >> 2)] = tempI64[1]);
    (tempI64 = [ stats.bavail >>> 0, (tempDouble = stats.bavail, (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
    HEAP32[(((buf) + (24)) >> 2)] = tempI64[0], HEAP32[(((buf) + (28)) >> 2)] = tempI64[1]);
    (tempI64 = [ stats.files >>> 0, (tempDouble = stats.files, (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
    HEAP32[(((buf) + (32)) >> 2)] = tempI64[0], HEAP32[(((buf) + (36)) >> 2)] = tempI64[1]);
    (tempI64 = [ stats.ffree >>> 0, (tempDouble = stats.ffree, (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
    HEAP32[(((buf) + (40)) >> 2)] = tempI64[0], HEAP32[(((buf) + (44)) >> 2)] = tempI64[1]);
    HEAPU32[(((buf) + (48)) >> 2)] = stats.fsid;
    HEAPU32[(((buf) + (64)) >> 2)] = stats.flags;
    // ST_NOSUID
    HEAPU32[(((buf) + (56)) >> 2)] = stats.namelen;
  },
  doMsync(addr, stream, len, flags, offset) {
    if (!FS.isFile(stream.node.mode)) {
      throw new FS.ErrnoError(ENODEV);
    }
    if (flags & MAP_PRIVATE) {
      // MAP_PRIVATE calls need not to be synced back to underlying fs
      return 0;
    }
    var buffer = HEAPU8.subarray(addr, addr + len);
    FS.msync(stream, buffer, offset, len, flags);
  },
  getStreamFromFD(fd) {
    var stream = FS.getStreamChecked(fd);
    return stream;
  },
  varargs: undefined,
  getStr(ptr) {
    var ret = UTF8ToString(ptr);
    return ret;
  }
};

function ___syscall_dup(fd) {
  try {
    var old = SYSCALLS.getStreamFromFD(fd);
    return FS.dupStream(old).fd;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

const R_OK = 4;

const S_IRWXO = 7;

const W_OK = 2;

const X_OK = 1;

function ___syscall_faccessat(dirfd, path, amode, flags) {
  try {
    path = SYSCALLS.getStr(path);
    path = SYSCALLS.calculateAt(dirfd, path);
    if (amode & ~S_IRWXO) {
      // need a valid mode
      return -EINVAL;
    }
    var lookup = FS.lookupPath(path, {
      follow: true
    });
    var node = lookup.node;
    if (!node) {
      return -ENOENT;
    }
    var perms = "";
    if (amode & R_OK) perms += "r";
    if (amode & W_OK) perms += "w";
    if (amode & X_OK) perms += "x";
    if (perms && FS.nodePermissions(node, perms)) {
      return -EACCES;
    }
    return 0;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

const F_DUPFD = 0;

const F_GETFD = 1;

const F_GETFL = 3;

const F_GETLK = 12;

const F_SETFD = 2;

const F_SETFL = 4;

const F_SETLK = 13;

const F_SETLKW = 14;

const F_UNLCK = 2;

/** @type {!Int16Array} */ var HEAP16;

const O_ASYNC = 8192;

const O_DIRECT = 16384;

const O_NOATIME = 262144;

const O_NONBLOCK = 2048;

var syscallGetVarargI = () => {
  // the `+` prepended here is necessary to convince the JSCompiler that varargs is indeed a number.
  var ret = HEAP32[((+SYSCALLS.varargs) >> 2)];
  SYSCALLS.varargs += 4;
  return ret;
};

function ___syscall_fcntl64(fd, cmd, varargs) {
  SYSCALLS.varargs = varargs;
  try {
    var stream = SYSCALLS.getStreamFromFD(fd);
    switch (cmd) {
     case F_DUPFD:
      {
        var arg = syscallGetVarargI();
        if (arg < 0) {
          return -EINVAL;
        }
        while (FS.streams[arg]) {
          arg++;
        }
        var newStream;
        newStream = FS.dupStream(stream, arg);
        return newStream.fd;
      }

     case F_GETFD:
     case F_SETFD:
      return 0;

     // FD_CLOEXEC makes no sense for a single process.
      case F_GETFL:
      return stream.flags;

     case F_SETFL:
      {
        var arg = syscallGetVarargI();
        var mask = O_APPEND | O_ASYNC | O_DIRECT | O_NOATIME | O_NONBLOCK;
        stream.flags = (stream.flags & ~mask) | (arg & mask);
        return 0;
      }

     case F_GETLK:
      {
        var arg = syscallGetVarargP();
        var offset = 0;
        // We're always unlocked.
        HEAP16[(((arg) + (offset)) >> 1)] = F_UNLCK;
        return 0;
      }

     case F_SETLK:
     case F_SETLKW:
      // Pretend that the locking is successful. These are process-level locks,
      // and Emscripten programs are a single process. If we supported linking a
      // filesystem between programs, we'd need to do more here.
      // See https://github.com/emscripten-core/emscripten/issues/23697
      return 0;
    }
    return -EINVAL;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

function ___syscall_fstat64(fd, buf) {
  try {
    return SYSCALLS.writeStat(buf, FS.fstat(fd));
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

var convertI32PairToI53Checked = (lo, hi) => ((hi + 2097152) >>> 0 < 4194305 - !!lo) ? (lo >>> 0) + hi * 4294967296 : NaN;

function ___syscall_ftruncate64(fd, length_low, length_high) {
  var length = convertI32PairToI53Checked(length_low, length_high);
  try {
    if (isNaN(length)) return -EFBIG;
    FS.ftruncate(fd, length);
    return 0;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

const ERANGE = 68;

var stringToUTF8 = (str, outPtr, maxBytesToWrite) => stringToUTF8Array(str, HEAPU8, outPtr, maxBytesToWrite);

function ___syscall_getcwd(buf, size) {
  try {
    if (!size) return -EINVAL;
    var cwd = FS.cwd();
    var cwdLengthInBytes = lengthBytesUTF8(cwd) + 1;
    if (size < cwdLengthInBytes) return -ERANGE;
    stringToUTF8(cwd, buf, size);
    return cwdLengthInBytes;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

const DT_CHR = 2;

const DT_DIR = 4;

const DT_LNK = 10;

const DT_REG = 8;

function ___syscall_getdents64(fd, dirp, count) {
  try {
    var stream = SYSCALLS.getStreamFromFD(fd);
    stream.getdents ||= FS.readdir(stream.path);
    var struct_size = 280;
    var pos = 0;
    var off = FS.llseek(stream, 0, SEEK_CUR);
    var startIdx = Math.floor(off / struct_size);
    var endIdx = Math.min(stream.getdents.length, startIdx + Math.floor(count / struct_size));
    for (var idx = startIdx; idx < endIdx; idx++) {
      var id;
      var type;
      var name = stream.getdents[idx];
      if (name === ".") {
        id = stream.node.id;
        type = DT_DIR;
      } else if (name === "..") {
        var lookup = FS.lookupPath(stream.path, {
          parent: true
        });
        id = lookup.node.id;
        type = DT_DIR;
      } else {
        var child;
        try {
          child = FS.lookupNode(stream.node, name);
        } catch (e) {
          // If the entry is not a directory, file, or symlink, nodefs
          // lookupNode will raise EINVAL. Skip these and continue.
          if (e?.errno === EINVAL) {
            continue;
          }
          throw e;
        }
        id = child.id;
        type = FS.isChrdev(child.mode) ? DT_CHR : // character device.
        FS.isDir(child.mode) ? DT_DIR : // directory
        FS.isLink(child.mode) ? DT_LNK : // symbolic link.
        DT_REG;
      }
      (tempI64 = [ id >>> 0, (tempDouble = id, (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
      HEAP32[((dirp + pos) >> 2)] = tempI64[0], HEAP32[(((dirp + pos) + (4)) >> 2)] = tempI64[1]);
      (tempI64 = [ (idx + 1) * struct_size >>> 0, (tempDouble = (idx + 1) * struct_size, 
      (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
      HEAP32[(((dirp + pos) + (8)) >> 2)] = tempI64[0], HEAP32[(((dirp + pos) + (12)) >> 2)] = tempI64[1]);
      HEAP16[(((dirp + pos) + (16)) >> 1)] = 280;
      HEAP8[(dirp + pos) + (18)] = type;
      stringToUTF8(name, dirp + pos + 19, NAME_MAX + 1);
      pos += struct_size;
    }
    FS.llseek(stream, idx * struct_size, SEEK_SET);
    return pos;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

var ___syscall_getuid32 = () => 0;

const FIONBIO = 21537;

const FIONREAD = 21531;

const NCCS = 32;

const TCFLSH = 21515;

const TCGETA = 21509;

const TCGETS = 21505;

const TCSETA = 21510;

const TCSETAF = 21512;

const TCSETAW = 21511;

const TCSETS = 21506;

const TCSETSF = 21508;

const TCSETSW = 21507;

const TIOCGPGRP = 21519;

const TIOCGWINSZ = 21523;

const TIOCSPGRP = 21520;

const TIOCSWINSZ = 21524;

function ___syscall_ioctl(fd, op, varargs) {
  SYSCALLS.varargs = varargs;
  try {
    var stream = SYSCALLS.getStreamFromFD(fd);
    switch (op) {
     case TCGETA:
      {
        if (!stream.tty) return -ENOTTY;
        return 0;
      }

     case TCGETS:
      {
        if (!stream.tty) return -ENOTTY;
        if (stream.tty.ops.ioctl_tcgets) {
          var termios = stream.tty.ops.ioctl_tcgets(stream);
          var argp = syscallGetVarargP();
          HEAP32[((argp) >> 2)] = termios.c_iflag || 0;
          HEAP32[(((argp) + (4)) >> 2)] = termios.c_oflag || 0;
          HEAP32[(((argp) + (8)) >> 2)] = termios.c_cflag || 0;
          HEAP32[(((argp) + (12)) >> 2)] = termios.c_lflag || 0;
          for (var i = 0; i < NCCS; i++) {
            HEAP8[(argp + i) + (17)] = termios.c_cc[i] || 0;
          }
          return 0;
        }
        return 0;
      }

     case TCSETA:
     case TCSETAW:
     case TCSETAF:
      {
        if (!stream.tty) return -ENOTTY;
        return 0;
      }

     case TCSETS:
     case TCSETSW:
     case TCSETSF:
      {
        if (!stream.tty) return -ENOTTY;
        if (stream.tty.ops.ioctl_tcsets) {
          var argp = syscallGetVarargP();
          var c_iflag = HEAP32[((argp) >> 2)];
          var c_oflag = HEAP32[(((argp) + (4)) >> 2)];
          var c_cflag = HEAP32[(((argp) + (8)) >> 2)];
          var c_lflag = HEAP32[(((argp) + (12)) >> 2)];
          var c_cc = [];
          for (var i = 0; i < NCCS; i++) {
            c_cc.push(HEAP8[(argp + i) + (17)]);
          }
          return stream.tty.ops.ioctl_tcsets(stream.tty, op, {
            c_iflag,
            c_oflag,
            c_cflag,
            c_lflag,
            c_cc
          });
        }
        return 0;
      }

     case TIOCGPGRP:
      {
        if (!stream.tty) return -ENOTTY;
        var argp = syscallGetVarargP();
        HEAP32[((argp) >> 2)] = 0;
        return 0;
      }

     case TIOCSPGRP:
      {
        if (!stream.tty) return -ENOTTY;
        return -EINVAL;
      }

     case FIONBIO:
     case FIONREAD:
      {
        var argp = syscallGetVarargP();
        return FS.ioctl(stream, op, argp);
      }

     case TIOCGWINSZ:
      {
        // TODO: in theory we should write to the winsize struct that gets
        // passed in, but for now musl doesn't read anything on it
        if (!stream.tty) return -ENOTTY;
        if (stream.tty.ops.ioctl_tiocgwinsz) {
          var winsize = stream.tty.ops.ioctl_tiocgwinsz(stream.tty);
          var argp = syscallGetVarargP();
          HEAP16[((argp) >> 1)] = winsize[0];
          HEAP16[(((argp) + (2)) >> 1)] = winsize[1];
        }
        return 0;
      }

     case TIOCSWINSZ:
      {
        // TODO: technically, this ioctl call should change the window size.
        // but, since emscripten doesn't have any concept of a terminal window
        // yet, we'll just silently throw it away as we do TIOCGWINSZ
        if (!stream.tty) return -ENOTTY;
        return 0;
      }

     case TCFLSH:
      {
        if (!stream.tty) return -ENOTTY;
        return 0;
      }

     default:
      return -EINVAL;
    }
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

function ___syscall_lstat64(path, buf) {
  try {
    path = SYSCALLS.getStr(path);
    return SYSCALLS.writeStat(buf, FS.lstat(path));
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

function ___syscall_mkdirat(dirfd, path, mode) {
  try {
    path = SYSCALLS.getStr(path);
    path = SYSCALLS.calculateAt(dirfd, path);
    mode &= ~SYSCALLS.currentUmask;
    FS.mkdir(path, mode);
    return 0;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

const AT_EMPTY_PATH = 4096;

const AT_NO_AUTOMOUNT = 2048;

const AT_SYMLINK_NOFOLLOW = 256;

function ___syscall_newfstatat(dirfd, path, buf, flags) {
  try {
    path = SYSCALLS.getStr(path);
    var nofollow = flags & AT_SYMLINK_NOFOLLOW;
    var allowEmpty = flags & AT_EMPTY_PATH;
    flags = flags & (~(AT_SYMLINK_NOFOLLOW | AT_EMPTY_PATH | AT_NO_AUTOMOUNT));
    path = SYSCALLS.calculateAt(dirfd, path, allowEmpty);
    return SYSCALLS.writeStat(buf, nofollow ? FS.lstat(path) : FS.stat(path));
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

function ___syscall_openat(dirfd, path, flags, varargs) {
  SYSCALLS.varargs = varargs;
  try {
    path = SYSCALLS.getStr(path);
    path = SYSCALLS.calculateAt(dirfd, path);
    var mode = varargs ? syscallGetVarargI() : 0;
    if (flags & O_CREAT) {
      mode &= ~SYSCALLS.currentUmask;
    }
    return FS.open(path, flags, mode).fd;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

function ___syscall_readlinkat(dirfd, path, buf, bufsize) {
  try {
    path = SYSCALLS.getStr(path);
    path = SYSCALLS.calculateAt(dirfd, path);
    if (bufsize <= 0) return -EINVAL;
    var ret = FS.readlink(path);
    var len = Math.min(bufsize, lengthBytesUTF8(ret));
    var endChar = HEAP8[buf + len];
    stringToUTF8(ret, buf, bufsize + 1);
    // readlink is one of the rare functions that write out a C string, but does never append a null to the output buffer(!)
    // stringToUTF8() always appends a null byte, so restore the character under the null byte after the write.
    HEAP8[buf + len] = endChar;
    return len;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

function ___syscall_rmdir(path) {
  try {
    path = SYSCALLS.getStr(path);
    FS.rmdir(path);
    return 0;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

function ___syscall_stat64(path, buf) {
  try {
    path = SYSCALLS.getStr(path);
    return SYSCALLS.writeStat(buf, FS.stat(path));
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

const AT_REMOVEDIR = 512;

function ___syscall_unlinkat(dirfd, path, flags) {
  try {
    path = SYSCALLS.getStr(path);
    path = SYSCALLS.calculateAt(dirfd, path);
    if (!flags) {
      FS.unlink(path);
    } else if (flags === AT_REMOVEDIR) {
      FS.rmdir(path);
    } else {
      return -EINVAL;
    }
    return 0;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

const UTIME_NOW = 1073741823;

const UTIME_OMIT = 1073741822;

var readI53FromI64 = ptr => HEAPU32[((ptr) >> 2)] + HEAP32[(((ptr) + (4)) >> 2)] * 4294967296;

function ___syscall_utimensat(dirfd, path, times, flags) {
  try {
    var nofollow = flags & AT_SYMLINK_NOFOLLOW;
    path = SYSCALLS.getStr(path);
    path = SYSCALLS.calculateAt(dirfd, path, true);
    var now = Date.now(), atime, mtime;
    if (!times) {
      atime = now;
      mtime = now;
    } else {
      function readTimespec(ptr) {
        var tv_nsec = HEAP32[(((ptr) + (8)) >> 2)];
        if (tv_nsec == UTIME_NOW) {
          return now;
        }
        if (tv_nsec == UTIME_OMIT) {
          return null;
        }
        var tv_sec = readI53FromI64(ptr);
        return (tv_sec * 1e3) + Math.floor(tv_nsec / (1e3 * 1e3));
      }
      atime = readTimespec(times);
      mtime = readTimespec(times + 16);
    }
    // null here means UTIME_OMIT was passed. If both were set to UTIME_OMIT then
    // we can skip the call completely.
    if ((mtime ?? atime) !== null) {
      FS.utime(path, atime, mtime, nofollow);
    }
    return 0;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

var __abort_js = () => abort("");

var __embind_register_bigint = (typeID, name, size, minRange, maxRange) => {};

var AsciiToString_cache = {};

var AsciiToString = ptr => {
  var origPtr = ptr;
  var useCache = ptr >= 1024 && ptr < 1158272;
  if (useCache) {
    var rtn = AsciiToString_cache[origPtr];
    if (rtn != null) {
      return rtn;
    }
  }
  var str = "";
  while (1) {
    var ch = HEAPU8[ptr++];
    if (!ch) break;
    str += String.fromCharCode(ch);
  }
  if (useCache) {
    AsciiToString_cache[origPtr] = str;
  }
  return str;
};

var awaitingDependencies = {};

var registeredTypes = {};

class BindingError extends Error {
  constructor(message) {
    super(message);
    this.name = "BindingError";
  }
}

var throwBindingError = message => {
  throw new BindingError(message);
};

var typeDependencies = {};

/** @param {Object=} options */ function sharedRegisterType(typeID, registeredInstance, options = {}) {
  var name = registeredInstance.name;
  if (!typeID) {
    throwBindingError(`type "${name}" must have a positive integer typeid pointer`);
  }
  if (registeredTypes[typeID]) {
    if (options.ignoreDuplicateRegistrations) {
      return;
    } else {
      throwBindingError(`Cannot register type '${name}' twice`);
    }
  }
  registeredTypes[typeID] = registeredInstance;
  delete typeDependencies[typeID];
  if (awaitingDependencies[typeID]) {
    var callbacks = awaitingDependencies[typeID];
    delete awaitingDependencies[typeID];
    callbacks.forEach(cb => cb());
  }
}

/** @param {Object=} options */ function registerType(typeID, registeredInstance, options = {}) {
  return sharedRegisterType(typeID, registeredInstance, options);
}

/** @suppress {globalThis} */ var __embind_register_bool = (typeID, name, trueValue, falseValue) => {
  name = AsciiToString(name);
  registerType(typeID, {
    name,
    fromWireType: function(wt) {
      // ambiguous emscripten ABI: sometimes return values are
      // true or false, and sometimes integers (0 or 1)
      return !!wt;
    },
    toWireType: function(destructors, o) {
      return o ? trueValue : falseValue;
    },
    readValueFromPointer: function(pointer) {
      return this.fromWireType(HEAPU8[pointer]);
    }
  });
};

var emval_freelist = [];

var emval_handles = [ 0, 1, , 1, null, 1, true, 1, false, 1 ];

var Emval = {
  toValue: handle => {
    if (!handle) {
      throwBindingError(`Cannot use deleted val. handle = ${handle}`);
    }
    return emval_handles[handle];
  },
  toHandle: value => {
    switch (value) {
     case undefined:
      return 2;

     case null:
      return 4;

     case true:
      return 6;

     case false:
      return 8;

     default:
      {
        const handle = emval_freelist.pop() || emval_handles.length;
        emval_handles[handle] = value;
        emval_handles[handle + 1] = 1;
        return handle;
      }
    }
  }
};

/** @suppress {globalThis} */ function readPointer(pointer) {
  return this.fromWireType(HEAPU32[((pointer) >> 2)]);
}

const EMVAL_LAST_RESERVED_HANDLE = 9;

var __emval_decref = handle => {
  if (handle > EMVAL_LAST_RESERVED_HANDLE && 0 === --emval_handles[handle + 1]) {
    var value = emval_handles[handle];
    emval_handles[handle] = undefined;
    emval_freelist.push(handle);
  }
};

var EmValType = {
  name: "emscripten::val",
  fromWireType: handle => {
    var rv = Emval.toValue(handle);
    __emval_decref(handle);
    return rv;
  },
  toWireType: (destructors, value) => Emval.toHandle(value),
  readValueFromPointer: readPointer
};

var __embind_register_emval = typeID => registerType(typeID, EmValType);

/** @type {!Float32Array} */ var HEAPF32;

/** @type {!Float64Array} */ var HEAPF64;

var floatReadValueFromPointer = (name, width) => {
  switch (width) {
   case 4:
    return function(pointer) {
      return this.fromWireType(HEAPF32[((pointer) >> 2)]);
    };

   case 8:
    return function(pointer) {
      return this.fromWireType(HEAPF64[((pointer) >> 3)]);
    };

   default:
    throw new TypeError(`invalid float width (${width}): ${name}`);
  }
};

var __embind_register_float = (typeID, name, size) => {
  name = AsciiToString(name);
  registerType(typeID, {
    name,
    fromWireType: value => value,
    toWireType: (destructors, value) => value,
    readValueFromPointer: floatReadValueFromPointer(name, size)
  });
};

/** @type {!Uint16Array} */ var HEAPU16;

var integerReadValueFromPointer = (name, width, signed) => {
  // integers are quite common, so generate very specialized functions
  switch (width) {
   case 1:
    return signed ? pointer => HEAP8[pointer] : pointer => HEAPU8[pointer];

   case 2:
    return signed ? pointer => HEAP16[((pointer) >> 1)] : pointer => HEAPU16[((pointer) >> 1)];

   case 4:
    return signed ? pointer => HEAP32[((pointer) >> 2)] : pointer => HEAPU32[((pointer) >> 2)];

   default:
    throw new TypeError(`invalid integer width (${width}): ${name}`);
  }
};

/** @suppress {globalThis} */ var __embind_register_integer = (typeID, name, size, minRange, maxRange) => {
  name = AsciiToString(name);
  const isUnsignedType = minRange === 0;
  let fromWireType = value => value;
  if (isUnsignedType) {
    var bitshift = 32 - 8 * size;
    fromWireType = value => (value << bitshift) >>> bitshift;
    maxRange = fromWireType(maxRange);
  }
  registerType(typeID, {
    name,
    fromWireType,
    toWireType: (destructors, value) => value,
    readValueFromPointer: integerReadValueFromPointer(name, size, minRange !== 0)
  });
};

var __embind_register_memory_view = (typeID, dataTypeIndex, name) => {
  var typeMapping = [ Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array, Uint8ClampedArray ];
  var TA = typeMapping[dataTypeIndex];
  function decodeMemoryView(handle) {
    var size = HEAPU32[((handle) >> 2)];
    var data = HEAPU32[(((handle) + (4)) >> 2)];
    return new TA(HEAP8.buffer, data, size);
  }
  name = AsciiToString(name);
  registerType(typeID, {
    name,
    fromWireType: decodeMemoryView,
    readValueFromPointer: decodeMemoryView
  }, {
    ignoreDuplicateRegistrations: true
  });
};

var __embind_register_std_string = (typeID, name) => {
  name = AsciiToString(name);
  const stdStringIsUTF8 = true;
  registerType(typeID, {
    name,
    // For some method names we use string keys here since they are part of
    // the public/external API and/or used by the runtime-generated code.
    fromWireType(value) {
      var length = HEAPU32[((value) >> 2)];
      var payload = value + 4;
      var str;
      if (stdStringIsUTF8) {
        str = UTF8ToString(payload, length, true);
      } else {
        str = "";
        for (var i = 0; i < length; ++i) {
          str += String.fromCharCode(HEAPU8[payload + i]);
        }
      }
      _free(value);
      return str;
    },
    toWireType(destructors, value) {
      if (value instanceof ArrayBuffer) {
        value = new Uint8Array(value);
      }
      var length;
      var valueIsOfTypeString = (typeof value === "string");
      // We accept `string` or array views with single byte elements
      if (!(valueIsOfTypeString || (ArrayBuffer.isView(value) && value.BYTES_PER_ELEMENT == 1))) {
        throwBindingError("Cannot pass non-string to std::string");
      }
      if (stdStringIsUTF8 && valueIsOfTypeString) {
        length = lengthBytesUTF8(value);
      } else {
        length = value.length;
      }
      // assumes POINTER_SIZE alignment
      var base = _malloc(4 + length + 1);
      var ptr = base + 4;
      HEAPU32[((base) >> 2)] = length;
      if (valueIsOfTypeString) {
        if (stdStringIsUTF8) {
          stringToUTF8(value, ptr, length + 1);
        } else {
          for (var i = 0; i < length; ++i) {
            var charCode = value.charCodeAt(i);
            if (charCode > 255) {
              _free(base);
              throwBindingError("String has UTF-16 code units that do not fit in 8 bits");
            }
            HEAPU8[ptr + i] = charCode;
          }
        }
      } else {
        HEAPU8.set(value, ptr);
      }
      return base;
    },
    readValueFromPointer: readPointer
  });
};

var UTF16Decoder = new TextDecoder("utf-16le");

var UTF16ToString = (ptr, maxBytesToRead, ignoreNul) => {
  var idx = ((ptr) >> 1);
  var endIdx = findStringEnd(HEAPU16, idx, Math.floor(maxBytesToRead / 2), ignoreNul);
  return UTF16Decoder.decode(HEAPU16.subarray(idx, endIdx));
};

var UTF32ToString = (ptr, maxBytesToRead, ignoreNul) => {
  var str = "";
  var startIdx = ((ptr) >> 2);
  // If maxBytesToRead is not passed explicitly, it will be undefined, and this
  // will always evaluate to true. This saves on code size.
  for (var i = 0; !(i * 4 + 4 > maxBytesToRead); i++) {
    var utf32 = HEAPU32[startIdx + i];
    if (!utf32 && !ignoreNul) break;
    str += String.fromCodePoint(utf32);
  }
  return str;
};

var lengthBytesUTF16 = str => str.length * 2;

var lengthBytesUTF32 = str => {
  var len = 0;
  for (var i = 0; i < str.length; ++i) {
    var codePoint = str.codePointAt(i);
    // Gotcha: if codePoint is over 0xFFFF, it is represented as a surrogate pair in UTF-16.
    // We need to manually skip over the second code unit for correct iteration.
    if (codePoint > 65535) {
      i++;
    }
    len += 4;
  }
  return len;
};

var stringToUTF16 = (str, outPtr, maxBytesToWrite = 2147483647) => {
  if (maxBytesToWrite < 2) return 0;
  maxBytesToWrite -= 2;
  // Null terminator.
  var startPtr = outPtr;
  var numCharsToWrite = (maxBytesToWrite < str.length * 2) ? Math.floor(maxBytesToWrite / 2) : str.length;
  for (var i = 0; i < numCharsToWrite; ++i) {
    // charCodeAt returns a UTF-16 encoded code unit, so it can be directly written to the HEAP.
    var codeUnit = str.charCodeAt(i);
    // possibly a lead surrogate
    HEAP16[((outPtr) >> 1)] = codeUnit;
    outPtr += 2;
  }
  // Null-terminate the pointer to the HEAP.
  HEAP16[((outPtr) >> 1)] = 0;
  return outPtr - startPtr;
};

var stringToUTF32 = (str, outPtr, maxBytesToWrite = 2147483647) => {
  if (maxBytesToWrite < 4) return 0;
  var startPtr = outPtr;
  var endPtr = startPtr + maxBytesToWrite - 4;
  for (var i = 0; i < str.length; ++i) {
    var codePoint = str.codePointAt(i);
    // Gotcha: if codePoint is over 0xFFFF, it is represented as a surrogate pair in UTF-16.
    // We need to manually skip over the second code unit for correct iteration.
    if (codePoint > 65535) {
      i++;
    }
    HEAP32[((outPtr) >> 2)] = codePoint;
    outPtr += 4;
    if (outPtr + 4 > endPtr) break;
  }
  // Null-terminate the pointer to the HEAP.
  HEAP32[((outPtr) >> 2)] = 0;
  return outPtr - startPtr;
};

var __embind_register_std_wstring = (typeID, charSize, name) => {
  name = AsciiToString(name);
  var decodeString, encodeString, lengthBytesUTF;
  if (charSize === 2) {
    decodeString = UTF16ToString;
    encodeString = stringToUTF16;
    lengthBytesUTF = lengthBytesUTF16;
  } else {
    decodeString = UTF32ToString;
    encodeString = stringToUTF32;
    lengthBytesUTF = lengthBytesUTF32;
  }
  registerType(typeID, {
    name,
    fromWireType: value => {
      // Code mostly taken from _embind_register_std_string fromWireType
      var length = HEAPU32[((value) >> 2)];
      var str = decodeString(value + 4, length * charSize, true);
      _free(value);
      return str;
    },
    toWireType: (destructors, value) => {
      if (!(typeof value === "string")) {
        throwBindingError(`Cannot pass non-string to C++ string type ${name}`);
      }
      // assumes POINTER_SIZE alignment
      var length = lengthBytesUTF(value);
      var ptr = _malloc(4 + length + charSize);
      HEAPU32[((ptr) >> 2)] = length / charSize;
      encodeString(value, ptr + 4, length + charSize);
      return ptr;
    },
    readValueFromPointer: readPointer
  });
};

var __embind_register_void = (typeID, name) => {
  name = AsciiToString(name);
  registerType(typeID, {
    isVoid: true,
    // void return values can be optimized out sometimes
    name,
    fromWireType: () => undefined,
    // TODO: assert if anything else is given?
    toWireType: (destructors, o) => undefined
  });
};

var createNamedFunction = (name, func) => Object.defineProperty(func, "name", {
  value: name
});

var emval_methodCallers = [];

var emval_addMethodCaller = caller => {
  var id = emval_methodCallers.length;
  emval_methodCallers.push(caller);
  return id;
};

var emval_returnValue = (toReturnWire, destructorsRef, handle) => {
  var destructors = [];
  var result = toReturnWire(destructors, handle);
  if (destructors.length) {
    // void, primitives and any other types w/o destructors don't need to allocate a handle
    HEAPU32[((destructorsRef) >> 2)] = Emval.toHandle(destructors);
  }
  return result;
};

var emval_invokerFunctions = {
  "3t1": (toReturnWire, argFromPtr0) => (handle, methodName, destructorsRef, args) => {
    var a0 = argFromPtr0(args);
    return emval_returnValue(toReturnWire, destructorsRef, a0);
  }
};

var getTypeName = typeID => {
  var ptr = ___getTypeName(typeID);
  var rv = AsciiToString(ptr);
  _free(ptr);
  return rv;
};

var requireRegisteredType = (typeID, humanName) => {
  var impl = registeredTypes[typeID];
  if (undefined === impl) {
    throwBindingError(`${humanName} has unknown type ${getTypeName(typeID)}`);
  }
  return impl;
};

var emval_lookupTypes = (argCount, argTypes) => {
  var a = new Array(argCount);
  for (var i = 0; i < argCount; ++i) {
    a[i] = requireRegisteredType(HEAPU32[(((argTypes) + (i * 4)) >> 2)], `parameter ${i}`);
  }
  return a;
};

var readEmValFromPointer = pointer => Emval.toValue(HEAPU32[((pointer) >> 2)]);

var __emval_create_invoker = (argCount, argTypesPtr, kind) => {
  var [retType, ...argTypes] = emval_lookupTypes(argCount, argTypesPtr);
  // WireTypePack borrows `val` handles without incref, so read EmValType
  // without decref. std::optional uses EmValOptionalType (a distinct object)
  // and still decrefs via readPointer.
  var argFromPtr = argTypes.map(type => type == EmValType ? readEmValFromPointer : type.readValueFromPointer.bind(type));
  argCount--;
  // remove the extracted return type
  var signature = `${kind}${retType.isVoid ? "f" : "t"}${argCount}`;
  var invokerFactory = emval_invokerFunctions[signature];
  var closureArgs = retType.isVoid ? argFromPtr : [ retType.toWireType.bind(retType), ...argFromPtr ];
  var invokerFunction = invokerFactory(...closureArgs);
  var functionName = `methodCaller<(${argTypes.map(t => t.name)}) => ${retType.name}>`;
  return emval_addMethodCaller(createNamedFunction(functionName, invokerFunction));
};

var emval_symbols = {};

var getStringOrSymbol = address => {
  var symbol = emval_symbols[address];
  if (symbol === undefined) {
    return AsciiToString(address);
  }
  return symbol;
};

var __emval_get_global = name => {
  if (!name) {
    return Emval.toHandle(globalThis);
  }
  name = getStringOrSymbol(name);
  return Emval.toHandle(globalThis[name]);
};

var __emval_get_property = (handle, key) => {
  handle = Emval.toValue(handle);
  key = Emval.toValue(key);
  return Emval.toHandle(handle[key]);
};

var __emval_incref = handle => {
  if (handle > EMVAL_LAST_RESERVED_HANDLE) {
    emval_handles[handle + 1] += 1;
  }
};

var __emval_instanceof = (object, constructor) => {
  object = Emval.toValue(object);
  constructor = Emval.toValue(constructor);
  return object instanceof constructor;
};

var __emval_invoke = (caller, handle, methodName, destructorsRef, args) => emval_methodCallers[caller](handle, methodName, destructorsRef, args);

var __emval_new_cstring = v => Emval.toHandle(getStringOrSymbol(v));

var runDestructors = destructors => {
  while (destructors.length) {
    var ptr = destructors.pop();
    var del = destructors.pop();
    del(ptr);
  }
};

var __emval_run_destructors = handle => {
  var destructors = Emval.toValue(handle);
  runDestructors(destructors);
  __emval_decref(handle);
};

var __emval_set_property = (handle, key, value) => {
  handle = Emval.toValue(handle);
  key = Emval.toValue(key);
  value = Emval.toValue(value);
  handle[key] = value;
};

var __emval_typeof = handle => {
  handle = Emval.toValue(handle);
  return Emval.toHandle(typeof handle);
};

function __gmtime_js(time_low, time_high, tmPtr) {
  var time = convertI32PairToI53Checked(time_low, time_high);
  var date = new Date(time * 1e3);
  if (isNaN(date.getTime())) {
    return 1;
  }
  HEAP32[((tmPtr) >> 2)] = date.getUTCSeconds();
  HEAP32[(((tmPtr) + (4)) >> 2)] = date.getUTCMinutes();
  HEAP32[(((tmPtr) + (8)) >> 2)] = date.getUTCHours();
  HEAP32[(((tmPtr) + (12)) >> 2)] = date.getUTCDate();
  HEAP32[(((tmPtr) + (16)) >> 2)] = date.getUTCMonth();
  HEAP32[(((tmPtr) + (20)) >> 2)] = date.getUTCFullYear() - 1900;
  HEAP32[(((tmPtr) + (24)) >> 2)] = date.getUTCDay();
  var start = Date.UTC(date.getUTCFullYear(), 0, 1, 0, 0, 0, 0);
  var yday = ((date.getTime() - start) / (1e3 * 60 * 60 * 24)) | 0;
  HEAP32[(((tmPtr) + (28)) >> 2)] = yday;
  return 0;
}

var MONTH_DAYS_LEAP_CUMULATIVE = [ 0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335 ];

var MONTH_DAYS_REGULAR_CUMULATIVE = [ 0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334 ];

var isLeapYear = year => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

var ydayFromDate = date => {
  var leap = isLeapYear(date.getFullYear());
  var monthDaysCumulative = (leap ? MONTH_DAYS_LEAP_CUMULATIVE : MONTH_DAYS_REGULAR_CUMULATIVE);
  var yday = monthDaysCumulative[date.getMonth()] + date.getDate() - 1;
  // -1 since it's days since Jan 1
  return yday;
};

function __localtime_js(time_low, time_high, tmPtr) {
  var time = convertI32PairToI53Checked(time_low, time_high);
  var date = new Date(time * 1e3);
  if (isNaN(date.getTime())) {
    return 1;
  }
  HEAP32[((tmPtr) >> 2)] = date.getSeconds();
  HEAP32[(((tmPtr) + (4)) >> 2)] = date.getMinutes();
  HEAP32[(((tmPtr) + (8)) >> 2)] = date.getHours();
  HEAP32[(((tmPtr) + (12)) >> 2)] = date.getDate();
  HEAP32[(((tmPtr) + (16)) >> 2)] = date.getMonth();
  HEAP32[(((tmPtr) + (20)) >> 2)] = date.getFullYear() - 1900;
  HEAP32[(((tmPtr) + (24)) >> 2)] = date.getDay();
  var yday = ydayFromDate(date) | 0;
  HEAP32[(((tmPtr) + (28)) >> 2)] = yday;
  HEAP32[(((tmPtr) + (36)) >> 2)] = -(date.getTimezoneOffset() * 60);
  // Attention: DST is in December in South, and some regions don't have DST at all.
  var start = new Date(date.getFullYear(), 0, 1);
  var summerOffset = new Date(date.getFullYear(), 6, 1).getTimezoneOffset();
  var winterOffset = start.getTimezoneOffset();
  var dst = (summerOffset != winterOffset && date.getTimezoneOffset() == Math.min(winterOffset, summerOffset)) | 0;
  HEAP32[(((tmPtr) + (32)) >> 2)] = dst;
  return 0;
}

var setTempRet0 = val => __emscripten_tempret_set(val);

function __mktime_js(tmPtr) {
  var ret = ((() => {
    var date = new Date(HEAP32[(((tmPtr) + (20)) >> 2)] + 1900, HEAP32[(((tmPtr) + (16)) >> 2)], HEAP32[(((tmPtr) + (12)) >> 2)], HEAP32[(((tmPtr) + (8)) >> 2)], HEAP32[(((tmPtr) + (4)) >> 2)], HEAP32[((tmPtr) >> 2)], 0);
    if (isNaN(date.getTime())) {
      return -1;
    }
    // There's an ambiguous hour when the time goes back; the tm_isdst field is
    // used to disambiguate it.  Date() basically guesses, so we fix it up if it
    // guessed wrong, or fill in tm_isdst with the guess if it's -1.
    var dst = HEAP32[(((tmPtr) + (32)) >> 2)];
    var guessedOffset = date.getTimezoneOffset();
    var start = new Date(date.getFullYear(), 0, 1);
    var summerOffset = new Date(date.getFullYear(), 6, 1).getTimezoneOffset();
    var winterOffset = start.getTimezoneOffset();
    var dstOffset = Math.min(winterOffset, summerOffset);
    // DST is in December in South
    if (dst < 0) {
      // Attention: some regions don't have DST at all.
      dst = Number(summerOffset != winterOffset && dstOffset == guessedOffset);
    } else if ((dst > 0) != (dstOffset == guessedOffset)) {
      var nonDstOffset = Math.max(winterOffset, summerOffset);
      var trueOffset = dst > 0 ? dstOffset : nonDstOffset;
      // Don't try setMinutes(date.getMinutes() + ...) -- it's messed up.
      date.setTime(date.getTime() + (trueOffset - guessedOffset) * 6e4);
      if (isNaN(date.getTime())) {
        return -1;
      }
    }
    HEAP32[(((tmPtr) + (32)) >> 2)] = dst;
    HEAP32[(((tmPtr) + (24)) >> 2)] = date.getDay();
    var yday = ydayFromDate(date) | 0;
    HEAP32[(((tmPtr) + (28)) >> 2)] = yday;
    // To match expected behavior, update fields from date
    HEAP32[((tmPtr) >> 2)] = date.getSeconds();
    HEAP32[(((tmPtr) + (4)) >> 2)] = date.getMinutes();
    HEAP32[(((tmPtr) + (8)) >> 2)] = date.getHours();
    HEAP32[(((tmPtr) + (12)) >> 2)] = date.getDate();
    HEAP32[(((tmPtr) + (16)) >> 2)] = date.getMonth();
    HEAP32[(((tmPtr) + (20)) >> 2)] = date.getYear();
    // Return time in seconds
    return date.getTime() / 1e3;
  }))();
  return (setTempRet0((tempDouble = ret, (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0)), 
  ret >>> 0);
}

function __mmap_js(len, prot, flags, fd, offset_low, offset_high, allocated, addr) {
  var offset = convertI32PairToI53Checked(offset_low, offset_high);
  try {
    var stream = SYSCALLS.getStreamFromFD(fd);
    var res = FS.mmap(stream, len, offset, prot, flags);
    var ptr = res.ptr;
    HEAP32[((allocated) >> 2)] = res.allocated;
    HEAPU32[((addr) >> 2)] = ptr;
    return 0;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

function __munmap_js(addr, len, prot, flags, fd, offset_low, offset_high) {
  var offset = convertI32PairToI53Checked(offset_low, offset_high);
  try {
    var stream = SYSCALLS.getStreamFromFD(fd);
    if (prot & PROT_WRITE) {
      SYSCALLS.doMsync(addr, stream, len, flags, offset);
    }
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return -e.errno;
  }
}

const TZNAME_MAX = 16;

var __tzset_js = (timezone, daylight, std_name, dst_name) => {
  // TODO: Use (malleable) environment variables instead of system settings.
  var currentYear = (new Date).getFullYear();
  var winter = new Date(currentYear, 0, 1);
  var summer = new Date(currentYear, 6, 1);
  var winterOffset = winter.getTimezoneOffset();
  var summerOffset = summer.getTimezoneOffset();
  // Local standard timezone offset. Local standard time is not adjusted for
  // daylight savings.  This code uses the fact that getTimezoneOffset returns
  // a greater value during Standard Time versus Daylight Saving Time (DST).
  // Thus it determines the expected output during Standard Time, and it
  // compares whether the output of the given date the same (Standard) or less
  // (DST).
  var stdTimezoneOffset = Math.max(winterOffset, summerOffset);
  // timezone is specified as seconds west of UTC ("The external variable
  // `timezone` shall be set to the difference, in seconds, between
  // Coordinated Universal Time (UTC) and local standard time."), the same
  // as returned by stdTimezoneOffset.
  // See http://pubs.opengroup.org/onlinepubs/009695399/functions/tzset.html
  HEAPU32[((timezone) >> 2)] = stdTimezoneOffset * 60;
  HEAP32[((daylight) >> 2)] = Number(winterOffset != summerOffset);
  var extractZone = timezoneOffset => {
    // Why inverse sign?
    // Read here https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getTimezoneOffset
    var sign = timezoneOffset >= 0 ? "-" : "+";
    var absOffset = Math.abs(timezoneOffset);
    var hours = String(Math.floor(absOffset / 60)).padStart(2, "0");
    var minutes = String(absOffset % 60).padStart(2, "0");
    return `UTC${sign}${hours}${minutes}`;
  };
  var winterName = extractZone(winterOffset);
  var summerName = extractZone(summerOffset);
  if (summerOffset < winterOffset) {
    // Northern hemisphere
    stringToUTF8(winterName, std_name, TZNAME_MAX + 1);
    stringToUTF8(summerName, dst_name, TZNAME_MAX + 1);
  } else {
    stringToUTF8(winterName, dst_name, TZNAME_MAX + 1);
    stringToUTF8(summerName, std_name, TZNAME_MAX + 1);
  }
};

const __WASI_CLOCKID_REALTIME = 0;

const __WASI_CLOCKID_THREAD_CPUTIME_ID = 3;

var checkWasiClock = clock_id => clock_id >= __WASI_CLOCKID_REALTIME && clock_id <= __WASI_CLOCKID_THREAD_CPUTIME_ID;

const nowIsMonotonic = 1;

var _emscripten_date_now = () => Date.now();

var _emscripten_get_now = () => performance.now();

function _clock_time_get(clk_id, ignored_precision_low, ignored_precision_high, ptime) {
  var ignored_precision = convertI32PairToI53Checked(ignored_precision_low, ignored_precision_high);
  if (!checkWasiClock(clk_id)) {
    return EINVAL;
  }
  var now;
  // all wasi clocks but realtime are monotonic
  if (clk_id === __WASI_CLOCKID_REALTIME) {
    now = _emscripten_date_now();
  } else if (nowIsMonotonic) {
    now = _emscripten_get_now();
  } else {
    return ENOSYS;
  }
  // "now" is in ms, and wasi times are in ns.
  var nsec = Math.round(now * 1e6);
  (tempI64 = [ nsec >>> 0, (tempDouble = nsec, (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
  HEAP32[((ptime) >> 2)] = tempI64[0], HEAP32[(((ptime) + (4)) >> 2)] = tempI64[1]);
  return 0;
}

var readEmAsmArgsArray = [];

var readEmAsmArgs = (sigPtr, buf) => {
  readEmAsmArgsArray.length = 0;
  var ch;
  // Most arguments are i32s, so shift the buffer pointer so it is a plain
  // index into HEAP32.
  while (ch = HEAPU8[sigPtr++]) {
    // Floats are always passed as doubles, so all types except for 'i'
    // are 8 bytes and require alignment.
    var wide = (ch != 105);
    wide &= (ch != 112);
    buf += wide && (buf % 8) ? 4 : 0;
    readEmAsmArgsArray.push(// Special case for pointers under wasm64 or CAN_ADDRESS_2GB mode.
    ch == 112 ? HEAPU32[((buf) >> 2)] : ch == 105 ? HEAP32[((buf) >> 2)] : HEAPF64[((buf) >> 3)]);
    buf += wide ? 8 : 4;
  }
  return readEmAsmArgsArray;
};

var runEmAsmFunction = (code, sigPtr, argbuf) => {
  var args = readEmAsmArgs(sigPtr, argbuf);
  return ASM_CONSTS[code](...args);
};

var _emscripten_asm_const_int = (code, sigPtr, argbuf) => runEmAsmFunction(code, sigPtr, argbuf);

var _emscripten_asm_const_ptr = (code, sigPtr, argbuf) => runEmAsmFunction(code, sigPtr, argbuf);

var _emscripten_errn = (str, len) => err(UTF8ToString(str, len));

var getHeapMax = () => // Stay one Wasm page short of 4GB: while e.g. Chrome is able to allocate
// full 4GB Wasm memories, the size will wrap back to 0 bytes in Wasm side
// for any code that deals with heap sizes, which would require special
// casing all heap size related code to treat 0 specially.
2147483648;

var _emscripten_get_heap_max = () => getHeapMax();

var _emscripten_has_asyncify = () => 0;

var _emscripten_outn = (str, len) => out(UTF8ToString(str, len));

var UNWIND_CACHE = {};

var stringToNewUTF8 = str => {
  var size = lengthBytesUTF8(str) + 1;
  var ret = _malloc(size);
  if (ret) stringToUTF8(str, ret, size);
  return ret;
};

/** @returns {number} */ var convertFrameToPC = frame => {
  var match;
  if (match = /\bwasm-function\[\d+\]:(0x[0-9a-f]+)/.exec(frame)) {
    // Wasm engines give the binary offset directly, so we use that as return address
    return +match[1];
  } else if (match = /:(\d+):\d+(?:\)|$)/.exec(frame)) {
    // If we are in js, we can use the js line number as the "return address".
    // This should work for wasm2js.  We tag the high bit to distinguish this
    // from wasm addresses.
    return 2147483648 | +match[1];
  }
  // return 0 if we can't find any
  return 0;
};

var jsStackTrace = () => (new Error).stack.toString();

var saveInUnwindCache = callstack => {
  for (var line of callstack) {
    var pc = convertFrameToPC(line);
    if (pc) {
      UNWIND_CACHE[pc] = line;
    }
  }
};

var _emscripten_stack_snapshot = () => {
  var callstack = jsStackTrace().split("\n");
  if (callstack[0] == "Error") {
    callstack.shift();
  }
  saveInUnwindCache(callstack);
  // Caches the stack snapshot so that emscripten_stack_unwind_buffer() can
  // unwind from this spot.
  UNWIND_CACHE.last_addr = convertFrameToPC(callstack[3]);
  UNWIND_CACHE.last_stack = callstack;
  return UNWIND_CACHE.last_addr;
};

var _emscripten_pc_get_function = pc => {
  var frame = UNWIND_CACHE[pc];
  if (!frame) return 0;
  var name;
  var match;
  // First try to match foo.wasm.sym files explcitly. e.g.
  //   at test_return_address.wasm.main (wasm://wasm/test_return_address.wasm-0012cc2a:wasm-function[26]:0x9f3
  // Then match JS symbols which don't include that module name:
  //   at invokeEntryPoint (.../test_return_address.js:1500:42)
  // Finally match firefox format:
  //   Object._main@http://server.com:4324:12'
  if (match = /^\s+at .*\.wasm\.(.*) \(.*\)$/.exec(frame)) {
    name = match[1];
  } else if (match = /^\s+at (.*) \(.*\)$/.exec(frame)) {
    name = match[1];
  } else if (match = /^(.+?)@/.exec(frame)) {
    name = match[1];
  } else {
    return 0;
  }
  _free(_emscripten_pc_get_function.ret ?? 0);
  _emscripten_pc_get_function.ret = stringToNewUTF8(name);
  return _emscripten_pc_get_function.ret;
};

var growMemory = size => {
  var oldHeapSize = wasmMemory.buffer.byteLength;
  var pages = ((size - oldHeapSize + 65535) / 65536) | 0;
  try {
    // round size grow request up to wasm page size (fixed 64KB per spec)
    wasmMemory.grow(pages);
    // .grow() takes a delta compared to the previous size
    updateMemoryViews();
    return 1;
  } catch (e) {}
};

var _emscripten_resize_heap = requestedSize => {
  var oldSize = HEAPU8.length;
  // With CAN_ADDRESS_2GB or MEMORY64, pointers are already unsigned.
  requestedSize >>>= 0;
  // With multithreaded builds, races can happen (another thread might increase the size
  // in between), so return a failure, and let the caller retry.
  // Memory resize rules:
  // 1.  Always increase heap size to at least the requested size, rounded up
  //     to next page multiple.
  // 2a. If MEMORY_GROWTH_LINEAR_STEP == -1, excessively resize the heap
  //     geometrically: increase the heap size according to
  //     MEMORY_GROWTH_GEOMETRIC_STEP factor (default +20%), At most
  //     overreserve by MEMORY_GROWTH_GEOMETRIC_CAP bytes (default 96MB).
  // 2b. If MEMORY_GROWTH_LINEAR_STEP != -1, excessively resize the heap
  //     linearly: increase the heap size by at least
  //     MEMORY_GROWTH_LINEAR_STEP bytes.
  // 3.  Max size for the heap is capped at 2048MB-WASM_PAGE_SIZE, or by
  //     MAXIMUM_MEMORY, or by ASAN limit, depending on which is smallest
  // 4.  If we were unable to allocate as much memory, it may be due to
  //     over-eager decision to excessively reserve due to (3) above.
  //     Hence if an allocation fails, cut down on the amount of excess
  //     growth, in an attempt to succeed to perform a smaller allocation.
  // A limit is set for how much we can grow. We should not exceed that
  // (the wasm binary specifies it, so if we tried, we'd fail anyhow).
  var maxHeapSize = getHeapMax();
  if (requestedSize > maxHeapSize) {
    return false;
  }
  // Loop through potential heap size increases. If we attempt a too eager
  // reservation that fails, cut down on the attempted size and reserve a
  // smaller bump instead. (max 3 times, chosen somewhat arbitrarily)
  for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
    var overGrownHeapSize = oldSize * (1 + .2 / cutDown);
    // ensure geometric growth
    // but limit overreserving (default to capping at +96MB overgrowth at most)
    overGrownHeapSize = Math.min(overGrownHeapSize, requestedSize + 100663296);
    var newSize = Math.min(maxHeapSize, alignMemory(Math.max(requestedSize, overGrownHeapSize), 65536));
    var replacement = growMemory(newSize);
    if (replacement) {
      return true;
    }
  }
  return false;
};

var _emscripten_stack_unwind_buffer = (addr, buffer, count) => {
  var stack;
  if (UNWIND_CACHE.last_addr == addr) {
    stack = UNWIND_CACHE.last_stack;
  } else {
    stack = jsStackTrace().split("\n");
    if (stack[0] == "Error") {
      stack.shift();
    }
    saveInUnwindCache(stack);
  }
  var offset = 3;
  while (stack[offset] && convertFrameToPC(stack[offset]) != addr) {
    ++offset;
  }
  for (var i = 0; i < count && stack[i + offset]; ++i) {
    HEAPU32[(((buffer) + (i * 4)) >> 2)] = convertFrameToPC(stack[i + offset]);
  }
  return i;
};

const GL_ARRAY_BUFFER = 34962;

const GL_ARRAY_BUFFER_BINDING = 34964;

const GL_DYNAMIC_DRAW = 35048;

const GL_ELEMENT_ARRAY_BUFFER = 34963;

const GL_ELEMENT_ARRAY_BUFFER_BINDING = 34965;

const GL_INVALID_OPERATION = 1282;

const GL_MAX_TEMP_BUFFER_SIZE = 2097152;

const GL_MAX_VERTEX_ATTRIBS = 34921;

const GL_NUM_TEMP_VERTEX_BUFFERS_PER_SIZE = 64;

const GL_STATIC_DRAW = 35044;

var GLctx;

var getEmscriptenSupportedExtensions = ctx => {
  // Restrict the list of advertised extensions to those that we actually
  // support.
  var supportedExtensions = [ // WebGL 1 extensions
  "ANGLE_instanced_arrays", "EXT_blend_minmax", "EXT_disjoint_timer_query", "EXT_frag_depth", "EXT_shader_texture_lod", "EXT_sRGB", "OES_element_index_uint", "OES_fbo_render_mipmap", "OES_standard_derivatives", "OES_texture_float", "OES_texture_half_float", "OES_texture_half_float_linear", "OES_vertex_array_object", "WEBGL_color_buffer_float", "WEBGL_depth_texture", "WEBGL_draw_buffers", // WebGL 2 extensions
  "EXT_color_buffer_float", "EXT_conservative_depth", "EXT_disjoint_timer_query_webgl2", "EXT_render_snorm", "EXT_texture_norm16", "NV_shader_noperspective_interpolation", "OES_sample_variables", "OES_shader_multisample_interpolation", "WEBGL_clip_cull_distance", "WEBGL_draw_instanced_base_vertex_base_instance", "WEBGL_multi_draw_instanced_base_vertex_base_instance", "WEBGL_render_shared_exponent", "WEBGL_stencil_texturing", // WebGL 1 and WebGL 2 extensions
  "EXT_clip_control", "EXT_color_buffer_half_float", "EXT_depth_clamp", "EXT_float_blend", "EXT_polygon_offset_clamp", "EXT_texture_compression_bptc", "EXT_texture_compression_rgtc", "EXT_texture_filter_anisotropic", "EXT_texture_mirror_clamp_to_edge", "KHR_parallel_shader_compile", "OES_texture_float_linear", "WEBGL_blend_func_extended", "WEBGL_compressed_texture_astc", "WEBGL_compressed_texture_etc", "WEBGL_compressed_texture_etc1", "WEBGL_compressed_texture_pvrtc", "WEBGL_compressed_texture_s3tc", "WEBGL_compressed_texture_s3tc_srgb", "WEBGL_debug_renderer_info", "WEBGL_debug_shaders", "WEBGL_lose_context", "WEBGL_multi_draw", "WEBGL_polygon_mode" ];
  // .getSupportedExtensions() can return null if context is lost, so coerce to empty array.
  return ctx.getSupportedExtensions()?.filter(ext => supportedExtensions.includes(ext)) ?? [];
};

var registerPreMainLoop = f => {
  // Does nothing unless $MainLoop is included/used.
  typeof MainLoop !== "undefined" && MainLoop.preMainLoop.push(f);
};

var webglBufferSubData = (target, offset, size, data, src = HEAPU8) => {
  if (GL.currentContext.version >= 2) {
    size && GLctx.bufferSubData(target, offset, src, data, size);
    return;
  }
  GLctx.bufferSubData(target, offset, src.subarray(data, data + size));
};

var webgl_enable_ANGLE_instanced_arrays = ctx => {
  // Extension available in WebGL 1 from Firefox 26 and Google Chrome 30 onwards. Core feature in WebGL 2.
  var ext = ctx.getExtension("ANGLE_instanced_arrays");
  // Because this extension is a core function in WebGL 2, assign the extension entry points in place of
  // where the core functions will reside in WebGL 2. This way the calling code can call these without
  // having to dynamically branch depending if running against WebGL 1 or WebGL 2.
  if (ext) {
    ctx["vertexAttribDivisor"] = (index, divisor) => ext["vertexAttribDivisorANGLE"](index, divisor);
    ctx["drawArraysInstanced"] = (mode, first, count, primcount) => ext["drawArraysInstancedANGLE"](mode, first, count, primcount);
    ctx["drawElementsInstanced"] = (mode, count, type, indices, primcount) => ext["drawElementsInstancedANGLE"](mode, count, type, indices, primcount);
    return 1;
  }
};

var webgl_enable_EXT_clip_control = ctx => !!(ctx.extClipControl = ctx.getExtension("EXT_clip_control"));

var webgl_enable_EXT_polygon_offset_clamp = ctx => !!(ctx.extPolygonOffsetClamp = ctx.getExtension("EXT_polygon_offset_clamp"));

var webgl_enable_OES_vertex_array_object = ctx => {
  // Extension available in WebGL 1 from Firefox 25 and WebKit 536.28/desktop Safari 6.0.3 onwards. Core feature in WebGL 2.
  var ext = ctx.getExtension("OES_vertex_array_object");
  if (ext) {
    ctx["createVertexArray"] = () => ext["createVertexArrayOES"]();
    ctx["deleteVertexArray"] = vao => ext["deleteVertexArrayOES"](vao);
    ctx["bindVertexArray"] = vao => ext["bindVertexArrayOES"](vao);
    ctx["isVertexArray"] = vao => ext["isVertexArrayOES"](vao);
    return 1;
  }
};

var webgl_enable_WEBGL_draw_buffers = ctx => {
  // Extension available in WebGL 1 from Firefox 28 onwards. Core feature in WebGL 2.
  var ext = ctx.getExtension("WEBGL_draw_buffers");
  if (ext) {
    ctx["drawBuffers"] = (n, bufs) => ext["drawBuffersWEBGL"](n, bufs);
    return 1;
  }
};

var webgl_enable_WEBGL_draw_instanced_base_vertex_base_instance = ctx => // Closure is expected to be allowed to minify the '.dibvbi' property, so not accessing it quoted.
!!(ctx.dibvbi = ctx.getExtension("WEBGL_draw_instanced_base_vertex_base_instance"));

var webgl_enable_WEBGL_multi_draw = ctx => // Closure is expected to be allowed to minify the '.multiDrawWebgl' property, so not accessing it quoted.
!!(ctx.multiDrawWebgl = ctx.getExtension("WEBGL_multi_draw"));

var webgl_enable_WEBGL_multi_draw_instanced_base_vertex_base_instance = ctx => !!(ctx.mdibvbi = ctx.getExtension("WEBGL_multi_draw_instanced_base_vertex_base_instance"));

var webgl_enable_WEBGL_polygon_mode = ctx => !!(ctx.webglPolygonMode = ctx.getExtension("WEBGL_polygon_mode"));

var GL = {
  counter: 1,
  buffers: [],
  mappedBuffers: {},
  programs: [],
  framebuffers: [],
  renderbuffers: [],
  textures: [],
  shaders: [],
  vaos: [],
  contexts: [],
  offscreenCanvases: {},
  queries: [],
  samplers: [],
  transformFeedbacks: [],
  syncs: [],
  byteSizeByTypeRoot: 5120,
  byteSizeByType: [ 1, 1, 2, 2, 4, 4, 4, 2, 3, 4, 8 ],
  stringCache: {},
  stringiCache: {},
  unpackAlignment: 4,
  unpackRowLength: 0,
  packRowLength: 0,
  recordError: errorCode => {
    if (!GL.lastError) {
      GL.lastError = errorCode;
    }
  },
  getNewId: table => {
    var ret = GL.counter++;
    for (var i = table.length; i < ret; i++) {
      table[i] = null;
    }
    // Skip over any non-null elements that might have been created by
    // glBindBuffer.
    while (table[ret]) {
      ret = GL.counter++;
    }
    return ret;
  },
  genObject: (n, buffers, createFunction, objectTable) => {
    for (var i = 0; i < n; i++) {
      var buffer = GLctx[createFunction]();
      var id = buffer && GL.getNewId(objectTable);
      if (buffer) {
        buffer.name = id;
        objectTable[id] = buffer;
      } else {
        GL.recordError(GL_INVALID_OPERATION);
      }
      HEAP32[(((buffers) + (i * 4)) >> 2)] = id;
    }
  },
  log2ceilLookup: i => 32 - Math.clz32(i ? i - 1 : 0),
  generateTempBuffers: (quads, context) => {
    var largestIndex = GL.log2ceilLookup(GL_MAX_TEMP_BUFFER_SIZE);
    context.tempVertexBufferCounters1 = [];
    context.tempVertexBufferCounters2 = [];
    context.tempVertexBufferCounters1.length = context.tempVertexBufferCounters2.length = largestIndex + 1;
    context.tempVertexBuffers1 = [];
    context.tempVertexBuffers2 = [];
    context.tempVertexBuffers1.length = context.tempVertexBuffers2.length = largestIndex + 1;
    context.tempIndexBuffers = [];
    context.tempIndexBuffers.length = largestIndex + 1;
    for (var i = 0; i <= largestIndex; ++i) {
      context.tempIndexBuffers[i] = null;
      // Created on-demand
      context.tempVertexBufferCounters1[i] = context.tempVertexBufferCounters2[i] = 0;
      var ringbufferLength = GL_NUM_TEMP_VERTEX_BUFFERS_PER_SIZE;
      context.tempVertexBuffers1[i] = [];
      context.tempVertexBuffers2[i] = [];
      var ringbuffer1 = context.tempVertexBuffers1[i];
      var ringbuffer2 = context.tempVertexBuffers2[i];
      ringbuffer1.length = ringbuffer2.length = ringbufferLength;
      for (var j = 0; j < ringbufferLength; ++j) {
        ringbuffer1[j] = ringbuffer2[j] = null;
      }
    }
    if (quads) {
      // GL_QUAD indexes can be precalculated
      context.tempQuadIndexBuffer = GLctx.createBuffer();
      context.GLctx.bindBuffer(GL_ELEMENT_ARRAY_BUFFER, context.tempQuadIndexBuffer);
      var numIndexes = GL_MAX_TEMP_BUFFER_SIZE >> 1;
      var quadIndexes = new Uint16Array(numIndexes);
      var i = 0, v = 0;
      while (1) {
        quadIndexes[i++] = v;
        if (i >= numIndexes) break;
        quadIndexes[i++] = v + 1;
        if (i >= numIndexes) break;
        quadIndexes[i++] = v + 2;
        if (i >= numIndexes) break;
        quadIndexes[i++] = v;
        if (i >= numIndexes) break;
        quadIndexes[i++] = v + 2;
        if (i >= numIndexes) break;
        quadIndexes[i++] = v + 3;
        if (i >= numIndexes) break;
        v += 4;
      }
      context.GLctx.bufferData(GL_ELEMENT_ARRAY_BUFFER, quadIndexes, GL_STATIC_DRAW);
      context.GLctx.bindBuffer(GL_ELEMENT_ARRAY_BUFFER, null);
    }
  },
  getTempVertexBuffer: sizeBytes => {
    var idx = GL.log2ceilLookup(sizeBytes);
    var ringbuffer = GL.currentContext.tempVertexBuffers1[idx];
    var nextFreeBufferIndex = GL.currentContext.tempVertexBufferCounters1[idx];
    GL.currentContext.tempVertexBufferCounters1[idx] = (GL.currentContext.tempVertexBufferCounters1[idx] + 1) & (GL_NUM_TEMP_VERTEX_BUFFERS_PER_SIZE - 1);
    var vbo = ringbuffer[nextFreeBufferIndex];
    if (vbo) {
      return vbo;
    }
    var prevVBO = GLctx.getParameter(GL_ARRAY_BUFFER_BINDING);
    ringbuffer[nextFreeBufferIndex] = GLctx.createBuffer();
    GLctx.bindBuffer(GL_ARRAY_BUFFER, ringbuffer[nextFreeBufferIndex]);
    GLctx.bufferData(GL_ARRAY_BUFFER, 1 << idx, GL_DYNAMIC_DRAW);
    GLctx.bindBuffer(GL_ARRAY_BUFFER, prevVBO);
    return ringbuffer[nextFreeBufferIndex];
  },
  getTempIndexBuffer: sizeBytes => {
    var idx = GL.log2ceilLookup(sizeBytes);
    var ibo = GL.currentContext.tempIndexBuffers[idx];
    if (ibo) {
      return ibo;
    }
    var prevIBO = GLctx.getParameter(GL_ELEMENT_ARRAY_BUFFER_BINDING);
    GL.currentContext.tempIndexBuffers[idx] = GLctx.createBuffer();
    GLctx.bindBuffer(GL_ELEMENT_ARRAY_BUFFER, GL.currentContext.tempIndexBuffers[idx]);
    GLctx.bufferData(GL_ELEMENT_ARRAY_BUFFER, 1 << idx, GL_DYNAMIC_DRAW);
    GLctx.bindBuffer(GL_ELEMENT_ARRAY_BUFFER, prevIBO);
    return GL.currentContext.tempIndexBuffers[idx];
  },
  newRenderingFrameStarted: () => {
    if (!GL.currentContext) {
      return;
    }
    var vb = GL.currentContext.tempVertexBuffers1;
    GL.currentContext.tempVertexBuffers1 = GL.currentContext.tempVertexBuffers2;
    GL.currentContext.tempVertexBuffers2 = vb;
    vb = GL.currentContext.tempVertexBufferCounters1;
    GL.currentContext.tempVertexBufferCounters1 = GL.currentContext.tempVertexBufferCounters2;
    GL.currentContext.tempVertexBufferCounters2 = vb;
    var largestIndex = GL.log2ceilLookup(GL_MAX_TEMP_BUFFER_SIZE);
    for (var i = 0; i <= largestIndex; ++i) {
      GL.currentContext.tempVertexBufferCounters1[i] = 0;
    }
  },
  getSource: (shader, count, string, length) => {
    var source = "";
    for (var i = 0; i < count; ++i) {
      var len = length ? HEAPU32[(((length) + (i * 4)) >> 2)] : undefined;
      source += UTF8ToString(HEAPU32[(((string) + (i * 4)) >> 2)], len);
    }
    return source;
  },
  calcBufLength: (size, type, stride, count) => {
    if (stride > 0) {
      return count * stride;
    }
    var typeSize = GL.byteSizeByType[type - GL.byteSizeByTypeRoot];
    return size * typeSize * count;
  },
  preDrawHandleClientVertexAttribBindings: count => {
    GL.resetBufferBinding = false;
    // TODO: initial pass to detect ranges we need to upload, might not need
    // an upload per attrib
    for (var i = 0; i < GL.currentContext.maxVertexAttribs; ++i) {
      var cb = GL.currentContext.clientBuffers[i];
      if (!cb.clientside || !cb.enabled) continue;
      GL.resetBufferBinding = true;
      var size = GL.calcBufLength(cb.size, cb.type, cb.stride, count);
      var buf = GL.getTempVertexBuffer(size);
      GLctx.bindBuffer(GL_ARRAY_BUFFER, buf);
      webglBufferSubData(GL_ARRAY_BUFFER, 0, size, cb.ptr);
      cb.vertexAttribPointerAdaptor.call(GLctx, i, cb.size, cb.type, cb.normalized, cb.stride, 0);
    }
  },
  postDrawHandleClientVertexAttribBindings: () => {
    if (GL.resetBufferBinding) {
      GLctx.bindBuffer(GL_ARRAY_BUFFER, GL.buffers[GLctx.currentArrayBufferBinding]);
    }
  },
  createContext: (/** @type {HTMLCanvasElement} */ canvas, webGLContextAttributes) => {
    // BUG: Workaround Safari WebGL issue: After successfully acquiring WebGL
    // context on a canvas, calling .getContext() will always return that
    // context independent of which 'webgl' or 'webgl2'
    // context version was passed. See:
    //   https://webkit.org/b/222758
    // and:
    //   https://github.com/emscripten-core/emscripten/issues/13295.
    // TODO: Once the bug is fixed and shipped in Safari, adjust the Safari
    // version field in above check.
    if (!canvas.getContextSafariWebGL2Fixed) {
      canvas.getContextSafariWebGL2Fixed = canvas.getContext;
      /** @type {function(this:HTMLCanvasElement, string, (Object|null)=): (RenderingContext|null)} */ function fixedGetContext(ver, attrs) {
        var gl = canvas.getContextSafariWebGL2Fixed(ver, attrs);
        return ((ver == "webgl") == (gl instanceof WebGLRenderingContext)) ? gl : null;
      }
      canvas.getContext = fixedGetContext;
    }
    var ctx = (webGLContextAttributes.majorVersion > 1) ? canvas.getContext("webgl2", webGLContextAttributes) : canvas.getContext("webgl", webGLContextAttributes);
    if (!ctx) return 0;
    var handle = GL.registerContext(ctx, webGLContextAttributes);
    return handle;
  },
  registerContext: (ctx, webGLContextAttributes) => {
    // without pthreads a context is just an integer ID
    var handle = GL.getNewId(GL.contexts);
    var context = {
      handle,
      attributes: webGLContextAttributes,
      version: webGLContextAttributes.majorVersion,
      GLctx: ctx
    };
    // Store the created context object so that we can access the context
    // given a canvas without having to pass the parameters again.
    if (ctx.canvas) ctx.canvas.GLctxObject = context;
    GL.contexts[handle] = context;
    if (typeof webGLContextAttributes.enableExtensionsByDefault === "undefined" || webGLContextAttributes.enableExtensionsByDefault) {
      GL.initExtensions(context);
    }
    context.maxVertexAttribs = context.GLctx.getParameter(GL_MAX_VERTEX_ATTRIBS);
    context.clientBuffers = [];
    for (var i = 0; i < context.maxVertexAttribs; i++) {
      context.clientBuffers[i] = {
        enabled: false,
        clientside: false,
        size: 0,
        type: 0,
        normalized: 0,
        stride: 0,
        ptr: 0,
        vertexAttribPointerAdaptor: null
      };
    }
    GL.generateTempBuffers(false, context);
    return handle;
  },
  makeContextCurrent: contextHandle => {
    // Active Emscripten GL layer context object.
    GL.currentContext = GL.contexts[contextHandle];
    // Active WebGL context object.
    Module["ctx"] = GLctx = GL.currentContext?.GLctx;
    return !(contextHandle && !GLctx);
  },
  getContext: contextHandle => GL.contexts[contextHandle],
  deleteContext: contextHandle => {
    if (GL.currentContext === GL.contexts[contextHandle]) {
      GL.currentContext = null;
    }
    if (typeof JSEvents === "object") {
      // Release all JS event handlers on the DOM element that the GL context is
      // associated with since the context is now deleted.
      JSEvents.removeAllHandlersOnTarget(GL.contexts[contextHandle].GLctx.canvas);
    }
    // Make sure the canvas object no longer refers to the context object so
    // there are no GC surprises.
    if (GL.contexts[contextHandle]?.GLctx.canvas) {
      GL.contexts[contextHandle].GLctx.canvas.GLctxObject = undefined;
    }
    GL.contexts[contextHandle] = null;
  },
  initExtensions: context => {
    // If this function is called without a specific context object, init the
    // extensions of the currently active context.
    context ||= GL.currentContext;
    if (context.initExtensionsDone) return;
    context.initExtensionsDone = true;
    var gl = context.GLctx;
    // Detect the presence of a few extensions manually, since the GL interop
    // layer itself will need to know if they exist.
    // Extensions that are available in both WebGL 1 and WebGL 2
    webgl_enable_WEBGL_multi_draw(gl);
    webgl_enable_EXT_polygon_offset_clamp(gl);
    webgl_enable_EXT_clip_control(gl);
    webgl_enable_WEBGL_polygon_mode(gl);
    // Extensions that are only available in WebGL 1 (the calls will be no-ops
    // if called on a WebGL 2 context active)
    webgl_enable_ANGLE_instanced_arrays(gl);
    webgl_enable_OES_vertex_array_object(gl);
    webgl_enable_WEBGL_draw_buffers(gl);
    // Extensions that are available from WebGL >= 2 (no-op if called on a WebGL 1 context active)
    webgl_enable_WEBGL_draw_instanced_base_vertex_base_instance(gl);
    webgl_enable_WEBGL_multi_draw_instanced_base_vertex_base_instance(gl);
    // On WebGL 2, EXT_disjoint_timer_query is replaced with an alternative
    // that's based on core APIs, and exposes only the queryCounterEXT()
    // entrypoint.
    if (context.version >= 2) {
      gl.disjointTimerQueryExt = gl.getExtension("EXT_disjoint_timer_query_webgl2");
    }
    // However, Firefox exposes the WebGL 1 version on WebGL 2 as well and
    // thus we look for the WebGL 1 version again if the WebGL 2 version
    // isn't present. https://bugzil.la/1328882
    if (context.version < 2 || !gl.disjointTimerQueryExt) {
      gl.disjointTimerQueryExt = gl.getExtension("EXT_disjoint_timer_query");
    }
    for (var ext of getEmscriptenSupportedExtensions(gl)) {
      // WEBGL_lose_context, WEBGL_debug_renderer_info and WEBGL_debug_shaders
      // are not enabled by default.
      if (!ext.includes("lose_context") && !ext.includes("debug")) {
        // Call .getExtension() to enable that extension permanently.
        gl.getExtension(ext);
      }
    }
  }
};

/** @type {Object} */ var specialHTMLTargets = [ 0, globalThis.document ?? 0, globalThis.window ?? 0 ];

var findEventTarget = target => {
  // The sensible 'default' target varies between events, but use window as the default
  // since DOM events mostly can default to that. Specific callback registrations
  // override their own defaults.
  if (!target) return window;
  if (typeof target === "number") target = specialHTMLTargets[target] || UTF8ToString(target);
  if (target === "#window") return window; else if (target === "#document") return document; else if (target === "#screen") return screen; else if (target === "#canvas") return Module["canvas"]; else if (typeof target === "string") return globalThis.document?.getElementById(target);
  return target;
};

var findCanvasEventTarget = target => {
  if (typeof target === "number") target = UTF8ToString(target);
  if (!target || target === "#canvas") {
    if (typeof GL !== "undefined" && GL.offscreenCanvases["canvas"]) {
      // TODO: Remove this line, target '#canvas' should refer only to Module['canvas'],
      // not to GL.offscreenCanvases['canvas'] - but need stricter tests to be able to remove this line.
      return GL.offscreenCanvases["canvas"];
    }
    return Module["canvas"];
  }
  if (typeof GL !== "undefined" && GL.offscreenCanvases[target]) {
    return GL.offscreenCanvases[target];
  }
  return findEventTarget(target);
};

var webglPowerPreferences = [ "default", "low-power", "high-performance" ];

var __emscripten_webgl_do_create_context = (target, attributes) => {
  var attr32 = ((attributes) >> 2);
  var powerPreference = HEAP32[attr32 + (8 >> 2)];
  var contextAttributes = {
    "alpha": !!HEAP8[attributes + 0],
    "depth": !!HEAP8[attributes + 1],
    "stencil": !!HEAP8[attributes + 2],
    "antialias": !!HEAP8[attributes + 3],
    "premultipliedAlpha": !!HEAP8[attributes + 4],
    "preserveDrawingBuffer": !!HEAP8[attributes + 5],
    "powerPreference": webglPowerPreferences[powerPreference],
    "failIfMajorPerformanceCaveat": !!HEAP8[attributes + 12],
    "desynchronized": !!HEAP8[attributes + 33],
    // The following are not predefined WebGL context attributes in the WebGL specification, so the property names can be minified by Closure.
    majorVersion: HEAP32[attr32 + (16 >> 2)],
    minorVersion: HEAP32[attr32 + (20 >> 2)],
    enableExtensionsByDefault: HEAP8[attributes + 24],
    explicitSwapControl: HEAP8[attributes + 25],
    proxyContextToMainThread: HEAP32[attr32 + (28 >> 2)],
    renderViaOffscreenBackBuffer: HEAP8[attributes + 32]
  };
  var canvas = findCanvasEventTarget(target);
  if (!canvas) {
    return 0;
  }
  if (contextAttributes.explicitSwapControl) {
    return 0;
  }
  var contextHandle = GL.createContext(canvas, contextAttributes);
  return contextHandle;
};

var __emscripten_webgl_do_destroy_context = contextHandle => {
  if (GL.currentContext == contextHandle) GL.currentContext = 0;
  GL.deleteContext(contextHandle);
};

const EMSCRIPTEN_RESULT_INVALID_PARAM = -5;

const EMSCRIPTEN_RESULT_INVALID_TARGET = -3;

const EMSCRIPTEN_RESULT_SUCCESS = 0;

var _emscripten_webgl_get_context_attributes = (c, a) => {
  if (!a) return EMSCRIPTEN_RESULT_INVALID_PARAM;
  c = GL.contexts[c];
  if (!c) return EMSCRIPTEN_RESULT_INVALID_TARGET;
  var t = c.GLctx?.getContextAttributes();
  if (!t) return EMSCRIPTEN_RESULT_INVALID_TARGET;
  HEAP8[a] = t.alpha;
  HEAP8[(a) + (1)] = t.depth;
  HEAP8[(a) + (2)] = t.stencil;
  HEAP8[(a) + (3)] = t.antialias;
  HEAP8[(a) + (4)] = t.premultipliedAlpha;
  HEAP8[(a) + (5)] = t.preserveDrawingBuffer;
  var power = t["powerPreference"] && webglPowerPreferences.indexOf(t["powerPreference"]);
  HEAP32[(((a) + (8)) >> 2)] = power;
  HEAP8[(a) + (12)] = t.failIfMajorPerformanceCaveat;
  HEAP8[(a) + (33)] = t.desynchronized;
  HEAP32[(((a) + (16)) >> 2)] = c.version;
  HEAP32[(((a) + (20)) >> 2)] = 0;
  HEAP8[(a) + (24)] = c.attributes.enableExtensionsByDefault;
  return EMSCRIPTEN_RESULT_SUCCESS;
};

var __emscripten_webgl_do_get_current_context = () => GL.currentContext ? GL.currentContext.handle : 0;

var _emscripten_webgl_make_context_current = contextHandle => {
  var success = GL.makeContextCurrent(contextHandle);
  return success ? EMSCRIPTEN_RESULT_SUCCESS : EMSCRIPTEN_RESULT_INVALID_PARAM;
};

var wasmTableMirror = [];

var getWasmTableEntry = funcPtr => {
  var func = wasmTableMirror[funcPtr];
  if (!func) {
    /** @suppress {checkTypes} */ wasmTableMirror[funcPtr] = func = wasmTable.get(funcPtr);
  }
  return func;
};

var stackAlloc = sz => __emscripten_stack_alloc(sz);

var stringToUTF8OnStack = str => {
  var size = lengthBytesUTF8(str) + 1;
  var ret = stackAlloc(size);
  stringToUTF8(str, ret, size);
  return ret;
};

var writeI53ToI64 = (ptr, num) => {
  HEAPU32[((ptr) >> 2)] = num;
  var lower = HEAPU32[((ptr) >> 2)];
  HEAPU32[(((ptr) + (4)) >> 2)] = (num - lower) / 4294967296;
};

var WebGPU = {
  Internals: {
    jsObjects: [],
    jsObjectInsert: (ptr, jsObject) => {
      ptr >>>= 0;
      WebGPU.Internals.jsObjects[ptr] = jsObject;
    },
    bufferOnUnmaps: [],
    futures: [],
    futureInsert: (futureId, promise) => {}
  },
  getJsObject: ptr => {
    if (!ptr) return undefined;
    ptr >>>= 0;
    return WebGPU.Internals.jsObjects[ptr];
  },
  importJsAdapter: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateAdapter(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsBindGroup: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateBindGroup(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsBindGroupLayout: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateBindGroupLayout(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsBuffer: (buffer, parentPtr = 0) => {
    // At the moment, we do not allow importing pending buffers.
    assert(buffer.mapState === "unmapped");
    var bufferPtr = _emwgpuImportBuffer(parentPtr);
    WebGPU.Internals.jsObjectInsert(bufferPtr, buffer);
    return bufferPtr;
  },
  importJsCommandBuffer: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateCommandBuffer(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsCommandEncoder: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateCommandEncoder(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsComputePassEncoder: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateComputePassEncoder(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsComputePipeline: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateComputePipeline(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsDevice: (device, parentPtr = 0) => {
    var queuePtr = _emwgpuCreateQueue(parentPtr);
    var devicePtr = _emwgpuCreateDevice(parentPtr, queuePtr);
    WebGPU.Internals.jsObjectInsert(queuePtr, device.queue);
    WebGPU.Internals.jsObjectInsert(devicePtr, device);
    return devicePtr;
  },
  importJsExternalTexture: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateExternalTexture(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsPipelineLayout: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreatePipelineLayout(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsQuerySet: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateQuerySet(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsQueue: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateQueue(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsRenderBundle: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateRenderBundle(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsRenderBundleEncoder: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateRenderBundleEncoder(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsRenderPassEncoder: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateRenderPassEncoder(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsRenderPipeline: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateRenderPipeline(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsSampler: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateSampler(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsShaderModule: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateShaderModule(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsSurface: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateSurface(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsTexture: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateTexture(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  importJsTextureView: (obj, parentPtr = 0) => {
    var ptr = _emwgpuCreateTextureView(parentPtr);
    WebGPU.Internals.jsObjects[ptr] = obj;
    return ptr;
  },
  errorCallback: (callback, type, message, userdata) => {
    var sp = stackSave();
    var messagePtr = stringToUTF8OnStack(message);
    getWasmTableEntry(callback)(type, messagePtr, userdata);
    stackRestore(sp);
  },
  iterateExtensions: (root, handlers) => {
    for (var ptr = HEAPU32[((root) >> 2)]; ptr; ptr = HEAPU32[((ptr) >> 2)]) {
      var sType = HEAP32[(((ptr) + (4)) >> 2)];
      // This will crash if there's no handler indicating either a bogus
      // sType, or one we haven't implemented yet.
      var handler = handlers[sType](ptr);
    }
  },
  setStringView: (ptr, data, length) => {
    HEAPU32[((ptr) >> 2)] = data;
    HEAPU32[(((ptr) + (4)) >> 2)] = length;
  },
  makeStringFromStringView: stringViewPtr => {
    var ptr = HEAPU32[((stringViewPtr) >> 2)];
    var length = HEAPU32[(((stringViewPtr) + (4)) >> 2)];
    // UTF8ToString stops at the first null terminator character in the
    // string regardless of the length.
    return UTF8ToString(ptr, length);
  },
  makeStringFromOptionalStringView: stringViewPtr => {
    var ptr = HEAPU32[((stringViewPtr) >> 2)];
    var length = HEAPU32[(((stringViewPtr) + (4)) >> 2)];
    // If we don't have a valid string pointer, just return undefined when
    // optional.
    if (!ptr) {
      if (length === 0) {
        return "";
      }
      return undefined;
    }
    // UTF8ToString stops at the first null terminator character in the
    // string regardless of the length.
    return UTF8ToString(ptr, length);
  },
  makeColor: ptr => (({
    "r": HEAPF64[((ptr) >> 3)],
    "g": HEAPF64[(((ptr) + (8)) >> 3)],
    "b": HEAPF64[(((ptr) + (16)) >> 3)],
    "a": HEAPF64[(((ptr) + (24)) >> 3)]
  })),
  makeExtent3D: ptr => (({
    "width": HEAPU32[((ptr) >> 2)],
    "height": HEAPU32[(((ptr) + (4)) >> 2)],
    "depthOrArrayLayers": HEAPU32[(((ptr) + (8)) >> 2)]
  })),
  makeOrigin3D: ptr => (({
    "x": HEAPU32[((ptr) >> 2)],
    "y": HEAPU32[(((ptr) + (4)) >> 2)],
    "z": HEAPU32[(((ptr) + (8)) >> 2)]
  })),
  makeTexelCopyTextureInfo: ptr => (({
    "texture": WebGPU.getJsObject(HEAPU32[((ptr) >> 2)]),
    "mipLevel": HEAPU32[(((ptr) + (4)) >> 2)],
    "origin": WebGPU.makeOrigin3D(ptr + 8),
    "aspect": WebGPU.TextureAspect[HEAP32[(((ptr) + (20)) >> 2)]]
  })),
  makeTexelCopyBufferLayout: ptr => {
    var bytesPerRow = HEAPU32[(((ptr) + (8)) >> 2)];
    var rowsPerImage = HEAPU32[(((ptr) + (12)) >> 2)];
    return {
      "offset": readI53FromI64(ptr),
      "bytesPerRow": bytesPerRow === 4294967295 ? undefined : bytesPerRow,
      "rowsPerImage": rowsPerImage === 4294967295 ? undefined : rowsPerImage
    };
  },
  makeTexelCopyBufferInfo: ptr => {
    var layoutPtr = ptr + 0;
    var bufferCopyView = WebGPU.makeTexelCopyBufferLayout(layoutPtr);
    bufferCopyView["buffer"] = WebGPU.getJsObject(HEAPU32[(((ptr) + (16)) >> 2)]);
    return bufferCopyView;
  },
  makePassTimestampWrites: ptr => {
    if (ptr === 0) return undefined;
    return {
      "querySet": WebGPU.getJsObject(HEAPU32[(((ptr) + (4)) >> 2)]),
      "beginningOfPassWriteIndex": HEAPU32[(((ptr) + (8)) >> 2)],
      "endOfPassWriteIndex": HEAPU32[(((ptr) + (12)) >> 2)]
    };
  },
  makePipelineConstants: (constantCount, constantsPtr) => {
    if (!constantCount) return;
    var constants = {};
    for (var i = 0; i < constantCount; ++i) {
      var entryPtr = constantsPtr + 24 * i;
      var key = WebGPU.makeStringFromStringView(entryPtr + 4);
      constants[key] = HEAPF64[(((entryPtr) + (16)) >> 3)];
    }
    return constants;
  },
  makePipelineLayout: layoutPtr => {
    if (!layoutPtr) return "auto";
    return WebGPU.getJsObject(layoutPtr);
  },
  makeComputeState: ptr => {
    if (!ptr) return undefined;
    var desc = {
      "module": WebGPU.getJsObject(HEAPU32[(((ptr) + (4)) >> 2)]),
      "constants": WebGPU.makePipelineConstants(HEAPU32[(((ptr) + (16)) >> 2)], HEAPU32[(((ptr) + (20)) >> 2)]),
      "entryPoint": WebGPU.makeStringFromOptionalStringView(ptr + 8)
    };
    return desc;
  },
  makeComputePipelineDesc: descriptor => {
    var desc = {
      "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4),
      "layout": WebGPU.makePipelineLayout(HEAPU32[(((descriptor) + (12)) >> 2)]),
      "compute": WebGPU.makeComputeState(descriptor + 16)
    };
    return desc;
  },
  makeRenderPipelineDesc: descriptor => {
    function makePrimitiveState(psPtr) {
      if (!psPtr) return undefined;
      return {
        "topology": WebGPU.PrimitiveTopology[HEAP32[(((psPtr) + (4)) >> 2)]],
        "stripIndexFormat": WebGPU.IndexFormat[HEAP32[(((psPtr) + (8)) >> 2)]],
        "frontFace": WebGPU.FrontFace[HEAP32[(((psPtr) + (12)) >> 2)]],
        "cullMode": WebGPU.CullMode[HEAP32[(((psPtr) + (16)) >> 2)]],
        "unclippedDepth": !!(HEAPU32[(((psPtr) + (20)) >> 2)])
      };
    }
    function makeBlendComponent(bdPtr) {
      if (!bdPtr) return undefined;
      return {
        "operation": WebGPU.BlendOperation[HEAP32[((bdPtr) >> 2)]],
        "srcFactor": WebGPU.BlendFactor[HEAP32[(((bdPtr) + (4)) >> 2)]],
        "dstFactor": WebGPU.BlendFactor[HEAP32[(((bdPtr) + (8)) >> 2)]]
      };
    }
    function makeBlendState(bsPtr) {
      if (!bsPtr) return undefined;
      return {
        "alpha": makeBlendComponent(bsPtr + 12),
        "color": makeBlendComponent(bsPtr + 0)
      };
    }
    function makeColorState(csPtr) {
      var format = WebGPU.TextureFormat[HEAP32[(((csPtr) + (4)) >> 2)]];
      return format ? {
        "format": format,
        "blend": makeBlendState(HEAPU32[(((csPtr) + (8)) >> 2)]),
        "writeMask": HEAPU32[(((csPtr) + (16)) >> 2)]
      } : undefined;
    }
    function makeColorStates(count, csArrayPtr) {
      var states = [];
      for (var i = 0; i < count; ++i) {
        states.push(makeColorState(csArrayPtr + 24 * i));
      }
      return states;
    }
    function makeStencilStateFace(ssfPtr) {
      return {
        "compare": WebGPU.CompareFunction[HEAP32[((ssfPtr) >> 2)]],
        "failOp": WebGPU.StencilOperation[HEAP32[(((ssfPtr) + (4)) >> 2)]],
        "depthFailOp": WebGPU.StencilOperation[HEAP32[(((ssfPtr) + (8)) >> 2)]],
        "passOp": WebGPU.StencilOperation[HEAP32[(((ssfPtr) + (12)) >> 2)]]
      };
    }
    function makeDepthStencilState(dssPtr) {
      if (!dssPtr) return undefined;
      return {
        "format": WebGPU.TextureFormat[HEAP32[(((dssPtr) + (4)) >> 2)]],
        "depthWriteEnabled": !!(HEAPU32[(((dssPtr) + (8)) >> 2)]),
        "depthCompare": WebGPU.CompareFunction[HEAP32[(((dssPtr) + (12)) >> 2)]],
        "stencilFront": makeStencilStateFace(dssPtr + 16),
        "stencilBack": makeStencilStateFace(dssPtr + 32),
        "stencilReadMask": HEAPU32[(((dssPtr) + (48)) >> 2)],
        "stencilWriteMask": HEAPU32[(((dssPtr) + (52)) >> 2)],
        "depthBias": HEAP32[(((dssPtr) + (56)) >> 2)],
        "depthBiasSlopeScale": HEAPF32[(((dssPtr) + (60)) >> 2)],
        "depthBiasClamp": HEAPF32[(((dssPtr) + (64)) >> 2)]
      };
    }
    function makeVertexAttribute(vaPtr) {
      return {
        "format": WebGPU.VertexFormat[HEAP32[(((vaPtr) + (4)) >> 2)]],
        "offset": readI53FromI64((vaPtr) + (8)),
        "shaderLocation": HEAPU32[(((vaPtr) + (16)) >> 2)]
      };
    }
    function makeVertexAttributes(count, vaArrayPtr) {
      var vas = [];
      for (var i = 0; i < count; ++i) {
        vas.push(makeVertexAttribute(vaArrayPtr + i * 24));
      }
      return vas;
    }
    function makeVertexBuffer(vbPtr) {
      if (!vbPtr) return undefined;
      var stepMode = WebGPU.VertexStepMode[HEAP32[(((vbPtr) + (4)) >> 2)]];
      var attributeCount = HEAPU32[(((vbPtr) + (16)) >> 2)];
      if (!stepMode && !attributeCount) {
        return null;
      }
      return {
        "arrayStride": readI53FromI64((vbPtr) + (8)),
        "stepMode": stepMode,
        "attributes": makeVertexAttributes(attributeCount, HEAPU32[(((vbPtr) + (20)) >> 2)])
      };
    }
    function makeVertexBuffers(count, vbArrayPtr) {
      if (!count) return undefined;
      var vbs = [];
      for (var i = 0; i < count; ++i) {
        vbs.push(makeVertexBuffer(vbArrayPtr + i * 24));
      }
      return vbs;
    }
    function makeVertexState(viPtr) {
      if (!viPtr) return undefined;
      var desc = {
        "module": WebGPU.getJsObject(HEAPU32[(((viPtr) + (4)) >> 2)]),
        "constants": WebGPU.makePipelineConstants(HEAPU32[(((viPtr) + (16)) >> 2)], HEAPU32[(((viPtr) + (20)) >> 2)]),
        "buffers": makeVertexBuffers(HEAPU32[(((viPtr) + (24)) >> 2)], HEAPU32[(((viPtr) + (28)) >> 2)]),
        "entryPoint": WebGPU.makeStringFromOptionalStringView(viPtr + 8)
      };
      return desc;
    }
    function makeMultisampleState(msPtr) {
      if (!msPtr) return undefined;
      return {
        "count": HEAPU32[(((msPtr) + (4)) >> 2)],
        "mask": HEAPU32[(((msPtr) + (8)) >> 2)],
        "alphaToCoverageEnabled": !!(HEAPU32[(((msPtr) + (12)) >> 2)])
      };
    }
    function makeFragmentState(fsPtr) {
      if (!fsPtr) return undefined;
      var desc = {
        "module": WebGPU.getJsObject(HEAPU32[(((fsPtr) + (4)) >> 2)]),
        "constants": WebGPU.makePipelineConstants(HEAPU32[(((fsPtr) + (16)) >> 2)], HEAPU32[(((fsPtr) + (20)) >> 2)]),
        "targets": makeColorStates(HEAPU32[(((fsPtr) + (24)) >> 2)], HEAPU32[(((fsPtr) + (28)) >> 2)]),
        "entryPoint": WebGPU.makeStringFromOptionalStringView(fsPtr + 8)
      };
      return desc;
    }
    var desc = {
      "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4),
      "layout": WebGPU.makePipelineLayout(HEAPU32[(((descriptor) + (12)) >> 2)]),
      "vertex": makeVertexState(descriptor + 16),
      "primitive": makePrimitiveState(descriptor + 48),
      "depthStencil": makeDepthStencilState(HEAPU32[(((descriptor) + (72)) >> 2)]),
      "multisample": makeMultisampleState(descriptor + 76),
      "fragment": makeFragmentState(HEAPU32[(((descriptor) + (92)) >> 2)])
    };
    return desc;
  },
  fillLimitStruct: (limits, limitsOutPtr) => {
    var nextInChainPtr = HEAPU32[((limitsOutPtr) >> 2)];
    function setLimitValueU32(name, basePtr, limitOffset, fallbackValue = 0) {
      var limitValue = limits[name] ?? fallbackValue;
      HEAPU32[(((basePtr) + (limitOffset)) >> 2)] = limitValue;
    }
    function setLimitValueU64(name, basePtr, limitOffset, fallbackValue = 0) {
      var limitValue = limits[name] ?? fallbackValue;
      // Limits are integer-valued JS `Number`s, so they fit in 'i53'.
      writeI53ToI64((basePtr) + (limitOffset), limitValue);
    }
    setLimitValueU32("maxTextureDimension1D", limitsOutPtr, 4);
    setLimitValueU32("maxTextureDimension2D", limitsOutPtr, 8);
    setLimitValueU32("maxTextureDimension3D", limitsOutPtr, 12);
    setLimitValueU32("maxTextureArrayLayers", limitsOutPtr, 16);
    setLimitValueU32("maxBindGroups", limitsOutPtr, 20);
    setLimitValueU32("maxBindGroupsPlusVertexBuffers", limitsOutPtr, 24);
    setLimitValueU32("maxBindingsPerBindGroup", limitsOutPtr, 28);
    setLimitValueU32("maxDynamicUniformBuffersPerPipelineLayout", limitsOutPtr, 32);
    setLimitValueU32("maxDynamicStorageBuffersPerPipelineLayout", limitsOutPtr, 36);
    setLimitValueU32("maxSampledTexturesPerShaderStage", limitsOutPtr, 40);
    setLimitValueU32("maxSamplersPerShaderStage", limitsOutPtr, 44);
    setLimitValueU32("maxStorageBuffersPerShaderStage", limitsOutPtr, 48);
    setLimitValueU32("maxStorageTexturesPerShaderStage", limitsOutPtr, 52);
    setLimitValueU32("maxUniformBuffersPerShaderStage", limitsOutPtr, 56);
    setLimitValueU32("minUniformBufferOffsetAlignment", limitsOutPtr, 80);
    setLimitValueU32("minStorageBufferOffsetAlignment", limitsOutPtr, 84);
    setLimitValueU64("maxUniformBufferBindingSize", limitsOutPtr, 64);
    setLimitValueU64("maxStorageBufferBindingSize", limitsOutPtr, 72);
    setLimitValueU32("maxVertexBuffers", limitsOutPtr, 88);
    setLimitValueU64("maxBufferSize", limitsOutPtr, 96);
    setLimitValueU32("maxVertexAttributes", limitsOutPtr, 104);
    setLimitValueU32("maxVertexBufferArrayStride", limitsOutPtr, 108);
    setLimitValueU32("maxInterStageShaderVariables", limitsOutPtr, 112);
    setLimitValueU32("maxColorAttachments", limitsOutPtr, 116);
    setLimitValueU32("maxColorAttachmentBytesPerSample", limitsOutPtr, 120);
    setLimitValueU32("maxComputeWorkgroupStorageSize", limitsOutPtr, 124);
    setLimitValueU32("maxComputeInvocationsPerWorkgroup", limitsOutPtr, 128);
    setLimitValueU32("maxComputeWorkgroupSizeX", limitsOutPtr, 132);
    setLimitValueU32("maxComputeWorkgroupSizeY", limitsOutPtr, 136);
    setLimitValueU32("maxComputeWorkgroupSizeZ", limitsOutPtr, 140);
    setLimitValueU32("maxComputeWorkgroupsPerDimension", limitsOutPtr, 144);
    // Note this limit is new and won't be present in all browsers for a while. Fall back to 0.
    setLimitValueU32("maxImmediateSize", limitsOutPtr, 148);
    if (nextInChainPtr !== 0) {
      var sType = HEAP32[(((nextInChainPtr) + (4)) >> 2)];
      var compatibilityModeLimitsPtr = nextInChainPtr;
      // Note these limits are new and won't be present in all browsers for a while. Fall back to exposing the PerShaderStage limit.
      setLimitValueU32("maxStorageBuffersInVertexStage", compatibilityModeLimitsPtr, 8, limits.maxStorageBuffersPerShaderStage);
      setLimitValueU32("maxStorageBuffersInFragmentStage", compatibilityModeLimitsPtr, 16, limits.maxStorageBuffersPerShaderStage);
      setLimitValueU32("maxStorageTexturesInVertexStage", compatibilityModeLimitsPtr, 12, limits.maxStorageTexturesPerShaderStage);
      setLimitValueU32("maxStorageTexturesInFragmentStage", compatibilityModeLimitsPtr, 20, limits.maxStorageTexturesPerShaderStage);
    }
  },
  fillAdapterInfoStruct: (info, infoStruct) => {
    // Populate subgroup limits.
    HEAPU32[(((infoStruct) + (52)) >> 2)] = info.subgroupMinSize;
    HEAPU32[(((infoStruct) + (56)) >> 2)] = info.subgroupMaxSize;
    // Append all the strings together to condense into a single malloc.
    var strs = info.vendor + info.architecture + info.device + info.description;
    var strPtr = stringToNewUTF8(strs);
    var vendorLen = lengthBytesUTF8(info.vendor);
    WebGPU.setStringView(infoStruct + 4, strPtr, vendorLen);
    strPtr += vendorLen;
    var architectureLen = lengthBytesUTF8(info.architecture);
    WebGPU.setStringView(infoStruct + 12, strPtr, architectureLen);
    strPtr += architectureLen;
    var deviceLen = lengthBytesUTF8(info.device);
    WebGPU.setStringView(infoStruct + 20, strPtr, deviceLen);
    strPtr += deviceLen;
    var descriptionLen = lengthBytesUTF8(info.description);
    WebGPU.setStringView(infoStruct + 28, strPtr, descriptionLen);
    strPtr += descriptionLen;
    HEAP32[(((infoStruct) + (36)) >> 2)] = 2;
    var adapterType = info.isFallbackAdapter ? 3 : 4;
    HEAP32[(((infoStruct) + (40)) >> 2)] = adapterType;
    HEAPU32[(((infoStruct) + (44)) >> 2)] = 0;
    HEAPU32[(((infoStruct) + (48)) >> 2)] = 0;
    WebGPU.iterateExtensions(infoStruct, {
      327739: ext => {
        let configCount = 0;
        let configsPtr = 0;
        if (info.subgroupMatrixConfigs) {
          configCount = info.subgroupMatrixConfigs.length;
          configsPtr = _malloc(configCount * 28);
          for (const [i, cfg] of info.subgroupMatrixConfigs.entries()) {
            const ptr = configsPtr + i * 28;
            const componentType = WebGPU.SubgroupMatrixComponentType.indexOf(cfg.componentType);
            const resultComponentType = WebGPU.SubgroupMatrixComponentType.indexOf(cfg.resultComponentType);
            HEAP32[((ptr) >> 2)] = componentType;
            HEAP32[(((ptr) + (4)) >> 2)] = resultComponentType;
            HEAPU32[(((ptr) + (8)) >> 2)] = cfg.M;
            HEAPU32[(((ptr) + (12)) >> 2)] = cfg.N;
            HEAPU32[(((ptr) + (16)) >> 2)] = cfg.K;
          }
        }
        HEAPU32[(((ext) + (12)) >> 2)] = configsPtr;
        HEAPU32[(((ext) + (8)) >> 2)] = configCount;
      }
    });
  },
  AddressMode: [ , "clamp-to-edge", "repeat", "mirror-repeat" ],
  BlendFactor: [ , "zero", "one", "src", "one-minus-src", "src-alpha", "one-minus-src-alpha", "dst", "one-minus-dst", "dst-alpha", "one-minus-dst-alpha", "src-alpha-saturated", "constant", "one-minus-constant", "src1", "one-minus-src1", "src1-alpha", "one-minus-src1-alpha" ],
  BlendOperation: [ , "add", "subtract", "reverse-subtract", "min", "max" ],
  BufferBindingType: [ , , "uniform", "storage", "read-only-storage" ],
  BufferMapState: [ , "unmapped", "pending", "mapped" ],
  CompareFunction: [ , "never", "less", "equal", "less-equal", "greater", "not-equal", "greater-equal", "always" ],
  CompilationInfoRequestStatus: [ , "success", "callback-cancelled" ],
  ComponentSwizzle: [ , "0", "1", "r", "g", "b", "a" ],
  CompositeAlphaMode: [ , "opaque", "premultiplied", "unpremultiplied", "inherit" ],
  CullMode: [ , "none", "front", "back" ],
  ErrorFilter: [ , "validation", "out-of-memory", "internal" ],
  FeatureLevel: [ , "compatibility", "core" ],
  FeatureName: {
    1: "core-features-and-limits",
    2: "depth-clip-control",
    3: "depth32float-stencil8",
    4: "texture-compression-bc",
    5: "texture-compression-bc-sliced-3d",
    6: "texture-compression-etc2",
    7: "texture-compression-astc",
    8: "texture-compression-astc-sliced-3d",
    9: "timestamp-query",
    10: "indirect-first-instance",
    11: "shader-f16",
    12: "rg11b10ufloat-renderable",
    13: "bgra8unorm-storage",
    14: "float32-filterable",
    15: "float32-blendable",
    16: "clip-distances",
    17: "dual-source-blending",
    18: "subgroups",
    19: "texture-formats-tier1",
    20: "texture-formats-tier2",
    21: "primitive-index",
    22: "texture-component-swizzle",
    23: "subgroup-size-control",
    24: "texture-compression-unaligned",
    25: "atomic-vec2u-min-max",
    327692: "chromium-experimental-unorm16-texture-formats",
    327729: "chromium-experimental-multi-draw-indirect",
    327732: "chromium-experimental-subgroup-matrix"
  },
  FilterMode: [ , "nearest", "linear" ],
  FrontFace: [ , "ccw", "cw" ],
  IndexFormat: [ , "uint16", "uint32" ],
  InstanceFeatureName: [ , "timed-wait-any", "shader-source-spirv", "multiple-devices-per-adapter" ],
  LoadOp: [ , "load", "clear" ],
  MipmapFilterMode: [ , "nearest", "linear" ],
  OptionalBool: [ "false", "true" ],
  PowerPreference: [ , "low-power", "high-performance" ],
  PredefinedColorSpace: [ , "srgb", "display-p3" ],
  PrimitiveTopology: [ , "point-list", "line-list", "line-strip", "triangle-list", "triangle-strip" ],
  QueryType: [ , "occlusion", "timestamp" ],
  SamplerBindingType: [ , , "filtering", "non-filtering", "comparison" ],
  Status: [ , "success", "error" ],
  StencilOperation: [ , "keep", "zero", "replace", "invert", "increment-clamp", "decrement-clamp", "increment-wrap", "decrement-wrap" ],
  StorageTextureAccess: [ , , "write-only", "read-only", "read-write" ],
  StoreOp: [ , "store", "discard" ],
  SubgroupMatrixComponentType: [ , "f32", "f16", "u32", "i32", "u8", "i8", "bf16", "f8_e4m3", "f8_e5m2" ],
  SurfaceGetCurrentTextureStatus: [ , "success-optimal", "success-suboptimal", "timeout", "outdated", "lost", "error" ],
  TextureAspect: [ , "all", "stencil-only", "depth-only" ],
  TextureDimension: [ , "1d", "2d", "3d" ],
  TextureFormat: [ , "r8unorm", "r8snorm", "r8uint", "r8sint", "r16unorm", "r16snorm", "r16uint", "r16sint", "r16float", "rg8unorm", "rg8snorm", "rg8uint", "rg8sint", "r32float", "r32uint", "r32sint", "rg16unorm", "rg16snorm", "rg16uint", "rg16sint", "rg16float", "rgba8unorm", "rgba8unorm-srgb", "rgba8snorm", "rgba8uint", "rgba8sint", "bgra8unorm", "bgra8unorm-srgb", "rgb10a2uint", "rgb10a2unorm", "rg11b10ufloat", "rgb9e5ufloat", "rg32float", "rg32uint", "rg32sint", "rgba16unorm", "rgba16snorm", "rgba16uint", "rgba16sint", "rgba16float", "rgba32float", "rgba32uint", "rgba32sint", "stencil8", "depth16unorm", "depth24plus", "depth24plus-stencil8", "depth32float", "depth32float-stencil8", "bc1-rgba-unorm", "bc1-rgba-unorm-srgb", "bc2-rgba-unorm", "bc2-rgba-unorm-srgb", "bc3-rgba-unorm", "bc3-rgba-unorm-srgb", "bc4-r-unorm", "bc4-r-snorm", "bc5-rg-unorm", "bc5-rg-snorm", "bc6h-rgb-ufloat", "bc6h-rgb-float", "bc7-rgba-unorm", "bc7-rgba-unorm-srgb", "etc2-rgb8unorm", "etc2-rgb8unorm-srgb", "etc2-rgb8a1unorm", "etc2-rgb8a1unorm-srgb", "etc2-rgba8unorm", "etc2-rgba8unorm-srgb", "eac-r11unorm", "eac-r11snorm", "eac-rg11unorm", "eac-rg11snorm", "astc-4x4-unorm", "astc-4x4-unorm-srgb", "astc-5x4-unorm", "astc-5x4-unorm-srgb", "astc-5x5-unorm", "astc-5x5-unorm-srgb", "astc-6x5-unorm", "astc-6x5-unorm-srgb", "astc-6x6-unorm", "astc-6x6-unorm-srgb", "astc-8x5-unorm", "astc-8x5-unorm-srgb", "astc-8x6-unorm", "astc-8x6-unorm-srgb", "astc-8x8-unorm", "astc-8x8-unorm-srgb", "astc-10x5-unorm", "astc-10x5-unorm-srgb", "astc-10x6-unorm", "astc-10x6-unorm-srgb", "astc-10x8-unorm", "astc-10x8-unorm-srgb", "astc-10x10-unorm", "astc-10x10-unorm-srgb", "astc-12x10-unorm", "astc-12x10-unorm-srgb", "astc-12x12-unorm", "astc-12x12-unorm-srgb" ],
  TextureSampleType: [ , , "float", "unfilterable-float", "depth", "sint", "uint" ],
  TextureViewDimension: [ , "1d", "2d", "2d-array", "cube", "cube-array", "3d" ],
  ToneMappingMode: [ , "standard", "extended" ],
  VertexFormat: [ , "uint8", "uint8x2", "uint8x4", "sint8", "sint8x2", "sint8x4", "unorm8", "unorm8x2", "unorm8x4", "snorm8", "snorm8x2", "snorm8x4", "uint16", "uint16x2", "uint16x4", "sint16", "sint16x2", "sint16x4", "unorm16", "unorm16x2", "unorm16x4", "snorm16", "snorm16x2", "snorm16x4", "float16", "float16x2", "float16x4", "float32", "float32x2", "float32x3", "float32x4", "uint32", "uint32x2", "uint32x3", "uint32x4", "sint32", "sint32x2", "sint32x3", "sint32x4", "unorm10-10-10-2", "unorm8x4-bgra", "snorm10-10-10-2" ],
  VertexStepMode: [ , "vertex", "instance" ],
  WGSLLanguageFeatureName: [ , "readonly_and_readwrite_storage_textures", "packed_4x8_integer_dot_product", "unrestricted_pointer_parameters", "pointer_composite_access", "uniform_buffer_standard_layout", "subgroup_id", "texture_and_sampler_let", "subgroup_uniformity", "texture_formats_tier1", "linear_indexing", "immediate_address_space", "buffer_view", "swizzle_assignment", "fragment_depth" ]
};

var _emscripten_webgpu_get_device = () => {
  if (WebGPU.preinitializedDeviceId === undefined) {
    WebGPU.preinitializedDeviceId = WebGPU.importJsDevice(Module["preinitializedWebGPUDevice"]);
    // Some users depend on this keeping the device alive, so we add an
    // additional reference when we first initialize it.
    _wgpuDeviceAddRef(WebGPU.preinitializedDeviceId);
  }
  _wgpuDeviceAddRef(WebGPU.preinitializedDeviceId);
  return WebGPU.preinitializedDeviceId;
};

var _emwgpuBufferDestroy = bufferPtr => {
  var buffer = WebGPU.getJsObject(bufferPtr);
  var onUnmap = WebGPU.Internals.bufferOnUnmaps[bufferPtr];
  if (onUnmap) {
    for (var i = 0; i < onUnmap.length; ++i) {
      onUnmap[i]();
    }
    delete WebGPU.Internals.bufferOnUnmaps[bufferPtr];
  }
  buffer.destroy();
};

var warnOnce = text => {
  warnOnce.shown ||= {};
  if (!warnOnce.shown[text]) {
    warnOnce.shown[text] = 1;
    if (ENVIRONMENT_IS_NODE) text = "warning: " + text;
    err(text);
  }
};

var _emwgpuBufferGetMappedRange = (bufferPtr, offset, size) => {
  var buffer = WebGPU.getJsObject(bufferPtr);
  if (size == -1) size = undefined;
  var mapped;
  try {
    mapped = buffer.getMappedRange(offset, size);
  } catch (ex) {
    return 0;
  }
  var data = _memalign(16, mapped.byteLength);
  HEAPU8.fill(0, data, mapped.byteLength);
  WebGPU.Internals.bufferOnUnmaps[bufferPtr].push(() => {
    new Uint8Array(mapped).set(HEAPU8.subarray(data, data + mapped.byteLength));
    _free(data);
  });
  return data;
};

var _emwgpuBufferUnmap = bufferPtr => {
  var buffer = WebGPU.getJsObject(bufferPtr);
  var onUnmap = WebGPU.Internals.bufferOnUnmaps[bufferPtr];
  if (!onUnmap) {
    // Already unmapped
    return;
  }
  for (var i = 0; i < onUnmap.length; ++i) {
    onUnmap[i]();
  }
  delete WebGPU.Internals.bufferOnUnmaps[bufferPtr];
  buffer.unmap();
};

var _emwgpuDelete = ptr => {
  delete WebGPU.Internals.jsObjects[ptr];
};

var _emwgpuDeviceCreateBuffer = (devicePtr, descriptor, bufferPtr) => {
  var mappedAtCreation = !!(HEAPU32[(((descriptor) + (32)) >> 2)]);
  var desc = {
    "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4),
    "usage": HEAPU32[(((descriptor) + (16)) >> 2)],
    "size": readI53FromI64((descriptor) + (24)),
    "mappedAtCreation": mappedAtCreation
  };
  var device = WebGPU.getJsObject(devicePtr);
  var buffer;
  try {
    buffer = device.createBuffer(desc);
  } catch (ex) {
    // The only exception should be RangeError if mapping at creation ran out of memory.
    return false;
  }
  WebGPU.Internals.jsObjectInsert(bufferPtr, buffer);
  if (mappedAtCreation) {
    WebGPU.Internals.bufferOnUnmaps[bufferPtr] = [];
  }
  return true;
};

function _emwgpuDeviceCreateComputePipelineAsync(devicePtr, futureId_low, futureId_high, descriptor, pipelinePtr) {
  var futureId = convertI32PairToI53Checked(futureId_low, futureId_high);
  var desc = WebGPU.makeComputePipelineDesc(descriptor);
  var device = WebGPU.getJsObject(devicePtr);
  // createComputePipelineAsync
  WebGPU.Internals.futureInsert(futureId, device.createComputePipelineAsync(desc).then(pipeline => {
    // createComputePipelineAsync fulfilled
    callUserCallback(() => {
      WebGPU.Internals.jsObjectInsert(pipelinePtr, pipeline);
      _emwgpuOnCreateComputePipelineCompleted(futureId, 1, pipelinePtr, 0);
    });
  }, pipelineError => {
    // createComputePipelineAsync rejected
    callUserCallback(() => {
      var sp = stackSave();
      var messagePtr = stringToUTF8OnStack(pipelineError.message);
      var status = pipelineError.reason === "validation" ? 3 : pipelineError.reason === "internal" ? 4 : 0;
      _emwgpuOnCreateComputePipelineCompleted(futureId, status, pipelinePtr, messagePtr);
      stackRestore(sp);
    });
  }));
}

function _emwgpuDeviceCreateRenderPipelineAsync(devicePtr, futureId_low, futureId_high, descriptor, pipelinePtr) {
  var futureId = convertI32PairToI53Checked(futureId_low, futureId_high);
  var desc = WebGPU.makeRenderPipelineDesc(descriptor);
  var device = WebGPU.getJsObject(devicePtr);
  // createRenderPipelineAsync
  WebGPU.Internals.futureInsert(futureId, device.createRenderPipelineAsync(desc).then(pipeline => {
    // createRenderPipelineAsync fulfilled
    callUserCallback(() => {
      WebGPU.Internals.jsObjectInsert(pipelinePtr, pipeline);
      _emwgpuOnCreateRenderPipelineCompleted(futureId, 1, pipelinePtr, 0);
    });
  }, pipelineError => {
    // createRenderPipelineAsync rejected
    callUserCallback(() => {
      var sp = stackSave();
      var messagePtr = stringToUTF8OnStack(pipelineError.message);
      var status = pipelineError.reason === "validation" ? 3 : pipelineError.reason === "internal" ? 4 : 0;
      _emwgpuOnCreateRenderPipelineCompleted(futureId, status, pipelinePtr, messagePtr);
      stackRestore(sp);
    });
  }));
}

var _emwgpuDeviceCreateShaderModule = (devicePtr, descriptor, shaderModulePtr) => {
  var nextInChainPtr = HEAPU32[((descriptor) >> 2)];
  var sType = HEAP32[(((nextInChainPtr) + (4)) >> 2)];
  var desc = {
    "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4),
    "code": ""
  };
  switch (sType) {
   case 2:
    {
      desc["code"] = WebGPU.makeStringFromStringView(nextInChainPtr + 8);
      break;
    }
  }
  var device = WebGPU.getJsObject(devicePtr);
  WebGPU.Internals.jsObjectInsert(shaderModulePtr, device.createShaderModule(desc));
};

var _emwgpuDeviceDestroy = devicePtr => {
  const device = WebGPU.getJsObject(devicePtr);
  // Remove the onuncapturederror handler which holds a pointer to the WGPUDevice.
  device.onuncapturederror = null;
  device.destroy();
};

var _emwgpuWaitAny = (futurePtr, futureCount, timeoutMSPtr) => {
  abort("TODO: Implement asyncify-free WaitAny for timeout=0");
};

var ENV = {};

var getExecutableName = () => thisProgram;

var getEnvStrings = () => {
  if (!getEnvStrings.strings) {
    // Default values.
    var lang = (globalThis.navigator?.language ?? "C").replace("-", "_") + ".UTF-8";
    var env = {
      "USER": "web_user",
      "LOGNAME": "web_user",
      "PATH": "/",
      "PWD": "/",
      "HOME": "/home/web_user",
      "LANG": lang,
      "_": getExecutableName()
    };
    // Apply the user-provided values, if any.
    for (var x in ENV) {
      // x is a key in ENV; if ENV[x] is undefined, that means it was
      // explicitly set to be so. We allow user code to do that to
      // force variables with default values to remain unset.
      if (ENV[x] === undefined) delete env[x]; else env[x] = ENV[x];
    }
    var strings = [];
    for (var x in env) {
      strings.push(`${x}=${env[x]}`);
    }
    getEnvStrings.strings = strings;
  }
  return getEnvStrings.strings;
};

var _environ_get = (__environ, environ_buf) => {
  var bufSize = 0;
  var envp = 0;
  for (var string of getEnvStrings()) {
    var ptr = environ_buf + bufSize;
    HEAPU32[(((__environ) + (envp)) >> 2)] = ptr;
    bufSize += stringToUTF8(string, ptr, Infinity) + 1;
    envp += 4;
  }
  return 0;
};

var _environ_sizes_get = (penviron_count, penviron_buf_size) => {
  var strings = getEnvStrings();
  HEAPU32[((penviron_count) >> 2)] = strings.length;
  var bufSize = 0;
  for (var string of strings) {
    bufSize += lengthBytesUTF8(string) + 1;
  }
  HEAPU32[((penviron_buf_size) >> 2)] = bufSize;
  return 0;
};

function _fd_close(fd) {
  try {
    var stream = SYSCALLS.getStreamFromFD(fd);
    FS.close(stream);
    return 0;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return e.errno;
  }
}

const EWOULDBLOCK = 6;

/** @param {number=} offset */ var doReadv = (stream, iov, iovcnt, offset) => {
  var ret = 0;
  for (var i = 0; i < iovcnt; i++) {
    var ptr = HEAPU32[((iov) >> 2)];
    var len = HEAPU32[(((iov) + (4)) >> 2)];
    iov += 8;
    try {
      var curr = FS.read(stream, HEAP8, ptr, len, offset);
    } catch (e) {
      // On a non-blocking stream a subsequent read may would-block after we
      // already gathered data. POSIX readv is a single gather-read: return
      // what we have rather than failing the whole call.
      if (ret > 0 && e instanceof FS.ErrnoError && (e.errno == EAGAIN || e.errno == EWOULDBLOCK)) {
        break;
      }
      throw e;
    }
    if (curr < 0) return -1;
    ret += curr;
    if (curr < len) break;
    // nothing more to read
    if (typeof offset !== "undefined") {
      offset += curr;
    }
  }
  return ret;
};

function _fd_pread(fd, iov, iovcnt, offset_low, offset_high, pnum) {
  var offset = convertI32PairToI53Checked(offset_low, offset_high);
  try {
    if (isNaN(offset)) return EFBIG;
    var stream = SYSCALLS.getStreamFromFD(fd);
    var num = doReadv(stream, iov, iovcnt, offset);
    HEAPU32[((pnum) >> 2)] = num;
    return 0;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return e.errno;
  }
}

function _fd_read(fd, iov, iovcnt, pnum) {
  try {
    var stream = SYSCALLS.getStreamFromFD(fd);
    var num = doReadv(stream, iov, iovcnt);
    HEAPU32[((pnum) >> 2)] = num;
    return 0;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return e.errno;
  }
}

function _fd_seek(fd, offset_low, offset_high, whence, newOffset) {
  var offset = convertI32PairToI53Checked(offset_low, offset_high);
  try {
    if (isNaN(offset)) return EFBIG;
    var stream = SYSCALLS.getStreamFromFD(fd);
    FS.llseek(stream, offset, whence);
    (tempI64 = [ stream.position >>> 0, (tempDouble = stream.position, (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0) ], 
    HEAP32[((newOffset) >> 2)] = tempI64[0], HEAP32[(((newOffset) + (4)) >> 2)] = tempI64[1]);
    if (stream.getdents && !offset && whence === SEEK_SET) stream.getdents = null;
    // reset readdir state
    return 0;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return e.errno;
  }
}

/** @param {number=} offset */ var doWritev = (stream, iov, iovcnt, offset) => {
  // Gather all iovecs into one contiguous buffer and issue a single
  // FS.write, matching POSIX writev's single gather-write semantics (as
  // __syscall_sendmsg already does). Per-iovec writes fragment a stream
  // socket send into multiple segments, breaking stream byte semantics.
  if (iovcnt == 1) {
    // Single iovec: write directly from HEAP8, no gather buffer needed.
    return FS.write(stream, HEAP8, HEAPU32[((iov) >> 2)], HEAPU32[(((iov) + (4)) >> 2)], offset);
  }
  var total = 0;
  for (var i = 0, p = iov; i < iovcnt; i++, p += 8) {
    total += HEAPU32[(((p) + (4)) >> 2)];
  }
  var view = new Uint8Array(total);
  var voff = 0;
  for (var i = 0; i < iovcnt; i++, iov += 8) {
    var ptr = HEAPU32[((iov) >> 2)];
    var len = HEAPU32[(((iov) + (4)) >> 2)];
    view.set(HEAPU8.subarray(ptr, ptr + len), voff);
    voff += len;
  }
  return FS.write(stream, view, 0, total, offset);
};

function _fd_write(fd, iov, iovcnt, pnum) {
  try {
    var stream = SYSCALLS.getStreamFromFD(fd);
    var num = doWritev(stream, iov, iovcnt);
    HEAPU32[((pnum) >> 2)] = num;
    return 0;
  } catch (e) {
    if (typeof FS === "undefined" || !(e.name === "ErrnoError")) throw e;
    return e.errno;
  }
}

var _emscripten_glActiveTexture = x0 => GLctx.activeTexture(x0);

var _emscripten_glAttachShader = (program, shader) => {
  GLctx.attachShader(GL.programs[program], GL.shaders[shader]);
};

var _emscripten_glBindAttribLocation = (program, index, name) => {
  GLctx.bindAttribLocation(GL.programs[program], index, UTF8ToString(name));
};

const GL_PIXEL_PACK_BUFFER = 35051;

const GL_PIXEL_UNPACK_BUFFER = 35052;

var _emscripten_glBindBuffer = (target, buffer) => {
  // Calling glBindBuffer with an unknown buffer will implicitly create a
  // new one.  Here we bypass `GL.counter` and directly using the ID passed
  // in.
  if (buffer && !GL.buffers[buffer]) {
    var b = GLctx.createBuffer();
    b.name = buffer;
    GL.buffers[buffer] = b;
  }
  if (target == GL_ARRAY_BUFFER) {
    GLctx.currentArrayBufferBinding = buffer;
  } else if (target == GL_ELEMENT_ARRAY_BUFFER) {
    GLctx.currentElementArrayBufferBinding = buffer;
  }
  if (target == GL_PIXEL_PACK_BUFFER) {
    // In WebGL 2 glReadPixels entry point, we need to use a different WebGL 2
    // API function call when a buffer is bound to
    // GL_PIXEL_PACK_BUFFER_BINDING point, so must keep track whether that
    // binding point is non-null to know what is the proper API function to
    // call.
    GLctx.currentPixelPackBufferBinding = buffer;
  } else if (target == GL_PIXEL_UNPACK_BUFFER) {
    // In WebGL 2 gl(Compressed)Tex(Sub)Image[23]D entry points, we need to
    // use a different WebGL 2 API function call when a buffer is bound to
    // GL_PIXEL_UNPACK_BUFFER_BINDING point, so must keep track whether that
    // binding point is non-null to know what is the proper API function to
    // call.
    GLctx.currentPixelUnpackBufferBinding = buffer;
  }
  GLctx.bindBuffer(target, GL.buffers[buffer]);
};

var _emscripten_glBindBufferBase = (target, index, buffer) => {
  GLctx.bindBufferBase(target, index, GL.buffers[buffer]);
};

var _emscripten_glBindFramebuffer = (target, framebuffer) => {
  GLctx.bindFramebuffer(target, GL.framebuffers[framebuffer]);
};

var _emscripten_glBindTexture = (target, texture) => {
  GLctx.bindTexture(target, GL.textures[texture]);
};

var _emscripten_glBindVertexArray = vao => {
  GLctx.bindVertexArray(GL.vaos[vao]);
  var ibo = GLctx.getParameter(GL_ELEMENT_ARRAY_BUFFER_BINDING);
  GLctx.currentElementArrayBufferBinding = ibo ? (ibo.name | 0) : 0;
};

var _emscripten_glBlendEquation = x0 => GLctx.blendEquation(x0);

var _emscripten_glBlendFunc = (x0, x1) => GLctx.blendFunc(x0, x1);

var _emscripten_glBufferData = (target, size, data, usage) => {
  if (GL.currentContext.version >= 2) {
    // If size is zero, WebGL would interpret uploading the whole input
    // arraybuffer (starting from given offset), which would not make sense in
    // WebAssembly, so avoid uploading if size is zero. However we must still
    // call bufferData to establish a backing storage of zero bytes.
    if (data && size) {
      GLctx.bufferData(target, HEAPU8, usage, data, size);
    } else {
      GLctx.bufferData(target, size, usage);
    }
    return;
  }
  // N.b. here first form specifies a heap subarray, second form an integer
  // size, so the ?: code here is polymorphic. It is advised to avoid
  // randomly mixing both uses in calling code, to avoid any potential JS
  // engine JIT issues.
  GLctx.bufferData(target, data ? HEAPU8.subarray(data, data + size) : size, usage);
};

var _emscripten_glClear = x0 => GLctx.clear(x0);

var _emscripten_glClearColor = (x0, x1, x2, x3) => GLctx.clearColor(x0, x1, x2, x3);

var convertI32PairToI53 = (lo, hi) => (lo >>> 0) + hi * 4294967296;

var _emscripten_glClientWaitSync = (sync, flags, timeout_low, timeout_high) => {
  // WebGL2 vs GLES3 differences: in GLES3, the timeout parameter is a uint64, where 0xFFFFFFFFFFFFFFFFULL means GL_TIMEOUT_IGNORED.
  // In JS, there's no 64-bit value types, so instead timeout is taken to be signed, and GL_TIMEOUT_IGNORED is given value -1.
  // Inherently the value accepted in the timeout is lossy, and can't take in arbitrary u64 bit pattern (but most likely doesn't matter)
  // See https://registry.khronos.org/webgl/specs/latest/2.0/#5.15
  var timeout = convertI32PairToI53(timeout_low, timeout_high);
  return GLctx.clientWaitSync(GL.syncs[sync], flags, timeout);
};

var _emscripten_glColorMask = (red, green, blue, alpha) => {
  GLctx.colorMask(!!red, !!green, !!blue, !!alpha);
};

var _emscripten_glCompileShader = shader => {
  GLctx.compileShader(GL.shaders[shader]);
};

var _emscripten_glCreateProgram = () => {
  var id = GL.getNewId(GL.programs);
  var program = GLctx.createProgram();
  // Store additional information needed for each shader program:
  program.name = id;
  // Lazy cache results of
  // glGetProgramiv(GL_ACTIVE_UNIFORM_MAX_LENGTH/GL_ACTIVE_ATTRIBUTE_MAX_LENGTH/GL_ACTIVE_UNIFORM_BLOCK_MAX_NAME_LENGTH)
  program.maxUniformLength = program.maxAttributeLength = program.maxUniformBlockNameLength = 0;
  program.uniformIdCounter = 1;
  GL.programs[id] = program;
  return id;
};

var _emscripten_glCreateShader = shaderType => {
  var id = GL.getNewId(GL.shaders);
  GL.shaders[id] = GLctx.createShader(shaderType);
  return id;
};

var _emscripten_glDeleteBuffers = (n, buffers) => {
  for (var i = 0; i < n; i++) {
    var id = HEAP32[(((buffers) + (i * 4)) >> 2)];
    var buffer = GL.buffers[id];
    // From spec: "glDeleteBuffers silently ignores 0's and names that do not
    // correspond to existing buffer objects."
    if (!buffer) continue;
    GLctx.deleteBuffer(buffer);
    buffer.name = 0;
    GL.buffers[id] = null;
    if (id == GLctx.currentArrayBufferBinding) GLctx.currentArrayBufferBinding = 0;
    if (id == GLctx.currentElementArrayBufferBinding) GLctx.currentElementArrayBufferBinding = 0;
    if (id == GLctx.currentPixelPackBufferBinding) GLctx.currentPixelPackBufferBinding = 0;
    if (id == GLctx.currentPixelUnpackBufferBinding) GLctx.currentPixelUnpackBufferBinding = 0;
  }
};

var _emscripten_glDeleteFramebuffers = (n, framebuffers) => {
  for (var i = 0; i < n; ++i) {
    var id = HEAP32[(((framebuffers) + (i * 4)) >> 2)];
    var framebuffer = GL.framebuffers[id];
    if (!framebuffer) continue;
    // GL spec: "glDeleteFramebuffers silently ignores 0s and names that do not correspond to existing framebuffer objects".
    GLctx.deleteFramebuffer(framebuffer);
    framebuffer.name = 0;
    GL.framebuffers[id] = null;
  }
};

const GL_INVALID_VALUE = 1281;

var _emscripten_glDeleteProgram = id => {
  if (!id) return;
  var program = GL.programs[id];
  if (!program) {
    // glDeleteProgram actually signals an error when deleting a nonexisting
    // object, unlike some other GL delete functions.
    GL.recordError(GL_INVALID_VALUE);
    return;
  }
  GLctx.deleteProgram(program);
  program.name = 0;
  GL.programs[id] = null;
};

var _emscripten_glDeleteShader = id => {
  if (!id) return;
  var shader = GL.shaders[id];
  if (!shader) {
    // glDeleteShader actually signals an error when deleting a nonexisting
    // object, unlike some other GL delete functions.
    GL.recordError(GL_INVALID_VALUE);
    return;
  }
  GLctx.deleteShader(shader);
  GL.shaders[id] = null;
};

var _emscripten_glDeleteSync = id => {
  if (!id) return;
  var sync = GL.syncs[id];
  if (!sync) {
    // glDeleteSync signals an error when deleting a nonexisting object, unlike some other GL delete functions.
    GL.recordError(GL_INVALID_VALUE);
    return;
  }
  GLctx.deleteSync(sync);
  sync.name = 0;
  GL.syncs[id] = null;
};

var _emscripten_glDeleteTextures = (n, textures) => {
  for (var i = 0; i < n; i++) {
    var id = HEAP32[(((textures) + (i * 4)) >> 2)];
    var texture = GL.textures[id];
    // GL spec: "glDeleteTextures silently ignores 0s and names that do not
    // correspond to existing textures".
    if (!texture) continue;
    GLctx.deleteTexture(texture);
    texture.name = 0;
    GL.textures[id] = null;
  }
};

var _emscripten_glDeleteVertexArrays = (n, vaos) => {
  for (var i = 0; i < n; i++) {
    var id = HEAP32[(((vaos) + (i * 4)) >> 2)];
    GLctx.deleteVertexArray(GL.vaos[id]);
    GL.vaos[id] = null;
  }
};

var _emscripten_glDetachShader = (program, shader) => {
  GLctx.detachShader(GL.programs[program], GL.shaders[shader]);
};

var _emscripten_glDisable = x0 => GLctx.disable(x0);

var _emscripten_glDisableVertexAttribArray = index => {
  var cb = GL.currentContext.clientBuffers[index];
  if (!cb) {
    GL.recordError(GL_INVALID_VALUE);
    return;
  }
  cb.enabled = false;
  GLctx.disableVertexAttribArray(index);
};

var _emscripten_glDrawArrays = (mode, first, count) => {
  // bind any client-side buffers
  GL.preDrawHandleClientVertexAttribBindings(first + count);
  GLctx.drawArrays(mode, first, count);
  GL.postDrawHandleClientVertexAttribBindings();
};

var tempFixedLengthArray = [];

var _emscripten_glDrawBuffers = (n, bufs) => {
  var bufArray = tempFixedLengthArray[n];
  for (var i = 0; i < n; i++) {
    bufArray[i] = HEAP32[(((bufs) + (i * 4)) >> 2)];
  }
  GLctx.drawBuffers(bufArray);
};

var _emscripten_glEnable = x0 => GLctx.enable(x0);

var _emscripten_glEnableVertexAttribArray = index => {
  var cb = GL.currentContext.clientBuffers[index];
  if (!cb) {
    GL.recordError(GL_INVALID_VALUE);
    return;
  }
  cb.enabled = true;
  GLctx.enableVertexAttribArray(index);
};

var _emscripten_glFenceSync = (condition, flags) => {
  var sync = GLctx.fenceSync(condition, flags);
  if (sync) {
    var id = GL.getNewId(GL.syncs);
    sync.name = id;
    GL.syncs[id] = sync;
    return id;
  }
  return 0;
};

var _emscripten_glFinish = () => GLctx.finish();

var _emscripten_glFlush = () => GLctx.flush();

var _emscripten_glFramebufferTexture2D = (target, attachment, textarget, texture, level) => {
  GLctx.framebufferTexture2D(target, attachment, textarget, GL.textures[texture], level);
};

var _emscripten_glFramebufferTextureLayer = (target, attachment, texture, level, layer) => {
  GLctx.framebufferTextureLayer(target, attachment, GL.textures[texture], level, layer);
};

var _emscripten_glGenBuffers = (n, buffers) => {
  GL.genObject(n, buffers, "createBuffer", GL.buffers);
};

var _emscripten_glGenFramebuffers = (n, ids) => {
  GL.genObject(n, ids, "createFramebuffer", GL.framebuffers);
};

var _emscripten_glGenTextures = (n, textures) => {
  GL.genObject(n, textures, "createTexture", GL.textures);
};

var _emscripten_glGenVertexArrays = (n, arrays) => {
  GL.genObject(n, arrays, "createVertexArray", GL.vaos);
};

var _emscripten_glGetAttribLocation = (program, name) => GLctx.getAttribLocation(GL.programs[program], UTF8ToString(name));

const GL_NO_ERROR = 0;

var _emscripten_glGetError = () => {
  var error = GLctx.getError() || GL.lastError;
  GL.lastError = GL_NO_ERROR;
  return error;
};

const EM_FUNC_SIG_PARAM_F = 2;

const EM_FUNC_SIG_PARAM_B = 4;

const EM_FUNC_SIG_PARAM_I = 0;

const EM_FUNC_SIG_PARAM_J = 1;

const GL_COMPRESSED_TEXTURE_FORMATS = 34467;

const GL_COPY_READ_BUFFER_BINDING = 36662;

const GL_COPY_WRITE_BUFFER_BINDING = 36663;

const GL_CURRENT_PROGRAM = 35725;

const GL_FRAMEBUFFER_BINDING = 36006;

const GL_INVALID_ENUM = 1280;

const GL_MAJOR_VERSION = 33307;

const GL_MINOR_VERSION = 33308;

const GL_NUM_COMPRESSED_TEXTURE_FORMATS = 34466;

const GL_NUM_EXTENSIONS = 33309;

const GL_NUM_PROGRAM_BINARY_FORMATS = 34814;

const GL_NUM_SHADER_BINARY_FORMATS = 36345;

const GL_PIXEL_PACK_BUFFER_BINDING = 35053;

const GL_PIXEL_UNPACK_BUFFER_BINDING = 35055;

const GL_READ_FRAMEBUFFER_BINDING = 36010;

const GL_RENDERBUFFER_BINDING = 36007;

const GL_SAMPLER_BINDING = 35097;

const GL_SHADER_BINARY_FORMATS = 36344;

const GL_SHADER_COMPILER = 36346;

const GL_TEXTURE_BINDING_2D = 32873;

const GL_TEXTURE_BINDING_2D_ARRAY = 35869;

const GL_TEXTURE_BINDING_3D = 32874;

const GL_TEXTURE_BINDING_CUBE_MAP = 34068;

const GL_TRANSFORM_FEEDBACK_BINDING = 36389;

const GL_TRANSFORM_FEEDBACK_BUFFER_BINDING = 35983;

const GL_UNIFORM_BUFFER_BINDING = 35368;

const GL_VERTEX_ARRAY_BINDING = 34229;

var webglGetExtensions = () => {
  var exts = getEmscriptenSupportedExtensions(GLctx);
  exts = exts.concat(exts.map(e => "GL_" + e));
  return exts;
};

var emscriptenWebGLGet = (name_, p, type) => {
  // Guard against user passing a null pointer.
  // Note that GLES2 spec does not say anything about how passing a null
  // pointer should be treated.  Testing on desktop core GL 3, the application
  // crashes on glGetIntegerv to a null pointer, but better to report an error
  // instead of doing anything random.
  if (!p) {
    GL.recordError(GL_INVALID_VALUE);
    return;
  }
  var ret = undefined;
  switch (name_) {
   // Handle a few trivial GLES values
    case GL_SHADER_COMPILER:
    ret = 1;
    break;

   case GL_SHADER_BINARY_FORMATS:
    if (type != EM_FUNC_SIG_PARAM_I && type != EM_FUNC_SIG_PARAM_J) {
      GL.recordError(GL_INVALID_ENUM);
    }
    // Do not write anything to the out pointer, since no binary formats are
    // supported.
    return;

   case GL_NUM_PROGRAM_BINARY_FORMATS:
   case GL_NUM_SHADER_BINARY_FORMATS:
    ret = 0;
    break;

   case GL_NUM_COMPRESSED_TEXTURE_FORMATS:
    // WebGL doesn't have GL_NUM_COMPRESSED_TEXTURE_FORMATS (it's obsolete
    // since GL_COMPRESSED_TEXTURE_FORMATS returns a JS array that can be
    // queried for length), so implement it ourselves to allow C++ GLES2
    // code to get the length.
    var formats = GLctx.getParameter(GL_COMPRESSED_TEXTURE_FORMATS);
    ret = formats ? formats.length : 0;
    break;

   case GL_NUM_EXTENSIONS:
    if (GL.currentContext.version < 2) {
      // Calling GLES3/WebGL2 function with a GLES2/WebGL1 context
      GL.recordError(GL_INVALID_OPERATION);
      return;
    }
    ret = webglGetExtensions().length;
    break;

   case GL_MAJOR_VERSION:
   case GL_MINOR_VERSION:
    if (GL.currentContext.version < 2) {
      GL.recordError(GL_INVALID_ENUM);
      return;
    }
    ret = name_ == GL_MAJOR_VERSION ? 3 : 0;
    // return version 3.0
    break;
  }
  if (ret === undefined) {
    var result = GLctx.getParameter(name_);
    switch (typeof result) {
     case "number":
      ret = result;
      break;

     case "boolean":
      ret = result ? 1 : 0;
      break;

     case "string":
      GL.recordError(GL_INVALID_ENUM);
      return;

     case "object":
      if (result === null) {
        // null is a valid result for some (e.g., which buffer is bound -
        // perhaps nothing is bound), but otherwise can mean an invalid
        // name_, which we need to report as an error
        switch (name_) {
         case GL_ARRAY_BUFFER_BINDING:
         case GL_CURRENT_PROGRAM:
         case GL_ELEMENT_ARRAY_BUFFER_BINDING:
         case GL_FRAMEBUFFER_BINDING:
         // or GL_DRAW_FRAMEBUFFER_BINDING
          case GL_RENDERBUFFER_BINDING:
         case GL_TEXTURE_BINDING_2D:
         case GL_VERTEX_ARRAY_BINDING:
         // or WebGL 1 extension OES_vertex_array_object GL_VERTEX_ARRAY_BINDING_OES
          case GL_COPY_READ_BUFFER_BINDING:
         // or GL_COPY_READ_BUFFER
          case GL_COPY_WRITE_BUFFER_BINDING:
         // or GL_COPY_WRITE_BUFFER
          case GL_PIXEL_PACK_BUFFER_BINDING:
         case GL_PIXEL_UNPACK_BUFFER_BINDING:
         case GL_READ_FRAMEBUFFER_BINDING:
         case GL_SAMPLER_BINDING:
         case GL_TEXTURE_BINDING_2D_ARRAY:
         case GL_TEXTURE_BINDING_3D:
         case GL_TRANSFORM_FEEDBACK_BINDING:
         case GL_TRANSFORM_FEEDBACK_BUFFER_BINDING:
         case GL_UNIFORM_BUFFER_BINDING:
         case GL_TEXTURE_BINDING_CUBE_MAP:
          {
            ret = 0;
            break;
          }

         default:
          {
            GL.recordError(GL_INVALID_ENUM);
            return;
          }
        }
      } else if (result instanceof Float32Array || result instanceof Uint32Array || result instanceof Int32Array || result instanceof Array) {
        for (var i = 0; i < result.length; ++i) {
          switch (type) {
           case EM_FUNC_SIG_PARAM_I:
            HEAP32[(((p) + (i * 4)) >> 2)] = result[i];
            break;

           case EM_FUNC_SIG_PARAM_F:
            HEAPF32[(((p) + (i * 4)) >> 2)] = result[i];
            break;

           case EM_FUNC_SIG_PARAM_B:
            HEAP8[(p) + (i)] = result[i] ? 1 : 0;
            break;
          }
        }
        return;
      } else {
        try {
          ret = result.name | 0;
        } catch (e) {
          GL.recordError(GL_INVALID_ENUM);
          err(`GL_INVALID_ENUM in glGet${type}v: Unknown object returned from WebGL getParameter(${name_})! (error: ${e})`);
          return;
        }
      }
      break;

     default:
      GL.recordError(GL_INVALID_ENUM);
      err(`GL_INVALID_ENUM in glGet${type}v: Native code calling glGet${type}v(${name_}) and it returns ${result} of type ${typeof (result)}!`);
      return;
    }
  }
  switch (type) {
   case EM_FUNC_SIG_PARAM_J:
    writeI53ToI64(p, ret);
    break;

   case EM_FUNC_SIG_PARAM_I:
    HEAP32[((p) >> 2)] = ret;
    break;

   case EM_FUNC_SIG_PARAM_F:
    HEAPF32[((p) >> 2)] = ret;
    break;

   case EM_FUNC_SIG_PARAM_B:
    HEAP8[p] = ret ? 1 : 0;
    break;
  }
};

var _emscripten_glGetFloatv = (name_, p) => emscriptenWebGLGet(name_, p, EM_FUNC_SIG_PARAM_F);

var _emscripten_glGetIntegerv = (name_, p) => emscriptenWebGLGet(name_, p, EM_FUNC_SIG_PARAM_I);

const GL_ACTIVE_ATTRIBUTES = 35721;

const GL_ACTIVE_ATTRIBUTE_MAX_LENGTH = 35722;

const GL_ACTIVE_UNIFORMS = 35718;

const GL_ACTIVE_UNIFORM_BLOCKS = 35382;

const GL_ACTIVE_UNIFORM_BLOCK_MAX_NAME_LENGTH = 35381;

const GL_ACTIVE_UNIFORM_MAX_LENGTH = 35719;

const GL_INFO_LOG_LENGTH = 35716;

var _emscripten_glGetProgramiv = (program, pname, p) => {
  if (!p) {
    // GLES2 specification does not specify how to behave if p is a null
    // pointer. Since calling this function does not make sense if p == null,
    // issue a GL error to notify user about it.
    GL.recordError(GL_INVALID_VALUE);
    return;
  }
  if (program >= GL.counter) {
    GL.recordError(GL_INVALID_VALUE);
    return;
  }
  program = GL.programs[program];
  if (pname == GL_INFO_LOG_LENGTH) {
    var log = GLctx.getProgramInfoLog(program);
    if (log === null) log = "(unknown error)";
    HEAP32[((p) >> 2)] = log.length + 1;
  } else if (pname == GL_ACTIVE_UNIFORM_MAX_LENGTH) {
    if (!program.maxUniformLength) {
      var numActiveUniforms = GLctx.getProgramParameter(program, GL_ACTIVE_UNIFORMS);
      for (var i = 0; i < numActiveUniforms; ++i) {
        program.maxUniformLength = Math.max(program.maxUniformLength, GLctx.getActiveUniform(program, i).name.length + 1);
      }
    }
    HEAP32[((p) >> 2)] = program.maxUniformLength;
  } else if (pname == GL_ACTIVE_ATTRIBUTE_MAX_LENGTH) {
    if (!program.maxAttributeLength) {
      var numActiveAttributes = GLctx.getProgramParameter(program, GL_ACTIVE_ATTRIBUTES);
      for (var i = 0; i < numActiveAttributes; ++i) {
        program.maxAttributeLength = Math.max(program.maxAttributeLength, GLctx.getActiveAttrib(program, i).name.length + 1);
      }
    }
    HEAP32[((p) >> 2)] = program.maxAttributeLength;
  } else if (pname == GL_ACTIVE_UNIFORM_BLOCK_MAX_NAME_LENGTH) {
    if (!program.maxUniformBlockNameLength) {
      var numActiveUniformBlocks = GLctx.getProgramParameter(program, GL_ACTIVE_UNIFORM_BLOCKS);
      for (var i = 0; i < numActiveUniformBlocks; ++i) {
        program.maxUniformBlockNameLength = Math.max(program.maxUniformBlockNameLength, GLctx.getActiveUniformBlockName(program, i).length + 1);
      }
    }
    HEAP32[((p) >> 2)] = program.maxUniformBlockNameLength;
  } else {
    HEAP32[((p) >> 2)] = GLctx.getProgramParameter(program, pname);
  }
};

var _emscripten_glGetShaderInfoLog = (shader, maxLength, length, infoLog) => {
  var log = GLctx.getShaderInfoLog(GL.shaders[shader]);
  if (log === null) log = "(unknown error)";
  var numBytesWrittenExclNull = (maxLength > 0 && infoLog) ? stringToUTF8(log, infoLog, maxLength) : 0;
  if (length) HEAP32[((length) >> 2)] = numBytesWrittenExclNull;
};

const GL_SHADER_SOURCE_LENGTH = 35720;

var _emscripten_glGetShaderiv = (shader, pname, p) => {
  if (!p) {
    // GLES2 specification does not specify how to behave if p is a null
    // pointer. Since calling this function does not make sense if p == null,
    // issue a GL error to notify user about it.
    GL.recordError(GL_INVALID_VALUE);
    return;
  }
  if (pname == GL_INFO_LOG_LENGTH) {
    var log = GLctx.getShaderInfoLog(GL.shaders[shader]);
    if (log === null) log = "(unknown error)";
    // The GLES2 specification says that if the shader has an empty info log,
    // a value of 0 is returned. Otherwise the log has a null char appended.
    // (An empty string is falsey, so we can just check that instead of
    // looking at log.length.)
    var logLength = log ? log.length + 1 : 0;
    HEAP32[((p) >> 2)] = logLength;
  } else if (pname == GL_SHADER_SOURCE_LENGTH) {
    var source = GLctx.getShaderSource(GL.shaders[shader]);
    // source may be a null, or the empty string, both of which are falsey
    // values that we report a 0 length for.
    var sourceLength = source ? source.length + 1 : 0;
    HEAP32[((p) >> 2)] = sourceLength;
  } else {
    HEAP32[((p) >> 2)] = GLctx.getShaderParameter(GL.shaders[shader], pname);
  }
};

const GL_EXTENSIONS = 7939;

const GL_RENDERER = 7937;

const GL_SHADING_LANGUAGE_VERSION = 35724;

const GL_UNMASKED_RENDERER_WEBGL = 37446;

const GL_UNMASKED_VENDOR_WEBGL = 37445;

const GL_VENDOR = 7936;

const GL_VERSION = 7938;

var _emscripten_glGetString = name_ => {
  var ret = GL.stringCache[name_];
  if (!ret) {
    switch (name_) {
     case GL_EXTENSIONS:
      ret = stringToNewUTF8(webglGetExtensions().join(" "));
      break;

     case GL_VENDOR:
     case GL_RENDERER:
     case GL_UNMASKED_VENDOR_WEBGL:
     case GL_UNMASKED_RENDERER_WEBGL:
      var s = GLctx.getParameter(name_);
      if (!s) {
        GL.recordError(GL_INVALID_ENUM);
      }
      ret = s ? stringToNewUTF8(s) : 0;
      break;

     case GL_VERSION:
      var webGLVersion = GLctx.getParameter(GL_VERSION);
      // return GLES version string corresponding to the version of the WebGL context
      var glVersion = `OpenGL ES 2.0 (${webGLVersion})`;
      if (GL.currentContext.version >= 2) glVersion = `OpenGL ES 3.0 (${webGLVersion})`;
      ret = stringToNewUTF8(glVersion);
      break;

     case GL_SHADING_LANGUAGE_VERSION:
      var glslVersion = GLctx.getParameter(GL_SHADING_LANGUAGE_VERSION);
      // extract the version number 'N.M' from the string 'WebGL GLSL ES N.M ...'
      var ver_re = /^WebGL GLSL ES ([0-9]\.[0-9][0-9]?)(?:$| .*)/;
      var ver_num = glslVersion.match(ver_re);
      if (ver_num !== null) {
        if (ver_num[1].length == 3) ver_num[1] = ver_num[1] + "0";
        // ensure minor version has 2 digits
        glslVersion = `OpenGL ES GLSL ES ${ver_num[1]} (${glslVersion})`;
      }
      ret = stringToNewUTF8(glslVersion);
      break;

     default:
      GL.recordError(GL_INVALID_ENUM);
    }
    GL.stringCache[name_] = ret;
  }
  return ret;
};

var _emscripten_glGetUniformBlockIndex = (program, uniformBlockName) => GLctx.getUniformBlockIndex(GL.programs[program], UTF8ToString(uniformBlockName));

/** @suppress {checkTypes} */ var jstoi_q = str => parseInt(str);

/** @noinline */ var webglGetLeftBracePos = name => name.slice(-1) == "]" && name.lastIndexOf("[");

var webglPrepareUniformLocationsBeforeFirstUse = program => {
  var uniformLocsById = program.uniformLocsById, // Maps GLuint -> WebGLUniformLocation
  uniformSizeAndIdsByName = program.uniformSizeAndIdsByName, // Maps name -> [uniform array length, GLuint]
  i, j;
  // On the first time invocation of glGetUniformLocation on this shader program:
  // initialize cache data structures and discover which uniforms are arrays.
  if (!uniformLocsById) {
    // maps GLint integer locations to WebGLUniformLocations
    program.uniformLocsById = uniformLocsById = {};
    // maps integer locations back to uniform name strings, so that we can lazily fetch uniform array locations
    program.uniformArrayNamesById = {};
    var numActiveUniforms = GLctx.getProgramParameter(program, GL_ACTIVE_UNIFORMS);
    for (i = 0; i < numActiveUniforms; ++i) {
      var u = GLctx.getActiveUniform(program, i);
      var nm = u.name;
      var sz = u.size;
      var lb = webglGetLeftBracePos(nm);
      var arrayName = lb > 0 ? nm.slice(0, lb) : nm;
      // Assign a new location.
      var id = program.uniformIdCounter;
      program.uniformIdCounter += sz;
      // Eagerly get the location of the uniformArray[0] base element.
      // The remaining indices >0 will be left for lazy evaluation to
      // improve performance. Those may never be needed to fetch, if the
      // application fills arrays always in full starting from the first
      // element of the array.
      uniformSizeAndIdsByName[arrayName] = [ sz, id ];
      // Store placeholder integers in place that highlight that these
      // >0 index locations are array indices pending population.
      for (j = 0; j < sz; ++j) {
        uniformLocsById[id] = j;
        program.uniformArrayNamesById[id++] = arrayName;
      }
    }
  }
};

var _emscripten_glGetUniformLocation = (program, name) => {
  name = UTF8ToString(name);
  if (program = GL.programs[program]) {
    webglPrepareUniformLocationsBeforeFirstUse(program);
    var uniformLocsById = program.uniformLocsById;
    // Maps GLuint -> WebGLUniformLocation
    var arrayIndex = 0;
    var uniformBaseName = name;
    // Invariant: when populating integer IDs for uniform locations, we must
    // maintain the precondition that arrays reside in contiguous addresses,
    // i.e. for a 'vec4 colors[10];', colors[4] must be at location
    // colors[0]+4.  However, user might call glGetUniformLocation(program,
    // "colors") for an array, so we cannot discover based on the user input
    // arguments whether the uniform we are dealing with is an array. The only
    // way to discover which uniforms are arrays is to enumerate over all the
    // active uniforms in the program.
    var leftBrace = webglGetLeftBracePos(name);
    // If user passed an array accessor "[index]", parse the array index off the accessor.
    if (leftBrace > 0) {
      arrayIndex = jstoi_q(name.slice(leftBrace + 1)) >>> 0;
      // "index]", coerce parseInt(']') with >>>0 to treat "foo[]" as "foo[0]" and foo[-1] as unsigned out-of-bounds.
      uniformBaseName = name.slice(0, leftBrace);
    }
    // Have we cached the location of this uniform before?
    // A pair [array length, GLint of the uniform location]
    var sizeAndId = program.uniformSizeAndIdsByName[uniformBaseName];
    // If a uniform with this name exists, and if its index is within the
    // array limits (if it's even an array), query the WebGLlocation, or
    // return an existing cached location.
    if (sizeAndId && arrayIndex < sizeAndId[0]) {
      arrayIndex += sizeAndId[1];
      // Add the base location of the uniform to the array index offset.
      if ((uniformLocsById[arrayIndex] = uniformLocsById[arrayIndex] || GLctx.getUniformLocation(program, name))) {
        return arrayIndex;
      }
    }
  } else {
    // N.b. we are currently unable to distinguish between GL program IDs that
    // never existed vs GL program IDs that have been deleted, so report
    // GL_INVALID_VALUE in both cases.
    GL.recordError(GL_INVALID_VALUE);
  }
  return -1;
};

var _emscripten_glLineWidth = x0 => GLctx.lineWidth(x0);

var _emscripten_glLinkProgram = program => {
  program = GL.programs[program];
  GLctx.linkProgram(program);
  // Invalidate earlier computed uniform->ID mappings, those have now become stale
  program.uniformLocsById = 0;
  // Mark as null-like so that glGetUniformLocation() knows to populate this again.
  program.uniformSizeAndIdsByName = {};
};

const GL_PACK_ROW_LENGTH = 3330;

const GL_UNPACK_ALIGNMENT = 3317;

const GL_UNPACK_ROW_LENGTH = 3314;

var _emscripten_glPixelStorei = (pname, param) => {
  if (pname == GL_UNPACK_ALIGNMENT) {
    GL.unpackAlignment = param;
  } else if (pname == GL_UNPACK_ROW_LENGTH) {
    GL.unpackRowLength = param;
  } else if (pname == GL_PACK_ROW_LENGTH) {
    GL.packRowLength = param;
  }
  GLctx.pixelStorei(pname, param);
};

const GL_DEPTH_COMPONENT = 6402;

var colorChannelsInGlTextureFormat = format => {
  // Micro-optimizations for size: map format to size by subtracting smallest
  // enum value (0x1902) from all values first.  Also omit the most common
  // size value (1) from the list, which is assumed by formats not on the
  // list.
  var colorChannels = {
    // [GL_DEPTH_COMPONENT - GL_DEPTH_COMPONENT]: 1,
    // [GL_ALPHA - GL_DEPTH_COMPONENT]: 1,
    5: 3,
    6: 4,
    // [GL_LUMINANCE - GL_DEPTH_COMPONENT]: 1,
    8: 2,
    29502: 3,
    29504: 4,
    // [GL_RED - GL_DEPTH_COMPONENT]: 1,
    26917: 2,
    26918: 2,
    // [GL_RED_INTEGER - GL_DEPTH_COMPONENT]: 1,
    29846: 3,
    29847: 4
  };
  return colorChannels[format - GL_DEPTH_COMPONENT] || 1;
};

var computeUnpackAlignedImageSize = (width, height, sizePerPixel) => {
  function roundedToNextMultipleOf(x, y) {
    return (x + y - 1) & -y;
  }
  var plainRowSize = (GL.unpackRowLength || width) * sizePerPixel;
  var alignedRowSize = roundedToNextMultipleOf(plainRowSize, GL.unpackAlignment);
  return height * alignedRowSize;
};

const GL_BYTE = 5120;

const GL_FLOAT = 5126;

const GL_INT = 5124;

const GL_SHORT = 5122;

const GL_UNSIGNED_BYTE = 5121;

const GL_UNSIGNED_INT = 5125;

const GL_UNSIGNED_INT_10F_11F_11F_REV = 35899;

const GL_UNSIGNED_INT_24_8 = 34042;

const GL_UNSIGNED_INT_2_10_10_10_REV = 33640;

const GL_UNSIGNED_INT_5_9_9_9_REV = 35902;

var heapObjectForWebGLType = type => {
  // Micro-optimization for size: Subtract lowest GL enum number (0x1400/* GL_BYTE */) from type to compare
  // smaller values for the heap, for shorter generated code size.
  // Also the type HEAPU16 is not tested for explicitly, but any unrecognized type will return out HEAPU16.
  // (since most types are HEAPU16)
  type -= GL_BYTE;
  if (type == GL_BYTE - GL_BYTE) return HEAP8;
  if (type == GL_UNSIGNED_BYTE - GL_BYTE) return HEAPU8;
  if (type == GL_SHORT - GL_BYTE) return HEAP16;
  if (type == GL_INT - GL_BYTE) return HEAP32;
  if (type == GL_FLOAT - GL_BYTE) return HEAPF32;
  if (type == GL_UNSIGNED_INT - GL_BYTE || type == GL_UNSIGNED_INT_24_8 - GL_BYTE || type == GL_UNSIGNED_INT_2_10_10_10_REV - GL_BYTE || type == GL_UNSIGNED_INT_10F_11F_11F_REV - GL_BYTE || type == GL_UNSIGNED_INT_5_9_9_9_REV - GL_BYTE) return HEAPU32;
  return HEAPU16;
};

var toTypedArrayIndex = (pointer, heap) => pointer >>> (31 - Math.clz32(heap.BYTES_PER_ELEMENT));

var emscriptenWebGLGetTexPixelData = (type, format, width, height, pixels) => {
  var heap = heapObjectForWebGLType(type);
  var sizePerPixel = colorChannelsInGlTextureFormat(format) * heap.BYTES_PER_ELEMENT;
  var bytes = computeUnpackAlignedImageSize(width, height, sizePerPixel);
  return heap.subarray(toTypedArrayIndex(pixels, heap), toTypedArrayIndex(pixels + bytes, heap));
};

var _emscripten_glReadPixels = (x, y, width, height, format, type, pixels) => {
  if (GL.currentContext.version >= 2) {
    if (GLctx.currentPixelPackBufferBinding) {
      GLctx.readPixels(x, y, width, height, format, type, pixels);
      return;
    }
    var heap = heapObjectForWebGLType(type);
    var target = toTypedArrayIndex(pixels, heap);
    GLctx.readPixels(x, y, width, height, format, type, heap, target);
    return;
  }
  var stride = Math.max(width, GL.packRowLength);
  var pixelData = emscriptenWebGLGetTexPixelData(type, format, stride, height, pixels);
  if (!pixelData) {
    GL.recordError(GL_INVALID_ENUM);
    return;
  }
  GLctx.readPixels(x, y, width, height, format, type, pixelData);
};

var _emscripten_glShaderSource = (shader, count, string, length) => {
  var source = GL.getSource(shader, count, string, length);
  GLctx.shaderSource(GL.shaders[shader], source);
};

var _emscripten_glTexImage2D = (target, level, internalFormat, width, height, border, format, type, pixels) => {
  if (GL.currentContext.version >= 2) {
    if (GLctx.currentPixelUnpackBufferBinding) {
      GLctx.texImage2D(target, level, internalFormat, width, height, border, format, type, pixels);
      return;
    }
    if (pixels) {
      var heap = heapObjectForWebGLType(type);
      var index = toTypedArrayIndex(pixels, heap);
      GLctx.texImage2D(target, level, internalFormat, width, height, border, format, type, heap, index);
      return;
    }
  }
  var pixelData = pixels ? emscriptenWebGLGetTexPixelData(type, format, width, height, pixels) : null;
  GLctx.texImage2D(target, level, internalFormat, width, height, border, format, type, pixelData);
};

var _emscripten_glTexParameterfv = (target, pname, params) => {
  var param = HEAPF32[((params) >> 2)];
  GLctx.texParameterf(target, pname, param);
};

var _emscripten_glTexParameteri = (x0, x1, x2) => GLctx.texParameteri(x0, x1, x2);

var _emscripten_glTexStorage2D = (x0, x1, x2, x3, x4) => GLctx.texStorage2D(x0, x1, x2, x3, x4);

var _emscripten_glTexStorage3D = (x0, x1, x2, x3, x4, x5) => GLctx.texStorage3D(x0, x1, x2, x3, x4, x5);

var _emscripten_glTexSubImage2D = (target, level, xoffset, yoffset, width, height, format, type, pixels) => {
  if (GL.currentContext.version >= 2) {
    if (GLctx.currentPixelUnpackBufferBinding) {
      GLctx.texSubImage2D(target, level, xoffset, yoffset, width, height, format, type, pixels);
      return;
    }
    if (pixels) {
      var heap = heapObjectForWebGLType(type);
      GLctx.texSubImage2D(target, level, xoffset, yoffset, width, height, format, type, heap, toTypedArrayIndex(pixels, heap));
      return;
    }
  }
  var pixelData = pixels ? emscriptenWebGLGetTexPixelData(type, format, width, height, pixels) : null;
  GLctx.texSubImage2D(target, level, xoffset, yoffset, width, height, format, type, pixelData);
};

var _emscripten_glTexSubImage3D = (target, level, xoffset, yoffset, zoffset, width, height, depth, format, type, pixels) => {
  if (GLctx.currentPixelUnpackBufferBinding) {
    GLctx.texSubImage3D(target, level, xoffset, yoffset, zoffset, width, height, depth, format, type, pixels);
  } else if (pixels) {
    var heap = heapObjectForWebGLType(type);
    GLctx.texSubImage3D(target, level, xoffset, yoffset, zoffset, width, height, depth, format, type, heap, toTypedArrayIndex(pixels, heap));
  } else {
    GLctx.texSubImage3D(target, level, xoffset, yoffset, zoffset, width, height, depth, format, type, null);
  }
};

var webglGetProgramUniformLocation = (program, location) => {
  if (program) {
    var webglLoc = program.uniformLocsById[location];
    // program.uniformLocsById[location] stores either an integer, or a
    // WebGLUniformLocation.
    // If an integer, we have not yet bound the location, so do it now. The
    // integer value specifies the array index we should bind to.
    if (typeof webglLoc === "number") {
      program.uniformLocsById[location] = webglLoc = GLctx.getUniformLocation(program, program.uniformArrayNamesById[location] + (webglLoc > 0 ? `[${webglLoc}]` : ""));
    }
    // Else an already cached WebGLUniformLocation, return it.
    // In GLES, calling glUniform*() with a location that is neither -1 nor a
    // valid uniform location of the program generates GL_INVALID_OPERATION.
    // WebGL API would silently ignore null/undefined locations (those would
    // be the same scenario as -1 in native GLES), so we must manually raise
    // the error here. 
    // However, we cannot enable this when -sGL_EXPLICIT_UNIFORM_LOCATION is used,
    // since explicit locations of a uniform that the linker deemed inactive must
    // be silently ignored, and the locations taken up by inactive uniforms are
    // currently not being tracked.
    if (!webglLoc && location != -1) GL.recordError(GL_INVALID_OPERATION);
    return webglLoc;
  } else {
    GL.recordError(GL_INVALID_OPERATION);
  }
};

var webglGetUniformLocation = location => webglGetProgramUniformLocation(GLctx.currentProgram, location);

var _emscripten_glUniform1f = (location, v0) => {
  GLctx.uniform1f(webglGetUniformLocation(location), v0);
};

const GL_POOL_TEMP_BUFFERS_SIZE = 288;

var miniTempWebGLFloatBuffers = [];

var _emscripten_glUniform1fv = (location, count, value) => {
  if (GL.currentContext.version >= 2) {
    count && GLctx.uniform1fv(webglGetUniformLocation(location), HEAPF32, ((value) >> 2), count);
    return;
  }
  if (count <= GL_POOL_TEMP_BUFFERS_SIZE) {
    // avoid allocation when uploading few enough uniforms
    var view = miniTempWebGLFloatBuffers[count];
    for (var i = 0; i < count; ++i) {
      view[i] = HEAPF32[(((value) + (4 * i)) >> 2)];
    }
  } else {
    var view = HEAPF32.subarray(((value) >> 2), ((value + count * 4) >> 2));
  }
  GLctx.uniform1fv(webglGetUniformLocation(location), view);
};

var _emscripten_glUniform1i = (location, v0) => {
  GLctx.uniform1i(webglGetUniformLocation(location), v0);
};

var _emscripten_glUniform2f = (location, v0, v1) => {
  GLctx.uniform2f(webglGetUniformLocation(location), v0, v1);
};

var _emscripten_glUniform2fv = (location, count, value) => {
  if (GL.currentContext.version >= 2) {
    count && GLctx.uniform2fv(webglGetUniformLocation(location), HEAPF32, ((value) >> 2), count * 2);
    return;
  }
  if (count <= GL_POOL_TEMP_BUFFERS_SIZE / 2) {
    // avoid allocation when uploading few enough uniforms
    count *= 2;
    var view = miniTempWebGLFloatBuffers[count];
    for (var i = 0; i < count; i += 2) {
      view[i] = HEAPF32[(((value) + (4 * i)) >> 2)];
      view[i + 1] = HEAPF32[(((value) + (4 * i + 4)) >> 2)];
    }
  } else {
    var view = HEAPF32.subarray(((value) >> 2), ((value + count * 8) >> 2));
  }
  GLctx.uniform2fv(webglGetUniformLocation(location), view);
};

var _emscripten_glUniform3f = (location, v0, v1, v2) => {
  GLctx.uniform3f(webglGetUniformLocation(location), v0, v1, v2);
};

var _emscripten_glUniform4f = (location, v0, v1, v2, v3) => {
  GLctx.uniform4f(webglGetUniformLocation(location), v0, v1, v2, v3);
};

var _emscripten_glUniform4fv = (location, count, value) => {
  if (GL.currentContext.version >= 2) {
    count && GLctx.uniform4fv(webglGetUniformLocation(location), HEAPF32, ((value) >> 2), count * 4);
    return;
  }
  if (count <= GL_POOL_TEMP_BUFFERS_SIZE / 4) {
    // avoid allocation when uploading few enough uniforms
    var view = miniTempWebGLFloatBuffers[4 * count];
    // hoist the heap out of the loop for size and for pthreads+growth.
    var heap = HEAPF32;
    value = ((value) >> 2);
    count *= 4;
    for (var i = 0; i < count; i += 4) {
      var dst = value + i;
      view[i] = heap[dst];
      view[i + 1] = heap[dst + 1];
      view[i + 2] = heap[dst + 2];
      view[i + 3] = heap[dst + 3];
    }
  } else {
    var view = HEAPF32.subarray(((value) >> 2), ((value + count * 16) >> 2));
  }
  GLctx.uniform4fv(webglGetUniformLocation(location), view);
};

var miniTempWebGLIntBuffers = [];

var _emscripten_glUniform4iv = (location, count, value) => {
  if (GL.currentContext.version >= 2) {
    count && GLctx.uniform4iv(webglGetUniformLocation(location), HEAP32, ((value) >> 2), count * 4);
    return;
  }
  if (count <= GL_POOL_TEMP_BUFFERS_SIZE / 4) {
    // avoid allocation when uploading few enough uniforms
    count *= 4;
    var view = miniTempWebGLIntBuffers[count];
    for (var i = 0; i < count; i += 4) {
      view[i] = HEAP32[(((value) + (4 * i)) >> 2)];
      view[i + 1] = HEAP32[(((value) + (4 * i + 4)) >> 2)];
      view[i + 2] = HEAP32[(((value) + (4 * i + 8)) >> 2)];
      view[i + 3] = HEAP32[(((value) + (4 * i + 12)) >> 2)];
    }
  } else {
    var view = HEAP32.subarray(((value) >> 2), ((value + count * 16) >> 2));
  }
  GLctx.uniform4iv(webglGetUniformLocation(location), view);
};

var _emscripten_glUniformBlockBinding = (program, uniformBlockIndex, uniformBlockBinding) => {
  program = GL.programs[program];
  GLctx.uniformBlockBinding(program, uniformBlockIndex, uniformBlockBinding);
};

var _emscripten_glUniformMatrix2fv = (location, count, transpose, value) => {
  if (GL.currentContext.version >= 2) {
    count && GLctx.uniformMatrix2fv(webglGetUniformLocation(location), !!transpose, HEAPF32, ((value) >> 2), count * 4);
    return;
  }
  if (count <= GL_POOL_TEMP_BUFFERS_SIZE / 4) {
    // avoid allocation when uploading few enough uniforms
    count *= 4;
    var view = miniTempWebGLFloatBuffers[count];
    for (var i = 0; i < count; i += 4) {
      view[i] = HEAPF32[(((value) + (4 * i)) >> 2)];
      view[i + 1] = HEAPF32[(((value) + (4 * i + 4)) >> 2)];
      view[i + 2] = HEAPF32[(((value) + (4 * i + 8)) >> 2)];
      view[i + 3] = HEAPF32[(((value) + (4 * i + 12)) >> 2)];
    }
  } else {
    var view = HEAPF32.subarray(((value) >> 2), ((value + count * 16) >> 2));
  }
  GLctx.uniformMatrix2fv(webglGetUniformLocation(location), !!transpose, view);
};

var _emscripten_glUniformMatrix3fv = (location, count, transpose, value) => {
  if (GL.currentContext.version >= 2) {
    count && GLctx.uniformMatrix3fv(webglGetUniformLocation(location), !!transpose, HEAPF32, ((value) >> 2), count * 9);
    return;
  }
  if (count <= GL_POOL_TEMP_BUFFERS_SIZE / 9) {
    // avoid allocation when uploading few enough uniforms
    count *= 9;
    var view = miniTempWebGLFloatBuffers[count];
    for (var i = 0; i < count; i += 9) {
      view[i] = HEAPF32[(((value) + (4 * i)) >> 2)];
      view[i + 1] = HEAPF32[(((value) + (4 * i + 4)) >> 2)];
      view[i + 2] = HEAPF32[(((value) + (4 * i + 8)) >> 2)];
      view[i + 3] = HEAPF32[(((value) + (4 * i + 12)) >> 2)];
      view[i + 4] = HEAPF32[(((value) + (4 * i + 16)) >> 2)];
      view[i + 5] = HEAPF32[(((value) + (4 * i + 20)) >> 2)];
      view[i + 6] = HEAPF32[(((value) + (4 * i + 24)) >> 2)];
      view[i + 7] = HEAPF32[(((value) + (4 * i + 28)) >> 2)];
      view[i + 8] = HEAPF32[(((value) + (4 * i + 32)) >> 2)];
    }
  } else {
    var view = HEAPF32.subarray(((value) >> 2), ((value + count * 36) >> 2));
  }
  GLctx.uniformMatrix3fv(webglGetUniformLocation(location), !!transpose, view);
};

var _emscripten_glUniformMatrix4fv = (location, count, transpose, value) => {
  if (GL.currentContext.version >= 2) {
    count && GLctx.uniformMatrix4fv(webglGetUniformLocation(location), !!transpose, HEAPF32, ((value) >> 2), count * 16);
    return;
  }
  if (count <= GL_POOL_TEMP_BUFFERS_SIZE / 16) {
    // avoid allocation when uploading few enough uniforms
    var view = miniTempWebGLFloatBuffers[16 * count];
    // hoist the heap out of the loop for size and for pthreads+growth.
    var heap = HEAPF32;
    value = ((value) >> 2);
    count *= 16;
    for (var i = 0; i < count; i += 16) {
      var dst = value + i;
      view[i] = heap[dst];
      view[i + 1] = heap[dst + 1];
      view[i + 2] = heap[dst + 2];
      view[i + 3] = heap[dst + 3];
      view[i + 4] = heap[dst + 4];
      view[i + 5] = heap[dst + 5];
      view[i + 6] = heap[dst + 6];
      view[i + 7] = heap[dst + 7];
      view[i + 8] = heap[dst + 8];
      view[i + 9] = heap[dst + 9];
      view[i + 10] = heap[dst + 10];
      view[i + 11] = heap[dst + 11];
      view[i + 12] = heap[dst + 12];
      view[i + 13] = heap[dst + 13];
      view[i + 14] = heap[dst + 14];
      view[i + 15] = heap[dst + 15];
    }
  } else {
    var view = HEAPF32.subarray(((value) >> 2), ((value + count * 64) >> 2));
  }
  GLctx.uniformMatrix4fv(webglGetUniformLocation(location), !!transpose, view);
};

var _emscripten_glUseProgram = program => {
  program = GL.programs[program];
  GLctx.useProgram(program);
  // Record the currently active program so that we can access the uniform
  // mapping table of that program.
  GLctx.currentProgram = program;
};

var _emscripten_glVertexAttribPointer = (index, size, type, normalized, stride, ptr) => {
  var cb = GL.currentContext.clientBuffers[index];
  if (!cb) {
    GL.recordError(GL_INVALID_VALUE);
    return;
  }
  if (!GLctx.currentArrayBufferBinding) {
    cb.size = size;
    cb.type = type;
    cb.normalized = normalized;
    cb.stride = stride;
    cb.ptr = ptr;
    cb.clientside = true;
    cb.vertexAttribPointerAdaptor = /** @this {WebGLRenderingContext} */ function(index, size, type, normalized, stride, ptr) {
      this.vertexAttribPointer(index, size, type, normalized, stride, ptr);
    };
    return;
  }
  cb.clientside = false;
  GLctx.vertexAttribPointer(index, size, type, !!normalized, stride, ptr);
};

var _emscripten_glViewport = (x0, x1, x2, x3) => GLctx.viewport(x0, x1, x2, x3);

function _mediapipe_find_canvas_event_target(canvasSelector) {
  let target = findCanvasEventTarget(canvasSelector);
  // WebGPU-on-worker uses this function to try to grab the canvas, but
  // doesn't have a DOM element to find. So as a quick patch, if the default
  // behavior is unsuccessful here then we try a webgpu canvas property
  // which is set by the user directly on the Module, much like how our old
  // pipeline used the Module.canvas property. See b/265271517 for details.
  if (Module && !target) {
    target = Module.canvasWebGpu;
  }
  return Emval.toHandle(target);
}

function _mediapipe_webgl_tex_image_drawable(drawableHandle) {
  const drawable = Emval.toValue(drawableHandle);
  GLctx.texImage2D(GLctx.TEXTURE_2D, 0, GLctx.RGBA, GLctx.RGBA, GLctx.UNSIGNED_BYTE, drawable);
}

var _random_get = (buffer, size) => randomFill(HEAPU8.subarray(buffer, buffer + size));

var _wgpuCommandEncoderBeginComputePass = (encoderPtr, descriptor) => {
  var desc;
  if (descriptor) {
    desc = {
      "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4),
      "timestampWrites": WebGPU.makePassTimestampWrites(HEAPU32[(((descriptor) + (12)) >> 2)])
    };
  }
  var commandEncoder = WebGPU.getJsObject(encoderPtr);
  var ptr = _emwgpuCreateComputePassEncoder(0);
  WebGPU.Internals.jsObjectInsert(ptr, commandEncoder.beginComputePass(desc));
  return ptr;
};

var _wgpuCommandEncoderBeginRenderPass = (encoderPtr, descriptor) => {
  function makeColorAttachment(caPtr) {
    var viewPtr = HEAPU32[(((caPtr) + (4)) >> 2)];
    if (viewPtr === 0) {
      // Null `view` means no attachment in this slot.
      return undefined;
    }
    var depthSlice = HEAPU32[(((caPtr) + (8)) >> 2)];
    if (depthSlice == 4294967295) depthSlice = undefined;
    return {
      "view": WebGPU.getJsObject(viewPtr),
      "depthSlice": depthSlice,
      "resolveTarget": WebGPU.getJsObject(HEAPU32[(((caPtr) + (12)) >> 2)]),
      "clearValue": WebGPU.makeColor(caPtr + 24),
      "loadOp": WebGPU.LoadOp[HEAP32[(((caPtr) + (16)) >> 2)]],
      "storeOp": WebGPU.StoreOp[HEAP32[(((caPtr) + (20)) >> 2)]]
    };
  }
  function makeColorAttachments(count, caPtr) {
    var attachments = [];
    for (var i = 0; i < count; ++i) {
      attachments.push(makeColorAttachment(caPtr + 56 * i));
    }
    return attachments;
  }
  function makeDepthStencilAttachment(dsaPtr) {
    if (dsaPtr === 0) return undefined;
    return {
      "view": WebGPU.getJsObject(HEAPU32[(((dsaPtr) + (4)) >> 2)]),
      "depthClearValue": HEAPF32[(((dsaPtr) + (16)) >> 2)],
      "depthLoadOp": WebGPU.LoadOp[HEAP32[(((dsaPtr) + (8)) >> 2)]],
      "depthStoreOp": WebGPU.StoreOp[HEAP32[(((dsaPtr) + (12)) >> 2)]],
      "depthReadOnly": !!(HEAPU32[(((dsaPtr) + (20)) >> 2)]),
      "stencilClearValue": HEAPU32[(((dsaPtr) + (32)) >> 2)],
      "stencilLoadOp": WebGPU.LoadOp[HEAP32[(((dsaPtr) + (24)) >> 2)]],
      "stencilStoreOp": WebGPU.StoreOp[HEAP32[(((dsaPtr) + (28)) >> 2)]],
      "stencilReadOnly": !!(HEAPU32[(((dsaPtr) + (36)) >> 2)])
    };
  }
  function makeRenderPassDescriptor(descriptor) {
    var nextInChainPtr = HEAPU32[((descriptor) >> 2)];
    var maxDrawCount = undefined;
    if (nextInChainPtr !== 0) {
      var sType = HEAP32[(((nextInChainPtr) + (4)) >> 2)];
      var renderPassMaxDrawCount = nextInChainPtr;
      // Note: The user could have passed a really huge value here, which is technically valid in
      // C but will not be allowed by WebGPU in JS because of [EnforceRange]. We intentionally
      // ignore that case because it's not useful - apps can just pick a smaller maxDrawCount.
      maxDrawCount = readI53FromI64((renderPassMaxDrawCount) + (8));
    }
    var desc = {
      "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4),
      "colorAttachments": makeColorAttachments(HEAPU32[(((descriptor) + (12)) >> 2)], HEAPU32[(((descriptor) + (16)) >> 2)]),
      "depthStencilAttachment": makeDepthStencilAttachment(HEAPU32[(((descriptor) + (20)) >> 2)]),
      "occlusionQuerySet": WebGPU.getJsObject(HEAPU32[(((descriptor) + (24)) >> 2)]),
      "timestampWrites": WebGPU.makePassTimestampWrites(HEAPU32[(((descriptor) + (28)) >> 2)]),
      "maxDrawCount": maxDrawCount
    };
    return desc;
  }
  var desc = makeRenderPassDescriptor(descriptor);
  var commandEncoder = WebGPU.getJsObject(encoderPtr);
  var ptr = _emwgpuCreateRenderPassEncoder(0);
  WebGPU.Internals.jsObjectInsert(ptr, commandEncoder.beginRenderPass(desc));
  return ptr;
};

var _wgpuCommandEncoderCopyBufferToTexture = (encoderPtr, srcPtr, dstPtr, copySizePtr) => {
  var commandEncoder = WebGPU.getJsObject(encoderPtr);
  var copySize = WebGPU.makeExtent3D(copySizePtr);
  commandEncoder.copyBufferToTexture(WebGPU.makeTexelCopyBufferInfo(srcPtr), WebGPU.makeTexelCopyTextureInfo(dstPtr), copySize);
};

var _wgpuCommandEncoderCopyTextureToBuffer = (encoderPtr, srcPtr, dstPtr, copySizePtr) => {
  var commandEncoder = WebGPU.getJsObject(encoderPtr);
  var copySize = WebGPU.makeExtent3D(copySizePtr);
  commandEncoder.copyTextureToBuffer(WebGPU.makeTexelCopyTextureInfo(srcPtr), WebGPU.makeTexelCopyBufferInfo(dstPtr), copySize);
};

var _wgpuCommandEncoderCopyTextureToTexture = (encoderPtr, srcPtr, dstPtr, copySizePtr) => {
  var commandEncoder = WebGPU.getJsObject(encoderPtr);
  var copySize = WebGPU.makeExtent3D(copySizePtr);
  commandEncoder.copyTextureToTexture(WebGPU.makeTexelCopyTextureInfo(srcPtr), WebGPU.makeTexelCopyTextureInfo(dstPtr), copySize);
};

var _wgpuCommandEncoderFinish = (encoderPtr, descriptor) => {
  // TODO: Use the descriptor.
  var commandEncoder = WebGPU.getJsObject(encoderPtr);
  var ptr = _emwgpuCreateCommandBuffer(0);
  WebGPU.Internals.jsObjectInsert(ptr, commandEncoder.finish());
  return ptr;
};

var _wgpuComputePassEncoderDispatchWorkgroups = (passPtr, x, y, z) => {
  var pass = WebGPU.getJsObject(passPtr);
  pass.dispatchWorkgroups(x, y, z);
};

var _wgpuComputePassEncoderEnd = passPtr => {
  var pass = WebGPU.getJsObject(passPtr);
  pass.end();
};

var _wgpuComputePassEncoderSetBindGroup = (passPtr, groupIndex, groupPtr, dynamicOffsetCount, dynamicOffsetsPtr) => {
  var pass = WebGPU.getJsObject(passPtr);
  var group = WebGPU.getJsObject(groupPtr);
  if (dynamicOffsetCount == 0) {
    pass.setBindGroup(groupIndex, group);
  } else {
    pass.setBindGroup(groupIndex, group, HEAPU32, ((dynamicOffsetsPtr) >> 2), dynamicOffsetCount);
  }
};

var _wgpuComputePassEncoderSetPipeline = (passPtr, pipelinePtr) => {
  var pass = WebGPU.getJsObject(passPtr);
  var pipeline = WebGPU.getJsObject(pipelinePtr);
  pass.setPipeline(pipeline);
};

var _wgpuComputePipelineGetBindGroupLayout = (pipelinePtr, groupIndex) => {
  var pipeline = WebGPU.getJsObject(pipelinePtr);
  var ptr = _emwgpuCreateBindGroupLayout(0);
  WebGPU.Internals.jsObjectInsert(ptr, pipeline.getBindGroupLayout(groupIndex));
  return ptr;
};

var _wgpuDeviceCreateBindGroup = (devicePtr, descriptor) => {
  function makeEntry(entryPtr) {
    var bufferPtr = HEAPU32[(((entryPtr) + (8)) >> 2)];
    var samplerPtr = HEAPU32[(((entryPtr) + (32)) >> 2)];
    var textureViewPtr = HEAPU32[(((entryPtr) + (36)) >> 2)];
    var externalTexturePtr = 0;
    WebGPU.iterateExtensions(entryPtr, {
      14: ptr => {
        externalTexturePtr = HEAPU32[(((ptr) + (8)) >> 2)];
      }
    });
    var resource;
    if (bufferPtr) {
      // Note the sentinel UINT64_MAX will be read as -1.
      var size = readI53FromI64((entryPtr) + (24));
      if (size == -1) size = undefined;
      resource = {
        "buffer": WebGPU.getJsObject(bufferPtr),
        "offset": readI53FromI64((entryPtr) + (16)),
        "size": size
      };
    } else {
      resource = WebGPU.getJsObject(samplerPtr || textureViewPtr || externalTexturePtr);
    }
    return {
      "binding": HEAPU32[(((entryPtr) + (4)) >> 2)],
      "resource": resource
    };
  }
  function makeEntries(count, entriesPtrs) {
    var entries = [];
    for (var i = 0; i < count; ++i) {
      entries.push(makeEntry(entriesPtrs + 40 * i));
    }
    return entries;
  }
  var desc = {
    "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4),
    "layout": WebGPU.getJsObject(HEAPU32[(((descriptor) + (12)) >> 2)]),
    "entries": makeEntries(HEAPU32[(((descriptor) + (16)) >> 2)], HEAPU32[(((descriptor) + (20)) >> 2)])
  };
  var device = WebGPU.getJsObject(devicePtr);
  var ptr = _emwgpuCreateBindGroup(0);
  WebGPU.Internals.jsObjectInsert(ptr, device.createBindGroup(desc));
  return ptr;
};

var _wgpuDeviceCreateBindGroupLayout = (devicePtr, descriptor) => {
  function makeBufferEntry(substructPtr) {
    var typeInt = HEAPU32[(((substructPtr) + (4)) >> 2)];
    if (!typeInt) return undefined;
    return {
      "type": WebGPU.BufferBindingType[typeInt],
      "hasDynamicOffset": !!(HEAPU32[(((substructPtr) + (8)) >> 2)]),
      "minBindingSize": readI53FromI64((substructPtr) + (16))
    };
  }
  function makeSamplerEntry(substructPtr) {
    var typeInt = HEAPU32[(((substructPtr) + (4)) >> 2)];
    if (!typeInt) return undefined;
    return {
      "type": WebGPU.SamplerBindingType[typeInt]
    };
  }
  function makeTextureEntry(substructPtr) {
    var sampleTypeInt = HEAPU32[(((substructPtr) + (4)) >> 2)];
    if (!sampleTypeInt) return undefined;
    return {
      "sampleType": WebGPU.TextureSampleType[sampleTypeInt],
      "viewDimension": WebGPU.TextureViewDimension[HEAP32[(((substructPtr) + (8)) >> 2)]],
      "multisampled": !!(HEAPU32[(((substructPtr) + (12)) >> 2)])
    };
  }
  function makeStorageTextureEntry(substructPtr) {
    var accessInt = HEAPU32[(((substructPtr) + (4)) >> 2)];
    if (!accessInt) return undefined;
    return {
      "access": WebGPU.StorageTextureAccess[accessInt],
      "format": WebGPU.TextureFormat[HEAP32[(((substructPtr) + (8)) >> 2)]],
      "viewDimension": WebGPU.TextureViewDimension[HEAP32[(((substructPtr) + (12)) >> 2)]]
    };
  }
  function makeEntry(entryPtr) {
    var entry = {
      "binding": HEAPU32[(((entryPtr) + (4)) >> 2)],
      "visibility": HEAPU32[(((entryPtr) + (8)) >> 2)],
      "buffer": makeBufferEntry(entryPtr + 24),
      "sampler": makeSamplerEntry(entryPtr + 48),
      "texture": makeTextureEntry(entryPtr + 56),
      "storageTexture": makeStorageTextureEntry(entryPtr + 72)
    };
    WebGPU.iterateExtensions(entryPtr, {
      13: ptr => {
        entry["externalTexture"] = {};
      }
    });
    return entry;
  }
  function makeEntries(count, entriesPtrs) {
    var entries = [];
    for (var i = 0; i < count; ++i) {
      entries.push(makeEntry(entriesPtrs + 88 * i));
    }
    return entries;
  }
  var desc = {
    "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4),
    "entries": makeEntries(HEAPU32[(((descriptor) + (12)) >> 2)], HEAPU32[(((descriptor) + (16)) >> 2)])
  };
  var device = WebGPU.getJsObject(devicePtr);
  var ptr = _emwgpuCreateBindGroupLayout(0);
  WebGPU.Internals.jsObjectInsert(ptr, device.createBindGroupLayout(desc));
  return ptr;
};

var _wgpuDeviceCreateCommandEncoder = (devicePtr, descriptor) => {
  var desc;
  if (descriptor) {
    desc = {
      "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4)
    };
  }
  var device = WebGPU.getJsObject(devicePtr);
  var ptr = _emwgpuCreateCommandEncoder(0);
  WebGPU.Internals.jsObjectInsert(ptr, device.createCommandEncoder(desc));
  return ptr;
};

var _wgpuDeviceCreateComputePipeline = (devicePtr, descriptor) => {
  var desc = WebGPU.makeComputePipelineDesc(descriptor);
  var device = WebGPU.getJsObject(devicePtr);
  var ptr = _emwgpuCreateComputePipeline(0);
  WebGPU.Internals.jsObjectInsert(ptr, device.createComputePipeline(desc));
  return ptr;
};

var _wgpuDeviceCreatePipelineLayout = (devicePtr, descriptor) => {
  var bglCount = HEAPU32[(((descriptor) + (12)) >> 2)];
  var bglPtr = HEAPU32[(((descriptor) + (16)) >> 2)];
  var bgls = [];
  for (var i = 0; i < bglCount; ++i) {
    bgls.push(WebGPU.getJsObject(HEAPU32[(((bglPtr) + (4 * i)) >> 2)]));
  }
  var desc = {
    "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4),
    "bindGroupLayouts": bgls,
    "immediateSize": HEAPU32[(((descriptor) + (20)) >> 2)]
  };
  var device = WebGPU.getJsObject(devicePtr);
  var ptr = _emwgpuCreatePipelineLayout(0);
  WebGPU.Internals.jsObjectInsert(ptr, device.createPipelineLayout(desc));
  return ptr;
};

var _wgpuDeviceCreateRenderPipeline = (devicePtr, descriptor) => {
  var desc = WebGPU.makeRenderPipelineDesc(descriptor);
  var device = WebGPU.getJsObject(devicePtr);
  var ptr = _emwgpuCreateRenderPipeline(0);
  WebGPU.Internals.jsObjectInsert(ptr, device.createRenderPipeline(desc));
  return ptr;
};

var _wgpuDeviceCreateSampler = (devicePtr, descriptor) => {
  var desc;
  if (descriptor) {
    desc = {
      "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4),
      "addressModeU": WebGPU.AddressMode[HEAP32[(((descriptor) + (12)) >> 2)]],
      "addressModeV": WebGPU.AddressMode[HEAP32[(((descriptor) + (16)) >> 2)]],
      "addressModeW": WebGPU.AddressMode[HEAP32[(((descriptor) + (20)) >> 2)]],
      "magFilter": WebGPU.FilterMode[HEAP32[(((descriptor) + (24)) >> 2)]],
      "minFilter": WebGPU.FilterMode[HEAP32[(((descriptor) + (28)) >> 2)]],
      "mipmapFilter": WebGPU.MipmapFilterMode[HEAP32[(((descriptor) + (32)) >> 2)]],
      "lodMinClamp": HEAPF32[(((descriptor) + (36)) >> 2)],
      "lodMaxClamp": HEAPF32[(((descriptor) + (40)) >> 2)],
      "compare": WebGPU.CompareFunction[HEAP32[(((descriptor) + (44)) >> 2)]],
      "maxAnisotropy": HEAPU16[(((descriptor) + (48)) >> 1)]
    };
  }
  var device = WebGPU.getJsObject(devicePtr);
  var ptr = _emwgpuCreateSampler(0);
  WebGPU.Internals.jsObjectInsert(ptr, device.createSampler(desc));
  return ptr;
};

var _wgpuDeviceCreateTexture = (devicePtr, descriptor) => {
  var nextInChainPtr = HEAPU32[((descriptor) >> 2)];
  var textureBindingViewDimension;
  if (nextInChainPtr !== 0) {
    var sType = HEAP32[(((nextInChainPtr) + (4)) >> 2)];
    var textureBindingViewDimensionDescriptor = nextInChainPtr;
    textureBindingViewDimension = WebGPU.TextureViewDimension[HEAP32[(((textureBindingViewDimensionDescriptor) + (8)) >> 2)]];
  }
  var desc = {
    "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4),
    "size": WebGPU.makeExtent3D(descriptor + 28),
    "mipLevelCount": HEAPU32[(((descriptor) + (44)) >> 2)],
    "sampleCount": HEAPU32[(((descriptor) + (48)) >> 2)],
    "dimension": WebGPU.TextureDimension[HEAP32[(((descriptor) + (24)) >> 2)]],
    "format": WebGPU.TextureFormat[HEAP32[(((descriptor) + (40)) >> 2)]],
    "usage": HEAPU32[(((descriptor) + (16)) >> 2)],
    "textureBindingViewDimension": textureBindingViewDimension
  };
  var viewFormatCount = HEAPU32[(((descriptor) + (52)) >> 2)];
  if (viewFormatCount) {
    var viewFormatsPtr = HEAPU32[(((descriptor) + (56)) >> 2)];
    // viewFormatsPtr pointer to an array of TextureFormat which is an enum of size uint32_t
    desc["viewFormats"] = Array.from(HEAP32.subarray(((viewFormatsPtr) >> 2), ((viewFormatsPtr + viewFormatCount * 4) >> 2)), format => WebGPU.TextureFormat[format]);
  }
  var device = WebGPU.getJsObject(devicePtr);
  var ptr = _emwgpuCreateTexture(0);
  WebGPU.Internals.jsObjectInsert(ptr, device.createTexture(desc));
  return ptr;
};

var _wgpuQueueSubmit = (queuePtr, commandCount, commands) => {
  var queue = WebGPU.getJsObject(queuePtr);
  var cmds = Array.from(HEAP32.subarray(((commands) >> 2), ((commands + commandCount * 4) >> 2)), id => WebGPU.getJsObject(id));
  queue.submit(cmds);
};

function _wgpuQueueWriteBuffer(queuePtr, bufferPtr, bufferOffset_low, bufferOffset_high, data, size) {
  var bufferOffset = convertI32PairToI53Checked(bufferOffset_low, bufferOffset_high);
  var queue = WebGPU.getJsObject(queuePtr);
  var buffer = WebGPU.getJsObject(bufferPtr);
  // There is a size limitation for ArrayBufferView. Work around by passing in a subarray
  // instead of the whole heap. crbug.com/1201109
  var subarray = HEAPU8.subarray(data, data + size);
  queue.writeBuffer(buffer, bufferOffset, subarray, 0, size);
}

var _wgpuQueueWriteTexture = (queuePtr, destinationPtr, data, dataSize, dataLayoutPtr, writeSizePtr) => {
  var queue = WebGPU.getJsObject(queuePtr);
  var destination = WebGPU.makeTexelCopyTextureInfo(destinationPtr);
  var dataLayout = WebGPU.makeTexelCopyBufferLayout(dataLayoutPtr);
  var writeSize = WebGPU.makeExtent3D(writeSizePtr);
  // This subarray isn't strictly necessary, but helps work around an issue
  // where Chromium makes a copy of the entire heap. crbug.com/1134457
  var subarray = HEAPU8.subarray(data, data + dataSize);
  queue.writeTexture(destination, subarray, dataLayout, writeSize);
};

var _wgpuRenderPassEncoderDraw = (passPtr, vertexCount, instanceCount, firstVertex, firstInstance) => {
  firstVertex >>>= 0;
  firstInstance >>>= 0;
  var pass = WebGPU.getJsObject(passPtr);
  pass.draw(vertexCount, instanceCount, firstVertex, firstInstance);
};

var _wgpuRenderPassEncoderEnd = encoderPtr => {
  var encoder = WebGPU.getJsObject(encoderPtr);
  encoder.end();
};

var _wgpuRenderPassEncoderSetBindGroup = (passPtr, groupIndex, groupPtr, dynamicOffsetCount, dynamicOffsetsPtr) => {
  var pass = WebGPU.getJsObject(passPtr);
  var group = WebGPU.getJsObject(groupPtr);
  if (dynamicOffsetCount == 0) {
    pass.setBindGroup(groupIndex, group);
  } else {
    pass.setBindGroup(groupIndex, group, HEAPU32, ((dynamicOffsetsPtr) >> 2), dynamicOffsetCount);
  }
};

var _wgpuRenderPassEncoderSetPipeline = (passPtr, pipelinePtr) => {
  var pass = WebGPU.getJsObject(passPtr);
  var pipeline = WebGPU.getJsObject(pipelinePtr);
  pass.setPipeline(pipeline);
};

var _wgpuRenderPipelineGetBindGroupLayout = (pipelinePtr, groupIndex) => {
  var pipeline = WebGPU.getJsObject(pipelinePtr);
  var ptr = _emwgpuCreateBindGroupLayout(0);
  WebGPU.Internals.jsObjectInsert(ptr, pipeline.getBindGroupLayout(groupIndex));
  return ptr;
};

var _wgpuTextureCreateView = (texturePtr, descriptor) => {
  var desc;
  if (descriptor) {
    var swizzle;
    var nextInChainPtr = HEAPU32[((descriptor) >> 2)];
    if (nextInChainPtr !== 0) {
      var sType = HEAP32[(((nextInChainPtr) + (4)) >> 2)];
      var swizzleDescriptor = nextInChainPtr;
      var swizzlePtr = swizzleDescriptor + 8;
      var r = WebGPU.ComponentSwizzle[HEAP32[((swizzlePtr) >> 2)]] || "r";
      var g = WebGPU.ComponentSwizzle[HEAP32[(((swizzlePtr) + (4)) >> 2)]] || "g";
      var b = WebGPU.ComponentSwizzle[HEAP32[(((swizzlePtr) + (8)) >> 2)]] || "b";
      var a = WebGPU.ComponentSwizzle[HEAP32[(((swizzlePtr) + (12)) >> 2)]] || "a";
      swizzle = `${r}${g}${b}${a}`;
    }
    var mipLevelCount = HEAPU32[(((descriptor) + (24)) >> 2)];
    var arrayLayerCount = HEAPU32[(((descriptor) + (32)) >> 2)];
    desc = {
      "label": WebGPU.makeStringFromOptionalStringView(descriptor + 4),
      "format": WebGPU.TextureFormat[HEAP32[(((descriptor) + (12)) >> 2)]],
      "dimension": WebGPU.TextureViewDimension[HEAP32[(((descriptor) + (16)) >> 2)]],
      "baseMipLevel": HEAPU32[(((descriptor) + (20)) >> 2)],
      "mipLevelCount": mipLevelCount === 4294967295 ? undefined : mipLevelCount,
      "baseArrayLayer": HEAPU32[(((descriptor) + (28)) >> 2)],
      "arrayLayerCount": arrayLayerCount === 4294967295 ? undefined : arrayLayerCount,
      "aspect": WebGPU.TextureAspect[HEAP32[(((descriptor) + (36)) >> 2)]],
      "usage": HEAPU32[(((descriptor) + (40)) >> 2)],
      "swizzle": swizzle
    };
  }
  var texture = WebGPU.getJsObject(texturePtr);
  var ptr = _emwgpuCreateTextureView(0);
  WebGPU.Internals.jsObjectInsert(ptr, texture.createView(desc));
  return ptr;
};

var _wgpuTextureDestroy = texturePtr => {
  WebGPU.getJsObject(texturePtr).destroy();
};

var _wgpuTextureGetFormat = texturePtr => {
  var texture = WebGPU.getJsObject(texturePtr);
  // Should return the enum integer instead of string.
  return WebGPU.TextureFormat.indexOf(texture.format);
};

function _wgpuTextureGetUsage(texturePtr) {
  var ret = ((() => {
    var texture = WebGPU.getJsObject(texturePtr);
    return texture.usage;
  }))();
  return (setTempRet0((tempDouble = ret, (+(Math.abs(tempDouble))) >= 1 ? (tempDouble > 0 ? (+(Math.floor((tempDouble) / 4294967296))) >>> 0 : (~~(+(Math.ceil((tempDouble - +((~~(tempDouble)) >>> 0)) / 4294967296)))) >>> 0) : 0)), 
  ret >>> 0);
}

var getCFunc = ident => {
  var func = Module["_" + ident];
  // closure exported function
  return func;
};

var writeArrayToMemory = (array, buffer) => {
  HEAP8.set(array, buffer);
};

/**
   * @param {string|null=} returnType
   * @param {Array=} argTypes
   * @param {Array=} args
   * @param {Object=} opts
   */ var ccall = (ident, returnType, argTypes, args, opts) => {
  // For fast lookup of conversion functions
  var toC = {
    "string": str => {
      var ret = 0;
      if (str !== null && str !== undefined && str !== 0) {
        // null string
        ret = stringToUTF8OnStack(str);
      }
      return ret;
    },
    "array": arr => {
      var ret = stackAlloc(arr.length);
      writeArrayToMemory(arr, ret);
      return ret;
    }
  };
  function convertReturnValue(ret) {
    if (returnType === "string") {
      return UTF8ToString(ret);
    }
    if (returnType === "boolean") return Boolean(ret);
    return ret;
  }
  var func = getCFunc(ident);
  var cArgs = [];
  var stack = 0;
  if (args) {
    for (var i = 0; i < args.length; i++) {
      var converter = toC[argTypes[i]];
      if (converter) {
        if (!stack) stack = stackSave();
        cArgs[i] = converter(args[i]);
      } else {
        cArgs[i] = args[i];
      }
    }
  }
  var ret = func(...cArgs);
  function onDone(ret) {
    if (stack) stackRestore(stack);
    return convertReturnValue(ret);
  }
  ret = onDone(ret);
  return ret;
};

var FS_createPath = (...args) => FS.createPath(...args);

var FS_unlink = (...args) => FS.unlink(...args);

var FS_createLazyFile = (...args) => FS.createLazyFile(...args);

var FS_createDevice = (...args) => FS.createDevice(...args);

var _exit = exitJS;

var syscallGetVarargP = syscallGetVarargI;

var _emscripten_webgl_create_context = __emscripten_webgl_do_create_context;

var _emscripten_webgl_destroy_context = __emscripten_webgl_do_destroy_context;

var _emscripten_webgl_get_current_context = __emscripten_webgl_do_get_current_context;

var _glActiveTexture = _emscripten_glActiveTexture;

var _glAttachShader = _emscripten_glAttachShader;

var _glBindAttribLocation = _emscripten_glBindAttribLocation;

var _glBindBuffer = _emscripten_glBindBuffer;

var _glBindBufferBase = _emscripten_glBindBufferBase;

var _glBindFramebuffer = _emscripten_glBindFramebuffer;

var _glBindTexture = _emscripten_glBindTexture;

var _glBindVertexArray = _emscripten_glBindVertexArray;

var _glBlendEquation = _emscripten_glBlendEquation;

var _glBlendFunc = _emscripten_glBlendFunc;

var _glBufferData = _emscripten_glBufferData;

var _glClear = _emscripten_glClear;

var _glClearColor = _emscripten_glClearColor;

var _glClientWaitSync = _emscripten_glClientWaitSync;

var _glColorMask = _emscripten_glColorMask;

var _glCompileShader = _emscripten_glCompileShader;

var _glCreateProgram = _emscripten_glCreateProgram;

var _glCreateShader = _emscripten_glCreateShader;

var _glDeleteBuffers = _emscripten_glDeleteBuffers;

var _glDeleteFramebuffers = _emscripten_glDeleteFramebuffers;

var _glDeleteProgram = _emscripten_glDeleteProgram;

var _glDeleteShader = _emscripten_glDeleteShader;

var _glDeleteSync = _emscripten_glDeleteSync;

var _glDeleteTextures = _emscripten_glDeleteTextures;

var _glDeleteVertexArrays = _emscripten_glDeleteVertexArrays;

var _glDetachShader = _emscripten_glDetachShader;

var _glDisable = _emscripten_glDisable;

var _glDisableVertexAttribArray = _emscripten_glDisableVertexAttribArray;

var _glDrawArrays = _emscripten_glDrawArrays;

var _glDrawBuffers = _emscripten_glDrawBuffers;

var _glEnable = _emscripten_glEnable;

var _glEnableVertexAttribArray = _emscripten_glEnableVertexAttribArray;

var _glFenceSync = _emscripten_glFenceSync;

var _glFinish = _emscripten_glFinish;

var _glFlush = _emscripten_glFlush;

var _glFramebufferTexture2D = _emscripten_glFramebufferTexture2D;

var _glFramebufferTextureLayer = _emscripten_glFramebufferTextureLayer;

var _glGenBuffers = _emscripten_glGenBuffers;

var _glGenFramebuffers = _emscripten_glGenFramebuffers;

var _glGenTextures = _emscripten_glGenTextures;

var _glGenVertexArrays = _emscripten_glGenVertexArrays;

var _glGetAttribLocation = _emscripten_glGetAttribLocation;

var _glGetError = _emscripten_glGetError;

var _glGetFloatv = _emscripten_glGetFloatv;

var _glGetIntegerv = _emscripten_glGetIntegerv;

var _glGetProgramiv = _emscripten_glGetProgramiv;

var _glGetShaderInfoLog = _emscripten_glGetShaderInfoLog;

var _glGetShaderiv = _emscripten_glGetShaderiv;

var _glGetString = _emscripten_glGetString;

var _glGetUniformBlockIndex = _emscripten_glGetUniformBlockIndex;

var _glGetUniformLocation = _emscripten_glGetUniformLocation;

var _glLineWidth = _emscripten_glLineWidth;

var _glLinkProgram = _emscripten_glLinkProgram;

var _glPixelStorei = _emscripten_glPixelStorei;

var _glReadPixels = _emscripten_glReadPixels;

var _glShaderSource = _emscripten_glShaderSource;

var _glTexImage2D = _emscripten_glTexImage2D;

var _glTexParameterfv = _emscripten_glTexParameterfv;

var _glTexParameteri = _emscripten_glTexParameteri;

var _glTexStorage2D = _emscripten_glTexStorage2D;

var _glTexStorage3D = _emscripten_glTexStorage3D;

var _glTexSubImage2D = _emscripten_glTexSubImage2D;

var _glTexSubImage3D = _emscripten_glTexSubImage3D;

var _glUniform1f = _emscripten_glUniform1f;

var _glUniform1fv = _emscripten_glUniform1fv;

var _glUniform1i = _emscripten_glUniform1i;

var _glUniform2f = _emscripten_glUniform2f;

var _glUniform2fv = _emscripten_glUniform2fv;

var _glUniform3f = _emscripten_glUniform3f;

var _glUniform4f = _emscripten_glUniform4f;

var _glUniform4fv = _emscripten_glUniform4fv;

var _glUniform4iv = _emscripten_glUniform4iv;

var _glUniformBlockBinding = _emscripten_glUniformBlockBinding;

var _glUniformMatrix2fv = _emscripten_glUniformMatrix2fv;

var _glUniformMatrix3fv = _emscripten_glUniformMatrix3fv;

var _glUniformMatrix4fv = _emscripten_glUniformMatrix4fv;

var _glUseProgram = _emscripten_glUseProgram;

var _glVertexAttribPointer = _emscripten_glVertexAttribPointer;

var _glViewport = _emscripten_glViewport;

safeSetTimeout.pending = new Map;

safeSetTimeout.nextId = 1;

FS.createPreloadedFile = FS_createPreloadedFile;

FS.preloadFile = FS_preloadFile;

FS.staticInit();

// Signal GL rendering layer that processing of a new frame is about to
// start. This helps it optimize VBO double-buffering and reduce GPU stalls.
registerPreMainLoop(() => GL.newRenderingFrameStarted());

for (let i = 0; i < 32; ++i) tempFixedLengthArray.push(new Array(i));

var miniTempWebGLFloatBuffersStorage = new Float32Array(GL_POOL_TEMP_BUFFERS_SIZE);

// Create GL_POOL_TEMP_BUFFERS_SIZE+1 temporary buffers, for uploads of size 0 through GL_POOL_TEMP_BUFFERS_SIZE inclusive
for (let i = 0; i <= GL_POOL_TEMP_BUFFERS_SIZE; ++i) {
  miniTempWebGLFloatBuffers[i] = miniTempWebGLFloatBuffersStorage.subarray(0, i);
}

var miniTempWebGLIntBuffersStorage = new Int32Array(GL_POOL_TEMP_BUFFERS_SIZE);

// Create GL_POOL_TEMP_BUFFERS_SIZE+1 temporary buffers, for uploads of size 0 through GL_POOL_TEMP_BUFFERS_SIZE inclusive
for (let i = 0; i <= GL_POOL_TEMP_BUFFERS_SIZE; ++i) {
  miniTempWebGLIntBuffers[i] = miniTempWebGLIntBuffersStorage.subarray(0, i);
}

// End JS library code
// include: postlibrary.js
// This file is included after the automatically-generated JS library code
// but before the wasm module is created.
{
  // Begin ATMODULES hooks
  if (Module["noExitRuntime"]) noExitRuntime = Module["noExitRuntime"];
  if (Module["print"]) out = Module["print"];
  if (Module["printErr"]) err = Module["printErr"];
  // End ATMODULES hooks
  if (Module["arguments"]) programArgs = Module["arguments"];
  if (Module["thisProgram"]) thisProgram = Module["thisProgram"];
  var preInit = Module["preInit"];
  if (preInit) {
    if (typeof preInit === "function") Module["preInit"] = preInit = [ preInit ];
    // Written as a loop so that preInit functions that themselves add more
    // preInit functions.  Is this actually needed?
    while (preInit.length > 0) {
      preInit.shift()();
    }
  }
}

// Begin runtime exports
Module["addRunDependency"] = addRunDependency;

Module["removeRunDependency"] = removeRunDependency;

Module["ccall"] = ccall;

Module["stringToNewUTF8"] = stringToNewUTF8;

Module["FS_preloadFile"] = FS_preloadFile;

Module["FS_unlink"] = FS_unlink;

Module["FS_createPath"] = FS_createPath;

Module["FS_createDevice"] = FS_createDevice;

Module["FS_createDataFile"] = FS_createDataFile;

Module["FS_createLazyFile"] = FS_createLazyFile;

// End runtime exports
// Begin JS library exports
// End JS library exports
// end include: postlibrary.js
var ASM_CONSTS = {
  1253835: $0 => {
    const canvas = Emval.toValue($0);
    const context = canvas.getContext("webgpu");
    return WebGPU.importJsTexture(context.getCurrentTexture());
  },
  1253978: ($0, $1, $2, $3, $4) => {
    const drawable = Emval.toValue($0);
    const device = WebGPU.getJsObject($1);
    const texture = WebGPU.getJsObject($2);
    const width = $3;
    const height = $4;
    device.queue.copyExternalImageToTexture({
      source: drawable
    }, {
      texture
    }, [ width, height ]);
  },
  1254237: ($0, $1, $2, $3) => {
    const sourceExtTex = Emval.toValue($0);
    const device = WebGPU.getJsObject($1);
    const sampler = WebGPU.getJsObject($2);
    const bgLayout = WebGPU.getJsObject($3);
    const bindGroup = device.createBindGroup({
      layout: bgLayout,
      entries: [ {
        binding: 0,
        resource: sampler
      }, {
        binding: 1,
        resource: sourceExtTex
      } ]
    });
    return WebGPU.importJsBindGroup(bindGroup);
  },
  1254607: ($0, $1) => {
    const input = Emval.toValue($0);
    const output = Emval.toValue($1);
    const ctx = output.getContext("2d");
    ctx.drawImage(input, 0, 0, output.width, output.height);
  },
  1254772: ($0, $1) => {
    const input = Emval.toValue($0);
    const outputArray = Emval.toValue($1);
    const ctx = input.getContext("2d");
    const data = ctx.getImageData(0, 0, input.width, input.height);
    outputArray.set(data.data);
  },
  1254976: () => (typeof HTMLCanvasElement !== "undefined"),
  1255031: () => !!Module["preinitializedWebGPUDevice"],
  1255082: () => {
    specialHTMLTargets["#canvas"] = Module.canvas;
  }
};

function BeginGlQueryTiming(calc_name, num_repetitions) {
  const gl = Module.canvas.getContext("webgl2");
  const query = gl.createQuery();
  Module.WEBGL_SHADER_CALC_METRICS = Module.WEBGL_SHADER_CALC_METRICS || {};
  Module.WEBGL_SHADER_CALC_METRICS[UTF8ToString(calc_name)] = {
    query,
    repetitions: num_repetitions
  };
  Module.WEBGL_QUERY_TIMER_EXT = Module.WEBGL_QUERY_TIMER_EXT || gl.getExtension("EXT_disjoint_timer_query_webgl2");
  gl.beginQuery(Module.WEBGL_QUERY_TIMER_EXT.TIME_ELAPSED_EXT, query);
}

function EndGlQueryTiming(calc_name) {
  const gl = Module.canvas.getContext("webgl2");
  gl.endQuery(Module.WEBGL_QUERY_TIMER_EXT.TIME_ELAPSED_EXT, Module.WEBGL_SHADER_CALC_METRICS[UTF8ToString(calc_name)].query);
}

function JsWrapImageConverter() {
  if (!Module._imageConverter) {
    Module._imageConverter = (binaryPtr, binarySize, width, height, numChannels, makeDeepCopy, outputType) => {
      const imageData = new outputType(makeDeepCopy ? Module.HEAPU8.slice(binaryPtr, binaryPtr + binarySize).buffer : Module.HEAPU8.buffer, binaryPtr, width * height * numChannels);
      return {
        data: imageData,
        width,
        height
      };
    };
  }
}

function JsOnUint8ArrayImageListener(output_stream_name, binary_ptr, binary_size, width, height, num_channels, make_deep_copy, timestamp_ms) {
  const image = Module._imageConverter(binary_ptr, binary_size, width, height, num_channels, make_deep_copy, Uint8Array);
  Module._wrapSimpleListenerOutput(output_stream_name, image, timestamp_ms);
}

function JsOnFloat32ArrayImageListener(output_stream_name, binary_ptr, binary_size, width, height, num_channels, make_deep_copy, timestamp_ms) {
  const image = Module._imageConverter(binary_ptr, binary_size, width, height, num_channels, make_deep_copy, Float32Array);
  Module._wrapSimpleListenerOutput(output_stream_name, image, timestamp_ms);
}

function JsOnWebGLTextureListener(output_stream_name, name, width, height, timestamp_ms) {
  Module._wrapSimpleListenerOutput(output_stream_name, {
    data: GL.textures[name],
    width,
    height
  }, timestamp_ms);
}

function JsOnUint8ArrayImageVectorListener(output_stream_name, binary_ptr, binary_size, width, height, num_channels, make_deep_copy, timestamp_ms) {
  const image = Module._imageConverter(binary_ptr, binary_size, width, height, num_channels, make_deep_copy, Uint8Array);
  Module._wrapSimpleListenerOutput(output_stream_name, image, false, timestamp_ms);
}

function JsOnFloat32ArrayImageVectorListener(output_stream_name, binary_ptr, binary_size, width, height, num_channels, make_deep_copy, timestamp_ms) {
  const image = Module._imageConverter(binary_ptr, binary_size, width, height, num_channels, make_deep_copy, Float32Array);
  Module._wrapSimpleListenerOutput(output_stream_name, image, false, timestamp_ms);
}

function JsOnWebGLTextureVectorListener(output_stream_name, name, width, height, timestamp_ms) {
  Module._wrapSimpleListenerOutput(output_stream_name, {
    data: GL.textures[name],
    width,
    height
  }, false, timestamp_ms);
}

function JsWrapLoggingHelpers() {
  if (!Module["_decodeBase64"]) {
    Module["_decodeBase64"] = function(encoded_key_ptr) {
      const encodedStr = UTF8ToString(encoded_key_ptr);
      return atob(encodedStr);
    };
  }
}

function JsOnEmptyPacketListener(output_stream_name, timestamp) {
  Module._wrapEmptyPacketListenerOutput(output_stream_name, timestamp);
}

function JsOnVectorFinishedListener(output_stream_name, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, undefined, true, timestamp);
}

function JsOnSimpleListenerBool(output_stream_name, out_data, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, out_data, timestamp);
}

function JsOnVectorListenerBool(output_stream_name, out_data, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, out_data, false, timestamp);
}

function JsOnSimpleListenerInt(output_stream_name, out_data, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, out_data, timestamp);
}

function JsOnVectorListenerInt(output_stream_name, out_data, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, out_data, false, timestamp);
}

function JsOnSimpleListenerUint(output_stream_name, out_data, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, out_data, timestamp);
}

function JsOnVectorListenerUint(output_stream_name, out_data, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, out_data, false, timestamp);
}

function JsOnSimpleListenerDouble(output_stream_name, out_data, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, out_data, timestamp);
}

function JsOnVectorListenerDouble(output_stream_name, out_data, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, out_data, false, timestamp);
}

function JsOnSimpleListenerFloat(output_stream_name, out_data, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, out_data, timestamp);
}

function JsOnVectorListenerFloat(output_stream_name, out_data, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, out_data, false, timestamp);
}

function JsOnSimpleListenerString(output_stream_name, out_data, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, UTF8ToString(out_data), timestamp);
}

function JsOnVectorListenerString(output_stream_name, out_data, timestamp) {
  Module._wrapSimpleListenerOutput(output_stream_name, UTF8ToString(out_data), false, timestamp);
}

function JsOnVectorListenerProto(output_stream_name, proto_ptr, proto_size, make_deep_copy, timestamp) {
  const newProtoArray = make_deep_copy ? Module.HEAPU8.slice(proto_ptr, proto_ptr + proto_size) : new Uint8Array(Module.HEAPU8.buffer, proto_ptr, proto_size);
  Module._wrapSimpleListenerOutput(output_stream_name, newProtoArray, false, timestamp);
}

function JsWrapSimpleListeners() {
  if (!Module._wrapSimpleListenerOutput) {
    Module._wrapSimpleListenerOutput = (outputStreamName, ...args) => {
      if (Module.simpleListeners) {
        const streamName = UTF8ToString(outputStreamName);
        if (Module.simpleListeners[streamName]) {
          Module.simpleListeners[streamName](...args);
        }
      }
    };
  }
  if (!Module._wrapEmptyPacketListenerOutput) {
    Module._wrapEmptyPacketListenerOutput = (outputStreamName, timestamp) => {
      if (Module.emptyPacketListeners) {
        const streamName = UTF8ToString(outputStreamName);
        if (Module.emptyPacketListeners[streamName]) {
          Module.emptyPacketListeners[streamName](timestamp);
        }
      }
    };
  }
}

function JsOnSimpleListenerBinaryArray(output_stream_name, binary_ptr, binary_size, make_deep_copy, timestamp) {
  const newProtoArray = make_deep_copy ? Module.HEAPU8.slice(binary_ptr, binary_ptr + binary_size) : new Uint8Array(Module.HEAPU8.buffer, binary_ptr, binary_size);
  Module._wrapSimpleListenerOutput(output_stream_name, newProtoArray, timestamp);
}

function mediapipe_import_external_texture(device_handle, source_handle) {
  const device = WebGPU.getJsObject(device_handle);
  const source = Emval.toValue(source_handle);
  const externalTexture = device.importExternalTexture({
    source
  });
  return Emval.toHandle(externalTexture);
}

function mediapipe_create_utility_canvas2d() {
  let canvas;
  if (typeof HTMLCanvasElement !== "undefined") {
    canvas = document.createElement("canvas");
    canvas.style.display = "none";
  } else {
    canvas = new OffscreenCanvas(0, 0);
  }
  return Emval.toHandle(canvas);
}

function GetAdapterArchitecture() {
  const device = Module["preinitializedWebGPUDevice"];
  const architecture = device.adapterInfo ? device.adapterInfo.architecture : "Unknown";
  return stringToNewUTF8(architecture);
}

function GetAdapterDescription() {
  const device = Module["preinitializedWebGPUDevice"];
  const description = device.adapterInfo ? device.adapterInfo.description : "Unknown";
  return stringToNewUTF8(description);
}

function GetAdapterDeviceName() {
  const device = Module["preinitializedWebGPUDevice"];
  const deviceName = device.adapterInfo ? device.adapterInfo.device : "Unknown";
  return stringToNewUTF8(deviceName);
}

function GetAdapterVendor() {
  const device = Module["preinitializedWebGPUDevice"];
  const vendor = device.adapterInfo ? device.adapterInfo.vendor : "Unknown";
  return stringToNewUTF8(vendor);
}

function __asyncjs__mediapipe_map_buffer_jspi(buffer_handle, data) {
  return Asyncify.handleAsync(async () => {
    const buffer = WebGPU.getJsObject(buffer_handle);
    if ("mapSync" in buffer) {
      buffer.mapSync(GPUMapMode.READ);
    } else {
      await buffer.mapAsync(GPUMapMode.READ);
    }
    const mapped = buffer.getMappedRange();
    HEAPU8.set(new Uint8Array(mapped), data);
    buffer.unmap();
  });
}

function UseBottomLeftGpuOrigin() {
  return (Module && Module.gpuOriginForWebTexturesIsBottomLeft);
}

function custom_emscripten_dbgn(str, len) {
  if (typeof (dbg) !== "undefined") {
    dbg(UTF8ToString(str, len));
  } else {
    if (typeof (custom_dbg) === "undefined") {
      function custom_dbg(text) {
        console.warn.apply(console, arguments);
      }
    }
    custom_dbg(UTF8ToString(str, len));
  }
}

function JsWrapErrorListenerInternal(code, message) {
  if (Module.errorListener) {
    const stringMessage = UTF8ToString(message);
    Module.errorListener(code, stringMessage);
  }
}

function hardware_concurrency() {
  var concurrency = 1;
  try {
    concurrency = self.navigator.hardwareConcurrency;
  } catch (e) {}
  return concurrency;
}

// Imports from the Wasm binary.
var _free, _malloc, _interactive_segmenter_create, _interactive_segmenter_set_image, _interactive_segmenter_segment, _interactive_segmenter_close, _wgpuDeviceAddRef, _addBoundTextureAsImageToStream, _attachImageListener, _attachImageVectorListener, _mediapipeLoggerGetEncodedApiKey, _registerModelResourcesGraphService, _bindTextureToStream, _addBoundTextureToStream, _addDoubleToInputStream, _addFloatToInputStream, _addBoolToInputStream, _addIntToInputStream, _addUintToInputStream, _addStringToInputStream, _addRawDataSpanToInputStream, _allocateBoolVector, _allocateFloatVector, _allocateDoubleVector, _allocateIntVector, _allocateUintVector, _allocateStringVector, _addBoolVectorEntry, _addFloatVectorEntry, _addDoubleVectorEntry, _addIntVectorEntry, _addUintVectorEntry, _addStringVectorEntry, _addBoolVectorToInputStream, _addFloatVectorToInputStream, _addDoubleVectorToInputStream, _addIntVectorToInputStream, _addUintVectorToInputStream, _addStringVectorToInputStream, _addFlatHashMapToInputStream, _addProtoToInputStream, _addEmptyPacketToInputStream, _addBoolToInputSidePacket, _addDoubleToInputSidePacket, _addFloatToInputSidePacket, _addIntToInputSidePacket, _addUintToInputSidePacket, _addStringToInputSidePacket, _addRawDataSpanToInputSidePacket, _addProtoToInputSidePacket, _addBoolVectorToInputSidePacket, _addDoubleVectorToInputSidePacket, _addFloatVectorToInputSidePacket, _addIntVectorToInputSidePacket, _addUintVectorToInputSidePacket, _addStringVectorToInputSidePacket, _attachBoolListener, _attachBoolVectorListener, _attachDoubleListener, _attachDoubleVectorListener, _attachFloatListener, _attachFloatVectorListener, _attachIntListener, _attachIntVectorListener, _attachUintListener, _attachUintVectorListener, _attachStringListener, _attachStringVectorListener, _attachProtoListener, _attachProtoVectorListener, _getGraphConfig, _clearSubgraphs, _pushBinarySubgraph, _pushTextSubgraph, _changeBinaryGraph, _changeTextGraph, _processGl, _process, _bindTextureToCanvas, _requestShaderRefreshOnGraphChange, _waitUntilIdle, _closeGraph, _setAutoRenderToScreen, ___getTypeName, _emwgpuCreateBindGroup, _emwgpuCreateBindGroupLayout, _emwgpuCreateCommandBuffer, _emwgpuCreateCommandEncoder, _emwgpuCreateComputePassEncoder, _emwgpuCreateComputePipeline, _emwgpuCreateExternalTexture, _emwgpuCreatePipelineLayout, _emwgpuCreateQuerySet, _emwgpuCreateRenderBundle, _emwgpuCreateRenderBundleEncoder, _emwgpuCreateRenderPassEncoder, _emwgpuCreateRenderPipeline, _emwgpuCreateSampler, _emwgpuCreateSurface, _emwgpuCreateTexture, _emwgpuCreateTextureView, _emwgpuCreateAdapter, _emwgpuImportBuffer, _emwgpuCreateDevice, _emwgpuCreateQueue, _emwgpuCreateShaderModule, _emwgpuOnCreateComputePipelineCompleted, _emwgpuOnCreateRenderPipelineCompleted, _emscripten_builtin_memalign, _memalign, __emscripten_tempret_set, __emscripten_stack_restore, __emscripten_stack_alloc, _emscripten_stack_get_current, dynCall_ji, dynCall_jii, dynCall_iiiijij, dynCall_vij, dynCall_viiji, dynCall_viji, dynCall_iij, dynCall_iiiijj, dynCall_viijj, dynCall_viiijjj, dynCall_iiiji, dynCall_jjj, dynCall_jiii, dynCall_viijii, dynCall_jiji, dynCall_iiiiij, dynCall_iiiiijj, dynCall_iiiiiijj, memory, __indirect_function_table, _kVersionStampBuildHasHardeningAbsl, _kVersionStampBuildHasHardeningCfi, _kVersionStampBuildHasHardeningCfiRecover, _kVersionStampBuildHasHardeningLibcxx, _kVersionStampBuildHasHardeningLibcxxBoundedIterators, _kVersionStampBuildHasHardeningPie, _kVersionStampBuildHasHardeningSafeStack, _kVersionStampBuildHasHardeningSanitizeArrayBounds, _kVersionStampBuildHasHardeningStackAutoInit, _kVersionStampBuildHasHardeningStackProtectors, _kVersionStampBuildHasHardeningUcfi, _kVersionStampBuildHasHardeningHeapAutoInit, _kVersionStampBuildHasHardeningProtobuf, _kVersionStampBuildHasHardeningScudoAlloc, _kVersionStampBuildHasHardeningWx, _kVersionStampBuildHasHardeningWxPropagate, _kVersionStampBuildChangelistStr, _kVersionStampCitcSnapshotStr, _kVersionStampCitcWorkspaceIdStr, _kVersionStampSourceUriStr, _kVersionStampBuildClientStr, _kVersionStampBuildClientMintStatusStr, _kVersionStampBuildCompilerStr, _kVersionStampBuildDateTimePstStr, _kVersionStampBuildDepotPathStr, _kVersionStampBuildIdStr, _kVersionStampBuildInfoStr, _kVersionStampBuildLabelStr, _kVersionStampBuildTargetStr, _kVersionStampBuildTimestampStr, _kVersionStampBuildToolStr, _kVersionStampG3BuildTargetStr, _kVersionStampVerifiableStr, _kVersionStampBuildFdoTypeStr, _kVersionStampBuildBaselineChangelistStr, _kVersionStampBuildLtoTypeStr, _kVersionStampBuildPropellerTypeStr, _kVersionStampBuildPghoTypeStr, _kVersionStampBuildFdoProfileChangelistStr, _kVersionStampBuildMemprofProfileChangelistStr, _kVersionStampBuildUsernameStr, _kVersionStampBuildHostnameStr, _kVersionStampBuildDirectoryStr, _kVersionStampBuildChangelistInt, _kVersionStampCitcSnapshotInt, _kVersionStampBuildClientMintStatusInt, _kVersionStampBuildTimestampInt, _kVersionStampVerifiableInt, _kVersionStampBuildCoverageEnabledInt, _kVersionStampBuildBaselineChangelistInt, _kVersionStampPrecookedTimestampStr, _kVersionStampPrecookedClientInfoStr, wasmMemory, wasmTable;

function assignWasmExports(wasmExports) {
  _free = Module["_free"] = wasmExports["vd"];
  _malloc = Module["_malloc"] = wasmExports["wd"];
  _interactive_segmenter_create = Module["_interactive_segmenter_create"] = wasmExports["xd"];
  _interactive_segmenter_set_image = Module["_interactive_segmenter_set_image"] = wasmExports["yd"];
  _interactive_segmenter_segment = Module["_interactive_segmenter_segment"] = wasmExports["zd"];
  _interactive_segmenter_close = Module["_interactive_segmenter_close"] = wasmExports["Ad"];
  _wgpuDeviceAddRef = wasmExports["Bd"];
  _addBoundTextureAsImageToStream = Module["_addBoundTextureAsImageToStream"] = wasmExports["Cd"];
  _attachImageListener = Module["_attachImageListener"] = wasmExports["Dd"];
  _attachImageVectorListener = Module["_attachImageVectorListener"] = wasmExports["Ed"];
  _mediapipeLoggerGetEncodedApiKey = Module["_mediapipeLoggerGetEncodedApiKey"] = wasmExports["Fd"];
  _registerModelResourcesGraphService = Module["_registerModelResourcesGraphService"] = wasmExports["Gd"];
  _bindTextureToStream = Module["_bindTextureToStream"] = wasmExports["Hd"];
  _addBoundTextureToStream = Module["_addBoundTextureToStream"] = wasmExports["Id"];
  _addDoubleToInputStream = Module["_addDoubleToInputStream"] = wasmExports["Jd"];
  _addFloatToInputStream = Module["_addFloatToInputStream"] = wasmExports["Kd"];
  _addBoolToInputStream = Module["_addBoolToInputStream"] = wasmExports["Ld"];
  _addIntToInputStream = Module["_addIntToInputStream"] = wasmExports["Md"];
  _addUintToInputStream = Module["_addUintToInputStream"] = wasmExports["Nd"];
  _addStringToInputStream = Module["_addStringToInputStream"] = wasmExports["Od"];
  _addRawDataSpanToInputStream = Module["_addRawDataSpanToInputStream"] = wasmExports["Pd"];
  _allocateBoolVector = Module["_allocateBoolVector"] = wasmExports["Qd"];
  _allocateFloatVector = Module["_allocateFloatVector"] = wasmExports["Rd"];
  _allocateDoubleVector = Module["_allocateDoubleVector"] = wasmExports["Sd"];
  _allocateIntVector = Module["_allocateIntVector"] = wasmExports["Td"];
  _allocateUintVector = Module["_allocateUintVector"] = wasmExports["Ud"];
  _allocateStringVector = Module["_allocateStringVector"] = wasmExports["Vd"];
  _addBoolVectorEntry = Module["_addBoolVectorEntry"] = wasmExports["Wd"];
  _addFloatVectorEntry = Module["_addFloatVectorEntry"] = wasmExports["Xd"];
  _addDoubleVectorEntry = Module["_addDoubleVectorEntry"] = wasmExports["Yd"];
  _addIntVectorEntry = Module["_addIntVectorEntry"] = wasmExports["Zd"];
  _addUintVectorEntry = Module["_addUintVectorEntry"] = wasmExports["_d"];
  _addStringVectorEntry = Module["_addStringVectorEntry"] = wasmExports["$d"];
  _addBoolVectorToInputStream = Module["_addBoolVectorToInputStream"] = wasmExports["ae"];
  _addFloatVectorToInputStream = Module["_addFloatVectorToInputStream"] = wasmExports["be"];
  _addDoubleVectorToInputStream = Module["_addDoubleVectorToInputStream"] = wasmExports["ce"];
  _addIntVectorToInputStream = Module["_addIntVectorToInputStream"] = wasmExports["de"];
  _addUintVectorToInputStream = Module["_addUintVectorToInputStream"] = wasmExports["ee"];
  _addStringVectorToInputStream = Module["_addStringVectorToInputStream"] = wasmExports["fe"];
  _addFlatHashMapToInputStream = Module["_addFlatHashMapToInputStream"] = wasmExports["ge"];
  _addProtoToInputStream = Module["_addProtoToInputStream"] = wasmExports["he"];
  _addEmptyPacketToInputStream = Module["_addEmptyPacketToInputStream"] = wasmExports["ie"];
  _addBoolToInputSidePacket = Module["_addBoolToInputSidePacket"] = wasmExports["je"];
  _addDoubleToInputSidePacket = Module["_addDoubleToInputSidePacket"] = wasmExports["ke"];
  _addFloatToInputSidePacket = Module["_addFloatToInputSidePacket"] = wasmExports["le"];
  _addIntToInputSidePacket = Module["_addIntToInputSidePacket"] = wasmExports["me"];
  _addUintToInputSidePacket = Module["_addUintToInputSidePacket"] = wasmExports["ne"];
  _addStringToInputSidePacket = Module["_addStringToInputSidePacket"] = wasmExports["oe"];
  _addRawDataSpanToInputSidePacket = Module["_addRawDataSpanToInputSidePacket"] = wasmExports["pe"];
  _addProtoToInputSidePacket = Module["_addProtoToInputSidePacket"] = wasmExports["qe"];
  _addBoolVectorToInputSidePacket = Module["_addBoolVectorToInputSidePacket"] = wasmExports["re"];
  _addDoubleVectorToInputSidePacket = Module["_addDoubleVectorToInputSidePacket"] = wasmExports["se"];
  _addFloatVectorToInputSidePacket = Module["_addFloatVectorToInputSidePacket"] = wasmExports["te"];
  _addIntVectorToInputSidePacket = Module["_addIntVectorToInputSidePacket"] = wasmExports["ue"];
  _addUintVectorToInputSidePacket = Module["_addUintVectorToInputSidePacket"] = wasmExports["ve"];
  _addStringVectorToInputSidePacket = Module["_addStringVectorToInputSidePacket"] = wasmExports["we"];
  _attachBoolListener = Module["_attachBoolListener"] = wasmExports["xe"];
  _attachBoolVectorListener = Module["_attachBoolVectorListener"] = wasmExports["ye"];
  _attachDoubleListener = Module["_attachDoubleListener"] = wasmExports["ze"];
  _attachDoubleVectorListener = Module["_attachDoubleVectorListener"] = wasmExports["Ae"];
  _attachFloatListener = Module["_attachFloatListener"] = wasmExports["Be"];
  _attachFloatVectorListener = Module["_attachFloatVectorListener"] = wasmExports["Ce"];
  _attachIntListener = Module["_attachIntListener"] = wasmExports["De"];
  _attachIntVectorListener = Module["_attachIntVectorListener"] = wasmExports["Ee"];
  _attachUintListener = Module["_attachUintListener"] = wasmExports["Fe"];
  _attachUintVectorListener = Module["_attachUintVectorListener"] = wasmExports["Ge"];
  _attachStringListener = Module["_attachStringListener"] = wasmExports["He"];
  _attachStringVectorListener = Module["_attachStringVectorListener"] = wasmExports["Ie"];
  _attachProtoListener = Module["_attachProtoListener"] = wasmExports["Je"];
  _attachProtoVectorListener = Module["_attachProtoVectorListener"] = wasmExports["Ke"];
  _getGraphConfig = Module["_getGraphConfig"] = wasmExports["Le"];
  _clearSubgraphs = Module["_clearSubgraphs"] = wasmExports["Me"];
  _pushBinarySubgraph = Module["_pushBinarySubgraph"] = wasmExports["Ne"];
  _pushTextSubgraph = Module["_pushTextSubgraph"] = wasmExports["Oe"];
  _changeBinaryGraph = Module["_changeBinaryGraph"] = wasmExports["Pe"];
  _changeTextGraph = Module["_changeTextGraph"] = wasmExports["Qe"];
  _processGl = Module["_processGl"] = wasmExports["Re"];
  _process = Module["_process"] = wasmExports["Se"];
  _bindTextureToCanvas = Module["_bindTextureToCanvas"] = wasmExports["Te"];
  _requestShaderRefreshOnGraphChange = Module["_requestShaderRefreshOnGraphChange"] = wasmExports["Ue"];
  _waitUntilIdle = Module["_waitUntilIdle"] = wasmExports["Ve"];
  _closeGraph = Module["_closeGraph"] = wasmExports["We"];
  _setAutoRenderToScreen = Module["_setAutoRenderToScreen"] = wasmExports["Xe"];
  ___getTypeName = wasmExports["Xf"];
  _emwgpuCreateBindGroup = wasmExports["Yf"];
  _emwgpuCreateBindGroupLayout = wasmExports["Zf"];
  _emwgpuCreateCommandBuffer = wasmExports["_f"];
  _emwgpuCreateCommandEncoder = wasmExports["$f"];
  _emwgpuCreateComputePassEncoder = wasmExports["ag"];
  _emwgpuCreateComputePipeline = wasmExports["bg"];
  _emwgpuCreateExternalTexture = wasmExports["cg"];
  _emwgpuCreatePipelineLayout = wasmExports["dg"];
  _emwgpuCreateQuerySet = wasmExports["eg"];
  _emwgpuCreateRenderBundle = wasmExports["fg"];
  _emwgpuCreateRenderBundleEncoder = wasmExports["gg"];
  _emwgpuCreateRenderPassEncoder = wasmExports["hg"];
  _emwgpuCreateRenderPipeline = wasmExports["ig"];
  _emwgpuCreateSampler = wasmExports["jg"];
  _emwgpuCreateSurface = wasmExports["kg"];
  _emwgpuCreateTexture = wasmExports["lg"];
  _emwgpuCreateTextureView = wasmExports["mg"];
  _emwgpuCreateAdapter = wasmExports["ng"];
  _emwgpuImportBuffer = wasmExports["og"];
  _emwgpuCreateDevice = wasmExports["pg"];
  _emwgpuCreateQueue = wasmExports["qg"];
  _emwgpuCreateShaderModule = wasmExports["rg"];
  _emwgpuOnCreateComputePipelineCompleted = wasmExports["sg"];
  _emwgpuOnCreateRenderPipelineCompleted = wasmExports["tg"];
  _emscripten_builtin_memalign = wasmExports["ug"];
  _memalign = wasmExports["vg"];
  __emscripten_tempret_set = wasmExports["wg"];
  __emscripten_stack_restore = wasmExports["xg"];
  __emscripten_stack_alloc = wasmExports["yg"];
  _emscripten_stack_get_current = wasmExports["zg"];
  dynCall_ji = wasmExports["dynCall_ji"];
  dynCall_jii = wasmExports["dynCall_jii"];
  dynCall_iiiijij = wasmExports["dynCall_iiiijij"];
  dynCall_vij = wasmExports["dynCall_vij"];
  dynCall_viiji = wasmExports["dynCall_viiji"];
  dynCall_viji = wasmExports["dynCall_viji"];
  dynCall_iij = wasmExports["dynCall_iij"];
  dynCall_iiiijj = wasmExports["dynCall_iiiijj"];
  dynCall_viijj = wasmExports["dynCall_viijj"];
  dynCall_viiijjj = wasmExports["dynCall_viiijjj"];
  dynCall_iiiji = wasmExports["dynCall_iiiji"];
  dynCall_jjj = wasmExports["dynCall_jjj"];
  dynCall_jiii = wasmExports["dynCall_jiii"];
  dynCall_viijii = wasmExports["dynCall_viijii"];
  dynCall_jiji = wasmExports["dynCall_jiji"];
  dynCall_iiiiij = wasmExports["dynCall_iiiiij"];
  dynCall_iiiiijj = wasmExports["dynCall_iiiiijj"];
  dynCall_iiiiiijj = wasmExports["dynCall_iiiiiijj"];
  memory = wasmMemory = wasmExports["sd"];
  __indirect_function_table = wasmTable = wasmExports["ud"];
  _kVersionStampBuildHasHardeningAbsl = Module["_kVersionStampBuildHasHardeningAbsl"] = wasmExports["Ye"].value;
  _kVersionStampBuildHasHardeningCfi = Module["_kVersionStampBuildHasHardeningCfi"] = wasmExports["Ze"].value;
  _kVersionStampBuildHasHardeningCfiRecover = Module["_kVersionStampBuildHasHardeningCfiRecover"] = wasmExports["_e"].value;
  _kVersionStampBuildHasHardeningLibcxx = Module["_kVersionStampBuildHasHardeningLibcxx"] = wasmExports["$e"].value;
  _kVersionStampBuildHasHardeningLibcxxBoundedIterators = Module["_kVersionStampBuildHasHardeningLibcxxBoundedIterators"] = wasmExports["af"].value;
  _kVersionStampBuildHasHardeningPie = Module["_kVersionStampBuildHasHardeningPie"] = wasmExports["bf"].value;
  _kVersionStampBuildHasHardeningSafeStack = Module["_kVersionStampBuildHasHardeningSafeStack"] = wasmExports["cf"].value;
  _kVersionStampBuildHasHardeningSanitizeArrayBounds = Module["_kVersionStampBuildHasHardeningSanitizeArrayBounds"] = wasmExports["df"].value;
  _kVersionStampBuildHasHardeningStackAutoInit = Module["_kVersionStampBuildHasHardeningStackAutoInit"] = wasmExports["ef"].value;
  _kVersionStampBuildHasHardeningStackProtectors = Module["_kVersionStampBuildHasHardeningStackProtectors"] = wasmExports["ff"].value;
  _kVersionStampBuildHasHardeningUcfi = Module["_kVersionStampBuildHasHardeningUcfi"] = wasmExports["gf"].value;
  _kVersionStampBuildHasHardeningHeapAutoInit = Module["_kVersionStampBuildHasHardeningHeapAutoInit"] = wasmExports["hf"].value;
  _kVersionStampBuildHasHardeningProtobuf = Module["_kVersionStampBuildHasHardeningProtobuf"] = wasmExports["jf"].value;
  _kVersionStampBuildHasHardeningScudoAlloc = Module["_kVersionStampBuildHasHardeningScudoAlloc"] = wasmExports["kf"].value;
  _kVersionStampBuildHasHardeningWx = Module["_kVersionStampBuildHasHardeningWx"] = wasmExports["lf"].value;
  _kVersionStampBuildHasHardeningWxPropagate = Module["_kVersionStampBuildHasHardeningWxPropagate"] = wasmExports["mf"].value;
  _kVersionStampBuildChangelistStr = Module["_kVersionStampBuildChangelistStr"] = wasmExports["nf"].value;
  _kVersionStampCitcSnapshotStr = Module["_kVersionStampCitcSnapshotStr"] = wasmExports["of"].value;
  _kVersionStampCitcWorkspaceIdStr = Module["_kVersionStampCitcWorkspaceIdStr"] = wasmExports["pf"].value;
  _kVersionStampSourceUriStr = Module["_kVersionStampSourceUriStr"] = wasmExports["qf"].value;
  _kVersionStampBuildClientStr = Module["_kVersionStampBuildClientStr"] = wasmExports["rf"].value;
  _kVersionStampBuildClientMintStatusStr = Module["_kVersionStampBuildClientMintStatusStr"] = wasmExports["sf"].value;
  _kVersionStampBuildCompilerStr = Module["_kVersionStampBuildCompilerStr"] = wasmExports["tf"].value;
  _kVersionStampBuildDateTimePstStr = Module["_kVersionStampBuildDateTimePstStr"] = wasmExports["uf"].value;
  _kVersionStampBuildDepotPathStr = Module["_kVersionStampBuildDepotPathStr"] = wasmExports["vf"].value;
  _kVersionStampBuildIdStr = Module["_kVersionStampBuildIdStr"] = wasmExports["wf"].value;
  _kVersionStampBuildInfoStr = Module["_kVersionStampBuildInfoStr"] = wasmExports["xf"].value;
  _kVersionStampBuildLabelStr = Module["_kVersionStampBuildLabelStr"] = wasmExports["yf"].value;
  _kVersionStampBuildTargetStr = Module["_kVersionStampBuildTargetStr"] = wasmExports["zf"].value;
  _kVersionStampBuildTimestampStr = Module["_kVersionStampBuildTimestampStr"] = wasmExports["Af"].value;
  _kVersionStampBuildToolStr = Module["_kVersionStampBuildToolStr"] = wasmExports["Bf"].value;
  _kVersionStampG3BuildTargetStr = Module["_kVersionStampG3BuildTargetStr"] = wasmExports["Cf"].value;
  _kVersionStampVerifiableStr = Module["_kVersionStampVerifiableStr"] = wasmExports["Df"].value;
  _kVersionStampBuildFdoTypeStr = Module["_kVersionStampBuildFdoTypeStr"] = wasmExports["Ef"].value;
  _kVersionStampBuildBaselineChangelistStr = Module["_kVersionStampBuildBaselineChangelistStr"] = wasmExports["Ff"].value;
  _kVersionStampBuildLtoTypeStr = Module["_kVersionStampBuildLtoTypeStr"] = wasmExports["Gf"].value;
  _kVersionStampBuildPropellerTypeStr = Module["_kVersionStampBuildPropellerTypeStr"] = wasmExports["Hf"].value;
  _kVersionStampBuildPghoTypeStr = Module["_kVersionStampBuildPghoTypeStr"] = wasmExports["If"].value;
  _kVersionStampBuildFdoProfileChangelistStr = Module["_kVersionStampBuildFdoProfileChangelistStr"] = wasmExports["Jf"].value;
  _kVersionStampBuildMemprofProfileChangelistStr = Module["_kVersionStampBuildMemprofProfileChangelistStr"] = wasmExports["Kf"].value;
  _kVersionStampBuildUsernameStr = Module["_kVersionStampBuildUsernameStr"] = wasmExports["Lf"].value;
  _kVersionStampBuildHostnameStr = Module["_kVersionStampBuildHostnameStr"] = wasmExports["Mf"].value;
  _kVersionStampBuildDirectoryStr = Module["_kVersionStampBuildDirectoryStr"] = wasmExports["Nf"].value;
  _kVersionStampBuildChangelistInt = Module["_kVersionStampBuildChangelistInt"] = wasmExports["Of"].value;
  _kVersionStampCitcSnapshotInt = Module["_kVersionStampCitcSnapshotInt"] = wasmExports["Pf"].value;
  _kVersionStampBuildClientMintStatusInt = Module["_kVersionStampBuildClientMintStatusInt"] = wasmExports["Qf"].value;
  _kVersionStampBuildTimestampInt = Module["_kVersionStampBuildTimestampInt"] = wasmExports["Rf"].value;
  _kVersionStampVerifiableInt = Module["_kVersionStampVerifiableInt"] = wasmExports["Sf"].value;
  _kVersionStampBuildCoverageEnabledInt = Module["_kVersionStampBuildCoverageEnabledInt"] = wasmExports["Tf"].value;
  _kVersionStampBuildBaselineChangelistInt = Module["_kVersionStampBuildBaselineChangelistInt"] = wasmExports["Uf"].value;
  _kVersionStampPrecookedTimestampStr = Module["_kVersionStampPrecookedTimestampStr"] = wasmExports["Vf"].value;
  _kVersionStampPrecookedClientInfoStr = Module["_kVersionStampPrecookedClientInfoStr"] = wasmExports["Wf"].value;
}

var wasmImports = {
  /** @export */ rd: BeginGlQueryTiming,
  /** @export */ qd: EndGlQueryTiming,
  /** @export */ pd: GetAdapterArchitecture,
  /** @export */ od: GetAdapterDescription,
  /** @export */ nd: GetAdapterDeviceName,
  /** @export */ md: GetAdapterVendor,
  /** @export */ ld: JsOnEmptyPacketListener,
  /** @export */ kd: JsOnFloat32ArrayImageListener,
  /** @export */ jd: JsOnFloat32ArrayImageVectorListener,
  /** @export */ lb: JsOnSimpleListenerBinaryArray,
  /** @export */ id: JsOnSimpleListenerBool,
  /** @export */ hd: JsOnSimpleListenerDouble,
  /** @export */ gd: JsOnSimpleListenerFloat,
  /** @export */ fd: JsOnSimpleListenerInt,
  /** @export */ ed: JsOnSimpleListenerString,
  /** @export */ dd: JsOnSimpleListenerUint,
  /** @export */ cd: JsOnUint8ArrayImageListener,
  /** @export */ bd: JsOnUint8ArrayImageVectorListener,
  /** @export */ Q: JsOnVectorFinishedListener,
  /** @export */ ad: JsOnVectorListenerBool,
  /** @export */ $c: JsOnVectorListenerDouble,
  /** @export */ _c: JsOnVectorListenerFloat,
  /** @export */ Zc: JsOnVectorListenerInt,
  /** @export */ Yc: JsOnVectorListenerProto,
  /** @export */ Xc: JsOnVectorListenerString,
  /** @export */ Wc: JsOnVectorListenerUint,
  /** @export */ Vc: JsOnWebGLTextureListener,
  /** @export */ Uc: JsOnWebGLTextureVectorListener,
  /** @export */ Tc: JsWrapErrorListenerInternal,
  /** @export */ kb: JsWrapImageConverter,
  /** @export */ Sc: JsWrapLoggingHelpers,
  /** @export */ v: JsWrapSimpleListeners,
  /** @export */ jb: UseBottomLeftGpuOrigin,
  /** @export */ ub: __asyncjs__mediapipe_map_buffer_jspi,
  /** @export */ n: ___cxa_throw,
  /** @export */ Rc: ___syscall_dup,
  /** @export */ Qc: ___syscall_faccessat,
  /** @export */ F: ___syscall_fcntl64,
  /** @export */ Pc: ___syscall_fstat64,
  /** @export */ Lb: ___syscall_ftruncate64,
  /** @export */ Oc: ___syscall_getcwd,
  /** @export */ Nc: ___syscall_getdents64,
  /** @export */ Mc: ___syscall_getuid32,
  /** @export */ Lc: ___syscall_ioctl,
  /** @export */ Kc: ___syscall_lstat64,
  /** @export */ Jc: ___syscall_mkdirat,
  /** @export */ Ic: ___syscall_newfstatat,
  /** @export */ Ma: ___syscall_openat,
  /** @export */ Hc: ___syscall_readlinkat,
  /** @export */ Gc: ___syscall_rmdir,
  /** @export */ Fc: ___syscall_stat64,
  /** @export */ ib: ___syscall_unlinkat,
  /** @export */ Ec: ___syscall_utimensat,
  /** @export */ zc: __abort_js,
  /** @export */ Hb: __embind_register_bigint,
  /** @export */ yc: __embind_register_bool,
  /** @export */ xc: __embind_register_emval,
  /** @export */ gb: __embind_register_float,
  /** @export */ H: __embind_register_integer,
  /** @export */ p: __embind_register_memory_view,
  /** @export */ wc: __embind_register_std_string,
  /** @export */ Ka: __embind_register_std_wstring,
  /** @export */ vc: __embind_register_void,
  /** @export */ ca: __emval_create_invoker,
  /** @export */ q: __emval_decref,
  /** @export */ Ja: __emval_get_global,
  /** @export */ fb: __emval_get_property,
  /** @export */ eb: __emval_incref,
  /** @export */ Ia: __emval_instanceof,
  /** @export */ ba: __emval_invoke,
  /** @export */ ra: __emval_new_cstring,
  /** @export */ aa: __emval_run_destructors,
  /** @export */ db: __emval_set_property,
  /** @export */ uc: __emval_typeof,
  /** @export */ Gb: __gmtime_js,
  /** @export */ Fb: __localtime_js,
  /** @export */ Eb: __mktime_js,
  /** @export */ Db: __mmap_js,
  /** @export */ Cb: __munmap_js,
  /** @export */ tc: __tzset_js,
  /** @export */ Kb: _clock_time_get,
  /** @export */ sc: custom_emscripten_dbgn,
  /** @export */ $: _emscripten_asm_const_int,
  /** @export */ cb: _emscripten_asm_const_ptr,
  /** @export */ Ha: _emscripten_errn,
  /** @export */ rc: _emscripten_get_heap_max,
  /** @export */ x: _emscripten_get_now,
  /** @export */ P: _emscripten_has_asyncify,
  /** @export */ qc: _emscripten_outn,
  /** @export */ pc: _emscripten_pc_get_function,
  /** @export */ oc: _emscripten_resize_heap,
  /** @export */ bb: _emscripten_stack_snapshot,
  /** @export */ nc: _emscripten_stack_unwind_buffer,
  /** @export */ mc: _emscripten_webgl_create_context,
  /** @export */ lc: _emscripten_webgl_destroy_context,
  /** @export */ kc: _emscripten_webgl_get_context_attributes,
  /** @export */ U: _emscripten_webgl_get_current_context,
  /** @export */ jc: _emscripten_webgl_make_context_current,
  /** @export */ G: _emscripten_webgpu_get_device,
  /** @export */ ic: _emwgpuBufferDestroy,
  /** @export */ hc: _emwgpuBufferGetMappedRange,
  /** @export */ gc: _emwgpuBufferUnmap,
  /** @export */ u: _emwgpuDelete,
  /** @export */ fc: _emwgpuDeviceCreateBuffer,
  /** @export */ Bb: _emwgpuDeviceCreateComputePipelineAsync,
  /** @export */ Ab: _emwgpuDeviceCreateRenderPipelineAsync,
  /** @export */ ec: _emwgpuDeviceCreateShaderModule,
  /** @export */ dc: _emwgpuDeviceDestroy,
  /** @export */ cc: _emwgpuWaitAny,
  /** @export */ Dc: _environ_get,
  /** @export */ Cc: _environ_sizes_get,
  /** @export */ bc: _exit,
  /** @export */ ka: _fd_close,
  /** @export */ Jb: _fd_pread,
  /** @export */ hb: _fd_read,
  /** @export */ Ib: _fd_seek,
  /** @export */ La: _fd_write,
  /** @export */ b: _glActiveTexture,
  /** @export */ qa: _glAttachShader,
  /** @export */ ac: _glBindAttribLocation,
  /** @export */ c: _glBindBuffer,
  /** @export */ ab: _glBindBufferBase,
  /** @export */ t: _glBindFramebuffer,
  /** @export */ a: _glBindTexture,
  /** @export */ m: _glBindVertexArray,
  /** @export */ $a: _glBlendEquation,
  /** @export */ $b: _glBlendFunc,
  /** @export */ k: _glBufferData,
  /** @export */ O: _glClear,
  /** @export */ N: _glClearColor,
  /** @export */ ea: _glClientWaitSync,
  /** @export */ ja: _glColorMask,
  /** @export */ _a: _glCompileShader,
  /** @export */ Za: _glCreateProgram,
  /** @export */ Ya: _glCreateShader,
  /** @export */ r: _glDeleteBuffers,
  /** @export */ T: _glDeleteFramebuffers,
  /** @export */ h: _glDeleteProgram,
  /** @export */ ia: _glDeleteShader,
  /** @export */ pa: _glDeleteSync,
  /** @export */ E: _glDeleteTextures,
  /** @export */ C: _glDeleteVertexArrays,
  /** @export */ Xa: _glDetachShader,
  /** @export */ B: _glDisable,
  /** @export */ o: _glDisableVertexAttribArray,
  /** @export */ i: _glDrawArrays,
  /** @export */ ha: _glDrawBuffers,
  /** @export */ _b: _glEnable,
  /** @export */ l: _glEnableVertexAttribArray,
  /** @export */ Wa: _glFenceSync,
  /** @export */ oa: _glFinish,
  /** @export */ z: _glFlush,
  /** @export */ A: _glFramebufferTexture2D,
  /** @export */ Va: _glFramebufferTextureLayer,
  /** @export */ s: _glGenBuffers,
  /** @export */ _: _glGenFramebuffers,
  /** @export */ S: _glGenTextures,
  /** @export */ D: _glGenVertexArrays,
  /** @export */ Ua: _glGetAttribLocation,
  /** @export */ ga: _glGetError,
  /** @export */ Zb: _glGetFloatv,
  /** @export */ w: _glGetIntegerv,
  /** @export */ Yb: _glGetProgramiv,
  /** @export */ Xb: _glGetShaderInfoLog,
  /** @export */ Wb: _glGetShaderiv,
  /** @export */ M: _glGetString,
  /** @export */ Vb: _glGetUniformBlockIndex,
  /** @export */ d: _glGetUniformLocation,
  /** @export */ Ub: _glLineWidth,
  /** @export */ Ta: _glLinkProgram,
  /** @export */ na: _glPixelStorei,
  /** @export */ Ga: _glReadPixels,
  /** @export */ Sa: _glShaderSource,
  /** @export */ R: _glTexImage2D,
  /** @export */ Ra: _glTexParameterfv,
  /** @export */ f: _glTexParameteri,
  /** @export */ ma: _glTexStorage2D,
  /** @export */ Tb: _glTexStorage3D,
  /** @export */ fa: _glTexSubImage2D,
  /** @export */ Sb: _glTexSubImage3D,
  /** @export */ L: _glUniform1f,
  /** @export */ la: _glUniform1fv,
  /** @export */ e: _glUniform1i,
  /** @export */ Z: _glUniform2f,
  /** @export */ Rb: _glUniform2fv,
  /** @export */ Qb: _glUniform3f,
  /** @export */ Qa: _glUniform4f,
  /** @export */ Y: _glUniform4fv,
  /** @export */ Pb: _glUniform4iv,
  /** @export */ Ob: _glUniformBlockBinding,
  /** @export */ Nb: _glUniformMatrix2fv,
  /** @export */ Mb: _glUniformMatrix3fv,
  /** @export */ Fa: _glUniformMatrix4fv,
  /** @export */ g: _glUseProgram,
  /** @export */ j: _glVertexAttribPointer,
  /** @export */ X: _glViewport,
  /** @export */ Ea: hardware_concurrency,
  /** @export */ xb: mediapipe_create_utility_canvas2d,
  /** @export */ wb: _mediapipe_find_canvas_event_target,
  /** @export */ vb: mediapipe_import_external_texture,
  /** @export */ tb: _mediapipe_webgl_tex_image_drawable,
  /** @export */ Bc: _proc_exit,
  /** @export */ Ac: _random_get,
  /** @export */ Da: _wgpuCommandEncoderBeginComputePass,
  /** @export */ Ca: _wgpuCommandEncoderBeginRenderPass,
  /** @export */ sb: _wgpuCommandEncoderCopyBufferToTexture,
  /** @export */ rb: _wgpuCommandEncoderCopyTextureToBuffer,
  /** @export */ qb: _wgpuCommandEncoderCopyTextureToTexture,
  /** @export */ K: _wgpuCommandEncoderFinish,
  /** @export */ Ba: _wgpuComputePassEncoderDispatchWorkgroups,
  /** @export */ Aa: _wgpuComputePassEncoderEnd,
  /** @export */ za: _wgpuComputePassEncoderSetBindGroup,
  /** @export */ ya: _wgpuComputePassEncoderSetPipeline,
  /** @export */ xa: _wgpuComputePipelineGetBindGroupLayout,
  /** @export */ da: _wgpuDeviceCreateBindGroup,
  /** @export */ pb: _wgpuDeviceCreateBindGroupLayout,
  /** @export */ J: _wgpuDeviceCreateCommandEncoder,
  /** @export */ ob: _wgpuDeviceCreateComputePipeline,
  /** @export */ nb: _wgpuDeviceCreatePipelineLayout,
  /** @export */ Pa: _wgpuDeviceCreateRenderPipeline,
  /** @export */ W: _wgpuDeviceCreateSampler,
  /** @export */ wa: _wgpuDeviceCreateTexture,
  /** @export */ I: _wgpuQueueSubmit,
  /** @export */ zb: _wgpuQueueWriteBuffer,
  /** @export */ mb: _wgpuQueueWriteTexture,
  /** @export */ va: _wgpuRenderPassEncoderDraw,
  /** @export */ ua: _wgpuRenderPassEncoderEnd,
  /** @export */ ta: _wgpuRenderPassEncoderSetBindGroup,
  /** @export */ sa: _wgpuRenderPassEncoderSetPipeline,
  /** @export */ Oa: _wgpuRenderPipelineGetBindGroupLayout,
  /** @export */ y: _wgpuTextureCreateView,
  /** @export */ Na: _wgpuTextureDestroy,
  /** @export */ V: _wgpuTextureGetFormat,
  /** @export */ yb: _wgpuTextureGetUsage
};

// include: postamble.js
// === Auto-generated postamble setup entry stuff ===
async function run() {
  preRun();
  if (runDependencies) {
    await resolveRunDependencies();
  }
  var setStatus = Module["setStatus"];
  if (setStatus) {
    setStatus("Running...");
    // Yield to the event loop to allow the browser to paint "Running..."
    await new Promise(resolve => setTimeout(resolve, 1));
    // Then we want to clear the status text, but only after the rest of this function runs.
    setTimeout(setStatus, 1, "");
  }
  if (ABORT) return;
  initRuntime();
  Module["onRuntimeInitialized"]?.();
  postRun();
}

var wasmExports;

// In modularize mode the generated code is within a factory function so we
// can use await here (since it's not top-level-await).
wasmExports = await createWasm();

await run();


    return Module;
  };
})();

// Export using a UMD style export, or ES6 exports if selected
if (typeof exports === 'object' && typeof module === 'object') {
  module.exports = ModuleFactory;
  // This default export looks redundant, but it allows TS to import this
  // commonjs style module.
  module.exports.default = ModuleFactory;
} else if (typeof define === 'function' && define['amd'])
  define([], () => ModuleFactory);


if (typeof ModuleFactory === 'function') { ModuleFactory['wasmHash'] = '19a52123f13011bc106556d5c40f5deda922e01220ebb9acca9b2c7292bd0122'; }

;self.ModuleFactory = ModuleFactory; const vision_ = {}; ((exports, module) => {"use strict";var t="undefined"!=typeof self?self:{};function e(e,r){t:{for(var n=["CLOSURE_FLAGS"],i=t,s=0;s<n.length;s++)if(null==(i=i[n[s]])){n=null;break t}n=i}return null!=(e=n&&n[e])?e:r}function r(e,r){e=e.split(".");for(var n,i=t;e.length&&(n=e.shift());)e.length||void 0===r?i=i[n]&&i[n]!==Object.prototype[n]?i[n]:i[n]={}:i[n]=r}function n(){throw Error("Invalid UTF8")}function i(t,e){return e=String.fromCharCode.apply(null,e),null==t?e:t+e}var s,o,a=void 0,h="undefined"!=typeof TextDecoder,u="undefined"!=typeof TextEncoder;function c(t){if(u)t=(o||=new TextEncoder).encode(t);else{let r=0,n=new Uint8Array(3*t.length);for(let i=0;i<t.length;i++){var e=t.charCodeAt(i);if(e<128)n[r++]=e;else{if(e<2048)n[r++]=e>>6|192;else{if(e>=55296&&e<=57343){if(e<=56319&&i<t.length){let s=t.charCodeAt(++i);if(s>=56320&&s<=57343){e=1024*(e-55296)+s-56320+65536,n[r++]=e>>18|240,n[r++]=e>>12&63|128,n[r++]=e>>6&63|128,n[r++]=63&e|128;continue}i--}e=65533}n[r++]=e>>12|224,n[r++]=e>>6&63|128}n[r++]=63&e|128}}t=r===n.length?n:n.subarray(0,r)}return t}var l=e(748402147,!0),d=e(1904398745,!1);function f(){var e=t.navigator;return e&&(e=e.userAgent)?e:""}function p(t){return p[" "](t),t}p[" "]=function(){};var m={},g=null;function v(t){var e=t.length,r=3*e/4;r%3?r=Math.floor(r):-1!="=.".indexOf(t[e-1])&&(r=-1!="=.".indexOf(t[e-2])?r-2:r-1);var n=new Uint8Array(r),i=0;return function(t,e){function r(e){for(;n<t.length;){let e=t.charAt(n++),r=g[e];if(null!=r)return r;if(!/^[\s\xa0]*$/.test(e))throw Error("Unknown base64 encoding at char: "+e)}return e}_();for(var n=0;;){let t=r(-1),n=r(0),i=r(64),s=r(64);if(64===s&&-1===t)break;e(t<<2|n>>4),64!=i&&(e(n<<4&240|i>>2),64!=s&&e(i<<6&192|s))}}(t,function(t){n[i++]=t}),i!==r?n.subarray(0,i):n}function _(){if(!g){g={};var t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".split(""),e=["+/=","+/","-_=","-_.","-_"];for(let r=0;r<5;r++){let n=t.concat(e[r].split(""));m[r]=n;for(let t=0;t<n.length;t++){let e=n[t];void 0===g[e]&&(g[e]=t)}}}}var y="undefined"!=typeof Uint8Array,E=!(-1!=f().indexOf("Trident")||-1!=f().indexOf("MSIE"))&&"function"==typeof btoa,w=/[-_.]/g,A={"-":"+",_:"/",".":"="};function b(t){return A[t]||""}function T(t){if(!E)return v(t);t=w.test(t)?t.replace(w,b):t,t=atob(t);var e=new Uint8Array(t.length);for(let r=0;r<t.length;r++)e[r]=t.charCodeAt(r);return e}function k(t){return y&&null!=t&&t instanceof Uint8Array}var S={};function L(t){R(S);var e=t.h;return null==(e=null==e||k(e)?e:"string"==typeof e?T(e):null)?e:t.h=e}var x,F=class{j(){return new Uint8Array(L(this)||0)}constructor(t,e){if(R(e),this.h=t,null!=t&&0===t.length)throw Error("ByteString should be constructed with non-empty values")}};function I(){return x||=new F(null,S)}function R(t){if(t!==S)throw Error("illegal external caller")}function C(t,e){t.__closure__error__context__984382||(t.__closure__error__context__984382={}),t.__closure__error__context__984382.severity=e}var O=void 0;function P(t){return C(t=Error(t),"warning"),t}function N(e,r){if(null!=e){var n=O??={},i=n[e]||0;i>=r||(n[e]=i+1,C(e=Error(),"incident"),function(e){t.setTimeout(()=>{throw e},0)}(e))}}function D(){return"function"==typeof BigInt}var M="function"==typeof Symbol&&"symbol"==typeof Symbol();function $(t,e,r=!1){return"function"==typeof Symbol&&"symbol"==typeof Symbol()?r&&Symbol.for&&t?Symbol.for(t):null!=t?Symbol(t):Symbol():e}var U,B=$("jas",void 0,!0),j=$(void 0,"0di"),G=$(void 0,"1oa"),H=$(void 0,Symbol()),V=$(void 0,"0ub"),W=$(void 0,"0ubs"),K=$(void 0,"0ubsb"),X=$(void 0,"0actk"),z=$("m_m","Oa",!0),Y={Fa:{value:0,configurable:!0,writable:!0,enumerable:!1}},q=Object.defineProperties,J=M?B:"Fa",Z=[];function Q(t,e){M||J in t||q(t,Y),t[J]|=e}function tt(t,e){M||J in t||q(t,Y),t[J]=e}function et(t){return Q(t,34),t}function rt(t){return Q(t,8192),t}function nt(t,e){return 2&e&&(t|=2),1|t}tt(Z,7),U=Object.freeze(Z);var it={};function st(t){return null!=t&&t[z]===it}function ot(t,e){return void 0===e?t.j!==at&&!!(2&t.B[J]):!!(2&e)&&t.j!==at}var at={};function ht(t,e){if(null!=t)if("string"==typeof t)t=t?new F(t,S):I();else if(!(t instanceof F))if(k(t))t=t.length?new F(new Uint8Array(t),S):I();else{if(!e)throw Error();t=void 0}return t}class ut{constructor(t,e,r){this.h=t,this.j=e,this.i=r}next(){var t=this.h.next();return t.done||(t.value=this.j.call(this.i,t.value)),t}[Symbol.iterator](){return this}}function ct(t,e,r){var n,i=128&e?0:-1,s=t.length;(n=!!s)&&(n=null!=(n=t[s-1])&&"object"==typeof n&&n.constructor===Object);var o=s+(n?-1:0);for(e=128&e?1:0;e<o;e++)r(e-i,t[e]);if(n){t=t[s-1];for(let e in t)!isNaN(e)&&r(+e,t[e])}}Object.freeze({});var lt={};function dt(t){return 128&t?lt:void 0}function ft(t){return t.Na=!0,t}var pt=ft(t=>"number"==typeof t),mt=ft(t=>"string"==typeof t),gt=ft(t=>"boolean"==typeof t),vt="function"==typeof t.BigInt&&"bigint"==typeof t.BigInt(0);function _t(t){var e=t;if(mt(e)){if(!/^\s*(?:-?[1-9]\d*|0)?\s*$/.test(e))throw Error(String(e))}else if(pt(e)&&!Number.isSafeInteger(e))throw Error(String(e));return vt?BigInt(t):t=gt(t)?t?"1":"0":mt(t)?t.trim()||"0":String(t)}var yt=ft(t=>vt?t>=wt&&t<=bt:"-"===t[0]?Tt(t,Et):Tt(t,At)),Et=Number.MIN_SAFE_INTEGER.toString(),wt=vt?BigInt(Number.MIN_SAFE_INTEGER):void 0,At=Number.MAX_SAFE_INTEGER.toString(),bt=vt?BigInt(Number.MAX_SAFE_INTEGER):void 0;function Tt(t,e){if(t.length>e.length)return!1;if(t.length<e.length||t===e)return!0;for(let r=0;r<t.length;r++){let n=t[r],i=e[r];if(n>i)return!1;if(n<i)return!0}}var kt,St="function"==typeof Uint8Array.prototype.slice;function Lt(t,e,r){var n=t<0;n&&(t=0-t);var i=t>>>0;return t=(t-i)/4294967296>>>0,n?Mt(i,t,e,r):e.call(r,i,t)}function xt(t){var e=kt||=new DataView(new ArrayBuffer(8));return e.setFloat32(0,+t,!0),e.getUint32(0,!0)}function Ft(t,e){var r=4294967296*e+(t>>>0);return Number.isSafeInteger(r)?r:Ot(t,e)}function It(t,e){return _t(D()?BigInt.asUintN(64,(BigInt(e>>>0)<<BigInt(32))+BigInt(t>>>0)):Ot(t,e))}function Rt(t,e){var r=2147483648&e;return r&&(e=~e>>>0,0==(t=1+~t>>>0)&&(e=e+1>>>0)),"number"==typeof(t=Ft(t,e))?r?-t:t:r?"-"+t:t}function Ct(t,e){return D()?_t(BigInt.asIntN(64,(BigInt.asUintN(32,BigInt(e))<<BigInt(32))+BigInt.asUintN(32,BigInt(t)))):_t(Nt(t,e))}function Ot(t,e){if(t>>>=0,(e>>>=0)<=2097151)var r=""+(4294967296*e+t);else D()?r=""+(BigInt(e)<<BigInt(32)|BigInt(t)):(t=(16777215&t)+6777216*(r=16777215&(t>>>24|e<<8))+6710656*(e=e>>16&65535),r+=8147497*e,e*=2,t>=1e7&&(r+=t/1e7>>>0,t%=1e7),r>=1e7&&(e+=r/1e7>>>0,r%=1e7),r=e+Pt(r)+Pt(t));return r}function Pt(t){return t=String(t),"0000000".slice(t.length)+t}function Nt(t,e){return 2147483648&e?D()?""+(BigInt(0|e)<<BigInt(32)|BigInt(t>>>0)):"-"+Mt(t,e,Ot):Ot(t,e)}function Dt(t,e,r){if(t.length<16)return Lt(Number(t),e,r);if(D())return t=BigInt(t),e.call(r,Number(t&BigInt(4294967295))>>>0,Number(t>>BigInt(32)&BigInt(4294967295)));var n=+("-"===t[0]),i=0,s=0,o=t.length;for(let e=0+n,r=(o-n)%6+n;r<=o;e=r,r+=6){s*=1e6,(i=1e6*i+Number(t.slice(e,r)))>=4294967296&&(s+=Math.trunc(i/4294967296),i>>>=0),s>>>=0}return n?Mt(i,s,e,r):e.call(r,i,s)}function Mt(t,e,r,n){return e=~e,t?t=1+~t:e+=1,r.call(n,t>>>0,e>>>0)}function $t(t){return Array.prototype.slice.call(t)}function Ut(t){return function(t,e=`unexpected value ${t}!`){throw Error(e)}(t,"Unknown format requested type for int64")}var Bt="function"==typeof BigInt?BigInt.asIntN:void 0,jt="function"==typeof BigInt?BigInt.asUintN:void 0,Gt=Number.isSafeInteger,Ht=Number.isFinite,Vt=Math.trunc,Wt=_t(0);function Kt(t){if("number"!=typeof t)throw Error(`Value of float/double field must be a number, found ${typeof t}: ${t}`);return t}function Xt(t){return null==t||"number"==typeof t?t:"NaN"===t||"Infinity"===t||"-Infinity"===t?Number(t):void 0}function zt(t){if(null!=t&&"boolean"!=typeof t){var e=typeof t;throw Error(`Expected boolean but got ${"object"!=e?e:t?Array.isArray(t)?"array":e:"null"}: ${t}`)}return t}var Yt=/^-?([1-9][0-9]*|0)(\.[0-9]+)?$/;function qt(t){switch(typeof t){case"bigint":return!0;case"number":return Ht(t);case"string":return Yt.test(t);default:return!1}}function Jt(t){if(null!=t){if(!Ht(t))throw P("enum");t|=0}return t}function Zt(t){if(null==t)return t;if("string"==typeof t&&t)t=+t;else if("number"!=typeof t)return;return Ht(t)?0|t:void 0}function Qt(t){if(null==t)return t;if("string"==typeof t&&t)t=+t;else if("number"!=typeof t)return;return Ht(t)?t>>>0:void 0}function te(t,e){if(e??=1024,!qt(t))throw P("int64");var r=typeof t;switch(e){case 512:switch(r){case"string":return he(t);case"bigint":return String(Bt(64,t));default:return oe(t)}case 1024:switch(r){case"string":return ue(t);case"bigint":return _t(Bt(64,t));default:return _t(Gt(t)?t:oe(t))}case 0:switch(r){case"string":return he(t);case"bigint":return _t(Bt(64,t));default:return ie(t)}default:return Ut(e)}}function ee(t){return null==t?t:te(t)}function re(t){if("-"===t[0])return!1;var e=t.length;return e<20||20===e&&t<="18446744073709551615"}function ne(t){var e=t.length;return"-"===t[0]?e<20||20===e&&t<="-9223372036854775808":e<19||19===e&&t<="9223372036854775807"}function ie(t){return t=Vt(t),Gt(t)?t:Lt(t,Rt)}function se(t){return(t=Vt(t))>=0&&Gt(t)?t:Lt(t,Ft)}function oe(t){return t=Vt(t),Gt(t)?String(t):Lt(t,Nt)}function ae(t){return(t=Vt(t))>=0&&Gt(t)?String(t):Lt(t,Ot)}function he(t){var e=Vt(Number(t));return Gt(e)?String(e):(-1!==(e=t.indexOf("."))&&(t=t.substring(0,e)),ne(t)?t:Dt(t,Nt))}function ue(t){var e=Vt(Number(t));return Gt(e)?_t(e):(-1!==(e=t.indexOf("."))&&(t=t.substring(0,e)),D()?_t(Bt(64,BigInt(t))):_t(ne(t)?t:Dt(t,Nt)))}function ce(t){var e=Vt(Number(t));return Gt(e)&&e>=0?String(e):(-1!==(e=t.indexOf("."))&&(t=t.substring(0,e)),re(t)?t:Dt(t,Ot))}function le(t){var e=typeof t;return null==t?t:"bigint"===e?_t(Bt(64,t)):qt(t)?"string"===e?ue(t):_t(Gt(t)?t:oe(t)):void 0}function de(t){if(null==t)return t;var e=typeof t;if("bigint"===e)return _t(Bt(64,t));if(qt(t)){if("string"===e)return he(t);if("number"===e)return ie(t)}}function fe(t){if(null==t||"string"==typeof t||t instanceof F)return t}function pe(t){if("string"!=typeof t)throw Error();return t}function me(t){if(null!=t&&"string"!=typeof t)throw Error();return t}function ge(t){return null==t||"string"==typeof t?t:void 0}function ve(t,e,r,n){return st(t)?t:Array.isArray(t)?((n=(r=0|t[J])|32&n|2&n)!==r&&tt(t,n),new e(t)):(r?2&n?((t=e[j])||(et((t=new e).B),t=e[j]=t),e=t):e=new e:e=void 0,e)}function _e(t,e,r){return e?te(t,1024):le(t)??(r?Wt:void 0)}function ye(t){return t}var Ee={},we=function(){try{return p(new class extends Map{constructor(){super()}}),!1}catch{return!0}}();class Ae{constructor(){this.h=new Map}get(t){return this.h.get(t)}set(t,e){return this.h.set(t,e),this.size=this.h.size,this}delete(t){return t=this.h.delete(t),this.size=this.h.size,t}clear(){this.h.clear(),this.size=this.h.size}has(t){return this.h.has(t)}entries(){return this.h.entries()}keys(){return this.h.keys()}values(){return this.h.values()}forEach(t,e){return this.h.forEach(t,e)}[Symbol.iterator](){return this.entries()}}var be=we?(Object.setPrototypeOf(Ae.prototype,Map.prototype),Object.defineProperties(Ae.prototype,{size:{value:0,configurable:!0,enumerable:!0,writable:!0}}),Ae):class extends Map{constructor(){super()}};function Te(t){return t}function ke(t){if(2&t.N)throw Error("Cannot mutate an immutable Map")}var Se,Le=class extends be{constructor(t,e,r=Te,n=Te){super(),this.N=0|t[J],this.P=e,this.aa=r,this.pa=this.P?xe:n;for(let i=0;i<t.length;i++){let s=t[i],o=r(s[0],!1,!0),a=s[1];e?void 0===a&&(a=null):a=n(s[1],!1,!0,void 0,void 0,this.N),super.set(o,a)}}da(t){return rt(Array.from(super.entries(),t))}clear(){ke(this),super.clear()}delete(t){return ke(this),super.delete(this.aa(t,!0,!1))}entries(){if(this.P){var t=super.keys();t=new ut(t,Fe,this)}else t=super.entries();return t}values(){if(this.P){var t=super.keys();t=new ut(t,Le.prototype.get,this)}else t=super.values();return t}forEach(t,e){this.P?super.forEach((r,n,i)=>{t.call(e,i.get(n),n,i)}):super.forEach(t,e)}set(t,e){return ke(this),null==(t=this.aa(t,!0,!1))?this:null==e?(super.delete(t),this):super.set(t,this.pa(e,!0,!0,this.P,!1,this.N))}Ka(t){var e=this.aa(t[0],!1,!0);t=t[1],t=this.P?void 0===t?null:t:this.pa(t,!1,!0,void 0,!1,this.N),super.set(e,t)}has(t){return super.has(this.aa(t,!1,!1))}get(t){t=this.aa(t,!1,!1);var e=super.get(t);if(void 0!==e){var r=this.P;return r?((r=this.pa(e,!1,!0,r,this.Da,this.N))!==e&&super.set(t,r),r):e}}[Symbol.iterator](){return this.entries()}};function xe(t,e,r,n,i,s){return t=ve(t,n,r,s),i&&(t=qe(t)),t}function Fe(t){return[t,this.get(t)]}function Ie(){return Se||=new Le(et([]),void 0,void 0,void 0,Ee)}function Re(t){return H?t[H]:void 0}function Ce(t,e){for(let r in t)!isNaN(r)&&e(t,+r,t[r])}Le.prototype.toJSON=void 0;var Oe,Pe,Ne,De=class{};function Me(t,e){e<100||N(W,1)}function $e(t,e,r,n){var i=void 0!==n;n=!!n;var s,o=H;!i&&M&&o&&(s=t[o])&&Ce(s,Me),o=[];var a=t.length;s=4294967295;var h=!1,u=!!(64&e),c=u?128&e?0:-1:void 0;if(!(1&e)){var l=a&&t[a-1];null!=l&&"object"==typeof l&&l.constructor===Object?s=--a:l=void 0,!u||128&e||i||(h=!0,s=(Oe??ye)(s-c,c,t,l,void 0)+c)}e=void 0;for(var d=0;d<a;d++){let i=t[d];if(null!=i&&null!=(i=r(i,n)))if(u&&d>=s){let t=d-c;(e??={})[t]=i}else o[d]=i}if(l)for(let t in l){if(null==(a=l[t])||null==(a=r(a,n)))continue;let i;d=+t,u&&!Number.isNaN(d)&&(i=d+c)<s?o[i]=a:(e??={})[t]=a}return e&&(h?o.push(e):o[s]=e),i&&(r=H)&&(t=Re(t))&&t instanceof De&&(o[r]=function(t){var e=new De;return Ce(t,(t,r,n)=>{e[r]=$t(n)}),e.h=t.h,e}(t)),o}function Ue(t){return t[0]=Be(t[0]),t[1]=Be(t[1]),t}function Be(t){switch(typeof t){case"number":return Number.isFinite(t)?t:""+t;case"bigint":return yt(t)?Number(t):""+t;case"boolean":return t?1:0;case"object":if(Array.isArray(t)){var e=0|t[J];return 0===t.length&&1&e?void 0:$e(t,e,Be)}if(st(t))return je(t);if(t instanceof F){if(null==(e=t.h))t="";else if("string"==typeof e)t=e;else{if(E){for(var r="",n=0,i=e.length-10240;n<i;)r+=String.fromCharCode.apply(null,e.subarray(n,n+=10240));r+=String.fromCharCode.apply(null,n?e.subarray(n):e),e=btoa(r)}else{void 0===r&&(r=0),_(),r=m[r],n=Array(Math.floor(e.length/3)),i=r[64]||"";let t=0,u=0;for(;t<e.length-2;t+=3){var s=e[t],o=e[t+1],a=e[t+2],h=r[s>>2];s=r[(3&s)<<4|o>>4],o=r[(15&o)<<2|a>>6],a=r[63&a],n[u++]=h+s+o+a}switch(h=0,a=i,e.length-t){case 2:a=r[(15&(h=e[t+1]))<<2]||i;case 1:e=e[t],n[u]=r[e>>2]+r[(3&e)<<4|h>>4]+a+i}e=n.join("")}t=t.h=e}return t}return t instanceof Le?t=0!==t.size?t.da(Ue):void 0:void 0}return t}function je(t){return $e(t=t.B,0|t[J],Be)}function Ge(t,e){return He(t,e[0],e[1])}function He(t,e,r,n=0){if(null==t){var i=32;r?(t=[r],i|=128):t=[],e&&(i=-16760833&i|(1023&e)<<14)}else{if(!Array.isArray(t))throw Error("narr");if(i=0|t[J],l&&1&i)throw Error("rfarr");if(2048&i&&!(2&i)&&function(){if(l)throw Error("carr");N(X,5)}(),256&i)throw Error("farr");if(64&i)return(i|n)!==i&&tt(t,i|n),t;if(r&&(i|=128,r!==t[0]))throw Error("mid");t:{i|=64;var s=(r=t).length;if(s){var o=s-1;let t=r[o];if(null!=t&&"object"==typeof t&&t.constructor===Object){if((o-=e=128&i?0:-1)>=1024)throw Error("pvtlmt");for(var a in t)(s=+a)<o&&(r[s+e]=t[a],delete t[a]);i=-16760833&i|(1023&o)<<14;break t}}if(e){if((a=Math.max(e,s-(128&i?0:-1)))>1024)throw Error("spvt");i=-16760833&i|(1023&a)<<14}}}return tt(t,64|i|n),t}function Ve(t,e){if("object"!=typeof t)return t;if(Array.isArray(t)){var r=0|t[J];return 0===t.length&&1&r?void 0:We(t,r,e)}if(st(t))return Xe(t);if(t instanceof Le){if(2&(e=t.N))return t;if(!t.size)return;if(r=et(t.da()),t.P)for(t=0;t<r.length;t++){let n=r[t],i=n[1];i=null==i||"object"!=typeof i?void 0:st(i)?Xe(i):Array.isArray(i)?We(i,0|i[J],!!(32&e)):void 0,n[1]=i}return r}return t instanceof F?t:void 0}function We(t,e,r){return 2&e||(!r||4096&e||16&e?t=Ye(t,e,!1,r&&!(16&e)):(Q(t,34),4&e&&Object.freeze(t))),t}function Ke(t,e,r){return t=new t.constructor(e),r&&(t.j=at),t.o=at,t}function Xe(t){var e=t.B,r=0|e[J];return ot(t,r)?t:tr(t,e,r)?Ke(t,e):Ye(e,r)}function ze(t){var e=t.B,r=0|e[J];return tr(t,e,r)?Ke(t,e,!0):new t.constructor(Ye(e,r,!1))}function Ye(t,e,r,n){return n??=!!(34&e),t=$e(t,e,Ve,n),n=32,r&&(n|=2),tt(t,e=16769217&e|n),t}function qe(t){var e=t.B,r=0|e[J];return ot(t,r)?tr(t,e,r)?Ke(t,e,!0):new t.constructor(Ye(e,r,!1)):t}function Je(t){if(t.j!==at)return!1;var e=t.B;return Q(e=Ye(e,0|e[J]),2048),t.B=e,t.j=void 0,t.o=void 0,!0}function Ze(t){if(!Je(t)&&ot(t,0|t.B[J]))throw Error()}function Qe(t,e){void 0===e&&(e=0|t[J]),32&e&&!(4096&e)&&tt(t,4096|e)}function tr(t,e,r){return!!(2&r)||!(!(32&r)||4096&r)&&(tt(e,2|r),t.j=at,!0)}var er=_t(0),rr={};function nr(t,e,r,n){if(null!==(e=ir(t.B,e,void 0,n))||r&&t.o!==at)return e}function ir(t,e,r,n){if(-1===e)return null;var i=e+(r?0:-1),s=t.length-1;if(!(s<1+(r?0:-1))){if(i>=s){var o=t[s];if(null!=o&&"object"==typeof o&&o.constructor===Object){r=o[e];var a=!0}else{if(i!==s)return;r=o}}else r=t[i];if(n&&null!=r){if(null==(n=n(r)))return n;if(!Object.is(n,r))return a?o[e]=n:t[i]=n,n}return r}}function sr(t,e,r,n){Ze(t);var i=t.B;return or(i,0|i[J],e,r,n),t}function or(t,e,r,n,i){var s=r+(i?0:-1),o=t.length-1;if(o>=1+(i?0:-1)&&s>=o){let i=t[o];if(null!=i&&"object"==typeof i&&i.constructor===Object)return i[r]=n,e}return s<=o?(t[s]=n,e):(void 0!==n&&(r>=(o=(e??=0|t[J])>>14&1023||536870912)?null!=n&&(t[o+(i?0:-1)]={[r]:n}):t[s]=n),e)}function ar(t,e){return st(t=ir(t.B,e))||Array.isArray(t)}function hr(t,e,r){return ar(t,e=vr(t,r)===e?e:-1)}function ur(t,e,r,n,i){var s=t.B,o=0|s[J];n=n&&4!==n?1!==n&&(t?ot(t,o):2&o)?1:n:4,i=!!i||3===n,2===n&&Je(t)&&(o=0|(s=t.B)[J]);var a=(t=lr(s,e))===U?7:0|t[J],h=nt(a,o),u=!(4&h);if(u){let e=0,n=0;for(;e<t.length;e++){let i=r(t[e]);null!=i&&(t[n++]=i)}n<e&&(t.length=n),r=-513&h|4,h=r&=-1025,h&=-4097}return h!==a&&(tt(t,h),2&h&&Object.freeze(t)),cr(t,h,s,o,e,n,u,i)}function cr(t,e,r,n,i,s,o,a){var h=e,u=dr(e);return u&&2===s&&(t=$t(t),h=0,e=Ir(e,n),n=or(r,n,i,t),u=!1),u||(1===s||4===s&&(2&e||!(16&e)&&32&n)?((e|=!t.length||o&&!(4096&e)||32&n&&!(4096&e||16&e)?2:256)!==h&&tt(t,e),Object.freeze(t)):(a||(e|=16),e!==h&&tt(t,e))),2&e||!(4096&e||16&e)||Qe(r,n),t}function lr(t,e,r){return t=ir(t,e,r),Array.isArray(t)?t:U}function dr(t){return!!(2&t)&&!!(4&t)||!!(256&t)}function fr(t){return ht(t,!0)}function pr(t){t=$t(t);for(let e=0;e<t.length;e++){let r=t[e]=$t(t[e]);Array.isArray(r[1])&&(r[1]=et(r[1]))}return rt(t)}function mr(t,e,r,n){Ze(t),or(t=t.B,0|t[J],e,("0"===n?0===Number(r):r===n)?void 0:r)}function gr(t,e,r){if(2&e)throw Error();var n=dt(e),i=lr(t,r,n),s=i===U?7:0|i[J],o=nt(s,e);return(2&o||dr(o)||16&o)&&(o===s||dr(o)||tt(i,o),i=$t(i),s=0,o=Ir(o,e),or(t,e,r,i,n)),(o&=-1549)!==s&&tt(i,o),i}function vr(t,e){return Er(_r(t=t.B),t,void 0,e)}function _r(t){if(M)return t[G]??(t[G]=new Map);if(G in t)return t[G];var e=new Map;return Object.defineProperty(t,G,{value:e}),e}function yr(t,e,r,n,i){var s=_r(t),o=Er(s,t,e,r,i);return o!==n&&(o&&(e=or(t,e,o,void 0,i)),s.set(r,n)),e}function Er(t,e,r,n,i){var s=t.get(n);if(null!=s)return s;s=0;for(let t=0;t<n.length;t++){let o=n[t];null!=ir(e,o,i)&&(0!==s&&(r=or(e,r,s,void 0,i)),s=o)}return t.set(n,s),s}function wr(t,e,r){var n=0|t[J],i=dt(n),s=ir(t,r,i);if(st(s)){if(!ot(s))return Je(s),s.B;var o=s.B}else Array.isArray(s)&&(o=s,2&n&&et(o));if(o){let t=0|o[J];2&t&&(o=Ye(o,t))}return(o=Ge(o,e))!==s&&or(t,n,r,o,i),o}function Ar(t,e,r,n,i){var s=!1;if(n=function(t,e,r,n){return ir(t,e,r,n)}(t,n,i,t=>{var n=ve(t,r,!1,e);return s=n!==t&&null!=n,n}),null!=n)return s&&!ot(n)&&Qe(t,e),n}function br(t,e,r,n){var i=t.B,s=0|i[J];if(null==(e=Ar(i,s,e,r,n)))return e;if(!ot(t,s=0|i[J])){let o=qe(e);o!==e&&(Je(t)&&(s=0|(i=t.B)[J]),Qe(i,s=or(i,s,r,e=o,n)))}return e}function Tr(t,e,r,n,i,s,o,a){s=s&&4!==s?1!==s&&(t?ot(t,r):2&r)?1:s:4,o=!!o||3===s;var h=!!a&&!(t?ot(t,r):2&r);(2===s||h)&&t&&Je(t)&&(r=0|(e=t.B)[J]);var u=(t=lr(e,i))===U?7:0|t[J],c=nt(u,r);if(a=!(4&c)){var l=t,d=r;let e=!!(2&c);e&&(d|=2);let i=!e,s=!0,o=0,a=0;for(;o<l.length;o++){let t=ve(l[o],n,!1,d);if(t instanceof n){if(!e){let e=ot(t);i&&=!e,s&&=e}l[a++]=t}}a<o&&(l.length=a),c|=4,c=s?-4097&c:4096|c,c=i?8|c:-9&c}if(c!==u&&(tt(t,c),2&c&&Object.freeze(t)),h&&!(8&c||!t.length&&(1===s||4===s&&(2&c||!(16&c)&&32&r)))){for(dr(c)&&(t=$t(t),c=Ir(c,r),r=or(e,r,i,t)),n=t,h=c,u=0;u<n.length;u++)(l=n[u])!==(c=qe(l))&&(n[u]=c);h|=8,tt(t,c=h=n.length?4096|h:-4097&h)}return cr(t,c,e,r,i,s,a,o)}function kr(t,e,r){var n=t.B;return Tr(t,n,0|n[J],e,r,void 0,!1,!0)}function Sr(t){return null==t&&(t=void 0),t}function Lr(t,e,r,n,i){return sr(t,r,n=Sr(n),i),n&&!ot(n)&&Qe(t.B),t}function xr(t,e,r,n){t:{var i=n=Sr(n);Ze(t);let s=t.B,o=0|s[J];if(null==i){let t=_r(s);if(Er(t,s,o,r)!==e)break t;t.set(r,0)}else o=yr(s,o,r,e);or(s,o,e,i)}return n&&!ot(n)&&Qe(t.B),t}function Fr(t,e,r){Ze(t);var n=t.B,i=0|n[J];if(null==r)or(n,i,e);else{var s=r===U?7:0|r[J],o=s,a=dr(s),h=a||Object.isFrozen(r),u=!0,c=!0;for(let t=0;t<r.length;t++){var l=r[t];a||(l=ot(l),u&&=!l,c&&=l)}a||(s=u?13:5,s=c?-4097&s:4096|s),h&&s===o||(r=$t(r),o=0,s=Ir(s,i)),s!==o&&tt(r,s),i=or(n,i,e,r),2&s||!(4096&s||16&s)||Qe(n,i)}return t}function Ir(t,e){return-273&(2&e?2|t:-3&t)}function Rr(t,e,r,n){Ze(t);var i=t.B;t=Tr(t,i,0|i[J],r,e,2,!0),n=null!=n?n:new r,t.push(n),e=r=t===U?7:0|t[J],(n=ot(n))?(r&=-9,1===t.length&&(r&=-4097)):r|=4096,r!==e&&tt(t,r),n||Qe(i)}function Cr(t,e,r){return Zt(nr(t,e,r))}function Or(t,e){return nr(t,e,void 0,Xt)??0}function Pr(t,e,r,n){return br(t,e,r=vr(t,n)===r?r:-1,void 0)}function Nr(t,e,r){if(null!=r){if("number"!=typeof r)throw P("int32");if(!Ht(r))throw P("int32");r|=0}sr(t,e,r)}function Dr(t,e,r){return sr(t,e,null==r?r:function(t){if(r??=1024,!qt(t))throw P("uint64");var e=typeof t;switch(r){case 512:switch(e){case"string":return ce(t);case"bigint":return String(jt(64,t));default:return ae(t)}case 1024:switch(e){case"string":var r=Vt(Number(t));return Gt(r)&&r>=0?t=_t(r):(-1!==(r=t.indexOf("."))&&(t=t.substring(0,r)),t=D()?_t(jt(64,BigInt(t))):_t(re(t)?t:Dt(t,Ot))),t;case"bigint":return _t(jt(64,t));default:return _t(t>=0&&Gt(t)?t:ae(t))}case 0:switch(e){case"string":return ce(t);case"bigint":return _t(jt(64,t));default:return se(t)}default:return Ut(r)}}(r))}function Mr(t,e,r){sr(t,e,null==r?r:Kt(r))}function $r(t,e,r){mr(t,e,me(r),"")}function Ur(t,e,r){{Ze(t);let o=t.B,a=0|o[J];if(null==r)or(o,a,e);else{var n=t=r===U?7:0|r[J],i=dr(t),s=i||Object.isFrozen(r);for(i||(t=0),s||(r=$t(r),n=0,t=Ir(t,a),s=!1),t|=5,t|=(4&t?512&t?512:1024&t?1024:0:void 0)??1024,i=0;i<r.length;i++){let e=r[i],o=pe(e);Object.is(e,o)||(s&&(r=$t(r),n=0,t=Ir(t,a),s=!1),r[i]=o)}t!==n&&(s&&(r=$t(r),t=Ir(t,a)),tt(r,t)),or(o,a,e,r)}}}function Br(t,e,r){Ze(t),ur(t,e,ge,2,!0).push(pe(r))}var jr=class{constructor(t,e,r){if(this.buffer=t,r&&!e)throw Error();this.h=e}};function Gr(t,e){if("string"==typeof t)return new jr(T(t),e);if(Array.isArray(t))return new jr(new Uint8Array(t),e);if(t.constructor===Uint8Array)return new jr(t,!1);if(t.constructor===ArrayBuffer)return t=new Uint8Array(t),new jr(t,!1);if(t.constructor===F)return e=L(t)||new Uint8Array(0),new jr(e,!0,t);if(t instanceof Uint8Array)return t=t.constructor===Uint8Array?t:new Uint8Array(t.buffer,t.byteOffset,t.byteLength),new jr(t,!1);throw Error()}function Hr(t,e){var r=0,n=0,i=0,s=t.j,o=t.h;do{var a=s[o++];r|=(127&a)<<i,i+=7}while(i<32&&128&a);if(i>32)for(n|=(127&a)>>4,i=3;i<32&&128&a;i+=7)n|=(127&(a=s[o++]))<<i;if(Zr(t,o),!(128&a))return e(r>>>0,n>>>0);throw Error()}function Vr(t){for(var e=0,r=t.h,n=r+10,i=t.j;r<n;){let n=i[r++];if(e|=n,!(128&n))return Zr(t,r),!!(127&e)}throw Error()}function Wr(t){return Kr(t,!1)}function Kr(t,e){var r=t.j,n=t.h,i=r[n++],s=127&i;if(128&i&&(s|=(127&(i=r[n++]))<<7,128&i&&(s|=(127&(i=r[n++]))<<14,128&i&&(s|=(127&(i=r[n++]))<<21,128&i))))if(s|=(i=r[n++])<<28,e){if(240&i)throw Error()}else if(128&i&&128&r[n++]&&128&r[n++]&&128&r[n++]&&128&r[n++]&&128&r[n++])throw Error();return Zr(t,n),s}function Xr(t){return Wr(t)>>>0}function zr(t){return Hr(t,Ct)}function Yr(t){var e=t.j,r=t.h,n=e[r+0],i=e[r+1],s=e[r+2];return e=e[r+3],Zr(t,t.h+4),(n|i<<8|s<<16|e<<24)>>>0}function qr(t){var e=Yr(t);t=2*(e>>31)+1;var r=e>>>23&255;return e&=8388607,255==r?e?NaN:t*(1/0):0==r?1401298464324817e-60*t*e:t*Math.pow(2,r-150)*(e+8388608)}function Jr(t){return Wr(t)}function Zr(t,e){if(t.h=e,e>t.i)throw Error()}function Qr(t,e){if(e<0)throw Error();var r=t.h;if((e=r+e)>t.i)throw Error();return t.h=e,r}function tn(t,e){if(0==e)return I();var r=Qr(t,e);return t.fa&&t.v?r=t.j.subarray(r,r+e):(t=t.j,r=r===(e=r+e)?new Uint8Array(0):St?t.slice(r,e):new Uint8Array(t.subarray(r,e))),0==r.length?I():new F(r,S)}var en=class{constructor(t,e,r,n){this.j=null,this.v=!1,this.h=this.i=this.o=0,this.init(t,e,r,n)}init(t,e,r,{fa:n=!1,oa:i=!1}={}){this.fa=n,this.oa=i,t&&(t=Gr(t,this.oa),this.j=t.buffer,this.v=t.h,this.o=e||0,this.i=void 0!==r?this.o+r:this.j.length,this.h=this.o)}clear(){this.j=null,this.v=!1,this.h=this.i=this.o=0,this.fa=!1}},rn=[],nn=0;function sn(t,e,r,n){if(mn.length){let i=mn.pop();return i.C(n),i.h.init(t,e,r,n),i}return new pn(t,e,r,n)}function on(t){t.h.clear(),t.i=-1,t.j=-1,mn.length<100&&mn.push(t)}function an(t){var e=t.h;if(e.h==e.i)return!1;t.o=t.h.h;var r=d?Kr(t.h,!0)>>>0:Xr(t.h);if(e=r>>>3,!((r&=7)>=0&&r<=5))throw Error();if(e<1)throw Error();return t.i=e,t.j=r,!0}function hn(t){try{switch(t.j){case 0:0!=t.j?hn(t):Vr(t.h);break;case 1:var e=t.h;Zr(e,e.h+8);break;case 2:if(2!=t.j)hn(t);else{var r=Xr(t.h),n=t.h;Zr(n,n.h+r)}break;case 5:var i=t.h;Zr(i,i.h+4);break;case 3:un();let s=t.i;try{for(;;){if(!an(t))throw Error();if(4==t.j){if(t.i!=s)throw Error();break}hn(t)}}catch(t){if(t instanceof RangeError)throw new SyntaxError;throw t}finally{nn>0&&nn--}break;default:throw Error()}}catch(t){if(t instanceof RangeError)throw new SyntaxError;throw t}}function un(){if(nn>=100)throw new SyntaxError;nn++}function cn(t,e,r){var n=t.h.i,i=Xr(t.h),s=(i=t.h.h+i)-n;if(s<=0&&(t.h.i=i,r(e,t,void 0,void 0,void 0),s=i-t.h.h),s)throw Error();return t.h.h=i,t.h.i=n,e}function ln(t){var e=Xr(t.h),r=Qr(t=t.h,e);if(t=t.j,h){var o,u=t;(o=s)||(o=s=new TextDecoder("utf-8",{fatal:!0})),e=r+e,u=0===r&&e===u.length?u:u.subarray(r,e);try{var c=o.decode(u)}catch(t){if(void 0===a){try{o.decode(new Uint8Array([128]))}catch(t){}try{o.decode(new Uint8Array([97])),a=!0}catch(t){a=!1}}throw!a&&(s=void 0),t}}else{e=(c=r)+e,r=[];let s,a=null;for(;c<e;){var l=t[c++];l<128?r.push(l):l<224?c>=e?n():(s=t[c++],l<194||128!=(192&s)?(c--,n()):r.push((31&l)<<6|63&s)):l<240?c>=e-1?n():(s=t[c++],128!=(192&s)||224===l&&s<160||237===l&&s>=160||128!=(192&(o=t[c++]))?(c--,n()):r.push((15&l)<<12|(63&s)<<6|63&o)):l<=244?c>=e-2?n():(s=t[c++],128!=(192&s)||s-144+(l<<28)>>30||128!=(192&(o=t[c++]))||128!=(192&(u=t[c++]))?(c--,n()):(l=(7&l)<<18|(63&s)<<12|(63&o)<<6|63&u,l-=65536,r.push(55296+(l>>10&1023),56320+(1023&l)))):n(),r.length>=8192&&(a=i(a,r),r.length=0)}c=i(a,r)}return c}function dn(t){var e=Xr(t.h);return tn(t.h,e)}function fn(t,e,r){var n=Xr(t.h);for(n=t.h.h+n;t.h.h<n;)r.push(e(t.h))}var pn=class{constructor(t,e,r,n){if(rn.length){let i=rn.pop();i.init(t,e,r,n),t=i}else t=new en(t,e,r,n);this.h=t,this.o=this.h.h,this.j=this.i=-1,this.C(n)}C({ua:t=!1}={}){this.ua=t}},mn=[];function gn(t,e){return new En(t,e)}function vn(t,e){return new In(t,e)}function _n(t){return new En(4294967295&t,Math.floor(t/4294967296))}var yn,En=class{constructor(t,e){this.j=t>>>0,this.h=e>>>0}};function wn(t){return new In(4294967295&t,Math.floor(t/4294967296))}var An,bn,Tn,kn,Sn,Ln,xn,Fn,In=class{constructor(t,e){this.j=t>>>0,this.h=e>>>0}};function Rn(t,e,r){return"undefined"!=typeof BigInt64Array?(xn||(xn=new BigInt64Array(1),Fn=new Uint32Array(xn.buffer),xn[0]=BigInt(1),Ln=1===Fn[0]),xn[0]=t,new e(Fn[t=Ln?0:1],Fn[1-t])):(Sn||(bn=BigInt(Number.MIN_SAFE_INTEGER),Tn=BigInt(Number.MAX_SAFE_INTEGER),kn=BigInt(4294967295),Sn=BigInt(32)),t>=bn&&t<=Tn?r(Number(t)):(t=BigInt.asUintN(64,t),new e(Number(t&kn),Number(t>>Sn))))}function Cn(t,e,r){for(;r>0||e>127;)t.h.push(127&e|128),e=(e>>>7|r<<25)>>>0,r>>>=7;t.h.push(e)}function On(t,e){t.h.push(e>>>0&255),t.h.push(e>>>8&255),t.h.push(e>>>16&255),t.h.push(e>>>24&255)}function Pn(t,e){for(;e>127;)t.h.push(127&e|128),e>>>=7;t.h.push(e)}function Nn(t,e){if(e>=0)Pn(t,e);else{for(let r=0;r<9;r++)t.h.push(127&e|128),e>>=7;t.h.push(1)}}var Dn=class{constructor(){this.h=[]}length(){return this.h.length}end(){var t=this.h;return this.h=[],t}};function Mn(t,e){Cn(this,t,e)}function $n(t,e){var r=e>>31;Cn(this,(t<<1^r)>>>0,e=((e<<1|t>>>31)^r)>>>0)}function Un(t,e){0!==e.length&&(t.i.push(e),t.j+=e.length)}function Bn(t,e,r){Pn(t.h,8*e+r)}function jn(t,e){return Bn(t,e,2),e=t.h.end(),Un(t,e),e.push(t.j),e}function Gn(t,e){var r=e.pop();for(r=t.j+t.h.length()-r;r>127;)e.push(127&r|128),r>>>=7,t.j++;e.push(r),t.j++}function Hn(t,e,r){if(null!=r)switch(Bn(t,e,0),typeof r){case"number":Lt(r,Mn,t.h);break;case"bigint":e=Rn(r,In,wn),Cn(t.h,e.j,e.h);break;default:e=r?/^-?\d+$/.test(r)?Dt(r,vn):null:An||=new In(0,0),Cn(t.h,e.j,e.h)}}function Vn(t,e,r){Bn(t,e,2),Pn(t.h,r.length),Un(t,t.h.end()),Un(t,r)}function Wn(t,e,r,n){null!=r&&(e=jn(t,e),n(r,t),Gn(t,e))}var Kn=class{constructor(){this.i=[],this.j=0,this.h=new Dn}};function Xn(){var t=class{constructor(){throw Error()}};return Object.setPrototypeOf(t,t.prototype),t}var zn=Xn(),Yn=Xn(),qn=Xn(),Jn=Xn(),Zn=Xn(),Qn=Xn(),ti=Xn(),ei=Xn(),ri=Xn(),ni=Xn(),ii=Xn(),si=Xn();function oi(t,e,r){var n=t.B;H&&H in n&&(n=n[H])&&delete n[e.h],n=dt(0|t.B[J]),e.j?e.o(t,e.j,e.h,r,n):e.o(t,e.h,r,n)}var ai=class{constructor(t,e){this.B=He(t,e,void 0,2048)}toJSON(){return je(this)}v(){var t=Ia,e=this.B,r=t.h,n=H;return M&&n&&null!=e[n]?.[r]&&N(V,3),e=dt(0|this.B[J]),t.j?t.i(this,t.j,t.h,e):t.i(this,t.h,t.defaultValue,e)}};ai.prototype[z]=it,ai.prototype.toString=function(){return this.B.toString()};var hi=class{constructor(t,e,r){this.h=t,this.j=e,t=zn,this.i=!!t&&r===t||!1}};function ui(t,e){return new hi(t,e,zn)}function ci(t,e,r,n,i){Wn(t,r,Ai(e,n),i)}var li,di,fi=ui(function(t,e,r,n,i){return 2===t.j&&(cn(t,wr(e,n,r),i),!0)},ci),pi=ui(function(t,e,r,n,i){return 2===t.j&&(cn(t,wr(e,n,r),i),!0)},ci),mi=Symbol(),gi=Symbol(),vi=Symbol(),_i=Symbol(),yi=Symbol();function Ei(t,e,r,n){var i=n[t];if(i)return i;(i={}).Ca=n,i.ba=function(t){switch(typeof t){case"boolean":return Pe||=[0,void 0,!0];case"number":return t>0?void 0:0===t?Ne||=[0,void 0]:[-t,void 0];case"string":return[0,t];case"object":return t}}(n[0]);var s=n[1],o=1;s&&s.constructor===Object&&(i.extensions=s,"function"==typeof(s=n[++o])&&s.length>0&&(i.va=!0,li??=s,di??=n[o+1],s=n[o+=2]));for(var a={};s&&Array.isArray(s)&&s.length&&"number"==typeof s[0]&&s[0]>0;){for(var h=0;h<s.length;h++)a[s[h]]=s;s=n[++o]}for(h=1;void 0!==s;){let t;"number"==typeof s&&(h+=s,s=n[++o]);var u=void 0;if(s instanceof hi?t=s:(t=fi,o--),t?.i){s=n[++o],u=n;var c=o;"function"==typeof s&&(s=s(),u[c]=s),u=s}for(c=h+1,"number"==typeof(s=n[++o])&&s<0&&(c-=s,s=n[++o]);h<c;h++){let n=a[h];u?r(i,h,t,u,n):e(i,h,t,n)}}return n[t]=i}function wi(t){return Array.isArray(t)?t[0]instanceof hi?t:[pi,t]:[t,void 0]}function Ai(t,e){return t instanceof ai?t.B:Array.isArray(t)?Ge(t,e):void 0}function bi(t,e,r,n){var i=r.h;t[e]=n?(t,e,r)=>i(t,e,r,n):i}function Ti(t,e,r,n,i){var s,o,a=r.h;t[e]=(t,e,r)=>a(t,e,r,o||=Ei(gi,bi,Ti,n).ba,s||=ki(n),i)}function ki(t){var e=t[vi];if(null!=e)return e;var r=Ei(gi,bi,Ti,t);return e=r.va?(t,e)=>li(t,e,r):(t,e)=>{t:{un();try{for(;an(e)&&4!=e.j;){let h=e.i,u=r[h];if(null==u){let t=r.extensions;if(t){let e=t[h];if(e){let t=Li(e);null!=t&&(u=r[h]=t)}}}if(null==u||!u(e,t,h)){var n=e;let r=n.o;if(hn(n),n.ua)var i=void 0;else{let t=n.h.h-r;n.h.h=r,i=tn(n.h,t)}n=void 0;var s=t,o=h,a=i;a&&((n=s[H]??(s[H]=new De))[o]??(n[o]=[])).push(a)}}let u=Re(t);u&&(u.h=r.Ca[yi]);var h=!0;break t}catch(t){if(t instanceof RangeError)throw new SyntaxError;throw t}finally{nn>0&&nn--}h=void 0}return h},t[vi]=e,t[yi]=Si.bind(t),e}function Si(t,e,r,n){var i=this[gi],s=this[vi],o=Ge(void 0,i.ba),a=Re(t);if(a){var h=!1,u=i.extensions;if(u){if(i=(e,r,i)=>{if(0!==i.length)if(u[r])for(let t of i){e=sn(t);try{h=!0,s(o,e)}finally{on(e)}}else n?.(t,r,i)},null==e)Ce(a,i);else if(null!=a){let t=a[e];t&&i(a,e,t)}if(h){let n=0|t[J];if(2&n&&2048&n&&!r?.Qa)throw Error();let i=dt(n),s=(e,s)=>{if(null!=ir(t,e,i)){if(1===r?.Pa)return;throw Error()}null!=s&&(n=or(t,n,e,s,i)),delete a[e]};null==e?ct(o,0|o[J],(t,e)=>{s(t,e)}):s(e,ir(o,e,i))}}}}function Li(t){var e=(t=wi(t))[0].h;if(t=t[1]){let r=ki(t),n=Ei(gi,bi,Ti,t).ba;return(t,i,s)=>e(t,i,s,n,r)}return e}function xi(t,e,r){t[e]=r.j}function Fi(t,e,r,n){var i,s,o=r.j;t[e]=(t,e,r)=>o(t,e,r,s||=Ei(mi,xi,Fi,n).ba,i||=Ii(n))}function Ii(t){var e=t[_i];if(!e){let r=Ei(mi,xi,Fi,t);e=(t,e)=>Ri(t,e,r),t[_i]=e}return e}function Ri(t,e,r){ct(t,0|t[J],(t,n)=>{if(null!=n){var i=function(t,e){var r=t[e];if(r)return r;if((r=t.extensions)&&(r=r[e])){var n=(r=wi(r))[0].j;if(r=r[1]){let e=Ii(r),i=Ei(mi,xi,Fi,r).ba;r=t.va?di(i,e):(t,r,s)=>n(t,r,s,i,e)}else r=n;return t[e]=r}}(r,t);i?i(e,n,t):t<500||N(K,3)}}),(t=Re(t))&&Ce(t,(t,r,n)=>{for(Un(e,e.h.end()),t=0;t<n.length;t++)Un(e,L(n[t])||new Uint8Array(0))})}var Ci=_t(0);function Oi(t,e,r){if(Array.isArray(e)){var n=0|e[J];if(4&n)return e;for(var i=0,s=0;i<e.length;i++){let r=t(e[i]);null!=r&&(e[s++]=r)}return s<i&&(e.length=s),t=1|n,r&&(t=-1537&t|4),t!==n&&tt(e,t),r&&2&t&&Object.freeze(e),e}}var Pi=(t,e)=>{var r=new Kn;Ri(t.B,r,Ei(mi,xi,Fi,e)),Un(r,r.h.end()),t=new Uint8Array(r.j);var n=(e=r.i).length,i=0;for(let r=0;r<n;r++){let n=e[r];t.set(n,i),i+=n.length}return r.i=[t],t};function Ni(t,e,r){return new hi(t,e,r)}function Di(t,e,r){return new hi(t,e,r)}function Mi(t,e,r){or(t,0|t[J],e,r,dt(0|t[J]))}var $i=ui(function(t,e,r,n,i){if(2!==t.j)return!1;if(t=$t(t=cn(t,Ge([void 0,void 0],n),i)),i=dt(n=0|e[J]),2&n)throw Error();var s=ir(e,r,i);if(s instanceof Le)2&s.N?((s=s.da()).push(t),or(e,n,r,s,i)):s.Ka(t);else if(Array.isArray(s)){var o=0|s[J];8192&o||tt(s,o|=8192),2&o&&or(e,n,r,s=pr(s),i),s.push(t)}else or(e,n,r,rt([t]),i);return!0},function(t,e,r,n,i){if(e instanceof Le)e.forEach((e,s)=>{Wn(t,r,Ge([s,e],n),i)});else if(Array.isArray(e)){for(let s=0;s<e.length;s++){let o=e[s];Array.isArray(o)&&Wn(t,r,Ge(o,n),i)}rt(e)}});function Ui(t,e,r){null!=(e=Xt(e))&&(Bn(t,r,5),On(t.h,xt(e)))}function Bi(t,e,r){null!=(e=de(e))&&Hn(t,r,e)}function ji(t,e,r){null!=(e=Zt(e))&&null!=e&&(Bn(t,r,0),Nn(t.h,e))}function Gi(t,e,r){null!=(e=null==e||"boolean"==typeof e?e:"number"==typeof e?!!e:void 0)&&(Bn(t,r,0),t.h.h.push(e?1:0))}function Hi(t,e,r){null!=(e=ge(e))&&Vn(t,r,c(e))}function Vi(t,e,r,n,i){Wn(t,r,Ai(e,n),i)}function Wi(t,e,r){null!=(e=fe(e))&&Vn(t,r,Gr(e,!0).buffer)}function Ki(t,e,r){null!=(e=Qt(e))&&null!=e&&(Bn(t,r,0),Pn(t.h,e))}function Xi(t,e,r){null!=(e=Zt(e))&&(e=parseInt(e,10),Bn(t,r,0),Nn(t.h,e))}function zi(t,e,r){return(5===t.j||2===t.j)&&(e=gr(e,0|e[J],r),2==t.j?fn(t,qr,e):e.push(qr(t.h)),!0)}function Yi(t,e,r){return 0===t.j&&(Mi(e,r,zr(t.h)),!0)}function qi(t,e,r){return(0===t.j||2===t.j)&&(e=gr(e,0|e[J],r),2==t.j?fn(t,Wr,e):e.push(Wr(t.h)),!0)}function Ji(t,e,r){return 2===t.j&&(Mi(e,r,(t=dn(t))===I()?void 0:t),!0)}var Zi=Ni(function(t,e,r){if(1!==t.j)return!1;var n=t.h;t=Yr(n);var i=Yr(n);n=2*(i>>31)+1;var s=i>>>20&2047;return t=4294967296*(1048575&i)+t,Mi(e,r,2047==s?t?NaN:n*(1/0):0==s?5e-324*n*t:n*Math.pow(2,s-1075)*(t+4503599627370496)),!0},function(t,e,r){null!=(e=Xt(e))&&(Bn(t,r,1),t=t.h,(r=kt||=new DataView(new ArrayBuffer(8))).setFloat64(0,+e,!0),e=r.getUint32(0,!0),r=r.getUint32(4,!0),On(t,e),On(t,r))},ni),Qi=Ni(function(t,e,r){return 5===t.j&&(Mi(e,r,qr(t.h)),!0)},Ui,ri),ts=Di(zi,function(t,e,r){if(null!=(e=Oi(Xt,e,!0)))for(let o=0;o<e.length;o++){var n=t,i=r,s=e[o];null!=s&&(Bn(n,i,5),On(n.h,xt(s)))}},ri),es=Di(zi,function(t,e,r){if(null!=(e=Oi(Xt,e,!0))&&e.length)for(Bn(t,r,2),Pn(t.h,4*e.length),r=0;r<e.length;r++)On(t.h,xt(e[r]))},ri),rs=Ni(function(t,e,r){return 5===t.j&&(Mi(e,r,0===(t=qr(t.h))?void 0:t),!0)},Ui,ri),ns=Ni(function(t,e,r){return Yi(t,e,r)},Bi,Qn),is=Ni(function(t,e,r){return Yi(t,e,r)},Bi,Qn),ss=Di(function(t,e,r){return 0!==t.j&&2!==t.j?t=!1:(e=gr(e,0|e[J],r),2==t.j?fn(t,zr,e):e.push(zr(t.h)),t=!0),t},function(t,e,r){if(null!=(e=Oi(de,e,!1)))for(let n=0;n<e.length;n++)Hn(t,r,e[n])},Qn),os=Ni(function(t,e,r){return 0!==t.j?e=!1:(Mi(e,r,(t=zr(t.h))===Ci?void 0:t),e=!0),e},Bi,Qn),as=Ni(function(t,e,r){return 0!==t.j?t=!1:(Mi(e,r,Hr(t.h,It)),t=!0),t},function(t,e,r){if(e=function(t){if(null==t)return t;var e=typeof t;if("bigint"===e)return _t(jt(64,t));if(qt(t)){if("string"===e)return ce(t);if("number"===e)return se(t)}}(e),null!=e&&null!=e)switch(Bn(t,r,0),typeof e){case"number":Lt(e,Mn,t.h);break;case"bigint":r=Rn(e,En,_n),Cn(t.h,r.j,r.h);break;default:r=e?/^\d+$/.test(e)?Dt(e,gn):null:yn||=new En(0,0),Cn(t.h,r.j,r.h)}},ti),hs=Ni(function(t,e,r){return 0===t.j&&(Mi(e,r,Wr(t.h)),!0)},ji,Jn),us=Di(qi,function(t,e,r){if(null!=(e=Oi(Zt,e,!0)))for(let o=0;o<e.length;o++){var n=t,i=r,s=e[o];null!=s&&(Bn(n,i,0),Nn(n.h,s))}},Jn),cs=Di(qi,function(t,e,r){if(null!=(e=Oi(Zt,e,!0))&&e.length){r=jn(t,r);for(let r=0;r<e.length;r++)Nn(t.h,e[r]);Gn(t,r)}},Jn),ls=Ni(function(t,e,r){return 0===t.j&&(Mi(e,r,0===(t=Wr(t.h))?void 0:t),!0)},ji,Jn),ds=Ni(function(t,e,r){return 0===t.j&&(Mi(e,r,Vr(t.h)),!0)},Gi,Yn),fs=Ni(function(t,e,r){return 0===t.j&&(Mi(e,r,!1===(t=Vr(t.h))?void 0:t),!0)},Gi,Yn),ps=Di(function(t,e,r){return 2===t.j&&(t=ln(t),gr(e,0|e[J],r).push(t),!0)},function(t,e,r){if(null!=(e=Oi(ge,e,!0)))for(let o=0;o<e.length;o++){var n=t,i=r,s=e[o];null!=s&&Vn(n,i,c(s))}},qn),ms=Ni(function(t,e,r){return 2===t.j&&(Mi(e,r,""===(t=ln(t))?void 0:t),!0)},Hi,qn),gs=Ni(function(t,e,r){return 2===t.j&&(Mi(e,r,ln(t)),!0)},Hi,qn),vs=function(t,e,r=zn){return new hi(t,e,r)}(function(t,e,r,n,i){return 2===t.j&&(n=Ge(void 0,n),gr(e,0|e[J],r).push(n),cn(t,n,i),!0)},function(t,e,r,n,i){if(Array.isArray(e)){for(let s=0;s<e.length;s++)Vi(t,e[s],r,n,i);1&(t=0|e[J])||tt(e,1|t)}}),_s=ui(function(t,e,r,n,i,s){if(2!==t.j)return!1;var o=0|e[J];return yr(e,o,s,r,dt(o)),cn(t,e=wr(e,n,r),i),!0},Vi),ys=Ni(function(t,e,r){return 2===t.j&&(Mi(e,r,dn(t)),!0)},Wi,ii),Es=Di(function(t,e,r){return 2===t.j&&(t=dn(t),gr(e,0|e[J],r).push(t),!0)},function(t,e,r){if(null!=(e=Oi(fe,e,!1)))for(let o=0;o<e.length;o++){var n=t,i=r,s=e[o];null!=s&&Vn(n,i,Gr(s,!0).buffer)}},ii),ws=Ni(function(t,e,r){return 0===t.j&&(Mi(e,r,Xr(t.h)),!0)},Ki,Zn),As=Di(function(t,e,r){return(0===t.j||2===t.j)&&(e=gr(e,0|e[J],r),2==t.j?fn(t,Xr,e):e.push(Xr(t.h)),!0)},function(t,e,r){if(null!=(e=Oi(Qt,e,!0)))for(let o=0;o<e.length;o++){var n=t,i=r,s=e[o];null!=s&&(Bn(n,i,0),Pn(n.h,s))}},Zn),bs=Ni(function(t,e,r){return 0===t.j&&(Mi(e,r,0===(t=Xr(t.h))?void 0:t),!0)},Ki,Zn),Ts=Ni(function(t,e,r){return 0===t.j&&(Mi(e,r,Wr(t.h)),!0)},Xi,si),ks=Ni(function(t,e,r){return 0===t.j&&(Mi(e,r,0===(t=Wr(t.h))?void 0:t),!0)},Xi,si),Ss=Ni(function(t,e,r){return 0!==t.j?t=!1:(Mi(e,r,function(t){return Hr(t,(t,e)=>{var r=-(1&t);return Ct(t=(t>>>1|e<<31)^r,e>>>1^r)})}(t.h)),t=!0),t},function(t,e,r){if(null!=(e=de(e))&&null!=e)switch(Bn(t,r,0),typeof e){case"number":var n=e;r=n<0,n=((n=2*Math.abs(n))-(e=n>>>0))/4294967296>>>0,r&&(0==e?0==n?n=e=4294967295:(n--,e=4294967295):e--),Cn(t.h,e,n);break;case"bigint":r=e<<BigInt(1)^e>>BigInt(63),Cn(t.h,Number(BigInt.asUintN(32,r)),Number(BigInt.asUintN(32,r>>BigInt(32))));break;default:Dt(e,$n,t.h)}},ei);class Ls{constructor(t,e){this.h=t,this.j=e,this.i=br,this.o=Lr,this.defaultValue=void 0}register(){p(this)}}function xs(t,e){return new Ls(t,e)}function Fs(t,e){return(r,n)=>{t:{let s={oa:!0};n&&Object.assign(s,n),r=sn(r,void 0,void 0,s);try{let n=new t,s=n.B;ki(e)(s,r);var i=n;break t}catch(t){if(t instanceof RangeError)throw new SyntaxError;throw t}finally{on(r)}i=void 0}return i}}function Is(t){return e=>Pi(e,t)}function Rs(t){return function(){return Pi(this,t)}}var Cs=[0,ys,Es,ds,gs],Os=[0,ms,[0,ks,[0,os,ls],ks,-1,[0,Ts],ks,-1],Ni(Ji,Wi,ii)];var Ps,Ns=class extends ai{constructor(t){super(t)}},Ds=[0,ms,Ni(Ji,function(t,e,r){if(null!=e){if(e instanceof ai){let n=e.Ra;return void(n?(e=n(e),null!=e&&Vn(t,r,Gr(e,!0).buffer)):N(K,3))}if(Array.isArray(e))return void N(K,3)}Wi(t,e,r)},ii)],Ms=[0,1,[0,12,hs,10,ds],[0,7,[0,hs,-1]]],$s=globalThis.trustedTypes;var Us=class{constructor(t){this.h=t}toString(){return this.h+""}};function Bs(t){var e;return void 0===Ps&&(Ps=function(){var t=null;if(!$s)return t;try{let e=t=>t;t=$s.createPolicy("goog#html",{createHTML:e,createScript:e,createScriptURL:e})}catch(t){}return t}()),t=(e=Ps)?e.createScriptURL(t):t,new Us(t)}function js(t,...e){if(0===e.length)return Bs(t[0]);var r=t[0];for(let n=0;n<e.length;n++)r+=encodeURIComponent(e[n])+t[n+1];return Bs(r)}var Gs=[0,hs,Ts,ds,-1,cs,Ts,-1,ds,-1],Hs=[0,Ts,-1,ds],Vs=class extends ai{constructor(t){super(t)}},Ws=[0,ds,gs,ds,Ts,-1,Di(function(t,e,r){return(0===t.j||2===t.j)&&(e=gr(e,0|e[J],r),2==t.j?fn(t,Jr,e):e.push(Wr(t.h)),!0)},function(t,e,r){if(null!=(e=Oi(Zt,e,!0))&&e.length){r=jn(t,r);for(let r=0;r<e.length;r++)Nn(t.h,e[r]);Gn(t,r)}},si),gs,-1,[0,ds,-1],Ts,ds,-1,Hs],Ks=class extends ai{constructor(t){super(t)}},Xs=class extends ai{constructor(t){super(t)}},zs=class extends ai{constructor(t){super(t)}h(){return ar(this,9)}},Ys=[0,3,ds,-1,2,[0,[2],hs,_s,[0,ws]],[0,Ts,ds,Ts,ds,Ts,4,[0,ds,gs,-1,ds,hs,-1,ds],Ts,ds,-4,Ts,ps,ds,ps,ds,-1,hs,ds,-3,[0,ds,hs],[0,gs,hs,-1],[0,ds],[0,ds,-1],[0,ds,hs,-1]],[0,[3,4],gs,-1,_s,[0,hs,Ts],_s,[0,Ts,-2]],[0],gs,ds],qs=[0,gs,-2],Js=class extends ai{constructor(t){super(t)}},Zs=[0],Qs=class extends ai{constructor(t){super(t)}},to=[0,hs,ds,1,ds,-4],eo=class extends ai{constructor(t){super(t,2)}},ro={};ro[336783863]=[0,gs,ds,-1,hs,[0,[1,2,3,4,5,6,7,8,9],_s,Zs,_s,Ws,_s,qs,_s,to,_s,Gs,_s,[0,gs,-2],_s,[0,gs,Ts],_s,Ys,_s,Hs],[0,gs],ds,[0,[1,3],[2,4],_s,[0,cs],-1,_s,[0,ps],-1,vs,[0,gs,-1]],gs];var no=[0,os,-1,fs,-3,os,cs,ms,ls,os,-1,fs,ls,fs,-2,ms];function io(t,e){Br(t,3,e)}function so(t,e){Br(t,4,e)}var oo=class extends ai{constructor(t){super(t,500)}C(t){return Lr(this,0,7,t)}},ao=[-1,{}],ho=[0,gs,1,ao],uo=[0,gs,ps,ao];function co(t,e){Rr(t,1,oo,e)}function lo(t,e){Br(t,10,e)}function fo(t,e){Br(t,15,e)}var po=class extends ai{constructor(t){super(t,500)}C(t){return Lr(this,0,1001,t)}},mo=[-500,vs,[-500,ms,-1,ps,-3,[-2,ro,ds],vs,Ds,ls,-1,ho,uo,vs,[0,ms,fs],ms,no,ls,ps,987,ps],4,vs,[-500,gs,-1,[-1,{}],998,gs],vs,[-500,gs,ps,-1,[-2,{},ds],997,ps,-1],ls,vs,[-500,gs,ps,ao,998,ps],ps,ls,ho,uo,vs,[0,ms,-1,ao],ps,-2,no,ms,-1,fs,[0,fs,bs],978,ao,vs,Ds];po.prototype.h=Rs(mo);var go=Fs(po,mo),vo=class extends ai{constructor(t){super(t)}},_o=class extends ai{constructor(t){super(t)}h(){return kr(this,vo,1)}},yo=[0,vs,[0,hs,Qi,gs,-1]],Eo=Fs(_o,yo),wo=class extends ai{constructor(t){super(t)}},Ao=class extends ai{constructor(t){super(t)}},bo=class extends ai{constructor(t){super(t)}i(){return br(this,wo,2)}h(){return kr(this,Ao,5)}},To=Fs(class extends ai{constructor(t){super(t)}},[0,ps,cs,es,[0,Ts,[0,hs,-3],[0,Qi,-3],[0,hs,-1,[0,vs,[0,hs,-2]]],vs,[0,Qi,-1,gs,Qi]],gs,-1,is,vs,[0,hs,Qi],ps,is]),ko=class extends ai{constructor(t){super(t)}},So=Fs(class extends ai{constructor(t){super(t)}},[0,vs,[0,Qi,-4]]),Lo=class extends ai{constructor(t){super(t)}},xo=Fs(class extends ai{constructor(t){super(t)}},[0,vs,[0,Qi,-4]]),Fo=class extends ai{constructor(t){super(t)}},Io=[0,hs,-1,es,Ts],Ro=class extends ai{constructor(t){super(t)}};Ro.prototype.h=Rs([0,Qi,-4,is]);var Co=class extends ai{constructor(t){super(t)}},Oo=Fs(class extends ai{constructor(t){super(t)}},[0,vs,[0,1,hs,gs,yo],is]),Po=class extends ai{constructor(t){super(t)}},No=class extends ai{constructor(t){super(t)}h(){var t=nr(this,1,void 0,fr);return null==t?I():t}},Do=class extends ai{constructor(t){super(t)}},Mo=[1,2],$o=Fs(class extends ai{constructor(t){super(t)}},[0,vs,[0,Mo,_s,[0,es],_s,[0,ys],hs,gs],is]),Uo=class extends ai{constructor(t){super(t)}},Bo=[0,gs,hs,Qi,ps,-1],jo=class extends ai{constructor(t){super(t)}},Go=[0,ds,-1],Ho=class extends ai{constructor(t){super(t)}h(){return hr(this,2,Vo)}i(){return Pr(this,zs,6,Vo)}},Vo=[1,2,3,4,5,6],Wo=class extends ai{constructor(t){super(t)}h(){return null!=nr(this,1,void 0,fr)}i(){return null!=ge(nr(this,2))}},Ko=class extends ai{constructor(t){super(t)}},Xo=[0,ys,gs,[0,hs,is,-1],[0,as,is]],zo=[0,Xo,ds,[0,Vo,_s,to,_s,Ws,_s,Gs,_s,Zs,_s,qs,_s,Ys],Ts],Yo=Is(zo),qo=class extends ai{constructor(t){super(t)}},Jo=[0,zo,Qi,-1,hs],Zo=xs(502141897,qo);ro[502141897]=Jo;var Qo=Fs(class extends ai{constructor(t){super(t)}},[0,[0,Ts,-1,ts,As],Io]),ta=class extends ai{constructor(t){super(t)}},ea=class extends ai{constructor(t){super(t)}},ra=[0,zo,Qi,[0,zo],ds],na=xs(508968150,ea);ro[508968150]=[0,zo,Jo,ra,Qi,[0,[0,Xo]]],ro[508968149]=ra;var ia=class extends ai{constructor(t){super(t)}i(){return br(this,Uo,2)}h(){sr(this,2)}},sa=[0,zo,Bo];ro[478825465]=sa;var oa=class extends ai{constructor(t){super(t)}},aa=class extends ai{constructor(t){super(t)}},ha=class extends ai{constructor(t){super(t)}},ua=class extends ai{constructor(t){super(t)}},ca=class extends ai{constructor(t){super(t)}},la=[0,zo,[0,zo],sa,-1],da=[0,zo,Qi,hs],fa=[0,zo,Qi],pa=[0,zo,da,fa,Qi],ma=xs(479097054,ca);ro[479097054]=[0,zo,pa,la],ro[463370452]=la,ro[464864288]=da;var ga=xs(462713202,ua);ro[462713202]=pa,ro[474472470]=fa;var va=class extends ai{constructor(t){super(t)}},_a=class extends ai{constructor(t){super(t)}},ya=class extends ai{constructor(t){super(t)}},Ea=class extends ai{constructor(t){super(t)}},wa=[0,zo,Qi,-1,hs],Aa=[0,zo,Qi,ds];Ea.prototype.h=Rs([0,zo,fa,[0,zo],Jo,ra,wa,Aa]);var ba=class extends ai{constructor(t){super(t)}},Ta=xs(456383383,ba);ro[456383383]=[0,zo,Bo];var ka=class extends ai{constructor(t){super(t)}},Sa=xs(476348187,ka);ro[476348187]=[0,zo,Go];var La=class extends ai{constructor(t){super(t)}},xa=class extends ai{constructor(t){super(t)}},Fa=[0,Ts,-1],Ia=xs(458105876,class extends ai{constructor(t){super(t)}h(){var t=this.B,e=0|t[J],r=ot(this,e);return t=function(t,e,r,n){var i=xa;!n&&Je(t)&&(r=0|(e=t.B)[J]);var s=ir(e,2);if(t=!1,null==s){if(n)return Ie();s=[]}else if(s.constructor===Le){if(!(2&s.N)||n)return s;s=s.da()}else Array.isArray(s)?t=!!(2&s[J]):s=[];if(n){if(!s.length)return Ie();t||(t=!0,et(s))}else t&&(t=!1,rt(s),s=pr(s));return!t&&32&r&&Q(s,32),r=or(e,r,2,n=new Le(s,i,_e,void 0)),t||Qe(e,r),n}(this,t,e,r),!r&&xa&&(t.Da=!0),t}});ro[458105876]=[0,Fa,$i,[!0,is,[0,gs,-1,ps]],[0,cs,ds,Ts],ds];var Ra=class extends ai{constructor(t){super(t)}},Ca=xs(458105758,Ra);ro[458105758]=[0,zo,gs,Fa];var Oa=class extends ai{constructor(t){super(t)}},Pa=class extends ai{constructor(t){super(t)}},Na=class extends ai{constructor(t){super(t)}},Da=Is([0,vs,[0,ks,vs,[0,rs,-1],fs]]),Ma=class extends ai{constructor(t){super(t)}},$a=xs(443442058,Ma);ro[443442058]=[0,zo,gs,hs,Qi,ps,-1,ds,Qi],ro[514774813]=wa;var Ua=class extends ai{constructor(t){super(t)}},Ba=xs(516587230,Ua);function ja(t,e){return e=e?ze(e):new Uo,void 0!==t.displayNamesLocale?sr(e,1,me(t.displayNamesLocale)):void 0===t.displayNamesLocale&&sr(e,1),void 0!==t.maxResults?Nr(e,2,t.maxResults):"maxResults"in t&&sr(e,2),void 0!==t.scoreThreshold?Mr(e,3,t.scoreThreshold):"scoreThreshold"in t&&sr(e,3),void 0!==t.categoryAllowlist?Ur(e,4,t.categoryAllowlist):"categoryAllowlist"in t&&sr(e,4),void 0!==t.categoryDenylist?Ur(e,5,t.categoryDenylist):"categoryDenylist"in t&&sr(e,5),e}function Ga(t){var e=Number(t);return Number.isSafeInteger(e)?e:String(t)}function Ha(t,e=-1,r=""){return{categories:t.map(t=>({index:Cr(t,1)??0??-1,score:Or(t,2)??0,categoryName:ge(nr(t,3))??""??"",displayName:ge(nr(t,4))??""??""})),headIndex:e,headName:r}}function Va(t){var e={classifications:kr(t,Co,1).map(t=>Ha(br(t,_o,4)?.h()??[],Cr(t,2)??0,ge(nr(t,3))??""))};return null!=function(t){return null==t?t:"bigint"==typeof t?(yt(t)?t=Number(t):(t=Bt(64,t),t=yt(t)?Number(t):String(t)),t):qt(t)?"number"==typeof t?ie(t):he(t):void 0}(nr(t,2,void 0,le))&&(e.timestampMs=Ga(nr(t,2,void 0,le)??er)),e}function Wa(t){var e=ur(t,3,Xt),r=ur(t,2,Zt),n=ur(t,1,ge),i=ur(t,9,ge),s={categories:[],keypoints:[]};for(let t=0;t<e.length;t++)s.categories.push({score:e[t],index:r[t]??-1,categoryName:n[t]??"",displayName:i[t]??""});if((e=br(t,bo,4)?.i())&&(s.boundingBox={originX:Cr(e,1,rr)??0,originY:Cr(e,2,rr)??0,width:Cr(e,3,rr)??0,height:Cr(e,4,rr)??0,angle:0}),br(t,bo,4)?.h().length)for(let e of br(t,bo,4).h())s.keypoints.push({x:nr(e,1,rr,Xt)??0,y:nr(e,2,rr,Xt)??0,score:nr(e,4,rr,Xt)??0,label:ge(nr(e,3,rr))??""});return s}function Ka(t){var e=[];for(let r of kr(t,Lo,1))t={x:Or(r,1)??0,y:Or(r,2)??0,z:Or(r,3)??0,visibility:Or(r,4)??0},null!=nr(r,5,void 0,Xt)&&(t.presence=Or(r,5)??0),e.push(t);return e}function Xa(t){var e=[];for(let r of kr(t,ko,1))t={x:Or(r,1)??0,y:Or(r,2)??0,z:Or(r,3)??0,visibility:Or(r,4)??0},null!=nr(r,5,void 0,Xt)&&(t.presence=Or(r,5)??0),e.push(t);return e}function za(t){return Array.from(t,t=>t>127?t-256:t)}function Ya(t,e){if(t.length!==e.length)throw Error(`Cannot compute cosine similarity between embeddings of different sizes (${t.length} vs. ${e.length}).`);var r=0,n=0,i=0;for(let s=0;s<t.length;s++)r+=t[s]*e[s],n+=t[s]*t[s],i+=e[s]*e[s];if(n<=0||i<=0)throw Error("Cannot compute cosine similarity on embedding with 0 norm.");return r/Math.sqrt(n*i)}function qa(t){!t.h&&t.j.length>0&&(t.h=!0,t.j.shift()())}ro[516587230]=[0,zo,wa,Aa,Qi],ro[518928384]=Aa;var Ja=class{constructor(){this.h=!1,this.j=[]}};function Za(t,e,r){r=`wasm${r?"_module":""}_internal`;var n="https://www.gstatic.com/mediapipe/tasks-{task}/1.5.0".replace("{task}",t),i=null==e;return e=i?n:e,Promise.resolve({wasmLoaderPath:`${e}/${t}_${r}.js`,wasmBinaryPath:`${e}/${t}_${r}.wasm`,...i?{crossOriginStorage:"*"}:{}})}function Qa(t,e=!1){return Za("vision",t,e)}var th=class{};async function eh(t,e,r){if(void 0!==e)t={O:t,value:e};else{if("object"==typeof t&&null!==t&&"wasmLoaderPath"in t&&"wasmBinaryPath"in t)throw Error("Missing required argument after WasmFileset.");t={value:t}}var{O:n,value:i}=t;return{O:n??await r(),value:i}}function rh(t){return sr(new nh,1,Jt(t))}th.forMaskTracker=function(t,e=!1){return Za("mask_tracker",t??js``,e)},th.forVisionTasks=Qa,th.forTextTasks=function(t,e=!1){return Za("text",t,e)},th.forRetrievalTasks=function(t,e=!1){return Za("retrieval",t,e)},th.forDecisionTasks=function(t,e=!1){return Za("decision",t,e)},th.forAudioTasks=function(t,e=!1){return Za("audio",t,e)};var nh=class extends ai{constructor(t){super(t)}},ih=class extends ai{constructor(t){super(t)}},sh=[0,Ts,2,as,-2,is,vs,[0,Ts,is]],oh=class extends ai{constructor(t){super(t)}},ah=class extends ai{constructor(t){super(t)}};function hh(t,e){return sr(t,1,Jt(e))}function uh(t,e){return sr(t,2,Jt(e))}var ch=class extends ai{constructor(t){super(t)}},lh=[3,4,5,6,7],dh=class extends ai{constructor(t){super(t)}},fh=class extends ai{constructor(t){super(t)}};fh.prototype.h=Rs([0,[0,Ts,gs,-3,Ts],[0,lh,Ts,-1,_s,[0,Ts,gs,as],_s,sh,_s,[0,1,sh],_s,[0,Ts],_s,[0,Ts,gs,as]]]);var ph=class{constructor(){this.h="undefined"!=typeof AbortController}async send(t,e,r){var n=!!t.keepalive&&function(t){return t?"string"==typeof t?(new TextEncoder).encode(t).length:t.byteLength:0}(t.body)<=61440,i=this.h&&!n?new AbortController:void 0,s=i&&t.na>0?setTimeout(()=>{i.abort()},t.na):void 0;try{let s=await fetch(t.url,{method:t.Ja,headers:{...t.Ia},...t.body&&{body:t.body},...t.withCredentials&&{credentials:"include"},...n&&{keepalive:!0},signal:t.na&&i?i.signal:null});s.ok?e?.(await s.text()):r?.(s.status)}catch(t){if("AbortError"===t?.name)r?.(408);else r?.(0)}finally{clearTimeout(s)}}};var mh=class extends ai{constructor(t){super(t,38)}},gh=[-4,{},Ms,Ts,Os],vh=[0,gs,Ts,1,gs,-1,Ts,1,Ts,1,is],_h=[0,Ts,gs,-2],yh=[0,gs,Ts],Eh=[0,gs,Ts],wh=[0,ds,-3],Ah=[0,Ts,gs,-1,is,hs,-1,gs,-5,vs,[0,gs,-4],-1,ds,[0,ds,-3],Ts];var bh=class extends ai{constructor(t){super(t,19)}},Th=Is([-19,{},[0,Ts,1,[0,gs,-6,is,hs,gs,-1,is],1,[0,gs,1,gs,-5],gs,-1,[0,Ts,gs,-8],[0,gs,-3],[0,gs,Ts,gs,-2],[0,gs,-1,Ts,gs,-1,Ts,gs,-1,[0,vs,[0,gs,-1],ds,gs,-5],[0,Ts,ds,hs,-2]],is,[0,gs,-3,is,hs,gs,-1],[0,Ts,gs,-1],[0,gs,-9],[0,gs,-6,Ts,gs,1,gs,ds,Ts,-1,ds,gs,-2,Ts,gs,Ts,gs,hs,-1],1,[0,Ts],1,[0,gs,-4],1,vh,[0,[1,2,3,4,5,6],_s,vh,_s,yh,_s,Eh,_s,[0,Ts],_s,Ah,_s,_h],yh,Eh,Ah,[0,[0,Ts,gs,-1,is,hs,-1,gs,-4,vs,[0,gs,-4],-1,1,wh],[0,Ts,gs,-1,is,hs,-1,gs,-4,wh]],_h,[0,gs,[0,hs,-3,Ts],Ts,-2,[0,hs,-1],ds],4,[0,gs,Ts,gs,-1,is,Ts,gs,-1,Ts,hs,-1]],Ts,vs,[-38,{},ns,gs,vs,[0,gs,-1],ys,1,ys,[0,ps,-1,us,ss,-1],gs,[0,hs,gs,-1],ds,hs,is,gs,-1,Ss,Cs,ns,ys,Ts,us,is,-1,[0,Ts,-1],gs,ds,gs,cs,gs,-1,Zi,1,Zi,gh,ds,[0,Ts,[0,Qi,hs,-2],[0,Qi]],[0,Ts,is],gs],ns,Es,gs,-1,ns,Ts,-1,[0,ds,-1,Ts,ds],[0,is,-1,gs],[0,ns,ds,is],is,1,ws,1,gh]),kh=class{constructor(t){this.j=[],this.o=new ph,this.i=t??"",this.h=setInterval(()=>{this.flush()},6e4)}close(){void 0!==this.h&&(clearInterval(this.h),this.h=void 0),this.flush()}flush(t,e){if(this.error)e?.("net-send-failed");else if(0===this.j.length)t?.();else{var r=this.j;this.j=[],r=function(t){var e=new bh;return Fr(e=sr(e,2,Jt(1786)),3,t)}(r),r=Th(r),this.o.send({url:"https://odml.pa.googleapis.com/v1/log",Ja:"POST",na:1e4,body:r,Ma:2,Ia:{"Content-Type":"application/x-protobuf","x-goog-api-key":this.i},withCredentials:!1},()=>{t?.()},t=>{this.error=Error(`Logging failed with HTTP error: ${t}`),this.j=[],void 0!==this.h&&(clearInterval(this.h),this.h=void 0),e?.("net-send-failed",t)})}}};class Sh{constructor(){this.Z=this.T=this.Y=this.S=this.W=this.X=this.V=0}}function Lh(t,e){var r=new fh;r=Lr(r,0,1,t.A),r=Lr(r,0,2,e),e=sr(e=new mh,6,ht(r=r.h(),!1)),(t=t.m).error||t.j.push(e)}function xh(t,e){var r={V:e.V-t.i.V,X:e.X-t.i.X,W:e.W-t.i.W,S:e.S-t.i.S,Y:e.Y-t.i.Y,T:e.T,Z:e.Z},n=uh(hh(new ch,t.D),1);r=Fh(t,r),Lh(t,n=xr(n,4,lh,r)),t.i=e}function Fh(t,e){var r=new ih;return t=sr(r,1,Jt(t.F)),t=Dr(t=sr(t,7,ee(e.S)),5,e.T),t=Dr(t,6,e.Z),e.W>0&&Dr(t,4,e.Y/e.W),0!==e.V&&(r=sr(r=rh(3),2,ee(e.V)),Rr(t,8,nh,r)),0!==e.X&&(e=sr(r=rh(4),2,ee(e.X)),Rr(t,8,nh,e)),t}var Ih=class{constructor(t,e,r){this.u=performance.now(),this.o=performance.now(),this.j=new Map,this.v=0,this.h=new Sh,this.i=new Sh,this.m=new kh(r),this.D=function(t){switch(t){case"AudioClassifier":return 4;case"AudioEmbedder":return 5;case"TextClassifier":return 6;case"TextEmbedder":return 7;case"GestureRecognizer":return 8;case"HandDetector":return 9;case"HandLandmarker":return 10;case"ImageClassifier":return 11;case"ImageEmbedder":return 12;case"ImageSegmenter":return 13;case"ObjectDetector":return 14;case"FaceDetector":return 15;case"FaceLandmarker":return 16;case"InteractiveSegmenter":return 18;case"HolisticLandmarker":return 20;case"LlmInference":return 21;case"LanguageDetector":return 22;case"PoseLandmarker":return 23;case"UniversalEmbedder":return 28;case"SemanticRetriever":return 29;case"DecisionMaker":return 30;case"TextSummarizer":return 26;case"TextProofreader":return 27;case"AudioTranscriber":return 31;case"TextToSpeech":return 32;case"AudioDictation":return 33;case"MaskTracker":return 35;default:return 0}}(t),this.F=function(t){switch(t){case"IMAGE":return 11;case"VIDEO":return 12;case"LIVE_STREAM":return 13;case"AUDIO_CLIPS":return 14;case"AUDIO_STREAM":return 15;default:return 10}}(e),t=new dh,"undefined"==typeof navigator?e=0:(e=navigator.userAgent,e=/Android/i.test(e)?1:/iPhone|iPad|iPod/i.test(e)?2:/Windows/i.test(e)?5:/Macintosh/i.test(e)?4:/Linux/i.test(e)?3:0),t=sr(t,1,Jt(e)),t=sr(t,2,me("")),t=sr(t,3,me("")),t=sr(t,4,me("1.5.0")),t=sr(t,5,me("")),this.A=sr(t,6,Jt(function(){var t=globalThis.__HOST_ENVIRONMENT__;if("string"==typeof t)switch(t){case"ANDROID":return 1;case"IOS":return 2;case"PYTHON":return 3;case"WEB":break;case"FLUTTER":return 5;case"FLUTTER_WEB":return 6;default:return 0}return 4}()))}ja(){var t=new ah;t=Dr(t=sr(t,1,Jt(this.F)),3,performance.now()-this.u),Lh(this,t=xr(uh(hh(new ch,this.D),0),3,lh,t)),this.o=performance.now()}ka(t){++this.h.V,this.j.set(t,performance.now())}la(t){++this.h.X,this.j.set(t,performance.now())}ma(t){var e=this.j.get(t);if(void 0!==e&&(this.j.delete(t),t=performance.now()-e,++this.h.W,this.h.Y+=t,this.h.T=Math.max(this.h.T,t),this.v=Math.max(this.v,t),performance.now()>this.o+3e4)){for(let[r,n]of this.j.entries())t=r,n<e&&(this.h.S++,this.j.delete(t));e={...this.h,Z:performance.now()-this.o},this.h.T=0,this.o=performance.now(),xh(this,e)}}ia(){var t={...this.h,S:this.h.S+this.j.size,T:this.v,Z:performance.now()-this.u};xh(this,t);var e=new oh;e=Lr(e,0,2,t=Fh(this,t)),Lh(this,e=xr(t=uh(hh(new ch,this.D),2),5,lh,e))}close(){var t=this.m;"function"==typeof t.close?t.close():t.flush()}};function Rh(t,e,r){return new Ih(t,e,r)}function Ch(){try{let t=globalThis.navigator?.crossOriginStorage;if(t&&"function"==typeof t.getFileHandle)return t}catch{}}function Oh(t){if("object"==typeof t&&null!==t&&"name"in t&&"string"==typeof(t=t.name))return t}function Ph(t){if(t.buffer instanceof ArrayBuffer&&0===t.byteOffset&&t.byteLength===t.buffer.byteLength)return t.buffer;var e=new Uint8Array(t.byteLength);return e.set(t),e.buffer}async function Nh(t,e){var r=await fetch(t);if(!r.ok)throw Error(`${e} ${t} (${r.status})`);return new Uint8Array(await r.arrayBuffer())}async function Dh(t,e,r,n,i){if(t=await async function(t,e,r,n){try{var i=await t.getFileHandle({algorithm:"SHA-256",value:r},"same-site"===n?{create:!0}:Array.isArray(n)?{create:!0,origins:[...n]}:{create:!0,origins:n})}catch(n){if("TypeError"===(t=Oh(n))||"SyntaxError"===t)throw n;return void("QuotaExceededError"!==t&&console.warn(`Cross-Origin Storage write could not start for ${e} (sha256: ${r}); continuing without verification:`,n))}if(i&&"function"==typeof i.createWritable)try{return await i.createWritable()}catch(t){"QuotaExceededError"!==Oh(t)&&console.warn(`Cross-Origin Storage write could not start for ${e} (sha256: ${r}); continuing without verification:`,t)}}(t,e,r,n)){n=!1;try{await t.write(Ph(i)),n=!0,await t.close()}catch(s){if(n||"function"!=typeof t.abort||await t.abort(s).catch(()=>{}),"DataError"===(i=Oh(s)))throw Error(`SHA-256 mismatch for ${e}: downloaded bytes did not match expected hash ${r}.`);"QuotaExceededError"!==i&&console.warn(`Cross-Origin Storage write failed for ${e} (sha256: ${r}); continuing without verification:`,s)}}}async function Mh(t,e,r,n="Failed to fetch:"){e=e.toLowerCase();var i=Ch();if(!i)return Nh(t,n);var s=await async function(t,e){try{var r=await t.getFileHandle({algorithm:"SHA-256",value:e})}catch(r){if("NotFoundError"===(t=Oh(r)))return{status:"miss"};if("TypeError"===t||"SyntaxError"===t)throw r;return"SecurityError"===t||"NotAllowedError"===t||console.warn(`Cross-Origin Storage lookup failed for sha256 ${e}; falling back to network:`,r),{status:"unavailable"}}if(!r||"function"!=typeof r.getFile)return{status:"unavailable"};try{return{status:"hit",file:await r.getFile()}}catch(r){return"NotFoundError"===(t=Oh(r))?{status:"miss"}:("SecurityError"===t||"NotAllowedError"===t||console.warn(`Cross-Origin Storage lookup failed for sha256 ${e}; falling back to network:`,r),{status:"unavailable"})}}(i,e);return"unavailable"===s.status?Nh(t,n):"hit"===s.status?new Uint8Array(await s.file.arrayBuffer()):(n=await Nh(t,n),await Dh(i,t,e,r,n),n)}function $h(){var t=navigator;return"undefined"!=typeof OffscreenCanvas&&(!function(t=navigator){return(t=t.userAgent).includes("Safari")&&!t.includes("Chrome")}(t)||!!((t=t.userAgent.match(/Version\/([\d]+).*Safari/))&&t.length>=1&&Number(t[1])>=17))}async function Uh(t){if("function"!=typeof importScripts){let e=document.createElement("script");return e.src=t.toString(),e.crossOrigin="anonymous",new Promise((t,r)=>{e.addEventListener("load",()=>{t()},!1),e.addEventListener("error",t=>{r(t)},!1),document.body.appendChild(e)})}try{importScripts(t.toString())}catch(e){if(!(e instanceof TypeError))throw e;{let e=self.import;e?await e(t.toString()):await(import(t.toString()))}}}function Bh(t){return void 0!==t.videoWidth?[t.videoWidth,t.videoHeight]:void 0!==t.naturalWidth?[t.naturalWidth,t.naturalHeight]:void 0!==t.displayWidth?[t.displayWidth,t.displayHeight]:[t.width,t.height]}function jh(t,e,r){t.o||console.error("No wasm multistream support detected: ensure dependency inclusion of :gl_graph_runner_internal_multi_input target"),r(e=t.l.stringToNewUTF8(e)),t.l._free(e)}function Gh(t,e,r){if(!t.l.canvas)throw Error("No OpenGL canvas configured.");if(r?t.l._bindTextureToStream(r):t.l._bindTextureToCanvas(),!(r=t.l.canvas.getContext("webgl2")||t.l.canvas.getContext("webgl")))throw Error("Failed to obtain WebGL context from the provided canvas. `getContext()` should only be invoked with `webgl` or `webgl2`.");t.l.gpuOriginForWebTexturesIsBottomLeft&&r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!0),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,e),t.l.gpuOriginForWebTexturesIsBottomLeft&&r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1);var[n,i]=Bh(e);return!t.i||n===t.l.canvas.width&&i===t.l.canvas.height||(t.l.canvas.width=n,t.l.canvas.height=i),[n,i]}function Hh(t,e,r){t.o||console.error("No wasm multistream support detected: ensure dependency inclusion of :gl_graph_runner_internal_multi_input target");var n=new Uint32Array(e.length);for(let r=0;r<e.length;r++)n[r]=t.l.stringToNewUTF8(e[r]);e=t.l._malloc(4*n.length),t.l.HEAPU32.set(n,e>>2),r(e);for(let e of n)t.l._free(e);t.l._free(e)}function Vh(t,e,r){t.l.simpleListeners=t.l.simpleListeners||{},t.l.simpleListeners[e]=r}function Wh(t,e,r){var n=[];t.l.simpleListeners=t.l.simpleListeners||{},t.l.simpleListeners[e]=(t,e,i)=>{e?(r(n,i),n=[]):n.push(t)}}var Kh=class{constructor(t,e){this.i=!0,this.l=t,this.h=null,this.j=0,this.o="function"==typeof this.l._addIntToInputStream,void 0!==e?this.l.canvas=e:$h()?this.l.canvas=new OffscreenCanvas(1,1):(console.warn("OffscreenCanvas not supported and GraphRunner constructor glCanvas parameter is undefined. Creating backup canvas."),this.l.canvas=document.createElement("canvas"))}async initializeGraph(t){var e=await(await fetch(t)).arrayBuffer();t=!(t.endsWith(".pbtxt")||t.endsWith(".textproto")),this.setGraph(new Uint8Array(e),t)}setGraphFromString(t){this.setGraph((new TextEncoder).encode(t),!1)}setGraph(t,e){var r=t.length,n=this.l._malloc(r);this.l.HEAPU8.set(t,n),e?this.l._changeBinaryGraph(r,n):this.l._changeTextGraph(r,n),this.l._free(n)}configureAudio(t,e,r,n,i){this.l._configureAudio||console.warn('Attempting to use configureAudio without support for input audio. Is build dep ":gl_graph_runner_audio" missing?'),jh(this,n||"input_audio",n=>{jh(this,i=i||"audio_header",i=>{this.l._configureAudio(n,i,t,e??0,r)})})}setAutoResizeCanvas(t){this.i=t}setAutoRenderToScreen(t){this.l._setAutoRenderToScreen(t)}setGpuBufferVerticalFlip(t){this.l.gpuOriginForWebTexturesIsBottomLeft=t}ga(t){Vh(this,"__graph_config__",e=>{t(e)}),jh(this,"__graph_config__",t=>{this.l._getGraphConfig(t,void 0)}),delete this.l.simpleListeners.__graph_config__}attachErrorListener(t){this.l.errorListener=t}attachEmptyPacketListener(t,e){this.l.emptyPacketListeners=this.l.emptyPacketListeners||{},this.l.emptyPacketListeners[t]=e}addAudioToStream(t,e,r){this.addAudioToStreamWithShape(t,0,0,e,r)}addAudioToStreamWithShape(t,e,r,n,i){var s=4*t.length;this.j!==s&&(this.h&&this.l._free(this.h),this.h=this.l._malloc(s),this.j=s),this.l.HEAPF32.set(t,this.h/4),jh(this,n,t=>{this.l._addAudioToInputStream(this.h,e,r,t,i)})}addGpuBufferToStream(t,e,r){jh(this,e,e=>{var[n,i]=Gh(this,t,e);this.l._addBoundTextureToStream(e,n,i,r)})}addBoolToStream(t,e,r){jh(this,e,e=>{this.l._addBoolToInputStream(t,e,r)})}addDoubleToStream(t,e,r){jh(this,e,e=>{this.l._addDoubleToInputStream(t,e,r)})}addFloatToStream(t,e,r){jh(this,e,e=>{this.l._addFloatToInputStream(t,e,r)})}addIntToStream(t,e,r){jh(this,e,e=>{this.l._addIntToInputStream(t,e,r)})}addUintToStream(t,e,r){jh(this,e,e=>{this.l._addUintToInputStream(t,e,r)})}addStringToStream(t,e,r){jh(this,e,e=>{jh(this,t,t=>{this.l._addStringToInputStream(t,e,r)})})}addStringRecordToStream(t,e,r){jh(this,e,e=>{Hh(this,Object.keys(t),n=>{Hh(this,Object.values(t),i=>{this.l._addFlatHashMapToInputStream(n,i,Object.keys(t).length,e,r)})})})}addProtoToStream(t,e,r,n){jh(this,r,r=>{jh(this,e,e=>{var i=this.l._malloc(t.length);this.l.HEAPU8.set(t,i),this.l._addProtoToInputStream(i,t.length,e,r,n),this.l._free(i)})})}addEmptyPacketToStream(t,e){jh(this,t,t=>{this.l._addEmptyPacketToInputStream(t,e)})}addBoolVectorToStream(t,e,r){jh(this,e,e=>{var n=this.l._allocateBoolVector(t.length);if(!n)throw Error("Unable to allocate new bool vector on heap.");for(let e of t)this.l._addBoolVectorEntry(n,e);this.l._addBoolVectorToInputStream(n,e,r)})}addDoubleVectorToStream(t,e,r){jh(this,e,e=>{var n=this.l._allocateDoubleVector(t.length);if(!n)throw Error("Unable to allocate new double vector on heap.");for(let e of t)this.l._addDoubleVectorEntry(n,e);this.l._addDoubleVectorToInputStream(n,e,r)})}addFloatVectorToStream(t,e,r){jh(this,e,e=>{var n=this.l._allocateFloatVector(t.length);if(!n)throw Error("Unable to allocate new float vector on heap.");for(let e of t)this.l._addFloatVectorEntry(n,e);this.l._addFloatVectorToInputStream(n,e,r)})}addIntVectorToStream(t,e,r){jh(this,e,e=>{var n=this.l._allocateIntVector(t.length);if(!n)throw Error("Unable to allocate new int vector on heap.");for(let e of t)this.l._addIntVectorEntry(n,e);this.l._addIntVectorToInputStream(n,e,r)})}addUintVectorToStream(t,e,r){jh(this,e,e=>{var n=this.l._allocateUintVector(t.length);if(!n)throw Error("Unable to allocate new unsigned int vector on heap.");for(let e of t)this.l._addUintVectorEntry(n,e);this.l._addUintVectorToInputStream(n,e,r)})}addStringVectorToStream(t,e,r){jh(this,e,e=>{var n=this.l._allocateStringVector(t.length);if(!n)throw Error("Unable to allocate new string vector on heap.");for(let e of t)jh(this,e,t=>{this.l._addStringVectorEntry(n,t)});this.l._addStringVectorToInputStream(n,e,r)})}addBoolToInputSidePacket(t,e){jh(this,e,e=>{this.l._addBoolToInputSidePacket(t,e)})}addDoubleToInputSidePacket(t,e){jh(this,e,e=>{this.l._addDoubleToInputSidePacket(t,e)})}addFloatToInputSidePacket(t,e){jh(this,e,e=>{this.l._addFloatToInputSidePacket(t,e)})}addIntToInputSidePacket(t,e){jh(this,e,e=>{this.l._addIntToInputSidePacket(t,e)})}addUintToInputSidePacket(t,e){jh(this,e,e=>{this.l._addUintToInputSidePacket(t,e)})}addStringToInputSidePacket(t,e){jh(this,e,e=>{jh(this,t,t=>{this.l._addStringToInputSidePacket(t,e)})})}addProtoToInputSidePacket(t,e,r){jh(this,r,r=>{jh(this,e,e=>{var n=this.l._malloc(t.length);this.l.HEAPU8.set(t,n),this.l._addProtoToInputSidePacket(n,t.length,e,r),this.l._free(n)})})}addBoolVectorToInputSidePacket(t,e){jh(this,e,e=>{var r=this.l._allocateBoolVector(t.length);if(!r)throw Error("Unable to allocate new bool vector on heap.");for(let e of t)this.l._addBoolVectorEntry(r,e);this.l._addBoolVectorToInputSidePacket(r,e)})}addDoubleVectorToInputSidePacket(t,e){jh(this,e,e=>{var r=this.l._allocateDoubleVector(t.length);if(!r)throw Error("Unable to allocate new double vector on heap.");for(let e of t)this.l._addDoubleVectorEntry(r,e);this.l._addDoubleVectorToInputSidePacket(r,e)})}addFloatVectorToInputSidePacket(t,e){jh(this,e,e=>{var r=this.l._allocateFloatVector(t.length);if(!r)throw Error("Unable to allocate new float vector on heap.");for(let e of t)this.l._addFloatVectorEntry(r,e);this.l._addFloatVectorToInputSidePacket(r,e)})}addIntVectorToInputSidePacket(t,e){jh(this,e,e=>{var r=this.l._allocateIntVector(t.length);if(!r)throw Error("Unable to allocate new int vector on heap.");for(let e of t)this.l._addIntVectorEntry(r,e);this.l._addIntVectorToInputSidePacket(r,e)})}addUintVectorToInputSidePacket(t,e){jh(this,e,e=>{var r=this.l._allocateUintVector(t.length);if(!r)throw Error("Unable to allocate new unsigned int vector on heap.");for(let e of t)this.l._addUintVectorEntry(r,e);this.l._addUintVectorToInputSidePacket(r,e)})}addStringVectorToInputSidePacket(t,e){jh(this,e,e=>{var r=this.l._allocateStringVector(t.length);if(!r)throw Error("Unable to allocate new string vector on heap.");for(let e of t)jh(this,e,t=>{this.l._addStringVectorEntry(r,t)});this.l._addStringVectorToInputSidePacket(r,e)})}attachBoolListener(t,e){Vh(this,t,e),jh(this,t,t=>{this.l._attachBoolListener(t)})}attachBoolVectorListener(t,e){Wh(this,t,e),jh(this,t,t=>{this.l._attachBoolVectorListener(t)})}attachIntListener(t,e){Vh(this,t,e),jh(this,t,t=>{this.l._attachIntListener(t)})}attachIntVectorListener(t,e){Wh(this,t,e),jh(this,t,t=>{this.l._attachIntVectorListener(t)})}attachUintListener(t,e){Vh(this,t,e),jh(this,t,t=>{this.l._attachUintListener(t)})}attachUintVectorListener(t,e){Wh(this,t,e),jh(this,t,t=>{this.l._attachUintVectorListener(t)})}attachDoubleListener(t,e){Vh(this,t,e),jh(this,t,t=>{this.l._attachDoubleListener(t)})}attachDoubleVectorListener(t,e){Wh(this,t,e),jh(this,t,t=>{this.l._attachDoubleVectorListener(t)})}attachFloatListener(t,e){Vh(this,t,e),jh(this,t,t=>{this.l._attachFloatListener(t)})}attachFloatVectorListener(t,e){Wh(this,t,e),jh(this,t,t=>{this.l._attachFloatVectorListener(t)})}attachStringListener(t,e){Vh(this,t,e),jh(this,t,t=>{this.l._attachStringListener(t)})}attachStringVectorListener(t,e){Wh(this,t,e),jh(this,t,t=>{this.l._attachStringVectorListener(t)})}attachProtoListener(t,e,r){Vh(this,t,e),jh(this,t,t=>{this.l._attachProtoListener(t,r||!1)})}attachProtoVectorListener(t,e,r){Wh(this,t,e),jh(this,t,t=>{this.l._attachProtoVectorListener(t,r||!1)})}attachAudioListener(t,e,r){this.l._attachAudioListener||console.warn('Attempting to use attachAudioListener without support for output audio. Is build dep ":gl_graph_runner_audio_out" missing?'),Vh(this,t,(t,r)=>{t=new Float32Array(t.buffer,t.byteOffset,t.length/4),e(t,r)}),jh(this,t,t=>{this.l._attachAudioListener(t,r||!1)})}finishProcessing(){this.l._waitUntilIdle()}closeGraph(){this.l._closeGraph(),this.l.simpleListeners=void 0,this.l.emptyPacketListeners=void 0}},Xh=async(t,e,r,n,i)=>{if(e&&await Uh(e),!self.ModuleFactory)throw Error("ModuleFactory not set.");var s,o=!1,a=!1;try{let t=self.ModuleFactory.wasmHash;if(r&&(await Uh(r),!self.ModuleFactory))throw Error("ModuleFactory not set.");let n=self.ModuleFactory;var h=self.Module;if(a=!0,self.ModuleFactory=void 0,o=!0,i&&void 0!==i.crossOriginStorage&&!1!==i.crossOriginStorage&&!i.instantiateWasm&&!h?.instantiateWasm){let r=i,n="function"==typeof r.locateFile?t=>r.locateFile(t):void 0;(s=await async function(t){var e=!1===t.scope?void 0:t.scope;if(void 0!==e&&Ch()){if(t.wasmHash){var r=function(t,e){var r=t?.split(/[?#]/)[0],n=r?.slice(r.lastIndexOf("/")+1),i=n&&/\.m?js$/.test(n)?n.replace(/\.m?js$/,".wasm"):"module.wasm";return e?e(i):t&&void 0!==r?(t=t.slice(r.length),n&&/\.m?js$/.test(n)?`${r.replace(/\.m?js$/,".wasm")}${t}`:`${r.slice(0,r.lastIndexOf("/")+1)}${i}${t}`):i}(t.La,t.locateFile);t=await Mh(r,t.wasmHash,e,"Failed to fetch Wasm binary:");var n,i=await WebAssembly.compile(Ph(t)),s=!1;return(t=new Promise((t,e)=>{n=e})).catch(()=>{}),{instantiateWasm:(t,e)=>{var r=i;return s||!r||(async()=>{try{let n=await WebAssembly.instantiate(r,t);s||e(n,r)}catch(t){s||n?.(t)}finally{i=n=void 0}})(),{}},Ea:t,cancel(){s=!0,i=n=void 0}}}console.warn("crossOriginStorage is enabled for Wasm fileset, but the Wasm loader script does not carry an embedded wasmHash. Loading Wasm without Cross-Origin Storage.")}}({scope:i.crossOriginStorage,wasmHash:t,La:e?.toString(),locateFile:n}))&&(i={...r,...n?{locateFile:n}:{},instantiateWasm:s.instantiateWasm})}h&&i&&(h.locateFile=i.locateFile,i.mainScriptUrlOrBlob&&(h.mainScriptUrlOrBlob=i.mainScriptUrlOrBlob),i.instantiateWasm&&(h.instantiateWasm=i.instantiateWasm));let c=n(h??i);var u=s?await Promise.race([c,s.Ea]):await c}finally{s?.cancel(),o||(self.ModuleFactory=void 0),(!a||void 0!==h&&self.Module===h)&&(self.Module=void 0)}return new t(u,n)};function zh(t){return class extends t{get ra(){return this.l}ha(){if("function"==typeof this.ra._mediapipeLoggerGetEncodedApiKey){let t=this.ra._mediapipeLoggerGetEncodedApiKey();return this.ra._decodeBase64(t)}}}}function Yh(t){return class extends t{Ha(){this.l._registerModelResourcesGraphService()}}}var qh=zh(Yh(Kh)),Jh=class extends qh{};async function Zh(t,e,r,n){return function(t,e){e=e.runningMode??"";var r=t.h.ha();t.j=Rh(t.D(),e,r)}(t=await Xh(t,r.wasmLoaderPath,r.assetLoaderPath,e,{locateFile:t=>t.endsWith(".wasm")?r.wasmBinaryPath.toString():r.assetBinaryPath&&t.endsWith(".data")?r.assetBinaryPath.toString():t,...void 0!==r.crossOriginStorage?{crossOriginStorage:r.crossOriginStorage}:{}}),n),await t.C(n),t}async function Qh(t,e,r,n){return Zh(t,e,r,n)}function tu(t,e,r){try{t.h.l.FS_unlink(`/${r}`)}catch{}t.h.l.FS_createDataFile("/",r,e,!0,!1,!0),eu(t,`/${r}`)}function eu(t,e){var r=br(t.baseOptions,Wo,1)||new Wo;"string"==typeof e?(sr(r,2,me(e)),sr(r,1)):e instanceof Uint8Array&&(sr(r,1,ht(e,!1)),sr(r,2)),Lr(t.baseOptions,0,1,r)}function ru(t){try{let e=t.K.length;if(1===e)throw Error(t.K[0].message);if(e>1)throw Error("Encountered multiple errors: "+t.K.map(t=>t.message).join(", "))}finally{t.K=[]}}function nu(t,e){t.H=Math.max(t.H,e)}function iu(t,e){t.F=new oo,$r(t.F,2,"PassThroughCalculator"),io(t.F,"free_memory"),so(t.F,"free_memory_unused_out"),lo(e,"free_memory"),co(e,t.F)}function su(t,e){io(t.F,e),so(t.F,e+"_unused_out")}function ou(t){t.h.addBoolToStream(!0,"free_memory",t.H)}var au=class{constructor(t){this.h=t,this.K=[],this.H=0,this.h.setAutoRenderToScreen(!1)}v(t,e=!0,r=!1,n=!1){if(t.baseOptions?.modelAssetBuffer&&t.baseOptions?.modelAssetPath)throw Error("Cannot set both baseOptions.modelAssetPath and baseOptions.modelAssetBuffer");var i=t.baseOptions?function(t){var e=!1===t.crossOriginStorage?void 0:t.crossOriginStorage;if(void 0!==t.modelAssetSha256){if("string"!=typeof t.modelAssetSha256||0===t.modelAssetSha256.length)throw Error("baseOptions.modelAssetSha256 must be a non-empty string.");var r=t.modelAssetSha256.toLowerCase()}var n=!!t.modelAssetPath;if(t=!!t.modelAssetBuffer,void 0!==r&&!n)throw Error("baseOptions.modelAssetSha256 can only be set together with baseOptions.modelAssetPath.");if(void 0!==e){if(t)throw Error("baseOptions.crossOriginStorage cannot be used with baseOptions.modelAssetBuffer.");if(!n)throw Error("baseOptions.crossOriginStorage requires baseOptions.modelAssetPath and baseOptions.modelAssetSha256.");if(void 0===r)throw Error("baseOptions.crossOriginStorage with baseOptions.modelAssetPath requires baseOptions.modelAssetSha256.")}return{wa:r,scope:e}}(t.baseOptions):{};if(e){let e=t.baseOptions||{};if(!(br(this.baseOptions,Wo,1)?.h()||br(this.baseOptions,Wo,1)?.i()||t.baseOptions?.modelAssetBuffer||t.baseOptions?.modelAssetPath))throw Error("Either baseOptions.modelAssetPath or baseOptions.modelAssetBuffer must be set");!function(t,e,r=!1){var n=br(t.baseOptions,Ho,3);if(!n){var i=n=new Ho,s=new Js;xr(i,4,Vo,s)}"delegate"in e&&("GPU"===e.delegate?(e=n,i=new Vs,xr(e,2,Vo,i)):(e=n,i=new Js,xr(e,4,Vo,i))),r&&(r=n.i(),e=n.h()||!0===r?.h(),r=new zs,e?Lr(r,0,9,e=new Xs):Lr(r,0,8,e=new Ks),xr(n,6,Vo,r)),Lr(t.baseOptions,0,3,n)}(this,e,n);let s=r?"model.litertlm":"model.dat";if(e.modelAssetPath)return void 0!==i.scope&&void 0!==i.wa?Mh(e.modelAssetPath.toString(),i.wa,i.scope).then(t=>{tu(this,t,s),this.o(),this.J()}):fetch(e.modelAssetPath.toString()).then(t=>{if(t.ok)return t.arrayBuffer();throw Error(`Failed to fetch model: ${e.modelAssetPath} (${t.status})`)}).then(t=>{tu(this,new Uint8Array(t),s),this.o(),this.J()});if(e.modelAssetBuffer instanceof Uint8Array)r?tu(this,e.modelAssetBuffer,s):eu(this,e.modelAssetBuffer);else if(e.modelAssetBuffer)return async function(t){for(var e=[],r=0;;){let{done:n,value:i}=await t.read();if(n)break;e.push(i),r+=i.length}if(0===e.length)return new Uint8Array(0);if(1===e.length)return e[0];t=new Uint8Array(r),r=0;for(let n of e)t.set(n,r),r+=n.length;return t}(e.modelAssetBuffer).then(t=>{r?tu(this,t,s):eu(this,t),this.o(),this.J()})}return this.o(),this.J(),Promise.resolve()}J(){}ga(){var t;if(this.h.ga(e=>{t=go(e)}),!t)throw Error("Failed to retrieve CalculatorGraphConfig");return t}setGraph(t,e){this.h.attachErrorListener((t,e)=>{this.K.push(Error(e))}),this.h.Ha(),this.h.setGraph(t,e),this.j?.ja(),this.F=void 0,this.H=0,ru(this)}finishProcessing(t){this.h.finishProcessing(),ru(this),this.j&&void 0!==t&&this.j.ma(t)}close(){this.F=void 0,this.j?.ia(),this.j?.close(),this.h.closeGraph()}};au.prototype.close=au.prototype.close;var hu=["shader-f16","subgroups"],uu=["maxBufferSize","maxStorageBufferBindingSize","maxStorageBuffersPerShaderStage","maxComputeWorkgroupStorageSize","maxTextureDimension2D"];async function cu(t){var e="undefined"!=typeof navigator?navigator.gpu:void 0;t=function(t){t=[t];var e=globalThis.Module;return"object"==typeof e&&null!=e&&t.push(e),t}(t);var r=t[0].preinitializedWebGPUDevice;if(!r){if(!e)return!1;try{let t=await e.requestAdapter({powerPreference:"high-performance"});if(!t||function(t){return!!t.isFallbackAdapter||(t=t.info,/swiftshader|llvmpipe|software|lavapipe/i.test(`${t?.vendor??""} ${t?.architecture??""} ${t?.description??""}`))}(t))return!1;e={};let n=t.limits;for(let t of uu){let r=n[t];"number"==typeof r&&(e[t]=r)}if(!(r=await t.requestDevice({requiredFeatures:hu.filter(e=>t.features.has(e)),requiredLimits:e})).adapterInfo&&t.info)try{Object.defineProperty(r,"adapterInfo",{value:t.info,writable:!0,configurable:!0})}catch{}}catch(t){return console.warn("WebGPU device initialization failed:",t),!1}}for(let e of t)e.preinitializedWebGPUDevice=r;return!0}function lu(t,e){if(!t)throw Error(`Unable to obtain required WebGL resource: ${e}`);return t}class du{constructor(t,e,r,n){this.h=t,this.j=e,this.o=r,this.i=n}bind(){this.h.bindVertexArray(this.j)}close(){this.h.deleteVertexArray(this.j),this.h.deleteBuffer(this.o),this.h.deleteBuffer(this.i)}}function fu(t,e,r){var n=t.h;if(r=lu(n.createShader(r),"Failed to create WebGL shader"),n.shaderSource(r,e),n.compileShader(r),!n.getShaderParameter(r,n.COMPILE_STATUS))throw Error(`Could not compile WebGL shader: ${n.getShaderInfoLog(r)}`);return n.attachShader(t.j,r),r}function pu(t,e){var r=t.h,n=lu(r.createVertexArray(),"Failed to create vertex array");r.bindVertexArray(n);var i=lu(r.createBuffer(),"Failed to create buffer");r.bindBuffer(r.ARRAY_BUFFER,i),r.enableVertexAttribArray(t.K),r.vertexAttribPointer(t.K,2,r.FLOAT,!1,0,0),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),r.STATIC_DRAW);var s=lu(r.createBuffer(),"Failed to create buffer");return r.bindBuffer(r.ARRAY_BUFFER,s),r.enableVertexAttribArray(t.J),r.vertexAttribPointer(t.J,2,r.FLOAT,!1,0,0),r.bufferData(r.ARRAY_BUFFER,new Float32Array(e?[0,1,0,0,1,0,1,1]:[0,0,0,1,1,1,1,0]),r.STATIC_DRAW),r.bindBuffer(r.ARRAY_BUFFER,null),r.bindVertexArray(null),new du(r,n,i,s)}function mu(t,e){if(t.h){if(e!==t.h)throw Error("Cannot change GL context once initialized")}else t.h=e}function gu(t,e,r,n){return mu(t,e),t.j||(t.o(),t.H()),r?(t.m||(t.m=pu(t,!0)),r=t.m):(t.F||(t.F=pu(t,!1)),r=t.F),e.useProgram(t.j),r.bind(),t.i(),t=n(),r.h.bindVertexArray(null),t}function vu(t,e,r){return mu(t,e),t=lu(e.createTexture(),"Failed to create texture"),e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,r??e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,r??e.LINEAR),e.bindTexture(e.TEXTURE_2D,null),t}function _u(t,e,r){mu(t,e),t.D||(t.D=lu(e.createFramebuffer(),"Failed to create framebuffe.")),e.bindFramebuffer(e.FRAMEBUFFER,t.D),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0)}function yu(t){t.h?.bindFramebuffer(t.h.FRAMEBUFFER,null)}var Eu=class{A(){return"\n  precision mediump float;\n  varying vec2 vTex;\n  uniform sampler2D inputTexture;\n  void main() {\n    gl_FragColor = texture2D(inputTexture, vTex);\n  }\n "}o(){var t=this.h;if(this.j=lu(t.createProgram(),"Failed to create WebGL program"),this.U=fu(this,"\n  attribute vec2 aVertex;\n  attribute vec2 aTex;\n  varying vec2 vTex;\n  void main(void) {\n    gl_Position = vec4(aVertex, 0.0, 1.0);\n    vTex = aTex;\n  }",t.VERTEX_SHADER),this.R=fu(this,this.A(),t.FRAGMENT_SHADER),t.linkProgram(this.j),!t.getProgramParameter(this.j,t.LINK_STATUS))throw Error(`Error during program linking: ${t.getProgramInfoLog(this.j)}`);this.K=t.getAttribLocation(this.j,"aVertex"),this.J=t.getAttribLocation(this.j,"aTex")}H(){}i(){}close(){if(this.j){let t=this.h;t.deleteProgram(this.j),t.deleteShader(this.U),t.deleteShader(this.R)}this.D&&this.h.deleteFramebuffer(this.D),this.F&&this.F.close(),this.m&&this.m.close()}};var wu=class extends Eu{A(){return"\n  precision mediump float;\n  uniform sampler2D backgroundTexture;\n  uniform sampler2D maskTexture;\n  uniform sampler2D colorMappingTexture;\n  varying vec2 vTex;\n  void main() {\n    vec4 backgroundColor = texture2D(backgroundTexture, vTex);\n    float category = texture2D(maskTexture, vTex).r;\n    vec4 categoryColor = texture2D(colorMappingTexture, vec2(category, 0.0));\n    gl_FragColor = mix(backgroundColor, categoryColor, categoryColor.a);\n  }\n "}H(){var t=this.h;t.activeTexture(t.TEXTURE1),this.u=vu(this,t,t.LINEAR),t.activeTexture(t.TEXTURE2),this.v=vu(this,t,t.NEAREST)}o(){super.o();var t=this.h;this.I=lu(t.getUniformLocation(this.j,"backgroundTexture"),"Uniform location"),this.M=lu(t.getUniformLocation(this.j,"colorMappingTexture"),"Uniform location"),this.L=lu(t.getUniformLocation(this.j,"maskTexture"),"Uniform location")}i(){super.i();var t=this.h;t.uniform1i(this.L,0),t.uniform1i(this.I,1),t.uniform1i(this.M,2)}close(){this.u&&this.h.deleteTexture(this.u),this.v&&this.h.deleteTexture(this.v),super.close()}},Au=class extends Eu{A(){return"\n  precision mediump float;\n  uniform sampler2D maskTexture;\n  uniform sampler2D defaultTexture;\n  uniform sampler2D overlayTexture;\n  varying vec2 vTex;\n  void main() {\n    float confidence = texture2D(maskTexture, vTex).r;\n    vec4 defaultColor = texture2D(defaultTexture, vTex);\n    vec4 overlayColor = texture2D(overlayTexture, vTex);\n    // Apply the alpha from the overlay and merge in the default color\n    overlayColor = mix(defaultColor, overlayColor, overlayColor.a);\n    gl_FragColor = mix(defaultColor, overlayColor, confidence);\n  }\n "}H(){var t=this.h;t.activeTexture(t.TEXTURE1),this.v=vu(this,t),t.activeTexture(t.TEXTURE2),this.u=vu(this,t)}o(){super.o();var t=this.h;this.L=lu(t.getUniformLocation(this.j,"defaultTexture"),"Uniform location"),this.I=lu(t.getUniformLocation(this.j,"overlayTexture"),"Uniform location"),this.G=lu(t.getUniformLocation(this.j,"maskTexture"),"Uniform location")}i(){super.i();var t=this.h;t.uniform1i(this.G,0),t.uniform1i(this.L,1),t.uniform1i(this.I,2)}close(){this.v&&this.h.deleteTexture(this.v),this.u&&this.h.deleteTexture(this.u),super.close()}};function bu(t,e){switch(e){case 0:return t.h.find(t=>t instanceof Uint8Array);case 1:return t.h.find(t=>t instanceof Float32Array);case 2:return t.h.find(t=>"undefined"!=typeof WebGLTexture&&t instanceof WebGLTexture);default:throw Error(`Type is not supported: ${e}`)}}function Tu(t){var e=bu(t,1);if(!e){if(e=bu(t,0))e=new Float32Array(e).map(t=>t/255);else{e=new Float32Array(t.width*t.height);let n=Su(t);var r=xu(t);if(_u(r,n,ku(t)),"iPad Simulator;iPhone Simulator;iPod Simulator;iPad;iPhone;iPod".split(";").includes(navigator.platform)||navigator.userAgent.includes("Mac")&&"document"in self&&"ontouchend"in self.document){r=new Float32Array(t.width*t.height*4),n.readPixels(0,0,t.width,t.height,n.RGBA,n.FLOAT,r);for(let t=0,n=0;t<e.length;++t,n+=4)e[t]=r[n]}else n.readPixels(0,0,t.width,t.height,n.RED,n.FLOAT,e)}t.h.push(e)}return e}function ku(t){var e=bu(t,2);if(!e){let r=Su(t);e=Fu(t);let n=Tu(t),i=Lu(t);r.texImage2D(r.TEXTURE_2D,0,i,t.width,t.height,0,r.RED,r.FLOAT,n),Iu(t)}return e}function Su(t){if(!t.canvas)throw Error("Conversion to different image formats require that a canvas is passed when initializing the image.");return t.i||(t.i=lu(t.canvas.getContext("webgl2"),"You cannot use a canvas that is already bound to a different type of rendering context.")),t.i}function Lu(t){if(t=Su(t),!Ru)if(t.getExtension("EXT_color_buffer_float")&&t.getExtension("OES_texture_float_linear")&&t.getExtension("EXT_float_blend"))Ru=t.R32F;else{if(!t.getExtension("EXT_color_buffer_half_float"))throw Error("GPU does not fully support 4-channel float32 or float16 formats");Ru=t.R16F}return Ru}function xu(t){return t.o||(t.o=new Eu),t.o}function Fu(t){var e=Su(t);e.viewport(0,0,t.width,t.height),e.activeTexture(e.TEXTURE0);var r=bu(t,2);return r||(r=vu(xu(t),e,t.v?e.LINEAR:e.NEAREST),t.h.push(r),t.m=!0),e.bindTexture(e.TEXTURE_2D,r),r}function Iu(t){t.i.bindTexture(t.i.TEXTURE_2D,null)}var Ru,Cu=class{constructor(t,e,r,n,i,s,o){this.h=t,this.v=e,this.m=r,this.canvas=n,this.o=i,this.width=s,this.height=o,this.m&&(0===--Ou&&console.error("You seem to be creating MPMask instances without invoking .close(). This leaks resources."))}J(){return!!bu(this,0)}H(){return!!bu(this,1)}D(){return!!bu(this,2)}A(){return(e=bu(t=this,0))||(e=Tu(t),e=new Uint8Array(e.map(t=>Math.round(255*t))),t.h.push(e)),e;var t,e}u(){return Tu(this)}j(){return ku(this)}F(){var t=[];for(let e of this.h){let r;if(e instanceof Uint8Array)r=new Uint8Array(e);else if(e instanceof Float32Array)r=new Float32Array(e);else{if(!(e instanceof WebGLTexture))throw Error(`Type is not supported: ${e}`);{let t=Su(this),e=xu(this);t.activeTexture(t.TEXTURE1),r=vu(e,t,this.v?t.LINEAR:t.NEAREST),t.bindTexture(t.TEXTURE_2D,r);let n=Lu(this);t.texImage2D(t.TEXTURE_2D,0,n,this.width,this.height,0,t.RED,t.FLOAT,null),t.bindTexture(t.TEXTURE_2D,null),_u(e,t,r),gu(e,t,!1,()=>{Fu(this),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.drawArrays(t.TRIANGLE_FAN,0,4),Iu(this)}),yu(e),Iu(this)}}t.push(r)}return new Cu(t,this.v,this.D(),this.canvas,this.o,this.width,this.height)}close(){this.m&&Su(this).deleteTexture(bu(this,2)),Ou=-1}};Cu.prototype.close=Cu.prototype.close,Cu.prototype.clone=Cu.prototype.F,Cu.prototype.getAsWebGLTexture=Cu.prototype.j,Cu.prototype.getAsFloat32Array=Cu.prototype.u,Cu.prototype.getAsUint8Array=Cu.prototype.A,Cu.prototype.hasWebGLTexture=Cu.prototype.D,Cu.prototype.hasFloat32Array=Cu.prototype.H,Cu.prototype.hasUint8Array=Cu.prototype.J;var Ou=250,Pu={color:"white",lineWidth:4,radius:6};function Nu(t){return{...Pu,fillColor:(t=t||{}).color,...t}}function Du(t,e){return t instanceof Function?t(e):t}function Mu(t,e,r){return Math.max(Math.min(e,r),Math.min(Math.max(e,r),t))}function $u(t){if(!t.i)throw Error("CPU rendering requested but CanvasRenderingContext2D not provided.");return t.i}function Uu(t){if(!t.v)throw Error("GPU rendering requested but WebGL2RenderingContext not provided.");return t.v}function Bu(t,e,r){if(e.D())r(e.j());else{let n=e.H()?e.u():e.A();t.o=t.o??new Eu;let i=Uu(t);r((t=new Cu([n],e.v,!1,i.canvas,t.o,e.width,e.height)).j()),t.close()}}function ju(t,e,r,n){var i=function(t){return t.h||(t.h=new wu),t.h}(t),s=Uu(t),o=Array.isArray(r)?new ImageData(new Uint8ClampedArray(r),1,1):r;gu(i,s,!0,()=>{!function(t,e,r,n){var i=t.h;if(i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,e),i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,t.u),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,r),t.G&&function(t,e){if(t!==e)return!1;t=t.entries(),e=e.entries();for(let[r,n]of t){t=r;let i=n,s=e.next();if(s.done)return!1;let[o,a]=s.value;if(t!==o||i[0]!==a[0]||i[1]!==a[1]||i[2]!==a[2]||i[3]!==a[3])return!1}return!!e.next().done}(t.G,n))i.activeTexture(i.TEXTURE2),i.bindTexture(i.TEXTURE_2D,t.v);else{t.G=n;let e=Array(1024).fill(0);n.forEach((t,r)=>{if(4!==t.length)throw Error(`Color at index ${r} is not a four-channel value.`);e[4*r]=t[0],e[4*r+1]=t[1],e[4*r+2]=t[2],e[4*r+3]=t[3]}),i.activeTexture(i.TEXTURE2),i.bindTexture(i.TEXTURE_2D,t.v),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,256,1,0,i.RGBA,i.UNSIGNED_BYTE,new Uint8Array(e))}}(i,e,o,n),s.clearColor(0,0,0,0),s.clear(s.COLOR_BUFFER_BIT),s.drawArrays(s.TRIANGLE_FAN,0,4);var t=i.h;t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,null),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,null),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,null)})}function Gu(t,e,r,n){var i=Uu(t),s=function(t){return t.j||(t.j=new Au),t.j}(t),o=Array.isArray(r)?new ImageData(new Uint8ClampedArray(r),1,1):r,a=Array.isArray(n)?new ImageData(new Uint8ClampedArray(n),1,1):n;gu(s,i,!0,()=>{var t=s.h;t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,e),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,s.v),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,o),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,s.u),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,a),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.drawArrays(i.TRIANGLE_FAN,0,4),i.bindTexture(i.TEXTURE_2D,null),(t=s.h).activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,null),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,null),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,null)})}var Hu=class{constructor(t,e){"undefined"!=typeof CanvasRenderingContext2D&&t instanceof CanvasRenderingContext2D||t instanceof OffscreenCanvasRenderingContext2D?(this.i=t,this.v=e):this.v=t}A(t,e){if(t){var r=$u(this);e=Nu(e),r.save();var n=r.canvas,i=0;for(let s of t)r.fillStyle=Du(e.fillColor,{index:i,from:s}),r.strokeStyle=Du(e.color,{index:i,from:s}),r.lineWidth=Du(e.lineWidth,{index:i,from:s}),(t=new Path2D).arc(s.x*n.width,s.y*n.height,Du(e.radius,{index:i,from:s}),0,2*Math.PI),r.fill(t),r.stroke(t),++i;r.restore()}}u(t,e,r){if(t&&e){var n=$u(this);r=Nu(r),n.save();var i=n.canvas,s=0;for(let o of e){n.beginPath(),e=t[o.start];let a=t[o.end];e&&a&&(n.strokeStyle=Du(r.color,{index:s,from:e,to:a}),n.lineWidth=Du(r.lineWidth,{index:s,from:e,to:a}),n.moveTo(e.x*i.width,e.y*i.height),n.lineTo(a.x*i.width,a.y*i.height)),++s,n.stroke()}n.restore()}}D(t,e){var r=$u(this);e=Nu(e),r.save(),r.beginPath(),r.lineWidth=Du(e.lineWidth,{}),r.strokeStyle=Du(e.color,{}),r.fillStyle=Du(e.fillColor,{}),r.moveTo(t.originX,t.originY),r.lineTo(t.originX+t.width,t.originY),r.lineTo(t.originX+t.width,t.originY+t.height),r.lineTo(t.originX,t.originY+t.height),r.lineTo(t.originX,t.originY),r.stroke(),r.fill(),r.restore()}m(t,e,r=[0,0,0,255]){this.i?function(t,e,r,n){var i=Uu(t);Bu(t,e,e=>{ju(t,e,r,n),(e=$u(t)).drawImage(i.canvas,0,0,e.canvas.width,e.canvas.height)})}(this,t,r,e):ju(this,t.j(),r,e)}F(t,e,r){this.i?function(t,e,r,n){var i=Uu(t);Bu(t,e,e=>{Gu(t,e,r,n),(e=$u(t)).drawImage(i.canvas,0,0,e.canvas.width,e.canvas.height)})}(this,t,e,r):Gu(this,t.j(),e,r)}close(){this.h?.close(),this.h=void 0,this.j?.close(),this.j=void 0,this.o?.close(),this.o=void 0}};function Vu(t,e){switch(e){case 0:return t.h.find(t=>t instanceof ImageData);case 1:return t.h.find(t=>"undefined"!=typeof ImageBitmap&&t instanceof ImageBitmap);case 2:return t.h.find(t=>"undefined"!=typeof WebGLTexture&&t instanceof WebGLTexture);default:throw Error(`Type is not supported: ${e}`)}}function Wu(t){var e=Vu(t,0);if(!e){e=Xu(t);let r=zu(t),n=new Uint8Array(t.width*t.height*4);_u(r,e,Ku(t)),e.readPixels(0,0,t.width,t.height,e.RGBA,e.UNSIGNED_BYTE,n),yu(r),e=new ImageData(new Uint8ClampedArray(n.buffer),t.width,t.height),t.h.push(e)}return e}function Ku(t){var e=Vu(t,2);if(!e){let r=Xu(t);e=Yu(t);let n=Vu(t,1)||Wu(t);r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,n),qu(t)}return e}function Xu(t){if(!t.canvas)throw Error("Conversion to different image formats require that a canvas is passed when initializing the image.");return t.j||(t.j=lu(t.canvas.getContext("webgl2"),"You cannot use a canvas that is already bound to a different type of rendering context.")),t.j}function zu(t){return t.i||(t.i=new Eu),t.i}function Yu(t){var e=Xu(t);e.viewport(0,0,t.width,t.height),e.activeTexture(e.TEXTURE0);var r=Vu(t,2);return r||(r=vu(zu(t),e),t.h.push(r),t.o=!0),e.bindTexture(e.TEXTURE_2D,r),r}function qu(t){t.j.bindTexture(t.j.TEXTURE_2D,null)}function Ju(t){var e=Xu(t);return gu(zu(t),e,!0,()=>function(t,e){var r=t.canvas;if(r.width===t.width&&r.height===t.height)return e();var n=r.width,i=r.height;return r.width=t.width,r.height=t.height,t=e(),r.width=n,r.height=i,t}(t,()=>{if(e.bindFramebuffer(e.FRAMEBUFFER,null),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLE_FAN,0,4),!(t.canvas instanceof OffscreenCanvas))throw Error("Conversion to ImageBitmap requires that the MediaPipe Tasks is initialized with an OffscreenCanvas");return t.canvas.transferToImageBitmap()}))}Hu.prototype.close=Hu.prototype.close,Hu.prototype.drawConfidenceMask=Hu.prototype.F,Hu.prototype.drawCategoryMask=Hu.prototype.m,Hu.prototype.drawBoundingBox=Hu.prototype.D,Hu.prototype.drawConnectors=Hu.prototype.u,Hu.prototype.drawLandmarks=Hu.prototype.A,Hu.lerp=function(t,e,r,n,i){return Mu(n*(1-(t-e)/(r-e))+i*(1-(r-t)/(r-e)),n,i)},Hu.clamp=Mu;var Zu=class{constructor(t,e,r,n,i,s,o){this.h=t,this.v=e,this.o=r,this.canvas=n,this.i=i,this.width=s,this.height=o,(this.v||this.o)&&(0===--Qu&&console.error("You seem to be creating MPImage instances without invoking .close(). This leaks resources."))}J(){return!!Vu(this,0)}m(){return!!Vu(this,1)}D(){return!!Vu(this,2)}H(){return Wu(this)}A(){var t=Vu(this,1);return t||(Ku(this),Yu(this),t=Ju(this),qu(this),this.h.push(t),this.v=!0),t}u(){return Ku(this)}F(){var t=[];for(let e of this.h){let r;if(e instanceof ImageData)r=new ImageData(e.data,this.width,this.height);else if(e instanceof WebGLTexture){let t=Xu(this),e=zu(this);t.activeTexture(t.TEXTURE1),r=vu(e,t),t.bindTexture(t.TEXTURE_2D,r),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,this.width,this.height,0,t.RGBA,t.UNSIGNED_BYTE,null),t.bindTexture(t.TEXTURE_2D,null),_u(e,t,r),gu(e,t,!1,()=>{Yu(this),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.drawArrays(t.TRIANGLE_FAN,0,4),qu(this)}),yu(e),qu(this)}else{if(!(e instanceof ImageBitmap))throw Error(`Type is not supported: ${e}`);Ku(this),Yu(this),r=Ju(this),qu(this)}t.push(r)}return new Zu(t,this.m(),this.D(),this.canvas,this.i,this.width,this.height)}close(){this.v&&Vu(this,1).close(),this.o&&Xu(this).deleteTexture(Vu(this,2)),Qu=-1}};Zu.prototype.close=Zu.prototype.close,Zu.prototype.clone=Zu.prototype.F,Zu.prototype.getAsWebGLTexture=Zu.prototype.u,Zu.prototype.getAsImageBitmap=Zu.prototype.A,Zu.prototype.getAsImageData=Zu.prototype.H,Zu.prototype.hasWebGLTexture=Zu.prototype.D,Zu.prototype.hasImageBitmap=Zu.prototype.m,Zu.prototype.hasImageData=Zu.prototype.J;var Qu=250;function tc(...t){return t.map(([t,e])=>({start:t,end:e}))}var ec,rc=Yh((ec=zh(Kh),class extends ec{get qa(){return this.l}Ba(t,e,r){jh(this,e,e=>{var[n,i]=Gh(this,t,e);this.qa._addBoundTextureAsImageToStream(e,n,i,r)})}sa(t,e){Vh(this,t,e),jh(this,t,t=>{this.qa._attachImageListener(t)})}ta(t,e){Wh(this,t,e),jh(this,t,t=>{this.qa._attachImageVectorListener(t)})}})),nc=class extends rc{};async function ic(t,e,r){return Qh(t,r.canvas??($h()?void 0:document.createElement("canvas")),e,r)}async function sc(t,e,r){var{O:n,value:i}=await eh(e,r,()=>Qa());return ic(t,n,i)}async function oc(t,e,r){var{O:n,value:i}=await eh(e,r,()=>Qa());return ic(t,n,{baseOptions:{modelAssetBuffer:i}})}async function ac(t,e,r){var{O:n,value:i}=await eh(e,r,()=>Qa());return ic(t,n,{baseOptions:{modelAssetPath:i}})}function hc(t,e,r,n){if(t.j&&void 0!==n){var i=br(t.baseOptions,Ho,3);i?.h()||i?.i()?.h()?t.j.la(n):t.j.ka(n)}if(t.ca){if(i=new Ro,r?.regionOfInterest){if(!t.Aa)throw Error("This task doesn't support region-of-interest.");let e=r.regionOfInterest;if(e.left>=e.right||e.top>=e.bottom)throw Error("Expected RectF with left < right and top < bottom.");if(e.left<0||e.top<0||e.right>1||e.bottom>1)throw Error("Expected RectF values to be in [0,1].");Mr(i,1,(e.left+e.right)/2),Mr(i,2,(e.top+e.bottom)/2),Mr(i,4,e.right-e.left),Mr(i,3,e.bottom-e.top)}else Mr(i,1,.5),Mr(i,2,.5),Mr(i,4,1),Mr(i,3,1);if(r?.rotationDegrees){if(r?.rotationDegrees%90!=0)throw Error("Expected rotation to be a multiple of 90°.");if(Mr(i,5,-Math.PI*r.rotationDegrees/180),r?.rotationDegrees%180!=0){let[t,n]=Bh(e);r=Or(i,4)*t/n,Mr(i,4,Or(i,3)*n/t),Mr(i,3,r)}}t.h.addProtoToStream(i.h(),"mediapipe.NormalizedRect",t.ca,n)}t.h.Ba(e,t.za,n??performance.now()),t.finishProcessing(n)}function uc(t,e,r){if(t.L)throw Error("Task is not initialized with image mode. 'runningMode' must be set to 'IMAGE'.");hc(t,e,r,t.H+1)}function cc(t,e,r,n){if(!t.L)throw Error("Task is not initialized with video mode. 'runningMode' must be set to 'VIDEO'.");hc(t,e,r,n)}function lc(t,e,r,n){var i=e.data,s=e.width,o=s*(e=e.height);if((i instanceof Uint8Array||i instanceof Float32Array)&&i.length!==o)throw Error("Unsupported channel count: "+i.length/o);return t=new Cu([i],r,!1,t.h.l.canvas,t.U,s,e),n?t.F():t}var dc=class extends au{constructor(t,e,r,n){super(t),this.h=t,this.za=e,this.ca=r,this.Aa=n,this.U=new Eu,this.L=!1}v(t,e=!0,r=!1,n=!1){if("runningMode"in t&&(this.L=!!t.runningMode&&"IMAGE"!==t.runningMode,sr(this.baseOptions,2,zt(this.L))),void 0!==t.canvas&&this.h.l.canvas!==t.canvas)throw Error("You must create a new task to reset the canvas.");return super.v(t,e,r,n)}close(){this.U.close(),super.close()}};dc.prototype.close=dc.prototype.close;var fc=class extends dc{constructor(t,e){super(new nc(t,e),"image_in","norm_rect_in",!1),this.m={detections:[]},Lr(t=this.i=new qo,0,1,e=new Ko),Mr(this.i,2,.5),Mr(this.i,3,.3)}D(){return"FaceDetector"}get baseOptions(){return br(this.i,Ko,1)}set baseOptions(t){Lr(this.i,0,1,t)}C(t){return"minDetectionConfidence"in t&&Mr(this.i,2,t.minDetectionConfidence??.5),"minSuppressionThreshold"in t&&Mr(this.i,3,t.minSuppressionThreshold??.3),this.v(t)}u(t,e){return this.m={detections:[]},uc(this,t,e),this.m}A(t,e,r){return this.m={detections:[]},cc(this,t,r,e),this.m}o(){var t=new po;lo(t,"image_in"),lo(t,"norm_rect_in"),fo(t,"detections");var e=new eo;oi(e,Zo,this.i);var r=new oo;$r(r,2,"mediapipe.tasks.vision.face_detector.FaceDetectorGraph"),io(r,"IMAGE:image_in"),io(r,"NORM_RECT:norm_rect_in"),so(r,"DETECTIONS:detections"),r.C(e),co(t,r),this.h.attachProtoVectorListener("detections",(t,e)=>{for(let e of t)t=To(e),this.m.detections.push(Wa(t));nu(this,e)}),this.h.attachEmptyPacketListener("detections",t=>{nu(this,t)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};fc.prototype.detectForVideo=fc.prototype.A,fc.prototype.detect=fc.prototype.u,fc.prototype.setOptions=fc.prototype.C,fc.createFromModelPath=function(t,e){return ac(fc,t,e)},fc.createFromModelBuffer=function(t,e){return oc(fc,t,e)},fc.createFromOptions=function(t,e){return sc(fc,t,e)};var pc=tc([61,146],[146,91],[91,181],[181,84],[84,17],[17,314],[314,405],[405,321],[321,375],[375,291],[61,185],[185,40],[40,39],[39,37],[37,0],[0,267],[267,269],[269,270],[270,409],[409,291],[78,95],[95,88],[88,178],[178,87],[87,14],[14,317],[317,402],[402,318],[318,324],[324,308],[78,191],[191,80],[80,81],[81,82],[82,13],[13,312],[312,311],[311,310],[310,415],[415,308]),mc=tc([263,249],[249,390],[390,373],[373,374],[374,380],[380,381],[381,382],[382,362],[263,466],[466,388],[388,387],[387,386],[386,385],[385,384],[384,398],[398,362]),gc=tc([276,283],[283,282],[282,295],[295,285],[300,293],[293,334],[334,296],[296,336]),vc=tc([474,475],[475,476],[476,477],[477,474]),_c=tc([33,7],[7,163],[163,144],[144,145],[145,153],[153,154],[154,155],[155,133],[33,246],[246,161],[161,160],[160,159],[159,158],[158,157],[157,173],[173,133]),yc=tc([46,53],[53,52],[52,65],[65,55],[70,63],[63,105],[105,66],[66,107]),Ec=tc([469,470],[470,471],[471,472],[472,469]),wc=tc([10,338],[338,297],[297,332],[332,284],[284,251],[251,389],[389,356],[356,454],[454,323],[323,361],[361,288],[288,397],[397,365],[365,379],[379,378],[378,400],[400,377],[377,152],[152,148],[148,176],[176,149],[149,150],[150,136],[136,172],[172,58],[58,132],[132,93],[93,234],[234,127],[127,162],[162,21],[21,54],[54,103],[103,67],[67,109],[109,10]),Ac=[...pc,...mc,...gc,..._c,...yc,...wc],bc=tc([127,34],[34,139],[139,127],[11,0],[0,37],[37,11],[232,231],[231,120],[120,232],[72,37],[37,39],[39,72],[128,121],[121,47],[47,128],[232,121],[121,128],[128,232],[104,69],[69,67],[67,104],[175,171],[171,148],[148,175],[118,50],[50,101],[101,118],[73,39],[39,40],[40,73],[9,151],[151,108],[108,9],[48,115],[115,131],[131,48],[194,204],[204,211],[211,194],[74,40],[40,185],[185,74],[80,42],[42,183],[183,80],[40,92],[92,186],[186,40],[230,229],[229,118],[118,230],[202,212],[212,214],[214,202],[83,18],[18,17],[17,83],[76,61],[61,146],[146,76],[160,29],[29,30],[30,160],[56,157],[157,173],[173,56],[106,204],[204,194],[194,106],[135,214],[214,192],[192,135],[203,165],[165,98],[98,203],[21,71],[71,68],[68,21],[51,45],[45,4],[4,51],[144,24],[24,23],[23,144],[77,146],[146,91],[91,77],[205,50],[50,187],[187,205],[201,200],[200,18],[18,201],[91,106],[106,182],[182,91],[90,91],[91,181],[181,90],[85,84],[84,17],[17,85],[206,203],[203,36],[36,206],[148,171],[171,140],[140,148],[92,40],[40,39],[39,92],[193,189],[189,244],[244,193],[159,158],[158,28],[28,159],[247,246],[246,161],[161,247],[236,3],[3,196],[196,236],[54,68],[68,104],[104,54],[193,168],[168,8],[8,193],[117,228],[228,31],[31,117],[189,193],[193,55],[55,189],[98,97],[97,99],[99,98],[126,47],[47,100],[100,126],[166,79],[79,218],[218,166],[155,154],[154,26],[26,155],[209,49],[49,131],[131,209],[135,136],[136,150],[150,135],[47,126],[126,217],[217,47],[223,52],[52,53],[53,223],[45,51],[51,134],[134,45],[211,170],[170,140],[140,211],[67,69],[69,108],[108,67],[43,106],[106,91],[91,43],[230,119],[119,120],[120,230],[226,130],[130,247],[247,226],[63,53],[53,52],[52,63],[238,20],[20,242],[242,238],[46,70],[70,156],[156,46],[78,62],[62,96],[96,78],[46,53],[53,63],[63,46],[143,34],[34,227],[227,143],[123,117],[117,111],[111,123],[44,125],[125,19],[19,44],[236,134],[134,51],[51,236],[216,206],[206,205],[205,216],[154,153],[153,22],[22,154],[39,37],[37,167],[167,39],[200,201],[201,208],[208,200],[36,142],[142,100],[100,36],[57,212],[212,202],[202,57],[20,60],[60,99],[99,20],[28,158],[158,157],[157,28],[35,226],[226,113],[113,35],[160,159],[159,27],[27,160],[204,202],[202,210],[210,204],[113,225],[225,46],[46,113],[43,202],[202,204],[204,43],[62,76],[76,77],[77,62],[137,123],[123,116],[116,137],[41,38],[38,72],[72,41],[203,129],[129,142],[142,203],[64,98],[98,240],[240,64],[49,102],[102,64],[64,49],[41,73],[73,74],[74,41],[212,216],[216,207],[207,212],[42,74],[74,184],[184,42],[169,170],[170,211],[211,169],[170,149],[149,176],[176,170],[105,66],[66,69],[69,105],[122,6],[6,168],[168,122],[123,147],[147,187],[187,123],[96,77],[77,90],[90,96],[65,55],[55,107],[107,65],[89,90],[90,180],[180,89],[101,100],[100,120],[120,101],[63,105],[105,104],[104,63],[93,137],[137,227],[227,93],[15,86],[86,85],[85,15],[129,102],[102,49],[49,129],[14,87],[87,86],[86,14],[55,8],[8,9],[9,55],[100,47],[47,121],[121,100],[145,23],[23,22],[22,145],[88,89],[89,179],[179,88],[6,122],[122,196],[196,6],[88,95],[95,96],[96,88],[138,172],[172,136],[136,138],[215,58],[58,172],[172,215],[115,48],[48,219],[219,115],[42,80],[80,81],[81,42],[195,3],[3,51],[51,195],[43,146],[146,61],[61,43],[171,175],[175,199],[199,171],[81,82],[82,38],[38,81],[53,46],[46,225],[225,53],[144,163],[163,110],[110,144],[52,65],[65,66],[66,52],[229,228],[228,117],[117,229],[34,127],[127,234],[234,34],[107,108],[108,69],[69,107],[109,108],[108,151],[151,109],[48,64],[64,235],[235,48],[62,78],[78,191],[191,62],[129,209],[209,126],[126,129],[111,35],[35,143],[143,111],[117,123],[123,50],[50,117],[222,65],[65,52],[52,222],[19,125],[125,141],[141,19],[221,55],[55,65],[65,221],[3,195],[195,197],[197,3],[25,7],[7,33],[33,25],[220,237],[237,44],[44,220],[70,71],[71,139],[139,70],[122,193],[193,245],[245,122],[247,130],[130,33],[33,247],[71,21],[21,162],[162,71],[170,169],[169,150],[150,170],[188,174],[174,196],[196,188],[216,186],[186,92],[92,216],[2,97],[97,167],[167,2],[141,125],[125,241],[241,141],[164,167],[167,37],[37,164],[72,38],[38,12],[12,72],[38,82],[82,13],[13,38],[63,68],[68,71],[71,63],[226,35],[35,111],[111,226],[101,50],[50,205],[205,101],[206,92],[92,165],[165,206],[209,198],[198,217],[217,209],[165,167],[167,97],[97,165],[220,115],[115,218],[218,220],[133,112],[112,243],[243,133],[239,238],[238,241],[241,239],[214,135],[135,169],[169,214],[190,173],[173,133],[133,190],[171,208],[208,32],[32,171],[125,44],[44,237],[237,125],[86,87],[87,178],[178,86],[85,86],[86,179],[179,85],[84,85],[85,180],[180,84],[83,84],[84,181],[181,83],[201,83],[83,182],[182,201],[137,93],[93,132],[132,137],[76,62],[62,183],[183,76],[61,76],[76,184],[184,61],[57,61],[61,185],[185,57],[212,57],[57,186],[186,212],[214,207],[207,187],[187,214],[34,143],[143,156],[156,34],[79,239],[239,237],[237,79],[123,137],[137,177],[177,123],[44,1],[1,4],[4,44],[201,194],[194,32],[32,201],[64,102],[102,129],[129,64],[213,215],[215,138],[138,213],[59,166],[166,219],[219,59],[242,99],[99,97],[97,242],[2,94],[94,141],[141,2],[75,59],[59,235],[235,75],[24,110],[110,228],[228,24],[25,130],[130,226],[226,25],[23,24],[24,229],[229,23],[22,23],[23,230],[230,22],[26,22],[22,231],[231,26],[112,26],[26,232],[232,112],[189,190],[190,243],[243,189],[221,56],[56,190],[190,221],[28,56],[56,221],[221,28],[27,28],[28,222],[222,27],[29,27],[27,223],[223,29],[30,29],[29,224],[224,30],[247,30],[30,225],[225,247],[238,79],[79,20],[20,238],[166,59],[59,75],[75,166],[60,75],[75,240],[240,60],[147,177],[177,215],[215,147],[20,79],[79,166],[166,20],[187,147],[147,213],[213,187],[112,233],[233,244],[244,112],[233,128],[128,245],[245,233],[128,114],[114,188],[188,128],[114,217],[217,174],[174,114],[131,115],[115,220],[220,131],[217,198],[198,236],[236,217],[198,131],[131,134],[134,198],[177,132],[132,58],[58,177],[143,35],[35,124],[124,143],[110,163],[163,7],[7,110],[228,110],[110,25],[25,228],[356,389],[389,368],[368,356],[11,302],[302,267],[267,11],[452,350],[350,349],[349,452],[302,303],[303,269],[269,302],[357,343],[343,277],[277,357],[452,453],[453,357],[357,452],[333,332],[332,297],[297,333],[175,152],[152,377],[377,175],[347,348],[348,330],[330,347],[303,304],[304,270],[270,303],[9,336],[336,337],[337,9],[278,279],[279,360],[360,278],[418,262],[262,431],[431,418],[304,408],[408,409],[409,304],[310,415],[415,407],[407,310],[270,409],[409,410],[410,270],[450,348],[348,347],[347,450],[422,430],[430,434],[434,422],[313,314],[314,17],[17,313],[306,307],[307,375],[375,306],[387,388],[388,260],[260,387],[286,414],[414,398],[398,286],[335,406],[406,418],[418,335],[364,367],[367,416],[416,364],[423,358],[358,327],[327,423],[251,284],[284,298],[298,251],[281,5],[5,4],[4,281],[373,374],[374,253],[253,373],[307,320],[320,321],[321,307],[425,427],[427,411],[411,425],[421,313],[313,18],[18,421],[321,405],[405,406],[406,321],[320,404],[404,405],[405,320],[315,16],[16,17],[17,315],[426,425],[425,266],[266,426],[377,400],[400,369],[369,377],[322,391],[391,269],[269,322],[417,465],[465,464],[464,417],[386,257],[257,258],[258,386],[466,260],[260,388],[388,466],[456,399],[399,419],[419,456],[284,332],[332,333],[333,284],[417,285],[285,8],[8,417],[346,340],[340,261],[261,346],[413,441],[441,285],[285,413],[327,460],[460,328],[328,327],[355,371],[371,329],[329,355],[392,439],[439,438],[438,392],[382,341],[341,256],[256,382],[429,420],[420,360],[360,429],[364,394],[394,379],[379,364],[277,343],[343,437],[437,277],[443,444],[444,283],[283,443],[275,440],[440,363],[363,275],[431,262],[262,369],[369,431],[297,338],[338,337],[337,297],[273,375],[375,321],[321,273],[450,451],[451,349],[349,450],[446,342],[342,467],[467,446],[293,334],[334,282],[282,293],[458,461],[461,462],[462,458],[276,353],[353,383],[383,276],[308,324],[324,325],[325,308],[276,300],[300,293],[293,276],[372,345],[345,447],[447,372],[352,345],[345,340],[340,352],[274,1],[1,19],[19,274],[456,248],[248,281],[281,456],[436,427],[427,425],[425,436],[381,256],[256,252],[252,381],[269,391],[391,393],[393,269],[200,199],[199,428],[428,200],[266,330],[330,329],[329,266],[287,273],[273,422],[422,287],[250,462],[462,328],[328,250],[258,286],[286,384],[384,258],[265,353],[353,342],[342,265],[387,259],[259,257],[257,387],[424,431],[431,430],[430,424],[342,353],[353,276],[276,342],[273,335],[335,424],[424,273],[292,325],[325,307],[307,292],[366,447],[447,345],[345,366],[271,303],[303,302],[302,271],[423,266],[266,371],[371,423],[294,455],[455,460],[460,294],[279,278],[278,294],[294,279],[271,272],[272,304],[304,271],[432,434],[434,427],[427,432],[272,407],[407,408],[408,272],[394,430],[430,431],[431,394],[395,369],[369,400],[400,395],[334,333],[333,299],[299,334],[351,417],[417,168],[168,351],[352,280],[280,411],[411,352],[325,319],[319,320],[320,325],[295,296],[296,336],[336,295],[319,403],[403,404],[404,319],[330,348],[348,349],[349,330],[293,298],[298,333],[333,293],[323,454],[454,447],[447,323],[15,16],[16,315],[315,15],[358,429],[429,279],[279,358],[14,15],[15,316],[316,14],[285,336],[336,9],[9,285],[329,349],[349,350],[350,329],[374,380],[380,252],[252,374],[318,402],[402,403],[403,318],[6,197],[197,419],[419,6],[318,319],[319,325],[325,318],[367,364],[364,365],[365,367],[435,367],[367,397],[397,435],[344,438],[438,439],[439,344],[272,271],[271,311],[311,272],[195,5],[5,281],[281,195],[273,287],[287,291],[291,273],[396,428],[428,199],[199,396],[311,271],[271,268],[268,311],[283,444],[444,445],[445,283],[373,254],[254,339],[339,373],[282,334],[334,296],[296,282],[449,347],[347,346],[346,449],[264,447],[447,454],[454,264],[336,296],[296,299],[299,336],[338,10],[10,151],[151,338],[278,439],[439,455],[455,278],[292,407],[407,415],[415,292],[358,371],[371,355],[355,358],[340,345],[345,372],[372,340],[346,347],[347,280],[280,346],[442,443],[443,282],[282,442],[19,94],[94,370],[370,19],[441,442],[442,295],[295,441],[248,419],[419,197],[197,248],[263,255],[255,359],[359,263],[440,275],[275,274],[274,440],[300,383],[383,368],[368,300],[351,412],[412,465],[465,351],[263,467],[467,466],[466,263],[301,368],[368,389],[389,301],[395,378],[378,379],[379,395],[412,351],[351,419],[419,412],[436,426],[426,322],[322,436],[2,164],[164,393],[393,2],[370,462],[462,461],[461,370],[164,0],[0,267],[267,164],[302,11],[11,12],[12,302],[268,12],[12,13],[13,268],[293,300],[300,301],[301,293],[446,261],[261,340],[340,446],[330,266],[266,425],[425,330],[426,423],[423,391],[391,426],[429,355],[355,437],[437,429],[391,327],[327,326],[326,391],[440,457],[457,438],[438,440],[341,382],[382,362],[362,341],[459,457],[457,461],[461,459],[434,430],[430,394],[394,434],[414,463],[463,362],[362,414],[396,369],[369,262],[262,396],[354,461],[461,457],[457,354],[316,403],[403,402],[402,316],[315,404],[404,403],[403,315],[314,405],[405,404],[404,314],[313,406],[406,405],[405,313],[421,418],[418,406],[406,421],[366,401],[401,361],[361,366],[306,408],[408,407],[407,306],[291,409],[409,408],[408,291],[287,410],[410,409],[409,287],[432,436],[436,410],[410,432],[434,416],[416,411],[411,434],[264,368],[368,383],[383,264],[309,438],[438,457],[457,309],[352,376],[376,401],[401,352],[274,275],[275,4],[4,274],[421,428],[428,262],[262,421],[294,327],[327,358],[358,294],[433,416],[416,367],[367,433],[289,455],[455,439],[439,289],[462,370],[370,326],[326,462],[2,326],[326,370],[370,2],[305,460],[460,455],[455,305],[254,449],[449,448],[448,254],[255,261],[261,446],[446,255],[253,450],[450,449],[449,253],[252,451],[451,450],[450,252],[256,452],[452,451],[451,256],[341,453],[453,452],[452,341],[413,464],[464,463],[463,413],[441,413],[413,414],[414,441],[258,442],[442,441],[441,258],[257,443],[443,442],[442,257],[259,444],[444,443],[443,259],[260,445],[445,444],[444,260],[467,342],[342,445],[445,467],[459,458],[458,250],[250,459],[289,392],[392,290],[290,289],[290,328],[328,460],[460,290],[376,433],[433,435],[435,376],[250,290],[290,392],[392,250],[411,416],[416,433],[433,411],[341,463],[463,464],[464,341],[453,464],[464,465],[465,453],[357,465],[465,412],[412,357],[343,412],[412,399],[399,343],[360,363],[363,440],[440,360],[437,399],[399,456],[456,437],[420,456],[456,363],[363,420],[401,435],[435,288],[288,401],[372,383],[383,353],[353,372],[339,255],[255,249],[249,339],[448,261],[261,255],[255,448],[133,243],[243,190],[190,133],[133,155],[155,112],[112,133],[33,246],[246,247],[247,33],[33,130],[130,25],[25,33],[398,384],[384,286],[286,398],[362,398],[398,414],[414,362],[362,463],[463,341],[341,362],[263,359],[359,467],[467,263],[263,249],[249,255],[255,263],[466,467],[467,260],[260,466],[75,60],[60,166],[166,75],[238,239],[239,79],[79,238],[162,127],[127,139],[139,162],[72,11],[11,37],[37,72],[121,232],[232,120],[120,121],[73,72],[72,39],[39,73],[114,128],[128,47],[47,114],[233,232],[232,128],[128,233],[103,104],[104,67],[67,103],[152,175],[175,148],[148,152],[119,118],[118,101],[101,119],[74,73],[73,40],[40,74],[107,9],[9,108],[108,107],[49,48],[48,131],[131,49],[32,194],[194,211],[211,32],[184,74],[74,185],[185,184],[191,80],[80,183],[183,191],[185,40],[40,186],[186,185],[119,230],[230,118],[118,119],[210,202],[202,214],[214,210],[84,83],[83,17],[17,84],[77,76],[76,146],[146,77],[161,160],[160,30],[30,161],[190,56],[56,173],[173,190],[182,106],[106,194],[194,182],[138,135],[135,192],[192,138],[129,203],[203,98],[98,129],[54,21],[21,68],[68,54],[5,51],[51,4],[4,5],[145,144],[144,23],[23,145],[90,77],[77,91],[91,90],[207,205],[205,187],[187,207],[83,201],[201,18],[18,83],[181,91],[91,182],[182,181],[180,90],[90,181],[181,180],[16,85],[85,17],[17,16],[205,206],[206,36],[36,205],[176,148],[148,140],[140,176],[165,92],[92,39],[39,165],[245,193],[193,244],[244,245],[27,159],[159,28],[28,27],[30,247],[247,161],[161,30],[174,236],[236,196],[196,174],[103,54],[54,104],[104,103],[55,193],[193,8],[8,55],[111,117],[117,31],[31,111],[221,189],[189,55],[55,221],[240,98],[98,99],[99,240],[142,126],[126,100],[100,142],[219,166],[166,218],[218,219],[112,155],[155,26],[26,112],[198,209],[209,131],[131,198],[169,135],[135,150],[150,169],[114,47],[47,217],[217,114],[224,223],[223,53],[53,224],[220,45],[45,134],[134,220],[32,211],[211,140],[140,32],[109,67],[67,108],[108,109],[146,43],[43,91],[91,146],[231,230],[230,120],[120,231],[113,226],[226,247],[247,113],[105,63],[63,52],[52,105],[241,238],[238,242],[242,241],[124,46],[46,156],[156,124],[95,78],[78,96],[96,95],[70,46],[46,63],[63,70],[116,143],[143,227],[227,116],[116,123],[123,111],[111,116],[1,44],[44,19],[19,1],[3,236],[236,51],[51,3],[207,216],[216,205],[205,207],[26,154],[154,22],[22,26],[165,39],[39,167],[167,165],[199,200],[200,208],[208,199],[101,36],[36,100],[100,101],[43,57],[57,202],[202,43],[242,20],[20,99],[99,242],[56,28],[28,157],[157,56],[124,35],[35,113],[113,124],[29,160],[160,27],[27,29],[211,204],[204,210],[210,211],[124,113],[113,46],[46,124],[106,43],[43,204],[204,106],[96,62],[62,77],[77,96],[227,137],[137,116],[116,227],[73,41],[41,72],[72,73],[36,203],[203,142],[142,36],[235,64],[64,240],[240,235],[48,49],[49,64],[64,48],[42,41],[41,74],[74,42],[214,212],[212,207],[207,214],[183,42],[42,184],[184,183],[210,169],[169,211],[211,210],[140,170],[170,176],[176,140],[104,105],[105,69],[69,104],[193,122],[122,168],[168,193],[50,123],[123,187],[187,50],[89,96],[96,90],[90,89],[66,65],[65,107],[107,66],[179,89],[89,180],[180,179],[119,101],[101,120],[120,119],[68,63],[63,104],[104,68],[234,93],[93,227],[227,234],[16,15],[15,85],[85,16],[209,129],[129,49],[49,209],[15,14],[14,86],[86,15],[107,55],[55,9],[9,107],[120,100],[100,121],[121,120],[153,145],[145,22],[22,153],[178,88],[88,179],[179,178],[197,6],[6,196],[196,197],[89,88],[88,96],[96,89],[135,138],[138,136],[136,135],[138,215],[215,172],[172,138],[218,115],[115,219],[219,218],[41,42],[42,81],[81,41],[5,195],[195,51],[51,5],[57,43],[43,61],[61,57],[208,171],[171,199],[199,208],[41,81],[81,38],[38,41],[224,53],[53,225],[225,224],[24,144],[144,110],[110,24],[105,52],[52,66],[66,105],[118,229],[229,117],[117,118],[227,34],[34,234],[234,227],[66,107],[107,69],[69,66],[10,109],[109,151],[151,10],[219,48],[48,235],[235,219],[183,62],[62,191],[191,183],[142,129],[129,126],[126,142],[116,111],[111,143],[143,116],[118,117],[117,50],[50,118],[223,222],[222,52],[52,223],[94,19],[19,141],[141,94],[222,221],[221,65],[65,222],[196,3],[3,197],[197,196],[45,220],[220,44],[44,45],[156,70],[70,139],[139,156],[188,122],[122,245],[245,188],[139,71],[71,162],[162,139],[149,170],[170,150],[150,149],[122,188],[188,196],[196,122],[206,216],[216,92],[92,206],[164,2],[2,167],[167,164],[242,141],[141,241],[241,242],[0,164],[164,37],[37,0],[11,72],[72,12],[12,11],[12,38],[38,13],[13,12],[70,63],[63,71],[71,70],[31,226],[226,111],[111,31],[36,101],[101,205],[205,36],[203,206],[206,165],[165,203],[126,209],[209,217],[217,126],[98,165],[165,97],[97,98],[237,220],[220,218],[218,237],[237,239],[239,241],[241,237],[210,214],[214,169],[169,210],[140,171],[171,32],[32,140],[241,125],[125,237],[237,241],[179,86],[86,178],[178,179],[180,85],[85,179],[179,180],[181,84],[84,180],[180,181],[182,83],[83,181],[181,182],[194,201],[201,182],[182,194],[177,137],[137,132],[132,177],[184,76],[76,183],[183,184],[185,61],[61,184],[184,185],[186,57],[57,185],[185,186],[216,212],[212,186],[186,216],[192,214],[214,187],[187,192],[139,34],[34,156],[156,139],[218,79],[79,237],[237,218],[147,123],[123,177],[177,147],[45,44],[44,4],[4,45],[208,201],[201,32],[32,208],[98,64],[64,129],[129,98],[192,213],[213,138],[138,192],[235,59],[59,219],[219,235],[141,242],[242,97],[97,141],[97,2],[2,141],[141,97],[240,75],[75,235],[235,240],[229,24],[24,228],[228,229],[31,25],[25,226],[226,31],[230,23],[23,229],[229,230],[231,22],[22,230],[230,231],[232,26],[26,231],[231,232],[233,112],[112,232],[232,233],[244,189],[189,243],[243,244],[189,221],[221,190],[190,189],[222,28],[28,221],[221,222],[223,27],[27,222],[222,223],[224,29],[29,223],[223,224],[225,30],[30,224],[224,225],[113,247],[247,225],[225,113],[99,60],[60,240],[240,99],[213,147],[147,215],[215,213],[60,20],[20,166],[166,60],[192,187],[187,213],[213,192],[243,112],[112,244],[244,243],[244,233],[233,245],[245,244],[245,128],[128,188],[188,245],[188,114],[114,174],[174,188],[134,131],[131,220],[220,134],[174,217],[217,236],[236,174],[236,198],[198,134],[134,236],[215,177],[177,58],[58,215],[156,143],[143,124],[124,156],[25,110],[110,7],[7,25],[31,228],[228,25],[25,31],[264,356],[356,368],[368,264],[0,11],[11,267],[267,0],[451,452],[452,349],[349,451],[267,302],[302,269],[269,267],[350,357],[357,277],[277,350],[350,452],[452,357],[357,350],[299,333],[333,297],[297,299],[396,175],[175,377],[377,396],[280,347],[347,330],[330,280],[269,303],[303,270],[270,269],[151,9],[9,337],[337,151],[344,278],[278,360],[360,344],[424,418],[418,431],[431,424],[270,304],[304,409],[409,270],[272,310],[310,407],[407,272],[322,270],[270,410],[410,322],[449,450],[450,347],[347,449],[432,422],[422,434],[434,432],[18,313],[313,17],[17,18],[291,306],[306,375],[375,291],[259,387],[387,260],[260,259],[424,335],[335,418],[418,424],[434,364],[364,416],[416,434],[391,423],[423,327],[327,391],[301,251],[251,298],[298,301],[275,281],[281,4],[4,275],[254,373],[373,253],[253,254],[375,307],[307,321],[321,375],[280,425],[425,411],[411,280],[200,421],[421,18],[18,200],[335,321],[321,406],[406,335],[321,320],[320,405],[405,321],[314,315],[315,17],[17,314],[423,426],[426,266],[266,423],[396,377],[377,369],[369,396],[270,322],[322,269],[269,270],[413,417],[417,464],[464,413],[385,386],[386,258],[258,385],[248,456],[456,419],[419,248],[298,284],[284,333],[333,298],[168,417],[417,8],[8,168],[448,346],[346,261],[261,448],[417,413],[413,285],[285,417],[326,327],[327,328],[328,326],[277,355],[355,329],[329,277],[309,392],[392,438],[438,309],[381,382],[382,256],[256,381],[279,429],[429,360],[360,279],[365,364],[364,379],[379,365],[355,277],[277,437],[437,355],[282,443],[443,283],[283,282],[281,275],[275,363],[363,281],[395,431],[431,369],[369,395],[299,297],[297,337],[337,299],[335,273],[273,321],[321,335],[348,450],[450,349],[349,348],[359,446],[446,467],[467,359],[283,293],[293,282],[282,283],[250,458],[458,462],[462,250],[300,276],[276,383],[383,300],[292,308],[308,325],[325,292],[283,276],[276,293],[293,283],[264,372],[372,447],[447,264],[346,352],[352,340],[340,346],[354,274],[274,19],[19,354],[363,456],[456,281],[281,363],[426,436],[436,425],[425,426],[380,381],[381,252],[252,380],[267,269],[269,393],[393,267],[421,200],[200,428],[428,421],[371,266],[266,329],[329,371],[432,287],[287,422],[422,432],[290,250],[250,328],[328,290],[385,258],[258,384],[384,385],[446,265],[265,342],[342,446],[386,387],[387,257],[257,386],[422,424],[424,430],[430,422],[445,342],[342,276],[276,445],[422,273],[273,424],[424,422],[306,292],[292,307],[307,306],[352,366],[366,345],[345,352],[268,271],[271,302],[302,268],[358,423],[423,371],[371,358],[327,294],[294,460],[460,327],[331,279],[279,294],[294,331],[303,271],[271,304],[304,303],[436,432],[432,427],[427,436],[304,272],[272,408],[408,304],[395,394],[394,431],[431,395],[378,395],[395,400],[400,378],[296,334],[334,299],[299,296],[6,351],[351,168],[168,6],[376,352],[352,411],[411,376],[307,325],[325,320],[320,307],[285,295],[295,336],[336,285],[320,319],[319,404],[404,320],[329,330],[330,349],[349,329],[334,293],[293,333],[333,334],[366,323],[323,447],[447,366],[316,15],[15,315],[315,316],[331,358],[358,279],[279,331],[317,14],[14,316],[316,317],[8,285],[285,9],[9,8],[277,329],[329,350],[350,277],[253,374],[374,252],[252,253],[319,318],[318,403],[403,319],[351,6],[6,419],[419,351],[324,318],[318,325],[325,324],[397,367],[367,365],[365,397],[288,435],[435,397],[397,288],[278,344],[344,439],[439,278],[310,272],[272,311],[311,310],[248,195],[195,281],[281,248],[375,273],[273,291],[291,375],[175,396],[396,199],[199,175],[312,311],[311,268],[268,312],[276,283],[283,445],[445,276],[390,373],[373,339],[339,390],[295,282],[282,296],[296,295],[448,449],[449,346],[346,448],[356,264],[264,454],[454,356],[337,336],[336,299],[299,337],[337,338],[338,151],[151,337],[294,278],[278,455],[455,294],[308,292],[292,415],[415,308],[429,358],[358,355],[355,429],[265,340],[340,372],[372,265],[352,346],[346,280],[280,352],[295,442],[442,282],[282,295],[354,19],[19,370],[370,354],[285,441],[441,295],[295,285],[195,248],[248,197],[197,195],[457,440],[440,274],[274,457],[301,300],[300,368],[368,301],[417,351],[351,465],[465,417],[251,301],[301,389],[389,251],[394,395],[395,379],[379,394],[399,412],[412,419],[419,399],[410,436],[436,322],[322,410],[326,2],[2,393],[393,326],[354,370],[370,461],[461,354],[393,164],[164,267],[267,393],[268,302],[302,12],[12,268],[312,268],[268,13],[13,312],[298,293],[293,301],[301,298],[265,446],[446,340],[340,265],[280,330],[330,425],[425,280],[322,426],[426,391],[391,322],[420,429],[429,437],[437,420],[393,391],[391,326],[326,393],[344,440],[440,438],[438,344],[458,459],[459,461],[461,458],[364,434],[434,394],[394,364],[428,396],[396,262],[262,428],[274,354],[354,457],[457,274],[317,316],[316,402],[402,317],[316,315],[315,403],[403,316],[315,314],[314,404],[404,315],[314,313],[313,405],[405,314],[313,421],[421,406],[406,313],[323,366],[366,361],[361,323],[292,306],[306,407],[407,292],[306,291],[291,408],[408,306],[291,287],[287,409],[409,291],[287,432],[432,410],[410,287],[427,434],[434,411],[411,427],[372,264],[264,383],[383,372],[459,309],[309,457],[457,459],[366,352],[352,401],[401,366],[1,274],[274,4],[4,1],[418,421],[421,262],[262,418],[331,294],[294,358],[358,331],[435,433],[433,367],[367,435],[392,289],[289,439],[439,392],[328,462],[462,326],[326,328],[94,2],[2,370],[370,94],[289,305],[305,455],[455,289],[339,254],[254,448],[448,339],[359,255],[255,446],[446,359],[254,253],[253,449],[449,254],[253,252],[252,450],[450,253],[252,256],[256,451],[451,252],[256,341],[341,452],[452,256],[414,413],[413,463],[463,414],[286,441],[441,414],[414,286],[286,258],[258,441],[441,286],[258,257],[257,442],[442,258],[257,259],[259,443],[443,257],[259,260],[260,444],[444,259],[260,467],[467,445],[445,260],[309,459],[459,250],[250,309],[305,289],[289,290],[290,305],[305,290],[290,460],[460,305],[401,376],[376,435],[435,401],[309,250],[250,392],[392,309],[376,411],[411,433],[433,376],[453,341],[341,464],[464,453],[357,453],[453,465],[465,357],[343,357],[357,412],[412,343],[437,343],[343,399],[399,437],[344,360],[360,440],[440,344],[420,437],[437,456],[456,420],[360,420],[420,363],[363,360],[361,401],[401,288],[288,361],[265,372],[372,353],[353,265],[390,339],[339,249],[249,390],[339,448],[448,255],[255,339]);function Tc(t){t.m={faceLandmarks:[],faceBlendshapes:[],facialTransformationMatrixes:[]}}var kc=class extends dc{constructor(t,e){super(new nc(t,e),"image_in","norm_rect",!1),this.m={faceLandmarks:[],faceBlendshapes:[],facialTransformationMatrixes:[]},this.outputFacialTransformationMatrixes=this.outputFaceBlendshapes=!1,Lr(t=this.i=new ea,0,1,e=new Ko),this.A=new ta,Lr(this.i,0,3,this.A),this.u=new qo,Lr(this.i,0,2,this.u),Nr(this.u,4,1),Mr(this.u,2,.5),Mr(this.A,2,.5),Mr(this.i,4,.5)}D(){return"FaceLandmarker"}get baseOptions(){return br(this.i,Ko,1)}set baseOptions(t){Lr(this.i,0,1,t)}C(t){return"numFaces"in t&&Nr(this.u,4,t.numFaces??1),"minFaceDetectionConfidence"in t&&Mr(this.u,2,t.minFaceDetectionConfidence??.5),"minTrackingConfidence"in t&&Mr(this.i,4,t.minTrackingConfidence??.5),"minFacePresenceConfidence"in t&&Mr(this.A,2,t.minFacePresenceConfidence??.5),"outputFaceBlendshapes"in t&&(this.outputFaceBlendshapes=!!t.outputFaceBlendshapes),"outputFacialTransformationMatrixes"in t&&(this.outputFacialTransformationMatrixes=!!t.outputFacialTransformationMatrixes),this.v(t)}G(t,e){return Tc(this),uc(this,t,e),this.m}I(t,e,r){return Tc(this),cc(this,t,r,e),this.m}o(){var t=new po;lo(t,"image_in"),lo(t,"norm_rect"),fo(t,"face_landmarks");var e=new eo;oi(e,na,this.i);var r=new oo;$r(r,2,"mediapipe.tasks.vision.face_landmarker.FaceLandmarkerGraph"),io(r,"IMAGE:image_in"),io(r,"NORM_RECT:norm_rect"),so(r,"NORM_LANDMARKS:face_landmarks"),r.C(e),co(t,r),this.h.attachProtoVectorListener("face_landmarks",(t,e)=>{for(let e of t)t=xo(e),this.m.faceLandmarks.push(Ka(t));nu(this,e)}),this.h.attachEmptyPacketListener("face_landmarks",t=>{nu(this,t)}),this.outputFaceBlendshapes&&(fo(t,"blendshapes"),so(r,"BLENDSHAPES:blendshapes"),this.h.attachProtoVectorListener("blendshapes",(t,e)=>{if(this.outputFaceBlendshapes)for(let e of t)t=Eo(e),this.m.faceBlendshapes.push(Ha(t.h()??[]));nu(this,e)}),this.h.attachEmptyPacketListener("blendshapes",t=>{nu(this,t)})),this.outputFacialTransformationMatrixes&&(fo(t,"face_geometry"),so(r,"FACE_GEOMETRY:face_geometry"),this.h.attachProtoVectorListener("face_geometry",(t,e)=>{if(this.outputFacialTransformationMatrixes)for(let e of t)(t=br(t=Qo(e),Fo,2))&&this.m.facialTransformationMatrixes.push({rows:Cr(t,1)??0??0,columns:Cr(t,2)??0??0,data:ur(t,3,Xt).slice()??[]});nu(this,e)}),this.h.attachEmptyPacketListener("face_geometry",t=>{nu(this,t)})),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};kc.prototype.detectForVideo=kc.prototype.I,kc.prototype.detect=kc.prototype.G,kc.prototype.setOptions=kc.prototype.C,kc.createFromModelPath=function(t,e){return ac(kc,t,e)},kc.createFromModelBuffer=function(t,e){return oc(kc,t,e)},kc.createFromOptions=function(t,e){return sc(kc,t,e)},kc.FACE_LANDMARKS_LIPS=pc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LIPS",kc.FACE_LANDMARKS_LIPS),kc.FACE_LANDMARKS_LEFT_EYE=mc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_EYE",kc.FACE_LANDMARKS_LEFT_EYE),kc.FACE_LANDMARKS_LEFT_EYEBROW=gc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW",kc.FACE_LANDMARKS_LEFT_EYEBROW),kc.FACE_LANDMARKS_LEFT_IRIS=vc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_LEFT_IRIS",kc.FACE_LANDMARKS_LEFT_IRIS),kc.FACE_LANDMARKS_RIGHT_EYE=_c,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE",kc.FACE_LANDMARKS_RIGHT_EYE),kc.FACE_LANDMARKS_RIGHT_EYEBROW=yc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW",kc.FACE_LANDMARKS_RIGHT_EYEBROW),kc.FACE_LANDMARKS_RIGHT_IRIS=Ec,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_RIGHT_IRIS",kc.FACE_LANDMARKS_RIGHT_IRIS),kc.FACE_LANDMARKS_FACE_OVAL=wc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_FACE_OVAL",kc.FACE_LANDMARKS_FACE_OVAL),kc.FACE_LANDMARKS_CONTOURS=Ac,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_CONTOURS",kc.FACE_LANDMARKS_CONTOURS),kc.FACE_LANDMARKS_TESSELATION=bc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$face_landmarker$face_landmarker.FaceLandmarker.FACE_LANDMARKS_TESSELATION",kc.FACE_LANDMARKS_TESSELATION);var Sc=tc([0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]);function Lc(t){t.gestures=[],t.landmarks=[],t.worldLandmarks=[],t.handedness=[]}function xc(t){return 0===t.gestures.length?{gestures:[],landmarks:[],worldLandmarks:[],handedness:[],handednesses:[]}:{gestures:t.gestures,landmarks:t.landmarks,worldLandmarks:t.worldLandmarks,handedness:t.handedness,handednesses:t.handedness}}function Fc(t,e=!0){var r=[];for(let i of t){var n=Eo(i);t=[];for(let r of n.h())n=e&&null!=Cr(r,1)?Cr(r,1)??0:-1,t.push({score:Or(r,2)??0,index:n,categoryName:ge(nr(r,3))??""??"",displayName:ge(nr(r,4))??""??""});r.push(t)}return r}var Ic=class extends dc{constructor(t,e){super(new nc(t,e),"image_in","norm_rect",!1),this.gestures=[],this.landmarks=[],this.worldLandmarks=[],this.handedness=[],Lr(t=this.m=new ca,0,1,e=new Ko),this.A=new ua,Lr(this.m,0,2,this.A),this.G=new ha,Lr(this.A,0,3,this.G),this.u=new aa,Lr(this.A,0,2,this.u),this.i=new oa,Lr(this.m,0,3,this.i),Nr(this.u,3,1),Mr(this.u,2,.5),Mr(this.A,4,.5),Mr(this.G,2,.5)}D(){return"GestureRecognizer"}get baseOptions(){return br(this.m,Ko,1)}set baseOptions(t){Lr(this.m,0,1,t)}C(t){if("numHands"in t&&Nr(this.u,3,t.numHands??1),"minHandDetectionConfidence"in t&&Mr(this.u,2,t.minHandDetectionConfidence??.5),"minTrackingConfidence"in t&&Mr(this.A,4,t.minTrackingConfidence??.5),"minHandPresenceConfidence"in t&&Mr(this.G,2,t.minHandPresenceConfidence??.5),t.cannedGesturesClassifierOptions){var e=new ia,r=e,n=ja(t.cannedGesturesClassifierOptions,br(this.i,ia,3)?.i());Lr(r,0,2,n),Lr(this.i,0,3,e)}else"cannedGesturesClassifierOptions"in t&&br(this.i,ia,3)?.h();return t.customGesturesClassifierOptions?(Lr(r=e=new ia,0,2,n=ja(t.customGesturesClassifierOptions,br(this.i,ia,4)?.i())),Lr(this.i,0,4,e)):"customGesturesClassifierOptions"in t&&br(this.i,ia,4)?.h(),this.v(t)}I(t,e){return Lc(this),uc(this,t,e),xc(this)}M(t,e,r){return Lc(this),cc(this,t,r,e),xc(this)}o(){var t=new po;lo(t,"image_in"),lo(t,"norm_rect"),fo(t,"hand_gestures"),fo(t,"hand_landmarks"),fo(t,"world_hand_landmarks"),fo(t,"handedness");var e=new eo;oi(e,ma,this.m);var r=new oo;$r(r,2,"mediapipe.tasks.vision.gesture_recognizer.GestureRecognizerGraph"),io(r,"IMAGE:image_in"),io(r,"NORM_RECT:norm_rect"),so(r,"HAND_GESTURES:hand_gestures"),so(r,"LANDMARKS:hand_landmarks"),so(r,"WORLD_LANDMARKS:world_hand_landmarks"),so(r,"HANDEDNESS:handedness"),r.C(e),co(t,r),this.h.attachProtoVectorListener("hand_landmarks",(t,e)=>{for(let e of t)t=xo(e),this.landmarks.push(Ka(t));nu(this,e)}),this.h.attachEmptyPacketListener("hand_landmarks",t=>{nu(this,t)}),this.h.attachProtoVectorListener("world_hand_landmarks",(t,e)=>{for(let e of t)t=So(e),this.worldLandmarks.push(Xa(t));nu(this,e)}),this.h.attachEmptyPacketListener("world_hand_landmarks",t=>{nu(this,t)}),this.h.attachProtoVectorListener("hand_gestures",(t,e)=>{this.gestures.push(...Fc(t,!1)),nu(this,e)}),this.h.attachEmptyPacketListener("hand_gestures",t=>{nu(this,t)}),this.h.attachProtoVectorListener("handedness",(t,e)=>{this.handedness.push(...Fc(t)),nu(this,e)}),this.h.attachEmptyPacketListener("handedness",t=>{nu(this,t)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};function Rc(t){return{landmarks:t.landmarks,worldLandmarks:t.worldLandmarks,handednesses:t.handedness,handedness:t.handedness}}Ic.prototype.recognizeForVideo=Ic.prototype.M,Ic.prototype.recognize=Ic.prototype.I,Ic.prototype.setOptions=Ic.prototype.C,Ic.createFromModelPath=function(t,e){return ac(Ic,t,e)},Ic.createFromModelBuffer=function(t,e){return oc(Ic,t,e)},Ic.createFromOptions=function(t,e){return sc(Ic,t,e)},Ic.HAND_CONNECTIONS=Sc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$gesture_recognizer$gesture_recognizer.GestureRecognizer.HAND_CONNECTIONS",Ic.HAND_CONNECTIONS);var Cc=class extends dc{constructor(t,e){super(new nc(t,e),"image_in","norm_rect",!1),this.landmarks=[],this.worldLandmarks=[],this.handedness=[],Lr(t=this.i=new ua,0,1,e=new Ko),this.u=new ha,Lr(this.i,0,3,this.u),this.m=new aa,Lr(this.i,0,2,this.m),Nr(this.m,3,1),Mr(this.m,2,.5),Mr(this.u,2,.5),Mr(this.i,4,.5)}D(){return"HandLandmarker"}get baseOptions(){return br(this.i,Ko,1)}set baseOptions(t){Lr(this.i,0,1,t)}C(t){return"numHands"in t&&Nr(this.m,3,t.numHands??1),"minHandDetectionConfidence"in t&&Mr(this.m,2,t.minHandDetectionConfidence??.5),"minTrackingConfidence"in t&&Mr(this.i,4,t.minTrackingConfidence??.5),"minHandPresenceConfidence"in t&&Mr(this.u,2,t.minHandPresenceConfidence??.5),this.v(t)}A(t,e){return this.landmarks=[],this.worldLandmarks=[],this.handedness=[],uc(this,t,e),Rc(this)}G(t,e,r){return this.landmarks=[],this.worldLandmarks=[],this.handedness=[],cc(this,t,r,e),Rc(this)}o(){var t=new po;lo(t,"image_in"),lo(t,"norm_rect"),fo(t,"hand_landmarks"),fo(t,"world_hand_landmarks"),fo(t,"handedness");var e=new eo;oi(e,ga,this.i);var r=new oo;$r(r,2,"mediapipe.tasks.vision.hand_landmarker.HandLandmarkerGraph"),io(r,"IMAGE:image_in"),io(r,"NORM_RECT:norm_rect"),so(r,"LANDMARKS:hand_landmarks"),so(r,"WORLD_LANDMARKS:world_hand_landmarks"),so(r,"HANDEDNESS:handedness"),r.C(e),co(t,r),this.h.attachProtoVectorListener("hand_landmarks",(t,e)=>{for(let e of t)t=xo(e),this.landmarks.push(Ka(t));nu(this,e)}),this.h.attachEmptyPacketListener("hand_landmarks",t=>{nu(this,t)}),this.h.attachProtoVectorListener("world_hand_landmarks",(t,e)=>{for(let e of t)t=So(e),this.worldLandmarks.push(Xa(t));nu(this,e)}),this.h.attachEmptyPacketListener("world_hand_landmarks",t=>{nu(this,t)}),this.h.attachProtoVectorListener("handedness",(t,e)=>{var r=this.handedness,n=r.push,i=[];for(let e of t){t=Eo(e);let r=[];for(let e of t.h())r.push({score:Or(e,2)??0,index:Cr(e,1)??0??-1,categoryName:ge(nr(e,3))??""??"",displayName:ge(nr(e,4))??""??""});i.push(r)}n.call(r,...i),nu(this,e)}),this.h.attachEmptyPacketListener("handedness",t=>{nu(this,t)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};Cc.prototype.detectForVideo=Cc.prototype.G,Cc.prototype.detect=Cc.prototype.A,Cc.prototype.setOptions=Cc.prototype.C,Cc.createFromModelPath=function(t,e){return ac(Cc,t,e)},Cc.createFromModelBuffer=function(t,e){return oc(Cc,t,e)},Cc.createFromOptions=function(t,e){return sc(Cc,t,e)},Cc.HAND_CONNECTIONS=Sc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$hand_landmarker$hand_landmarker.HandLandmarker.HAND_CONNECTIONS",Cc.HAND_CONNECTIONS);var Oc=tc([0,1],[1,2],[2,3],[3,7],[0,4],[4,5],[5,6],[6,8],[9,10],[11,12],[11,13],[13,15],[15,17],[15,19],[15,21],[17,19],[12,14],[14,16],[16,18],[16,20],[16,22],[18,20],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28],[27,29],[28,30],[29,31],[30,32],[27,31],[28,32]);function Pc(t){t.i={faceLandmarks:[],faceBlendshapes:[],poseLandmarks:[],poseWorldLandmarks:[],poseSegmentationMasks:[],leftHandLandmarks:[],leftHandWorldLandmarks:[],rightHandLandmarks:[],rightHandWorldLandmarks:[]}}function Nc(t){try{if(!t.G)return t.i;t.G(t.i)}finally{ou(t)}}function Dc(t,e){t=xo(t),e.push(Ka(t))}var Mc=class extends dc{constructor(t,e){super(new nc(t,e),"input_frames_image",null,!1),this.i={faceLandmarks:[],faceBlendshapes:[],poseLandmarks:[],poseWorldLandmarks:[],poseSegmentationMasks:[],leftHandLandmarks:[],leftHandWorldLandmarks:[],rightHandLandmarks:[],rightHandWorldLandmarks:[]},this.outputPoseSegmentationMasks=this.outputFaceBlendshapes=!1,Lr(t=this.m=new Ea,0,1,e=new Ko),this.M=new ha,Lr(this.m,0,2,this.M),this.ya=new va,Lr(this.m,0,3,this.ya),this.u=new qo,Lr(this.m,0,4,this.u),this.I=new ta,Lr(this.m,0,5,this.I),this.A=new _a,Lr(this.m,0,6,this.A),this.R=new ya,Lr(this.m,0,7,this.R),Mr(this.u,2,.5),Mr(this.u,3,.3),Mr(this.I,2,.5),Mr(this.A,2,.5),Mr(this.A,3,.3),Mr(this.R,2,.5),Mr(this.M,2,.5)}D(){return"HolisticLandmarker"}get baseOptions(){return br(this.m,Ko,1)}set baseOptions(t){Lr(this.m,0,1,t)}C(t){return"minFaceDetectionConfidence"in t&&Mr(this.u,2,t.minFaceDetectionConfidence??.5),"minFaceSuppressionThreshold"in t&&Mr(this.u,3,t.minFaceSuppressionThreshold??.3),"minFacePresenceConfidence"in t&&Mr(this.I,2,t.minFacePresenceConfidence??.5),"outputFaceBlendshapes"in t&&(this.outputFaceBlendshapes=!!t.outputFaceBlendshapes),"minPoseDetectionConfidence"in t&&Mr(this.A,2,t.minPoseDetectionConfidence??.5),"minPoseSuppressionThreshold"in t&&Mr(this.A,3,t.minPoseSuppressionThreshold??.3),"minPosePresenceConfidence"in t&&Mr(this.R,2,t.minPosePresenceConfidence??.5),"outputPoseSegmentationMasks"in t&&(this.outputPoseSegmentationMasks=!!t.outputPoseSegmentationMasks),"minHandLandmarksConfidence"in t&&Mr(this.M,2,t.minHandLandmarksConfidence??.5),this.v(t)}ea(t,e,r){var n="function"!=typeof e?e:{};return this.G="function"==typeof e?e:r,Pc(this),uc(this,t,n),Nc(this)}xa(t,e,r,n){var i="function"!=typeof r?r:{};return this.G="function"==typeof r?r:n,Pc(this),cc(this,t,i,e),Nc(this)}o(){var t=new po;lo(t,"input_frames_image"),fo(t,"pose_landmarks"),fo(t,"pose_world_landmarks"),fo(t,"face_landmarks"),fo(t,"left_hand_landmarks"),fo(t,"left_hand_world_landmarks"),fo(t,"right_hand_landmarks"),fo(t,"right_hand_world_landmarks");var e=new eo,r=new Ns;$r(r,1,"type.googleapis.com/mediapipe.tasks.vision.holistic_landmarker.proto.HolisticLandmarkerGraphOptions"),function(t,e){if(null!=e)if(Array.isArray(e))sr(t,2,$e(e,0,Be));else{if(!("string"==typeof e||e instanceof F||k(e)))throw Error("invalid value in Any.value field: "+e+" expected a ByteString, a base64 encoded string, a Uint8Array or a jspb array");mr(t,2,ht(e,!1),I())}}(r,this.m.h());var n=new oo;$r(n,2,"mediapipe.tasks.vision.holistic_landmarker.HolisticLandmarkerGraph"),Rr(n,8,Ns,r),io(n,"IMAGE:input_frames_image"),so(n,"POSE_LANDMARKS:pose_landmarks"),so(n,"POSE_WORLD_LANDMARKS:pose_world_landmarks"),so(n,"FACE_LANDMARKS:face_landmarks"),so(n,"LEFT_HAND_LANDMARKS:left_hand_landmarks"),so(n,"LEFT_HAND_WORLD_LANDMARKS:left_hand_world_landmarks"),so(n,"RIGHT_HAND_LANDMARKS:right_hand_landmarks"),so(n,"RIGHT_HAND_WORLD_LANDMARKS:right_hand_world_landmarks"),n.C(e),co(t,n),iu(this,t),this.h.attachProtoListener("pose_landmarks",(t,e)=>{Dc(t,this.i.poseLandmarks),nu(this,e)}),this.h.attachEmptyPacketListener("pose_landmarks",t=>{nu(this,t)}),this.h.attachProtoListener("pose_world_landmarks",(t,e)=>{var r=this.i.poseWorldLandmarks;t=So(t),r.push(Xa(t)),nu(this,e)}),this.h.attachEmptyPacketListener("pose_world_landmarks",t=>{nu(this,t)}),this.outputPoseSegmentationMasks&&(so(n,"POSE_SEGMENTATION_MASK:pose_segmentation_mask"),su(this,"pose_segmentation_mask"),this.h.sa("pose_segmentation_mask",(t,e)=>{this.i.poseSegmentationMasks=[lc(this,t,!0,!this.G)],nu(this,e)}),this.h.attachEmptyPacketListener("pose_segmentation_mask",t=>{this.i.poseSegmentationMasks=[],nu(this,t)})),this.h.attachProtoListener("face_landmarks",(t,e)=>{Dc(t,this.i.faceLandmarks),nu(this,e)}),this.h.attachEmptyPacketListener("face_landmarks",t=>{nu(this,t)}),this.outputFaceBlendshapes&&(fo(t,"extra_blendshapes"),so(n,"FACE_BLENDSHAPES:extra_blendshapes"),this.h.attachProtoListener("extra_blendshapes",(t,e)=>{var r=this.i.faceBlendshapes;this.outputFaceBlendshapes&&(t=Eo(t),r.push(Ha(t.h()??[]))),nu(this,e)}),this.h.attachEmptyPacketListener("extra_blendshapes",t=>{nu(this,t)})),this.h.attachProtoListener("left_hand_landmarks",(t,e)=>{Dc(t,this.i.leftHandLandmarks),nu(this,e)}),this.h.attachEmptyPacketListener("left_hand_landmarks",t=>{nu(this,t)}),this.h.attachProtoListener("left_hand_world_landmarks",(t,e)=>{var r=this.i.leftHandWorldLandmarks;t=So(t),r.push(Xa(t)),nu(this,e)}),this.h.attachEmptyPacketListener("left_hand_world_landmarks",t=>{nu(this,t)}),this.h.attachProtoListener("right_hand_landmarks",(t,e)=>{Dc(t,this.i.rightHandLandmarks),nu(this,e)}),this.h.attachEmptyPacketListener("right_hand_landmarks",t=>{nu(this,t)}),this.h.attachProtoListener("right_hand_world_landmarks",(t,e)=>{var r=this.i.rightHandWorldLandmarks;t=So(t),r.push(Xa(t)),nu(this,e)}),this.h.attachEmptyPacketListener("right_hand_world_landmarks",t=>{nu(this,t)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};Mc.prototype.detectForVideo=Mc.prototype.xa,Mc.prototype.detect=Mc.prototype.ea,Mc.prototype.setOptions=Mc.prototype.C,Mc.createFromModelPath=function(t,e){return ac(Mc,t,e)},Mc.createFromModelBuffer=function(t,e){return oc(Mc,t,e)},Mc.createFromOptions=function(t,e){return sc(Mc,t,e)},Mc.HAND_CONNECTIONS=Sc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.HAND_CONNECTIONS",Mc.HAND_CONNECTIONS),Mc.POSE_CONNECTIONS=Oc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.POSE_CONNECTIONS",Mc.POSE_CONNECTIONS),Mc.FACE_LANDMARKS_LIPS=pc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LIPS",Mc.FACE_LANDMARKS_LIPS),Mc.FACE_LANDMARKS_LEFT_EYE=mc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_EYE",Mc.FACE_LANDMARKS_LEFT_EYE),Mc.FACE_LANDMARKS_LEFT_EYEBROW=gc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_EYEBROW",Mc.FACE_LANDMARKS_LEFT_EYEBROW),Mc.FACE_LANDMARKS_LEFT_IRIS=vc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_LEFT_IRIS",Mc.FACE_LANDMARKS_LEFT_IRIS),Mc.FACE_LANDMARKS_RIGHT_EYE=_c,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_EYE",Mc.FACE_LANDMARKS_RIGHT_EYE),Mc.FACE_LANDMARKS_RIGHT_EYEBROW=yc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW",Mc.FACE_LANDMARKS_RIGHT_EYEBROW),Mc.FACE_LANDMARKS_RIGHT_IRIS=Ec,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_RIGHT_IRIS",Mc.FACE_LANDMARKS_RIGHT_IRIS),Mc.FACE_LANDMARKS_FACE_OVAL=wc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_FACE_OVAL",Mc.FACE_LANDMARKS_FACE_OVAL),Mc.FACE_LANDMARKS_CONTOURS=Ac,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_CONTOURS",Mc.FACE_LANDMARKS_CONTOURS),Mc.FACE_LANDMARKS_TESSELATION=bc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$holistic_landmarker$holistic_landmarker.HolisticLandmarker.FACE_LANDMARKS_TESSELATION",Mc.FACE_LANDMARKS_TESSELATION);var $c=class extends dc{constructor(t,e){super(new nc(t,e),"input_image","norm_rect",!0),this.m={classifications:[]},Lr(t=this.i=new ba,0,1,e=new Ko)}D(){return"ImageClassifier"}get baseOptions(){return br(this.i,Ko,1)}set baseOptions(t){Lr(this.i,0,1,t)}C(t){return Lr(this.i,0,2,ja(t,br(this.i,Uo,2))),this.v(t)}u(t,e){return this.m={classifications:[]},uc(this,t,e),this.m}A(t,e,r){return this.m={classifications:[]},cc(this,t,r,e),this.m}o(){var t=new po;lo(t,"input_image"),lo(t,"norm_rect"),fo(t,"classifications");var e=new eo;oi(e,Ta,this.i);var r=new oo;$r(r,2,"mediapipe.tasks.vision.image_classifier.ImageClassifierGraph"),io(r,"IMAGE:input_image"),io(r,"NORM_RECT:norm_rect"),so(r,"CLASSIFICATIONS:classifications"),r.C(e),co(t,r),this.h.attachProtoListener("classifications",(t,e)=>{this.m=Va(Oo(t)),nu(this,e)}),this.h.attachEmptyPacketListener("classifications",t=>{nu(this,t)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};$c.prototype.classifyForVideo=$c.prototype.A,$c.prototype.classify=$c.prototype.u,$c.prototype.setOptions=$c.prototype.C,$c.createFromModelPath=function(t,e){return ac($c,t,e)},$c.createFromModelBuffer=function(t,e){return oc($c,t,e)},$c.createFromOptions=function(t,e){return sc($c,t,e)};var Uc=class extends dc{constructor(t,e){super(new nc(t,e),"image_in","norm_rect",!0),this.i=new ka,this.embeddings={embeddings:[]},Lr(t=this.i,0,1,e=new Ko)}D(){return"ImageEmbedder"}get baseOptions(){return br(this.i,Ko,1)}set baseOptions(t){Lr(this.i,0,1,t)}C(t){var e=this.i,r=br(this.i,jo,2);return r=r?ze(r):new jo,void 0!==t.l2Normalize?sr(r,1,zt(t.l2Normalize)):"l2Normalize"in t&&sr(r,1),void 0!==t.quantize?sr(r,2,zt(t.quantize)):"quantize"in t&&sr(r,2),Lr(e,0,2,r),this.v(t)}m(t,e){return uc(this,t,e),this.embeddings}u(t,e,r){return cc(this,t,r,e),this.embeddings}o(){var t=new po;lo(t,"image_in"),lo(t,"norm_rect"),fo(t,"embeddings_out");var e=new eo;oi(e,Sa,this.i);var r=new oo;$r(r,2,"mediapipe.tasks.vision.image_embedder.ImageEmbedderGraph"),io(r,"IMAGE:image_in"),io(r,"NORM_RECT:norm_rect"),so(r,"EMBEDDINGS:embeddings_out"),r.C(e),co(t,r),this.h.attachProtoListener("embeddings_out",(t,e)=>{t=$o(t),this.embeddings=function(t){return{embeddings:kr(t,Do,1).map(t=>{var e={headIndex:Cr(t,3)??0??-1,headName:ge(nr(t,4))??""??""};if(hr(t,1,Mo))t=ur(t=Pr(t,Po,1,Mo),1,Xt),e.floatEmbedding=t.slice();else{let r=new Uint8Array(0);e.quantizedEmbedding=Pr(t,No,2,Mo)?.h()?.j()??r}return e}),timestampMs:Ga(nr(t,2,void 0,le)??er)}}(t),nu(this,e)}),this.h.attachEmptyPacketListener("embeddings_out",t=>{nu(this,t)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};Uc.cosineSimilarity=function(t,e){if(t.floatEmbedding&&e.floatEmbedding)t=Ya(t.floatEmbedding,e.floatEmbedding);else{if(!t.quantizedEmbedding||!e.quantizedEmbedding)throw Error("Cannot compute cosine similarity between quantized and float embeddings.");t=Ya(za(t.quantizedEmbedding),za(e.quantizedEmbedding))}return t},Uc.prototype.embedForVideo=Uc.prototype.u,Uc.prototype.embed=Uc.prototype.m,Uc.prototype.setOptions=Uc.prototype.C,Uc.createFromModelPath=function(t,e){return ac(Uc,t,e)},Uc.createFromModelBuffer=function(t,e){return oc(Uc,t,e)},Uc.createFromOptions=function(t,e){return sc(Uc,t,e)};var Bc=class{constructor(t,e,r){this.confidenceMasks=t,this.categoryMask=e,this.qualityScores=r}close(){this.confidenceMasks?.forEach(t=>{t.close()}),this.categoryMask?.close()}};function jc(t){var e=function(t){return kr(t,oo,1)}(t.ga()).filter(t=>(ge(nr(t,1))??"").includes("mediapipe.tasks.TensorsToSegmentationCalculator"));if(t.u=[],e.length>1)throw Error("The graph has more than one mediapipe.tasks.TensorsToSegmentationCalculator.");1===e.length&&(br(e[0],eo,7)?.v()?.h()??new Map).forEach((e,r)=>{t.u[Number(r)]=ge(nr(e,1))??""})}function Gc(t){t.categoryMask=void 0,t.confidenceMasks=void 0,t.qualityScores=void 0}function Hc(t){try{let e=new Bc(t.confidenceMasks,t.categoryMask,t.qualityScores);if(!t.m)return e;t.m(e)}finally{ou(t)}}Bc.prototype.close=Bc.prototype.close;var Vc=class extends dc{constructor(t,e){super(new nc(t,e),"image_in","norm_rect",!1),this.u=[],this.outputCategoryMask=!1,this.outputConfidenceMasks=!0,this.i=new Ra,this.I=new La,Lr(this.i,0,3,this.I),Lr(t=this.i,0,1,e=new Ko)}D(){return"ImageSegmenter"}get baseOptions(){return br(this.i,Ko,1)}set baseOptions(t){Lr(this.i,0,1,t)}C(t){return void 0!==t.displayNamesLocale?sr(this.i,2,me(t.displayNamesLocale)):"displayNamesLocale"in t&&sr(this.i,2),"outputCategoryMask"in t&&(this.outputCategoryMask=t.outputCategoryMask??!1),"outputConfidenceMasks"in t&&(this.outputConfidenceMasks=t.outputConfidenceMasks??!0),super.v(t)}J(){jc(this)}segment(t,e,r){var n="function"!=typeof e?e:{};return this.m="function"==typeof e?e:r,Gc(this),uc(this,t,n),Hc(this)}G(t,e,r,n){var i="function"!=typeof r?r:{};return this.m="function"==typeof r?r:n,Gc(this),cc(this,t,i,e),Hc(this)}A(){return this.u}o(){var t=new po;lo(t,"image_in"),lo(t,"norm_rect");var e=new eo;oi(e,Ca,this.i);var r=new oo;$r(r,2,"mediapipe.tasks.vision.image_segmenter.ImageSegmenterGraph"),io(r,"IMAGE:image_in"),io(r,"NORM_RECT:norm_rect"),r.C(e),co(t,r),iu(this,t),this.outputConfidenceMasks&&(fo(t,"confidence_masks"),so(r,"CONFIDENCE_MASKS:confidence_masks"),su(this,"confidence_masks"),this.h.ta("confidence_masks",(t,e)=>{this.confidenceMasks=t.map(t=>lc(this,t,!0,!this.m)),nu(this,e)}),this.h.attachEmptyPacketListener("confidence_masks",t=>{this.confidenceMasks=[],nu(this,t)})),this.outputCategoryMask&&(fo(t,"category_mask"),so(r,"CATEGORY_MASK:category_mask"),su(this,"category_mask"),this.h.sa("category_mask",(t,e)=>{this.categoryMask=lc(this,t,!1,!this.m),nu(this,e)}),this.h.attachEmptyPacketListener("category_mask",t=>{this.categoryMask=void 0,nu(this,t)})),fo(t,"quality_scores"),so(r,"QUALITY_SCORES:quality_scores"),this.h.attachFloatVectorListener("quality_scores",(t,e)=>{this.qualityScores=t,nu(this,e)}),this.h.attachEmptyPacketListener("quality_scores",t=>{this.categoryMask=void 0,nu(this,t)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};Vc.prototype.getLabels=Vc.prototype.A,Vc.prototype.segmentForVideo=Vc.prototype.G,Vc.prototype.segment=Vc.prototype.segment,Vc.prototype.setOptions=Vc.prototype.C,Vc.createFromModelPath=function(t,e){return ac(Vc,t,e)},Vc.createFromModelBuffer=function(t,e){return oc(Vc,t,e)},Vc.createFromOptions=function(t,e){return sc(Vc,t,e)};var Wc={0:0,1:1,2:2,3:3};function Kc(){return $h()?void 0:document.createElement("canvas")}var Xc=class extends au{constructor(t,e){super(new Jh(t,e)),this.u=new Eu,this.delegate="CPU",this.i=0,this.baseOptions=new Ko,this.A=this.m=0}D(){return"InteractiveSegmenter"}get l(){return this.h.l}C(t){return this.delegate=t.baseOptions?.delegate??"CPU",super.v(t)}G(t){if(0===this.i)throw Error("Segmenter is not initialized.");var e;if(0!==this.m&&(this.l._free(this.m),this.m=0),!(e="undefined"!=typeof ImageData&&t instanceof ImageData))if("object"!=typeof t||null===t)e=!1;else{e=t.data;var r=t.width,n=t.height;e=Number.isInteger(r)&&r>0&&Number.isInteger(n)&&n>0&&(e instanceof Uint8ClampedArray||e instanceof Uint8Array)}if(e)e=t.width,r=t.height,t=t.data;else{if([e,r]=Bh(t),"undefined"!=typeof OffscreenCanvas)n=new OffscreenCanvas(e,r);else{if("undefined"==typeof document)throw Error("Canvas is not supported in this environment.");n=document.createElement("canvas")}if(n.width=e,n.height=r,!(n=n.getContext("2d")))throw Error("Canvas 2D context is not supported in this environment.");n.drawImage(t,0,0),t=n.getImageData(0,0,e,r).data}if(!t)throw Error("Unsupported image source or failed to extract image pixels.");n=function({Ga:t,width:e,height:r}){if(e<=0||r<=0)throw Error(`Invalid image dimensions: ${e}x${r}. Dimensions must be positive.`);if(t%(e*r)!==0)throw Error(`Invalid image dimensions or pixel data length. Pixel data length ${t} is not a multiple of the number of pixels (${e*r}).`);if(4!==(t/=e*r)&&3!==t&&1!==t)throw Error(`Invalid image dimensions or pixel data length. Calculated channels: ${t}. Expected 1, 3, or 4.`);return t}({Ga:t.length,width:e,height:r});var i=this.l._malloc(t.length);if(this.l.HEAPU8.set(t,i),this.m=i,!this.l._interactive_segmenter_set_image(this.i,i,e,r,n))throw Error("Failed to set image on native engine.")}segment(t){if(0===this.i)throw Error("Segmenter is not initialized.");var e=function(t){t=t.map(({isCompleted:t,brushMode:e,point:r})=>{e=Wc[e]??0,r=r.map(({x:t,y:e})=>{var r=new Oa;return mr(r,1,null==t?t:Kt(t),0),mr(r,2,null==e?e:Kt(e),0),r});var n=new Pa;return mr(n,3,zt(t),!1),mr(n,1,Jt(e),0),Fr(n,2,r),n});var e=new Na;return Fr(e,1,t),Da(e)}(t);t=this.l._malloc(e.length),this.l.HEAPU8.set(e,t);var r=this.l._malloc(12),n=r+4,i=r+8,s=0,o=this.A++;try{if(this.j&&("GPU"===this.delegate?this.j.la(o):this.j.ka(o)),0===(s=this.l._interactive_segmenter_segment(this.i,t,e.length,r,n,i)))throw Error("Segmentation failed.");this.j?.ma(o);let h=this.l.HEAPU32[r/4],u=this.l.HEAPU32[n/4];var a=new Float32Array(this.l.HEAPU8.buffer,s,this.l.HEAPU32[i/4]/4);let c=new Float32Array(a);if(a=h*u,(c instanceof Uint8Array||c instanceof Float32Array)&&c.length!==a)throw Error("Unsupported channel count: "+c.length/a);return new Cu([c],!0,!1,this.h.l.canvas??void 0,this.u,h,u)}finally{0!==t&&this.l._free(t),0!==r&&this.l._free(r),0!==s&&this.l._free(s)}}o(){0!==this.i&&(this.j?.ia(),this.l._interactive_segmenter_close(this.i),this.i=0),0!==this.m&&(this.l._free(this.m),this.m=0);var t=new Ho;if("GPU"===this.delegate){var e=new Vs;xr(t,2,Vo,e)}else Nr(e=new Qs,1,4),xr(t,1,Vo,e);if(Lr(this.baseOptions,0,3,t),t=Yo(this.baseOptions),e=this.l._malloc(t.length),this.l.HEAPU8.set(t,e),this.i=this.l._interactive_segmenter_create(e,t.length),this.l._free(e),0===this.i)throw Error("Failed to create native InteractiveSegmenter engine.");this.j?.ja()}close(){0!==this.i&&(this.l._interactive_segmenter_close(this.i),this.i=0),0!==this.m&&(this.l._free(this.m),this.m=0),this.u.close(),super.close()}};async function zc(t){var e=t.modelAssetBuffer;if(t=t.modelAssetPath,e&&t)throw Error("Cannot set both baseOptions.modelAssetPath and baseOptions.modelAssetBuffer.");if(e instanceof Uint8Array)return e;if(e)return async function(t){for(var e=[],r=0;;){let{done:n,value:i}=await t.read();if(n)break;e.push(i),r+=i.byteLength}t=new Uint8Array(r),r=0;for(let n of e)t.set(n,r),r+=n.byteLength;return t}(e);if(!t)throw Error("Specify either baseOptions.modelAssetPath or modelAssetBuffer.");if(!(e=await fetch(t.toString())).ok)throw Error(`Failed to fetch model (${e.status}): ${t}`);return new Uint8Array(await e.arrayBuffer())}function Yc(t,e){if(!Number.isInteger(e)||e<=0||e>2**31-1)throw Error(`Cannot allocate ${e} bytes of Wasm memory.`);if(!(t=t._malloc(e)))throw Error(`Failed to allocate ${e} bytes of Wasm memory.`);return t}function qc(t){if(!Number.isInteger(t)||t<-(2**31)||t>2**31-1)throw Error(`The object id must be a 32-bit integer, got ${t}.`)}async function Jc(t,e){var r=e.baseOptions??{},n=function(t){if("CPU"!==(t=t??"GPU")&&"GPU"!==t)throw Error(`Unsupported delegate: ${String(t)}`);return t}(r.delegate),i=e.gpuOptions?.device,s=function(t){switch(t){case"NONE":return 0;case"OBJECT_MASKS":return 1;case"CATEGORY_MASK":return 2;default:throw Error(`Unsupported maskType: ${t}`)}}(e.maskType??"OBJECT_MASKS"),o=e.maskColors??[];for(var a of o)if(4!==a.length)throw Error("Each maskColors entry must be [r, g, b, a].");if(0===(r=await zc(r)).byteLength)throw Error("The model asset is empty.");(a=await Xh(sl,t.wasmLoaderPath,null,null,{locateFile:e=>e.endsWith(".wasm")?t.wasmBinaryPath.toString():e})).delegate=n,a.i=Rh("MaskTracker","VIDEO",a.ha());var h=a.h,u=0,c=0;try{if("GPU"===n&&i)h.preinitializedWebGPUDevice=i;else if("GPU"===n){let t=void 0!==h.preinitializedWebGPUDevice;if(!await cu(h))throw Error("The GPU delegate needs WebGPU on a hardware GPU, which is not available.");t||(a.u=h.preinitializedWebGPUDevice??null)}if(u=Yc(h,r.byteLength),h.HEAPU8.set(r,u),o.length>0)for(c=Yc(h,4*o.length*4),i=0;i<o.length;++i)h.HEAPF32.set(o[i],(c>>2)+4*i);let t=await h.ccall("mask_tracker_create","number","number number number number number number number".split(" "),[u,r.byteLength,"GPU"===n?1:0,s,!1===e.enableRoiTracking?0:1,c,o.length],{async:!0});if(!t)throw Error(`MaskTracker.create failed: ${Zc(a)}`);return a.handle=t,a.i.ja(),a}catch(t){try{a.i.close()}finally{Qc(a)}throw t}finally{u&&h._free(u),c&&h._free(c)}}function Zc(t,e=0){return t.D.splice(e).join(" ")||"Unknown error"}function Qc(t){var e=t.u;e&&(t.u=null,(t=t.h).preinitializedWebGPUDevice===e&&(t.preinitializedWebGPUDevice=void 0),t="object"==typeof(t=globalThis.Module)&&null!==t?t:null,t?.preinitializedWebGPUDevice===e&&(t.preinitializedWebGPUDevice=void 0),e.destroy())}function tl(t,e,r,n,i){var s=t.D.length;if(r=t.h.ccall(r,"number",n,i),t=Zc(t,s),!r)throw Error(`${e} failed: ${t}`)}function el(t){if(!t.handle||t.m)throw Error("MaskTracker is closed.")}function rl(t,e,r,n,i){var s=i.positivePoints??[],o=i.negativePoints??[],a=s.length+o.length,h=0;try{if(a>0){let e=(h=Yc(t.h,3*a*4))>>2;for(let r=0;r<s.length;++r)t.h.HEAPF32[e]=s[r].x,t.h.HEAPF32[e+1]=s[r].y,t.h.HEAPF32[e+2]=1,e+=3;for(s=0;s<o.length;++s)t.h.HEAPF32[e]=o[s].x,t.h.HEAPF32[e+1]=o[s].y,t.h.HEAPF32[e+2]=0,e+=3}let u=i.box;tl(t,e,r,"number number number number number number number number number".split(" "),[t.handle,n,h,a,u?1:0,u?u.left:0,u?u.top:0,u?u.right:0,u?u.bottom:0])}finally{h&&t.h._free(h)}}function nl(t,e,r,n,i){var s=i.positiveStrokes??[];i=i.negativeStrokes??[];var o=[...s,...i],a=0;for(var h of o)a+=h.points.length;var u=h=0;try{o.length>0&&(h=Yc(t.h,4*o.length)),a>0&&(u=Yc(t.h,2*a*4)),a=u>>2;for(let e=0;e<o.length;++e){let r=o[e].points;t.h.HEAP32[(h>>2)+e]=r.length;for(let e of r)t.h.HEAPF32[a]=e.x,t.h.HEAPF32[a+1]=e.y,a+=2}tl(t,e,r,"number number number number number number".split(" "),[t.handle,n,u,h,s.length,i.length])}finally{h&&t.h._free(h),u&&t.h._free(u)}}function il(t){if(!t.H){t.H=!0;try{if(t.j&&(t.h._free(t.j),t.j=0,t.F=0),t.handle){let e=t.handle;t.handle=0,t.h.ccall("mask_tracker_close",null,["number"],[e])}}finally{try{t.i?.ia(),t.i?.close()}finally{Qc(t)}}}}Xc.prototype.close=Xc.prototype.close,Xc.prototype.segment=Xc.prototype.segment,Xc.prototype.setImage=Xc.prototype.G,Xc.prototype.setOptions=Xc.prototype.C,Xc.createFromModelPath=async function(t,e){var{O:r,value:n}=await eh(t,e,()=>Qa());return Qh(Xc,Kc(),r,{baseOptions:{modelAssetPath:n}})},Xc.createFromModelBuffer=async function(t,e){var{O:r,value:n}=await eh(t,e,()=>Qa());return Qh(Xc,Kc(),r,{baseOptions:{modelAssetBuffer:n}})},Xc.createFromOptions=async function(t,e){var{O:r,value:n}=await eh(t,e,()=>Qa());return t=n.canvas??Kc(),Qh(Xc,t,r,n)};var sl=class{constructor(t){this.handle=0,this.delegate="GPU",this.J=0,this.u=null,this.U=new Ja,this.H=this.m=this.A=!1,this.F=this.j=0,this.v=this.o=null,this.D=[],this.h=t,this.h.errorListener=(t,e)=>{this.D.push(e)}}G(t,e){el(this),qc(t),rl(this,`addObject(${t})`,"mask_tracker_add_object",t,e)}L(t,e){el(this),qc(t),nl(this,`addObjectFromStrokes(${t})`,"mask_tracker_add_object_from_strokes",t,e)}ca(t,e){el(this),qc(t),rl(this,`updateObject(${t})`,"mask_tracker_update_object",t,e)}ea(t,e){el(this),qc(t),nl(this,`updateObjectFromStrokes(${t})`,"mask_tracker_update_object_from_strokes",t,e)}M(){return el(this),0!==this.h.ccall("mask_tracker_supports_strokes","number",["number"],[this.handle])}I(t){el(this),qc(t),tl(this,`removeObject(${t})`,"mask_tracker_remove_object",["number","number"],[this.handle,t])}K(){el(this),tl(this,"reset()","mask_tracker_reset",["number"],[this.handle])}async R(t,e){if(el(this),!Number.isFinite(e)||Math.abs(e)>Number.MAX_SAFE_INTEGER)throw Error(`timestampMs must be a finite number, got ${e}.`);var r=function(t,e){if("undefined"!=typeof ImageData?e instanceof ImageData:"data"in e)return e;var r="undefined"!=typeof HTMLVideoElement&&e instanceof HTMLVideoElement?e.videoWidth:e.width,n="undefined"!=typeof HTMLVideoElement&&e instanceof HTMLVideoElement?e.videoHeight:e.height;if(r<=0||n<=0)throw Error("Input video/canvas has zero dimensions.");if(!t.o)if("undefined"!=typeof document){var i=document.createElement("canvas");t.o=i,t.v=i.getContext("2d",{willReadFrequently:!0})}else{if("undefined"==typeof OffscreenCanvas)throw Error("Canvas is not supported in this environment.");i=new OffscreenCanvas(r,n),t.o=i,t.v=i.getContext("2d",{willReadFrequently:!0})}if(t.o.width===r&&t.o.height===n||(t.o.width=r,t.o.height=n),!t.v)throw Error("Failed to obtain 2D canvas context.");return t.v.clearRect(0,0,r,n),t.v.drawImage(e,0,0,r,n),t.v.getImageData(0,0,r,n)}(this,t);t=r.width;var n=r.height,i=r.data,s=i.byteLength;if(!(i instanceof Uint8ClampedArray)||t<=0||n<=0||s!==t*n*4)throw Error("The input image must hold 8-bit RGBA pixels.");return await async function(t,e){return new Promise((r,n)=>{t.j.push(()=>{e().then(r,n).finally(()=>{t.h=!1,qa(t)})}),qa(t)})}(this.U,()=>async function(t,e,r){el(t);var n=e.width,i=e.height,s=(e=e.data).byteLength;s>t.F&&(t.j&&(t.h._free(t.j),t.j=0,t.F=0),t.j=Yc(t.h,s),t.F=s),t.h.HEAPU8.set(e,t.j),t.A=!0;try{var o=t.J++;"GPU"===t.delegate?t.i?.la(o):t.i?.ka(o);try{var a=await t.h.ccall("mask_tracker_track_for_video","number","number number number number number number".split(" "),[t.handle,t.j,s,n,i,r],{async:!0})}catch(e){throw t.D.length=0,e}if(!a)throw Error(`trackForVideo() failed: ${Zc(t)}`);t.D.length=0,t.i?.ma(o);let e=t.h.ccall("mask_tracker_result_object_count","number",["number"],[t.handle]),h=t.h.ccall("mask_tracker_result_mask_width","number",["number"],[t.handle]),u=t.h.ccall("mask_tracker_result_mask_height","number",["number"],[t.handle]),c=Yc(t.h,28);n=c+4,i=[];try{for(o=0;o<e;++o){if(!t.h.ccall("mask_tracker_result_object_meta","number",["number","number","number","number"],[t.handle,o,c,n]))throw Error(`trackForVideo() failed to read object ${o}.`);a=n>>2;let e,r=t.h.ccall("mask_tracker_result_object_mask_ptr","number",["number","number"],[t.handle,o]);if(r&&h>0&&u>0){let n=new Uint8ClampedArray(h*u*4);n.set(t.h.HEAPU8.subarray(r,r+n.length)),e=new ImageData(n,h,u)}i.push({id:t.h.HEAP32[c>>2],score:t.h.HEAPF32[a],iouPrediction:t.h.HEAPF32[a+1],boundingBox:{left:t.h.HEAPF32[a+2],top:t.h.HEAPF32[a+3],right:t.h.HEAPF32[a+4],bottom:t.h.HEAPF32[a+5]},mask:e})}}finally{t.h._free(c)}let l,d=t.h.ccall("mask_tracker_result_category_mask_ptr","number",["number"],[t.handle]);if(d&&h>0&&u>0){let e=new Uint8ClampedArray(h*u*4);e.set(t.h.HEAPU8.subarray(d,d+e.length)),l=new ImageData(e,h,u)}return{objects:i,categoryMask:l,timestampMs:r}}finally{if(t.A=!1,t.m)try{il(t)}catch(t){console.error("MaskTracker.close() failed:",t)}}}(this,r,e))}close(){this.m||(this.m=!0,this.A||il(this))}ha(){if("function"==typeof this.h._mediapipeLoggerGetEncodedApiKey)try{let t=this.h._mediapipeLoggerGetEncodedApiKey();return t?atob(this.h.UTF8ToString(t)):void 0}catch{}}};sl.prototype.close=sl.prototype.close,sl.prototype.trackForVideo=sl.prototype.R,sl.prototype.reset=sl.prototype.K,sl.prototype.removeObject=sl.prototype.I,sl.prototype.supportsStrokes=sl.prototype.M,sl.prototype.updateObjectFromStrokes=sl.prototype.ea,sl.prototype.updateObject=sl.prototype.ca,sl.prototype.addObjectFromStrokes=sl.prototype.L,sl.prototype.addObject=sl.prototype.G,sl.createFromModelBuffer=function(t,e,r="GPU"){return Jc(t,{baseOptions:{modelAssetBuffer:e,delegate:r}})},sl.createFromModelPath=function(t,e,r="GPU"){return Jc(t,{baseOptions:{modelAssetPath:e,delegate:r}})},sl.createFromOptions=Jc;var ol=class extends dc{constructor(t,e){super(new nc(t,e),"input_frame_gpu","norm_rect",!1),this.m={detections:[]},Lr(t=this.i=new Ma,0,1,e=new Ko)}D(){return"ObjectDetector"}get baseOptions(){return br(this.i,Ko,1)}set baseOptions(t){Lr(this.i,0,1,t)}C(t){return void 0!==t.displayNamesLocale?sr(this.i,2,me(t.displayNamesLocale)):"displayNamesLocale"in t&&sr(this.i,2),void 0!==t.maxResults?Nr(this.i,3,t.maxResults):"maxResults"in t&&sr(this.i,3),void 0!==t.scoreThreshold?Mr(this.i,4,t.scoreThreshold):"scoreThreshold"in t&&sr(this.i,4),void 0!==t.categoryAllowlist?Ur(this.i,5,t.categoryAllowlist):"categoryAllowlist"in t&&sr(this.i,5),void 0!==t.categoryDenylist?Ur(this.i,6,t.categoryDenylist):"categoryDenylist"in t&&sr(this.i,6),this.v(t)}u(t,e){return this.m={detections:[]},uc(this,t,e),this.m}A(t,e,r){return this.m={detections:[]},cc(this,t,r,e),this.m}o(){var t=new po;lo(t,"input_frame_gpu"),lo(t,"norm_rect"),fo(t,"detections");var e=new eo;oi(e,$a,this.i);var r=new oo;$r(r,2,"mediapipe.tasks.vision.ObjectDetectorGraph"),io(r,"IMAGE:input_frame_gpu"),io(r,"NORM_RECT:norm_rect"),so(r,"DETECTIONS:detections"),r.C(e),co(t,r),this.h.attachProtoVectorListener("detections",(t,e)=>{for(let e of t)t=To(e),this.m.detections.push(Wa(t));nu(this,e)}),this.h.attachEmptyPacketListener("detections",t=>{nu(this,t)}),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};ol.prototype.detectForVideo=ol.prototype.A,ol.prototype.detect=ol.prototype.u,ol.prototype.setOptions=ol.prototype.C,ol.createFromModelPath=function(t,e){return ac(ol,t,e)},ol.createFromModelBuffer=function(t,e){return oc(ol,t,e)},ol.createFromOptions=function(t,e){return sc(ol,t,e)};var al=class{constructor(t,e,r){this.landmarks=t,this.worldLandmarks=e,this.segmentationMasks=r}close(){this.segmentationMasks?.forEach(t=>{t.close()})}};function hl(t){t.landmarks=[],t.worldLandmarks=[],t.segmentationMasks=void 0}function ul(t){try{let e=new al(t.landmarks,t.worldLandmarks,t.segmentationMasks);if(!t.u)return e;t.u(e)}finally{ou(t)}}al.prototype.close=al.prototype.close;var cl=class extends dc{constructor(t,e){super(new nc(t,e),"image_in","norm_rect",!1),this.landmarks=[],this.worldLandmarks=[],this.outputSegmentationMasks=!1,Lr(t=this.i=new Ua,0,1,e=new Ko),this.A=new ya,Lr(this.i,0,3,this.A),this.m=new _a,Lr(this.i,0,2,this.m),Nr(this.m,4,1),Mr(this.m,2,.5),Mr(this.A,2,.5),Mr(this.i,4,.5)}D(){return"PoseLandmarker"}get baseOptions(){return br(this.i,Ko,1)}set baseOptions(t){Lr(this.i,0,1,t)}C(t){return"numPoses"in t&&Nr(this.m,4,t.numPoses??1),"minPoseDetectionConfidence"in t&&Mr(this.m,2,t.minPoseDetectionConfidence??.5),"minTrackingConfidence"in t&&Mr(this.i,4,t.minTrackingConfidence??.5),"minPosePresenceConfidence"in t&&Mr(this.A,2,t.minPosePresenceConfidence??.5),"outputSegmentationMasks"in t&&(this.outputSegmentationMasks=t.outputSegmentationMasks??!1),this.v(t)}G(t,e,r){var n="function"!=typeof e?e:{};return this.u="function"==typeof e?e:r,hl(this),uc(this,t,n),ul(this)}I(t,e,r,n){var i="function"!=typeof r?r:{};return this.u="function"==typeof r?r:n,hl(this),cc(this,t,i,e),ul(this)}o(){var t=new po;lo(t,"image_in"),lo(t,"norm_rect"),fo(t,"normalized_landmarks"),fo(t,"world_landmarks"),fo(t,"segmentation_masks");var e=new eo;oi(e,Ba,this.i);var r=new oo;$r(r,2,"mediapipe.tasks.vision.pose_landmarker.PoseLandmarkerGraph"),io(r,"IMAGE:image_in"),io(r,"NORM_RECT:norm_rect"),so(r,"NORM_LANDMARKS:normalized_landmarks"),so(r,"WORLD_LANDMARKS:world_landmarks"),r.C(e),co(t,r),iu(this,t),this.h.attachProtoVectorListener("normalized_landmarks",(t,e)=>{this.landmarks=[];for(let e of t)t=xo(e),this.landmarks.push(Ka(t));nu(this,e)}),this.h.attachEmptyPacketListener("normalized_landmarks",t=>{this.landmarks=[],nu(this,t)}),this.h.attachProtoVectorListener("world_landmarks",(t,e)=>{this.worldLandmarks=[];for(let e of t)t=So(e),this.worldLandmarks.push(Xa(t));nu(this,e)}),this.h.attachEmptyPacketListener("world_landmarks",t=>{this.worldLandmarks=[],nu(this,t)}),this.outputSegmentationMasks&&(so(r,"SEGMENTATION_MASK:segmentation_masks"),su(this,"segmentation_masks"),this.h.ta("segmentation_masks",(t,e)=>{this.segmentationMasks=t.map(t=>lc(this,t,!0,!this.u)),nu(this,e)}),this.h.attachEmptyPacketListener("segmentation_masks",t=>{this.segmentationMasks=[],nu(this,t)})),t=t.h(),this.setGraph(new Uint8Array(t),!0)}};cl.prototype.detectForVideo=cl.prototype.I,cl.prototype.detect=cl.prototype.G,cl.prototype.setOptions=cl.prototype.C,cl.createFromModelPath=function(t,e){return ac(cl,t,e)},cl.createFromModelBuffer=function(t,e){return oc(cl,t,e)},cl.createFromOptions=function(t,e){return sc(cl,t,e)},cl.POSE_CONNECTIONS=Oc,r("module$exports$google3$third_party$mediapipe$tasks$web$vision$pose_landmarker$pose_landmarker.PoseLandmarker.POSE_CONNECTIONS",cl.POSE_CONNECTIONS),exports.DrawingUtils=Hu,exports.FaceDetector=fc,exports.FaceLandmarker=kc,exports.FilesetResolver=th,exports.GestureRecognizer=Ic,exports.HandLandmarker=Cc,exports.HolisticLandmarker=Mc,exports.ImageClassifier=$c,exports.ImageEmbedder=Uc,exports.ImageSegmenter=Vc,exports.ImageSegmenterResult=Bc,exports.InteractiveSegmenter=Xc,exports.MPImage=Zu,exports.MPMask=Cu,exports.MaskTracker=sl,exports.ObjectDetector=ol,exports.PoseLandmarker=cl,exports.TaskRunner=au,exports.VisionTaskRunner=dc;


;Object.assign(vision_, module.exports, exports); })({}, { exports: {} });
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
