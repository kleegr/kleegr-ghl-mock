export default `
KIND: order
TRADE: Flower shop | Makes flowers for tables, simchas and offices, and brings them to the door
NAME: Long Stem
WORK: Arrangement | Arrangements
STEP: Asked; Colors picked; Knows the price; In the book; On the table; Delivered; Sent chocolate
WAITS: Knows the price | In the book
PRICE: Vase for the table | 65 | 20 | What's fresh today, we choose
PRICE: Two dozen roses, wrapped | 78 | 15
PRICE: Centerpiece for a hall, each | 85 | 30 | From eight tables
PRICE: Lobby flowers, every week | 120 | 45 | Fresh every Monday, old ones go with us
PRICE: White orchid in a pot | 70 | 10
EXTRA: Glass vase to keep | 18
EXTRA: Delivery in town | 15
QUIET: flowers for ten tables | 850 | 24 | Hi {first}, ten tables in white and green: is your date still on? | We only picked the color of the gowns last night! White it is. Yes! | They were waiting for the color of the gowns.
OWES: centerpieces for a sheva brochos | 340 | 19 | Just paid it. The flowers held up longer than the leftovers!
CLAIM: a centerpiece with peonies | 140 | I ordered peonies, and these are roses! Did anybody ask me? | What isn't in season, we change for the closest in that color. | True, it's on the paper. And everybody asked where they're from!
CALL: Hi, I need flowers at my mother in law's door before noon. Is that still possible? | Flowers before noon
LIST: Flowers going out | Bouquet
COLUMN: Goes out | date
COLUMN: Card says | text
COLUMN: How it goes | choice | Van/Pick up/Hall
COLUMN: Price | money
STANDS: In the book/Waits for flowers/On the table/In the van/Delivered
ROW: White orchid in a pot | 0 | Thank you for the whole week | Van | 85 | In the van
ROW: Round vase, pink roses | 0 | It's a girl! | Van | 80 | On the table
ROW: Lobby flowers in blue | -1 | No card | Van | 120 | Waits for flowers
ROW: Kallah bouquet, all white | 2 | No card | Hall | 220 | In the book
ROW: Six low centerpieces | 2 | No card | Hall | 510 | Waits for flowers
ROW: Tall vase, green and white | 0 | Mazel tov, from all of us at work | Pick up | 110 | On the table
ROW: Two dozen red tulips | 1 | No name on the card! | Van | 58 | In the book
ROW: Flower crown for a girl | 5 | Size of her head: 20 inches | Pick up | 45 | In the book
ROW: Fruit basket with flowers | -2 | Good luck in the new house | Van | 95 | Delivered
ACT: In the book | Flowers ordered | Waits for flowers | Hi {first}, I ordered the stems for your {what}. What should the card say? | Only "Mazel tov". No, wait, also our name
ACT: Waits for flowers | They're here, fresh | On the table | Hi {first}, the flowers came in from the market. I'm making your {what} now. | Send me a picture, please!
ACT: On the table | Into the van | In the van | Hi {first}, here goes your {what}, with the card in it. Is somebody at home to take it? | The neighbor on the left takes it
ACT: In the van | It's there | Delivered | Hi {first}, your {what}: handed over at the door ten minutes ago, with your card on top. | Good! Now I wait for the phone call
MESS: Did my mother in law get the flowers? She didn't say anything! | 1 | Forty roses on the table, and the driver doesn't pick up.
PAPER: Order for flowers | We hold your date when a third is paid. What isn't in season, we change for the closest in that color. Vases come back in three days or cost $18.
HELLO: Is it for today, or for a simcha later on?
ASKS: Hi, what can you make for $60 that looks like more?
JOB: flowers for a l'chaim | 260 | 1
JOB: something for a new neighbor | 55 | 1
JOB: the lobby of an office | 480 | 1
JOB: twelve tables, fall colors | 1020 | 2
JOB: an orchid for a teacher | 70 | 2
JOB: a chuppah in white | 1800 | 3
JOB: flowers for a new store | 180 | 3
JOB: centerpieces for a vort | 425 | 4
JOB: roses, one for every year | 98 | 5
JOB: a basket for a new mother | 85 | 6
JOB: peonies in January | 160 | 7
VISIT: Bring an orchid, third floor
VISIT: Bring ten centerpieces, hall
VISIT: Change the lobby flowers
VISIT: Pick up 14 vases
VISIT: Bring roses before noon
VISIT: Set up a chuppah
VISIT: Bring a basket, side door
CALENDAR: Deliveries
CALENDAR: Come and choose
CALENDAR: Flower market
CHAT: whatsapp | I got flowers and there's no name on the card. Who are they from? | Let me look in the book. The third floor, your whole office | Now I have to thank eleven people
CHAT: sms | How long do tulips hold? | Five days. Cold water, and not next to the fruit | They're next to the bananas. Moving them
CHAT: whatsapp | Can you make it look like more, but not cost more? | Yes. Fewer roses, more green, one big hydrangea. $65 | That's what I meant
CHAT: email | Our lobby needs fresh flowers every Monday. What does it cost a month? | $120 a week, and we take the old ones back. The first week is on us | Please start in January
CHAT: webchat | Are you still taking orders for tomorrow morning?
CHAT: whatsapp | Is this blue in real life also this blue?
CHAT: instagram | How much is the one with the lemons in the vase?
TICKET: Roses hang their heads | They looked beautiful in the evening, and this morning half of them look at the floor.
TICKET: Went to the wrong house | My neighbor thanked me for the flowers. They weren't for my neighbor.
TICKET: Name spelled wrong | The card has my name with an E. I've been an A for thirty years.
TASK: Order white roses, forty more
TASK: Ask what the card should say
TASK: Get 14 vases back from the hall
TASK: Clean the buckets
TASK: Ribbon in burgundy, last roll
TASK: Fix the cold room door
TASK: Pictures of the tall ones
PROJECT: Every week in every lobby | Ten offices on Monday, one round, and the old vases come back.
PROJECT: Yom Tov book | Who gets what every year, so we call before they do.
REVIEW: 5 | I said sixty dollars and a difficult aunt. She called to thank me.
REVIEW: 5 | They sent me a picture before it went out. It looked better than the picture.
REVIEW: 4 | Beautiful centerpieces. A little too tall, we talked around them all night.
REVIEW: 5 | The driver waited until the neighbor came home. Who does that?
REVIEW: 2 | Lovely flowers, but nobody told me they changed the lilies.
KNOW: Until when can I order for the same day? | Until 11 in the morning, and it's there by 2.
KNOW: How much is a vase for the table? | From $65. Tell us the color of the tablecloth.
KNOW: Do you deliver? | In town $15. If nobody's home, we ask the neighbor and write you.
KNOW: Do you do halls? | Yes, from eight tables, $85 a table. A third holds your date.
KNOW: How do they stay fresh longer? | Cut the stems on day two, new water every day, never next to fruit.
GAP: Can you dry my bouquet and put it in a frame?
GAP: Do you teach how to make a centerpiece?
RULE: What does the card say? | 1 day before Goes out | Hi {first}, your flowers go out tomorrow. Read the card one more time: is the name on it?
RULE: Date is yours | moves to In the book | Hi {first}, your date is in the book. The last change in colors is a week before, then I go to the market.
RULE: Same time next year | moves to Delivered | Hi {first}, thank you! Should I write you a week before, next year? Then you're the one who remembered.
TEAM: Counter and phones | in
TEAM: Flower table | in
TEAM: Van | out
STATUS: 5 AM at the flower market. These yellow ones made me stop. Who gets them?
STATUS: Forgot somebody? Until 11 you can still be the one who remembered.
STATUS: Twenty roses, one lemon, no fruit was hurt. $75.
FORM: What is it for? | A simcha; A thank you; A new baby; My own table; An office
SNIPPET: What the card says | Hi {first}, please write me what the card should say, and your name on it. Else they call me to ask who it was.
SNIPPET: Nobody's home | We rang and nobody's home. Can it stay with a neighbor? In this cold not at the door.
FIRM: Office | Fresh flowers in the lobby, every week
FIRM: Hall | Centerpieces when they don't bring their own
NEWS: Before Yom Tov | Hi {first}, the Yom Tov book is open. Same as last year for your table and your mother in law? One word, and it's done.
NEWS: Tulips are here | Hi {first}, the first tulips came in this morning, $29 a dozen. Should I keep some for your table?
CAREFUL: Kleegr doesn't see the van and doesn't know what the market has tomorrow. It keeps who gets what, what the card says, and who heard that it arrived.
HEARS: flower shop, flowers, florist, flower arrangements, floral, bouquets, sell flowers | centerpieces, roses, plants
`;
