export default `
KIND: out
TRADE: Credit card processing | Sets up stores to take cards, and comes when the machine doesn't work
NAME: Chip & Tap
WORK: Setup | Setups
STEP: New store; Statement came in; Price is out; Signed up; Machine is programmed; Takes cards now; Changed nothing
WAITS: Price is out | Signed up
PRICE: Counter machine | 349 | 45 | Tap, chip and swipe, with your store in it already
PRICE: Handheld machine | 399 | 45 | For deliveries and for tables
PRICE: Kiosk or lobby screen | 899 | 90
PRICE: Three stores, one login | 1047 | 120 | For a chain, every store with its own total
PRICE: Read your statement | 0 | 20 | We show what you pay today
EXTRA: Box of fifty paper rolls | 48
EXTRA: Loaner machine, one night | 75
QUIET: two machines for a shoe store | 698 | 14 | Hi {first}, your two machines are here, all set. Should we switch them after you close? | After we close? I was afraid to lose a day. Yes, come tonight! | They were afraid of a day without cards.
OWES: three machines for a pizza store | 1047 | 20 | Just paid it. By card, of course! I was still looking for a stamp.
CLAIM: three months without the security form | 117 | What's this $39 every month? That was never on my statement. | Until the yearly security form is filled in, it's $39 a month. | That form! It's under the register. You get it today.
CALL: My machine only takes the chip, and everybody wants to tap. What does a new one cost? | a machine with tap
LIST: Machines to fix | Machine
COLUMN: Promised for | date
COLUMN: What it does | text
COLUMN: Kind | choice | Counter/Handheld/Kiosk
COLUMN: Price | money
STANDS: Called in/Trying the trick/New one is packed/Driver has it/Takes cards again
ROW: The handheld for deliveries | -1 | Doesn't hold a charge | Handheld | 399 | New one is packed
ROW: The machine at register two | 0 | Says error | Counter | 349 | Called in
ROW: The machine at the deli | 0 | Paper comes out white | Counter | 48 | Trying the trick
ROW: The handheld that fell down | 1 | Glass is broken | Handheld | 399 | Driver has it
ROW: The kiosk in the lobby | 3 | Freezes at the tip | Kiosk | 95 | Called in
ROW: The old one with buttons | 4 | Can't tap | Counter | 349 | New one is packed
ROW: The machine by the window | 1 | Loses the Wi-Fi | Counter | 95 | Trying the trick
ROW: The loaner for the hall | 2 | Needed for one night | Handheld | 75 | Driver has it
ROW: The machine full of coffee | -3 | Sticky keys | Counter | 349 | Takes cards again
ACT: Called in | Unplug, count to thirty | Trying the trick | Hi {first}, about {what}: unplug it, count to thirty, plug it in. Still bad? We swap it today. | It's back! The whole line clapped.
ACT: Trying the trick | Pack a new one | New one is packed | Hi {first}, enough with {what}. A new one is packed, and your store is in it already. | Ok, until then I write it down
ACT: New one is packed | Driver has it | Driver has it | Hi {first}, the driver has a new one for you. Please have {what} ready, and the cable too. | It's in a bag by the door
ACT: Driver has it | It takes cards | Takes cards again | Hi {first}, {what} takes cards again. We ran one dollar through. You get it back. | Keep the dollar!
MESS: The machine says error and I have six people in line | 2 | You explain the same trick for the fifth time today.
PAPER: Merchant agreement | $25 a month and ten cents a sale, month to month. A machine we lent you comes back within 30 days.
HELLO: Do you take cards with us already, or is it a new store?
ASKS: Hi, I pay over $900 a month in card fees. Is that normal?
JOB: a machine that takes tap | 349 | 1
JOB: six handhelds for waiters | 2394 | 1
JOB: a grocery with four registers | 1396 | 1
JOB: cards over the phone | 300 | 2
JOB: a kiosk for a lobby | 899 | 2
JOB: two registers, one total | 698 | 3
JOB: a machine for a fair | 75 | 3
JOB: three stores, one owner | 1047 | 4
JOB: a handheld for the driver | 399 | 5
JOB: a store that opens Sunday | 349 | 6
JOB: switching to save six dollars | 349 | 7
VISIT: Switch two machines after closing
VISIT: Set up a new store
VISIT: Read the statement together
VISIT: Swap the handheld
VISIT: Show the new cashier
VISIT: Bring paper and a cable
VISIT: Kiosk in the lobby
CALENDAR: Setups
CALENDAR: Read a statement
CALENDAR: Swaps
CHAT: whatsapp | The paper comes out white, nothing on it | Take the roll out and turn it around. It prints only on one side | I'm so embarrassed. Thank you
CHAT: sms | Where is yesterday's money? | You closed the day at 9:40. After 9 it comes a day later | Ok, tomorrow I close at 8
CHAT: whatsapp | I charged somebody 480 and it was 48 | Press void before you close the day. Then nobody ever sees it | Done! You saved me a phone call
CHAT: email | Can we take cards in all three stores and see one total? | Yes. $1,047 for three machines, and every store has its own page | Send me the papers please
CHAT: webchat | Do you also have one that works without internet?
CHAT: sms | Somebody took the money back after two months. What now?
CHAT: whatsapp | Can I put the fee on the customer?
TICKET: Money didn't come | Three days of sales aren't in my account. It's $6,200 and I have to pay suppliers.
TICKET: Charged for a dead line | We closed the second store in the fall, and you still take $25 for it.
TICKET: Machine goes to sleep | Every time somebody wants to pay, it first has to wake up. Can you change that?
TASK: Answer the shoe store's chargeback today
TASK: Call who didn't fill the form
TASK: Order paper rolls, four boxes left
TASK: Program two for Sunday's opening
TASK: Get the loaner back from the hall
TASK: Three days of deposits, where are they?
TASK: Take the closed store off the bill
PROJECT: Everybody on tap | Forty stores still have a machine that only takes the chip.
PROJECT: Five machines in the car | So a broken one gets swapped on the first drive.
REVIEW: 5 | The machine went down in the middle of the day. An hour later we had another one.
REVIEW: 5 | They read my old statement with me. I was paying for a machine I gave back.
REVIEW: 4 | Nobody understands these fees, but at least here somebody explains them.
REVIEW: 5 | They switched us at night. In the morning we just opened.
REVIEW: 2 | The machine is good, but nobody told me about the form.
KNOW: When is the money in my account? | The next business day, if you close the day by 9 in the evening.
KNOW: What does it cost a month? | $25 and ten cents a sale, on top of what the card companies take.
KNOW: How fast do I get a machine? | Two days after you sign. In a rush we lend you one the same day.
KNOW: Am I stuck with you for years? | No, month to month. A machine we lent you comes back within 30 days.
KNOW: Somebody took the money back, what now? | You have 10 days to answer. Send us the receipt, and we write it with you.
GAP: Can I take food stamps with this machine?
GAP: Does it work with my old cash register?
RULE: Tomorrow we're there | 1 day before Promised for | Hi {first}, tomorrow we come about your machine. Close the day before we unplug it, so no sale gets lost.
RULE: Close the day | moves to Takes cards now | Hi {first}, one thing: close the day every evening before 9. Then the money is there in the morning.
RULE: Your machine is programmed | moves to Machine is programmed | Hi {first}, your machine is programmed and has your store's name on the receipt. When do you close today?
TEAM: Office | in
TEAM: Programs the machines | in
TEAM: Out to stores | out
STATUS: Is the receipt white? Turn the roll around. There, I just saved you a call.
STATUS: Send me a picture of your last card statement. I circle what you don't need.
STATUS: A wedding hall, a fair, one busy night? We lend you a machine for $75.
FORM: What do you need? | A first machine; A machine that taps; Lower fees; Something's broken; More than one store
SNIPPET: Unplug it first | Hi {first}, unplug it, count to thirty, plug it back in. Then try one dollar on your own card.
SNIPPET: Close the day | Press menu, then close the day. Do it before 9, and the money is there the next business day.
FIRM: Pizza Chain | Handhelds for every driver
FIRM: Wedding Hall | A second machine on busy nights
NEWS: The yearly form | Hi {first}, once a year there's a security form with 20 questions. Call us, we do it together in ten minutes, and you don't pay the $39.
NEWS: Before Purim | Hi {first}, before Purim the lines get long. Need a second machine for two weeks? $75, and we bring it.
CAREFUL: Kleegr doesn't process their cards and doesn't see a machine from far. Never promise what somebody will save before you've seen the statement.
HEARS: credit card machine, credit card machines, credit card processing, card processing, card machines, card machine, card terminals, credit card terminals, merchant services, payment processing, process credit cards | take credit cards, terminals, processing
`;
