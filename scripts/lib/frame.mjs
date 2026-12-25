/** The tall screen's bottom, pressed as a visitor does it: the quiet dots first, then what stands behind them. */
export function low(p) {
  const html = document.documentElement, all = (q) => [...new Set([...document.querySelectorAll(q), ...html.querySelectorAll(q)])], one = (q) => all(q).at(-1), at = (n) => one(`[data-tour="frame.${n}"]`);
  const behind = async (n) => { if (!at(n)) await p.press(at('more')); await p.press(at(n)); };
  return {
    /** All of Kleegr on the tall screen, big in the middle, on this page. */ whole: async (at = '/contacts') => { const c = window.klCanvas; if (!html.classList.contains('kl-build')) return; await p.do(() => { void c.show(at); }); await p.wait(900); await p.do(() => { void c.whole(); }); for (let i = 0; i < 60 && html.classList.contains('kl-build') && !html.classList.contains('kl-sys'); i++) await p.wait(100); /* his Kleegr is the picture and stays (canvas/system.ts): the page he wants comes up in it */ if (html.classList.contains('kl-sys')) { await p.do(() => window.klSystem.open(at)); await p.wait(900); return; } await p.do(() => c.more()); await p.wait(60); },
    /** The free demo opens. Stands it there already, the AI goes back to Kleegr, and it waits. */ sign: async () => { if (one('[data-tour="close.page"]')) await p.do(() => window.kleegrClose.state().put({ wanted: -Date.now() })); else { for (let i = 0; i < 40 && !at('demo'); i++) await p.wait(30); await p.press(at('demo')); await p.wait(10); const b = one('[data-tour="close.start"]'); if (b) await p.press(b); /* what he gets stands there first, then "Right here" */ } },
    /** Another business. */ trade: async (key) => { for (let i = 0; i < 40 && !at('industry'); i++) await p.wait(30); if (!one(`[data-key="${key}"]`)) await p.press(at('industry')); await p.press(one(`[data-key="${key}"]`)); await p.wait(320); },
  };
}
