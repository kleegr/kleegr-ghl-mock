export default `
KIND: shop
TRADE: Hardware store | Sells tools, paint, locks and parts, and orders what isn't on the wall
NAME: Nuts & Hinges
WORK: Order | Orders
STEP: Asked for it; Looking it up; Told the price; Ordered; Behind the counter; Picked up; Found it online
WAITS: Told the price | Ordered
PRICE: Special order, small part | 28 | 10 | Most of them come in four days
PRICE: Gallon of mixed paint | 46 | 10
PRICE: New screen in your frame | 38 | 20
PRICE: Account for a building, a month | 420 | 20 | One bill, every receipt on it
PRICE: Key, cut while you wait | 4 | 5
EXTRA: Sample can of paint | 9
EXTRA: Batteries, a pack of eight | 11
QUIET: door handles for the whole house | 546 | 16 | Hi {first}, the 14 door handles I priced for you: should I order them? | I had to check which doors open left! Five of them. Yes, order. | They were counting which doors open left.
OWES: a month of screws and paint | 487 | 31 | Just paid it. Half of those receipts went through the washing machine!
CLAIM: five gallons of mixed paint | 215 | On the wall it's not the color I picked. I'm bringing it back. | Mixed paint can't come back. Try a $9 sample on the wall first. | Fine, it says so. By day it looks right, actually.
CALL: Hi, I need the little plastic thing that holds the shelf. Do you have that? | A part for a shelf
LIST: Special orders | Order
COLUMN: Should be here | date
COLUMN: The size | text
COLUMN: Lies in | choice | Counter/Aisle 4/Basement
COLUMN: Price | money
STANDS: To order/On its way/Wrong one came/Behind the counter/Picked up
ROW: Glass for a cabinet door | 3 | 14 by 31 | Basement | 52 | To order
ROW: Flush valve, old toilet | 0 | Three inch | Counter | 34 | On its way
ROW: Door closer, heavy | -2 | For a 90 pound door | Aisle 4 | 118 | Wrong one came
ROW: Brass hinges, antique look | 2 | Three and a half inch, 12 | Counter | 168 | On its way
ROW: Black mailbox, the tall one | 4 | Fits magazines | Basement | 89 | To order
ROW: Stove knob, chrome | 0 | Flat side on top | Counter | 19 | Behind the counter
ROW: Front door handle set | 1 | Opens left | Aisle 4 | 235 | On its way
ROW: Snow shovels, a dozen | 1 | 24 inch, steel edge | Basement | 336 | On its way
ROW: Attic ladder, wood | -3 | Ceiling is 8 foot 9 | Basement | 274 | Picked up
ACT: To order | Order it | On its way | Hi {first}, I ordered your {what}, {price}. Most things take four days. I write you when it's here. | Good, till then it's tape
ACT: On its way | It came in | Behind the counter | Hi {first}, it came in! Your {what}: behind the counter, with your name on it. {price}. | Running! Don't close on me!
ACT: Wrong one came | Right one is ordered | On its way | Hi {first}, they sent us the wrong {what}. The right one is ordered, and you pay nothing extra. | Thanks for looking before I drove
ACT: Behind the counter | Picked up | Picked up | Hi {first}, thanks! If it doesn't fit, bring the old one along, and we find the right one. | It fits! First try!
MESS: Did my toilet part come in? We're nine people and one bathroom | 2 | You stop the key machine and go look in the basement.
PAPER: Order slip | A special order is paid when we order it. If it's the wrong size, we change it for $10. Mixed paint and cut glass can't come back.
HELLO: Is it about something you ordered, or are you looking for a part?
ASKS: Hi, can I send you a picture? I don't know what it's called
JOB: a part for a leaky faucet | 28 | 1
JOB: the round thing under the sink | 14 | 1
JOB: paint for three bedrooms | 276 | 1
JOB: a lock for a side door | 64 | 2
JOB: four torn window screens | 152 | 2
JOB: a snow blower, the small one | 649 | 3
JOB: twenty keys for a building | 80 | 3
JOB: shelves for a garage | 318 | 4
JOB: a cabinet knob like this one | 7 | 5
JOB: salt, forty bags | 480 | 6
JOB: a drill for one hole | 89 | 7
VISIT: Bring the old faucet
VISIT: Pick up four screens
VISIT: Match a paint color
VISIT: Pick up 40 bags of salt
VISIT: Look at front door handles
VISIT: Pick up glass, careful
VISIT: Open an account, two signatures
CALENDAR: Pick up
CALENDAR: Suppliers
CALENDAR: Office
CHAT: whatsapp | It's a thing with a spring, and it goes into another thing | Send me a picture next to a coin | Here. It's my grandfather's door
CHAT: sms | Do you still have salt? Everybody is out | 60 bags, $12 each, four to a customer | Keep four for me, I'm coming
CHAT: whatsapp | How many gallons for a bedroom, 12 by 14? | Two, for two coats. $92, and don't buy the cheap roller | Two then, and the good roller
CHAT: email | Can you send one bill for the building, with every receipt? | Attached, $420 for November. Nineteen receipts | Perfect, that's all the bookkeeper wants
CHAT: webchat | Do you sharpen knives and scissors?
CHAT: sms | I bought the wrong size again. Can I change it?
CHAT: facebook | Do you cut a key for a very old closet?
TICKET: Missing one screw | There were supposed to be eight screws in the bag and there are seven. Of course.
TICKET: Color doesn't match | I bought one more gallon of the same color and I can see on the wall where it starts.
TICKET: Wrong building on the bill | You put the boiler parts on the wrong building. Can you move them?
TASK: Order salt, before they say snow
TASK: Send back the wrong door closer
TASK: Price for the building, 20 keys
TASK: Call about the glass, 14 by 31
TASK: Fill the screw drawers, aisle 2
TASK: Clean the paint shaker
TASK: Throw out paint nobody picked up
PROJECT: Every drawer gets a label | 640 drawers, and only one person knows what's inside.
PROJECT: Corner for the summer | Hoses, grills and screens in front, before it gets warm.
REVIEW: 5 | I came with half a screw in my hand, and left with eight that fit.
REVIEW: 5 | They told me I don't need the $80 one. The $6 one was enough.
REVIEW: 4 | They have everything. You only have to find somebody who knows where.
REVIEW: 5 | Ordered a part for a 40 year old faucet. It came in three days.
REVIEW: 2 | The part came in on Monday, and I heard about it on Thursday.
KNOW: How long does a special order take? | Most take four days. Doors and glass, about ten.
KNOW: Can I bring paint back? | Closed cans from the shelf, yes. Mixed colors stay yours. A sample is $9.
KNOW: How much is a key? | $4, two minutes. The ones with a chip we don't cut.
KNOW: Do you fix window screens? | Yes, $38 with new screen. Bring the frame, it takes one day.
KNOW: Can our building have an account? | Yes. One bill a month, and you tell us who may sign.
GAP: Do you rent out a ladder for one day?
GAP: Can somebody come and hang it for me?
RULE: It lies here | moves to Behind the counter | Hi {first}, your order lies behind the counter with your name on it. When do you come by?
RULE: It's on order | moves to Ordered | Hi {first}, it's ordered. Please keep the old part, so we can hold them next to each other.
RULE: Don't drive yet | 1 day before Should be here | Hi {first}, your order should come in tomorrow. Don't drive yet, I write you when I have it in my hand.
TEAM: Counter and keys | in
TEAM: Paint and screens | in
TEAM: Special orders | in
STATUS: Snow on Thursday. Salt is by the door, shovels next to it. Don't come at five again.
STATUS: Whoever left a left glove and half a faucet on the counter: it's still here.
STATUS: You don't know what it's called? Take a picture next to a coin. We know.
FORM: What are you looking for? | A part I can't name; Paint; Something for a door; Tools; An account for a building
SNIPPET: Picture with a coin | Hi {first}, please take a picture of it next to a quarter, from the front and from the side.
SNIPPET: Left or right door | Stand outside, in front of the door. If the hinges are on your left, it's a left door.
FIRM: Building office | Keys, bulbs and parts, one bill
FIRM: School | Salt, tools and paint
NEWS: Before the snow | Hi {first}, they're talking about ten inches. Salt is $12 a bag and shovels are in. Should I put some behind the counter for you?
NEWS: Screens before summer | Hi {first}, bring your torn screens now, $38 and ready the next day. In June the line is out the door.
CAREFUL: Kleegr doesn't know what's in every drawer and doesn't say which part fits. It keeps who ordered what, if it came in, and who heard about it.
HEARS: hardware store, hardware, paint store, nuts and bolts, tools and paint | screws, tools, cut keys, housewares
`;
