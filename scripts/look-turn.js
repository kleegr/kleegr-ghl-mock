// In a look (look-help.js): turns the tablet while everything goes on.  await turn_(1692, 1056)
window.turn_ = async (W, H) => {
  const st = [...document.head.querySelectorAll('style')].find((x) => /transform-origin:0 0;overflow:hidden!important/.test(x.textContent)); if (!st) return 'no look here';
  const real = document.documentElement, was = [innerWidth, innerHeight], f = document.createElement('iframe'); f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;visibility:hidden;border:0';
  const z = Math.min(outerWidth ? 1 : 1, Math.min((screenBox.h) / H, (screenBox.w) / W));
  for (const [k, v] of [['innerWidth', W], ['innerHeight', H]]) Object.defineProperty(window, k, { get: () => v, configurable: true });
  let t = st.textContent; t = t.split(`${was[0]}px`).join('\u0001').split(`${was[1]}px`).join('\u0002').split('\u0001').join(`${W}px`).split('\u0002').join(`${H}px`).replace(/html\{width:[^}]*?transform:scale\([\d.]+\)/, (m) => m.replace(/scale\([\d.]+\)/, `scale(${z})`)).replace(/#kl-hand\{transform:scale\([\d.]+\)/, `#kl-hand{transform:scale(${1 / z})`); st.textContent = t;
  void real; void f; dispatchEvent(new Event('resize')); dispatchEvent(new Event('orientationchange')); await nap(900); return `${was.join('x')} > ${W}x${H}`;
};
window.screenBox = window.screenBox ?? { w: document.documentElement.clientWidth || 1024, h: 543 };
