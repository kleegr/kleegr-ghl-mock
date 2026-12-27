export default `
KIND: events
TRADE: Catering and platters | Cooks for a simcha, a kiddush or an office, and serves it
NAME: The Second Helping
WORK: Party | Parties
STEP: New simcha; Menu is out; Price is out; Date is taken; In the kitchen; Served and paid; The aunt cooks
WAITS: Price is out | Date is taken
PRICE: Sheva brochos, 30 people | 1350 | 180 | Three courses, two waiters, set up and cleaned up
PRICE: Bar mitzvah, 120 people | 8400 | 300 | Smorgasbord, soup, main, dessert
PRICE: Kiddush for 80 people | 1160 | 60 | Platters, cholent and kugel in warm boxes
PRICE: Office lunch, 25 people | 625 | 45 | Hot, on the table by 12:30
PRICE: Tasting for two | 75 | 60 | Comes off the bill
EXTRA: One more waiter | 185
EXTRA: Carving station | 450
QUIET: a bar mitzvah for 140 people | 9800 | 23 | Hi {first}, I'm still holding your date. Do you want to come and taste first? | At home we're still fighting about chicken or beef. A tasting, yes please! | They were still fighting about chicken or beef.
OWES: a kiddush for 80 people | 1160 | 26 | Just paid it. Everybody talks about the kugel, nobody talked about the bill.
CLAIM: fourteen more plates | 672 | I said 120 people. Why am I paying for 134? | Every plate over the last count you wrote us is $48. | You're right. That was the table from Montreal.
CALL: We're making a sheva brochos on Tuesday for thirty people. Is that too late to ask? | Sheva brochos this week
LIST: Parties in the book | Party
COLUMN: Next thing due | date
COLUMN: Still missing | choice | Menu/Last count/Hall key/Nothing
COLUMN: Plates | number
COLUMN: Price | money
STANDS: We write the menu/Waits for the count/In the kitchen/On the truck/Served
ROW: Sheva brochos in the basement | 0 | Last count | 45 | 2025 | Waits for the count
ROW: Bar mitzvah in the shul | -2 | Menu | 140 | 9800 | We write the menu
ROW: Bris breakfast at 8 | 1 | Last count | 60 | 1380 | Waits for the count
ROW: Office lunch for 25 | 0 | Nothing | 25 | 625 | On the truck
ROW: Yeshiva dinner for 300 | 4 | Hall key | 300 | 15600 | In the kitchen
ROW: Vort with a fish table | 5 | Last count | 90 | 3150 | Waits for the count
ROW: Chasuna in the big hall | 12 | Menu | 380 | 36100 | We write the menu
ROW: Dairy buffet for an upsherin | 2 | Nothing | 50 | 1450 | In the kitchen
ROW: Kiddush platters for 80 | -3 | Nothing | 80 | 1160 | Served
ACT: We write the menu | Menu is out | Waits for the count | Hi {first}, the menu for your {what} is written. Change what you want, only the count can wait. | No liver. My father in law will fight me
ACT: Waits for the count | New count is in | In the kitchen | Hi {first}, I have the new count for your {what}. That's the last one, now we cook. | You saved me! I'm not inviting anybody else
ACT: In the kitchen | It left the kitchen | On the truck | Hi {first}, the food for your {what} is on the truck. Please have one empty table for us. | It smells through the phone
ACT: On the truck | Everybody ate | Served | Hi {first}, your {what} is over, all packed. The leftovers are in your fridge, with names on them. | Thank you, we have lunch for a week
MESS: We're 15 more tonight. My son brought half of his yeshiva. Too late? | 1 | You stand over two hundred schnitzels and count them again.
PAPER: Party agreement | A third of the price holds your date. The last count is 5 days before, and every plate over it is $48. Cancel 30 days before, and it moves to another date.
HELLO: What are you making, and for how many people?
ASKS: Hi, how much is it a person for a bar mitzvah? About 120 people
JOB: a sheva brochos on Tuesday | 1350 | 1
JOB: a bar mitzvah in June | 8400 | 1
JOB: lunch for an office, weekly | 625 | 1
JOB: a vort for 100 | 3500 | 2
JOB: a siyum, hot buffet | 1900 | 2
JOB: a yeshiva dinner, 300 plates | 15600 | 3
JOB: a bas mitzvah, dairy | 2400 | 3
JOB: a chasuna for 380 | 36100 | 4
JOB: a bris for sixty | 1380 | 5
JOB: an upsherin buffet | 1450 | 6
JOB: sheva brochos at home | 1125 | 7
VISIT: Tasting, chicken and beef
VISIT: Go over the menu
VISIT: Look at the hall kitchen
VISIT: Set up a sheva brochos
VISIT: Bring lunch for 25
VISIT: Last count and table plan
VISIT: Pick up the warm boxes
CALENDAR: Parties
CALENDAR: Tastings
CALENDAR: Kitchen
CHAT: whatsapp | One boy has a nut allergy. What do we do? | He gets his own plate, wrapped, with his name on it. No charge | His mother says thank you
CHAT: sms | Can you make it a little less than $45 a person? | Without the soup it's $39. Nobody leaves hungry | Soup is what my mother comes for. Leave it
CHAT: whatsapp | How many waiters do I need for 60 people? | Three. With two you'll be carrying plates yourself | Then three
CHAT: email | Our office wants lunch for 25 people every Tuesday. Can you send some menus? | Four menus are attached, $25 a person, on the table by 12:30 | The second one looks very good
CHAT: whatsapp | Can you do the potato kugel like my grandmother, burned on top?
CHAT: sms | The hall says you have to be out by midnight. Did they tell you?
CHAT: instagram | What is that pink dessert in the little glass? I need it
TICKET: Soup came out cold | Two tables in the back got cold soup. The front was fine, but my in-laws sat in the back.
TICKET: Warm box still here | One of your big warm boxes is standing in my kitchen. When do you pick it up?
TICKET: Bill for a waiter | It says four waiters. I only saw three, or was one in the kitchen?
TASK: Order chicken for two parties
TASK: Ask the hall for the kitchen key
TASK: Find a waiter for tonight
TASK: Get back the three warm boxes
TASK: Write menus for the yeshiva dinner
TASK: Sharpen the carving knives
TASK: Count the serving spoons
PROJECT: Four fixed menus | So people choose one, and don't write a new one every time.
PROJECT: A second oven | Two parties on one Sunday, and one oven.
REVIEW: 5 | Three hundred people, and the last table got it as hot as the first.
REVIEW: 5 | We were twenty people more than we said. Nobody noticed, and nobody went home hungry.
REVIEW: 4 | The food was excellent. The dessert came when half of the people were dancing.
REVIEW: 5 | My mother in law asked for the recipe. She never asks anybody for anything.
REVIEW: 2 | Very good food, but I texted my count three times and still got called about it.
KNOW: What does it cost a person? | Sheva brochos from $45, a bar mitzvah from $70, a chasuna from $95. Waiters are in it.
KNOW: Until when can I change the count? | Until 5 days before. After that every plate more is $48.
KNOW: Can I taste it first? | Yes, $75 for two, and it comes off your bill.
KNOW: Do you bring plates and tablecloths? | Yes. Nice plastic is in the price, china is $6 more a person.
KNOW: What about the leftovers? | We pack them for you in pans. That's in the price.
GAP: Can you cook in my own kitchen?
GAP: Do you do a barbecue in the backyard?
RULE: The count is due | 1 day before Next thing due | Hi {first}, by tomorrow I need your last count. How many people are coming, with children?
RULE: Date is taken | moves to Date is taken | Hi {first}, mazel tov, the date is yours. Next we choose the menu, and you come and taste.
RULE: Leftovers | moves to Served and paid | Hi {first}, thank you! Did you find the kugel in the bottom of the fridge? Tell us how it was.
TEAM: Office | in
TEAM: Head waiter | out
TEAM: Kitchen | in
STATUS: 4 in the morning: 300 rolls for a yeshiva dinner. The first one is always for the baker.
STATUS: One Sunday in March is still free. Who's making a bar mitzvah?
STATUS: New on the fish table: salmon with honey and mustard. It was empty in ten minutes.
FORM: What are you making? | Sheva brochos; Bar mitzvah; Kiddush; Chasuna; Something for the office
SNIPPET: What I need from you | Hi {first}, I need three things: the date, where it is, and about how many people. The menu comes after.
SNIPPET: Children on the count | Up to age 10 it's half a plate and half the price. In a stroller they eat for free.
FIRM: Office | Lunch for 25, every week
FIRM: Yeshiva | The dinner, 300 plates
NEWS: Sheva brochos week | Hi {first}, making a sheva brochos this season? Thirty people, three courses, two waiters, $1,350. You sit down with everybody else.
NEWS: Purim seudah to go | Hi {first}, this Purim don't stand in the kitchen. Seudah for twelve in warm pans, $420. Tell us until a week before.
CAREFUL: Kleegr doesn't cook and doesn't know what's in a pot. It keeps the date, the menu, the last count and who said it.
HEARS: catering, caterer, cater for, cater parties, I cater, sheva brochos catering, kiddush platters, food for weddings, food for simchas, cook for parties | weddings and bar mitzvahs, platters
`;
