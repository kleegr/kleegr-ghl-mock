import plugin from 'tailwindcss/plugin';

const c = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // sm: md: lg: xl: 2xl: look at how wide the PAGE is (the body, see index.css),
    // not the window: the assistant's card takes part of the window.
    screens: {},
    extend: {
      colors: {
        // All from CSS variables, see src/theme/tokens.ts
        brand: { DEFAULT: c('brand'), fg: c('brand-fg'), link: c('brand-link'), soft: c('brand-soft'), line: c('brand-line'), off: c('brand-off') },
        ink: { DEFAULT: c('ink'), strong: c('ink-strong'), muted: c('ink-muted'), gray: c('ink-gray'), subtle: c('ink-subtle') },
        surface: { DEFAULT: c('surface'), raised: c('surface-raised'), sunken: c('surface-sunken'), panel: c('surface-panel'), behind: c('surface-behind') },
        line: { DEFAULT: c('line'), strong: c('line-strong') },
        sidebar: { DEFAULT: c('sidebar'), fg: c('sidebar-fg'), active: c('sidebar-active') },
        good: { DEFAULT: c('good'), soft: c('good-soft') },
        warn: { DEFAULT: c('warn'), soft: c('warn-soft') },
        bad: { DEFAULT: c('bad'), soft: c('bad-soft') },
        ai: { DEFAULT: c('ai'), soft: c('ai-soft') },
        banner: { DEFAULT: c('banner'), accent: c('banner-accent') },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        // the first page is drawn in the computer's own letters, as in Kleegr
        page: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      // Between the usual steps. Old pages said text-[12px] and the like: scripts/new-look.mjs turns them into these.
      fontSize: { 10: ['10px', '14px'], 11: ['11px', '16px'], 13: ['13px', '18px'], 15: ['15px', '22px'] },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(16 24 40 / 0.05)',
        card: '0 1px 2px 0 rgb(16 24 40 / 0.04)',
        pop: '0 12px 16px -4px rgb(16 24 40 / 0.08), 0 4px 6px -2px rgb(16 24 40 / 0.03)',
        column: '10px 0 26px -16px rgb(16 24 40 / 0.14)',
      },
      borderRadius: { xl: '0.75rem' },
      gridTemplateColumns: { 24: 'repeat(24, minmax(0, 1fr))' },
      gridColumn: { 'span-16': 'span 16 / span 16', 'span-24': 'span 24 / span 24' },
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      Object.entries({ sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536 }).forEach(([name, width]) =>
        addVariant(name, `@container (min-width: ${width}px)`));
    }),
  ],
};
