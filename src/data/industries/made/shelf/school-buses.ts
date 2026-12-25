export default `
KIND: rides
TRADE: School buses | Drives children to school and home, and on trips
NAME: Yellow Line Buses
WORK: Trip | Trips
STEP: Wants a bus; Counting children; Price is out; Booked; Driver is set; Driven and paid; Parents drive
WAITS: Price is out | Booked
PRICE: Bus for a trip, five hours | 690 | 300 | Up to 60 children
PRICE: Small bus for a trip | 460 | 300 | Up to 20 children
PRICE: Late bus, one afternoon | 240 | 60 | For those who stay longer
PRICE: Route for a school, a month | 7900 | 120 | Morning and afternoon, same driver
PRICE: One more hour | 110 | 60
EXTRA: Extra stop | 35
EXTRA: Adult who rides along | 140
QUIET: two buses for a school trip | 1380 | 16 | Hi {first}, I'm still holding two buses for your trip. Should I keep them? | The last permission slip came back this morning, after two weeks. Yes, keep them! | They were waiting for the last permission slip.
OWES: a month of the late bus | 3120 | 27 | Just paid it. The bill went home in somebody's backpack!
CLAIM: one more hour at the zoo | 110 | An extra hour? The bus was only standing there! | After five hours every hour costs $110, also when the bus stands. | That was the line at the giraffes. Ok, I'm paying.
CALL: Hi, I need a bus for forty children, there and back. How early do we have to book? | A bus for a trip
LIST: Runs | Run
COLUMN: Day of the run | date
COLUMN: Good to know | text
COLUMN: Bus | choice | Bus 3/Bus 7/Bus 11
COLUMN: Children | number
STANDS: Needs a driver/Driver has it/On the road/Running late/Dropped off
ROW: Early run, north side | 0 | Ice on the hill | Bus 7 | 38 | On the road
ROW: New stop at the library | -2 | The driver doesn't know it yet | Bus 3 | 6 | Needs a driver
ROW: Kindergarten run at noon | 0 | Handed over at every door | Bus 3 | 22 | Driver has it
ROW: Trip to the science museum | 1 | Lunch boxes ride along | Bus 11 | 44 | Driver has it
ROW: Late bus after the play | 1 | Only four stops | Bus 7 | 17 | Needs a driver
ROW: Cheder run, second round | 0 | One hat on the back seat | Bus 11 | 51 | Dropped off
ROW: Snow trip, eighth grade | 5 | Sleds go in the back rows | Bus 11 | 40 | Needs a driver
ROW: Trip to a chocolate factory | 8 | Leaves at 8:30, not at 9 | Bus 7 | 46 | Driver has it
ROW: Afternoon run, south side | 0 | Early dismissal | Bus 3 | 33 | Driver has it
ACT: Needs a driver | Give it a driver | Driver has it | Hi {first}, {what}: it has a driver now. Please send me the list with the names and stops. | Sending it. Two are new
ACT: Driver has it | Bus left | On the road | Hi {first}, {what}: the bus just left the yard. Coats on, please! | Half of them have one glove
ACT: On the road | Ten minutes more | Running late | Hi {first}, {what}: the bus is behind a snow plow. Ten more minutes. Please wait inside. | Thank you, we're going back in!
ACT: On the road | Everybody's there | Dropped off | Hi {first}, {what}: everybody got off, and the driver looked under every seat. | Did you find a lunch box?
ACT: Running late | They're there | Dropped off | Hi {first}, {what}: they're there. Sorry for the ten minutes. | They sang the whole way. No problem
MESS: The bus isn't here, and thirty girls are standing in the cold! | 1 | You call on the radio, and forty children answer.
PAPER: Bus order | The price is for five hours, from the first door to the last. Every hour after that costs $110, also when the bus stands. Canceled the day before, it costs half.
HELLO: Is it about today's bus, or do you need one for a trip?
ASKS: Hi, what does a bus cost for a class trip? 44 children
JOB: a bus for a class trip | 690 | 1
JOB: a day camp, six trips | 4140 | 1
JOB: one more stop on the north side | 35 | 1
JOB: a route for a new school | 7900 | 2
JOB: a small bus for eighteen girls | 460 | 2
JOB: a late bus, twice a week | 1920 | 3
JOB: three buses to an amusement park | 2070 | 3
JOB: a bus for a teacher's wedding | 575 | 4
JOB: two buses to the mountains | 1840 | 5
JOB: a trip to the science museum | 690 | 6
JOB: one bus, one mile, both ways | 460 | 7
VISIT: Class trip, 44 children
VISIT: Kindergarten run
VISIT: Drive the new route once
VISIT: Bus 3 goes to inspection
VISIT: Two buses to the museum
VISIT: Principal, routes for next year
VISIT: Late bus
CALENDAR: Trips
CALENDAR: Routes
CALENDAR: Bus service
CHAT: sms | My daughter isn't taking the bus home today | Got it, the driver knows. Who picks her up? | Her grandmother. Thank you!
CHAT: whatsapp | We moved two streets over. Can the bus stop there? | Yes, from Monday. Corner stop, 7:52, please be there at 7:47 | He's never been anywhere at 7:47
CHAT: email | We need four buses for the last week of school. Are they free? | Three are yours now. The fourth I know by Thursday. $690 for each | Please hold all of them
CHAT: whatsapp | Is school two hours later today? What about the bus? | Yes, everything two hours later. The bus comes at 9:50 | I'm going back to bed
CHAT: webchat | How many seats does a big bus have?
CHAT: sms | A blue backpack stayed on the bus. The homework is in it, he says that's terrible
CHAT: whatsapp | Who's driving bus 7 now? My son only wants the one with the jokes
TICKET: Drove past the stop | The bus drove past, and my children were standing right there. I had to drive them.
TICKET: Too loud on bus 11 | Somebody on bus 11 has a whistle. Can you talk to them?
TICKET: Sat in the wrong row | My little one should sit in front, and every day sits in the back.
TASK: Driver for the late bus
TASK: Tell bus 3 about the library stop
TASK: Plug in the buses, it freezes tonight
TASK: Collect hats and gloves from bus 11
TASK: Lists for the museum trip
TASK: Bus 3, inspection papers
TASK: Ask the school about early dismissal
PROJECT: Routes for next year | All new addresses before the summer, not in the last week of August.
PROJECT: Two more drivers | When one can't come, the office drives. That has to stop.
REVIEW: 5 | It snowed, school was late, and I had a text before I found my boots.
REVIEW: 5 | My son's driver knows every child's name. And every child's snack.
REVIEW: 4 | Three trips this year, always on time. Sticky seat once.
REVIEW: 5 | They found the retainer. I don't want to know where.
REVIEW: 2 | Twenty minutes in the rain, and the office phone was busy the whole time.
KNOW: How many children fit in a bus? | Up to 60 in a big one, 20 in a small one. Teachers count too.
KNOW: How early do we have to book? | Three weeks before for a trip. In May and June better two months.
KNOW: What if school closes for snow? | Then the trip moves to another day, and it costs $0.
KNOW: Can my child get off at a friend's house? | Only if a parent writes us before 1 o'clock.
KNOW: How long does the bus wait at a stop? | One minute. Please stand there five minutes before.
GAP: Do the buses have seat belts in every row?
GAP: Can we rent a bus for a wedding?
RULE: Tomorrow they ride | 1 day before Day of the run | Hi {first}, the bus is set for tomorrow. Please send the last list by 5: how many children, and who isn't coming.
RULE: The buses are yours | moves to Booked | Hi {first}, your bus is booked. Now I need the exact door, the time back, and one phone number that somebody picks up.
RULE: Lost and found | moves to Driven and paid | Hi {first}, thank you for riding with us! Gloves and lunch boxes wait in the office for one week.
TEAM: Office and radio | in
TEAM: Driver, bus 7 | out
TEAM: Driver, bus 11 | out
STATUS: Schools open two hours later. All buses run two hours later too. Go have a pancake.
STATUS: Found on bus 11: nine gloves. Not one pair.
STATUS: May and June trips are filling up. Which week is yours?
FORM: What do you need? | A bus for a trip; A route for our school; A late bus; My child's stop; Something stayed on the bus
SNIPPET: Lost on the bus | Hi {first}, which bus, which day, and what color? The drivers look under the seats every evening.
SNIPPET: What I need for a trip | How many children, how many adults, which door, when do you leave, and when do you have to be back?
FIRM: Yeshiva | Three routes, morning and evening
FIRM: Day camp | Four buses, all summer
NEWS: Trip season | Hi {first}, trips in May and June book up fast. Write me the day and how many children, and a bus is held for you.
NEWS: Snow tomorrow | Hi {first}, it snows tonight. If school opens later, the bus comes later too. You hear from us before 6 in the morning.
CAREFUL: Kleegr doesn't see where a bus is and doesn't count who gets on. It keeps every run, who drives it, which school or parent it's for, and who got a text.
HEARS: school bus, school buses, school busing, bus company, bus routes, buses for schools, buses for camps, charter bus, charter buses, coach buses, yellow buses | buses, bus trips
`;
