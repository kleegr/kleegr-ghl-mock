export default `
KIND: events
TRADE: Event planning | Plans weddings, bar mitzvahs and company dinners, from the hall to the last chair
NAME: Every Last Napkin
WORK: Party | Parties
STEP: First coffee; Saw the ideas; Price is out; We're planning; Everything is booked; Beautiful, and paid; Does it alone
WAITS: Price is out | We're planning
PRICE: Chasuna from A to Z | 6500 | 90 | Hall, vendors, lists, and we're there all day
PRICE: Only the day itself | 1800 | 600 | You planned it, we run it
PRICE: Bar mitzvah, colors and tables | 2900 | 90
PRICE: Company dinner, 200 people | 4800 | 90 | Hall, food, stage and name tags
PRICE: First coffee | 0 | 45 | Bring a date and a number
EXTRA: One more seating plan | 75
EXTRA: Table with the name cards | 320
QUIET: a chasuna from A to Z | 6500 | 26 | Hi {first}, you can keep your own caterer, I work with everybody. Should we start? | My cousin is the caterer, and I was scared to tell you. Yes, please! | They had a cousin who caters, and didn't say it.
OWES: a dinner for 200 people | 4800 | 29 | Just paid it. Everybody on the committee thought somebody else did.
CLAIM: two more seating plans | 150 | A hundred fifty dollars? You only moved two names! | Two seating plans are in the price. Every one more is $75. | Fine. But that was my aunt, she moved three times.
CALL: My daughter got engaged last night! We have no hall, no date, nothing. Where do I start? | A brand new chasuna
LIST: Vendors to confirm | Vendor
COLUMN: Confirm by | date
COLUMN: For which party | text
COLUMN: Comes at | text
COLUMN: Costs | money
STANDS: Prices are coming/They're deciding/Ordered/Confirmed/Was there
ROW: Flowers for the chuppah | -2 | Chasuna, 420 guests | 2:00 | 3400 | Prices are coming
ROW: Two buses from Brooklyn | 0 | Chasuna, 420 guests | 4:30 | 1900 | Ordered
ROW: Tablecloths in dusty blue | 1 | Bar mitzvah, 180 guests | 11:00 | 640 | They're deciding
ROW: 420 name cards | 3 | Chasuna, 420 guests | The day before | 315 | Ordered
ROW: Stage and two screens | 5 | Company dinner | 10:00 | 2750 | Prices are coming
ROW: Candy table for the kids | 2 | Bar mitzvah, 180 guests | 5:00 | 380 | They're deciding
ROW: Hall with the side room | 0 | Vort, 90 guests | 3:00 | 1800 | Confirmed
ROW: Coat room for 200 | 6 | Company dinner | 6:00 | 420 | Ordered
ROW: Parking for 90 cars | -4 | School dinner | 5:30 | 950 | Was there
ACT: Prices are coming | Three prices are in | They're deciding | Hi {first}, three prices are in for the {what}. I'd take the middle one, I'll tell you why. | My father likes the cheapest one. Of course
ACT: They're deciding | They chose | Ordered | Hi {first}, I ordered the {what}, just the way you chose. Please don't ask your sister any more. | Too late. She has an opinion
ACT: Ordered | It's confirmed | Confirmed | Hi {first}, the {what}: ordered, confirmed, and I have it in writing. Go back to sleep! | Now I can. Wait, and the flowers?
ACT: Confirmed | They showed up | Was there | Hi {first}, the {what}: in place, and checked. Don't come and look, go get dressed. | I'm dressed since noon. I can't sit!
MESS: I'm up since three. Did anybody order the buses from Brooklyn?? | 2 | You leave one customer and open another one's binder.
PAPER: Planning agreement | All meetings and two seating plans are in the price. Every one more is $75. A third now, a third one month before, the rest a week after.
HELLO: Do you have a date already, or do we start with that?
ASKS: Hi, can you plan only half? I have a hall and nothing else
JOB: a chasuna in the fall | 6500 | 1
JOB: only the day, 350 guests | 1800 | 1
JOB: an opening for a clinic | 2400 | 1
JOB: a bar mitzvah in blue | 2900 | 2
JOB: a vort in nine days | 1200 | 2
JOB: a company dinner, 200 people | 4800 | 3
JOB: a chasuna with two caterers | 7200 | 3
JOB: a bas mitzvah with lemons | 2400 | 4
JOB: a school dinner, one stage | 5200 | 5
JOB: an upsherin in the backyard | 950 | 6
JOB: a chasuna for 600 | 8900 | 7
VISIT: First coffee, both mothers
VISIT: Look at two halls
VISIT: Choose the tablecloths
VISIT: Go over the guest list
VISIT: Walk through the hall
VISIT: Meet the florist
VISIT: Seating plan, first try
CALENDAR: Meetings
CALENDAR: Halls
CALENDAR: The day itself
CHAT: whatsapp | How many really come if we invite 400? | About 340. And 20 who never answered come anyway | I know exactly which 20
CHAT: sms | What if it rains on the chuppah? | The side room is ready. I decide at 2 o'clock, not you | That's why I took you
CHAT: whatsapp | My mother in law wants pink and my daughter wants blue. Help! | I'll call your mother in law. She gets the candy table | You're worth every dollar
CHAT: email | Can you plan our company dinner in March? 200 people. What do you charge? | $4,800, with the hall, the food and the stage. First coffee is free | Would next week be good?
CHAT: whatsapp | Who walks in first, the grandparents or the flower girls?
CHAT: sms | I counted again. It's 431, not 420
CHAT: instagram | Where did you get those tables with the lemons on them?
TICKET: Who made table 14? | My cousins sat with people they never saw before. How did that happen?
TICKET: Bus on the wrong corner | The bus from Brooklyn waited two corners away. Twelve people came by car.
TICKET: Sixty little boxes left over | There were 60 gift boxes left on the table. Does somebody have them?
TASK: Ask the hall about the side room
TASK: Print table 14 again
TASK: Call eleven people who didn't answer
TASK: Send both bus drivers the times
TASK: Pack the box: pins, tape, tissues
TASK: Get three prices for flowers
TASK: One timeline to all the vendors
PROJECT: Our own vendor list | Who comes on time, who picks up the phone, and what they really cost.
PROJECT: No more binders | Every party on one page, so the hall list isn't in somebody's car.
REVIEW: 5 | I was a guest at my own daughter's chasuna. That's what I paid for.
REVIEW: 5 | The flowers went to the wrong hall. I heard about it a week later.
REVIEW: 4 | It was perfect. I asked the same thing forty times and got forty answers.
REVIEW: 5 | 200 people, six speeches, and we were done on time. Never happened before.
REVIEW: 2 | Lovely evening, but the buses were my headache until the last minute.
KNOW: What does it cost to plan a chasuna? | $6,500 from A to Z. Only the day itself is $1,800.
KNOW: Can I keep my own caterer? | Yes, also your cousin. We work with everybody, and it doesn't cost a dollar more.
KNOW: How early do I have to start? | Six months for a chasuna, three for a bar mitzvah. We also did one in 19 days.
KNOW: Are you there the whole evening? | From the first truck to the last coat. Two of us, and three from 400 guests.
KNOW: How many seating plans can I make? | Two are in the price, every one more is $75. The hall needs it 2 days before.
GAP: Do you also plan a chasuna in Israel?
GAP: Can you send out the invitations for us?
RULE: Yes or no by tomorrow | 1 day before Confirm by | Hi {first}, by tomorrow they need a yes or a no. Please don't ask anybody new.
RULE: Now it starts | moves to We're planning | Hi {first}, we're planning! This week only three things: the hall, the date, and how many people.
RULE: Everything is booked | moves to Everything is booked | Hi {first}, everything is booked. If somebody calls you now, just say: talk to my planner.
TEAM: Office | in
TEAM: Planner | out
TEAM: Runs the day | out
STATUS: 420 name cards, one seating plan, and one aunt who moved three times.
STATUS: In our box tonight: pins, tape, tissues, a spare bow tie. All four were needed.
STATUS: One Sunday in June is still free. Who got engaged?
FORM: What do you have already? | Only a date; A date and a hall; Everything but the nerves; Nothing yet; It's for a company
SNIPPET: First coffee | Hi {first}, bring three things: a date, about how many people, and the number you don't want to go over.
SNIPPET: When a vendor calls you | Hi {first}, you don't have to answer them. Say: talk to my planner. That's the whole sentence.
FIRM: Company | The yearly dinner, 200 people
FIRM: School | A dinner with a stage
NEWS: Somebody got engaged? | Hi {first}, June is nearly full. If somebody in the family got engaged, the first coffee is on us, and the list starts there.
NEWS: Company dinners | Hi {first}, is your company making a dinner this spring? The good halls go first. $4,800 for 200 people, and you just show up.
CAREFUL: Kleegr doesn't choose vendors and can't promise that they show up. It keeps who's booked, for when, for how much, and who confirmed.
HEARS: event planner, event planners, event planning, party planner, party planning, wedding planner, wedding planning, plan weddings, plan parties, plan events, i plan simchas, event coordinator | events, simchas
`;
