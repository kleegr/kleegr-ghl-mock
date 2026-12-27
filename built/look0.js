// act 0 at W x H, held at its first moment. Called with SHA, W, H
const F = Object.getPrototypeOf(async function () {}).constructor, g = (f) => fetch(`https://raw.githubusercontent.com/kleegr/kleegr-ghl-mock/${SHA}/built/${f}?x=${SHA}`).then((r) => r.text()); await new F(await g('step.js'))(); const r = await new F('SHA', 'W', 'H', (await g('play.js')))(SHA, W, H);
return JSON.stringify(r) + ' ' + JSON.stringify(window.kleegrAloneNow?.()) + ' ' + window.klDirector?.act('idle')?.title + ' ' + JSON.stringify(window.useDirector?.getState?.());
