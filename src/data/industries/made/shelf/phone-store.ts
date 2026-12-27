export default `
KIND: shop
TRADE: Cell phone store | Sells phones, covers and chargers, and sets the new phone up before you leave
NAME: Ring Ring Phones
WORK: Order | Orders
STEP: Asked; Knows the price; Picked one; Ordered; It's here; Picked up; Bought it somewhere else
WAITS: Knows the price | Ordered
PRICE: Flip phone, only calls and texts | 89 | 15 | Set up and charged
PRICE: Smartphone, new | 640 | 30
PRICE: Smartphone, used and tested | 240 | 20 | Good for 90 days
PRICE: Cover that survives a fall | 28 | 5
PRICE: Everything moved to the new one | 40 | 30 | Pictures, numbers and messages
EXTRA: Glass for the screen, put on | 15
EXTRA: Second charger, for the car | 22
QUIET: six flip phones for an office | 534 | 12 | Hi {first}, the six flip phones for your office: should I put them away for you? | Yes! We were still counting who loses his. Make it seven. | They were counting how many they need.
OWES: ten phones for the drivers | 890 | 16 | Paid just now, from phone number one. All ten ring!
CLAIM: a smartphone, used | 240 | It fell in the sink on day two. You said 90 days! | 90 days is for what breaks by itself. Water isn't in it, but drying it is free. | Fair. The sink wasn't your fault.
CALL: Hi, my phone gave up this morning. Do you have one like it, and do my numbers come over? | A new phone, today
LIST: Phones on order | Phone
COLUMN: Comes in | date
COLUMN: Goes with it | text
COLUMN: Color | choice | Black/Blue/White/Red
COLUMN: Price | money
STANDS: Looking for it/On the way/In the drawer/Set up/Picked up
ROW: Flip phone, big buttons | 0 | A charger for the car | Black | 89 | In the drawer
ROW: Smartphone, the big one | -2 | Cover and glass | Blue | 640 | On the way
ROW: Used phone, like new | 1 | Everything from the old one | White | 240 | In the drawer
ROW: Four flip phones, one family | 3 | Four different covers | Red | 356 | On the way
ROW: Phone for a bubby | 0 | The ring as loud as it goes | White | 89 | Set up
ROW: Covers, a box of 20 | 2 | Nothing | Black | 280 | On the way
ROW: Tablet for a waiting room | 5 | A stand that locks | Black | 310 | Looking for it
ROW: Smartphone with the good camera | 4 | A second battery | Blue | 780 | Looking for it
ROW: Ten phones for drivers | -1 | Ten car chargers | Black | 890 | Picked up
ACT: Looking for it | Found it | On the way | Hi {first}, I found it: {what}. {price}, and it's here in two days. Do you want it? | Yes please. I'm on my son's phone till then
ACT: On the way | It came in | In the drawer | Hi {first}, it's here: {what}. Your name is on the box. {price}. | I'm there in ten minutes
ACT: In the drawer | It's set up | Set up | Hi {first}, all your numbers and pictures are on it: {what}. | Also the ones from the wedding? You're the best
ACT: Set up | Picked up | Picked up | Hi {first}, enjoy it! The cover is on, so you can drop it once. | Only once? You don't know my kids
MESS: Did my phone come in? I'm writing from my wife's, so hurry | 2 | You have three covers in one hand and the register open.
PAPER: Store slip | Closed boxes come back for 14 days. Used phones are good for 90 days, but not after water or a fall.
HELLO: Is it a new phone, a used one, or something that goes with it?
ASKS: Hi, do you have a cover for my phone? It's the big one from last year.
JOB: a phone for a bar mitzvah boy | 89 | 1
JOB: a cover and a glass | 43 | 1
JOB: a used smartphone under 200 | 190 | 1
JOB: 20 covers for a school sale | 280 | 2
JOB: a phone the truck didn't kill yet | 89 | 2
JOB: five phones for an office | 445 | 3
JOB: a smartphone for a photographer | 780 | 3
JOB: a tablet for the counter | 310 | 4
JOB: two phones, one number | 160 | 5
JOB: a charger for every room | 88 | 6
JOB: a phone with real buttons | 89 | 7
VISIT: Move everything to a new phone
VISIT: Pick up the flip phones
VISIT: Choose a phone, father and son
VISIT: Put the glass on
VISIT: Pick up, ten for the drivers
VISIT: Look at used ones
VISIT: Tablet on the counter
CALENDAR: Pick up
CALENDAR: Set it up
CALENDAR: Offices
CHAT: whatsapp | Do you have it in blue? | One blue one left, $240, tested. Should I put it away for you? | Yes! I'm in the parking lot
CHAT: sms | How long does it take to move everything over? | Half an hour. Bring the old one, charged | It's at four percent. Like me
CHAT: whatsapp | My cover broke, but the phone is fine | Then it did its job. A new one is $28 | Give me two
CHAT: email | We need seven phones for our drivers, only calls. What's the price for all? | $89 each, $623 for seven, set up with your numbers. Thursday? | Thursday is good, and seven car chargers
CHAT: webchat | Do you still have flip phones with big buttons?
CHAT: whatsapp | Can I bring my old one and pay less for the new one?
CHAT: instagram | Is the red cover in your window for sale?
TICKET: Wrong cover | It closes over the camera. All my pictures are black, and very elegant.
TICKET: It doesn't charge in the car | At home it charges, in the car it only blinks. Is it the cable?
TICKET: Two numbers are missing | Everything came over, only my mother in law didn't. Can you look?
TASK: Order black covers, four left
TASK: Test the six used phones
TASK: Charge what's in the window
TASK: Call who's waiting for a blue one
TASK: Price for an office, 12 phones
TASK: Sort the cables, again
TASK: Count the glass for the screens
PROJECT: Used phones with a paper | Each one tested, with a sticker: battery, screen, sound. Nobody has to ask any more.
PROJECT: Offices in town | Who has phones for drivers, how old they are, and one price for all.
REVIEW: 5 | They moved 4,000 pictures over and didn't ask why I have so many of my dog.
REVIEW: 5 | I wanted the expensive one. They sold me the right one, for half.
REVIEW: 4 | Great store. Bring a charged phone, or you wait like me.
REVIEW: 5 | My father learned to text there. Now he doesn't stop.
REVIEW: 2 | They had it on Sunday, and on Monday it was sold. Nobody put my name on it.
KNOW: Do you move my pictures over? | Yes, $40, half an hour. Bring the old one charged.
KNOW: How long is a used phone good for? | 90 days for what breaks by itself. Not for water, and not for stairs.
KNOW: Can I bring it back? | 14 days if the box is closed. Covers too.
KNOW: Do you take my old phone? | If it still turns on, yes. We look at it and take it off the price.
KNOW: Do you have phones without internet? | Yes, from $89. Only calls, or calls and texts.
GAP: Can I pay for it a little every month?
GAP: Do you put a phone in a car?
RULE: It's here | moves to It's here | Hi {first}, it came in, and your name is on the box. Bring the old one, and I move everything over.
RULE: Tomorrow it comes | 1 day before Comes in | Hi {first}, your phone comes tomorrow. Should I keep a cover and a glass with it?
RULE: How's the new one? | moves to Picked up | Hi {first}, how's the new phone? If it rings too loud or not at all, come by, two minutes.
TEAM: Counter | in
TEAM: Setting up | in
TEAM: Offices | in
STATUS: Last blue one. I said the same on Tuesday, but today it's true.
STATUS: This cover was under a truck. The phone still rings. The truck is fine too.
STATUS: Flip phones are back, also the ones with the big buttons.
FORM: What do you need? | A new phone; A used one; A cover or glass; Phones for my office; Something else
SNIPPET: Before you come | Hi {first}, bring the old phone, charged, and the code to open it. Then everything comes over in half an hour.
SNIPPET: New or used | If you only call and write, a used one does it. If you take pictures all day, take the new one.
FIRM: Office with drivers | Ten phones and ten car chargers, one bill
FIRM: School | Phones for the office, covers for the sale
NEWS: New ones are in | Hi {first}, the new ones are here, in three colors. Yours is two years old: bring it, and we take it off the price.
NEWS: Before you go away | Hi {first}, going away? A charger for the car and a cover that survives the beach, $50 for both.
CAREFUL: Kleegr doesn't look into anybody's phone. It keeps who ordered which one, what's here, and who heard that it can be picked up.
HEARS: cell phones, cell phone store, cell phone shop, cell phone, phone store, phone shop, cellphone store, sell phones, sell cell phones, selling phones, sell cellphones, phones and covers, phone covers, phone cases, phone accessories | cell phones, covers, chargers
`;
