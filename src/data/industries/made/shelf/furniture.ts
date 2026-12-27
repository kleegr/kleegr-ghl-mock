export default `
KIND: shop
TRADE: Furniture store | Sells beds, tables, couches and cribs, and brings them into the room
NAME: Oak & Pillow
WORK: Sale | Sales
STEP: Walked in; Sat on it; Has the price; Deposit is in; In the warehouse; Delivered; Still thinking
WAITS: Has the price | Deposit is in
PRICE: Bedroom set, two beds | 2850 | 60 | Two beds, two night tables, a dresser
PRICE: Dining table, ten chairs | 3900 | 60
PRICE: Corner sofa | 2400 | 45
PRICE: Beds for a dormitory, each | 340 | 30 | Steel frame with a mattress, from ten
PRICE: Delivery and set up | 180 | 90 | Into the room, and the boxes go with us
EXTRA: Mattress cover | 45
EXTRA: Taking the old couch away | 120
QUIET: a dining table and ten chairs | 3900 | 23 | Hi {first}, the table and ten chairs are still at the sale price. Should I order? | My mother in law had to come and sit on it first. Yes, order! | They wanted somebody else to sit on it first.
OWES: the balance on two bedroom sets | 1350 | 18 | Just paid it. The beds are so good, nobody got up to pay!
CLAIM: a corner sofa, half on delivery | 1200 | It doesn't go up my stairs! Come and take it back today. | Please measure stairs and doors. A sofa that doesn't fit can't come back. | Never mind! We took the door off, and it's in.
CALL: Hi, we need two beds for a very small room. What do you have, and how fast? | Two beds, small room
LIST: Deliveries | Delivery
COLUMN: Comes on | date
COLUMN: Good to know | text
COLUMN: Floor | choice | Ground/Second/Third/Basement
COLUMN: Still to pay | money
STANDS: Ordered/Waits for a piece/In the warehouse/On the truck/Delivered
ROW: Corner sofa, light gray | 0 | Narrow stairs, legs come off | Second | 1200 | On the truck
ROW: Baby dresser, white | -3 | One drawer came scratched | Ground | 390 | Waits for a piece
ROW: Pair of beds with drawers | 1 | Old beds are gone already | Second | 850 | In the warehouse
ROW: Table that opens for sixteen | 9 | Fabric for the chairs is late | Ground | 1950 | Ordered
ROW: Seforim shrank, glass doors | 2 | Ceiling is 7 foot 10 | Ground | 2600 | In the warehouse
ROW: Bunk bed, white | 0 | Bring the short ladder | Basement | 0 | On the truck
ROW: Brown leather recliner | 15 | Eight weeks from the factory | Ground | 700 | Ordered
ROW: Bed frame, high back | 5 | Bolts are missing in the box | Third | 420 | Waits for a piece
ROW: Kitchen set, six stools | -2 | Put together there | Ground | 0 | Delivered
ACT: Ordered | It came in | In the warehouse | Hi {first}, your {what} came to the warehouse. We check it first, then you get a day. | Eight weeks! I almost forgot the color
ACT: Waits for a piece | The piece is here | In the warehouse | Hi {first}, the last piece is here! Your {what}: all together now, and you get a day. | Good, it looks funny without it
ACT: In the warehouse | Put on the truck | On the truck | Hi {first}, it's on the next truck: your {what}. We come before noon, please clear the stairs. | We're all sleeping on the floor!
ACT: On the truck | It stands | Delivered | Hi {first}, how does it look? If a screw is missing from your {what}, write me tonight. | One screw is left over. Is that bad?
MESS: When do the beds come? I gave away the old ones already! | 3 | You call the warehouse, and the warehouse calls the driver.
PAPER: Sales order | Half now, half when it stands in your house. Custom fabric can't be cancelled after two days. Please measure stairs, doors and elevator.
HELLO: Is it about a delivery, or do you want to come and look?
ASKS: Hi, if I buy a couch, do your men take the old one?
JOB: a room for three boys | 2700 | 1
JOB: a couch that's also a bed | 1650 | 1
JOB: a first apartment, everything | 9800 | 1
JOB: a crib and a dresser | 780 | 2
JOB: twelve chairs, easy to wipe | 2280 | 2
JOB: beds for a dormitory, thirty | 10200 | 3
JOB: a table for a small kitchen | 690 | 3
JOB: a bookcase, wall to wall | 3200 | 4
JOB: a bedroom set in walnut | 3450 | 5
JOB: a bunk bed with a slide | 890 | 6
JOB: a white couch, five kids | 2100 | 7
VISIT: Sofa, second floor
VISIT: Two beds and a dresser
VISIT: Dining table, set it up
VISIT: Change a scratched drawer
VISIT: Crib, the baby is here
VISIT: Take the old couch away
VISIT: Six stools and a table
CALENDAR: Deliveries
CALENDAR: Showroom
CALENDAR: Factory calls
CHAT: whatsapp | Does this table really open for sixteen people? | Sixteen, with three leaves. The leaves lie under your bed the rest of the year | Ok, that's the one
CHAT: sms | The men left and one bed makes a noise | One slat isn't in. He's still around the corner, he's coming back | Wow, that was fast
CHAT: whatsapp | Is the gray more blue or more brown? | More brown. I'll cut you a piece of the fabric, hold it on your wall | Yes please, two pieces
CHAT: email | We need 30 beds for a dormitory by the end of January. What's the price? | $340 each with a mattress, delivered and standing | Can you hold that price until Monday?
CHAT: webchat | How much is the brown recliner in the window?
CHAT: whatsapp | Can I still change the handles from silver to gold?
CHAT: instagram | Is this couch easy to clean? We have five kids
TICKET: One chair is wobbly | Nine chairs are perfect and one dances. Can somebody come and look?
TICKET: Scratch on the drawer | It was there when they opened the box. I have a picture with the box still on the floor.
TICKET: Came without handles | The dresser is beautiful, but we can't open it. There are no handles in the box.
TASK: Call the factory about the drawer
TASK: Find the bag of bolts
TASK: Who still owes the second half
TASK: Fabric pieces to three customers
TASK: New tags on the sale beds
TASK: Move the walnut set forward
TASK: Measure the elevator on third floor
PROJECT: Winter sale | What's on the floor has to go before the new sets come in February.
PROJECT: Bigger warehouse | Forty boxes stand in the hallway, and nobody finds the one on the bottom.
REVIEW: 5 | They asked me about my stairs before I paid. Good that they asked.
REVIEW: 5 | Three men, forty minutes, the beds stood and the boxes were gone.
REVIEW: 4 | Beautiful table. The chairs came two weeks after it, so we stood.
REVIEW: 5 | We furnished the whole apartment in one evening, and nobody pushed us.
REVIEW: 2 | Nice crib, but I waited from nine to four for the truck.
KNOW: How long does it take until it comes? | What's in the warehouse, four days. From the factory, eight to ten weeks.
KNOW: How much is delivery? | $180, into the room and set up. The boxes go with us.
KNOW: What if it doesn't go up the stairs? | It can't come back, so measure first. We tell you which three numbers.
KNOW: Do you take the old couch away? | Yes, $120, when we bring the new one.
KNOW: Can you hold the crib until the baby is here? | Yes, that's free. Write us one word, and it comes the next day.
GAP: Can I rent chairs and a table for one evening?
GAP: Can you make the same bed four inches shorter?
RULE: Clear the room | 1 day before Comes on | Hi {first}, we come tomorrow. Please clear the room and the stairs, and measure the door one more time.
RULE: Deposit is in | moves to Deposit is in | Hi {first}, it's ordered! From the factory it takes eight to ten weeks. You hear from me the day it comes in.
RULE: Tighten the screws | moves to Delivered | Hi {first}, after a month every bed needs its screws tightened once. The little key is taped under the frame.
TEAM: Showroom | in
TEAM: Warehouse | in
TEAM: Truck | out
STATUS: Floor model, gray corner sofa. 11 people sat on it today. $1,600 instead of $2,400.
STATUS: Before you buy: measure the stairs. Yes, also the turn in the stairs.
STATUS: This table seats six. Now watch: sixteen.
FORM: Which room is it for? | Bedroom; Dining room; Children's room; Living room; A whole apartment
SNIPPET: Measure this | Hi {first}, three numbers please: the width of the door, the width of the stairs, and the height where they turn.
SNIPPET: Hold on to the box | Hi {first}, please keep the box until you looked at every side. If something's scratched, send a picture with the box in it.
FIRM: Yeshiva | Beds and dressers for a dormitory
FIRM: Office | Desks and chairs, delivered and standing
NEWS: Everything on the floor | Hi {first}, new sets come in February, so what stands on the floor goes now, up to a third off. Are you still looking?
NEWS: Ready for Yom Tov | Hi {first}, a table from the factory takes ten weeks. If you want it for Pesach, now is the time to come sit on it.
CAREFUL: Kleegr doesn't see where the truck is and can't say if a sofa fits up the stairs. It keeps what's ordered, which piece is missing, when it comes and who paid what.
HEARS: furniture, furniture store, couches, sofas, mattresses, bedroom sets, dining room sets | beds, tables and chairs, cribs
`;
