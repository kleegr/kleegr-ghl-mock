/**
 * Which browser is this, and is it new enough?
 * 105 is the lowest Chrome or Edge the demo really stands in (August 2022): from there on a page can ask how wide it is itself (@container)
 * and :has() works. Below it every page falls together into one narrow column. The code would even run from 87 on.
 * From 114 on headlines break into even lines. From 128 on the hand that presses by itself hits the row of businesses exactly when Windows makes things bigger (125, 150, 200 percent).
 */
export const LOWEST = 105;
export interface Browser { name: string; version: number; /** Chrome or Edge, or built like them */ fits: boolean }
export function browser(ua = navigator.userAgent): Browser {
  const n = (r: RegExp) => Number(ua.match(r)?.[1] ?? 0), chrome = n(/Chrom(?:e|ium)\/(\d+)/), edge = n(/Edg(?:e|A)?\/(\d+)/), firefox = n(/Firefox\/(\d+)/), safari = !chrome ? n(/Version\/(\d+)[\d.]* .*Safari/) : 0;
  if (edge) return { name: 'Edge', version: edge, fits: true }; if (/OPR\/|SamsungBrowser/.test(ua)) return { name: /OPR/.test(ua) ? 'Opera' : 'Samsung Internet', version: chrome, fits: true };
  if (chrome) return { name: 'Chrome', version: chrome, fits: true }; return firefox ? { name: 'Firefox', version: firefox, fits: false } : safari ? { name: 'Safari', version: safari, fits: false } : { name: 'This browser', version: 0, fits: false };
}
