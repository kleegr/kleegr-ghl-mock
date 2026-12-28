import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import { createHash } from 'crypto';

/**
 * `npm run build:page` makes plain files that run inside another page: one script,
 * one style sheet, the letters inside it, relative addresses, nothing from outside.
 */
const plainFiles = (): Plugin => ({
  name: 'plain-files',
  enforce: 'post',
  transformIndexHtml: (html) =>
    html
      .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, '<script defer src="$1"></script>')
      .replace(/ crossorigin(?=[ >])/g, '')
      .replace(/\s*<link rel="manifest"[^>]*>/, '')
      // its looks may not hold back the first screen (src/start.tsx waits for them)
      .replace(/<link rel="stylesheet" href="([^"]+)">/, `<link rel="stylesheet" data-late href="$1" media="print" onload="this.media='all'">`),
});

/** The logo and the code of the show page (src/frame/Code.tsx, the same picture) stand in the page itself: nothing to load for the first screen. */
const firstScreen = (): Plugin => { const svg = (f: string) => fs.readFileSync(path.resolve(__dirname, `src/assets/${f}.svg`), 'utf8').replace(/<\?xml[^>]*>/, '').replace(/kleegrGrad/g, 'klFirstGrad').replace(/\s*\n\s*/g, ' ').trim(); return { name: 'first-screen', transformIndexHtml: (html) => html.replace(/<!--logo-->/g, () => svg('kleegr-logo')).replace('<!--code-->', () => svg('kleegr-show-code')) }; };

/**
 * After the build: sw.js, the keeper of all files (src/booth/sw.js), with the list of everything that came out, so the
 * demo opens without internet. The page itself is written into it word for word. Not in the page build.
 */
const keptFiles = (): Plugin => {
  let out = '';
  const all = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? all(path.join(dir, f.name)) : [path.join(dir, f.name)]));
  const sha = (x: Buffer | string) => createHash('sha256').update(x).digest('hex');
  return {
    name: 'kept-files',
    apply: 'build',
    configResolved(c) { out = path.resolve(c.root, c.build.outDir); },
    closeBundle() {
      const home = path.join(out, 'index.html'); if (!fs.existsSync(home)) return;
      const page = fs.readFileSync(home, 'utf8'), files = all(out).filter((f) => f !== home && path.basename(f) !== 'sw.js' && !f.startsWith(path.join(out, 'test')) /* the first look at a new screen: only with internet */).sort().map((f) => { const x = fs.readFileSync(f); return [`/${path.relative(out, f).split(path.sep).join('/')}`, sha(x), x.length]; });
      const put: Record<string, string> = { __FILES__: JSON.stringify(files), __PAGE__: JSON.stringify(page), __VERSION__: JSON.stringify(sha(page + JSON.stringify(files)).slice(0, 12)) };
      fs.writeFileSync(path.join(out, 'sw.js'), fs.readFileSync(path.resolve(__dirname, 'src/booth/sw.js'), 'utf8').replace(/__(FILES|PAGE|VERSION)__/g, (w) => put[w]));
    },
  };
};

/** The versions and ideas from before the one page stay in the code to look things up in, but no visitor's tablet has to load them. `VITE_OLD=1` takes them along. */
const oldOnes = (): Plugin => ({
  name: 'old-ones', enforce: 'pre', apply: 'build',
  resolveId(id, from) { return !process.env.VITE_OLD && from && ((/src\/versions\/index\.tsx$/.test(from) && /^\.\/(one|two|three)$/.test(id)) || (/src\/frame\/Low\.tsx$/.test(from) && /low\/(one|two|three|four)\/Low$/.test(id))) ? '\0old-one' : null; },
  load(id) { return id === '\0old-one' ? 'export const version = null, Low = null;' : null; },
});

/**
 * The charts measure every word of theirs in a span on the page: each time the whole page is laid out anew, 68 times on the first screen alone, and the screen stood still for three seconds. A canvas
 * measures the same letters without touching the page.
 */
const quickLetters = (): Plugin => ({
  name: 'quick-letters', apply: 'build',
  transform(code, id) {
    if (!/recharts\/es6\/util\/DOMUtils\.js$/.test(id)) return null;
    const at = code.indexOf('export var getStringSize = '), end = code.indexOf('export var getOffset = '); if (at < 0 || end < 0) this.error('recharts changed: look at quickLetters in vite.config.ts');
    return { code: `${code.slice(0, at)}import { sizeOf } from '@/utils/letters';\nexport var getStringSize = sizeOf;\n${code.slice(end)}`, map: null };
  },
});

/** The code itself is written down to browsers from 2020. What the look needs at least is newer, Chrome or Edge 105: src/booth/browser.ts says why. */
const OLDEST = ['es2020', 'chrome87', 'edge88', 'safari14', 'firefox78'];

export default defineConfig(({ mode }) => ({
  base: mode === 'page' ? './' : '/',
  plugins: [oldOnes(), quickLetters(), react(), firstScreen(), ...(mode === 'page' ? [plainFiles()] : [keptFiles()])],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  build: mode === 'page' ? {
    target: OLDEST,
    outDir: 'dist-page',
    assetsInlineLimit: 400_000,
    cssCodeSplit: false,
    modulePreload: false,
    chunkSizeWarningLimit: 4000,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true, entryFileNames: 'app.js', assetFileNames: 'app[extname]' } },
  } : {
    target: OLDEST,
    // Split the single ~1.1 MB bundle into cacheable vendor chunks so the
    // initial download is smaller and the 500 kB chunk warning goes away.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('lucide-react')) return 'icons';
          if (id.includes('@dnd-kit')) return 'dnd';
          if (
            id.includes('recharts') ||
            id.includes('victory-vendor') ||
            id.includes('d3-') ||
            id.includes('/d3/') ||
            id.includes('internmap') ||
            id.includes('delaunator') ||
            id.includes('robust-predicates') ||
            id.includes('decimal.js-light')
          ) {
            return 'charts';
          }
          return 'vendor';
        },
      },
    },
  },
}));
