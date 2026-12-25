export default `
KIND: shop
TRADE: Lighting store | Sells chandeliers, recessed lights, lamps and bulbs, for homes and for builders
NAME: Warm White Lighting
WORK: Order | Orders
STEP: Came with a picture; Counted the lights; Has the price; Ordered; Opened and checked; Picked up; Old one stays
WAITS: Has the price | Ordered
PRICE: Chandelier for a dining room | 780 | 45 | Eight arms, bulbs included
PRICE: Recessed light, warm, each | 24 | 10
PRICE: Three pendants over an island | 465 | 30
PRICE: Lights for a whole house | 3600 | 90 | From your plans, room by room
PRICE: Dimmer that doesn't flicker | 32 | 10
EXTRA: Bulbs, box of six | 21
EXTRA: Two more feet of chain | 15
QUIET: lights for a whole new house | 3850 | 27 | Hi {first}, the 46 lights for your house: should I put in the order? | The electrician counted again, and it's really 46. Yes, put it in! | They were waiting for the electrician to count again.
OWES: forty bulbs and six dimmers | 332 | 22 | Just paid it. It was too dark in here to see the bill!
CLAIM: a chandelier with twelve arms | 980 | It's too big over our table. I want to bring it back. | Once it hung on a ceiling, it can't come back. | I see it. We raised it a little, and now it's perfect.
CALL: Hi, we need a light over a table for ten people. How big, and about how much? | A light over the table
LIST: Lights on order | Light
COLUMN: Should be here | date
COLUMN: What's with it | text
COLUMN: Color | choice | Warm/Neutral/Daylight/Dimmable
COLUMN: Price | money
STANDS: Ordered/Back ordered/To open/Checked/Picked up
ROW: Gold chandelier, eight arms | 0 | 64 crystals to count | Warm | 780 | To open
ROW: Crystal light for a foyer | -4 | Ships two weeks later | Warm | 1240 | Back ordered
ROW: Set of pendants, smoked glass | 2 | One glass was cracked | Dimmable | 465 | Ordered
ROW: Recessed lights, 24 pieces | 1 | All the same color, please | Neutral | 576 | Ordered
ROW: Bathroom light, two feet | 0 | Fits over a 30 inch mirror | Neutral | 145 | Checked
ROW: Pair of black lanterns | 5 | For outside, with a sensor | Warm | 218 | Ordered
ROW: Long light over the island | 3 | Needs four feet of cable | Dimmable | 390 | To open
ROW: Brass lamp for a study | 7 | The shade comes alone | Warm | 165 | Back ordered
ROW: Star light, kids' room | -2 | Nothing | Warm | 89 | Picked up
ACT: Ordered | It came in | To open | Hi {first}, your {what}: the box is here! We open it first and look, then you come. | Good, last time one arm was bent
ACT: Back ordered | It's shipping now | Ordered | Hi {first}, your {what}: on its way after all! I write you the day it's here. | Ok. The bulb hangs there on a wire
ACT: To open | Checked, nothing broken | Checked | Hi {first}, your {what}: opened, counted, nothing broken. You can send somebody right now, {price}. | He's down the ladder and in the van!
ACT: Checked | Picked up | Picked up | Hi {first}, please keep the box until it hangs and lights up. After that it stays yours. | It hangs! We eat with the light on
MESS: The electrician is standing on the ladder. Did my chandelier come? | 1 | You open four big boxes, and three of them are lamps.
PAPER: Order slip | Half when we order. Once it hung on a ceiling, it can't come back. Closed boxes come back in 30 days, less $25.
HELLO: Is it about a light on order, or do you need something new?
ASKS: Hi, my new kitchen lights look blue. Did I buy the wrong bulbs?
JOB: lights for a new kitchen | 1180 | 1
JOB: a light for a high foyer | 1650 | 1
JOB: a lamp like in the hotel | 210 | 1
JOB: recessed lights, two floors | 1104 | 2
JOB: something over a bathroom mirror | 145 | 2
JOB: lights for a shul's new hall | 5400 | 3
JOB: 200 bulbs for an office | 700 | 3
JOB: a dining room, all in brass | 1390 | 4
JOB: a pair of wall lights | 240 | 5
JOB: dimmers for a whole house | 416 | 6
JOB: a chandelier with 48 bulbs | 2900 | 7
VISIT: Go over the house plans
VISIT: Choose a dining room light
VISIT: Pick up 24 recessed lights
VISIT: Compare warm and neutral
VISIT: Bring the broken glass shade
VISIT: Builder, lights for six apartments
VISIT: Pick up a chandelier, big car
CALENDAR: Come with your plans
CALENDAR: Pick up
CALENDAR: Suppliers
CHAT: whatsapp | How many lights do I need in a kitchen of 14 by 12? | Eight, four feet from each other. $192, and one dimmer | Eight. My cousin said twenty
CHAT: sms | What's the difference between 2700 and 4000? | 2700 is a living room at night. 4000 is a dentist | Then 2700 everywhere, please
CHAT: whatsapp | The lights flicker when I turn them down | That's the old dimmer. The right one is $32, and it's over | Coming today
CHAT: email | Can you price the lights for six apartments from the plans? | Yes. By Thursday, each apartment on its own line | Plans are attached, page 4
CHAT: webchat | Do you still have the round black one from last year?
CHAT: sms | Four bulbs came in one color and two in another
CHAT: instagram | How low should it hang over the table?
TICKET: Two crystals missing | We hung it, and there are two empty hooks on the bottom ring. Do you have two more?
TICKET: One light is bluer | 23 lights are warm, and the one over the stove is blue. Everybody sees it.
TICKET: Buzzes when it's low | The light over the table buzzes when we turn it down. We can hear it at supper.
TASK: Count 64 crystals, gold chandelier
TASK: Glass shade for the smoked pendant
TASK: Change the burned out showroom bulbs
TASK: Call about the foyer light
TASK: Price for six apartments
TASK: Dust the crystal corner
TASK: Boxes of 2700 to the front
PROJECT: One wall, four colors | Warm to daylight next to each other, so nobody has to guess any more.
PROJECT: Old models out | 32 lights on the ceiling go for half, before the new ones come.
REVIEW: 5 | They told me I need eight lights and not twenty. My electrician agreed.
REVIEW: 5 | A crystal broke on the ladder. They had one in a drawer.
REVIEW: 4 | Gorgeous store. Look up too long and your neck hurts.
REVIEW: 5 | They opened the box before I came, and found the cracked glass themselves.
REVIEW: 2 | The electrician came, the light didn't. That was $150 for nothing.
KNOW: How high should it hang over the table? | 30 to 36 inches over the table. Send me the ceiling height, I tell you the chain.
KNOW: How many recessed lights do I need? | About one for every 20 square feet. $24 each.
KNOW: Which color should I take? | 2700 for where you sit, 3000 for the kitchen, 4000 for a garage.
KNOW: Can I bring a light back? | In 30 days, in the closed box, less $25. Not after it hung.
KNOW: Do you hang it too? | No, but we have three electricians who do. Most take about $150.
GAP: Can you fix my grandmother's chandelier?
GAP: Do you come to the house and tell us what fits?
RULE: Don't call him yet | 1 day before Should be here | Hi {first}, your light should come in tomorrow. Don't call the electrician yet, I open the box first.
RULE: It's ordered | moves to Ordered | Hi {first}, your lights are ordered. Please tell the electrician not to close the ceiling before he has the sizes.
RULE: How does it look? | moves to Picked up | Hi {first}, does it hang? Send me a picture with the light on. If the color is wrong, I change the bulbs.
TEAM: Counter | in
TEAM: House plans | in
TEAM: Stockroom | in
STATUS: Same room, same lamp, two bulbs. Left $3, right $3. See why you should ask?
STATUS: This one weighs 90 pounds. The table under it is very quiet.
STATUS: Showroom lights at half price, straight from the ceiling. Bring somebody tall.
FORM: Where should it hang? | Over a table; Kitchen; Foyer or stairs; Bathroom; The whole house
SNIPPET: Four numbers | Hi {first}, send me the ceiling height, the length and width of the table, and how many bulbs you want to change one day.
SNIPPET: Warm or white | 2700 looks like a candle, 3000 like a kitchen, 4000 like an office. Take the same number in the whole room.
FIRM: Builder | Lights for every apartment, from the plans
FIRM: Office building | Bulbs by the case
NEWS: The clocks change | Hi {first}, it's dark at five again. Warm bulbs, a box of six, $21. Should I put two boxes away for you?
NEWS: Straight from the ceiling | Hi {first}, new models are coming, so 32 lights from our ceiling go for half. First who writes, gets a picture of all of them.
CAREFUL: Kleegr doesn't say how to wire a light, that's for the electrician. It keeps what's on order, what came in broken, and who's waiting with a ladder.
HEARS: lighting store, lighting, light fixtures, chandeliers, chandelier, sell lights, lamps, light bulbs | lights, bulbs, fixtures
`;
