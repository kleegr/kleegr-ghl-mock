/** Mail and web addresses for made-up people and businesses. They look like ordinary ones; nothing is ever sent to them, and no page opens them. */
const POST = ['ramapopost.com', 'hillsidemail.net', 'tappanmail.com', 'valleyinbox.net'];
const plain = (s: string, dot = '') => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/ /g, dot);
/** "Maple Hill Home Services" is maplehillhomeservices.com */
export const siteOf = (business: string) => `${plain(business) || 'mybusiness'}.com`;
/** "Hershy Braun" is hershy.braun@..., the same one every time. */
export const mailOf = (name: string) => { const p = plain(name, '.') || 'office'; return `${p}@${POST[[...p].reduce((n, c) => n + c.charCodeAt(0), 0) % POST.length]}`; };
/** Somebody who works there: "yossi@maplehillhomeservices.com" */
export const workMailOf = (name: string, business: string) => `${plain(name, '.') || 'office'}@${siteOf(business)}`;
