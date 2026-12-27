// replays a talk with the stand-in voice and says after every sentence what stands on the glass. Called with LIST and FROM, TO (which lines). Before it: go.js, klLeads.begin(), klTalk.start()
const out = []; for (const [he_, brain, ms] of LIST.slice(FROM, TO)) {
  if (he_ === 'PRESS') { const b = [...document.querySelectorAll('.cv-pick')].find((x) => x.innerText.trim() === brain); out.push(b ? `presses ${brain}` : `CAN'T PRESS ${brain}, there is: ${[...document.querySelectorAll('.cv-pick')].map((x) => x.innerText.trim()).join(' / ') || 'nothing'}`); b?.click(); await nap(ms); }
  else { out.push(`he: ${he_.slice(0, 50)}`); await he(he_, brain, ms); }
  const g = window.klGlass?.(); out.push(`  glass: ${g === '' ? 'GOOD' : g} | ${klTalk.host.path()} | ${klCanvas.standing().map((x) => x.piece + ' ' + x.where).join(', ') || 'all of it'} | picks: ${[...document.querySelectorAll('.cv-pick')].map((x) => x.innerText.trim()).join(' / ')} | ${(document.querySelector('[data-shell] main')?.innerText || '').replace(/\s+/g, ' ').slice(0, 60)}`);
}
return out.join('\n').replace(/[=&?;]/g, ' ');
