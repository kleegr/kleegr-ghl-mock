export default `
KIND: order
TRADE: Dry cleaner and laundry | Cleans suits, dresses and shirts, and does laundry by the pound
NAME: Fresh Press Cleaners
WORK: Ticket | Tickets
STEP: On the counter; Checked and tagged; Price is out; In the machine; On the rail; Picked up; Washes at home
WAITS: Price is out | In the machine
PRICE: Suit, two pieces | 24 | 10 | Buttons checked, pockets emptied
PRICE: Shirt, washed and pressed | 4 | 5 | Boxed or on a hanger
PRICE: Laundry, up to 15 pounds | 32 | 15 | Folded, back the next day
PRICE: Forty tablecloths for a hall | 480 | 60 | Picked up and brought back
PRICE: Dress with beads or pleats | 42 | 15 | We look at it first
EXTRA: Same day | 10
EXTRA: Sew on a button | 3
QUIET: a wedding gown, cleaned and boxed | 260 | 30 | Hi {first}, is your gown still hanging on the door? Should we clean and box it? | We had no closet for the box! Now we moved. Yes, please. | They had no closet to put the box in.
OWES: forty tablecloths for a hall | 480 | 19 | Just paid it. Three weddings this week, I live in my car!
CLAIM: a dress with beads | 42 | $42 for one dress? The sign in the window says $24! | Beads, lace and pleats are done by hand, $42 a dress. | I asked my wife. She says you're right. Paying.
CALL: My son spilled grape juice on his suit, the bar mitzvah is this week. Can you help? | Juice on a suit
LIST: Open tickets | Ticket
COLUMN: Promised for | date
COLUMN: Good to know | text
COLUMN: Rail | choice | Front/Middle/Back/Boxes
COLUMN: Price | money
STANDS: Not tagged yet/A stubborn spot/At the press/Hangs in front/Picked up
ROW: The black suit | 0 | Size 42, chasuna tonight | Middle | 24 | At the press
ROW: The white tablecloth | -2 | Grape juice, still a little purple | Back | 18 | A stubborn spot
ROW: The navy pleated dress | 1 | Pleats by hand | Front | 42 | At the press
ROW: The bag of laundry | 0 | 14 pounds, no softener | Boxes | 32 | Hangs in front
ROW: The camel coat | 2 | Coffee on the left sleeve | Back | 38 | A stubborn spot
ROW: The stack of shirts | 1 | Ten, light starch, on hangers | Front | 40 | Not tagged yet
ROW: The long black coat | 3 | One button is hanging | Middle | 34 | Not tagged yet
ROW: The gray winter coat | 4 | Fur collar, by hand | Middle | 45 | At the press
ROW: The three-piece suit | -3 | The vest hangs inside | Front | 31 | Picked up
ACT: Not tagged yet | Pockets are empty | At the press | Hi {first}, {what} is tagged. In the pocket we found $20 and half a cookie. | Keep the cookie
ACT: A stubborn spot | The spot is out | At the press | Hi {first}, the spot on {what} came out! I'm curious, what was it? | Soy sauce. And nobody needs to know
ACT: At the press | Pressed, up front | Hangs in front | Hi {first}, {what} is pressed and hangs right in front. No ticket? Just say your name. | Great, I'm already double parked outside
ACT: Hangs in front | Picked up | Picked up | Hi {first}, thank you! Take the plastic off at home, it needs to breathe. | So do I. Thank you!
MESS: Is my husband's black suit ready? The chasuna is tonight, I lost the ticket | 1 | You stand in front of two hundred black suits.
PAPER: Drop-off ticket | A spot we can't promise, we say so before. What isn't picked up in 60 days goes to a gemach.
HELLO: Did you bring it in already, or do you want to know a price?
ASKS: Hi, can you get candle wax out of a tablecloth? It's from my grandmother
JOB: a gown, long train | 290 | 1
JOB: curtains from four rooms | 240 | 1
JOB: laundry, every week | 128 | 1
JOB: wax on a tablecloth | 28 | 2
JOB: a suit, shiny knee | 24 | 2
JOB: napkins for a restaurant | 340 | 3
JOB: two gowns for one sister | 430 | 3
JOB: tablecloths for sheva brochos | 144 | 4
JOB: a comforter with a mark | 45 | 5
JOB: six suits after a wedding | 144 | 6
JOB: ten shirts, wants $2 each | 40 | 7
VISIT: Bring in the gown
VISIT: Pick up six suits
VISIT: Look at a spot together
VISIT: Curtains, take them down
VISIT: Hall linens, count them
VISIT: Bar mitzvah suits, pick up
VISIT: Gown, close the box
CALENDAR: Bring it in
CALENDAR: Pickup and delivery
CALENDAR: Gowns
CHAT: whatsapp | Is it bad if I tried soda and salt first? | Only if you rubbed it. Did you rub it? | I rubbed it
CHAT: sms | Can I have it by tomorrow noon? | Yes, if it's here before 10 today. Same day is $10 more | Running out the door
CHAT: whatsapp | Did I leave my glasses in the pocket? | Yes! And a wedding check. It's all in an envelope | The check! My wife was looking for that all summer
CHAT: email | We need forty tablecloths a week, picked up and brought back. What does it cost? | $480 a week. We count them in and out | Good, let's try one month
CHAT: webchat | Do you clean hats too? Somebody sat on mine
CHAT: whatsapp | My shirt has buttons from three different shirts now
CHAT: sms | Is the shop with the green sign you, or the one next to it?
TICKET: This isn't my jacket | It fits, but it isn't mine. Mine has a tear in the lining. Who's wearing it?
TICKET: The spot is still there | In the store it looked clean. In the sun I see it again. Can you try once more?
TICKET: Pants missing | I got a jacket on the hanger and no pants. I need both, as you can imagine.
TASK: Call who's over 60 days
TASK: Filter for machine two
TASK: Order hangers, five boxes
TASK: Sew buttons, box on the shelf
TASK: Count the hall's napkins again
TASK: Belt on the shirt press squeaks
TASK: Find the pants for ticket 418
PROJECT: Pickup from the door | They hang it out in the evening, two days later it's back. First only in three streets.
PROJECT: Rail by number | So also the new one at the counter finds a black suit in ten seconds.
REVIEW: 5 | Grape juice, two days old, on a white dress. I don't ask how they did it.
REVIEW: 5 | I lost the ticket again. They only laughed and brought me the suit.
REVIEW: 4 | Shirts are perfect. My husband now thinks that I iron like that.
REVIEW: 5 | They found $300 in a pocket and called me. Where do you still get that?
REVIEW: 2 | Good cleaning, but I drove there twice and it still wasn't on the rail.
KNOW: How long does it take? | Two days. In before 10, same day is $10 more.
KNOW: How much is a suit? | $24, two pieces. A shirt is $4, laundry $32 for up to 15 pounds.
KNOW: I lost my ticket. What now? | No problem. Your name and phone number are enough.
KNOW: Can you clean a wedding gown? | Yes, $260 with the box, and $30 more for a long train. It takes three weeks.
KNOW: How long do you keep it? | 60 days. We write you three times before it goes to a gemach.
GAP: Do you shorten pants too?
GAP: Can you clean a rug?
RULE: It hangs here | 1 day after Promised for | Hi {first}, it's clean, it's pressed, and it takes up my best hanger. When do you come?
RULE: Check the pockets | moves to In the machine | Hi {first}, it goes in today. If you miss a check, a ring or glasses, write me right now.
RULE: After the simcha | moves to Picked up | Hi {first}, thank you! After the party bring the spots the same day. Fresh is easy, old is a story.
TEAM: Counter | in
TEAM: Spots and pressing | in
TEAM: Van | out
STATUS: Found in pockets this week: $46, three pacifiers and a speech for a sheva brochos.
STATUS: Don't rub it. Whatever it is, don't rub it. Bring it.
STATUS: Coats today for $28. Next week the line starts at the door.
FORM: What do you have for us? | Suit or dress; Shirts; Laundry by the pound; A gown; Linens for a business
SNIPPET: Don't rub it | Hi {first}, dab it with cold water, don't rub, no soap. Then bring it, today is better than tomorrow.
SNIPPET: Lost ticket | No problem! Your name is enough. Which day did you bring it, about?
FIRM: Hall | Forty tablecloths, every week
FIRM: Restaurant | Aprons and napkins, twice a week
NEWS: Before Yom Tov | Hi {first}, the week before Yom Tov the rail is full to the door. Bring suits and tablecloths now, and you just walk in.
NEWS: Winter coats | Hi {first}, your coat did a lot this winter. $28, cleaned and with every button. Bring two, and the scarf is free.
CAREFUL: Kleegr doesn't know if a spot comes out. It knows whose ticket it is, where it hangs and what we told them. Never promise a spot.
HEARS: dry cleaner, dry cleaners, dry cleaning, laundromat, wash and fold, laundry service, laundry business, cleaners and laundry, press shirts, tablecloth cleaning | laundry, clean suits, shirts and suits
`;
