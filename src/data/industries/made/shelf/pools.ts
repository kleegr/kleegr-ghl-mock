export default `
KIND: out
TRADE: Pool service | Opens, cleans, fixes and closes swimming pools
NAME: Clear Bottom Pools
WORK: Pool | Pools
STEP: Asked; Saw the pool; Price is out; On the route; Water is clear; Season is paid; Nephew does it
WAITS: Price is out | On the route
PRICE: Pool opening | 425 | 120 | Cover off, pump on, first chemicals in
PRICE: Weekly cleaning, a month | 380 | 45 | Vacuum, brush, test, chemicals too
PRICE: New liner | 5600 | 480 | Average pool, any color
PRICE: Camps and hotels, a month | 1650 | 60 | Three visits a week, and the logbook
PRICE: Swamp to blue | 650 | 180 | As many visits as it takes
EXTRA: Bag of salt | 14
EXTRA: New skimmer basket | 28
QUIET: a new liner before the season | 5600 | 22 | Hi {first}, your pool is still on my list. The blue liner, or the stone one? | The stone one! The kids voted, I only forgot to tell you. Yes! | They were letting the kids vote on the color.
OWES: a month of cleaning and salt | 464 | 17 | Just paid it. Sorry, my phone was on the bottom of the pool!
CLAIM: a visit with a locked gate | 95 | $95, and nobody even touched the water? I never agreed to that. | If the gate is locked when we come, that visit is still $95. | Right. I locked it, and I have the only key.
CALL: I want to open the pool early this year. When can you take off the cover? | Opening the pool
LIST: Pools this week | Pool
COLUMN: Next visit | date
COLUMN: Good to know | text
COLUMN: Water | choice | Salt/Chlorine/Indoor
COLUMN: Price | money
STANDS: Gone green/On the route today/Waits for a part/Chemicals are in/Blue
ROW: The big one with the slide | 0 | There's a dog, write first | Chlorine | 650 | Gone green
ROW: The salt pool behind the deck | 0 | Gate sticks, push hard | Salt | 380 | On the route today
ROW: The kidney pool on the hill | -2 | Pump motor is ordered | Chlorine | 720 | Waits for a part
ROW: The indoor pool | 1 | Shoes off, they check | Indoor | 540 | On the route today
ROW: The camp pool, deep end | 1 | Logbook hangs on the fence | Chlorine | 1650 | Chemicals are in
ROW: The round one by the shed | 3 | Leaves, every week leaves | Chlorine | 380 | Gone green
ROW: The long one, new liner | 2 | First fill, no vacuum yet | Salt | 5600 | Chemicals are in
ROW: The hotel pool | 4 | Only before 8 in the morning | Indoor | 1650 | Waits for a part
ROW: The little one with the frog | -1 | Put the frog back, they love it | Chlorine | 380 | Blue
ACT: Gone green | I'm coming now | Chemicals are in | Hi {first}, I'm coming to {what} now. No swimming until tomorrow. Today it's the hose and ice pops. | Thirty kids and one hose. Come fast!
ACT: On the route today | Done, chemicals are in | Chemicals are in | Hi {first}, {what}: vacuumed and brushed, chemicals are in. Please nobody in the water for four hours. | They're standing there in goggles already
ACT: Waits for a part | The part is here | On the route today | Hi {first}, the part for {what} is on my truck. I come today. Is the dog inside? | He's inside. He wanted to help
ACT: Chemicals are in | They can swim | Blue | Hi {first}, I tested {what}. The numbers are good, everybody in! Cover on at night, please. | Did you hear that splash over there?
MESS: Thirty kids are coming at 4 and the water is green! | 1 | You're lying behind a pump in somebody's shed, soaking wet.
PAPER: Season agreement | We come once a week, $380 a month, chemicals included. If the gate is locked when we come, that visit is still $95. Closing in the fall is extra, $395.
HELLO: Is the pool open already, or does the cover come off first?
ASKS: Hi, we bought a house with a pool. What do we do with it?
JOB: a pool that came with the house | 380 | 1
JOB: water like pea soup | 650 | 1
JOB: an opening before Memorial Day | 425 | 1
JOB: a heater that only clicks | 480 | 2
JOB: a leak, an inch a day | 950 | 2
JOB: salt and no more chlorine | 1900 | 3
JOB: a hole in the liner | 5600 | 3
JOB: every week, a salt pool | 380 | 4
JOB: a camp pool, three months | 4950 | 5
JOB: closing it, and a new cover | 2450 | 6
JOB: only advice for the nephew | 95 | 7
VISIT: Take the cover off
VISIT: First cleaning this season
VISIT: Find where it leaks
VISIT: Teach them the pump
VISIT: Change the filter sand
VISIT: Test the camp pool
VISIT: Close it for the winter
CALENDAR: Route
CALENDAR: Repairs
CALENDAR: Open and close
CHAT: whatsapp | Is it normal that it loses water? | A finger a week is the sun. An inch a day is a leak | Then it's not the sun
CHAT: sms | The robot is climbing out of the pool | Good sign, there's nothing left to clean. Shorten the cord a little | It went back in, a bit insulted
CHAT: email | Our camp opens in three weeks and the inspector comes before that. Can you be there? | I'm there with the logbook. $1,650 a month, three visits a week | Good, sending you the signed paper
CHAT: whatsapp | Can we swim today? You were here at 9 | From 1 o'clock. The pump stays on until night | They're counting the minutes
CHAT: sms | There's a frog living in the skimmer. What do I do with it?
CHAT: webchat | When does it have to be closed so nothing freezes?
CHAT: facebook | Do you also fix hot tubs?
TICKET: Cloudy again | You were here Monday, and I can't see the drain any more.
TICKET: Pool on the cover | The cover pump didn't go on. Now there's a second pool on my cover.
TICKET: Wants a different day | You come exactly when my guests come. Can it be a day earlier?
TASK: Load twelve bags of salt
TASK: Ask the camps for their opening days
TASK: Motor for the kidney pool
TASK: Write in the camp logbook
TASK: Sew the hole in the big net
TASK: Which gates have a new code?
TASK: Test strips, one box left
PROJECT: Two routes, not one | One north, one south, so nobody drives across town four times a day.
PROJECT: Covers that close with a button | Four customers asked. We learn it before the season starts.
REVIEW: 5 | On Monday it was a swamp. On Wednesday I could read the letters on the drain.
REVIEW: 5 | We filled that pool with a hose all summer. They found the leak in an hour.
REVIEW: 4 | Always clean. They come at 7, and then the dog is up, so everybody's up.
REVIEW: 5 | Forty people in the yard and the pump stopped. They came with a new one.
REVIEW: 2 | The water was always fine, but twice they left the gate open.
KNOW: When can we swim after you were here? | After four hours. If it was green, only the next morning.
KNOW: What does an opening cost? | $425 with the first chemicals. If it's green under the cover, $225 more.
KNOW: How long should the pump run? | Eight hours a day, and in a heat wave twelve.
KNOW: Do you come when it rains? | Yes, that's when the water needs us. Only thunder moves it a day.
KNOW: Are the chemicals included? | Yes, in the $380 a month. Only salt is extra, $14 a bag.
GAP: Can you heat it so we can swim until October?
GAP: Do you also build new pools?
RULE: Gate open, dog inside | 1 day before Next visit | Hi {first}, we're at your pool tomorrow. Please leave the gate open and the dog in the house.
RULE: On the route now | moves to On the route | Hi {first}, you're on the route, once a week. Is there somebody who can open the gate if you're out?
RULE: Before the frost | moves to Season is paid | Hi {first}, that was a good season. Before the frost the pipes have to be empty. Which week is good?
TEAM: Office | in
TEAM: Route | out
TEAM: Pumps and leaks | out
STATUS: Same pool, two days apart. No, we didn't change the water.
STATUS: If you can't see the drain, nobody goes in. Write us, and we come.
STATUS: Eleven openings left before Memorial Day. Write "blue" and one is yours.
FORM: What's with the pool? | It's green; Open it; Clean it every week; It leaks or it hums; We just bought the house
SNIPPET: Four hours | Hi {first}, the chemicals are in. Please wait four hours, and leave the pump on until night.
SNIPPET: Cloudy water | Hi {first}, let the pump run all night and brush the walls once. If it's still cloudy tomorrow, I come.
FIRM: Hotel | Indoor pool, three visits a week
FIRM: Day camp | Two pools, tested every morning
NEWS: The first hot day | Hi {first}, on the first hot day everybody calls. Pick your opening now, $425, and you're the one who swims.
NEWS: Closing time | Hi {first}, there are more leaves than kids in the pool now. Closing is $395, with the pipes blown out. Which week?
CAREFUL: Kleegr doesn't test water, and never says that it's safe to swim. It keeps the route, the gate, the dog, and who was told to wait.
HEARS: pool service, pool cleaning, pool company, swimming pool, swimming pools, pool guy, pool repair, pool repairs, clean pools, open pools, open and close pools, fix pools, pool maintenance, pool opening, pool openings, pool liners, hot tubs, pool and spa | pools, pool, spas
`;
