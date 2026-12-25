/** The first screen stands in index.html already, ready for his finger. The whole app comes behind it, after that one is on the glass. */
const come = () => void import('./start').then((m) => m.start(), () => (window as { klSoon?: () => void }).klSoon?.());
if (document.visibilityState === 'visible' && document.getElementById('kl-first')?.hidden === false) requestAnimationFrame(() => setTimeout(come, 0)); else come();
