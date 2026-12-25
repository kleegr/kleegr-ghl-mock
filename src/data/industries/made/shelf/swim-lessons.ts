export default `
KIND: class
TRADE: Swim lessons | Teaches children and adults to swim, in an indoor pool
NAME: First Splash Swim
WORK: Swimmer | Swimmers
STEP: Asked; First try; Price is out; Lane is saved; In the water; Swims alone; Afraid of water
WAITS: Price is out | Lane is saved
PRICE: Group lesson, one time | 38 | 30 | Four in the water with one teacher
PRICE: Ten group lessons | 340 | 30
PRICE: Private lesson | 85 | 30 | One child, one teacher, one lane
PRICE: A school morning in the pool | 520 | 150 | Up to twenty children, three teachers
PRICE: First look, which group | 0 | 15
EXTRA: Goggles that don't leak | 16
EXTRA: Swim cap in the group's color | 9
QUIET: ten lessons for two boys | 680 | 16 | Hi {first}, we start in the shallow end. Two places are left, should I keep them? | Shallow? I was sure you start in the deep end! Yes, keep both. | They thought you start in the deep end.
OWES: four private lessons | 340 | 22 | Just paid it. The bill went through the wash with the towels!
CLAIM: a private lesson, on the steps | 85 | My son sat on the steps the whole time. For that I pay $85? | A lesson that started counts, also if a child only sits on the steps. | True, I signed it. And today he wants to go back in!
CALL: Hi, we have a pool in the backyard now, and nobody can swim. How fast can they learn? | Learning before the summer
LIST: Lanes and groups | Place
COLUMN: Next time | date
COLUMN: Good to know | text
COLUMN: Cap | choice | White/Yellow/Blue/Red
COLUMN: Lessons left | number
STANDS: Waits for a place/First try/Test today/Passed/In the group
ROW: Blue caps, 5 o'clock | 0 | One length without stopping | Blue | 3 | Test today
ROW: White caps, 4 o'clock | -4 | Full, somebody has to move up | White | 10 | Waits for a place
ROW: Yellow caps, 4:30 | 1 | Lets go of the wall already | Yellow | 6 | First try
ROW: Red caps, 6 o'clock | 0 | Jumps in, forgets to breathe out | Red | 1 | Test today
ROW: The private lane, 3:30 | 2 | Doesn't put the face in | White | 4 | First try
ROW: The women's evening lane | 3 | Never learned, very brave | Yellow | 8 | Waits for a place
ROW: Yellow caps, early group | 2 | Kicks from the knee | Yellow | 5 | Passed
ROW: White caps, two cousins | 6 | Only holding hands | White | 9 | Waits for a place
ROW: Blue caps, late group | -6 | Swims like a fish | Blue | 7 | In the group
ACT: Waits for a place | A place opened | First try | Hi {first}, a place opened: {what}. Come and try it once, then you decide. | Yes! The towel is packed since the summer
ACT: First try | It's the right group | In the group | Hi {first}, that went well. The right group is {what}. Next time bring goggles. | We heard all about it. Twice
ACT: Test today | Passed | Passed | Hi {first}, passed! No wall, no noodle, no help. Next time it's a new cap. | There's screaming in my back seat. Happy screaming!
ACT: Passed | Give the new cap | In the group | Hi {first}, the new cap is on. From now on: {what}, same teacher. | The cap stays on at supper too
MESS: How was the test? In the car all I hear is, fine | 1 | You're standing in the water, the phone is on a chair.
PAPER: Pool rules and lessons | Ten lessons are $340 and good for four months. If the pool has to close, you get the lesson back.
HELLO: Is it for a child or for you, and is it the first time in the water?
ASKS: Hi, do you have hours only for girls? Seven years old, a little scared
JOB: ten lessons, three sisters | 1020 | 1
JOB: six years old, first time | 340 | 1
JOB: a father who never learned | 340 | 1
JOB: private, afraid of the water | 340 | 2
JOB: twins, one teacher | 680 | 2
JOB: a school, every second week | 1040 | 3
JOB: ten lessons before camp | 340 | 3
JOB: the red caps, evenings | 340 | 4
JOB: learn to dive in | 170 | 5
JOB: ten lessons, a grandmother | 340 | 6
JOB: one time, only the steps | 38 | 7
VISIT: First time in the water
VISIT: Which group fits
VISIT: Private lesson, 30 minutes
VISIT: Test for the blue cap
VISIT: Lesson for two brothers
VISIT: Morning with a school
VISIT: Make up a lesson
CALENDAR: Lessons
CALENDAR: First look
CALENDAR: Lane rented out
CHAT: whatsapp | Is the water warm? We have one who won't go in if it's cold | 88 degrees. Colder than the bath, warmer than the ocean | Ok, one foot will be tried
CHAT: sms | We forgot the goggles. Can we come anyway? | Sure, we have a box full of forgotten ones | That's probably where ours are
CHAT: whatsapp | How many lessons until my son can swim? | Most do a length after about twenty. The first ten are for not being scared | Good to hear it straight
CHAT: email | We're a school with forty boys. Can they come in two groups? | Gladly. Two mornings, twenty boys each, $520 a morning | Send it in writing, please
CHAT: webchat | Is there a woman lifeguard at the women's hours?
CHAT: sms | Did anybody find one small blue flip flop?
CHAT: whatsapp | Hair is still wet and it's freezing out. Do you have a dryer?
TICKET: Wrong bag went home | We have a green bag with somebody's towel and snack. Who has ours?
TICKET: Five in the group | You said four children to one teacher. I counted five today. What happened?
TICKET: The pool was closed | We stood at the door with three kids and towels. Do we get that lesson back?
TASK: Test the water, twice a day
TASK: Order yellow caps, small
TASK: Find a teacher for the evening lane
TASK: Empty the lost and found box
TASK: Write to who has two lessons left
TASK: Move four children up a group
TASK: New rope between lanes two and three
PROJECT: The summer list | Everybody wants to swim before camp starts. The groups have to stand before Pesach.
PROJECT: A second changing room | So one group can come while the other one dries.
REVIEW: 5 | Two lessons of screaming. Now we can't get our daughter out of the water.
REVIEW: 5 | I'm 44, and I learned to swim. Nobody laughed, except me.
REVIEW: 4 | Very good teachers. Bring your own hair dryer.
REVIEW: 5 | They told us to wait half a year with the little one. They were right.
REVIEW: 2 | Nice lessons, but the group changed the hour and we heard it in the parking lot.
KNOW: How many are in a group? | Four, with one teacher in the water. The lesson is 30 minutes and costs $38.
KNOW: Are there separate hours? | Yes. Girls and women have their own days with a woman teacher, boys and men theirs.
KNOW: From what age? | Four for a group. With three, one private lesson first, $85.
KNOW: What if we miss one? | Tell us by noon, and you get it back within four months.
KNOW: What do we bring? | Goggles, a towel and warm clothes for after. The cap is $9, and the color is the group.
GAP: Do you also come to a pool in the backyard?
GAP: Can I sit inside and watch?
RULE: Tomorrow is swimming | 1 day before Next time | Hi {first}, tomorrow is swimming! Goggles, towel, and a hat for the way home.
RULE: The lane is yours | moves to Lane is saved | Hi {first}, the place is yours. The first time, please come ten minutes before.
RULE: And now? | moves to Swims alone | Hi {first}, a whole length, alone! The next group is diving and breathing. Should I save a place?
TEAM: Front desk | in
TEAM: Girls and women | in
TEAM: Boys and men | in
STATUS: Today three children swam a whole length for the first time. One wants to go again right now.
STATUS: Two places left for the white caps. Write "white" and I keep one for you.
STATUS: Lost and found: nine goggles, and one shoe. How do you go home with one shoe?
FORM: Who wants to learn? | Child, never tried; Child, swims a little; Teenager; Adult; A school
SNIPPET: What to bring | Hi {first}, goggles, a towel, and a hat for after. We have the cap, it's $9.
SNIPPET: Which group | White is the first time, yellow lets go of the wall, blue swims a length, red dives.
FIRM: School | Twenty children, every second week
FIRM: Day camp | Swim tests before the summer
NEWS: Before the summer | Hi {first}, camp comes faster than you think. Ten lessons now, and the lake is no problem. Which hour is good?
NEWS: New hours | Hi {first}, from next month there's an early group, right after school. Ten places. You hear it before everybody else.
CAREFUL: Kleegr doesn't watch the water. That's always a person at the pool. Never say how fast a child will learn, or that somebody is safe in the water now.
HEARS: swim lessons, swimming lessons, swim school, swim teacher, swimming teacher, swim instructor, swimming instructor, teach swimming, teach kids to swim, swim classes, swim coach, teach swim, learn to swim | lessons in the pool, swim
`;
