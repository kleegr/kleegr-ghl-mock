export default `
KIND: out
TRADE: Roofing | Fixes leaks and puts on new roofs, shingles and flat
NAME: Dry Attic Roofing
WORK: Roof | Roofs
STEP: New call; Went up; Price is out; Signed; Shingles ordered; Done and paid; Took the cheapest
WAITS: Price is out | Signed
PRICE: Leak repair | 475 | 90 | One spot, shingles and flashing
PRICE: New shingle roof | 16800 | 480 | Average house, the old one comes off
PRICE: New gutters, whole house | 1950 | 240 | One piece, no seams, with leaders
PRICE: Flat roof check, a building | 350 | 60 | Drains cleaned, pictures of every seam
PRICE: Go up and look | 0 | 30 | You get pictures from the roof
EXTRA: Sheet of plywood | 95
EXTRA: Gutter cleaning | 195
QUIET: a new roof with new gutters | 18750 | 23 | Hi {first}, did the insurance come look at your roof already? | They came, they paid, and I forgot to call you. Yes, do it! | They were waiting for the insurance money.
OWES: the last third of a new roof | 5600 | 26 | Just paid it. I was waiting for a big rain. Not one drop came in!
CLAIM: eleven sheets of plywood | 1045 | Plywood? I bought a roof, not a floor. Nobody said anything about plywood. | Rotten plywood under the old shingles is $95 a sheet. You get pictures. | Fine, I saw the pictures. You could put your foot through it.
CALL: There's a brown spot on my ceiling and it's getting bigger. Can somebody come today? | A brown ceiling spot
LIST: Open roofs | Roof
COLUMN: Crew goes up | date
COLUMN: What | text
COLUMN: Dumpster | choice | There/Ordered/Not needed
COLUMN: Price | money
STANDS: Water comes in/Tarp is on/Shingles ordered/Crew is up/Done
ROW: The leak over the dining room | 0 | Flashing at the chimney | Not needed | 475 | Water comes in
ROW: The colonial with two layers | 1 | Everything off, charcoal | Ordered | 19400 | Shingles ordered
ROW: The back side after the storm | -2 | Thirty shingles blew off | Not needed | 1250 | Tarp is on
ROW: The flat roof over the garage | 2 | Puddle in the middle | Not needed | 4800 | Water comes in
ROW: The Cape with the dormers | 0 | New roof, day two | There | 14600 | Crew is up
ROW: The drip by the skylight | 1 | Seal it, or a new one | Not needed | 1450 | Water comes in
ROW: The split level on the corner | 6 | New roof and gutters | Ordered | 18750 | Shingles ordered
ROW: The yeshiva's flat roof | 4 | Two drains, new seams | There | 11900 | Tarp is on
ROW: The old slate porch | -5 | Eleven slates changed | Not needed | 2200 | Done
ACT: Water comes in | Coming with a tarp | Tarp is on | Hi {first}, about {what}: we're coming today with a ladder and a tarp. One more pot, please. | The soup pot was the last one!
ACT: Tarp is on | Shingles are ordered | Shingles ordered | Hi {first}, the tarp holds. The material for {what} is ordered. Next dry day, we're up there. | Same gray as next door, right?
ACT: Shingles ordered | Crew goes up | Crew is up | Hi {first}, the crew is on the way to {what}. Please move the cars, nails come down. | Moved. The bikes too
ACT: Crew is up | Done and swept | Done | Hi {first}, we're done with {what}. We went over the grass twice with the magnet. | Found one nail. Just kidding, thank you!
MESS: It's raining in my dining room and I'm out of pots. Where are you? | 1 | You're on somebody's roof, and you need both hands.
PAPER: Roof agreement | The old shingles come off and go with us. Rotten plywood is $95 a sheet, and you get pictures. A third when you sign, a third when the shingles come, a third when it's done.
HELLO: Is water coming in right now, or is it about a new roof?
ASKS: Hi, the house next door is getting a new roof. What would mine cost?
JOB: a leak around the chimney | 475 | 1
JOB: a roof like the neighbor's | 17200 | 1
JOB: gutters that pour over the door | 1950 | 1
JOB: three layers of old shingles | 21500 | 2
JOB: a flat roof with a pond | 5200 | 2
JOB: a new roof before selling the house | 15800 | 3
JOB: a shul roof, the flat part | 28400 | 3
JOB: shingles that landed on the lawn | 850 | 4
JOB: a skylight that drips | 1450 | 5
JOB: ice that got in over the porch | 2300 | 6
JOB: a roof for half the price | 8400 | 7
VISIT: Go up and look
VISIT: Find the leak, with hose
VISIT: New roof, day one
VISIT: Clean four gutters
VISIT: Tarp before the rain
VISIT: Show shingle colors
VISIT: Flat roof, check the drains
CALENDAR: Look at roofs
CALENDAR: Crew days
CALENDAR: Office
CHAT: whatsapp | Can you tell from the street if I need a new roof? | Half of it. From the ladder all of it, and that's free | Then bring the ladder
CHAT: sms | Two shingles are lying in my driveway. Is that bad? | Keep them, they match. We nail them back tomorrow, $475 | They're on the porch, waiting for you
CHAT: email | Can you send me the pictures of the rotten wood? The insurance wants them | Fourteen pictures, attached, with the date on each one | They already answered. Thank you!
CHAT: whatsapp | What color is the roof you did on the corner? | Charcoal. I have a piece of it in the truck | Bring it, I want to hold it next to the brick
CHAT: sms | There's wind tonight. Will the blue tarp hold?
CHAT: webchat | We have a simcha in the yard on Sunday. Is the dumpster gone by then?
CHAT: facebook | Do you also do slate, or only shingles?
TICKET: A nail in the tire | I drove out and got a flat. It's one of your roofing nails.
TICKET: Bushes got crushed | Somebody threw shingles right on my hydrangeas. I just planted them!
TICKET: Gutter drips on the steps | Every rain it drips exactly where I look for my keys.
TASK: Order ridge caps, charcoal, two bundles
TASK: Shingles on the roof by 7 AM
TASK: Look at the rain for next week
TASK: Dumpster has to go, driveway's blocked
TASK: Send the plywood pictures
TASK: Take the tarp off the storm house
TASK: New harness for the new man
PROJECT: A second crew | So a leak doesn't wait until a big roof is finished.
PROJECT: Every roof in pictures | Before, the wood, and after. Then nobody asks what they paid for.
REVIEW: 5 | It was pouring at noon, and at two there was a tarp on it.
REVIEW: 5 | Three others wanted to sell me a roof. They changed one rubber ring for $475.
REVIEW: 4 | Great roof. The hammering started at 7 and the baby was not happy.
REVIEW: 5 | I saw pictures of the rotten wood before I saw the bill for it.
REVIEW: 2 | The roof is fine, but I'm still finding nails in the grass.
KNOW: How long does a new roof take? | Most houses take two days. A third layer underneath makes it three.
KNOW: Do you come when it rains? | With a tarp, the same day. Shingles only go on when it's dry.
KNOW: Can you put new shingles over the old ones? | If there's one layer, once. If there are two, everything comes off.
KNOW: How long does a roof hold? | Shingles 25 to 30 years. A flat roof about 20, if somebody cleans the drains.
KNOW: When do I pay? | A third when you sign, a third with the shingles, a third at the end.
GAP: Do you talk to my insurance for me?
GAP: Who takes the solar panels off before you start?
RULE: Cars out, pictures down | 1 day before Crew goes up | Hi {first}, we start tomorrow at 7. Move the cars, and take the pictures off the upstairs walls. It shakes.
RULE: Shingles are ordered | moves to Shingles ordered | Hi {first}, your shingles are ordered, in the color you picked. We come on the first dry day.
RULE: After the first rain | moves to Done and paid | Hi {first}, after the first big rain, look at the ceilings once and write me that it's dry.
TEAM: Office | in
TEAM: Roof crew | out
TEAM: Leaks and gutters | out
STATUS: This was under a roof that "only needs two shingles". Look at the wood.
STATUS: Rain is coming. If you have a spot on the ceiling, write now, not at midnight.
STATUS: One street, three houses, three colors. Which one would you take?
FORM: What's going on up there? | Water comes in; Shingles came off; I need a new roof; Gutters; No idea, somebody should look
SNIPPET: Before we come | Hi {first}, please move the cars, close the attic window, and tell the neighbors it gets loud.
SNIPPET: Fix it or a new one | Under fifteen years we fix it. Over twenty, every repair is money you see again on the ceiling.
FIRM: Property manager | Nine flat roofs, twice a year
FIRM: Home builder | New roofs, house after house
NEWS: Before the snow | Hi {first}, full gutters turn into ice over your door. We clean them and look over the roof, $195. Write "roof" and you're on the list.
NEWS: After the wind | Hi {first}, that was a wind! Look at your lawn. If there are shingles on it, send me a picture, we're out with tarps today.
CAREFUL: Kleegr doesn't know how the wood looks under the shingles, and doesn't know the weather. It keeps the pictures, the signed paper and who waits for a dry day.
HEARS: roofing, roofer, roofers, roofs, new roofs, flat roofs, fix roofs, roof repair, roof repairs, roof leaks, roofing company, roofing contractor, roofing contractors | roof, shingles, gutters, leaks
`;
