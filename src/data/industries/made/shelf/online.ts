export default `
KIND: online
TRADE: Online store | Sells online, packs it and sends it out
NAME: Your Store
WORK: Order | Orders
STEP: Question first; Told the price; Ordered; Paid; Packed; Arrived; Left it in the cart
WAITS: Told the price | Ordered
PRICE: Item 1042 | 34 | 10
PRICE: Item 1057 | 48 | 10
PRICE: Item 1063 | 89 | 10
PRICE: A carton of item 1042 | 260 | 15 | Twelve pieces
PRICE: Boxes for a company | 640 | 30 | Twenty boxes, one card in each
EXTRA: Tomorrow at your door | 18
EXTRA: Gift wrap and a card | 6
QUIET: twenty boxes for an office | 640 | 14 | Hi {first}, your twenty boxes are priced and ready. Should I send them? | I was waiting for all the addresses. Here they are! | They were waiting for all the addresses.
OWES: a carton for an office | 260 | 24 | Just paid it. The bill went to the wrong mail, sorry!
CLAIM: item 1063 | 89 | It never came! I want my money back. | Signed for at the front door, with a picture. | Found it. My neighbor took it in. Thank you!
CALL: Hi, I ordered on Sunday and nothing came. Where is it? | Where is my parcel?
LIST: Parcels | Parcel
COLUMN: Should arrive | date
COLUMN: Seen last | text
COLUMN: Pieces | number
COLUMN: Paid | money
STANDS: To pack/Packed/On the way/Stuck/Arrived
ROW: Item 1042, two of them | 2 | Not picked up yet | 2 | 68 | To pack
ROW: Item 1057 | 0 | Truck, 9 in the morning | 1 | 48 | On the way
ROW: Item 1063 and item 1042 | -3 | Sorting center, Sunday | 2 | 123 | Stuck
ROW: A carton of item 1042 | 1 | Left our door | 12 | 260 | On the way
ROW: Boxes for an office | 4 | On our table | 20 | 640 | To pack
ROW: Item 1088 | 3 | Waits for the carrier | 1 | 39 | Packed
ROW: Item 1105, a present | 0 | Truck, 7 in the morning | 1 | 62 | On the way
ROW: Item 1120, three of them | 2 | Waits for the carrier | 3 | 117 | Packed
ROW: Item 1057, one more | -4 | Front door, with a picture | 1 | 48 | Arrived
ACT: To pack | It's packed | Packed | Hi {first}, your {what}: packed, and out today. You get the number to follow it here. | That was fast
ACT: Packed | Carrier has it | On the way | Hi {first}, your {what}: on the way! It should be there in two days. | Great, thank you
ACT: Stuck | Send a new one | Packed | Hi {first}, your {what} got stuck on the way. A new one goes out today, and you pay nothing. | Wow, thank you!
ACT: On the way | It arrived | Arrived | Hi {first}, your {what}: at your door. Was everything good? | Yes, all good
MESS: Where is my order? It said yesterday, and it's a present | 3 | You open three pages to find one parcel.
PAPER: Sending it back | You can send it back within 30 days, unopened. We pay for it when something was wrong with it.
HELLO: Is it about an order you made, or are you looking for something?
ASKS: Hi, how long does it take until it's here?
JOB: twenty boxes for an office | 640 | 1
JOB: a present, needed by Thursday | 62 | 1
JOB: item 1063 in another color | 89 | 1
JOB: a carton every month | 260 | 2
JOB: forty for a school | 1360 | 2
JOB: item 1042, ten of them | 340 | 3
JOB: item 1057 and a card | 54 | 3
JOB: three presents, three addresses | 144 | 4
JOB: item 1088 | 39 | 5
JOB: the same as last month | 123 | 6
JOB: item 1120 | 39 | 7
VISIT: Carrier picks up
VISIT: Boxes come in
VISIT: Call with a supplier
VISIT: Pictures of the new ones
VISIT: Pick up at our door
VISIT: Count the shelf
VISIT: Carton for an office
CALENDAR: Carrier picks up
CALENDAR: Suppliers
CALENDAR: Office
CHAT: whatsapp | Do you ship to Canada? | Yes, it takes about eight days and costs $24 | Good, I order tonight
CHAT: sms | Can I still change the address? | Yes, it goes out in an hour. Send it to me | 11 Maple Lane. Thanks!
CHAT: email | Can you make a price for forty? | Attached. From forty it's fifteen percent less | I show it to my boss
CHAT: instagram | Is that one still there? | Yes, nine are left | Just ordered it
CHAT: webchat | Where can I see where my parcel is?
CHAT: sms | One of them came broken
CHAT: whatsapp | Can you put a card in it?
TICKET: Came broken | One of the two was broken in the box. I have a picture.
TICKET: Paid twice | I see two payments on my card for the same order.
TICKET: Wrong one came | I ordered item 1057, and item 1042 came.
TASK: Ask the carrier about the stuck parcel
TASK: Order more boxes
TASK: New pictures for item 1063
TASK: Answer the last review
TASK: Count item 1042
TASK: Price for the forty
TASK: Call the supplier
PROJECT: Out the same day | Everything ordered before noon goes out the same day.
PROJECT: Boxes for companies | One page, with prices for twenty, fifty and a hundred.
REVIEW: 5 | Ordered at night, and it was here two days later.
REVIEW: 5 | One got lost on the way, and they sent a new one before I asked.
REVIEW: 4 | Very nice. The box was a little too big.
REVIEW: 5 | I wrote on WhatsApp and had an answer in a minute.
REVIEW: 2 | Nice, but nobody told me it would be late.
KNOW: How long does it take? | Two to four days. With express it's there tomorrow, for $18.
KNOW: What does sending cost? | $7, and from $75 it's free.
KNOW: Can I send it back? | Within 30 days, unopened.
KNOW: Can you send it to somebody else? | Yes, with a card and without the price.
KNOW: Do you have a price for companies? | Yes, from twenty pieces.
GAP: Do you have a store where I can look at it?
GAP: Can I pay when it arrives?
RULE: It comes tomorrow | 1 day before Should arrive | Hi {first}, your parcel should be there tomorrow. You can follow it here.
RULE: Thank you | moves to Paid | Hi {first}, thank you for your order! You get a message the minute it goes out.
RULE: How was it | moves to Arrived | Hi {first}, your parcel is there. Was everything good? If not, write me here.
TEAM: Customers | in
TEAM: Packing | in
TEAM: Buying | in
STATUS: The new ones are online since this morning.
STATUS: Order before noon, and it goes out today.
STATUS: Nine left of the one everybody asked for.
FORM: What is it about? | An order I made; Something I'm looking for; A price for a company; Something else
SNIPPET: Where is it | Hi {first}, here's the number to follow it. It should be there in two days.
SNIPPET: Came broken | Hi {first}, I'm sorry! Send me a picture, and a new one goes out today.
FIRM: Office | Boxes for the whole team
FIRM: School | A big order twice a year
NEWS: New ones | Hi {first}, the new ones are online. You see them first.
NEWS: Still in your cart | Hi {first}, you left something in your cart. Should I send it to you today?
CAREFUL: Kleegr doesn't pack and doesn't see the carrier's truck. It keeps who ordered what, where each parcel was seen last, what got stuck and who waits for an answer.
`;
