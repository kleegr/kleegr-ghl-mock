import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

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
      .replace(/ crossorigin(?=[ >])/g, ''),
});

export default defineConfig(({ mode }) => ({
  base: mode === 'page' ? './' : '/',
  plugins: [react(), ...(mode === 'page' ? [plainFiles()] : [])],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  build: mode === 'page' ? {
    outDir: 'dist-page',
    assetsInlineLimit: 400_000,
    cssCodeSplit: false,
    modulePreload: false,
    chunkSizeWarningLimit: 4000,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true, entryFileNames: 'app.js', assetFileNames: 'app[extname]' } },
  } : {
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
