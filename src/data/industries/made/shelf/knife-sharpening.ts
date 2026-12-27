export default `
KIND: out
TRADE: Knife sharpening | Brings butchers and kitchens sharp knives and takes the dull ones back
NAME: Edge Route Sharpening
WORK: Swap | Swaps
STEP: Asked; Knives counted; Price is out; On the route; First swap done; Every week; Sharpens himself
WAITS: Price is out | On the route
PRICE: Butcher, a set of twelve, a week | 48 | 20 | Sharp ones in, dull ones out
PRICE: Kitchen, a set of six, a week | 27 | 15 | Same day every week
PRICE: Slicer blade | 35 | 30 | Done on the spot
PRICE: Scissors, a dozen | 66 | 30
PRICE: Count and tag his own knives | 0 | 30 | Every knife gets his number
EXTRA: Knife with a new handle | 18
EXTRA: Box with slots | 24
QUIET: twelve knives a week for a butcher | 48 | 12 | Hi {first}, your twelve knives are tagged and ready. Which day should we come? | Do I get my own back? The last guy mixed them up. Then Tuesday! | They were afraid to get somebody else's knives.
OWES: four weeks of knives | 192 | 16 | Just paid it. Sorry! My hands are never clean when the bill comes.
CLAIM: a knife that didn't come back | 85 | One of mine is missing! I'm not paying this month. | We count at the door, both ways, and you sign the number. | You're right, eleven went out. The twelfth was under my table.
CALL: Hi, I have a butcher store and my knives are always dull. Do you pick up? | Butcher, a set of twelve, a week
LIST: Sets on the route | Set
COLUMN: Next swap | date
COLUMN: His knives | text
COLUMN: Counted | choice | All there/One missing/Not counted yet
COLUMN: Price | money
STANDS: Dull, picked up/On the wheel/Sharp, in his box/On the truck/Back with him
ROW: Set 14, the butcher on the corner | 1 | Twelve, black handles | All there | 48 | On the wheel
ROW: Set 7, a hall kitchen | 0 | Six long, two short | Not counted yet | 35 | Sharp, in his box
ROW: Set 22, the fish counter | -1 | Eight, blue tape | One missing | 40 | Dull, picked up
ROW: Set 3, a takeout | 2 | Six, white handles | All there | 27 | On the truck
ROW: Set 31, the big meat plant | 0 | Forty, all numbered | All there | 150 | On the wheel
ROW: Set 9, a caterer | 3 | Ten, one with a new handle | All there | 58 | Sharp, in his box
ROW: Set 18, a bakery | 5 | Four bread knives | Not counted yet | 27 | Dull, picked up
ROW: Set 26, a pizza store | 1 | Three wheels, one knife | All there | 27 | On the truck
ROW: Set 11, a nursing home kitchen | -2 | Six, green tape | All there | 27 | Back with him
ACT: Dull, picked up | Counted, on the wheel | On the wheel | Hi {first}, we have yours: {what}. Every one is counted, and they come back to you, only sharp. | Good. The small one is my favorite
ACT: On the wheel | Sharp, in his box | Sharp, in his box | Hi {first}, sharp and back in your own box: {what}. | My guys are asking for them already
ACT: Sharp, in his box | On the truck | On the truck | Hi {first}, on the truck now: {what}. Please have the dull ones ready. | They wait by the back door
ACT: On the truck | Swapped | Back with him | Hi {first}, swapped and counted: {what}. Careful today, they're really sharp. | A tomato! I cut it like air
MESS: These aren't my knives! Mine have blue tape. Where are mine? | 3 | You're double parked, with a box of knives in each hand.
PAPER: Swap agreement | We count at the door, both ways, and you sign the number. Every knife has your tag, and you get your own back. Skip a week, and tell us the day before.
HELLO: How many knives do you have, and how fast do they get dull?
ASKS: Hi, do you sharpen for butchers? We go through twelve a week.
JOB: twelve knives for a butcher | 48 | 1
JOB: a slicer that tears the meat | 35 | 1
JOB: scissors for a sewing shop | 66 | 1
JOB: knives for a big kitchen | 90 | 2
JOB: a second box for a holiday week | 96 | 2
JOB: forty knives, numbered | 150 | 3
JOB: a hall with three kitchens | 81 | 3
JOB: six knives, every Tuesday | 27 | 4
JOB: a fish counter, eight long ones | 40 | 5
JOB: a takeout, open till late | 27 | 6
JOB: a butcher with his own wheel | 48 | 7
VISIT: Swap, set of twelve
VISIT: Swap, hall kitchen
VISIT: Count and tag new knives
VISIT: Slicer blade, on the spot
VISIT: Swap, fish counter
VISIT: Bring a second box
VISIT: Look for a missing knife
CALENDAR: Route
CALENDAR: At the wheel
CALENDAR: New customers
CHAT: whatsapp | Can you come a day earlier this week? The holiday kills me | Monday at 7, and I bring you a second box | You're a good man
CHAT: sms | How do I know I get my own back? | Every knife has your number, and we count at the door together | That's what I wanted to hear
CHAT: email | We have three kitchens and about sixty knives. What would that be a month? | Around $900, swapped twice a week. The list is attached | Send somebody to count
CHAT: whatsapp | One came back with a chip in it | Put it aside, tomorrow you get a new one. It goes on us | Good
CHAT: sms | The driver didn't find the back door
CHAT: webchat | Do you also do scissors?
CHAT: whatsapp | What does it cost for one restaurant?
TICKET: Not my knife | There's a knife with a red handle in my box. We don't have red ones.
TICKET: One is missing | I counted eleven. It was always twelve.
TICKET: Dull after two days | The long one was dull again after two days.
TASK: New tags for set 22
TASK: Find the knife with the blue tape
TASK: Order six boxes with slots
TASK: New stone for the big wheel
TASK: Call the meat plant about Monday
TASK: Put a red knife back where it belongs
TASK: Second box for every butcher, holiday week
PROJECT: A number on every knife | So nobody ever gets somebody else's again.
PROJECT: Two routes, one truck each | Butchers in the morning, kitchens after lunch.
REVIEW: 5 | I get my own knives back, every week, on the minute.
REVIEW: 5 | They found a knife we lost in our own kitchen.
REVIEW: 4 | Very sharp. Once they came when we were closed.
REVIEW: 5 | My people stopped fighting over the one good knife.
REVIEW: 2 | We got a stranger's box once and worked with it a whole day.
KNOW: Do I get my own knives back? | Yes. Every knife has your number, and we count together at the door.
KNOW: How often do you come? | Every week, the same day. Before a holiday also twice.
KNOW: What does it cost? | $48 a week for twelve, $27 for six. Lost or chipped by us, we replace it.
KNOW: Do you sharpen on the spot? | Slicer blades yes. Knives go to the wheel, and you get sharp ones the same minute.
KNOW: Can I skip a week? | Yes, tell us the day before.
GAP: Do you sell new knives?
GAP: Do you come at night?
RULE: Dull ones ready | 1 day before Next swap | Hi {first}, tomorrow we swap. Please put the dull ones by the back door, all of them, also the one under the table.
RULE: Welcome to the route | moves to On the route | Hi {first}, you're on the route! Every knife has your number now, and the first swap is this week.
RULE: Is everything his | moves to First swap done | Hi {first}, first swap is done. Please look: are they all yours, and sharp enough?
TEAM: At the wheel | in
TEAM: Driver, butchers | out
TEAM: Driver, kitchens | out
STATUS: Three hundred knives today. All ten fingers are here.
STATUS: If your tomato fights back, call us.
STATUS: Holiday week: second boxes for butchers, tell us how many.
FORM: What needs to be sharp? | Butcher knives; Kitchen knives; A slicer; Scissors; Something else
SNIPPET: Count with us | Hi {first}, we count at the door, going out and coming in. Then nobody has to search.
SNIPPET: Before a holiday | Hi {first}, next week everybody cuts double. Do you want a second box?
FIRM: Meat plant | Forty knives, twice a week
FIRM: Restaurant supply | Sends us everybody who buys a knife
NEWS: Holiday week | Hi {first}, second boxes go out on Sunday. How many do you need?
NEWS: A slicer check | Hi {first}, when the slicer tears, it's the blade. $35, done while you wait. Should I bring the stone?
CAREFUL: Kleegr doesn't see the knives. It keeps whose they are, how many went out and came back, and who still waits for his.
HEARS: knife sharpening, sharpen knives, sharpening knives, knife sharpener, sharpening service, sharpening, blade sharpening, knife exchange, swap knives, sharp knives, dull knives, dull ones, dull ones back, sharpen blades | blades, knives, scissors sharpening
`;
