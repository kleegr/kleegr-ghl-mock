export default `
KIND: shop
TRADE: Paper goods wholesale | Sells plates, cups, foil pans and napkins by the case, to stores, halls and caterers
NAME: Stack & Case
WORK: Order | Orders
STEP: Asked for prices; Got samples; Has the price; Order is in; On the truck; Paid; Buys direct
WAITS: Has the price | Order is in
PRICE: Plates, nine inch, a case | 32 | 15 | 500 pieces, white
PRICE: Foil pans, half size, a case | 38 | 15 | 100 pieces, deep
PRICE: Clear cups, a case | 27 | 15 | 1,000 pieces
PRICE: Mixed pallet for a store | 1150 | 45 | 36 cases, pick your own
PRICE: Printed napkins, a case | 95 | 20 | Three weeks, from ten cases
EXTRA: Lift gate at the truck | 45
EXTRA: Half a case, broken open | 6
QUIET: a pallet of foil pans | 1370 | 20 | Hi {first}, your pallet of foil pans still has the old price. Should I ship it? | I had no room for a whole pallet! Now I do. Yes, ship it. | They had no room for a pallet.
OWES: the last two deliveries | 1860 | 38 | Just paid by phone. The one who signs the checks is never here!
CLAIM: 20 cases of nine inch plates | 640 | You billed me for 20 cases. My guy counted 18! | 20 cases, counted together at the door before the driver left. | Found them. They were behind the freezer. I'm paying.
CALL: I'm down to my last case of plates. Is your truck around here tomorrow? | Plates, the last case
LIST: Truck orders | Order
COLUMN: Truck day | date
COLUMN: Short | text
COLUMN: Cases | number
COLUMN: Total | money
STANDS: Came in/Waits for the container/Loaded/On the road/Delivered
ROW: Mixed pallet, plates and cups | 0 | Nothing short | 36 | 1150 | Loaded
ROW: Foil pans with lids | -2 | All the lids | 30 | 1240 | Waits for the container
ROW: Clear cups and soup bowls | 0 | Nothing short | 25 | 725 | Loaded
ROW: Gold rim plates, three sizes | 4 | The small ones | 18 | 990 | Waits for the container
ROW: Garbage bags and gloves | 1 | Nothing short | 22 | 616 | Came in
ROW: Tablecloth rolls, white | 1 | Nothing short | 12 | 408 | Came in
ROW: Napkins in burgundy | 5 | Two cases of twelve | 12 | 540 | Waits for the container
ROW: Take-out boxes, a full skid | 0 | Nothing short | 48 | 1680 | On the road
ROW: Forks and knives, heavy | -1 | Nothing short | 15 | 465 | Delivered
ACT: Came in | All here, load it | Loaded | Hi {first}, we have everything for your {what}. It goes on the next truck, {price}. | Good. Use the back door, please
ACT: Waits for the container | Container came | Loaded | Hi {first}, the container came in! Your {what}: loaded, and on the next truck to you. | Just in time, I have one sleeve left
ACT: Loaded | Truck is leaving | On the road | Hi {first}, the truck just left with your {what}. Please have somebody at the door to count. | Good, I'm moving the carts away
ACT: On the road | Counted and signed | Delivered | Hi {first}, your {what}: counted together and signed, {price}. The bill is in here. | Count was right. Thanks
MESS: My shelf is empty and people are asking. Is the truck coming or not? | 3 | You look for the route sheet, and the driver has it.
PAPER: Delivery slip | We count the cases together at the door. What's short is written down before the driver leaves. The bill is due in 30 days.
HELLO: Do you need prices, or is it about an order on the truck?
ASKS: Hi, I'm opening a small grocery. Can you send me your case prices?
JOB: plates and cups, new store | 2300 | 1
JOB: foil pans for a caterer | 760 | 1
JOB: printed napkins for a hall | 950 | 1
JOB: soup bowls for a yeshiva kitchen | 540 | 2
JOB: clear plates, the square ones | 690 | 2
JOB: two pallets before Pesach | 2650 | 3
JOB: take-out boxes for a pizza shop | 875 | 3
JOB: gloves and garbage bags | 616 | 4
JOB: cups for an office building | 324 | 5
JOB: a skid of paper towels | 780 | 6
JOB: 200 cases of white plates | 5800 | 7
VISIT: Drop 36 cases, back door
VISIT: Drop a pallet, needs lift gate
VISIT: Drop cups and bowls
VISIT: Pick up a wrong case
VISIT: Drop at the hall, before noon
VISIT: Bring samples, new plates
VISIT: Drop 12 rolls and napkins
CALENDAR: Truck route
CALENDAR: Containers
CALENDAR: Samples
CHAT: whatsapp | What did I take last time? Send me the same | 14 white plates, 6 clear cups, 5 foil half size. $800 | Same, and two more of the foil
CHAT: sms | You're $1.50 higher than my other guy on the cups | His case has 800 cups, mine has 1,000. Count it | Ok, you got me. Ten cases
CHAT: email | Please send your price list for the new year | Attached. Order before the 10th and you still get the old price on foil | Good to know, thanks
CHAT: whatsapp | One case came squashed on the corner | Take a picture and keep it. $32 comes off this bill | Sent. Thanks for not arguing
CHAT: webchat | Do you sell to people too, or only to stores?
CHAT: sms | We're closed tomorrow for inventory, don't come
CHAT: whatsapp | When is the next container with the gold rim?
TICKET: One case short | We ordered twelve and got eleven. The driver wrote it on the slip, please look.
TICKET: Lids don't fit the pans | You sent lids for the full size, and we have a hundred half size pans standing here.
TICKET: Needs last year's bills | The accountant wants every bill from last year. Can you send them together?
TASK: Ask the port about the container
TASK: Call the three who owe the most
TASK: Samples to the new grocery
TASK: Count the foil, all sizes
TASK: Fix the pallet jack
TASK: New price for the cups
TASK: Look for the lost case of lids
PROJECT: Everything for Pesach | Two extra containers, and who gets how much before it runs out.
PROJECT: Our own box | Plates and cups with our own name on them, two sizes to start.
REVIEW: 5 | I order at midnight in one line, and it's on the truck.
REVIEW: 5 | They tell me what's short before the truck comes, not after.
REVIEW: 4 | Best price on foil. The driver could come a little earlier.
REVIEW: 5 | Our hall goes through 40 cases a week. We never ran out.
REVIEW: 2 | Waited three weeks for the burgundy napkins, and had to call every time.
KNOW: What's the smallest order? | $300, and then delivery is free. Under that it's $35.
KNOW: How many are in a case of plates? | 500 of the nine inch. $32 a case.
KNOW: When do I have to pay? | In 30 days. The first two orders are paid at the door.
KNOW: Can I return what I didn't sell? | Closed cases within 30 days. Holiday colors stay with you.
KNOW: Can you print our name on napkins? | Yes, from ten cases, $95 a case. It takes three weeks.
GAP: Do you ship outside of New York and New Jersey?
GAP: Can we rent a corner in your warehouse?
RULE: Clear the back door | 1 day before Truck day | Hi {first}, your truck comes tomorrow. Please keep the back door free and somebody there to count.
RULE: Order is in | moves to Order is in | Hi {first}, your order is in. Forgot something? You can add to it until 4 today.
RULE: Time to fill up | moves to Paid | Hi {first}, got it, thank you! Should I put the same order down for next month?
TEAM: Orders and bills | in
TEAM: Warehouse | in
TEAM: Truck | out
STATUS: Container just opened: gold rim plates, all three sizes. First who writes, first who gets.
STATUS: 11 cases of last year's purple napkins. $10 a case. Somebody must love purple.
STATUS: Foil goes up on the 10th. You heard it here first.
FORM: What do you sell or serve? | A grocery; A hall; A caterer; A school or yeshiva; Something else
SNIPPET: Count at the door | Hi {first}, please count with the driver and write on the slip what's short. After he leaves I can't check it.
SNIPPET: How many in a case | Nine inch plates 500, clear cups 1,000, half size foil 100, napkins 3,000.
FIRM: Supermarket | A full pallet every week
FIRM: Hall | Plates and cups for every party
NEWS: Foil goes up | Hi {first}, foil pans go up $4 a case on the 10th. Order now and I hold the old price for you until then.
NEWS: Fill up for Purim | Hi {first}, clear bags, bows and small boxes for Purim are here. Last year they were gone in two weeks. How many?
CAREFUL: Kleegr doesn't count the warehouse by itself and doesn't see the truck. It keeps who ordered what, what's short, who signed for how many cases, and who owes.
HEARS: paper goods, paper plates, plates and cups, disposable plates, disposables, foil pans, plastic cups, paper goods wholesale | napkins, by the case
`;
