export default `
KIND: shop
TRADE: Grocery store | Sells groceries, packs phone orders and brings them to the door
NAME: Corner Basket
WORK: Order | Orders
STEP: Asked; Making the list; Heard the price; On the account; Packed; Delivered; Went to the big store
WAITS: Heard the price | On the account
PRICE: Weekly order for a family | 340 | 40 | What most houses take, meat not counted
PRICE: Fruit platter, large | 75 | 30
PRICE: Cold cut platter, 15 people | 140 | 45
PRICE: Office kitchen, every week | 240 | 40 | Coffee, milk, cups, snacks, brought upstairs
PRICE: Delivery | 7 | 20 | Free over $150
EXTRA: Bag of ice | 4
EXTRA: Case of seltzer | 14
QUIET: a weekly order for an office | 240 | 13 | Hi {first}, the weekly order for your office: should the first one come Sunday? | We're on the third floor, no elevator. If he brings it up, yes! | They were only worried about the stairs.
OWES: last month on the account | 1180 | 26 | Just paid it. Three teenagers in the house, you know how it is!
CLAIM: a house account and the first order | 186 | Eighty-six dollars of that is candy. I never bought any candy! | Everybody in the house can buy on this account, the children too. | Right, the children too. I'll have a talk with my son.
CALL: I want to put in an order, and do you have the big challah rolls today? | An order by phone
LIST: Orders going out | Order
COLUMN: Goes out | date
COLUMN: Not in the store | text
COLUMN: Bags | number
COLUMN: Total | money
STANDS: Came in/Being picked/Packed/On the truck/Delivered
ROW: Weekly order, nine bags | 0 | Skim milk, took low fat | 9 | 312 | Being picked
ROW: Seltzer and snacks, two cases | 0 | Everything's here | 3 | 64 | Came in
ROW: Order with the yellow cheese | 0 | Everything's here | 5 | 148 | Packed
ROW: School kitchen, dry goods | -1 | Rice, 50 pounds | 14 | 610 | Being picked
ROW: Office coffee and milk | 1 | The small creamers | 4 | 240 | Came in
ROW: Diapers and baby food | 0 | Size 4, comes at noon | 2 | 88 | Packed
ROW: Big order, two carts full | 1 | Brown eggs, took white | 16 | 520 | Came in
ROW: Fruit platter and soda | 0 | Everything's here | 3 | 121 | On the truck
ROW: Small order, bread and tuna | -1 | Everything's here | 1 | 38 | Delivered
ACT: Came in | Start picking | Being picked | Hi {first}, right now we pick your {what}. If something's out, may we take another brand? | Yes, only not for the coffee
ACT: Being picked | All packed | Packed | Hi {first}, we packed your {what}. It comes to {price}. Should it go on the account? | On the account, thanks
ACT: Packed | Add it, send it | On the truck | Hi {first}, not too late: what you just wrote goes in too. The truck leaves in ten minutes. | You just saved my supper!
ACT: On the truck | It's at the door | Delivered | Hi {first}, your {what}: at your door. Cold things are in the blue bag, open that first. | Got it, the kids are unpacking
MESS: Did my order leave already? I forgot eggs and milk! | 3 | Five people in line, and you run to look for it.
PAPER: House account | The account is paid by the 10th of every month. Everybody in the house can buy on it, the children too. Over $1,500 we call first.
HELLO: Do you want to put in an order, or is it about one that's on the way?
ASKS: Hi, can I send you my list here, and you bring it today?
JOB: a weekly order, family of eight | 340 | 1
JOB: soda and snacks for a shiur | 96 | 1
JOB: a house account | 340 | 1
JOB: fruit platters for a kiddush | 225 | 2
JOB: groceries for a new mother | 160 | 2
JOB: snack bags for a class trip | 175 | 3
JOB: milk and coffee for a clinic | 190 | 3
JOB: cold cuts for thirty people | 280 | 4
JOB: a big order before Yom Tov | 740 | 5
JOB: diapers and formula | 88 | 6
JOB: ten cases of water | 60 | 7
VISIT: Bring nine bags, second floor
VISIT: Bring a fruit platter
VISIT: Bring the office order
VISIT: Two cases of water, garage
VISIT: Milk and bread, early
VISIT: Cold cut platter, side door
VISIT: Pick up empty crates
CALENDAR: Deliveries
CALENDAR: Suppliers come
CALENDAR: Office
CHAT: whatsapp | Can you add a rye bread, sliced, and something sweet for the kids? | Sliced rye and the chocolate wafers. Is it good? | You know my kids better than me
CHAT: sms | There's no milk in the bags and it's on the bill | You're right, it stood in the fridge here. The driver has it in ten minutes | Ok, I'm waiting with the cereal
CHAT: whatsapp | Is the cottage cheese on sale also by phone order? | Same price as in the store, 2 for $7 | Then take four
CHAT: email | Can you send us the bill for all of November? The bookkeeper needs it | Attached, day by day. It was $1,180 | Thank you, that's what we needed
CHAT: webchat | Do you have the round rice cakes, without salt?
CHAT: sms | Nobody's home, please leave it on the back porch
CHAT: whatsapp | How much do I owe by now this month?
TICKET: Eggs came broken | Four eggs were broken, the water was on top of them. Please tell the new boy.
TICKET: Wrong brand of tuna | We only use the one in oil. Can somebody exchange three cans?
TICKET: Who bought this? | There's $42 of ice cream on my account from Tuesday. Who signed for it?
TASK: Call who's over $1,500
TASK: Check the dates on the yogurts
TASK: Order rice, the 50 pound bags
TASK: Fix the wheel on cart six
TASK: Price tags for the sale shelf
TASK: Ask the milk supplier about Sunday
TASK: Find out who took the blue bags
PROJECT: Pesach aisle | Who clears the shelves, what gets ordered, and which day the store turns over.
PROJECT: A second delivery van | Thursday one driver can't do it any more.
REVIEW: 5 | I forgot milk, wrote them, and it was in the bag.
REVIEW: 5 | They know exactly which bread we eat. My own kids don't.
REVIEW: 4 | Always fresh. On Thursday you have to order in the morning.
REVIEW: 5 | He carries nine bags up the stairs and still comes in with a smile.
REVIEW: 2 | They took another brand and nobody asked me first.
KNOW: How much is delivery? | $7, and free over $150.
KNOW: Until when can I order for today? | Until 2 o'clock. On Thursday until noon.
KNOW: Can I have an account here? | Yes. One paper to sign, and it's paid by the 10th of every month.
KNOW: What if something's out? | We ask you before we take another brand.
KNOW: Do you make platters? | Fruit for $75, cold cuts for $140. One day before is enough.
GAP: Can you put the groceries into our fridge when we come back from vacation?
GAP: Do you also bring to the bungalows in the summer?
RULE: Last call for the list | 1 day before Goes out | Hi {first}, your order goes out tomorrow. Did you forget something? Write it here until 10 in the morning.
RULE: Did you check the eggs? | moves to Delivered | Hi {first}, your order is there. If something's missing or broken, write me today, and it's fixed today.
RULE: You have an account | moves to On the account | Hi {first}, your account is open. Write your list here, any hour, and we start in the morning.
TEAM: Register and phones | in
TEAM: Picks the orders | in
TEAM: Drives the van | out
STATUS: Just came in: clementines, the sweet ones. $6.99 a box, while the pile stands.
STATUS: Thursday tip: whoever sends the list before 10 gets it before the kids come home.
STATUS: Yes, the big challah rolls are back. No, you can't have all of them.
FORM: What can we bring you? | A weekly order; A one time order; A platter; An order for an office; A house account
SNIPPET: Send me the list | Hi {first}, write it like for somebody who never shopped before: how many, which size, which brand.
SNIPPET: Something's out | We're out of that one. I have the same thing from another brand, 40 cents more. Should I take it?
FIRM: Office | Coffee, milk and snacks, every week
FIRM: School kitchen | Dry goods by the bag
NEWS: Order before the snow | Hi {first}, they say it's going to snow tomorrow night. Send me your list this morning, before the milk is gone.
NEWS: Two for one Sunday | Hi {first}, this Sunday two for one on cereal and pasta. Should I put some in your order?
CAREFUL: Kleegr isn't the cash register and doesn't count what's on the shelf. It keeps the orders, the accounts, who owes, and what everybody always wants.
HEARS: grocery, groceries, grocery store, supermarket, food store, mini market | milk and bread, fruit and vegetables, phone orders
`;
