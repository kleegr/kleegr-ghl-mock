export default `
KIND: out
TRADE: Kitchen countertops | Cuts and installs stone tops, for kitchens, bathrooms and builders
NAME: Edge & Slab
WORK: Kitchen | Kitchens
STEP: Called in; Saw the slabs; Price is out; Template day; Going in; In and paid; Went with laminate
WAITS: Price is out | Template day
PRICE: Quartz kitchen | 4200 | 240 | About 45 square feet, one sink hole in the price
PRICE: Natural stone kitchen | 5900 | 300 | Granite or quartzite, you pick the slab yourself
PRICE: Bathroom vanity top | 480 | 90 | Out of a leftover piece
PRICE: Builder kitchen | 2900 | 180 | The same white in every unit
PRICE: Template at your house | 0 | 60 | Comes with the kitchen, we need the cabinets screwed down
EXTRA: Second sink hole | 180
EXTRA: Steel sink, goes under the stone | 320
QUIET: a quartz kitchen with two sinks | 4650 | 23 | Hi {first}, your white slab is still on hold. Are we making the kitchen? | The cabinets came only yesterday, three weeks late! Come with the template, yes. | They were still waiting for the cabinets.
OWES: the last payment on an island | 1450 | 26 | Just paid it. I wanted to see water in the sink first, and it runs!
CLAIM: a second trip for the template | 150 | You came, you looked, you left. And for that I pay $150? | If the cabinets aren't screwed down when we come, a second trip is $150. | Ok, true, they were standing loose in the middle of the room.
CALL: My cabinets are in and I'm washing dishes in the bathtub. How fast can I have a counter? | A new counter
LIST: Kitchens in work | Kitchen
COLUMN: Goes in | date
COLUMN: Stone | text
COLUMN: Sink | choice | We have it/At the house/Missing
COLUMN: Price | money
STANDS: To measure/Waits for the slab/In the shop/On the truck/In
ROW: White kitchen with two sinks | 0 | White quartz, grey veins | We have it | 4650 | In the shop
ROW: Black granite kitchen | -2 | Black, not shiny | We have it | 5200 | Waits for the slab
ROW: Island with a small sink | 1 | Same slab as the kitchen | Missing | 1900 | In the shop
ROW: Upstairs vanity top | 3 | Beige leftover, 5 feet | We have it | 480 | In the shop
ROW: Basement Pesach kitchen | 8 | Plain white | At the house | 2700 | To measure
ROW: Kitchen in unit 4 | 0 | Builder white | We have it | 2900 | On the truck
ROW: Laundry room counter | 5 | Grey, round corner | Missing | 620 | Waits for the slab
ROW: Long kitchen with a window | 6 | Quartzite, blue veins | At the house | 6100 | To measure
ROW: Guest bathroom top | -6 | White leftover | We have it | 540 | In
ACT: To measure | Template is done | Waits for the slab | Hi {first}, the template for your {what} is done. From now on the cabinets can't move. | I'm telling the whole house!
ACT: Waits for the slab | The slab is here | In the shop | Hi {first}, the slab for your {what} is here. Come see it before we cut. | I'm coming today, with my sister in law
ACT: In the shop | It's on the truck | On the truck | Hi {first}, your {what} is on the truck. The plumber comes tomorrow, the glue has to dry. | Ok, tomorrow. Just come already!
ACT: On the truck | It's in | In | Hi {first}, your {what} is in. Never put a hot pot straight on it, please. | I'm afraid to cook on it, it's so nice
MESS: The plumber is standing here and there's no countertop. When are you coming? | 1 | You turn off the saw and ask who took the truck.
PAPER: Kitchen agreement | Half before we cut, half when it's in. If the cabinets aren't screwed down when we come for the template, a second trip is $150.
HELLO: Are your cabinets in already, or are they still coming?
ASKS: Hi, what's a white kitchen top today? L shape, with a big sink
JOB: a kitchen in a new house | 4800 | 1
JOB: a cracked corner by the sink | 350 | 1
JOB: eight kitchens for a builder | 23200 | 1
JOB: marble that isn't marble | 4200 | 2
JOB: a bathroom with two sinks | 860 | 2
JOB: an island, stone down the sides | 5400 | 3
JOB: a separate dairy counter | 1650 | 3
JOB: a kitchen in dark green | 4900 | 4
JOB: a bar top for an office | 1300 | 5
JOB: stone up to the cabinets | 1750 | 6
JOB: a counter for a rental | 2200 | 7
VISIT: Template, L-shaped kitchen
VISIT: Walk through the slabs
VISIT: Install, two sinks
VISIT: Template, three bathrooms
VISIT: Pick the edge
VISIT: Fill a chip, kitchen sink
VISIT: Install in unit 4
CALENDAR: Template
CALENDAR: Installs
CALENDAR: Slab yard visits
CHAT: whatsapp | Will I see the seam? | One seam, by the corner. We show you on the drawing where, before we cut | Ok, only not by the sink
CHAT: sms | The sample looks whiter than the slab | A slab is never one color. Come and pick your part of it | I'll be there at 11
CHAT: email | We have eight kitchens in a new building, all the same. What's your price for each? | $2,900 each, one sink hole, installed. We need the cabinet plans | Plans are attached
CHAT: whatsapp | My faucet has two holes, is that a problem? | No problem, send me a picture of the box. Each hole we drill in the shop | Sending it now
CHAT: webchat | Do you also cut a stone top for an old dresser?
CHAT: sms | There's still some glue on the backsplash, how do I get it off?
CHAT: facebook | How much is just an island, 6 by 3?
TICKET: Water behind the faucet | There's a little gap behind the faucet and water sits there. Can you close it?
TICKET: Chip on the edge | Somebody banged a pot on the edge and a piece came out. Can it be fixed?
TICKET: The seam feels rough | I feel the seam with my finger. Is it supposed to be like that?
TASK: Call about the missing island sink
TASK: Order the black slab again
TASK: Polish the edge for unit 4
TASK: New blade for the wet saw
TASK: Mark the seam on three drawings
TASK: Four strong people for the long kitchen
TASK: Sell the leftover pieces in the yard
PROJECT: Leftover wall | All leftovers with size and price, so a vanity is picked in five minutes.
PROJECT: Second truck | Two kitchens on one day, without waiting for each other.
REVIEW: 5 | They let me choose which part of the slab goes by the window. Who does that?
REVIEW: 5 | Four men carried it up two floors and didn't touch one wall.
REVIEW: 4 | Gorgeous stone. We were without a sink one day longer, but we knew.
REVIEW: 5 | I run my hand over the seam and can't find it.
REVIEW: 2 | Good stone, but the first time they left because of my cabinets.
KNOW: How long till it's in? | About ten days from the template. Before the template nobody can say a day.
KNOW: Do you take out the old counter? | Yes, $250. The plumber has to disconnect the water before we come.
KNOW: Where will the seam be? | In an L shape there's one. You see it on the drawing before we cut.
KNOW: What does a second sink cost? | The hole is $180. The first one is in the price.
KNOW: Do I need my sink before you cut? | Yes, the sink itself, not the paper. We cut the hole around it, 3 days before.
GAP: Can you polish my old marble floor?
GAP: Do you make a cutting board out of my piece?
RULE: Clear the kitchen | 1 day before Goes in | Hi {first}, your top goes in tomorrow. Please empty the counters and the cabinet under the sink.
RULE: Before the template | moves to Template day | Hi {first}, for the template we need the cabinets screwed down and the sink in the house.
RULE: No lemon on it | moves to In and paid | Hi {first}, enjoy it! Natural stone doesn't like lemon and wine. Wipe it right away.
TEAM: Office and slabs | in
TEAM: Saw and polish | in
TEAM: Template and installs | out
STATUS: This slab came in today. Whoever has a big island, write now.
STATUS: Leftover pieces, big enough for a vanity: from $300 in the yard.
STATUS: Two sinks, one seam, and you have to look for it.
FORM: Are your cabinets in? | Yes, screwed down; Coming this month; Only planning; Keeping the old ones; It's a bathroom
SNIPPET: For a price by text | Hi {first}, send me a picture of the kitchen and the length of every wall. I send a price today.
SNIPPET: Quartz or real stone | Quartz you wipe and forget. Real stone is one of a kind, and you seal it once a year.
FIRM: Builder | One white, in every kitchen
FIRM: Kitchen store | Tops for the cabinets they sell
NEWS: One slab, two kitchens | Hi {first}, we bought six white slabs at once. Whoever measures this month gets the second sink hole free.
NEWS: Once a year | Hi {first}, it's a year since your stone went in. It needs its yearly sealing, $120.
CAREFUL: Kleegr doesn't measure and doesn't cut. It keeps which slab is for which kitchen, where the sink is, and who heard what day.
HEARS: countertops, countertop, counter tops, granite countertops, quartz countertops, marble and granite, granite and marble, stone tops, stone fabricator, vanity tops | granite, quartz, marble, slabs
`;
