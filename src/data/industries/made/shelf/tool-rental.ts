export default `
KIND: rent
TRADE: Tool and machine rental | Rents out tools and machines to contractors and to people who fix their own house
NAME: Borrowed Muscle Rentals
WORK: Rental | Rentals
STEP: Asked for one; Checking the yard; Price is out; Booked; Out working; Came back; Bought their own
WAITS: Price is out | Booked
PRICE: Jackhammer, one day | 85 | 15 | With three bits
PRICE: Floor sander, one day | 72 | 15 | You pay only for the paper you use
PRICE: Mini excavator, one day | 385 | 30 | Two buckets
PRICE: Scissor lift, a week | 420 | 30 | For companies, brought and picked up
PRICE: Heater for a building site, a week | 240 | 20
EXTRA: Bring and pick up | 110
EXTRA: Diamond blade | 45
QUIET: a mini excavator for three days | 990 | 15 | Hi {first}, the mini excavator is in the yard. Do you still have to dig? | Yes, send it! They finally came and marked the gas line. | They were waiting for the gas line to be marked.
OWES: a scissor lift for two weeks | 840 | 26 | Just paid it. I was standing up on that lift the whole time, sorry!
CLAIM: cleaning a concrete mixer | 60 | Sixty dollars for cleaning? I only used it for an hour! | Machines that come back with concrete in them cost $60 to clean. | All right, it was a long hour. I'm paying.
CALL: Hi, do you have a jackhammer for tomorrow? And does it fit in a minivan? | A jackhammer for tomorrow
LIST: Machines this week | Machine
COLUMN: Goes out or back | date
COLUMN: Goes with it | text
COLUMN: How it goes | choice | Our truck/Counter
COLUMN: Deposit | money
STANDS: Booked/On the truck/On the job/Back, not checked/Checked in
ROW: Scissor lift for high ceilings | 0 | Charger and two keys | Our truck | 500 | Booked
ROW: Concrete mixer | -1 | Last one brought it back dirty | Our truck | 150 | Booked
ROW: Jackhammer with three bits | 0 | Long cord | Counter | 200 | On the job
ROW: Mini excavator | 1 | Two buckets, key | Our truck | 1000 | Booked
ROW: Heater for a new building | 0 | Hose and a full tank | Our truck | 300 | On the truck
ROW: Floor sander | 2 | Forty sheets of paper | Counter | 150 | On the job
ROW: Tile saw with a stand | -2 | Blade is worn down | Counter | 150 | Back, not checked
ROW: Big generator | 4 | Two cords, one is missing | Our truck | 400 | On the job
ROW: Stump grinder | -4 | Nothing | Our truck | 350 | Checked in
ACT: Booked | It's on the truck | On the truck | Hi {first}, your {what} is on the truck. Please keep a spot free for it. | Good! They're on their third coffee
ACT: On the truck | Dropped off | On the job | Hi {first}, your {what} is there. Take a picture before you start, then nobody argues later. | Took one. It's running
ACT: On the job | It's back | Back, not checked | Hi {first}, the {what} is back in the yard, thank you. We look it over today. | It did more than my whole crew
ACT: Back, not checked | All good | Checked in | Hi {first}, the {what} is clean and nothing is missing. Your deposit goes back, {price}. | That was easy. See you next job
MESS: Where's my lift? Five guys are standing here looking at me | 1 | You yell across the yard: who loaded the lift?
PAPER: Rental slip | One day is 24 hours. It comes back clean and with a full tank. Concrete or glue on it costs $60, a missing cord $35.
HELLO: Which machine do you need, and for which day?
ASKS: Hi, I have to break up a concrete floor. What do I need?
JOB: a jackhammer for a garage floor | 85 | 1
JOB: a machine for wallpaper glue | 48 | 1
JOB: a lift for a painter, two weeks | 840 | 1
JOB: a trencher for a water line | 215 | 2
JOB: two heaters for wet plaster | 480 | 2
JOB: a floor sander, three rooms | 144 | 3
JOB: everything for one bathroom | 320 | 3
JOB: a generator for a tent | 190 | 4
JOB: a tile saw, one week | 260 | 5
JOB: a concrete mixer, back and clean | 79 | 6
JOB: a drill for one hole | 38 | 7
VISIT: Bring the lift
VISIT: Pick up the excavator
VISIT: Show how the sander works
VISIT: Two heaters, set them up
VISIT: Mixer goes back in the yard
VISIT: Swap a jackhammer that stopped
VISIT: Counter, three bits and a cord
CALENDAR: Goes out
CALENDAR: Comes back
CALENDAR: Yard service
CHAT: sms | How heavy is the jackhammer? I'm going alone | 65 pounds. We put it in your car, you find somebody to get it out | That's what neighbors are for
CHAT: whatsapp | The sander leaves lines on my floor | Wrong paper. Start with 36, then 60, then 100 | Look at that. It's smooth
CHAT: whatsapp | If I take it Friday morning and bring it Sunday, is that two days? | One day. We're closed in between | Then I'm taking it Friday
CHAT: email | We need two lifts for a school gym, one month. What's the price? | $1,700 for both, brought and picked up. They're free from Monday | Send it on paper, please
CHAT: webchat | Do I need a license for the small excavator?
CHAT: sms | It ran fine, and now nothing. The switch is on, I checked twice
CHAT: whatsapp | One bit is somewhere in my basement. What does it cost?
TICKET: It stopped in the middle | The mixer stopped with the concrete still in it. Somebody has to come now.
TICKET: A day too much | I brought it back at 8 in the morning. Why is there a second day on the bill?
TICKET: Cord missing, wasn't me | The generator came with one cord. I have a picture from the first minute.
TASK: Clean the mixer before it goes out
TASK: Sharpen or throw out six bits
TASK: Oil and filter, small excavator
TASK: Call about the missing cord
TASK: Order sanding paper, 36 is gone
TASK: Charge both lifts for tomorrow
TASK: Paint numbers on the heaters
PROJECT: A picture at the counter, every time | Out and back, so nobody argues about a dent.
PROJECT: Two more lifts | We say no to somebody every week.
REVIEW: 5 | They told me I don't need the big one. Saved me two hundred dollars.
REVIEW: 5 | Showed me the sander for ten minutes. My floor looks like I know what I'm doing.
REVIEW: 4 | Great machines. The yard is a maze, ask at the counter.
REVIEW: 5 | It broke at ten, a new one was here at eleven.
REVIEW: 2 | The lift was good, but my crew stood around until nine.
KNOW: How long is one day? | 24 hours. Friday morning until Sunday morning counts as one day too.
KNOW: Can you bring it? | Yes, $110 there and back. With a lift for a week it's free.
KNOW: How much is the deposit? | From $150 for a sander to $1,000 for an excavator. It goes back in two days.
KNOW: What if it breaks? | Turn it off and write us. If it wasn't you, another one comes for $0.
KNOW: Do I have to bring it back full? | Yes. If we fill it, it's $8 a gallon.
GAP: Can somebody come with the excavator and dig for me?
GAP: Do you sell your old machines?
RULE: Tomorrow it moves | 1 day before Goes out or back | Hi {first}, tomorrow is the day for your machine. Going out: keep a spot free. Coming back: clean and full, please.
RULE: Booked, know this | moves to Booked | Hi {first}, it's booked for you. Digging? Have the gas and electric lines marked first, that takes a few days.
RULE: What's next | moves to Came back | Hi {first}, thank you for bringing it back. What's the next job? Write, and I hold the machine.
TEAM: Counter | in
TEAM: Truck | out
TEAM: Yard and repairs | in
STATUS: Fresh plaster doesn't dry in this cold. Two heaters are in the yard, $240 a week.
STATUS: Came back today, so clean that I took a picture. This is how you get a discount.
STATUS: Your wall is thicker than your drill. We have a bigger one. $38 a day.
FORM: What do you have to do? | Break something; Dig; Get up high; Floors; Heat or power
SNIPPET: It doesn't start | Hi {first}, look at three things: the red switch, the gas valve, and the cord at the wall. Nine times out of ten it's one of those.
SNIPPET: Before you bring it back | Please wash it while it's wet, and count the bits and cords. Then your deposit goes back the same day.
FIRM: Building company | Lifts and heaters, by the month
FIRM: Property manager | A floor machine every few weeks
NEWS: It gets cold | Hi {first}, five heaters came back, and it freezes next week. $240 a week, brought and picked up. Need one on your job?
NEWS: Good customer price | Hi {first}, you had three machines this year. The next one costs you a day less. Just say so at the counter.
CAREFUL: Kleegr doesn't see where a machine stands or how many hours it ran. It keeps who has it, when it comes back, and what they signed.
HEARS: tool rental, tool rentals, rent tools, renting tools, rent out tools, equipment rental, rent equipment, rent out equipment, machine rental, rent machines, rent out machines, scissor lifts, jackhammers | power tools, heavy equipment
`;
