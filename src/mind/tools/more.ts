/**
 * Everything beyond the forty quick places (places.ts): every other page of Kleegr by the words people have for it (the full list: show-demo/CAPABLE.md), and what Kleegr hasn't, said as it is.
 * One line each: words | address | what it is. scripts/check-mind.mjs holds every address against the pages there are.
 */
const LINES = `
card (?:readers?|terminals?|machines?)|tap to pay|swipe (?:a|his|the) card | /payments?tab=integrations | the card reader, he taps and it's on the bill
print(?:ful|ify)|print on demand|(?:his|my) print on (?:a )?(?:shirts?|mugs?) | /sites?tab=stores&part=shop&in=print | shirts and mugs with his print, somebody else makes and sends them
google shopping|products? on google | /sites?tab=stores&part=shop&in=google | his products on Google, with picture and price
hand ?written|hand ?writing|scan (?:a|my) (?:paper|receipt|note)s? | /ask-ai | a paper with handwriting, read by Ask AI
ready (?:ai )?agents?|start with ai | /ai/templates?part=start | three AI helpers to begin with, and a person beside the AI
gift cards?|store credit | /payments?tab=gift-cards | gift cards he sells, and what's left on each one
coupons?|discount codes?|promo codes? | /payments?tab=coupons | coupons and discounts
orders?|online orders? | /payments?tab=orders | the orders from his online store
subscriptions?|every month|monthly payments? | /payments?tab=subscriptions | who pays every month by himself
recurring|repeating (?:bills?|invoices?) | /payments?tab=recurring | bills that go out again and again by themselves
payment links?|pay links?|pay online|link to pay | /payments?tab=links | a link to pay, for texts and WhatsApp
abandoned|left (?:in )?the cart|didn't finish (?:paying|checkout) | /payments?tab=abandoned | who put things in the cart and didn't pay
bookkeep\\w*|the books|accounting | /payments?tab=books | what goes over to the bookkeeping
collections?|product groups? | /payments?tab=products&part=collections | his products in groups
product reviews? | /payments?tab=products&part=reviews | what people say about a product
tax(?:es)?|tax zones? | /payments?tab=settings&part=tax-zones | the taxes, by place
shipping|delivery (?:prices?|costs?) | /payments?tab=settings&part=shipping | what shipping costs, by place
pick ?up places? | /payments?tab=settings&part=pickup | where customers pick up
late fees?|payment reminders?|remind (?:them )?to pay | /payments?tab=settings&part=remind | the reminders for bills that aren't paid
receipts?|bill settings|how a bill looks | /payments?tab=settings | how his bills and receipts look
stripe|payment providers?|credit card processor | /payments?tab=integrations | through whom the cards go
templates? for papers|contract templates?|paper templates? | /documents?part=templates | papers that are ready to use again
public papers?|waivers? | /documents?part=public | a paper anybody can sign from a link
jobs?(?: list)?|work orders? | /field-services/jobs | every job, with its visits and its money
job requests?|requests? | /field-services/requests | who asked for a job
field estimates? | /field-services/estimates | prices for jobs
field invoices? | /field-services/invoices | bills for jobs
time ?sheets?|time clocks?|hours (?:of )?(?:my )?workers?|clock(?:ed)? in|punch(?:ed)? in | /field-services/timesheets | who worked when, and how long
service areas?|zones? | /field-services/services?tab=areas | where his people drive to
checklists? | /field-services/settings?tab=checklists | what a worker has to tick off on every job
services and staff|field staff | /field-services/services?tab=staff | his workers and what each one does
field home|morning of the crew | /field-services | the day of his field work on one page
rentals?|rent(?:ing)? out|equipment | /calendars?tab=rentals | things he rents out, and when each one is free
appointment list|all appointments | /calendars?tab=appointments | all his appointments in a list
opening hours|availability|when (?:we're|i'm) open | /calendars?tab=settings | his hours, and how people book
google calendar|calendar (?:sync|connections?) | /calendars?tab=connections | his calendar and Google's together
companies|company list|firms | /contacts?tab=companies | the firms he works with
import|bring (?:in|over) (?:my )?(?:customers|contacts|excel|list)|upload (?:my )?(?:customers|contacts|excel|list) | /contacts?tab=imports | his old list comes in from Excel
tags? | /contacts?tab=tags | the labels on his customers
lead scor\\w*|hot leads?|points for customers | /contacts?tab=score | points that show who's hot
forecast|what(?:'s| is) coming in|expected money | /opportunities?tab=forecast | the money that's coming in
steps of the board|pipeline settings|my own steps | /opportunities?tab=pipelines | his boards, with his own steps
email campaigns?|newsletters?|mass emails?|email (?:everybody|everyone|all) | /marketing/email?tab=emails | one email to everybody
ads?|advert\\w*|google ads|facebook ads | /marketing/email?tab=ads | his ads on Google and Facebook, and what came of them
snippets?|canned (?:answers|replies)|ready answers|quick replies | /marketing/email?tab=snippets | answers that are written once and used every day
countdowns?|timers? | /marketing/email?tab=timers | a clock that runs down in an email
brands?|logo and colors | /marketing/email?tab=brands | his logo, colors and tone
trigger links?|who clicked | /marketing/email?tab=trigger-links | links that tell him who pressed them
affiliates?|referral program|partners?|people who send (?:me|you) customers | /marketing/affiliates | who sends him customers, and what they get for it
prospect\\w*|find (?:new )?(?:customers|businesses) | /marketing/prospecting | firms that could be customers
online stores?|web ?shops?|e-?commerce|shopify | /sites?tab=stores | his online store
funnels? | /sites?tab=funnels | a page for one offer, step by step
blogs?|articles? | /sites?tab=blogs | his blog
webinars? | /sites?tab=webinars | an online event people sign up for
chat (?:box|widget|bubble)|chat on (?:the|my) (?:web ?)?site|live chat | /sites?tab=chat-widget | the chat on his website
qr ?codes? | /sites?tab=qr-codes | codes people scan
surveys? | /sites?tab=surveys | questions, one after the other
quiz(?:zes)? | /sites?tab=quizzes | a quiz that ends in an answer
wordpress | /sites?tab=wordpress | his WordPress site, hosted here
website (?:numbers|visitors|statistics|analytics) | /sites?tab=analytics | who came to his website
domains?|web address | /urls?tab=domains | his own web addresses
courses?|lessons?|training|teach (?:my )?(?:people|workers|staff) | /memberships?tab=courses | lessons for customers or for his own people
communit\\w+|groups? | /memberships?tab=communities | a group where members talk
certificates?|diplomas? | /memberships?tab=credentials | certificates for whoever finished
events?|tickets for an event|event tickets? | /memberships?tab=events | events people buy tickets for
meeting room|zoom|video (?:calls?|meetings?) | /memberships?tab=room | his own room for video meetings
own app|an app for my customers|app builder | /memberships?tab=builder | an app with his name on it
phone app|mobile app|on my phone | /mobile-app | Kleegr on the phone
listings?|google (?:listing|business|profile|maps) | /reputation?tab=listings | where his business is listed
review requests?|ask(?:ing)? for (?:a )?reviews? | /reputation?tab=requests | who was asked for a review
testimonials?|video reviews? | /reputation?tab=testimonials | what happy customers said
review widgets?|reviews on (?:the|my) (?:web ?)?site | /reputation?tab=widgets | his reviews on his own website
knowledge(?: base)?|what the ai knows|teach the ai|train the ai | /ai/knowledge | what the AI knows about his business
ask ai|ask (?:it|kleegr) anything | /ask-ai | he asks, it answers out of his own numbers
managed agents?|ai workers?|ai employees? | /ai/managed | AI helpers with a job of their own
ai studio|build (?:an? )?(?:app|page) with ai | /ai-studio | pages the AI builds out of a sentence
content ai|ai (?:writes|writing|pictures) | /ai/content | texts and pictures the AI makes
ai logs?|what the ai did | /ai/logs | everything the AI said and did
ai templates? | /ai/templates | AI helpers that are ready to use
ai usage|what the ai costs | /ai/usage | how much the AI worked
design\\w*|flyers?|creator studio | /creator-studio | flyers and pictures he makes himself
files?|photos?|pictures?|media|documents folder | /media | his pictures and files
quotas?|sales by person|who (?:sells|closes) (?:the )?most|report of (?:my )?people | /reporting?tab=agents | who of his people does how much
appointment reports?|no.?show report | /reporting?tab=appointments | how many came, how many didn't
where (?:customers|leads|calls) come from|attribution|lead sources? | /reporting?tab=attribution | where his customers come from
call reports?|which ad rings | /reporting?tab=calls | his calls, counted
google ads report | /reporting?tab=google | what his Google ads brought
facebook ads report|meta report | /reporting?tab=meta | what his Facebook ads brought
phone numbers?|my numbers?|extensions?|port (?:my )?number | /settings/phones | his phone numbers, and who it rings at
whatsapp (?:settings|numbers?|line)|connect whatsapp | /settings/whatsapp | his WhatsApp line
custom fields?|own fields?|extra fields? | /settings/fields | the fields he adds himself
custom values? | /settings/values | words that stand everywhere, changed once
own objects?|custom objects? | /settings/objects | lists of his own, with his own columns
email settings|sending emails? from | /settings/email | from which address his emails go
log|history|who changed what|audit | /settings/log | who changed what, and when
apps?|marketplace | /settings/apps | more apps to put in
my profile|my own login | /settings/profile | his own login
notifications?|bells? | /settings/preferences | what he gets told, and how
billing|plan | /settings/billing | what he pays for
manual actions?|calls to make | /conversations?tab=manual | the calls somebody still has to make
`.trim().split('\n');
export interface Page { words: RegExp; path: string; is: string; says: string }
export const PAGES: Page[] = LINES.map((l) => { const x = l.split(' | '), is = x.pop()!, path = x.pop()!, words = x.join(' | ').trim(); return { words: new RegExp(`\\b(?:${words})(?![a-z])`, 'i'), path: path.trim(), is: is.trim(), says: words.split('|')[0].replace(/\(\?:[^)]*\)\??|\\\w\*?|[?*+()\\]/g, '') }; });

/** What Kleegr hasn't today, by the words for it (CAPABLE.md, "Not in the demo at all" and "Still missing"). Honest, and that our team can look at building it: that's his own answer, never a promise. */
export const MISSING: [RegExp, string][] = [
  [/\bfax(?:es|ing)?\b/i, 'a fax'],
  [/\b(?:payroll|pay (?:my|the|their) (?:wages|salar\w+|workers|people)|wages)\b/i, 'payroll'],
  [/\bedi\b/i, 'EDI for the big chains'],
  [/\b(?:gps|live (?:location|map)|where (?:is |are )?(?:my |the )?(?:trucks?|drivers?|men) (?:is |are )?(?:right )?now)\b/i, 'a live map of the trucks'],
  [/\b(?:warehouse|bin locations?|barcode scann\w+)\b/i, 'a warehouse'],
  [/\b(?:cash register|cash drawer)\b/i, 'a cash register'],
  [/\b(?:measure (?:a |the )?roof|roof measure\w*|credit pull|pull (?:his |the )?credit|kitchen (?:drawing|design)|book (?:a )?flights?)\b/i, 'what the trade\'s own program does, like measuring or drawing'],
  [/\b(?:loyalty|reward)s? (?:points|program|card)\b|\bcollect points\b/i, 'points for loyal customers'],
  [/\b911\b|\bemergency calls?\b/i, 'calls to 911'],
];
