/** The tall screen's bottom, pressed as a visitor does it: the quiet dots first, then what stands behind them. */
export function low(p) {
  const html = document.documentElement, all = (q) => [...new Set([...document.querySelectorAll(q), ...html.querySelectorAll(q)])], one = (q) => all(q).at(-1), at = (n) => one(`[data-tour="frame.${n}"]`);
  const behind = async (n) => { if (!at(n)) await p.press(at('more')); await p.press(at(n)); };
  return {
    /** The form opens. Stands it there already, "Back" puts it away. */ sign: async () => { if (at('back')) await p.press(at('back')); else await behind('sign_up'); },
    /** Another business. */ trade: async (key) => { if (at('back')) await p.press(at('back')); if (!one(`[data-key="${key}"]`)) await behind('businesses'); await p.press(one(`[data-key="${key}"]`)); await p.wait(320); },
  };
}
