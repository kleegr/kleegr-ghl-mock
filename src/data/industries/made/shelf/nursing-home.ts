export default `
KIND: shifts
TRADE: Nursing home | A home with 120 beds: families come to see it, somebody moves in, and every shift needs its people
NAME: Willow Court Home
WORK: Move-in | Move-ins
STEP: Family called; Came to see it; Price is out; Bed is kept; Moving in; Feels at home; Went to another home
WAITS: Price is out | Bed is kept
PRICE: Room for two, a month | 11400 | 0 | Meals, laundry and everything that goes on in the house
PRICE: Room alone, a month | 13800 | 0 | With a window to the garden, when one is free
PRICE: One week, while the family is away | 3150 | 0 | Own room, and we call you every evening
PRICE: A day with us | 140 | 360 | Breakfast, lunch, music, and home before supper
PRICE: Come and see the home | 0 | 45 | You see the rooms, the kitchen and who works here
EXTRA: Hairdresser, in the house | 35
EXTRA: Lunch for a guest | 18
QUIET: a room to the garden | 13800 | 14 | Hi {first}, a room to the garden is free from the first. Do you still want it for your father? | To the garden? He'll sit there all day. Yes, please keep it! | They waited for a room with a window to the garden.
OWES: one month, room for two | 11400 | 19 | Each of us children thought the other one paid it. It's paid now!
CLAIM: a week that wasn't used | 2850 | My father was home for the holidays. Why do we pay for that week? | The room stays kept for him, so the week counts. The meals come off, that's $210. | Fair. And he says your soup is better than mine.
CALL: My father can't stay alone any more. Do you have a room, and can we come and look? | a room for the father
LIST: Beds | Bed
COLUMN: Free from | date
COLUMN: Floor | text
COLUMN: What kind | text
COLUMN: A month | money
STANDS: Free/Kept for somebody/Moves out/Being painted/Taken
ROW: Room 104, by the window | 0 | First floor | For two | 11400 | Free
ROW: Room 112, to the garden | 3 | First floor | Alone | 13800 | Kept for somebody
ROW: Room 118, by the door | 1 | First floor | For two | 11400 | Free
ROW: Room 203, corner room | -2 | Second floor | Alone | 13800 | Being painted
ROW: Room 207, by the window | 0 | Second floor | For two | 11400 | Taken
ROW: Room 211, by the wall | 2 | Second floor | For two | 11400 | Kept for somebody
ROW: Room 305, near the elevator | 4 | Third floor | For two | 11400 | Moves out
ROW: Room 309, quiet side | 0 | Third floor | Alone | 13800 | Free
ROW: Room 314, by the window | 0 | Third floor | For two | 11400 | Taken
ACT: Free | Keep it | Kept for somebody | Hi {first}, about {what}: it's kept for you until tomorrow evening. Sleep on it, and tell us. | I don't have to sleep on it. We take it!
ACT: Kept for somebody | They moved in | Taken | Hi {first}, about {what}: everything is unpacked, and the pictures hang. Come by whenever you want. | He called me already. He asked for his other slippers.
ACT: Moves out | Paint it | Being painted | Hi {first}, about {what}: the paint is dry in three days. You can bring the furniture after that. | Three days is fine, thank you
ACT: Being painted | It's ready | Free | Hi {first}, about {what}: it's ready, and it smells like nothing at all. Want to see it? | I'll be there in an hour
MESS: Two people called out for the night shift, and it starts at eleven | 2 | You're calling eleven people from a list on the wall.
PAPER: Agreement for a room | The month is paid ahead. Who moves out in the middle of a month gets the rest back. What's in the room belongs to the family.
HELLO: Is it about a room, about somebody who lives here, or do you want to work with us?
ASKS: Hi, we're looking for a home for my father. Do you have a room?
JOB: a room alone for the father | 13800 | 1
JOB: a room for two sisters | 22800 | 1
JOB: one week in January | 3150 | 1
JOB: a room near the elevator | 11400 | 2
JOB: a room to the garden | 13800 | 2
JOB: two weeks, family is away | 6300 | 3
JOB: a room on the first floor | 11400 | 3
JOB: three days a week with us | 1680 | 4
JOB: a room by the window | 11400 | 5
JOB: every Tuesday, music day | 560 | 6
JOB: a room for the spring | 11400 | 7
VISIT: Family sees the home
VISIT: Two brothers see a room
VISIT: Sign the agreement
VISIT: Interview, night shift
VISIT: Move-in, room 112
VISIT: Family meets the floor nurse
VISIT: The town looks at the kitchen
CALENDAR: See the home
CALENDAR: Move-ins
CALENDAR: Interviews
CHAT: whatsapp | Can we bring his own chair? | Yes. The chair, his lamp and as many pictures as fit on the wall | Then he'll come. He only asked about the chair
CHAT: sms | Until when can we visit in the evening? | Until nine. After that the door rings, and somebody opens | Good to know, thank you
CHAT: whatsapp | How was his first night? | He slept till seven and asked who makes the coffee | That's him. Thank you!
CHAT: email | We need the bill of the whole year for our accountant | It's here in one page, month by month | That was fast
CHAT: webchat | Do you have a room on the first floor?
CHAT: sms | I left my glasses on the table in room 207
CHAT: whatsapp | Can my mother get lunch in her room today?
TICKET: Laundry got mixed up | My father wears a sweater that isn't his. He likes it, but still.
TICKET: The window in 118 is stuck | It doesn't close, and it's cold in the evening.
TICKET: Two bills for one month | December came twice. Can you look?
TASK: Find two people for the night shift
TASK: Call who has a license that runs out in January
TASK: Room 203 is painted, show it
TASK: Order for the kitchen before noon
TASK: Who works on New Year's Day?
TASK: Ask three families how the first week was
TASK: Papers for the town, the kitchen
PROJECT: Every bed is taken | 120 beds, 113 are taken. Seven families are thinking.
PROJECT: A full list for the nights | Ten names who come when somebody calls out at nine in the evening.
REVIEW: 5 | I call at ten in the evening, and somebody picks up. Every time.
REVIEW: 5 | They hung his pictures before we came back from the car.
REVIEW: 4 | Warm people. The parking lot is too small on Sunday.
REVIEW: 5 | My father complains about the soup. He eats two plates of it.
REVIEW: 2 | Nice house, but nobody called me back for three days.
KNOW: Can we come and look? | Any day but Shabbos, from 10 to 6. It takes about 45 minutes, and you don't have to decide anything.
KNOW: What does it cost? | A room for two is $11,400 a month, alone it's $13,800. Meals and laundry are in it.
KNOW: When can we visit? | Every day, until nine in the evening. Children too.
KNOW: Can we bring furniture? | A chair, a lamp, a small table and every picture you want. The bed is ours.
KNOW: Is a room free now? | Three are free this week. Tell us alone or for two, and we keep one until tomorrow evening.
GAP: Can my father bring his bird?
GAP: Can two brothers have rooms next to each other?
RULE: The day before | 1 day before Free from | Hi {first}, tomorrow is the day. Bring the chair and the pictures first, the rest is easy. We're waiting for you.
RULE: How was the first week | moves to Feels at home | Hi {first}, it's a week now. How is it? Be honest, now it's easy to change something.
RULE: The bed is kept | moves to Bed is kept | Hi {first}, the bed is kept for you. We send you the agreement now, you can sign it on your phone.
TEAM: Move-ins and families | in
TEAM: Plans the shifts | in
TEAM: Bills | in
STATUS: The garden got twelve new chairs. The first one was taken before we unpacked the second.
STATUS: Music in the big room every Tuesday at three. Families are welcome, and there's cake.
STATUS: Do you know somebody who wants to work nights? Write us, we answer the same day.
FORM: What is it about? | A room; One week; I want to visit; I want to work here; A bill
SNIPPET: How it starts | Hi {first}, first you come and look, that's free. Then we send you the price in writing. Then you decide, nobody pushes.
SNIPPET: What to bring | Hi {first}, please bring clothes for a week with the name in them, the chair, a lamp and a few pictures.
FIRM: Hospital, social office | Families who look for a home
FIRM: Staffing company | People for the night when somebody calls out
NEWS: Music day | Hi {first}, next Tuesday at three there's music in the big room. Come and sit with us, there's cake.
NEWS: New Year's Day | Hi {first}, on New Year's Day the office is closed, but the house is open like every day. Lunch for guests is at 12:30.
CAREFUL: Kleegr keeps the families, the beds, the shifts, the papers and the bills. It holds no medical records and gives no advice about anybody's care, that stays in the program the home has for it.
HEARS: nursing home, nursing homes, assisted living, senior residence, senior home, old age home, rehab center, long term care, adult home, skilled nursing | beds, residents, move-ins, night shift
`;
