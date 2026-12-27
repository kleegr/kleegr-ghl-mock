export default `
KIND: online
TRADE: Warehouse and shipping | Keeps other people's goods, packs their orders and ships them the same day
NAME: Aisle Nine Fulfillment
WORK: Account | Accounts
STEP: Asked; Saw the warehouse; Price is out; Signed; Goods came in; Ships with us; Does it from the garage
WAITS: Price is out | Signed
PRICE: Pack and ship one order | 4 | 5 | Box, tape and label, without the postage
PRICE: A pallet place, a month | 28 | 10 | Dry, with a number on it
PRICE: Up to 1,000 orders, a month | 3400 | 60 | One bill, everything on it
PRICE: Prepare a pallet for the online giants | 95 | 60 | Stickers where they want them
PRICE: Unload a container | 650 | 240 | Forty feet, by hand
EXTRA: Card with your logo in each box | 1
EXTRA: Pictures of what came back | 2
QUIET: a store with 600 orders a month | 2400 | 18 | Hi {first}, are you still packing at night? We have eleven places free from Monday. | My wife wants the dining room back. Yes, Monday! | They were packing on the dining room table.
OWES: a month of orders and storage | 3860 | 29 | Just paid it. I was waiting for my own customers to pay!
CLAIM: a pallet that stood here eight months | 224 | I'm paying for that pallet? Nobody sells those any more! | A pallet that doesn't move for 90 days still costs $28 a month. | Right, page one. Send them out, I'm giving them away.
CALL: I sell online and my garage is full. Can you store it and ship it for me? | Store and ship
LIST: Shipments coming in | Shipment
COLUMN: Lands here | date
COLUMN: What it is | text
COLUMN: Pallets | number
COLUMN: Worth | money
STANDS: On the water/At the dock/Being counted/Something's off/On the shelf
ROW: The forty foot one from the port | 0 | Kitchen boxes | 22 | 41000 | At the dock
ROW: The one with wet corners | -1 | Paper towels | 4 | 2600 | Something's off
ROW: The towels, three colors | 0 | Blue is missing | 6 | 7800 | Being counted
ROW: The toys for the season | 3 | Mixed cartons | 14 | 23500 | On the water
ROW: The two pallets without a name | -3 | Nobody knows | 2 | 900 | Something's off
ROW: The silver trays | 1 | Breaks, stack low | 3 | 12400 | At the dock
ROW: The returns from last week | 0 | 61 boxes, opened | 1 | 1900 | Being counted
ROW: The shoe boxes | 6 | Size 6 to 13 | 9 | 18200 | On the water
ROW: The candles | -5 | All there | 5 | 5400 | On the shelf
ACT: On the water | It's at the door | At the dock | Hi {first}, {what} just backed up to our door. We unload today. | Three months I waited for that sound!
ACT: At the dock | Count it | Being counted | Hi {first}, {what} is off the truck. We're counting now, you get the number tonight. | It should be 1,240. Let's see
ACT: Being counted | All there, shelve it | On the shelf | Hi {first}, {what} is counted and on the shelf. You can sell it from this minute. | Sold two already!
ACT: Something's off | Solved | On the shelf | Hi {first}, we found out what's wrong with {what}. It's sorted, and the good ones are on the shelf. | Send me the pictures, I'll fight with them
MESS: I'm sold out online and it's standing in your hall! When? | 3 | You stop the packing line and count blue towels.
PAPER: Storage and shipping agreement | Orders that come in before 2 go out the same day. We bill on the 1st. A pallet that stands costs $28 a month, also when nothing moves.
HELLO: Is it about goods that are with us, or do you need a place?
ASKS: Hi, how many orders do I need so you take me?
JOB: 200 orders a month | 800 | 1
JOB: a garage full of toys | 1100 | 1
JOB: pallets with stickers | 950 | 1
JOB: a store that sells on three sites | 3400 | 2
JOB: one container, every two months | 1300 | 2
JOB: 600 orders a month | 2400 | 3
JOB: gift boxes, 900 of them | 3600 | 3
JOB: a shop that ships dishes | 2800 | 4
JOB: shoes, all sizes | 4200 | 5
JOB: a brand with 1,000 orders | 3400 | 6
JOB: forty orders a month | 160 | 7
VISIT: Walk through the warehouse
VISIT: First goods come in
VISIT: Count the season's leftovers
VISIT: Choose a box size
VISIT: Unload a container, four men
VISIT: Go over the month
VISIT: Look at what came back
CALENDAR: Trucks at the door
CALENDAR: Come and see
CALENDAR: Counting
CHAT: whatsapp | Did order 1184 go out? She writes me every hour | Went out yesterday at 4, here's the number to follow it | She says thank you. And another question
CHAT: email | We need 900 gift boxes packed by the 12th, each with a card | $4 each, two evenings, we start as soon as the cards are here | Cards come tomorrow
CHAT: sms | How many of the blue ones are left? | 41, and you sell nine a day | So five days. I'm ordering now
CHAT: whatsapp | Can you put one more thing into an order that's packed? | If the truck isn't here yet. Which one? | The one for Lakewood, thanks!
CHAT: sms | Somebody got two left shoes
CHAT: webchat | Do you store food too?
CHAT: email | Can you ship to Canada from there?
TICKET: Two left shoes | My customer sent a picture. Two left shoes, both size 9.
TICKET: Count is off by 30 | I sent 1,240 and your list says 1,210. Can somebody count again?
TICKET: Box came crushed | Third time this month. Maybe a thicker box for the dishes?
TASK: Count the blue towels again
TASK: Order small boxes, 2,000
TASK: Find out whose pallets those are
TASK: Tape guns, two are broken
TASK: Bills go out on the 1st
TASK: Clear the door for the container
TASK: Call about the wet corners
PROJECT: Second packing table | So the big orders don't hold up the small ones.
PROJECT: A shelf only for returns | Look at it, take a picture, put it back or throw it out, the same day.
REVIEW: 5 | I went on vacation, and 340 orders went out without me.
REVIEW: 5 | They told me I'm running out before I knew it myself.
REVIEW: 4 | Fast and clean. The first count took two days longer.
REVIEW: 5 | I have a dining room again. We ate on it.
REVIEW: 2 | Twice a wrong size in one month. They paid for it, but my customer was angry.
KNOW: Until when does an order go out today? | What comes in before 2 leaves the same day. After that, the next morning.
KNOW: What does an order cost? | $4 for packing with the box. Postage is what it is, we add nothing.
KNOW: How many orders do I need? | From 100 a month. Under that you only pay the pallet place.
KNOW: What happens with returns? | We open them, take a picture for $2, and put the good ones back the same day.
KNOW: How do you know my orders? | They come over from your store by themselves. It takes us two days to set up.
GAP: Do you keep things cold?
GAP: Can my customers pick up from you?
RULE: How to send it in | moves to Signed | Hi {first}, before your goods come: please write the name and the count on every carton, on two sides.
RULE: It lands tomorrow | 1 day before Lands here | Hi {first}, your shipment should land here tomorrow. Send me the list, so we know what to count.
RULE: First day | moves to Ships with us | Hi {first}, your first orders went out today. From now on you see every number the same evening.
TEAM: Customers and bills | in
TEAM: Packing line | in
TEAM: Dock and forklift | in
STATUS: 2 o'clock. 418 boxes, one truck, and one lonely sock on the floor.
STATUS: Eleven pallet places free from Monday. Whoever's garage is full, come and look.
STATUS: This box was dropped from this height. The dish is fine. That's why we use the thick one.
FORM: What do you sell? | Clothing; Things for the home; Toys; Things that break; Something else
SNIPPET: Same day | Hi {first}, orders until 2 leave the same day. You get the number to follow it by evening.
SNIPPET: Write on two sides | Please write your name and the count on every carton, on two sides. Then we find it also from behind.
FIRM: Online store | 600 orders a month, packed and shipped
FIRM: Importer | Containers, unloaded and counted
NEWS: Before the season | Hi {first}, in six weeks everybody orders at once. Look at your numbers now, and tell me what's coming in.
NEWS: What doesn't move | Hi {first}, I made a list of what hasn't moved for 90 days. Should we send it back, sell it as a lot, or give it away?
CAREFUL: Kleegr doesn't run the shelves or the scanner, and doesn't see a truck on a map. It keeps who sent what, what's missing, and what the customer was told.
HEARS: fulfillment, warehouse, warehousing, pick and pack, fulfillment center, pack and ship for others, ship orders for others, store and ship, order fulfillment | pallets, shipping, containers
`;
