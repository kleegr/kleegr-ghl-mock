export default `
KIND: shop
TRADE: Wholesale | Sells by the case, to stores and to companies
NAME: Your Company
WORK: Order | Orders
STEP: Asked for prices; Got samples; Has the price; Order is in; On the truck; Paid; Buys somewhere else
WAITS: Has the price | Order is in
PRICE: Item 1042, a case | 48 | 15 | Twelve in a case
PRICE: Item 1057, a case | 85 | 15 | Six in a case
PRICE: Item 1063, a case | 120 | 15 | Twenty in a case
PRICE: Item 1088, a case | 34 | 15 | Ten in a case
PRICE: Mixed pallet for a store | 1150 | 45 | 36 cases, pick your own
EXTRA: Lift gate at the truck | 45
EXTRA: Half a case, broken open | 6
QUIET: a pallet of item 1042 | 1728 | 20 | Hi {first}, your pallet still has the old price. Should I ship it? | I had no room for a whole pallet! Now I do. Yes, ship it. | They had no room for a pallet.
OWES: the last two deliveries | 1860 | 38 | Just paid by phone. The one who signs the checks is never here!
CLAIM: 20 cases of item 1063 | 2400 | You billed me for 20 cases. My guy counted 18! | 20 cases, counted together at the door before the driver left. | Found them. They were behind the door. I'm paying.
CALL: I'm down to my last case. Is your truck around here tomorrow? | The last case
LIST: Truck orders | Order
COLUMN: Truck day | date
COLUMN: Short | text
COLUMN: Cases | number
COLUMN: Total | money
STANDS: Came in/Waits for the container/Loaded/On the road/Delivered
ROW: Mixed pallet | 0 | Nothing short | 36 | 1150 | Loaded
ROW: Item 1042 and item 1057 | -2 | All of the second one | 30 | 1995 | Waits for the container
ROW: Item 1088 | 0 | Nothing short | 25 | 850 | Loaded
ROW: Item 1063, three sizes | 4 | The small ones | 18 | 2160 | Waits for the container
ROW: Item 1105 | 1 | Nothing short | 22 | 616 | Came in
ROW: Item 1120, mixed | 1 | Nothing short | 12 | 408 | Came in
ROW: Item 1057, in blue | 5 | Two cases of twelve | 12 | 1020 | Waits for the container
ROW: A full pallet of item 1042 | 0 | Nothing short | 36 | 1728 | On the road
ROW: Item 1131 | -1 | Nothing short | 15 | 465 | Delivered
ACT: Came in | All here, load it | Loaded | Hi {first}, we have everything for your {what}. It goes on the next truck, {price}. | Good. Use the back door, please
ACT: Waits for the container | Container came | Loaded | Hi {first}, the container came in! Your {what}: loaded, and on the next truck to you. | Just in time
ACT: Loaded | Truck is leaving | On the road | Hi {first}, the truck just left with your {what}. Please have somebody at the door to count. | Good, I'm making room
ACT: On the road | Counted and signed | Delivered | Hi {first}, your {what}: counted together and signed, {price}. The bill is in here. | Count was right. Thanks
MESS: My shelf is empty and people are asking. Is the truck coming or not? | 3 | You look for the route sheet, and the driver has it.
PAPER: Delivery slip | We count the cases together at the door. What's short is written down before the driver leaves. The bill is due in 30 days.
HELLO: Do you need prices, or is it about an order on the truck?
ASKS: Hi, I'm opening a store. Can you send me your case prices?
JOB: a first order for a new store | 2300 | 1
JOB: twenty cases, mixed | 1360 | 1
JOB: ten cases of item 1042 | 480 | 1
JOB: item 1063 for a school | 960 | 2
JOB: the new ones, a sample case | 85 | 2
JOB: two pallets for the season | 2300 | 3
JOB: item 1088, thirty cases | 1020 | 3
JOB: same as last month | 1640 | 4
JOB: cases for an office building | 324 | 5
JOB: a pallet of item 1120 | 1224 | 6
JOB: 200 cases of item 1042 | 9600 | 7
VISIT: Drop 36 cases, back door
VISIT: Drop a pallet, needs lift gate
VISIT: Drop 25 cases
VISIT: Pick up a wrong case
VISIT: Drop before noon
VISIT: Bring samples
VISIT: Drop 12 cases
CALENDAR: Truck route
CALENDAR: Containers
CALENDAR: Samples
CHAT: whatsapp | What did I take last time? Send me the same | 14 of item 1042, 6 of item 1057. $1,182 | Same, and two more of the second one
CHAT: sms | You're $1.50 higher than my other guy | Count what's in his case, mine has twelve | Ok, you got me. Ten cases
CHAT: email | Please send your price list for the new year | Attached. Order before the 10th and you still get the old price | Good to know, thanks
CHAT: whatsapp | One case came squashed on the corner | Take a picture and keep it. $34 comes off this bill | Sent. Thanks for not arguing
CHAT: webchat | Do you sell to people too, or only to stores?
CHAT: sms | We're closed tomorrow for inventory, don't come
CHAT: whatsapp | When is the next container?
TICKET: One case short | We ordered twelve and got eleven. The driver wrote it on the slip, please look.
TICKET: Wrong ones came | We ordered the small size, and the big one came. A hundred of them stand here.
TICKET: Needs last year's bills | The accountant wants every bill from last year. Can you send them together?
TASK: Ask the port about the container
TASK: Call the three who owe the most
TASK: Samples to the new store
TASK: Count item 1042
TASK: Fix the pallet jack
TASK: New price for item 1057
TASK: Look for the lost case
PROJECT: Ready for the season | Two extra containers, and who gets how much before it runs out.
PROJECT: Our own box | Our own name on the box, two sizes to start.
REVIEW: 5 | I order at midnight in one line, and it's on the truck.
REVIEW: 5 | They tell me what's short before the truck comes, not after.
REVIEW: 4 | Good prices. The driver could come a little earlier.
REVIEW: 5 | We take 40 cases a week, and we never ran out.
REVIEW: 2 | Waited three weeks, and had to call every time.
KNOW: What's the smallest order? | $300, and then delivery is free. Under that it's $35.
KNOW: How many are in a case? | Item 1042 comes by the twelve, $48 a case.
KNOW: When do I have to pay? | In 30 days. The first two orders are paid at the door.
KNOW: Can I return what I didn't sell? | Closed cases within 30 days.
KNOW: How do I open an account? | In five minutes, on the phone or here. Then you see your own prices.
GAP: Do you ship outside of New York and New Jersey?
GAP: Can we rent a corner in your warehouse?
RULE: Clear the back door | 1 day before Truck day | Hi {first}, your truck comes tomorrow. Please keep the back door free and somebody there to count.
RULE: Order is in | moves to Order is in | Hi {first}, your order is in. Forgot something? You can add to it until 4 today.
RULE: Time to fill up | moves to Paid | Hi {first}, got it, thank you! Should I put the same order down for next month?
TEAM: Orders and bills | in
TEAM: Warehouse | in
TEAM: Truck | out
STATUS: Container just opened. First who writes, first who gets.
STATUS: The last 11 cases, half price.
STATUS: Prices go up on the 10th. You heard it here first.
FORM: Who do you buy for? | A store; A company; A school; A caterer; Something else
SNIPPET: Count at the door | Hi {first}, please count with the driver and write on the slip what's short. After he leaves I can't check it.
SNIPPET: Your price list | Hi {first}, here are your own prices, by the case. They're good until the end of the month.
FIRM: Supermarket | A full pallet every week
FIRM: Office | A few cases every month
NEWS: Prices go up | Hi {first}, some prices go up on the 10th. Order now and I hold the old price for you until then.
NEWS: Fill up | Hi {first}, the new container is here. Last time it was gone in two weeks. How many should I hold for you?
CAREFUL: Kleegr doesn't count the warehouse by itself and doesn't see the truck. It keeps who ordered what, what's short, who signed for how many cases, and who owes.
`;
