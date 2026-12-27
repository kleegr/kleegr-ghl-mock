export default `
KIND: shop
TRADE: Wholesale food | Brings food by the case to stores, restaurants and kitchens
NAME: Loading Dock Foods
WORK: Order | Orders
STEP: Asked for prices; Got the list; Price is out; First order in; On the truck; Delivered and paid; Cash and carry
WAITS: Price is out | First order in
PRICE: Eggs, case of 15 dozen | 39 | 5 | Changes every week, we write before
PRICE: Pizza cheese, 30 pounds | 98 | 5
PRICE: Chicken cutlets, 40 pounds | 134 | 5 | Fresh, twice a week
PRICE: Weekly order, small restaurant | 1150 | 20 | One truck, one bill
PRICE: First visit with samples | 0 | 30
EXTRA: Delivery under $400 | 35
EXTRA: Case of gloves | 44
QUIET: a weekly order for a new cafe | 640 | 13 | Hi {first}, did you open already? Should I put you on the next truck? | The inspector only came yesterday! We open this week. Yes, the next truck. | They were waiting for the inspector, not for you.
OWES: two weeks of frozen goods | 1840 | 18 | Just paid it. I saw what beef costs now and had to sit down.
CLAIM: a delivery under the minimum | 35 | $35 for delivery? You always bring it for free! | Under $400 there's a $35 delivery charge, over $400 it's free. | I ordered one box of lemons. Ok, that's fair.
CALL: Hi, we're out of fries, and it's a full house tonight. Is a truck still going? | A forgotten order
LIST: Orders going out | Order
COLUMN: Goes out | date
COLUMN: Short on | text
COLUMN: Truck | choice | Truck 1/Truck 2/They pick up
COLUMN: Total | money
STANDS: Came in/Something is short/On the truck/Next stop/Signed for
ROW: 12 cases of pizza cheese | 0 | Nothing | Truck 1 | 1176 | On the truck
ROW: 15 cases of eggs | -1 | The farm sent only half | Truck 2 | 585 | Something is short
ROW: 30 cases of fries | 0 | Nothing | Truck 2 | 870 | On the truck
ROW: 9 cases of chicken | 1 | Two cases, tomorrow at 6 | Truck 1 | 1206 | Something is short
ROW: The school kitchen's week | 1 | Milk comes separately | Truck 2 | 2380 | Came in
ROW: The tomatoes and romaine | 0 | Romaine looks tired, sent iceberg | Truck 1 | 412 | Next stop
ROW: 20 jugs of oil | 2 | Nothing | They pick up | 780 | Came in
ROW: Two pallets of flour | 3 | Needs a lift gate | Truck 1 | 1640 | Came in
ROW: Deli paper and pickles | -2 | Nothing | Truck 2 | 355 | Signed for
ACT: Came in | Checked, going out | On the truck | Hi {first}, got it: {what}, {price}. The cutoff is 8 tonight. Did you forget anything? | Two cases of lemons. And napkins. And that's it
ACT: Something is short | Offer the other one | On the truck | Hi {first}, we're short on {what}. We have another kind, same price. Send it? | If it's here by morning, send it
ACT: On the truck | You're the next stop | Next stop | Hi {first}, you're the next stop with {what}, about twenty minutes. Is the back door open? | Open since six! You saved my lunch
ACT: Next stop | Counted and signed | Signed for | Hi {first}, it's all in your kitchen: {what}. Is a case bad? Send a picture today. | All good. The cook is smiling, that's rare
MESS: Where's the truck? I have no cheese, and lunch starts in an hour | 1 | You call the driver, and the driver is carrying somebody's potatoes.
PAPER: Customer agreement | Bills are due in 14 days. Something wrong with fresh goods? Tell us the same day, with a picture.
HELLO: Do you order from us already, or are you opening something new?
ASKS: Hi, do you bring to a small grocery? Eggs and milk, twice a week
JOB: two bagel stores, every week | 2300 | 1
JOB: a takeout place that's opening | 1150 | 1
JOB: eggs and milk, a grocery | 480 | 1
JOB: a nursing home kitchen | 3900 | 2
JOB: a caterer, three weddings | 5200 | 2
JOB: a school lunch, 300 kids | 2380 | 3
JOB: frozen goods, a corner store | 760 | 3
JOB: chicken, twice a week | 1206 | 4
JOB: cheese for a pizza store | 1176 | 5
JOB: a cafe's first order | 640 | 6
JOB: a store that wants credit | 900 | 7
VISIT: Samples at a new cafe
VISIT: Walk through the walk-in
VISIT: Sit with the school's cook
VISIT: Talk about the egg price
VISIT: Pickup at the dock
VISIT: Taste three pizza cheeses
VISIT: Count returns together
CALENDAR: Customer visits
CALENDAR: Dock pickup
CALENDAR: Suppliers
CHAT: whatsapp | Same as last week, but double the romaine | Got it. Romaine went up, $41 a case now. Still double? | Make it one. And iceberg
CHAT: sms | It's 11 at night, I know. Can you add six cases of chicken for the morning? | It's on. Next time by 8, or the night crew hates me | Tell them they get lunch from me
CHAT: whatsapp | One case of tomatoes is mush | Send me a picture. Credit is on this week's bill | Sent. The rest is beautiful
CHAT: email | We're opening a dairy restaurant. Can you send prices for cheese, fish and flour? | Attached, with cholov yisroel cheese on its own page | Thank you, that saves me three calls
CHAT: webchat | What's the smallest order you bring to Suffern?
CHAT: whatsapp | The driver left a pallet that isn't mine. I have forty cases of olives
CHAT: sms | Is it true that eggs go up again next week?
TICKET: Wrong brand of oil | I always get the one in the yellow jug. My fryer guy says this one foams. Can you switch it?
TICKET: Two cases missing | The paper says nine and I count seven. Can you look on the truck?
TICKET: Came in the lunch rush | You came at 12:15 with thirty cases. I had a line out the door. Before 11, please!
TASK: New egg price to everybody
TASK: Call the farm about missing eggs
TASK: Second driver for the holiday weeks
TASK: Check the freezer on truck two
TASK: Credit for the mushy tomatoes
TASK: Send samples to the new cafe
TASK: Who's over 14 days?
PROJECT: Orders before 8 | Everybody gets asked at 5, so nobody writes at midnight.
PROJECT: Pesach list | Two hundred items on one list, out to the stores by Purim.
REVIEW: 5 | At 9 I was out of cheese. At 11 I had cheese. I don't need to say more.
REVIEW: 5 | They write me before a price goes up, not after. Nobody else does that.
REVIEW: 4 | Good goods, good driver. By now the driver knows my kitchen better than I do.
REVIEW: 5 | Something was short, they asked what I want instead. I didn't find a surprise in the box.
REVIEW: 2 | Nice people, but the truck came in the lunch rush, twice in one week.
KNOW: What's the smallest order? | From $400 delivery is free. Under that it's $35, or you pick up at the dock.
KNOW: Until when can I order for tomorrow? | Until 8 in the evening. After that it's the day after.
KNOW: What do eggs cost now? | $39 a case, 15 dozen. If it changes, you get a text the day before.
KNOW: What if something comes spoiled? | Send a picture the same day, and it comes off this week's bill.
KNOW: When do I have to pay? | In 14 days. The first two orders are paid when the truck comes.
GAP: Do you break a case?
GAP: Can the truck come before 6 in the morning?
RULE: Cutoff tonight | 1 day before Goes out | Hi {first}, the truck is loaded tonight at 8. What are you out of? Look in the walk-in before you write.
RULE: Welcome on the truck | moves to First order in | Hi {first}, welcome! Your order goes out on the next truck. Who signs for it in the morning?
RULE: Same as last week? | 5 days after Goes out | Hi {first}, same as last week? Write "same", or just write what's different.
TEAM: Orders | in
TEAM: Truck 1 | out
TEAM: Truck 2 | out
STATUS: Eggs went down three dollars. No, really. Until the end of the week.
STATUS: Forty cases of sweet potatoes, too many for us. $19 a case, who takes ten?
STATUS: The truck is loaded at 8. At 8:05 you're my friend, but you're not on the truck.
FORM: What kind of place is it? | Grocery; Restaurant or takeout; School or nursing home; Caterer; Not open yet
SNIPPET: How to order | Hi {first}, just write it here, like you say it. By 8 in the evening it's on the morning truck.
SNIPPET: Something is spoiled | Sorry about that! Send a picture today, and it comes off this week's bill.
FIRM: Restaurant | Weekly order, Truck 1 before 10
FIRM: School | Lunch for 300, every school day
NEWS: Prices this week | Hi {first}, this week eggs are down, romaine is up, and fries are the same. Order by 8 tonight for the morning.
NEWS: Pesach orders | Hi {first}, the Pesach list is out. Matzah and potato starch are gone first, every year. Write your quantities until Purim.
CAREFUL: Kleegr doesn't see the truck on a map and doesn't count the warehouse. Somebody presses that you're the next stop. Say nothing about whose hashgacha is on what.
HEARS: food distributor, food distribution, wholesale food, food wholesale, food wholesaler, food supplier, sell food to restaurants, sell food to stores, food to supermarkets, deliver to restaurants, food service, produce distributor, wholesale produce, meat distributor | wholesale to stores, restaurants and stores, food by the case, supply restaurants
`;
