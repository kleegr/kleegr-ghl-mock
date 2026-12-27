export default `
KIND: order
TRADE: Platters and gift baskets | Makes platters and baskets for a simcha, a visit or a thank you
NAME: Sweet Corner Platters
WORK: Platter | Platters
STEP: Asked; Picked a size; Price is out; Ordered; Wrapped; Delivered and paid; Made it at home
WAITS: Price is out | Ordered
PRICE: Nut and candy platter, medium | 75 | 20 | For about fifteen people
PRICE: Fruit platter, big | 120 | 40 | Cut the same morning
PRICE: Basket for a new baby | 95 | 25 | With a ribbon and a card
PRICE: Baskets for a company, sixty | 3900 | 240 | Everybody the same, each with a name
PRICE: Small bags for a kids' party, each | 4 | 2
EXTRA: Card, written by hand | 5
EXTRA: Glass tray they keep | 30
QUIET: sixty baskets for an office | 3900 | 17 | Hi {first}, your sixty baskets: should I keep the good chocolate for you? | I was waiting for the list with the names. I have it now. Yes! | They were waiting for the list with the names.
OWES: platters for a bank's open house | 860 | 25 | Just paid it. It went around the office with the last chocolate!
CLAIM: a glass tray that didn't come back | 30 | Thirty dollars for a tray? It was a present! | The big platters stand on our tray. It comes back, or it's $30. | It's under my mother's challah. Ok, I'll keep it.
CALL: I need something nice for a new baby, delivered today. What do you have for about eighty dollars? | A basket for a new baby
LIST: Platters to make | Platter
COLUMN: Has to be there | date
COLUMN: Says on the card | text
COLUMN: Goes how | choice | Delivery/Pick up/Two stops
COLUMN: Price | money
STANDS: Card is missing/To make/On the table/Wrapped/They have it
ROW: The big fruit one | 0 | Mazel tov to all | Delivery | 120 | On the table
ROW: The baby basket, blue | 0 | From the whole class | Delivery | 95 | To make
ROW: The three for one hall | 1 | No card | Two stops | 390 | To make
ROW: The nuts without peanuts | 0 | Thank you for everything | Pick up | 75 | Wrapped
ROW: The office baskets, sixty | 4 | A name on each | Two stops | 3900 | Card is missing
ROW: The one for a teacher | 1 | From her girls | Pick up | 60 | To make
ROW: The chocolate tower | -1 | They didn't say | Delivery | 185 | Card is missing
ROW: The bags for a birthday | 2 | Happy 6 | Pick up | 112 | To make
ROW: The tray for new neighbors | -3 | Welcome to the block | Delivery | 75 | They have it
ACT: Card is missing | Got the words | To make | Hi {first}, thanks, I have the words for {what}. We make it today, and it looks like the picture. | Please spell it with a C!
ACT: To make | On the table now | On the table | Hi {first}, we're filling {what} right now. Last call for a bigger bow. | Bigger bow. Always
ACT: On the table | Wrapped and pretty | Wrapped | Hi {first}, {what} is wrapped. Here's how it looks, before it goes out. | Now I want one too!
ACT: Wrapped | It's delivered | They have it | Hi {first}, {what} is there. A lady with flour on her hands took it and smiled. | That's my sister in law! Thank you
MESS: The party starts at 7 and nothing is here yet! | 1 | You're wearing gloves and holding half a pineapple.
PAPER: Order slip | Orders for the same day until 1. The glass tray comes back in two weeks, or it's $30. Fruit we cut the same morning, so it can't be cancelled that day.
HELLO: What's the occasion, and for which day?
ASKS: Hi, what do you send somebody who has everything?
JOB: a platter for a vort | 120 | 1
JOB: something for a new baby | 95 | 1
JOB: forty small bags, no nuts | 160 | 1
JOB: a thank you for a doctor | 75 | 2
JOB: fruit for eighty people | 480 | 2
JOB: baskets for sixty workers | 3900 | 3
JOB: a table full of chocolate | 850 | 3
JOB: three trays for a hall | 390 | 4
JOB: a basket for a new neighbor | 75 | 5
JOB: trays for a bank | 860 | 6
JOB: a basket for a school raffle | 140 | 7
VISIT: Pick up the chocolate table
VISIT: Taste and choose, sixty baskets
VISIT: Bring three trays to a hall
VISIT: Set up a candy table
VISIT: Pick up a glass tray
VISIT: Choose ribbons
VISIT: Morning round, four stops
CALENDAR: Deliveries
CALENDAR: Pick up
CALENDAR: Come and choose
CHAT: whatsapp | My wife had a boy! Send her something, quick | Mazel tov! Basket in blue, $95, there by 3. What goes on the card? | Write: you're the queen
CHAT: sms | How big is a medium? | For about fifteen people, or five from my family | Then I need two
CHAT: email | We need sixty baskets for our people, each with a name | $65 each, $3,900 all together. Send me the names, and it takes four days | The list is attached
CHAT: whatsapp | No nuts please, one child can't have them | We make it at the other table, and it says so on top | Thank you for thinking
CHAT: sms | Can you put the bow in gold?
CHAT: instagram | That tower! How much?
CHAT: webchat | Do you deliver to a hospital in the city?
TICKET: Wrong card | My aunt got a card that says happy 6. She's 71.
TICKET: Fruit was soft | The strawberries on one side were soft. The rest was beautiful.
TICKET: It came after the party | The party was at 7 and the tray came at 8:30.
TASK: Order dried mango, two boxes
TASK: Ask for the words, two cards
TASK: Ribbon, gold and white
TASK: Call about four glass trays
TASK: Cut fruit from 6 on
TASK: Print sixty names
TASK: Clean table, no nuts on it
PROJECT: One page with pictures | Twelve platters with a price, so nobody has to ask what a medium is.
PROJECT: A second fridge | So the fruit has its own place before a big day.
REVIEW: 5 | I said something nice, not too much. It was exactly that.
REVIEW: 5 | She called me crying from happiness. From a fruit tray!
REVIEW: 4 | Beautiful and fresh. The bow was bigger than the baby.
REVIEW: 5 | Sixty baskets, sixty names, not one wrong.
REVIEW: 2 | Pretty tray, but it came when the guests were leaving.
KNOW: How late can I order for today? | Until 1. After that ask, sometimes one stands ready.
KNOW: What size do I need? | Small for 8, medium for 15, big for 30 people.
KNOW: Do you have something without nuts? | Yes, we make it at another table, and it says so on top.
KNOW: What does delivery cost? | $10 in town, $18 further out. From $200 it's $0.
KNOW: How long does a platter stay good? | Fruit one day, in the fridge two. Nuts and candy about two weeks.
GAP: Can you put money into the basket for us?
GAP: Do you make something without sugar?
RULE: What goes on the card? | moves to Picked a size | Hi {first}, what should it say on the card? And from whom?
RULE: Tomorrow is the day | 1 day before Has to be there | Hi {first}, tomorrow it goes out. Is somebody home, and is the address still right?
RULE: The tray wants to come home | moves to Delivered and paid | Hi {first}, I hope they liked it! If there's a glass tray, bring it by in the next two weeks.
TEAM: Orders and cards | in
TEAM: Fills and wraps | in
TEAM: Drives them out | out
STATUS: 6 in the morning, eleven pineapples. Somebody has a simcha today.
STATUS: This one is for a man who said "nothing big". His wife called after him.
STATUS: Four glass trays of ours are still at somebody's house. No questions asked.
FORM: What's the occasion? | New baby; A simcha; Thank you; For my workers; Kids' party
SNIPPET: Three things | Hi {first}, I need three things: for how many people, which day, and what goes on the card.
SNIPPET: Sizes | Small is for 8 people, $45. Medium for 15, $75. Big for 30, $120.
FIRM: Office | Sixty baskets, a name on each
FIRM: Wedding hall | Trays for the first table
NEWS: Say thank you | Hi {first}, whom do you want to thank this year? The teacher, the driver, the lady at the bank? Tell me names, I do the rest.
NEWS: For your workers | Hi {first}, baskets for your people have to be ordered two weeks before the holidays. How many are you this year?
CAREFUL: Kleegr doesn't promise that something has no nuts in it, the kitchen says that. It keeps the words for the card, the address and the hour.
HEARS: platters, fruit platters, candy platters, nut platters, gift baskets, candy store, nuts and candy, candy and nuts, fruit baskets, edible arrangements, chocolate store, nut store | candy, chocolate, nuts, baskets
`;
