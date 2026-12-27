export default `
KIND: out
TRADE: Bathroom remodeling | Takes out old bathrooms and builds new ones, tile, pipes and all
NAME: Warm Tile Bathrooms
WORK: Bathroom | Bathrooms
STEP: Asked; Measured; Price is out; Tile is picked; Day is set; Done and paid; Did it alone
WAITS: Price is out | Tile is picked
PRICE: Full bathroom, everything new | 17500 | 480 | Three weeks. Half when we start, half at the end
PRICE: Tub out, shower in | 6800 | 480 | Four days, with new tile around it
PRICE: Small guest bathroom | 9400 | 480 | Toilet, sink, floor and paint
PRICE: New tile, floor only | 2600 | 480 | Two days, the toilet comes back the same evening
PRICE: Come and measure | 0 | 45 | We bring tile, you see it in your light
EXTRA: Heat under the floor | 1150
EXTRA: Shelf in the shower wall | 320
QUIET: the upstairs bathroom, all new | 17500 | 16 | Hi {first}, your bathroom price is still good. What's holding it up? | Six people and one bathroom. Where do we shower for three weeks? | They didn't know where to shower meanwhile.
OWES: a tub that became a shower | 3400 | 18 | Just paid it. Sorry! There's always somebody in that shower now.
CLAIM: heat under the floor | 1150 | $1,150 for a warm floor? I thought that was in the price! | Heat under the floor is extra, $1,150, and has to be said before the tile. | You're right, I signed it. My feet say thank you.
CALL: Our tub leaks into the kitchen. Can you make it a shower? | Tub out, shower in
LIST: Bathrooms in work | Bathroom
COLUMN: We start | date
COLUMN: What | text
COLUMN: Water is | choice | On/Off till tonight/Off
COLUMN: Price | money
STANDS: Tile is ordered/Old one is out/Pipes are in/Tile goes up/Done
ROW: The upstairs hall bathroom | -4 | White tile, black faucet | Off | 17500 | Pipes are in
ROW: The guest bathroom | 0 | Toilet, sink and floor | Off till tonight | 9400 | Old one is out
ROW: The tub that leaks | -2 | Tub out, shower in | Off | 6800 | Tile goes up
ROW: The basement bathroom | 5 | New one where the closet was | On | 14800 | Tile is ordered
ROW: The master bathroom | -8 | Two sinks, warm floor | Off | 24600 | Tile goes up
ROW: The bathroom with the pink tile | 3 | Everything out, all white | On | 16900 | Tile is ordered
ROW: The little one by the front door | -1 | New toilet and a corner sink | Off till tonight | 5200 | Pipes are in
ROW: The boys' bathroom | 7 | Two showers, no tub | On | 19800 | Tile is ordered
ROW: The shower for a grandfather | -6 | No step, a seat and a bar | On | 8900 | Done
ACT: Tile is ordered | The tile is here | Old one is out | Hi {first}, the tile for {what} is here. We start as planned, at 8. Please empty the cabinet. | There were eleven shampoos in there!
ACT: Old one is out | Pipes are in | Pipes are in | Hi {first}, {what}: new pipes are in. The town looks at them, then the walls close. | So that's what was behind the wall
ACT: Pipes are in | Tile goes up | Tile goes up | Hi {first}, {what}: from today it's tile. Look at the first row tonight, before we go on. | We all came to look. We love it
ACT: Tile goes up | Ready to shower | Done | Hi {first}, {what} is ready. Wait one day with the shower, the lines have to dry. | The line at the door started already!
MESS: The water is off and I have five kids to wash! When is it back? | 1 | You're on your back under a sink, across town.
PAPER: Bathroom agreement | Half when we start, half when it's done. Heat under the floor is extra, $1,150, and has to be said before the tile. If a pipe in the wall is rotten, we show you a picture and a price first.
HELLO: Is it a whole new bathroom, or only a part of it?
ASKS: Hi, how long is our bathroom out if you do everything new?
JOB: a tub nobody uses | 6800 | 1
JOB: a second bathroom in the basement | 14800 | 1
JOB: a shower without a step | 8900 | 1
JOB: water marks under the bathroom | 1950 | 2
JOB: two sinks where one was | 4300 | 2
JOB: a bathroom from the fifties | 17500 | 3
JOB: tile that falls off the wall | 2400 | 3
JOB: a fan that really pulls | 680 | 4
JOB: a warm floor for the winter | 1150 | 5
JOB: the bathroom next to the baby | 9400 | 6
JOB: a glass door they bought themselves | 540 | 7
VISIT: Measure a bathroom
VISIT: Bring six kinds of tile
VISIT: Take out the old tub
VISIT: New pipes in the wall
VISIT: Tile the shower
VISIT: Put in the glass door
VISIT: Close the lines, last look
CALENDAR: Measuring
CALENDAR: Bathroom days
CALENDAR: Town and inspections
CHAT: whatsapp | Can we use the toilet while you work? | Every evening, except two days when the floor dries | Two days we can do. My mother lives next door
CHAT: sms | What does a whole bathroom cost by you? | Mostly between $14,000 and $25,000. I come and measure for free | Come this week, before we change our mind
CHAT: email | We have twelve apartments with the same old bathroom. Do you do all twelve? | Yes, one after the other, eight days each. The price is attached | Let's start with two and see
CHAT: whatsapp | Is it better to take out the tub? | With small children keep one tub in the house. Yours is the only one | Good that I asked!
CHAT: sms | The new faucet drips a little. Is that normal?
CHAT: webchat | Do you also do only the shower?
CHAT: instagram | What's the green tile in your last picture?
TICKET: The drain is slow | The new shower drains slowly. There's a little lake around my feet.
TICKET: One tile is loose | One tile behind the toilet moves. I hold it with my foot.
TICKET: The door hits the sink | The new sink is lovely, but the door hits it.
TASK: Four boxes of tile came broken
TASK: Order the glass for the shower
TASK: Ask the town for a day
TASK: Bring back the wrong faucet
TASK: Pick up grout, light gray
TASK: Carry the old tub to the dump
TASK: Show three more tiles upstairs
PROJECT: One tile wall in the shop | Forty kinds in real light, so nobody picks from a phone.
PROJECT: Done in ten days | What has to stand ready before the first day.
REVIEW: 5 | They said three weeks. It was nineteen days, and I counted.
REVIEW: 5 | My father goes into the shower by himself again. No step.
REVIEW: 4 | Beautiful work. Dust came all the way to the dining room.
REVIEW: 5 | They found a rotten pipe and sent me a picture before they touched it.
REVIEW: 2 | Good tile work, but one week nobody told me when they come.
KNOW: How long does a bathroom take? | Three weeks for everything new. Only the shower, four days.
KNOW: Can we stay in the house? | Yes. Two days the bathroom is closed all day, the rest you use it in the evening.
KNOW: What does it cost? | Most full bathrooms are between $14,000 and $25,000. The price is in writing before we start.
KNOW: Do you do the pipes too? | Yes, pipes, electric, tile and paint. You talk to one person.
KNOW: Do we need the town? | When pipes move, yes. We do the papers, $350 for the permit.
GAP: Can you match the tile from the hallway?
GAP: Do you also do kitchens?
RULE: Empty the cabinet | 2 days before We start | Hi {first}, in two days we start. Please empty the bathroom, also the cabinet under the sink. We bring covers for the floor.
RULE: Tile is final | moves to Tile is picked | Hi {first}, your tile is written down and gets ordered. Second thoughts? Tell me by tomorrow.
RULE: How is it to shower | moves to Done and paid | Hi {first}, one week with the new bathroom! Does everything drain, close and stay warm?
TEAM: Measures and prices | in
TEAM: Pipes and tile | out
TEAM: Tile and paint | out
STATUS: Behind this wall: a pipe from 1962 and a toothbrush.
STATUS: Pink tile in the morning, no tile at noon.
STATUS: Eleven boxes of white tile left from a big job. Enough for one floor, $400.
FORM: What would you like new? | The whole bathroom; Tub out, shower in; Only the tile; A second bathroom; Something leaks
SNIPPET: The day before | Hi {first}, tomorrow at 8. Please clear a way from the front door to the bathroom, we cover the floor.
SNIPPET: Wait with the water | Hi {first}, the lines between the tiles need one day. Tomorrow evening everybody can shower.
FIRM: Landlord | The same bathroom, twelve times
FIRM: Home builder | Bathrooms in new houses
NEWS: Two weeks are open | Hi {first}, a job moved, and we have three weeks free in the winter. That's one whole bathroom. Is it yours?
NEWS: One year later | Hi {first}, your bathroom is a year old. The lines get a new coat for $95, and it looks new again.
CAREFUL: Kleegr doesn't see what's behind the wall and doesn't order tile by itself. It keeps the tile, the day, the price, and what was said about it.
HEARS: bathroom remodeling, bathroom renovation, bathroom renovations, do bathrooms, renovate bathrooms, remodel bathrooms, redo bathrooms, build bathrooms, new bathrooms, install bathrooms, put in bathrooms, tile bathrooms, gut bathrooms, only bathrooms, just bathrooms, bathroom contractor, bathrooms only, tub to shower | bathrooms, bathroom, showers, tubs, shower doors
`;
