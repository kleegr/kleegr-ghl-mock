export default `
KIND: out
TRADE: Office coffee and water | Brings coffee, water and cups to offices and keeps the machines clean
NAME: Third Cup Coffee
WORK: Delivery | Deliveries
STEP: Wants to try; Tasting; Price is out; Said yes; Machine is in; On the route; Stays with instant
WAITS: Price is out | Said yes
PRICE: Ten bottles of water | 110 | 15 | Five gallons each, put on the cooler
PRICE: Coffee beans, five pounds | 88 | 10 | About 200 cups
PRICE: Bean machine, by the month | 149 | 45 | Cleaned and fixed by us
PRICE: Coffee and water for an office | 420 | 30 | A month, up to 40 people
PRICE: Tasting at your office | 0 | 30 | Three coffees, and everybody votes
EXTRA: Cups and lids, 500 | 62
EXTRA: Oat milk, twelve | 48
QUIET: a bean machine for thirty people | 149 | 22 | Hi {first}, your bean machine is here. Should I put it in this week? | The boss made us finish the old pods first. They're gone. Yes, bring it! | They had to finish the old pods first.
OWES: two months of water for a school | 440 | 31 | Just paid it. Somebody put a coffee on the bill, nobody could read it!
CLAIM: fourteen bottles that didn't come back | 140 | Fourteen empty bottles? We never had fourteen bottles in this office! | Every empty bottle that doesn't come back costs $10. | Found them. All fourteen, behind the copier. Come and get them.
CALL: Hi, our machine says "descale" and now it only blinks. Can somebody come today? | A machine that blinks
LIST: Stops | Stop
COLUMN: Comes on | date
COLUMN: Where it goes | text
COLUMN: Empties | number
COLUMN: Price | money
STANDS: Running low/Packed/On the van/Nobody opened/Delivered
ROW: Beans and milk, four bags | 0 | Kitchen, third floor | 0 | 372 | Packed
ROW: Twelve bottles of water | -1 | Guard didn't let us up | 9 | 132 | Nobody opened
ROW: Decaf and tea | 0 | Next to the copier | 0 | 96 | On the van
ROW: Twenty bottles for two floors | 1 | Freight elevator only | 16 | 220 | Packed
ROW: Cups, lids and sugar | 2 | Closet by the front desk | 0 | 84 | Running low
ROW: Beans for the bean machine | 1 | Teachers' room | 0 | 88 | Running low
ROW: Six bottles for a dentist | 3 | Back door, ring twice | 5 | 66 | Packed
ROW: Hot chocolate and oat milk | 0 | Reception | 0 | 105 | On the van
ROW: Eight bottles of water | -2 | Warehouse, by the time clock | 8 | 88 | Delivered
ACT: Running low | Pack it | Packed | Hi {first}, you must be almost out. I packed for you: {what}, {price}. Is that right? | How did you know? Yes!
ACT: Packed | It's on the van | On the van | Hi {first}, it's on the van now: {what}. Nobody has to run to the corner store. | You just saved this whole office!
ACT: On the van | It's in the kitchen | Delivered | Hi {first}, it's all put away: {what}. Please keep the empty bottles by the door for next time. | Already on my second cup
ACT: On the van | Nobody opens | Nobody opened | Hi {first}, the driver is downstairs with your order: {what}. Who can open? | Coming down in one minute!
ACT: Nobody opened | Try again | On the van | Hi {first}, we're coming back with it: {what}. Can you tell the front desk? | Told them. The side door is open
MESS: We're out of coffee, and twelve people just sat down for a meeting! | 1 | You pull over and count the bags in the van.
PAPER: Machine agreement | The machine is $149 a month and stays ours. We clean it every four weeks. Every empty bottle that doesn't come back costs $10.
HELLO: Is something running out, or does the machine need help?
ASKS: Hi, we're 25 people and the coffee here is terrible. What can you do?
JOB: coffee for a new office, 25 people | 310 | 1
JOB: water for a warehouse | 220 | 1
JOB: two coolers, hot and cold | 58 | 1
JOB: a bean machine, tasting on Monday | 149 | 2
JOB: tea, cocoa and no coffee | 74 | 2
JOB: one machine on every floor | 447 | 3
JOB: everything for a law office | 420 | 3
JOB: a machine with real milk | 189 | 4
JOB: a teachers' room, machine is in | 260 | 5
JOB: water every second week | 110 | 6
JOB: one box of pods a year | 65 | 7
VISIT: Tasting, three coffees
VISIT: Put in the bean machine
VISIT: Clean the machine, change the filter
VISIT: Machine leaks, look at it
VISIT: Water, second floor
VISIT: Move the cooler to the new office
VISIT: Count what's in the closet
CALENDAR: Route
CALENDAR: Tastings
CALENDAR: Machine service
CHAT: sms | The coffee tastes like the box it came in | Time for a cleaning. I'm there tomorrow before ten, $0 | Please. The accountants are getting angry
CHAT: whatsapp | How much coffee do 30 people drink? | About 20 pounds a month. The first month I count, then I just bring it | We have two who drink for five
CHAT: email | Can you bill all three of our offices on one bill? | Yes, one bill, and every office has its own line on it | That's why we're switching to you
CHAT: whatsapp | Two bottles are left. Is that enough until you come? | For 40 people that's one day. I bring ten tomorrow | Good. And cups!
CHAT: webchat | Do you also have decaf that tastes like something?
CHAT: sms | Somebody put soup in the bean machine
CHAT: facebook | Do you deliver to a small office, only five people?
TICKET: Cooler drips | There's a little puddle under the cooler every morning. Now there's a bucket.
TICKET: Wrong beans | We always get the dark ones. These are light, and everybody noticed.
TICKET: Two boxes are missing | The bill says six boxes of cups. Four came.
TASK: Load the dark beans for the route
TASK: Filters for four machines
TASK: Pick up nine empty bottles, second floor
TASK: Write everybody who's closed next week
TASK: Order lids, we have one box
TASK: Clean the tasting cups
TASK: Fix the cooler that drips
PROJECT: Every office with its usual | So the van is packed before anybody writes that it's empty.
PROJECT: A second van for the city | Two floors and no parking take the whole morning.
REVIEW: 5 | They came before we ran out. In six years nobody ever did that.
REVIEW: 5 | Our office votes on everything. This was the first time everybody agreed.
REVIEW: 4 | Coffee is great. The machine is louder than our boss.
REVIEW: 5 | I wrote at eight that it blinks. At ten there was coffee.
REVIEW: 2 | Good beans, but on Monday we had no water, and nobody told us.
KNOW: Do I have to buy the machine? | No. The bean machine is $149 a month, and we clean and fix it.
KNOW: How often do you come? | Every week or every two weeks, always the same day.
KNOW: How much is one bottle of water? | $11 for five gallons. The empty one goes back with us, or it's $10.
KNOW: What do we need for a cooler? | A plug and two feet of wall. It's $29 a month, hot and cold.
KNOW: Can we stop when we want? | Yes, write us 30 days before. We take the machine and the empties.
GAP: Can you bring cake for a birthday?
GAP: Do you fix a machine that isn't from you?
RULE: Tomorrow is your day | 1 day before Comes on | Hi {first}, tomorrow the coffee van comes. Need cups, milk or tea too? Write before 5, then it's packed.
RULE: The machine is coming | moves to Said yes | Hi {first}, wonderful. Which floor, and is there a plug by the counter? Then I bring the machine this week.
RULE: How does it taste | moves to On the route | Hi {first}, a week with the new coffee. Too strong, too weak? I can change it on the next stop.
TEAM: Office and orders | in
TEAM: Drives the route | out
TEAM: Machine service | out
STATUS: Monday, 7:40, first stop. If you smell coffee on the elevator, that was us.
STATUS: New dark roast on the van. Write "taste" and you get a bag on the next stop.
STATUS: Forty bottles up to the fourth floor. The elevator had its day off.
FORM: What do you need? | Coffee; Water; A machine; Cups and everything else; Our machine is broken
SNIPPET: It says descale | Hi {first}, press and hold the drop for five seconds, then it still makes coffee today. We clean it on the next stop.
SNIPPET: Where are the empties | Please leave the empty bottles by the back door, caps on or off. Then nobody has to look for them.
FIRM: Law office | Two machines, good cups for guests
FIRM: Warehouse | Twenty bottles a week in summer
NEWS: Closed next week? | Hi {first}, is your office closed next week? Write "closed" and we skip your stop. Otherwise the van comes like always.
NEWS: Taste the new one | Hi {first}, a new dark roast came in. We put a small bag in your next delivery. Tell us what the office says.
CAREFUL: Kleegr doesn't know how much is left in a machine or a closet. It keeps what every office usually takes, when the van comes, and what's still open.
HEARS: office coffee, coffee delivery, coffee to offices, coffee for offices, water delivery, water coolers, water cooler, coffee machines for offices, break room, deliver water, deliver coffee | coffee machines, bottled water
`;
