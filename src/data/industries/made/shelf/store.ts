export default `
KIND: shop
TRADE: Store | Sells what stands in the store, and orders what doesn't
NAME: Your Store
WORK: Order | Orders
STEP: Asked for it; Looking for it; Told the price; Ordered; Here, put aside; Picked up; Bought it somewhere else
WAITS: Told the price | Ordered
PRICE: Item 1042 | 48 | 10
PRICE: Item 1057 | 85 | 10
PRICE: Item 1063 | 120 | 10
PRICE: Item 1088 | 34 | 10
PRICE: Special order | 160 | 15 | Paid when we order it
EXTRA: Gift wrap | 6
EXTRA: Delivery in town | 15
QUIET: twelve of item 1057 | 1020 | 16 | Hi {first}, the twelve pieces I priced for you are still here. Should I put them away for you? | I waited to hear how many we need. It's twelve. Yes, please! | They were waiting to hear how many they need.
OWES: last month's order | 340 | 31 | Just paid it. It was lying under a pile of mail, sorry!
CLAIM: item 1063, special order | 120 | I changed my mind. I want my money back on this one. | A special order can't come back once it's ordered. | Right, I signed that. Can I change it for the other one?
CALL: Hi, do you still have the one from the picture? I can come by today. | The one from the picture
LIST: Special orders | Order
COLUMN: Should be here | date
COLUMN: Which one | text
COLUMN: Lies in | choice | Counter/Back room/Shelf 4
COLUMN: Price | money
STANDS: To order/On its way/Wrong one came/Here, put aside/Picked up
ROW: Item 1042, two of them | 3 | The big one | Counter | 96 | To order
ROW: Item 1057, in blue | 0 | Blue, not gray | Back room | 85 | On its way
ROW: Item 1063 | -2 | The new one | Shelf 4 | 120 | Wrong one came
ROW: Item 1088, ten of them | 2 | All the same | Back room | 340 | On its way
ROW: Item 1105 | 4 | The small one | Counter | 62 | To order
ROW: Item 1042, one more | 0 | Like the last one | Counter | 48 | Here, put aside
ROW: Item 1120, a set | 1 | Set of four | Shelf 4 | 180 | On its way
ROW: Item 1057, six of them | 1 | Mixed colors | Back room | 510 | On its way
ROW: Item 1131 | -3 | As in the picture | Counter | 74 | Picked up
ACT: To order | Order it | On its way | Hi {first}, I ordered your {what}, {price}. I write you the minute it's here. | Good, thank you!
ACT: On its way | It came in | Here, put aside | Hi {first}, it came in! Your {what}: put aside, with your name on it. {price}. | Great, I'm coming today
ACT: Wrong one came | Right one is ordered | On its way | Hi {first}, they sent us the wrong {what}. The right one is ordered, and you pay nothing extra. | Thanks for telling me before I drove
ACT: Here, put aside | Picked up | Picked up | Hi {first}, thank you! If something isn't right, bring it back with the receipt within 14 days. | It's perfect
MESS: Did my order come in? I was in the store twice already | 2 | You leave the counter and look in the back room.
PAPER: Special order | A special order is paid when we order it. Everything else can come back with the receipt within 14 days.
HELLO: Are you looking for something, or does an order wait for you?
ASKS: Hi, do you have this one? I'm sending you a picture
JOB: the one from the picture | 48 | 1
JOB: two of item 1042 | 96 | 1
JOB: a present, not too big | 60 | 1
JOB: item 1063 in another color | 120 | 2
JOB: something for an office | 280 | 2
JOB: ten of the same | 340 | 3
JOB: a set of four | 180 | 3
JOB: item 1120, for next week | 180 | 4
JOB: one more like last time | 85 | 5
JOB: twenty for a school | 680 | 6
JOB: item 1131 | 74 | 7
VISIT: Pick up an order
VISIT: Bring one back
VISIT: Look at the new ones
VISIT: Pick up ten pieces
VISIT: Change the size
VISIT: Pay and pick up
VISIT: Ask about an order
CALENDAR: Pick up
CALENDAR: Deliveries
CALENDAR: Suppliers
CHAT: whatsapp | Do you have this one in blue? | Yes, two are left. Should I put one away for you? | Yes please, I come after work
CHAT: sms | Is my order here? | It came this morning, with your name on it. We're open until 7 | On my way
CHAT: email | Can you send me a price for twenty of them? | Attached. It's ten percent less from twenty | Good. I'll let you know tomorrow
CHAT: whatsapp | The box was open when I came home | Bring it by, you get another one. Sorry about that | Thanks for being so easy
CHAT: webchat | Until when are you open today?
CHAT: sms | Can somebody else pick it up for me?
CHAT: whatsapp | When do the new ones come in?
TICKET: Wrong one in the bag | I paid for the big one, and the small one was in the bag.
TICKET: Paid twice | I see two payments on my card for the same thing. Can you look?
TICKET: Lost the receipt | I want to bring it back, and I can't find the receipt.
TASK: Call the supplier about item 1063
TASK: Count shelf 4
TASK: Call the three who didn't pick up
TASK: New prices on the shelf
TASK: Answer the last review
TASK: Order more bags
TASK: Look for the lost box
PROJECT: A place for special orders | One shelf, every order with a name on it.
PROJECT: Everything online | A picture and a price for the hundred things people ask for the most.
REVIEW: 5 | They wrote me when it came in. I didn't have to call once.
REVIEW: 5 | They found the one I wanted from a picture.
REVIEW: 4 | Nice people, good prices. The line was a little long.
REVIEW: 5 | Changed it for me in a minute.
REVIEW: 2 | I came for an order that wasn't there. A message would have helped.
KNOW: How long do you keep an order? | Two weeks. We remind you before that.
KNOW: Can I bring something back? | Yes, with the receipt, within 14 days. A special order can't come back.
KNOW: Do you deliver? | In town, $15.
KNOW: How long does a special order take? | Most of them come in four to seven days.
KNOW: Do I pay before you order it? | Yes, a special order is paid when we order it.
GAP: Do you ship to other states?
GAP: Do you buy used ones?
RULE: It comes tomorrow | 1 day before Should be here | Hi {first}, your order should be here tomorrow. I write you when it is.
RULE: It's ordered | moves to Ordered | Hi {first}, it's ordered! You hear from me the minute it's here.
RULE: Was everything good | moves to Picked up | Hi {first}, was everything the way you wanted it? If not, write me here.
TEAM: Counter | in
TEAM: Floor | in
TEAM: Back room | in
STATUS: New ones came in this morning. Write me if you want to see them.
STATUS: Three left of the one everybody asked for.
STATUS: Open until 7 today.
FORM: What are you looking for? | Something I saw; A present; An order I made; Something else
SNIPPET: It's here | Hi {first}, your order is here, with your name on it. We're open until 7.
SNIPPET: Bring it back | Hi {first}, no problem. Bring it with the receipt within 14 days.
FIRM: Office | Orders every month
FIRM: School | A big order twice a year
NEWS: New ones are here | Hi {first}, the new ones are here. Come and look, or write me what you need.
NEWS: Last pieces | Hi {first}, the last pieces are a third off until Thursday.
CAREFUL: Kleegr doesn't count the shelf by itself. It keeps who asked for what, what's ordered, what came in, and who still has to pick up.
`;
