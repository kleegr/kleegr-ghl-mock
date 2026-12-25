export default `
KIND: rent
TRADE: Car rental | Rents out cars, minivans and big vans, by the day and by the week
NAME: Full Tank Rentals
WORK: Rental | Rentals
STEP: Asked for dates; Is one free?; Price is out; Booked; Car is out; Brought back; Rented somewhere else
WAITS: Price is out | Booked
PRICE: Minivan, one day | 115 | 20 | 150 miles a day
PRICE: Minivan, a week | 640 | 20 | 1,000 miles
PRICE: Small car, one day | 69 | 20 | 150 miles a day
PRICE: Cargo van, a month | 1650 | 30 | For companies, oil and tires are ours
PRICE: Fifteen-seat van, one day | 235 | 30 | Driver has to be 25
EXTRA: Child seat, whole rental | 25
EXTRA: Second driver | 15
QUIET: a minivan for ten days | 890 | 12 | Hi {first}, I still have the minivan for your ten days. Should I hold it? | My license ran out, and I just got the new one. Yes, hold it! | They were standing in line for a new license.
OWES: a cargo van for a month | 1650 | 23 | Just paid it. And my own van is still at the mechanic, don't ask!
CLAIM: tolls and a camera ticket | 83 | What tolls? I gave you the car back, and we were finished! | Tolls and tickets come later. The driver pays them, plus $15 each. | Oh, the bridge. Yes, that was me. Both times.
CALL: Hi, do you have a minivan from Sunday to Wednesday? We need three child seats. | A minivan with child seats
LIST: Cars and bookings | Car
COLUMN: Goes out or back | date
COLUMN: Goes with it | text
COLUMN: Gas | choice | Full/Half/Empty
COLUMN: A day | money
STANDS: Booked/Washed and full/Out/One day longer/Back
ROW: White eight-seat minivan | -1 | Two child seats | Half | 115 | Booked
ROW: Fifteen-seat van | 0 | Second driver | Full | 235 | Washed and full
ROW: Silver minivan | 0 | Three child seats | Full | 115 | Out
ROW: Small gray car | 1 | Nothing | Full | 69 | Booked
ROW: SUV with a roof box | 3 | Snow chains | Half | 129 | Out
ROW: Black sedan for a wedding | 2 | Washed inside too | Full | 95 | Booked
ROW: Cargo van with a ramp | -2 | Hand truck | Empty | 89 | Out
ROW: Red hatchback | 4 | Toll tag | Full | 69 | One day longer
ROW: Blue minivan | -3 | A stroller somebody forgot | Half | 115 | Back
ACT: Booked | Washed and full | Washed and full | Hi {first}, the {what} is washed and has a full tank. Bring the license of everybody who drives. | Two drivers. We're on the way
ACT: Washed and full | Keys are out | Out | Hi {first}, drive safely! Take a picture of the gas and the miles before you leave the lot. | Took six pictures
ACT: Out | One day more | One day longer | Hi {first}, no problem, keep the {what} one more day. That's {price}, and please bring it back full. | You just saved my whole trip!
ACT: Out | It's back | Back | Hi {first}, the {what} is back, thank you. Your deposit goes back in three days. | Thanks! Did you find a blue mitten?
ACT: One day longer | Came back | Back | Hi {first}, the {what} is back, thank you. Your deposit goes back in three days. | Perfect, until next time
MESS: Can I bring it back tomorrow and not today? We're still in the mountains | 3 | You go through the book to see who waits for it.
PAPER: Rental agreement | It goes out full and comes back full, or gas is $7 a gallon. An hour late is free, after that it's one more day. Tolls and tickets come later, plus $15 each.
HELLO: Which day do you need it, and for how many people?
ASKS: Hi, do you have something for nine people and eleven suitcases?
JOB: a minivan for guests from abroad | 640 | 1
JOB: a big van, one evening | 235 | 1
JOB: a small car until mine is fixed | 345 | 1
JOB: three vans for a school trip | 705 | 2
JOB: a minivan for an out-of-town wedding | 230 | 2
JOB: a cargo van, every week | 420 | 3
JOB: a minivan for all of Pesach | 1190 | 3
JOB: an SUV for the snow | 387 | 4
JOB: a van for a move | 178 | 5
JOB: a minivan, came back full | 460 | 6
JOB: a car for an 18-year-old | 69 | 7
VISIT: Pick up the silver minivan
VISIT: Bring back the cargo van
VISIT: Airport, hand over the keys
VISIT: Big van goes out
VISIT: Two child seats, put them in
VISIT: Sign and copy the license
VISIT: Check the car, look for scratches
CALENDAR: Goes out
CALENDAR: Comes back
CALENDAR: Wash and gas
CHAT: whatsapp | I need a minivan Sunday morning, is there one? | One left. $115 a day with 150 miles | Take it out of the list, it's mine
CHAT: sms | My son is 21. Can he drive it too? | From 21 on yes, $15 for the second driver. The big van only from 25 | Then he only gets the small one
CHAT: whatsapp | My guests have a license from Israel. Is that ok? | Yes, with the passport next to it. Send me a picture of both | They land at 6, I'll send it then
CHAT: email | We need three big vans for a day trip. What does it cost? | $705 for all three, 150 miles each. Every driver has to be 25 | We have two who are 25. Looking for a third
CHAT: webchat | Do I need a credit card, or is a debit card ok?
CHAT: sms | Where do I put the key? Nobody is at the desk
CHAT: facebook | Is the big van free on the last Sunday in January?
TICKET: Ticket isn't mine | This camera ticket is from Tuesday. I brought the car back on Monday.
TICKET: Cleaning, $75 | Seventy-five dollars for cleaning? It was only one bag of chips!
TICKET: Seat didn't fit | You gave me two baby seats, and one of mine is seven years old.
TASK: Wash the silver minivan before three
TASK: Two child seats are missing, find them
TASK: Send four toll bills to the drivers
TASK: Gas in the big van
TASK: Pictures of the scratch, left back door
TASK: Oil change, the gray one
TASK: Call who has the cargo van
PROJECT: Six new minivans before Pesach | Last year we said no to forty families.
PROJECT: Key box at the gate | So people can bring a car back at midnight.
REVIEW: 5 | Got the van at 7 in the morning with four seats already in it.
REVIEW: 5 | Our flight was a day late. One message, and we kept the car.
REVIEW: 4 | Good car, honest price. Smelled a little like somebody's lunch.
REVIEW: 5 | They showed me the old scratches before I found them. No fight at the end.
REVIEW: 2 | I booked a minivan and stood there an hour until it came back.
KNOW: How old do I have to be? | 21 for a car or a minivan, 25 for the fifteen-seat van.
KNOW: What if I'm late? | One hour is free. After that it's one more day.
KNOW: How many miles do I get? | 150 a day, 1,000 a week. Every mile over is 30 cents.
KNOW: Do you have child seats? | Yes, $25 for the whole rental, all sizes. Tell us how many when you book.
KNOW: How much is the deposit? | $250 on your card. It goes back three days after the car is back.
GAP: Can I drive it to Montreal?
GAP: Do you bring the car to the airport?
RULE: Tomorrow is the day | 1 day before Goes out or back | Hi {first}, tomorrow is the day. Picking up? Bring the license. Bringing it back? A full tank, please.
RULE: It's yours | moves to Booked | Hi {first}, the car is held for you. How many child seats, and how old are the children?
RULE: Look under the seats | moves to Brought back | Hi {first}, thank you! Did you forget something in the car? Write now, before we wash it.
TEAM: Desk | in
TEAM: Brings the cars | out
TEAM: Wash and gas | in
STATUS: Two minivans left for next week. Write how many people, and I tell you if it fits.
STATUS: Found this week: one stroller, three pacifiers and a very good hat. Whose is it?
STATUS: Pesach minivans are going fast. Half are booked, and it's only winter.
FORM: What do you need? | Small car; Minivan; Fifteen-seat van; Cargo van; I don't know if we fit
SNIPPET: Pick up | Hi {first}, please bring your license and a credit card with the same name on it. Both drivers have to come.
SNIPPET: Out of gas in the car | Bring it full, then you pay nothing. If we fill it, it's $7 a gallon.
FIRM: Contractor | A van when theirs is broken
FIRM: Yeshiva | Big vans for trips
NEWS: Pesach vans | Hi {first}, half of the minivans for Pesach are booked already. Should I put one on your name?
NEWS: Slow weeks | Hi {first}, in January a minivan is $540 a week, not $640. Need one?
CAREFUL: Kleegr doesn't see where a car drives, and it doesn't read tolls or gas. It keeps who has which car, until when, and what was signed.
HEARS: car rental, car rentals, rent cars, renting cars, rent out cars, rental cars, rent a car, van rental, minivan rental | rent vans, rental
`;
