/** The tall screen's bottom, pressed as a visitor does it: the quiet dots first, then what stands behind them. */
export function low(p) {
  const html = document.documentElement, all = (q) => [...new Set([...document.querySelectorAll(q), ...html.querySelectorAll(q)])], one = (q) => all(q).at(-1), at = (n) => one(`[data-tour="frame.${n}"]`);
  const behind = async (n) => { if (!at(n)) await p.press(at('more')); await p.press(at(n)); };
  return {
    /** All of Kleegr on the tall screen, as after a visit: a piece stands there, it's put together, and he presses "More". */ whole: async (at = '/contacts') => { const c = window.klCanvas; if (!html.classList.contains('kl-build')) return; await p.do(() => { void c.show(at); }); await p.wait(900); await p.do(() => { void c.whole(); }); for (let i = 0; i < 60 && html.classList.contains('kl-build'); i++) await p.wait(100); await p.do(() => c.more()); await p.wait(60); },
    /** The form opens. Stands it there already, "Back" puts it away. */ sign: async () => { if (at('back')) await p.press(at('back')); else await behind('sign_up'); },
    /** Another business. */ trade: async (key) => { if (at('back')) await p.press(at('back')); if (!one(`[data-key="${key}"]`)) await behind('businesses'); await p.press(one(`[data-key="${key}"]`)); await p.wait(320); },
  };
}
