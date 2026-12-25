export default `
KIND: shifts
TRADE: Home care agency | Sends aides to people's homes, for a few hours, for the night or to live in
NAME: Second Cup Care
WORK: Shift | Shifts
STEP: Family called; Saw the home; Price is out; Aide is picked; First week; Every week now; Family does it
WAITS: Price is out | Aide is picked
PRICE: Four-hour visit | 152 | 240 | The shortest there is, $38 an hour
PRICE: Live-in, a week | 2590 | 60 | $370 a day, with an own room for the aide
PRICE: Night shift, aide stays awake | 400 | 600 | From 9 to 7
PRICE: Three aides for a residence | 1140 | 480 | One long day, when their own people call out
PRICE: We come and see the home | 0 | 45 | You meet us first, then the aide
EXTRA: Holiday, on top of a visit | 76
EXTRA: Shopping with the aide's car | 20
QUIET: four mornings a week | 608 | 16 | Hi {first}, I have a good aide free for the mornings. Do you still need somebody? | Always the same one? My mother hates new faces. Then yes, start Sunday! | They were afraid of a new face every morning.
OWES: two weeks of evenings | 1520 | 21 | Just paid it. I was sure my sister did, and she was sure I did!
CLAIM: the four-hour minimum | 152 | The aide stayed an hour and a half. Why do I pay four? | The shortest visit is four hours, also when the aide goes home early. | Ok, four hours. Next time nobody goes home before the dishes.
CALL: My mother needs somebody for the mornings, starting Sunday. Do you have an aide who speaks Yiddish? | an aide for mornings
LIST: Shifts this week | Shift
COLUMN: Starts | date
COLUMN: From when to when | text
COLUMN: Has to have | text
COLUMN: Price | money
STANDS: Nobody yet/Called out/Covered/There now/Done
ROW: Evenings on the second floor | -1 | 5 to 9 | Speaks Yiddish | 152 | Nobody yet
ROW: Weekday mornings, two parents | 0 | 8 to 12 | Knows a kosher kitchen | 152 | Called out
ROW: Nights in the quiet house | 1 | 9 to 7 | Stays awake | 400 | Covered
ROW: The house with the dog | 0 | 10 to 4 | Likes dogs, a big one | 228 | There now
ROW: Live-in, seven days | 3 | Day and night | Can stay over Yom Tov | 2590 | Nobody yet
ROW: Cooking and shopping | 2 | 11 to 3 | Drives | 152 | Covered
ROW: Lunch and a walk | 0 | 12 to 4 | Speaks Russian | 152 | There now
ROW: The long day, ten hours | 4 | 9 to 7 | Same aide as last week | 380 | Covered
ROW: Long afternoon, fourth floor | -2 | 1 to 7 | Good with stairs | 228 | Done
ACT: Nobody yet | We found somebody | Covered | Hi {first}, about {what}: we found an aide. You hear the name today, and you can say no. | Finally I can sleep. Who is it?
ACT: Called out | Somebody else is going | Covered | Hi {first}, about {what}: your aide can't come. Another one is on the way and knows the house. | Ok, I'll wait at the door. Thank you!
ACT: Covered | The aide is there | There now | Hi {first}, about {what}: the aide is there, and the coffee is on. Go do your things. | Thank you! My phone stays on anyway
ACT: There now | Went home | Done | Hi {first}, about {what}: that's it for today. Was everything the way you like it? | Perfect. Please, the same one again!
MESS: It's ten after eight and nobody is here. I have to leave for work | 2 | You're on two phones, and no aide picks up.
PAPER: Care agreement | A visit is $38 an hour. What you cancel less than a day before is billed. On six holidays the hour costs time and a half.
HELLO: Do you need somebody at home, or are you looking for work as an aide?
ASKS: Hi, my father needs somebody, four hours a day. How does it start?
JOB: somebody for four mornings | 608 | 1
JOB: an aide who drives | 380 | 1
JOB: every Sunday, ten hours | 380 | 1
JOB: nights for two weeks | 5600 | 2
JOB: live-in from next week | 2590 | 2
JOB: an aide during a wedding | 228 | 3
JOB: evenings, all week | 760 | 3
JOB: two hours more, same aide | 76 | 4
JOB: every morning, first week | 760 | 5
JOB: weekdays from 10 to 4 | 1140 | 6
JOB: one hour, only for breakfast | 38 | 7
VISIT: See the home, two parents
VISIT: Family meets the aide
VISIT: Look at the live-in room
VISIT: Interview, an aide who drives
VISIT: Talk about the first week
VISIT: Sign the agreement
VISIT: Aide picks up the key
CALENDAR: Home visits
CALENDAR: Family meets aide
CALENDAR: Interviews
CHAT: whatsapp | The aide was wonderful. Can we get the same one on Sunday too? | I asked, and it's a yes. Sunday from 9 to 1 | You saved my week
CHAT: sms | We're all away next week. Should the aide come anyway? | No need. You told us in time, so it isn't on the bill | Thank you for being honest
CHAT: whatsapp | Can the aide cook for Yom Tov too? | Yes, simple things. Please write down what goes where in the kitchen | I'm hanging a list on the fridge
CHAT: email | We need two more hours every day from next week. What changes? | $76 more a day, and it stays the same aide | Good, please start
CHAT: webchat | Do you have somebody who speaks Hungarian?
CHAT: sms | The aide left with our key
CHAT: whatsapp | Who's coming on New Year's Day?
TICKET: A new face again | That's the third aide this month. My mother wants the first one back.
TICKET: Forty minutes late | The aide came at 8:40, and I missed my bus. Please take it off the bill.
TICKET: Hours don't match | I count 22 hours, and the bill says 24. Can you look?
TASK: Find somebody for Sunday night
TASK: Call the aides whose papers run out
TASK: Time sheets to payroll before noon
TASK: Get the second floor key back
TASK: Who works on New Year's Day?
TASK: Ask three families how it goes
TASK: Interview two aides who drive
PROJECT: Aides who can jump in | Ten names who pick up at six in the morning.
PROJECT: More aides who speak Yiddish | Twelve families ask for one, and we have four.
REVIEW: 5 | The aide called out at seven. At eight somebody else stood at the door.
REVIEW: 5 | Same aide for a whole year. Knows where my mother hides the good cups.
REVIEW: 4 | Good people. It took me a while to understand the bill.
REVIEW: 5 | I danced at my daughter's wedding and didn't look at my phone once.
REVIEW: 2 | Nice aides, but every week I explained the kitchen from the beginning.
KNOW: Is it always the same aide? | Yes, and a second one who knows the house, for when the first one can't come.
KNOW: What's the shortest visit? | Four hours, $152. For less nobody takes two buses.
KNOW: What if the aide doesn't come? | Somebody else is there within 90 minutes, or you don't pay that day.
KNOW: How fast can you start? | Mostly in three days. If you need a certain language, about a week.
KNOW: What does live-in cost? | $370 a day. The aide needs an own room and eight quiet hours at night.
GAP: Do you have a man for my father?
GAP: Can my cousin be the aide, and you pay for it?
RULE: The first day | 1 day before Starts | Hi {first}, tomorrow the aide comes. Please write down what goes where in the kitchen, and who has a key.
RULE: How was the first day | moves to First week | Hi {first}, how was the first day? Be honest, now it's easy to change.
RULE: Aide is picked | moves to Aide is picked | Hi {first}, we have an aide for you. When can you meet? Half an hour is enough.
TEAM: Office | in
TEAM: Plans the shifts | in
TEAM: Hires the aides | in
STATUS: Looking for an aide who drives, mornings, near the park. Do you know somebody?
STATUS: A wedding in the family? We send somebody to sit with your parents. Write us the date.
STATUS: Half of New Year's Day is taken. Who needs somebody, write today.
FORM: When do you need somebody? | Mornings; Evenings; Nights; Live-in; I'm looking for work
SNIPPET: How it starts | Hi {first}, first we come to your home, that's free. Then you meet the aide. Then you decide.
SNIPPET: Cancel a visit | You can cancel until a day before, just write it here. Later than that it's billed as four hours.
FIRM: Senior Residence | Aides when their own call out
FIRM: Care Office | Sends us families who need hours
NEWS: Before Pesach | Hi {first}, before Pesach everybody wants more hours. Write us your days now, so your own aide is kept for you.
NEWS: New Year's Day | Hi {first}, on New Year's Day the office is closed, but the aides work. Do you need other hours that day?
CAREFUL: Kleegr doesn't do the clock-in that the state asks for, and it gives no advice about anybody's care. It keeps who goes where, who knows about it and what gets billed.
HEARS: home care, homecare, home care agency, home health aide, home health aides, home aides, send aides, aides to homes, hha | aides, aide, caregiver, caregivers, live-in
`;
