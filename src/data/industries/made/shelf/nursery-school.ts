export default `
KIND: class
TRADE: Nursery school | Threes, fours and fives, a few hours every day, before they go to the big school
NAME: Small Steps
WORK: Child | Children
STEP: Called; Came to see; Forms are out; Place is held; Papers are in; Started; Stays home this year
WAITS: Forms are out | Place is held
PRICE: The threes, mornings, a month | 480 | 30 | Nine to one
PRICE: The fours, until 3, a month | 690 | 30 | Lunch from home
PRICE: The fives, full day, a month | 760 | 30 | The year before the big school
PRICE: Two from one house, a month | 1180 | 30 | The second one is less
PRICE: Come and see the rooms | 0 | 20 | Best at ten, when they paint
EXTRA: Early drop, from 8, a month | 90
EXTRA: Bus, both ways, a month | 140
QUIET: a place in the threes for September | 480 | 15 | Hi {first}, there's one place left in the threes. Should I keep it for you? | Yes, keep it! I had the form in my bag all week | The form was lying in a bag.
OWES: two months for the fours | 1380 | 16 | Paid just now. I thought my husband did it, and he thought I did!
CLAIM: a trip he wasn't on | 25 | The class went to the farm and my son was home with a cold. Why did we pay? | The bus was paid for the whole class. The animals cost $11, and that comes off. | Fair. He was at the farm in his dreams.
CALL: Hi, my son turns four in October. Which class is he in, and is there a place? | A place in the fours
LIST: Hooks at the door | Child
COLUMN: First day | date
COLUMN: Still missing | text
COLUMN: Class | choice | Threes/Fours/Fives
COLUMN: A month | money
STANDS: Held/Papers missing/Ready for day one/First weeks/Settled in
ROW: The hook with the lion | -3 | Who picks up on Friday | Threes | 480 | First weeks
ROW: The hook with the duck | 2 | The doctor's form | Threes | 480 | Papers missing
ROW: The hook with the drum | 0 | Spare clothes | Fours | 690 | First weeks
ROW: The hook by the window | 1 | Nothing | Fours | 690 | Ready for day one
ROW: The hook with the bus | 1 | A second phone number | Fours | 830 | Ready for day one
ROW: The hook with the kite | 5 | What he can't eat | Fives | 760 | Papers missing
ROW: The two hooks with stars | 14 | The day they start | Threes | 860 | Held
ROW: The hook with the fish | 0 | The bag from home | Fives | 760 | First weeks
ROW: The hook next to the sink | -20 | Nothing | Fives | 760 | Settled in
ACT: Held | Ask for the papers | Papers missing | Hi {first}, {what} is held for you. Before the first day we need the doctor's form. | The doctor promised it for tomorrow
ACT: Papers missing | Everything is here | Ready for day one | Hi {first}, every paper is here, and {what} is yours. Bring a bag with a name on it. | The bag we chose in July
ACT: Ready for day one | First day today | First weeks | Hi {first}, there's a coat on {what} now. We text you at ten. | I'm looking at the phone already
ACT: First weeks | No more tears | Settled in | Hi {first}, no tears today, and a big wave at the door. | A wave? Now I'm the one crying
MESS: Who's picking him up today, me or my sister? | 3 | Nine coats to close, and the phone buzzes.
PAPER: Parent agreement | After 3:15, pickup is $1 a minute. To give up a place, tell us 30 days before.
HELLO: How old is your child, and for which month?
ASKS: Hi, do you have a place for a boy, three and a half?
JOB: a place in the threes | 480 | 1
JOB: the fours, until 3 | 690 | 1
JOB: two from one house | 1180 | 1
JOB: the fives, full day | 760 | 2
JOB: the fours, with the bus | 830 | 2
JOB: threes, three mornings | 320 | 3
JOB: twins in the threes | 860 | 3
JOB: a place from January | 480 | 4
JOB: the fives, early drop | 850 | 5
JOB: two cousins, one class | 1380 | 6
JOB: a boy who starts late | 690 | 7
VISIT: Come and see the rooms
VISIT: First hour, with Mommy
VISIT: Talk with the teacher
VISIT: Sign the parent papers
VISIT: See the bus and the gate
VISIT: Tour, two families
VISIT: Meet the class of the threes
CALENDAR: Come and see
CALENDAR: First days
CALENDAR: Parent talks
CHAT: whatsapp | Did he eat? He told me he only had a pickle | Half a sandwich, and two pickles. The second one wasn't his | That's my son
CHAT: sms | Running late, ten minutes! | Thanks for telling us. He's feeding the fish, no hurry | The fish will be round by the time I come
CHAT: whatsapp | Is it pajama day today or tomorrow? | Tomorrow. Today is only for shoes that fit | Ok, turning the car around
CHAT: email | Can I have a paper with everything we paid this year? It's for the taxes | It's attached, with our tax number on it | Perfect, thank you
CHAT: webchat | From which age do you take them?
CHAT: whatsapp | We came home with a coat that isn't ours. Same color, much cleaner
CHAT: sms | My mother picks her up today. She'll say she's the sister
TICKET: The wrong coat | We have a blue one, size 5. Ours was blue too, with a torn pocket.
TICKET: I didn't hear about the trip | Everybody had boots on, and mine came in slippers. How do you tell us?
TICKET: Late pickup on the bill | It was six minutes, not ten. Can you look again?
TASK: Ask for five doctor's forms
TASK: Order glue and big paper
TASK: Find somebody for the threes on Tuesday
TASK: Print who may pick up whom
TASK: Send the slip for the farm
TASK: Fix the lock of the gate
TASK: Call three families back about September
PROJECT: A third class in September | Fourteen families are waiting, and the room upstairs is empty.
PROJECT: Ready for the inspection | Every child's file complete, before somebody knocks.
REVIEW: 5 | On the bus he waves with both hands. I get one finger.
REVIEW: 5 | They texted me a picture at ten, and I could breathe again.
REVIEW: 4 | Wonderful teachers. We own three lunch boxes now, none of them ours.
REVIEW: 5 | She sings all day what she learned there. All day.
REVIEW: 2 | The teachers are good. But that they close at 12, I heard at 12.
KNOW: How do I keep a place? | With $150. It comes off the first month.
KNOW: In which class is my child? | It goes by the age on December first. Write us the birthday, and we tell you.
KNOW: What if I'm late for pickup? | After 3:15 it's $1 a minute. Write us, so he doesn't stand at the window.
KNOW: What do I have to bring? | Lunch without nuts, spare clothes and a bag, with a name on everything.
KNOW: Do we pay when we're away? | Yes. The place stays yours, so the month stays the same.
GAP: Do you take a child who isn't trained yet?
GAP: Is there something in the summer too?
RULE: Three days to go | 3 days before First day | Hi {first}, three days to go! Is the doctor's form here? Without it we can't start.
RULE: The place is yours | moves to Place is held | Hi {first}, the place is yours. Please write us who may pick up, with last names.
RULE: The first week | 6 days after First day | Hi {first}, the first week is over! What does your child tell at home? Write us.
TEAM: Office | in
TEAM: Teachers | in
TEAM: Bus | out
STATUS: Fourteen little boots at the door, and nobody knows whose is whose.
STATUS: One place left in the fours for January. Write "place" and come see it.
STATUS: Today we made soup. It's mostly carrots, and very orange.
FORM: How old is your child? | Two; Three; Four; Five
SNIPPET: What to bring | Hi {first}, lunch without nuts, spare clothes and a bag. A name on everything. Really, everything.
SNIPPET: Who picks up | Only the people on your paper can pick up. Is it somebody else today? Write us the name first.
FIRM: School | Children who go up to the first grade
FIRM: Office | Children of the people who work there
NEWS: Closed days | Hi {first}, here are the closed days for the whole year. Put them on the fridge before you book anything.
NEWS: Places for September | Hi {first}, the places for September open next week. The families we know come first. Should we hold one?
CAREFUL: Kleegr doesn't watch the children and doesn't know who's in the room. It keeps the places, the papers and what each parent heard.
HEARS: nursery school, preschool, pre school, playgroup, play group, kindergarten, head start | threes, fours, little children before the big school
`;
