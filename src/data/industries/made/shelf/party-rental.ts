export default `
KIND: rent
TRADE: Party rental | Rents out tents, tables and chairs, brings them and picks them up again
NAME: Ten To A Table
WORK: Order | Orders
STEP: New request; Is it free?; Price is out; Date is held; Out; Back and paid; Borrowed from shul
WAITS: Price is out | Date is held
PRICE: Fifty chairs, seven round tables | 248 | 45 | White folding chairs, seats fifty
PRICE: Tent, 20 by 40 | 1150 | 180 | Seats eighty, put up and taken down
PRICE: Mechitza, ten panels | 180 | 30 | White, eight feet high
PRICE: Yearly dinner, 300 people | 2650 | 240 | Tables, padded chairs, tablecloths, set up
PRICE: Come and measure the yard | 0 | 30
EXTRA: Tent heater, gas included | 185
EXTRA: Coffee urn, 100 cups | 35
QUIET: a tent for 150 people | 2850 | 17 | Hi {first}, the big tent is still free that day. Should I hold it? | I wasn't sure it fits between the trees. Come measure, and then yes! | They didn't know if it fits in the yard.
OWES: 300 chairs for a school dinner | 995 | 31 | Just paid it. And you left two chairs here, come get them!
CLAIM: wax on four tablecloths | 72 | Seventy-two dollars for a little wax? It's a tablecloth, wash it! | Tablecloths that come back with wax or a burn cost $18 each. | Ok, I signed. I told them no candles on the tables!
CALL: I have sixty people on Sunday and only forty chairs. Can you bring me twenty more? | Twenty more chairs
LIST: Orders on the truck | Order
COLUMN: Truck goes | date
COLUMN: Where to | text
COLUMN: Pieces | number
COLUMN: Price | money
STANDS: Booked/Loaded/On the way/At the party/Back and counted
ROW: Tables for a sheva brochos | 0 | Basement, side steps | 57 | 248 | Loaded
ROW: Tent for a bar mitzvah | 1 | Backyard, soft grass | 91 | 1625 | Booked
ROW: Twenty round tables | -1 | School gym, second floor | 20 | 280 | At the party
ROW: Ten mechitza panels | 0 | Shul, back entrance | 10 | 180 | Loaded
ROW: 300 white chairs | 4 | Yeshiva dining room | 300 | 995 | Booked
ROW: Garden chairs and chuppah | 6 | Hall, terrace | 151 | 1290 | Booked
ROW: Four tent heaters | 0 | Driveway, next to the garage | 4 | 740 | On the way
ROW: High chairs and boosters | -2 | Fourth floor, no elevator | 12 | 96 | At the party
ROW: White tablecloths for a vort | -4 | Living room | 14 | 252 | Back and counted
ACT: Booked | We counted it | Loaded | Hi {first}, your {what}: counted and loaded. Please keep the driveway free for our truck. | I'll tell my neighbor to move his van
ACT: Loaded | It's on the way | On the way | Hi {first}, the truck with your {what} just left our warehouse. The driver calls you from the corner. | Thank you! The kugel is getting cold
ACT: On the way | It's all there | At the party | Hi {first}, your {what}: all there. Please keep everything dry and together until we come back. | It looks like a hall in here!
ACT: At the party | We have it back | Back and counted | Hi {first}, we counted your {what}, and nothing is missing. Thank you for keeping it all together! | Good, I counted three times too
MESS: The caterer is standing here with the food. Where are the tables?? | 1 | You climb off the forklift and call three drivers.
PAPER: Rental agreement | Chairs come back stacked and dry. A lost chair costs $28, a tablecloth with wax or a burn $18. A third of the price holds your date.
HELLO: Which day is it, and about how many people sit down?
ASKS: Hi, how much are 80 chairs and 10 round tables for a Sunday?
JOB: 80 chairs, ten round tables | 475 | 1
JOB: a tent on a driveway | 1150 | 1
JOB: a coat rack for 200 | 90 | 1
JOB: a tent with heaters | 1890 | 2
JOB: tables for a siyum | 310 | 2
JOB: a yearly dinner for 300 | 2650 | 3
JOB: a chuppah with garden chairs | 1290 | 3
JOB: mechitza for a school play | 270 | 4
JOB: 120 chairs in a backyard | 455 | 5
JOB: tables for a kiddush | 215 | 6
JOB: forty chairs for a vort | 215 | 7
VISIT: Bring chairs and tables
VISIT: Put up the tent
VISIT: Measure a backyard
VISIT: Pick up 200 chairs
VISIT: Take the tent down
VISIT: Hang the mechitza
VISIT: Bring twenty more chairs
CALENDAR: Truck
CALENDAR: Measure the yard
CALENDAR: Warehouse
CHAT: whatsapp | We're 15 people more than I said. Do you have two more tables? | Two tables and 15 chairs, $73. They come with the same truck | You're a lifesaver
CHAT: sms | How long can I keep the chairs? | Two nights for one price. We pick up the morning after | Good, then nobody has to run
CHAT: whatsapp | My yard has a slope. Can the tent stand there? | A little slope is fine. Send me a picture from the side | Sending it now
CHAT: email | We need 300 chairs for our dinner, and the hall wants an insurance paper from you. | You get both today, the price and the paper for the hall | Thank you, they ask me every day
CHAT: webchat | Do you have the gold chairs with the white cushion?
CHAT: sms | It rained on the chairs all night. What do I do now?
CHAT: whatsapp | Can your men carry it down to the basement?
TICKET: Two chairs too few | We counted 48 chairs, not 50. My father in law sat on a cooler all night.
TICKET: Peg went into the sprinkler | One of your tent pegs hit my sprinkler pipe. Who takes care of that?
TICKET: Picked up too early | Your men were at the door at 8, and we were still sleeping. Can they come at 10?
TASK: Wash the 140 muddy chairs
TASK: Order gas, two tanks left
TASK: Sew the torn tent side
TASK: Send the insurance paper to the hall
TASK: Count tablecloths back from the laundry
TASK: Ask the town about the tent permit
TASK: New rubber feet for the chairs
PROJECT: A number on every table | So we see which ones never came back, and from whom.
PROJECT: A second truck on Sundays | Eleven parties on one Sunday, and one truck.
REVIEW: 5 | They measured the yard first. The tent stood between two trees like it was made for it.
REVIEW: 5 | I called on a Sunday morning for twenty chairs, and by noon people were sitting on them.
REVIEW: 4 | Chairs were clean and on time. They stood in my driveway one day too long.
REVIEW: 5 | Our dinner has 300 people every year. It's the one thing I don't worry about.
REVIEW: 2 | I ordered round tables, and long ones came. They changed it, but the guests were already here.
KNOW: How many people sit at a round table? | Ten if they like each other, eight if you want to serve nicely.
KNOW: Do you set up the chairs? | We bring them stacked. Setting up is $1 a chair, folding them afterwards one more.
KNOW: What does it cost to bring it? | $95 around here, there and back. Upstairs without an elevator is $60 more.
KNOW: What if I'm missing a chair? | It's $28. Look behind the couch first, most of them come back in 3 days.
KNOW: How do I hold my date? | With a third of the price. Without it, the date goes to the next one who asks.
GAP: Can I pick up the chairs with my own van?
GAP: Do you rent out dishes and silverware too?
RULE: The truck comes tomorrow | 1 day before Truck goes | Hi {first}, our truck comes tomorrow. Is the driveway free, and is somebody home?
RULE: Date is held | moves to Date is held | Hi {first}, your date is held. The last day to change how many chairs is 3 days before.
RULE: Thank you for stacking | moves to Back and paid | Hi {first}, everything came back. Do you already know the next date? We'll keep it for you.
TEAM: Office | in
TEAM: Truck and setup | out
TEAM: Warehouse | in
STATUS: 1,400 chairs went out this Sunday. 1,399 came back. Somebody has a very nice white chair now.
STATUS: The big tent is free the first Sunday in June. Write "tent" and it's held for a day.
STATUS: Yesterday it was a driveway. Tonight it's a hall for ninety people.
FORM: What do you need? | Tables and chairs; A tent; Mechitza; Everything; I don't know yet
SNIPPET: Before we come | Hi {first}, please move the cars and turn off the sprinklers. Then we're out in an hour.
SNIPPET: How many tables | Ten people at a round table, eight at a long one. Tell me how many come, I'll count the rest.
FIRM: School | Chairs and tables for the dinner
FIRM: Wedding hall | Extra tables on full nights
NEWS: Sundays in June | Hi {first}, the Sundays in June are half gone. Tell us your date now, and a third of the price holds your tent.
NEWS: Extra chairs for Pesach | Hi {first}, more guests than chairs this Pesach? Twenty chairs and two tables for the whole yom tov, $140. We bring them before.
CAREFUL: Kleegr doesn't see where the truck is, and it doesn't count chairs. It keeps who has what, since when, and what they signed.
HEARS: party rental, party rentals, tent rental, tent rentals, tents and tables, tables and chairs, chairs and tables, rent out tents, rent tents, rent chairs, rent out chairs, chair rental, mechitza rental, party tents | tents, folding chairs, round tables
`;
