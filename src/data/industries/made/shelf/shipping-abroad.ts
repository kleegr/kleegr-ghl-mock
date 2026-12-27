export default `
KIND: order
TRADE: Shipping abroad | Ships boxes, furniture and whole containers from New York to Israel, England and Belgium
NAME: Long Way Shipping
WORK: Shipment | Shipments
STEP: Asked the price; Measured; Price is out; Going with us; On the way; Arrived and paid; Found somebody flying
WAITS: Price is out | Going with us
PRICE: Box by air, up to 50 pounds | 185 | 15 | About eight days, to the door
PRICE: Box by sea | 110 | 15 | About nine weeks, to the door
PRICE: Half a container | 4200 | 60 | We pack it and we unpack it
PRICE: Cartons for a business | 940 | 30 | A pallet by sea, up to the warehouse there
PRICE: Measure at your house | 0 | 45 | Before a big shipment
EXTRA: Strong box and tape | 14
EXTRA: Wooden crate | 160
QUIET: half a container to Israel | 4200 | 24 | Hi {first}, the next container closes soon. Do you still want half of it? | We only had to decide about the washing machine. It stays here. So yes! | They were still deciding about the washing machine.
OWES: eleven boxes to London | 1210 | 15 | Just paid it. The boxes came, we unpacked, and I forgot about you!
CLAIM: a very big, very light box | 96 | It weighs nine pounds! Why do I pay for forty? | Big light boxes are charged by size, not by weight. | It was four pillows. Ok, I'm paying for the air.
CALL: Hi, my daughter moved to Jerusalem and forgot half of her closet. How do I send it? | Clothes to Jerusalem
LIST: Shipments | Shipment
COLUMN: Should be there | date
COLUMN: Still missing | text
COLUMN: How | choice | Air/Sea
COLUMN: Price | money
STANDS: Papers missing/In the warehouse/On the way/At customs/Delivered
ROW: Box with a winter coat | 1 | Nothing | Air | 185 | On the way
ROW: Two boxes of baby clothes | -3 | Copy of a passport | Air | 370 | At customs
ROW: Samples for a trade show | 4 | What they're worth, in writing | Air | 265 | Papers missing
ROW: Crib and a double stroller | 52 | Phone number over there | Sea | 310 | In the warehouse
ROW: Sofa and six chairs | 60 | List of what's inside | Sea | 1450 | Papers missing
ROW: School books to London | 14 | Nothing | Sea | 480 | On the way
ROW: Sewing machine to Antwerp | 7 | Nothing, crate is closed | Air | 290 | In the warehouse
ROW: Snacks for a yeshiva bochur | 2 | Apartment number | Air | 185 | At customs
ROW: Wedding gifts from New York | -5 | Nothing | Air | 370 | Delivered
ACT: Papers missing | Papers are here | In the warehouse | Hi {first}, all the papers for your {what} are here. Now we close the boxes and weigh them. | Good, that list took me two evenings
ACT: In the warehouse | It's going out | On the way | Hi {first}, your {what} left New York today. You hear from me when it lands. | It gets there before we do!
ACT: On the way | It landed | At customs | Hi {first}, your {what} just landed. Customs takes about three days, then it goes to the door. | Good! I'll tell them to listen for the bell
ACT: At customs | It's at the door | Delivered | Hi {first}, your {what}: delivered this morning and signed for. Did everything come in one piece? | Everything! They're sending me pictures
MESS: Where's my box? My son sits in yeshiva there without his winter coat | 1 | You type a number with twenty digits, and then again.
PAPER: Shipping order | Big light boxes are charged by size, not by weight. The list says what's inside, piece by piece. Customs over there can charge extra, and the one who gets the box pays that.
HELLO: Is something on the way already, or do you want to send something?
ASKS: Hi, how much are three boxes to Israel? They're heavy, I can't lift them
JOB: three boxes to Israel | 330 | 1
JOB: a couch for a young couple | 640 | 1
JOB: one box before Purim | 185 | 1
JOB: a whole apartment to Jerusalem | 7800 | 2
JOB: a bike to London | 240 | 2
JOB: ten cartons for a store in Antwerp | 940 | 3
JOB: a sukkah, nine long boards | 520 | 3
JOB: suitcases that didn't fit | 370 | 4
JOB: a dining room by sea | 1980 | 5
JOB: baby clothes from a grandmother | 185 | 6
JOB: one jar of peanut butter | 185 | 7
VISIT: Bring in three boxes
VISIT: Measure an apartment
VISIT: Pack the dining room
VISIT: Container gets closed
VISIT: Fill out the list together
VISIT: Crate for the sewing machine
VISIT: Pallet from a store
CALENDAR: Bring it in
CALENDAR: Measure and pack
CALENDAR: Containers
CHAT: whatsapp | How long does a box take to Israel? | By air about eight days, $185. By sea about nine weeks, $110 | Nine weeks? By then the baby walks. Air, please
CHAT: sms | Can I put a power bank in the box? | No, nothing with a loose battery flies. Take it out, please | It's at the very bottom, of course
CHAT: whatsapp | My box is at 53 pounds. Is that very bad? | At 50 it's one box, over that it's two prices. Can something stay home? | There go the cookbooks
CHAT: email | We send twenty cartons to London every month. What's the price with customs papers? | $940 by sea for each pallet, papers are in it. When is the first one? | The first week of February
CHAT: webchat | Do you also bring things from Israel to New York?
CHAT: sms | They ask my daughter for a passport copy at customs. Is that normal?
CHAT: whatsapp | What do I write on the list for "all kinds of things from the kitchen"?
TICKET: One plate is broken | Eleven plates came whole, and one didn't. It was wrapped in one sheet of paper.
TICKET: Customs wanted money | They paid $70 at the door over there. I thought I paid everything here.
TICKET: Old address on the box | They moved last week. The box is on the way to the old apartment.
TASK: Get the passport copy for customs
TASK: Weigh everything that came in today
TASK: Close the container, two spots left
TASK: Ask London about the books
TASK: Build a crate, three feet long
TASK: Call for the missing apartment number
TASK: Order the strong boxes
PROJECT: Container before Pesach | It has to leave in the middle of February, or it comes too late.
PROJECT: The list on the phone | So people write what's inside at home, not at our counter.
REVIEW: 5 | Forty boxes, nine weeks, nothing missing. Even the chair without a leg came along.
REVIEW: 5 | They made me take out half. It saved me two hundred dollars.
REVIEW: 4 | Took a week longer at customs, but I knew it every time.
REVIEW: 5 | My mother's candlesticks came to London without a scratch. I cried a little.
REVIEW: 2 | The box came, but for two weeks nobody could tell me where it was.
KNOW: How long does it take? | By air about eight days, by sea about nine weeks. Customs is a few days on top.
KNOW: What can't I send? | No loose batteries, no perfume, no spray cans, no cash. Ask before you close the box.
KNOW: How heavy can a box be? | Up to 50 pounds for $185. A bathroom scale is good enough.
KNOW: What do you need from me? | A list of what's inside, a passport copy, and a phone number over there.
KNOW: Do you pick up? | Yes, $45 for up to five boxes. From ten boxes on it's free.
GAP: Can you send a guitar?
GAP: Will a lamp from here work over there?
RULE: Tell them it's coming | 1 day before Should be there | Hi {first}, your shipment should be there tomorrow. Please tell them to keep the phone on, the driver calls first.
RULE: Pack it like this | moves to Going with us | Hi {first}, good, it's going with us! Write a list while you pack, box by box. Customs reads it.
RULE: Anything else going | moves to Arrived and paid | Hi {first}, it's there! Next time write me before you buy the box. The right size saves you the most.
TEAM: Counter and scale | in
TEAM: Papers and customs | in
TEAM: Warehouse | in
STATUS: Container to Israel closes this week. Room for two couches or forty boxes.
STATUS: Heaviest thing today: a box that says "just clothes". 71 pounds.
STATUS: Want it there before Pesach? By sea it has to be here in January.
FORM: What do you want to send? | One or two boxes; Many boxes; Furniture; A whole apartment; Goods for a store
SNIPPET: For a price | Hi {first}, send me how long, how wide, how high, and how heavy. One picture next to a chair helps too.
SNIPPET: The list | Please write every kind of thing with how many: 6 shirts, 2 pots, 1 lamp. "Personal things" comes back from customs.
FIRM: Clothing store | Cartons to Antwerp every month
FIRM: Seminary | Boxes for girls who fly home
NEWS: Sea before Pesach | Hi {first}, what goes by sea and has to be there before Pesach leaves in January. Should I keep a place for you?
NEWS: Somebody moved? | Hi {first}, are your children over there this winter? A box by air is $185 and takes about eight days.
CAREFUL: Kleegr doesn't know what customs decides and doesn't follow a ship. It keeps whose box it is, which paper is missing, and who was told.
HEARS: shipping abroad, ship abroad, overseas shipping, ship overseas, international shipping, shipping to israel, ship to israel, send boxes to israel, ship containers, freight forwarder, freight forwarding, boxes to israel, ship boxes overseas | ship boxes, containers, customs, overseas
`;
