/** Into the clipboard, also where the browser keeps its own door to it shut. */
export function copyText(text: string, done: () => void): void {
  const byHand = () => { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } finally { t.remove(); } done(); };
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, byHand); else byHand();
}
