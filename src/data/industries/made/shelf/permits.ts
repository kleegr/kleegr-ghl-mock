export default `
KIND: cases
TRADE: Permits and plans | Gets building permits from the town, for homes, stores and builders
NAME: Stamp & File
WORK: Permit | Permits
STEP: Called; Saw the plans; Price is out; Hired us; At the town; Permit in hand; Went there alone
WAITS: Price is out | Hired us
PRICE: Permit for a home | 1950 | 45 | What the town takes comes on top
PRICE: Deck, shed or fence | 950 | 30
PRICE: Old work made legal | 2400 | 60 | Somebody built it, nobody filed it
PRICE: Store or office, plans and permit | 3800 | 60 | For companies, with the meetings
PRICE: Look at your plans | 0 | 20 | We tell you what the town will ask
EXTRA: One more trip to the town | 150
EXTRA: Old plans out of the archive | 85
QUIET: a permit for a finished basement | 1950 | 20 | Hi {first}, your basement plans are still in my folder. What's holding you up? | The taxes! But my neighbor says it's not so bad. Yes, file it! | They were afraid of what it does to the taxes.
OWES: the permit for a deck | 950 | 28 | Just paid it. The deck is finished, I'm sitting on it right now!
CLAIM: what the town took | 640 | You said $1,950. So what's this $640 now? | What the town charges comes on top, exactly what's on their receipt. | Ah, the town. You I can argue with, the town I can't.
CALL: The inspector was here and says I need a permit for the deck. What do I do now? | a deck, no permit
LIST: Permit files | File
COLUMN: Answer promised for | date
COLUMN: What it hangs on | text
COLUMN: What it is | choice | Home/Store/Building
COLUMN: Our price | money
STANDS: Papers missing/Filed/With the examiner/Town has questions/Permit is here
ROW: The deck with a roof | -4 | A letter from the neighbor | Home | 1250 | With the examiner
ROW: The second floor | 0 | Nobody opened it yet | Home | 2400 | Filed
ROW: The store's new door | 2 | Plans without a stamp | Store | 2800 | Papers missing
ROW: The basement with a bathroom | 1 | The survey is from 1988 | Home | 1950 | Papers missing
ROW: The porch for the sukkah | 5 | It's two feet too close | Home | 950 | Town has questions
ROW: The sign over the store | 3 | The landlord has to sign | Store | 650 | Filed
ROW: The building with eight apartments | 14 | The fire plan | Building | 6500 | Town has questions
ROW: The shul's parking lot | 9 | Eleven spots missing | Building | 3800 | With the examiner
ROW: The garage, now a room | -2 | Nothing | Home | 2400 | Permit is here
ACT: Papers missing | It's filed | Filed | Hi {first}, {what} is filed, we have a number. Now the town takes about three weeks. | Three weeks? Ok, I'll tell my contractor
ACT: Filed | The examiner has it | With the examiner | Hi {first}, I was at the window about {what}. The examiner has it. Please, nobody starts yet. | Ok, I'm sending them home
ACT: With the examiner | Questions came back | Town has questions | Hi {first}, the town has two questions about {what}. That's normal. The architect answers them this week. | Only two? I'll take it!
ACT: Town has questions | We got it | Permit is here | Hi {first}, {what} is approved! Hang the permit in the window before anybody lifts a hammer. | Hanging. They start tomorrow at 7!
MESS: Did the town say something? The contractor is standing here with the lumber | 2 | You're at the building department, holding number 47.
PAPER: Filing agreement | $1,950 for a home, half to start. Two rounds of questions from the town are in the price. Nobody builds before the permit is here.
HELLO: Did somebody start building already, or is it still on paper?
ASKS: Hi, do I need a permit for a shed? My neighbor says no
JOB: a deck that's built already | 2400 | 1
JOB: two rooms over the garage | 1950 | 1
JOB: a wig store at home | 3800 | 1
JOB: a basement made legal | 2400 | 2
JOB: a sign with a light | 650 | 2
JOB: a school, eight more classrooms | 6800 | 3
JOB: a driveway, two more cars | 950 | 3
JOB: a kitchen without that wall | 1950 | 4
JOB: a bakery's second oven | 3800 | 5
JOB: a fence by the corner | 950 | 6
JOB: a permit by tomorrow | 1950 | 7
VISIT: Go through the plans
VISIT: Meeting with the examiner
VISIT: Planning board, evening
VISIT: Inspector comes, be there
VISIT: Survey and plans, sign
VISIT: Meet the architect
VISIT: Old plans from the archive
CALENDAR: Plans and papers
CALENDAR: Town and board
CALENDAR: Inspections
CHAT: whatsapp | Can we start with the digging? Only the digging | Not one shovel. Without the permit they stop you, and the fee doubles | Ok, ok. They're drinking coffee
CHAT: sms | What does a survey look like? | A drawing of your lot with every line on it. You got it with the house | Found it, with a coffee stain
CHAT: email | The board meets next week. Do I have to come? | Please yes, and bring the neighbor who likes you | I have one. I'll bring cake
CHAT: whatsapp | The inspector didn't come. We waited all day | I called. They have you for tomorrow between 9 and 12 | Then we wait again
CHAT: sms | There's an orange paper on my door. What's that?
CHAT: whatsapp | How close to the fence can I build?
CHAT: webchat | We're buying a house and the basement isn't on any plan. Is that bad?
TICKET: Wrong lot on the permit | The permit says lot 14, and we're lot 41. Can you fix that before the inspector sees it?
TICKET: Neighbor got a letter first | My neighbor got the town's letter, and now they're angry that I didn't tell them.
TICKET: Three weeks became seven | You said three weeks, and it's seven. My contractor went to another job.
TASK: Ask for the stamp, store plans
TASK: Stand in line for four files
TASK: Letters to neighbors, by certified mail
TASK: Which permits run out this month?
TASK: Call the architect, question number 2
TASK: Insurance paper from the contractor
TASK: Close three permits nobody closed
PROJECT: What every village wants | One list a village, so nobody drives there twice.
PROJECT: Open permits from years ago | Sixty that were never closed. The owners don't know it yet.
REVIEW: 5 | I went to that window four times by myself. They went once.
REVIEW: 5 | They told me before I bought it that the basement isn't legal.
REVIEW: 4 | It took nine weeks. That was the town, but still nine weeks.
REVIEW: 5 | They knew the question before the board asked it.
REVIEW: 2 | We got the permit, but I had to call to hear that it was there.
KNOW: How long does it take? | A deck about three weeks, a second floor six to ten. The town decides, not us.
KNOW: What do you need from me? | The survey, plans with a stamp, and the contractor's insurance. With all three we file the next day.
KNOW: Can we start before the permit is here? | No. In most towns the fee doubles, and they stop the work.
KNOW: What does the town take? | It goes by the size. A deck is about $250, a second floor over $2,000.
KNOW: What if the town says no? | Then we answer. Two rounds of questions are in the price, a third one is $350.
GAP: Will my taxes go up from this?
GAP: Can you talk to my neighbor for me?
RULE: You hear from us | 1 day after Answer promised for | Hi {first}, the town didn't answer in time. We're going there and ask. You don't have to call them.
RULE: Three papers | moves to Hired us | Hi {first}, to file we need three papers: the survey, the plans with a stamp, the contractor's insurance. Which one do you have?
RULE: Close the permit | moves to Permit in hand | Hi {first}, when the work is done, tell us. Somebody has to close the permit, or it comes up the day you sell.
TEAM: Office | in
TEAM: Files and plans | in
TEAM: At the town | in
STATUS: Number 47, and they're at 31. If you need a permit, let me stand here.
STATUS: Buying a house? Ask if the basement is on the plan. Before you fall in love.
STATUS: Approved today: a porch, a bakery and eight apartments. Everybody breathe out.
FORM: What do you want to build? | A deck or a shed; One more floor; A basement; A store; It's built already
SNIPPET: Please don't start | Hi {first}, please don't start before the permit hangs in the window. Not even the digging.
SNIPPET: Why it takes so long | It's lying at the town, in the order it came. We go there every week and ask, so nobody forgets it.
FIRM: Builder | Nine houses, every permit on time
FIRM: Architect | They draw it, we carry it
NEWS: Building in the spring | Hi {first}, who wants to build in April files in January. In the spring the line at the town goes out the door.
NEWS: Open permits | Hi {first}, thinking of selling? First let us look if there's an old permit that nobody closed. It takes two days.
CAREFUL: Kleegr doesn't know what a town will answer and can't see into its system. Never say that something gets approved, or that work can start.
HEARS: building permits, building permit, permit expeditor, expeditor, expediter, expediting, permit expediting, i do permits, we do permits, get permits, pull permits, file permits, file plans | permits, plans and permits, building department, violations
`;
