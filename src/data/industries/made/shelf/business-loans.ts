export default `
KIND: cases
TRADE: Business funding broker | Finds money for businesses, from lenders who say yes to them
NAME: Second Truck Funding
WORK: File | Files
STEP: Called us; Statements are in; Offer is out; Said yes; Lender's last check; Funded; Took another offer
WAITS: Offer is out | Said yes
PRICE: Our fee on $40,000 | 1200 | 30 | Only when the money is in your account
PRICE: Our fee on a truck or an oven | 750 | 30 | The lender pays the dealer
PRICE: Our fee on a line of credit | 950 | 30 | You take only what you need
PRICE: Our fee on a warehouse | 3600 | 60 | For companies, about six weeks
PRICE: First talk | 0 | 20 | We look at your bank statements together
EXTRA: Payoff letter from the old lender | 45
EXTRA: Rush, out to lenders tonight | 150
QUIET: getting forty thousand for a store | 1200 | 12 | Hi {first}, your offer is still good. Should I ask for weekly payments, not daily? | Weekly? A payment every day would've eaten me up. Yes, send me the papers. | They were scared of a payment every single day.
OWES: getting the money for two ovens | 750 | 17 | Just paid it. I thought it's one more fee from the bank!
CLAIM: the fee on forty thousand | 1200 | Twelve hundred dollars for what? I thought the lender pays you. | Our fee is $30 on every $1,000 that lands in your account. | Ok, that's what it says. And the money did land.
CALL: I have a grocery and I need money for a second one. How fast can you do it? | Money for a store
LIST: Open files | File
COLUMN: Needs it by | date
COLUMN: Still missing | text
COLUMN: Lenders who saw it | number
COLUMN: Our fee | money
STANDS: Page is missing/With the lenders/Offer is out/Papers signed/Money is in
ROW: The pizza oven | -2 | Nothing | 4 | 750 | With the lenders
ROW: The second truck | 2 | December statement, page 4 | 0 | 1200 | Page is missing
ROW: Stock for Pesach | 6 | Voided check | 0 | 1500 | Page is missing
ROW: The store's new floor | 0 | A signature on page 6 | 3 | 900 | Offer is out
ROW: Payroll for two weeks | 1 | Nothing | 5 | 600 | With the lenders
ROW: The bigger warehouse | 9 | Last year's tax return | 0 | 3600 | Page is missing
ROW: Two more vans | 3 | Nothing | 2 | 1800 | Offer is out
ROW: Paying off the old loan | 4 | Payoff letter | 1 | 2100 | Papers signed
ROW: Winter coats for the shop | -5 | Nothing | 2 | 1050 | Money is in
ACT: Page is missing | Ask for the page | With the lenders | Hi {first}, about {what}: a bank statement is missing a page. Send all, also the empty one. | Even the empty page? Ok, sending it!
ACT: With the lenders | An offer came | Offer is out | Hi {first}, an offer came for {what}, it's in your email. Look at the payment first. | Reading it now. That was fast!
ACT: Offer is out | It's signed | Papers signed | Hi {first}, the papers for {what} are signed. The lender calls once. Pick up, also a strange number. | Today I pick up everything!
ACT: Papers signed | Money went out | Money is in | Hi {first}, the lender sent the money for {what}. Do you see it in your account? | It's there! I looked three times.
MESS: What are they still waiting for? I sent you everything already! | 2 | You open nine emails to find which page isn't there.
PAPER: Fee agreement | The fee is due the day the money lands. If no lender says yes, you pay nothing.
HELLO: Is it for a business that's running already, or are you just starting?
ASKS: Hi, the bank said no. Can you still get me 60,000 for my store?
JOB: money for a second store | 2400 | 1
JOB: a line of credit, grocery | 950 | 1
JOB: a used box truck | 750 | 1
JOB: stock before the season | 1500 | 2
JOB: payroll until customers pay | 600 | 2
JOB: a kitchen for a caterer | 1800 | 3
JOB: three loans into one | 2100 | 3
JOB: a machine that packs boxes | 750 | 4
JOB: a warehouse with a dock | 3600 | 5
JOB: thirty thousand in three days | 900 | 6
JOB: money by tomorrow morning | 600 | 7
VISIT: Go through two offers
VISIT: First talk, bring statements
VISIT: Sign the papers
VISIT: See the warehouse
VISIT: Talk with the accountant
VISIT: Half is paid back, renew?
VISIT: Three loans into one
CALENDAR: First talk
CALENDAR: Go through offers
CALENDAR: Signing
CHAT: whatsapp | How much can I get? | Send me your last four bank statements, then I can tell you something real | Ok, tonight you have them
CHAT: sms | Somebody promised me 50,000 in one hour | Ask them what you pay back in all. Then call me | Wow. I'm staying with you
CHAT: email | Attached are photos of my bank statements | Lenders send photos back. Please download them from the bank's page | Got it, here are the real ones
CHAT: whatsapp | When does the first payment go out? | The first business day after the money is in | Good that I asked
CHAT: sms | I paid back half. Can I take more?
CHAT: webchat | We had one bad month in the summer. Is it over for me?
CHAT: whatsapp | They want a voided check. What do I write on it?
TICKET: Everybody calls me now | Since last week five people call me about loans. Did you give out my number?
TICKET: They took it twice | The lender took the payment two times this week. Can you call them?
TICKET: Wants to pay it off | I want to be done with it. How much is left if I pay today?
TASK: Get the missing pages, four files
TASK: Call the lender about the oven
TASK: Why did the deli get a no?
TASK: Payoff letter for the old loan
TASK: Who paid back half already?
TASK: Old offers, still good or not?
TASK: New application form, two pages only
PROJECT: Who lends to whom | One list: which lender likes which trade, how much and how fast.
PROJECT: Last year's customers | Thirty are nearly paid up. Who needs more?
REVIEW: 5 | The first one who told me what I pay back in all, before I signed.
REVIEW: 5 | Three days later the money was in, and a day after that the truck was mine.
REVIEW: 4 | Good people. But the papers, oh, the papers.
REVIEW: 5 | Told me not to take a second loan. That's why I came back.
REVIEW: 2 | I sent the same bank statement three times to three people.
KNOW: What do I have to send? | Four bank statements with every page, your license and a voided check.
KNOW: How long does it take? | Two days until the first answer. A building takes about six weeks.
KNOW: What do you cost? | $30 on every $1,000 you get. No money, no fee.
KNOW: Does it hurt my credit? | The first look doesn't. Before the last signature one lender checks, and we tell you first.
KNOW: How old does my business have to be? | One year for most lenders, two years for a line of credit.
GAP: Do you also do a loan for a house?
GAP: Can I pay it back early and pay less?
RULE: Is a paper missing | 2 days before Needs it by | Hi {first}, you need the money in two days. Is there a paper you still have to send me?
RULE: Pick up the phone | moves to Said yes | Hi {first}, the lender calls you once before the money goes out. Please pick up, also when you don't know the number.
RULE: Half is paid back | moves to Funded | Hi {first}, once you paid back half, the next offer is mostly a better one. Write me then, not before.
TEAM: Front desk | in
TEAM: Files and lenders | in
TEAM: Reads the statements | in
STATUS: Before you sign anywhere, ask one thing: what do I pay back in all?
STATUS: Funded this week: an oven, two vans and somebody's second store.
STATUS: The bank said no? Send me four bank statements. Then we know more.
FORM: What's the money for? | A truck or a machine; Stock; Payroll; A building; Paying off a loan
SNIPPET: What I need | Hi {first}, please send your last four bank statements, every page, and a photo of your license.
SNIPPET: How to read an offer | First look at what you pay back in all. Then at how often they take it. Then at everything else.
FIRM: Truck Dealer | Buyers who need the money first
FIRM: Accounting Office | Their clients, when taxes are due
NEWS: Stock before Pesach | Hi {first}, if you need money for Pesach stock, send me your statements now. In March every lender gets slow.
NEWS: Half is paid back | Hi {first}, you paid back more than half. Want to see what they'd offer you today? Looking costs nothing.
CAREFUL: Kleegr doesn't lend money, doesn't check credit and doesn't know what a lender answers. Never name a rate, and never say that somebody gets it.
HEARS: business loans, business loan, business funding, funding broker, merchant cash advance, merchant cash advances, mca broker, mca, loans for businesses, money for businesses, businesses funded | funding, line of credit, cash advance, working capital
`;
