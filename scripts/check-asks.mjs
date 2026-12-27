/**
 * What owners ask Kleegr at the booth, short and sloppy, the way they write it (Chaim, Dec 27: "the users should be able to interview Kleegr"). For each one: does it know which fact he means, and does a page open that proves it?
 * `node scripts/check-asks.mjs [show]`. A page nobody built is the look's business, here only that one is named.
 */
import { load } from './lib/load.mjs';
const { ready, knowsIt } = await load(`export { ready } from '@/know'; export { knowsIt } from '@/assistant/proof';`);
await ready;
const Q = `
what does it cost > kleegr.prices
how much is it > kleegr.prices
whats the price > kleegr.prices
how much would it be for 40 people > kleegr.people kleegr.prices big.price
so 40 people for 97? > kleegr.people kleegr.prices big.price
do u charge per user > kleegr.people
is there a setup fee > kleegr.setup-price kleegr.offer
whats the catch > kleegr.leave kleegr.by-use kleegr.prices
is there a contract > kleegr.leave
can i cancel any time > kleegr.leave
can i cancel > kleegr.leave
do i have to sign for a year > kleegr.leave
what if i want to leave > kleegr.leave
who owns my data > kleegr.leave set.export kleegr.security
i have a spreadsheet why switch > kleegr.why-sheet
i use excel why should i switch > kleegr.why-sheet
i already have a system > kleegr.why-system
we already have a crm > kleegr.why-system
is it better then hubspot > kleegr.why-system
why is this better than monday.com > kleegr.why-system
i use quickbooks and jobber and google calendar, why change > kleegr.why-many
we have 5 programs already > kleegr.why-many
whats so special about this > kleegr.why-system kleegr.why-many kleegr.who
who sets it up > kleegr.start
how long till its running > kleegr.start
how long does it take to set up > kleegr.start
do i have to do it myself > kleegr.start kleegr.support
is it hard to learn > kleegr.training
im not good with computers > kleegr.training
who helps me if im stuck > kleegr.support
is there a real person i can call > kleegr.support
do you have support > kleegr.support
what does the ai do > kleegr.ai-agent
what can the ai do for me > kleegr.ai-agent
can it run my whole office > kleegr.ai-agent
can the ai do it for me > kleegr.ai-agent
can i just tell it what to do > kleegr.ai-agent ai.ask-do
is it chatgpt > ai.which ai.privacy kleegr.ai-agent
what if the ai says something wrong > ai.mistakes ai.rules
what if it makes a mistake > ai.mistakes
do they know its an ai > ai.says-its-ai
can it answer my phone at nite > ai.phone-agent ai.phone-backup ai.phone-hours
can it answer my phone > ai.phone-agent
does it pick up when im busy > ai.phone-backup ai.phone-agent
what happens when i miss a call > auto.missed-call
can it text back people who called > auto.missed-call
can it make calls > ai.phone-outbound
can it book appointments > ai.phone-booking calendar.booking-page ai.chat-booking
can customers book by themself > calendar.booking-page
can it remind my customers > calendar.reminders auto.before-day
what about no shows > auto.no-show calendar.reminders
does it work with my calendar > calendar.sync
does it do whatsapp > whatsapp.inbox whatsapp.connect
do you have whatsapp > whatsapp.inbox whatsapp.connect
can it answer whatsapp > whatsapp.ai
can all my guys answer from one whatsapp > whatsapp.inbox whatsapp.who-answered inbox.team
do i keep my number > phone.port
do i have to change my phone number > phone.port phone.use-mine
does it work with a flip phone > text.simple-phone whatsapp.by-text
can it send bills > money.invoice
can i send invoices > money.invoice
how do people pay > money.invoice
can they pay with a card > money.invoice
who owes me money > @numbers money.owing
does it chase the people who dont pay > money.reminders auto.invoice
does it work with quickbooks > program.known money.quickbooks
can it write estimates > money.estimate
can customers sign on the phone > paper.sign
can it do contracts > paper.contract
does it do payroll > field-job.wages
can it track my trucks > field-job.live-location
can it count my inventory > product.stock shops.stock
can luis see the prices? > money.who-sees
can my secretary see how much i make > money.who-sees
can my wife see everything > set.users set.permissions money.who-sees
can i see what my workers do > report.who-did set.log
can i choose who sees what > set.permissions money.who-sees set.own-only
is it safe > kleegr.security set.safe
can somebody hack it > kleegr.security set.safe
does it work on my phone > app.what
is there an app > app.what
do i need internet > kleegr.goes-down
what if the internet is down > kleegr.goes-down
does it speak spanish > ai.languages
does it do yiddish > ai.languages set.language
can it post on instagram > post.plan
can it do my facebook > post.plan post.accounts
can it get me reviews > review.ask review.by-itself
does it make websites > site.website
can i have my website on it > site.website site.keep
can the tenants send a picture of the leak > ai.chat-pictures inbox.files prop.repairs
can it handle 5 stores > big.size shops.places kleegr.two-places
is it for big companies > big.size
can it handle 40 people > big.size
im only one man is it for me > kleegr.parts
is it for contractors > @trade kleegr.kinds
can you do it for a plumber > @trade kleegr.kinds
can it do this for my business > @trade kleegr.kinds
can i change it the way i want > kleegr.look kleegr.why-system
can it look like my company > kleegr.look
can you build something special for me > custom.how
what cant it do > kleegr.not-there
can i try it > kleegr.offer
is there a free trial > kleegr.offer
is it free > kleegr.prices kleegr.offer
what is kleegr > kleegr.who @how
who made this > kleegr.who
how many customers do you have > kleegr.who
where are you located > kleegr.who
are you recording me > kleegr.this-talk
is this saved > kleegr.this-talk
can you bring over my customers > kleegr.move-over
how do i get my list in > kleegr.move-over contact.import
does it do reports > report.own report.money dash.own
how do i know how much i made > report.money @numbers
can it tell me which job lost money > money.job-cost @numbers
does it replace my secretary > kleegr.ai-agent ai.your-people
will it replace my office girl > kleegr.ai-agent ai.your-people
can it send a text to all my customers > text.many
can it call me if something is wrong > auto.tell-team task.remind
how do i follow up with people > money.estimate-follow auto.estimate deal.board
can it remember who called > ai.phone-after phone.recording contact.page
can it read my emails > mail.connect inbox.all inbox.email-write
does it work with outlook > program.known mail.connect calendar.sync
does it work with my cash register > product.register big.program
can i see it on a map > field-job.live-location field-job.route
can people order from me online > store.shop
how is this different from a crm > kleegr.why-system kleegr.why-many
do i need a computer > app.computer app.cant
what if i lose my phone > kleegr.lost-phone
can i turn it off > auto.stop auto.pause auto.hand-over
does it work on shabbos > auto.pause calendar.block ai.phone-hours phone.quiet-days
do i still need docusign > kleegr.stop-paying
i pay ringcentral 200 a month > kleegr.stop-paying
does it work with calendly > program.known kleegr.stop-paying
does it work with my program > program.known program.unknown
can it connect to xero > program.known
do you have integrations > program.unknown
does it work with sage > program.known big.program program.unknown
what if you go out of business > kleegr.leave kleegr.support
somebody has to put the information in? > kleegr.once
who types all that in > kleegr.once
do i have to put everything in myself > kleegr.once kleegr.start
what kind of businesses use this > kleegr.kinds
who else uses it > kleegr.kinds
who is this for > kleegr.kinds
do you have a certificate > kleegr.certificate
can a salesman erase anything > set.permissions set.own-only
but if i fire a guy and he deletes everything > set.permissions
can this connect to shopify > program.known store.shopify
if i have your system do i still need quickbooks > money.quickbooks money.bookkeeping
if i export my data can it upload > kleegr.move-over contact.import
does it work with slack > program.known program.slack
can i take ach payments > money.bank-transfer
can he sign and pay in it > paper.sign paper.payment paper.contract
how long till my people know how to use it > kleegr.training kleegr.start
is somebody there 24 hours > kleegr.support
if i switch it will take 3 months to teach everybody > kleegr.training kleegr.start
where do i see where every job stands > deal.board
can i see everything about one customer > contact.page
does it write down what they said on the phone > ai.phone-after ai.calls-written
can it do estimates by voice > money.estimate
can i use it with my partner > set.users set.permissions kleegr.people
does it work for a doctor > @trade kleegr.kinds office.doctors set.hipaa
`.trim().split('\n').map((l) => l.split(' > '));
const all = process.argv.includes('show'); let ok = 0, none = 0, page = 0; const bad = [];
for (const [q, want] of Q) { const k = knowsIt(q), w = want.trim().split(' '), id = k?.id ?? '-'; if (w.includes(id) || (id === '@' && w.some((x) => x.startsWith('@'))) || (!k && w.some((x) => x.startsWith('@')))) { ok++; if (all) console.log(`  ${q}  =>  ${id}  ${k?.to ?? ''}  ${k?.say ?? ''}`); } else { if (!k) none++; bad.push(`${q}  =>  ${id}   (${want})`); } if (k?.to) page++; else if (k && !/^kleegr\.(?:offer|setup-price|this-talk)$/.test(id)) bad.push(`${q}: ${id} opens nothing`); }
console.log(bad.map((x) => `  ${x}`).join('\n')); console.log(`${ok} of ${Q.length} right, ${none} it doesn't know, ${page} open a page`); process.exit(bad.length > Number(process.env.MAY ?? 0) ? 1 : 0);
