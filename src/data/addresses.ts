/** Mail and web addresses for made-up people and businesses. They look like ordinary ones; nothing is ever sent to them, and no page opens them. */
const POST = ['ramapopost.com', 'hillsidemail.net', 'tappanmail.com', 'valleyinbox.net'];
/** Where private people have their mail: no business is behind these. */
export const MAILBOXES = POST;
const plain = (s: string, dot = '') => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/ /g, dot);
const NEAR = ['ramapo', 'tappan', 'hudson'];
/** "Maple Hill Home Services" is maplehillhomeservices-tappan.com, the same one every time. The word behind it keeps it from being the address of a real company with that name. */
export const siteOf = (business: string) => { const p = plain(business) || 'mybusiness'; if (/^your[a-z]+$/.test(p)) return `${p}-demo.com`; return `${p}-${NEAR[[...p].reduce((n, c) => n + c.charCodeAt(0), 0) % NEAR.length]}.com`; };
/** "Hershy Braun" is hershy.braun@..., the same one every time. */
export const mailOf = (name: string) => { const p = plain(name, '.') || 'office'; return `${p}@${POST[[...p].reduce((n, c) => n + c.charCodeAt(0), 0) % POST.length]}`; };
/** Somebody who works there: "yossi@maplehillhomeservices-tappan.com" */
export const workMailOf = (name: string, business: string) => `${plain(name, '.') || 'office'}@${siteOf(business)}`;
