export default `
KIND: class
TRADE: Day care | Takes care of babies and little ones while their parents work
NAME: Little Cubbies
WORK: Place | Places
STEP: Called; Came to see; Price is out; Place is held; Papers are in; Started; Bubby took over
WAITS: Price is out | Place is held
PRICE: A baby, full day, a month | 1850 | 30 | Four babies to one person, never more
PRICE: A toddler, full day, a month | 1600 | 30 | Lunch from home
PRICE: The threes, until 3, a month | 1150 | 30
PRICE: Two places for an office, a month | 3400 | 45 | Held for your workers
PRICE: Come and see the rooms | 0 | 20 | Best in the morning, then you hear the truth
EXTRA: Warm lunch, a month | 120
EXTRA: Stay until 6, one day | 18
QUIET: a crib for a baby, three days | 1150 | 18 | Hi {first}, the crib by the door is still free. Should I keep it? | Yes! My boss only told me this morning when I start. Keep it! | They were waiting for a date from the boss.
OWES: the month for two kids | 2750 | 11 | Just paid it. I'm at your door twice a day and forget every time!
CLAIM: the whole month | 1600 | We're in Florida for ten days. Why do I pay the whole month? | The month is paid in full, also when a child is away. | Fine, there it is. I'll bring you an orange.
CALL: Hi, I'm going back to work in three weeks. Do you have a place for a baby? | A baby place
LIST: Cribs and cots | Place
COLUMN: First day | date
COLUMN: Still missing | text
COLUMN: Room | choice | Babies/Toddlers/Twos/Threes
COLUMN: A month | money
STANDS: Held/Papers missing/Ready for day one/First days/Settled in
ROW: The crib by the window | -2 | The baby in it moves up first | Babies | 1850 | Held
ROW: The crib in the corner | 3 | The doctor's form | Babies | 1850 | Papers missing
ROW: The green cot | 0 | Spare socks | Toddlers | 1600 | First days
ROW: The blue cot | 1 | Nothing | Toddlers | 1600 | Ready for day one
ROW: The chair by the fish | 0 | Who picks up at 3 | Threes | 1150 | Ready for day one
ROW: The red cubby | 5 | A second phone number | Twos | 1600 | Papers missing
ROW: The crib under the clock | 12 | A start date from work | Babies | 1850 | Held
ROW: The three-morning cot | 0 | The blanket from home | Twos | 980 | First days
ROW: The two twin cribs | -9 | Nothing | Babies | 3500 | Settled in
ACT: Held | Ask for the papers | Papers missing | Hi {first}, {what} is held for you. Before day one we need the doctor's form. | The doctor's office promised it for today
ACT: Papers missing | Everything is here | Ready for day one | Hi {first}, every paper is here, and {what} is yours. Please write a name on everything. | On the socks too? Ok.
ACT: Ready for day one | First day today | First days | Hi {first}, {what} is waiting. One kiss, one wave, and go. I text you soon. | The wave I can do. We'll see about go.
ACT: First days | The crying stopped | Settled in | Hi {first}, it stopped before you found your keys. We're having breakfast now. | Thank you! Now I can stop too.
MESS: Did the crying stop? I'm still sitting in the car outside | 3 | You have one on each arm, and the phone buzzes.
PAPER: Parent agreement | After 5:30, pickup is $2 a minute. To give up a place, tell us 30 days before.
HELLO: Is it for a baby, or for somebody who walks already?
ASKS: Hi, do you have a place for a one year old, three days?
JOB: a crib for a newborn | 1850 | 1
JOB: a toddler, full day | 1600 | 1
JOB: two sisters, two rooms | 2750 | 1
JOB: a cot for three mornings | 980 | 2
JOB: a toddler who climbs | 1600 | 2
JOB: twins, full day | 3500 | 3
JOB: a crib, two days | 790 | 3
JOB: the threes, until 3 | 1150 | 4
JOB: two cousins, one room | 1850 | 5
JOB: the twos, four days | 1380 | 6
JOB: a baby, mornings only | 980 | 7
VISIT: Come and see the rooms
VISIT: The first hour, together
VISIT: Talk about moving up
VISIT: Bring blanket and spare clothes
VISIT: Sign the parent papers
VISIT: Tour, for twins
VISIT: Meet the baby room
CALENDAR: Come and see
CALENDAR: First days
CALENDAR: Parent talks
CHAT: whatsapp | Was there a nap today? It's a very long evening here | Ten minutes. There was a truck to push | That explains everything
CHAT: sms | Stuck in traffic, ten minutes late, sorry! | Thanks for telling us. We're putting the blocks away together | At home nobody ever puts blocks away
CHAT: whatsapp | Do we still have diapers? | Three left. Please bring a pack tomorrow | It's in my car all week
CHAT: email | Can I have a paper with everything we paid this year? It's for the taxes | It's attached, with our tax number on it | Perfect, that's all they wanted
CHAT: webchat | Is somebody there already at 7:30 in the morning?
CHAT: whatsapp | We came home with somebody else's shoes. Very nice ones
CHAT: sms | My sister picks up today. Red coat, talks a lot
TICKET: Somebody else's shoes | We have a pink pair, size 6. Ours were pink too. Can you look?
TICKET: Nobody said picture day | Everybody was dressed up, and mine came in pajamas. Can we do one again?
TICKET: Late pickup on the bill | It was eight minutes, not ten. Can you look again?
TASK: Ask for four doctor's forms
TASK: Order wipes, two boxes left
TASK: Find somebody for the early shift
TASK: Move two babies up to toddlers
TASK: Fix the gate at the stairs
TASK: Print who may pick up whom
TASK: Send out the closed days
PROJECT: A second baby room | Four more cribs. Seven mothers are waiting for one.
PROJECT: Ready for the inspection | Every child's file complete, before somebody knocks.
REVIEW: 5 | The first week I cried more than my daughter. They texted me every morning.
REVIEW: 5 | My son runs in and doesn't even turn around. I'm a little insulted.
REVIEW: 4 | Lovely people. I still don't know whose socks we have.
REVIEW: 5 | One picture at lunch, and I can work in peace.
REVIEW: 2 | Good teachers. But that they're closed, I heard in the morning, at the door.
KNOW: How do I keep a place? | With $250. It comes off the first month.
KNOW: What if I'm late for pickup? | After 5:30 it's $2 a minute. Write us, so nobody stands at the window waiting.
KNOW: Do we pay when we're away? | Yes. The place stays yours, so the month stays the same.
KNOW: What do I have to bring? | Diapers, two sets of clothes and a blanket, with a name on everything.
KNOW: How many kids to one teacher? | Four babies, five toddlers or seven threes to one person.
GAP: Can I send my big ones only the week before Pesach?
GAP: Do you take vouchers?
RULE: Three days to go | 3 days before First day | Hi {first}, three days to go! Is the doctor's form here? Without it we can't start.
RULE: The place is yours | moves to Place is held | Hi {first}, the place is yours. Please write us who may pick up, with last names.
RULE: The first week | 6 days after First day | Hi {first}, the first week is over! How is it at home? Write us what you see.
TEAM: Office | in
TEAM: Baby room | in
TEAM: Toddler room | in
STATUS: Two babies move up, so two cribs open. Write "crib" and come see them.
STATUS: Today we painted with spaghetti. Sorry about the sleeves.
STATUS: Found: eleven socks, not one pair. Come and look at pickup.
FORM: How old is your little one? | Not born yet; Under one; One to two; Two to three; Three and up
SNIPPET: What to bring | Hi {first}, diapers, two sets of clothes and a blanket. A name on everything. Really, everything.
SNIPPET: Who picks up | Only the people on your paper can pick up. Is it somebody else today? Write us the name first.
FIRM: Office | Places for workers with babies
FIRM: School | The teachers' babies, until 4
NEWS: Closed days | Hi {first}, here are the closed days for the whole year. Put them on the fridge before you book a flight.
NEWS: Two cribs open | Hi {first}, two babies move up, so two cribs open. Do you know somebody who goes back to work soon?
CAREFUL: Kleegr doesn't watch the children and doesn't know who's in the room. It keeps the places, the papers and what each parent heard.
HEARS: day care, daycare, child care, childcare, playgroup, babysitting group | little ones, toddlers, babies, while the parents work
`;
