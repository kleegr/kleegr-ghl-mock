/**
 * Kleegr theme tokens: the ONE place for colors and letters.
 *
 * Taken from today's Kleegr: a light gray menu and top bar, one white page, one
 * blue. They are put on :root as CSS variables (applyTheme) and used through
 * Tailwind (tailwind.config.js). Keep index.css :root in step.
 *
 * Which to use:
 *  brand         the blue button, a chosen box           brand-link  words you press
 *  brand-soft    behind chosen things, count pills       brand-line  the line around them
 *  brand-off     the blue button that can't be pressed yet
 *  ink           words          ink-strong  buttons, menu      ink-muted  second line
 *  ink-gray      labels, icons  ink-subtle  placeholders, hours that are over
 *  surface       the page       surface-sunken  menu, top bar, table heads, hover
 *  surface-panel / surface-behind   panels and what's behind them (inbox, one contact)
 *  line          between rows   line-strong around buttons and fields
 */

export type ThemeTokens = {
  placeholder: boolean;
  brandName: string;
  wordmark: string;
  tagline: string;
  /** RGB triplets "r g b" (no commas) so Tailwind can apply <alpha-value>. */
  colors: Record<string, string>;
  fonts: { sans: string; display: string };
};

export const kleegrTheme: ThemeTokens = {
  placeholder: false,
  brandName: 'Kleegr',
  wordmark: 'Kleegr',
  tagline: 'Transform how you run your business.',
  colors: {
    brand: '21 94 239', // #155eef
    'brand-fg': '255 255 255',
    'brand-link': '0 78 235', // #004eeb
    'brand-soft': '239 244 255', // #eff4ff
    'brand-line': '178 204 255', // #b2ccff
    'brand-off': '178 204 255',
    ink: '16 24 40', // #101828
    'ink-strong': '52 64 84', // #344054
    'ink-muted': '71 84 103', // #475467
    'ink-gray': '102 112 133', // #667085
    'ink-subtle': '152 162 179', // #98a2b3
    surface: '255 255 255',
    'surface-raised': '255 255 255',
    'surface-sunken': '249 250 251', // #f9fafb
    'surface-panel': '247 249 253', // #f7f9fd
    'surface-behind': '236 238 242', // #eceef2
    line: '234 236 240', // #eaecf0
    'line-strong': '208 213 221', // #d0d5dd
    sidebar: '249 250 251', // #f9fafb
    'sidebar-fg': '52 64 84',
    'sidebar-active': '255 255 255',
    good: '2 122 72', // #027a48
    'good-soft': '236 253 243', // #ecfdf3
    warn: '181 71 8', // #b54708
    'warn-soft': '255 250 235', // #fffaeb
    bad: '217 45 32', // #d92d20
    'bad-soft': '254 243 242', // #fef3f2
    ai: '126 34 206', // #7e22ce
    'ai-soft': '244 243 255', // #f4f3ff
    // Only for the few dark strips that are left inside older pages.
    banner: '16 24 40',
    'banner-accent': '21 94 239',
  },
  fonts: { sans: 'Inter', display: 'Inter' },
};

/** Inject tokens as CSS variables on :root. Call once at boot. */
export function applyTheme(theme: ThemeTokens = kleegrTheme) {
  const root = document.documentElement;
  Object.entries(theme.colors).forEach(([k, v]) => {
    root.style.setProperty(`--${k}`, v);
  });
  root.style.setProperty('--font-sans', theme.fonts.sans);
  root.style.setProperty('--font-display', theme.fonts.display);
}
