export default `
KIND: class
TRADE: Day camp | Runs a day camp in the summer, with bunks, buses and trips
NAME: Camp Knapsack
WORK: Camper | Campers
STEP: Asked about camp; Came to look; Price is out; Place is held; In a bunk; Summer is paid; Country this year
WAITS: Price is out | Place is held
PRICE: Whole summer, seven weeks | 2650 | 30 | Bus, lunch and trips are in it
PRICE: First half | 1450 | 30 | Three and a half weeks
PRICE: Preschool, until 1:00 | 1350 | 30
PRICE: One day for a school | 1800 | 240 | Sixty children, lunch and a trip
PRICE: Winter vacation week | 290 | 30
EXTRA: Stays until 5:30 | 180
EXTRA: Camp shirt and hat | 28
QUIET: two kids for the whole summer | 5300 | 24 | Hi {first}, the bus has a stop on your corner now. Should I keep both places? | That's what I waited for! I can't drive in two directions. Yes, both! | They were waiting for a bus stop.
OWES: a vacation week for three kids | 870 | 25 | Just paid it. The bill came home in a knapsack, under a banana.
CLAIM: a week they missed | 380 | We were in the country that week. I'm not paying for it! | Weeks that are missed aren't paid back, and the place stays yours. | Right, I signed that in January, half asleep. I'll pay.
CALL: Do you still have a place for a boy going into second grade? He wants his cousin's bunk. | Place in second grade
LIST: Kids and bunks | Camper
COLUMN: Answer by | date
COLUMN: What's on the form | text
COLUMN: Bus | choice | Bus 1/Bus 2/Bus 3/By car
COLUMN: Price | money
STANDS: Form came in/Needs a bunk/Needs a bus stop/Paper is missing/All set
ROW: Third grade boy | 0 | Only with his cousin! | Bus 2 | 2650 | Needs a bunk
ROW: First grade twins | -2 | Please not in one bunk | Bus 1 | 5300 | Needs a bus stop
ROW: Fifth grade girl | 1 | With her friend from school | By car | 2650 | Form came in
ROW: Preschool boy | 3 | Sleeps after lunch | Bus 3 | 1350 | Needs a bunk
ROW: Three kids on bus 1 | 2 | First half, one stop for all | Bus 1 | 4150 | Needs a bus stop
ROW: Second grade girl | 0 | Mother is a teacher here | Bus 2 | 2450 | Paper is missing
ROW: Four kids on bus 3 | 6 | New family, two last names | Bus 3 | 10000 | Form came in
ROW: Sixth grade boy | 4 | Wants to help the counselors | By car | 1450 | Paper is missing
ROW: Fourth grade girl | -5 | Same bunk as last summer | Bus 2 | 2650 | All set
ACT: Form came in | Place is theirs | Needs a bunk | Hi {first}, we have a place for your {what}! Now come the bunks. We saw your note. | There are three notes. Read the pink one
ACT: Needs a bunk | Bunk is set | Needs a bus stop | Hi {first}, the bunk for your {what} is set, together with the one on your note. | The knapsack is being packed right now
ACT: Needs a bus stop | Bus stop is set | Paper is missing | Hi {first}, the bus for your {what} stops at your corner. Now I only need the doctor's paper. | You'll have it tomorrow. I think
ACT: Paper is missing | Paper came in | All set | Hi {first}, the paper for your {what} is here, all set. Write the name on the towel! | On both towels. I know how it goes
MESS: He only goes if he's in one bunk with his cousin. Is he? | 1 | You have 240 kids and a wall full of little notes.
PAPER: Camp agreement | $300 holds the place. Weeks that are missed aren't paid back. Without the doctor's paper nobody gets on the bus.
HELLO: Which grade is it, and do you need the bus?
ASKS: Hi, what does camp cost for three kids? Is the bus in it?
JOB: a boy for second grade | 2650 | 1
JOB: two girls, first half | 2900 | 1
JOB: a school's camp day | 1800 | 1
JOB: twins for preschool | 2700 | 2
JOB: four kids, new family | 10000 | 2
JOB: three kids, whole summer | 7750 | 3
JOB: a girl, second half | 1450 | 3
JOB: a boy with his cousin | 2650 | 4
JOB: two sisters, bus 2 | 5300 | 5
JOB: a girl for fourth grade | 2650 | 6
JOB: five kids for six weeks | 11200 | 7
VISIT: Come and look around
VISIT: Mother of three, questions
VISIT: Sign up two kids
VISIT: Talk to a new counselor
VISIT: Bus list, second try
VISIT: Show the preschool rooms
VISIT: Bring the doctor's paper
CALENDAR: Come and look
CALENDAR: Counselors
CALENDAR: Office
CHAT: whatsapp | What does he need today, lunch or a towel? | Trip day: lunch, hat and the orange shirt | The orange shirt is in the wash!!
CHAT: sms | Is there something off for four children? | $200 off the third, $400 off the fourth | Good that we have four
CHAT: whatsapp | My daughter says she's on no bus list | She's on bus 2. The counselor has her name now | Thank you, she's waving already
CHAT: email | Our school has a free day in February. Could sixty children come to you? | Yes, $1,800 with lunch and a trip. We bring our own counselors | That's easier than I thought
CHAT: whatsapp | He came home in somebody else's shoes. Who has his?
CHAT: sms | I'm picking her up at 2 today. Can somebody bring her to the gate?
CHAT: facebook | Do you still need counselors for the summer?
TICKET: Third towel this week | That's the third towel that didn't come home. They all have the name on them.
TICKET: Bus came too early | The bus was at our corner at 9:02 and we were there at 9:05. It was gone.
TICKET: Two cousins, two bunks | They wrote each other's names, and now they're in two bunks. Can you still change it?
TASK: Bunk lists for second grade
TASK: Write eight families about the paper
TASK: Order 260 orange shirts
TASK: Find counselors for two bunks
TASK: Book buses for three trips
TASK: Call the new family back
TASK: Give away last summer's towels
PROJECT: Sign up from the phone | So no form comes to us in a lunch bag any more.
PROJECT: A yes for every trip | One press by the parents, and nobody looks for a wet paper on the bus.
REVIEW: 5 | My son cried on the first day. On the last day he cried because it was over.
REVIEW: 5 | They knew his name before he said it, and also who his cousin is.
REVIEW: 4 | Great camp. We're missing two towels and have three that aren't ours.
REVIEW: 5 | Trip days came as a text the night before. I never packed the wrong thing.
REVIEW: 2 | The kids were happy, but the bus list changed three times in the first week.
KNOW: Is the bus in the price? | Yes, to a corner at most 4 blocks from your house.
KNOW: Can they be in a bunk with a friend? | Yes. Write one name on the form. One, not seven.
KNOW: What do they bring every day? | Knapsack, hat, towel and a drink. All 4 with the name on it.
KNOW: How do we pay for the summer? | $300 now, the rest in 4 payments until June.
KNOW: What if it rains on a trip day? | The trip moves by 1 day. Yes, with the orange shirt again.
GAP: Can they come only three days a week?
GAP: Do you have something for two year olds?
RULE: The paper is missing | 3 days after Answer by | Hi {first}, the doctor's paper is still missing. A picture of it from your phone is enough.
RULE: Place is held | moves to Place is held | Hi {first}, the place is held! Is there one friend for the same bunk? Write us the name.
RULE: Ready for the summer | moves to Summer is paid | Hi {first}, all paid, thank you! A week before camp you get the bus time and the list for the knapsack.
TEAM: Office | in
TEAM: Bunks and counselors | in
TEAM: Buses and trips | in
STATUS: After seven weeks we found 31 towels, 12 hats and one left shoe.
STATUS: Second grade has nine places left. The cousins are all signed up already.
STATUS: Trip day: 240 orange shirts went out, and 240 came back.
FORM: Which grade next year? | Preschool; First to third; Fourth to sixth; Older; More than one child
SNIPPET: What to pack | Hi {first}, knapsack, hat, towel, a drink, and lunch only on trip days. The name goes on everything.
SNIPPET: The bus | The bus waits one minute. Please stand at the corner five minutes before.
FIRM: School | A camp day in the winter
FIRM: Company | Places for their workers' kids
NEWS: Winter price | Hi {first}, until the end of January the whole summer is $2,650, after that $2,850. The places from last summer are still held for you.
NEWS: Winter vacation week | Hi {first}, no school, and you still have to work? A week of camp in the winter, $290 a child, with lunch and one trip.
CAREFUL: Kleegr doesn't see where a bus or a child is. It keeps bunks, stops, papers and payments, and tells the parents what's set.
HEARS: day camp, day camps, summer camp, summer camps, run a camp, have a camp, camp for kids, camp for boys, camp for girls, my camp, winter camp | camp, campers, bunks
`;
