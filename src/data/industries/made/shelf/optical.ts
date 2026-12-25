export default `
KIND: order
TRADE: Glasses and frames | Makes glasses for the whole family, and fixes the ones somebody sat on
NAME: Clear Side Optical
WORK: Pair | Pairs
STEP: Asked; Tried frames on; Price is out; Ordered; Lenses came in; Picked up and paid; Bought them online
WAITS: Price is out | Ordered
PRICE: Glasses for a child | 140 | 30 | With a second look if they break in a year
PRICE: Glasses, frame and thin lenses | 285 | 40 | Ready in about six days
PRICE: Fix a frame, solder or screw | 25 | 15
PRICE: Safety glasses for a whole crew | 1100 | 60 | Ten pairs, everybody with his own numbers
PRICE: Second pair, same numbers | 95 | 20 | For the car, the bag or the shul
EXTRA: Case that doesn't bend | 12
EXTRA: No glare on the lenses | 45
QUIET: four pairs for four boys | 560 | 15 | Hi {first}, the four frames are still in their tray. Should I order the lenses? | One of them wanted blue, then not blue. It's blue. Yes, order! | One boy couldn't decide on a color.
OWES: safety glasses for a crew of ten | 1100 | 27 | Just paid it. The boss couldn't read the bill, now he can!
CLAIM: a second frame after the dog | 85 | It broke in half a year. You said they're covered! | One new frame in the first year is free, the second one is $85. | It was the second one, true. The dog likes your frames.
CALL: My son sat on his glasses again. Can you fix them today, he has a test tomorrow? | Glasses somebody sat on
LIST: Pairs in work | Pair
COLUMN: Promised for | date
COLUMN: What's missing | text
COLUMN: In which tray | choice | Front/Back/Lab
COLUMN: Price | money
STANDS: Waits for the numbers/Lenses ordered/On the bench/Ready/Picked up
ROW: The blue ones for a boy | 0 | Left lens | Front | 140 | On the bench
ROW: The thin gold frame | -2 | Lab sent the wrong pair | Lab | 340 | Lenses ordered
ROW: The three alike, sisters | 2 | Nothing, all here | Front | 420 | On the bench
ROW: The heavy black ones | 1 | One screw | Front | 285 | On the bench
ROW: The reading pair, times two | 4 | Lenses | Lab | 190 | Lenses ordered
ROW: The ones the dog had | 0 | The whole left side | Back | 85 | Waits for the numbers
ROW: The crew's ten pairs | 6 | Numbers of three men | Back | 1100 | Waits for the numbers
ROW: The sunglasses for the road | -1 | Nothing, call them | Front | 210 | Ready
ROW: The round ones, brown | -5 | Nothing | Front | 260 | Picked up
ACT: Waits for the numbers | Got the numbers | Lenses ordered | Hi {first}, I got the numbers from your doctor's office. The lenses for {what} are ordered. | You called them? Thank you!
ACT: Lenses ordered | The lenses came | On the bench | Hi {first}, the lenses for {what} are here. I put them in today. | He's walking around with tape. Hurry!
ACT: On the bench | They're ready | Ready | Hi {first}, {what}: done and polished, {price}. Come in so I can fit them on the ears. | We're coming right after cheder
ACT: Ready | They fit | Picked up | Hi {first}, wear them two days. If they slide or press, come in, that's $0. | He sees the leaves on the trees now!
MESS: He has a test tomorrow and sees nothing. Are they ready? | 1 | You leave the bench with one lens in and one lens out.
PAPER: Glasses order | Lenses are cut for you, so they can't go back. A child's frame that breaks in the first year is changed once for $0.
HELLO: Is it a new pair, or something we should fix?
ASKS: Hi, do you have frames that a six year old can't break?
JOB: glasses for a first grader | 140 | 1
JOB: a frame that's in two pieces | 25 | 1
JOB: the same pair once more | 95 | 1
JOB: thin lenses for strong numbers | 385 | 2
JOB: glasses for three sisters | 420 | 2
JOB: reading glasses for the shul | 95 | 3
JOB: a gold frame from a grandfather | 165 | 3
JOB: sunglasses with his numbers | 210 | 4
JOB: safety glasses for ten men | 1100 | 5
JOB: a new pair before the wedding | 340 | 6
JOB: a frame seen for half the price | 260 | 7
VISIT: Try on frames, four kids
VISIT: Pick up, and fit on the ears
VISIT: Fix the left side
VISIT: Measure for thin lenses
VISIT: Safety glasses at the warehouse
VISIT: Choose a frame, second time
VISIT: Tighten all the screws
CALENDAR: Try frames on
CALENDAR: Pick up
CALENDAR: Fix it now
CHAT: whatsapp | He sat on them. Can you still save them? | Send me a picture. If the lens is whole, it's $25 and 15 minutes | Whole! We're in the car
CHAT: sms | Do I need a new exam for a second pair? | Not if your paper isn't older than a year | It's from the summer. Great
CHAT: email | We need safety glasses for ten men, seven of them with numbers | $1,100 for all ten. We come to you and measure everybody | Sunday morning works
CHAT: whatsapp | They slide down when I learn | Come in, two minutes at the heater, $0 | Coming at lunch
CHAT: sms | My wife says the brown ones, I say the black ones
CHAT: webchat | Do you make lenses for a frame I have already?
CHAT: instagram | Are those round ones still there?
TICKET: One side is higher | They sit crooked. When I look straight everybody else is crooked.
TICKET: Scratch on a new lens | I saw it the first evening, on the right side, a small line.
TICKET: Nobody called me | You said Tuesday, I came Tuesday, and the lenses were still on the way.
TASK: Call the lab about the gold frame
TASK: Ask three doctors for numbers
TASK: Small screws, order a new box
TASK: Clean every mirror in front
TASK: Send back the wrong lenses
TASK: Bend the new boys' frames
TASK: Count cases, we're low on red
PROJECT: A wall only for kids | Low enough that they take the frames themselves, and hard to break.
PROJECT: Every pair in one list | Which tray, what's missing, and who was told.
REVIEW: 5 | Five kids with glasses. They know each frame, and which kid sat on it.
REVIEW: 5 | They told me the cheaper lens is enough. Who does that?
REVIEW: 4 | Beautiful frames. Took eight days and not six.
REVIEW: 5 | Broke at 3, fixed by 3:20. He made it to the wedding pictures.
REVIEW: 2 | The lab sent the wrong pair, and I was the one who noticed.
KNOW: How long does a pair take? | About six days. Strong numbers or thin lenses, up to ten.
KNOW: What if a child breaks them? | One new frame in the first year is $0. The second one is $85.
KNOW: Can you put new lenses in my frame? | Yes, from $95, if the frame can still take the heat.
KNOW: Do I need an appointment? | For fixing no. For trying frames on, take one, about 30 minutes.
KNOW: Can you get my numbers yourself? | Yes. Tell us which doctor, we call, usually the same day.
GAP: Do you do eye exams here?
GAP: Do you buy old gold frames?
RULE: They're ready | moves to Lenses came in | Hi {first}, your lenses came in. We put them in today and write you when you can come.
RULE: Do they sit right? | moves to Picked up and paid | Hi {first}, do they slide or press anywhere? Come by, it takes two minutes and costs $0.
RULE: One day before | 1 day before Promised for | Hi {first}, your glasses should be ready tomorrow. Don't come before I write, I look them over first.
TEAM: Front, helps choose | in
TEAM: Bench, puts lenses in | in
TEAM: Orders and phone | in
STATUS: On the bench today: a frame that was under a bus. The boy is fine, the frame soon too.
STATUS: Kids' wall is full again. They bend, and they bend back.
STATUS: Glasses sliding? Two minutes at the heater, and you can look down again.
FORM: What do you need? | New glasses; For a child; Fix a pair; Same pair again; Safety glasses
SNIPPET: Picture first | Hi {first}, please send a picture of the frame, and one of the lens up close. I tell you if we can save it.
SNIPPET: Your numbers | Which doctor were you at? We call them for the numbers, you don't have to drive anywhere.
FIRM: Contractor | Safety glasses with everybody's numbers
FIRM: School | A box of straps, cases and small screws
NEWS: Before school starts | Hi {first}, before the first day we fix and tighten every pair for $0. Bring the whole gang on Sunday morning.
NEWS: One for the bag | Hi {first}, we have your numbers here. A second pair is $95. Good to have, before somebody sits down.
CAREFUL: Kleegr doesn't check eyes and gives no advice about them. It keeps whose pair lies in which tray, what's missing, and who was told.
HEARS: optical, optician, opticians, eyeglasses, eyeglass, glasses store, glasses and frames, eyewear, frames and lenses, make glasses, sell glasses | glasses, lenses
`;
