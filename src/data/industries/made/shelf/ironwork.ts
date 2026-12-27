export default `
KIND: out
TRADE: Iron railings and steel | Makes and puts up railings, gates and fire escapes, and welds what broke
NAME: Hammer & Arc Iron
WORK: Job | Jobs
STEP: Asked; We measured; Price is out; Drawing is signed; In the shop; Up and paid; Went with aluminum
WAITS: Price is out | Drawing is signed
PRICE: Porch railing, ten feet | 950 | 180 | Welded in the shop, painted black
PRICE: Stairs inside, a whole railing | 3400 | 360 | Every bar four inches from the next
PRICE: Weld something at your place | 280 | 90 | We bring the machine
PRICE: Fire escape for a building | 9800 | 960 | With the drawing for the town
PRICE: Measure and a sketch | 0 | 45
EXTRA: Brass ball on the post | 60
EXTRA: Second coat, another color | 180
QUIET: a railing for the front steps | 1420 | 21 | Hi {first}, I have the steel for your railing here. Is it still a yes? | My husband wanted to see one first. He saw our neighbor's. Yes! | They wanted to see one in real life.
OWES: a fire escape and two gates | 11600 | 28 | Just paid it. The inspector went up and down and smiled!
CLAIM: a second trip for wet concrete | 220 | Why do I pay for a trip where nothing was done? | If the steps aren't dry when we come, the second trip is $220. | The steps were wet, right. I told the mason to hurry.
CALL: Our front railing came off the wall and the steps are icy. Can you come this week? | A railing that came loose
LIST: On the shop floor | Piece
COLUMN: Goes up | date
COLUMN: What's left | text
COLUMN: Color | choice | Black/White/Bronze/Raw
COLUMN: Price | money
STANDS: Drawing is out/Steel is cut/Being welded/Gets painted/It's up
ROW: The curved railing | 2 | The last bend | Black | 4200 | Being welded
ROW: The gate with the lock | 0 | Second coat | Black | 1850 | Gets painted
ROW: The fire escape, back side | 5 | Stamp from the engineer | Raw | 9800 | Drawing is out
ROW: The porch, both sides | -1 | Two more posts | White | 1900 | Being welded
ROW: The six window guards | 1 | Screws and caps | Black | 1140 | Gets painted
ROW: The beam for a basement | 0 | Four holes | Raw | 1650 | Steel is cut
ROW: The stair for a warehouse | 8 | Eleven steps | Bronze | 5600 | Steel is cut
ROW: The balcony, second floor | -2 | A yes from the owner | Black | 3100 | Drawing is out
ROW: The mailbox somebody hit | -6 | Nothing | Black | 180 | It's up
ACT: Drawing is out | Drawing came back | Steel is cut | Hi {first}, thanks for signing the drawing. The steel for {what} is being cut today. | One inch higher would be too late now?
ACT: Steel is cut | On the table | Being welded | Hi {first}, {what} is on the table and the sparks are flying. Do you want a picture? | Yes! Send it, my son loves that
ACT: Being welded | To the paint | Gets painted | Hi {first}, {what} is welded and smooth. Now the paint, two coats, one day each. | Really black, not almost black!
ACT: Gets painted | It's up | It's up | Hi {first}, {what} is up. Paint is hard tomorrow, so hands off until then. | I touched it. You see one finger
MESS: The inspector comes at 9 tomorrow. Will the railing be up? | 4 | You flip up the mask and look for the calendar.
PAPER: Railing order | We build it by the drawing you signed, and changes after that cost extra. If the concrete isn't dry when we come, a second trip is $220.
HELLO: Is it something new, or did something break?
ASKS: Hi, can you copy the railing from my neighbor's house?
JOB: a railing for five icy steps | 950 | 1
JOB: a gate that doesn't close | 280 | 1
JOB: guards for the kids' windows | 1140 | 1
JOB: a railing around a balcony | 3100 | 2
JOB: a steel beam over a new kitchen | 1650 | 2
JOB: a stair for a mezzanine | 5600 | 3
JOB: a porch like the one next door | 1900 | 3
JOB: a fire escape before the inspection | 9800 | 4
JOB: a railing with a curve in it | 4200 | 5
JOB: forty posts for a parking lot | 6400 | 6
JOB: a gate for a driveway | 3900 | 7
VISIT: Measure the front steps
VISIT: Put up a porch railing
VISIT: Weld a gate, bring the machine
VISIT: Meet the inspector
VISIT: Beam goes in, four men
VISIT: Show three patterns
VISIT: Touch up the paint
CALENDAR: Measuring
CALENDAR: Goes up
CALENDAR: Welding on the spot
CHAT: whatsapp | How far apart do the bars have to be? | Less than four inches. That's what the inspector measures | Good, his head is bigger than that
CHAT: sms | Is it going to rust? | Not if you leave the paint alone. Touch up is $0 in the first year | I have a boy with a bike
CHAT: email | We need a fire escape for a three story building. Do you do the drawing too? | Yes, drawing and stamp are in the $9,800 | Please come and measure
CHAT: whatsapp | Can you make it look old? | Yes, hammered bars and no shine. $180 more | That's the one
CHAT: sms | The mason says the steps are done today
CHAT: webchat | Do you make railings for inside too?
CHAT: instagram | How much is that gate with the circles?
TICKET: It moves when I lean | The post by the third step moves a little. My father holds on to that one.
TICKET: Paint on my stone | There are two black drops on the new stone by the door.
TICKET: Gate drags | Since the rain the gate scratches the ground when it opens.
TASK: Order twenty foot bars
TASK: Gas for the big machine
TASK: Call the engineer about the stamp
TASK: Bend the last piece
TASK: Paint two coats, white
TASK: New brushes and black gloves
TASK: Ask if the concrete is dry
PROJECT: A wall of patterns | Twelve pieces, a foot long each, so people can hold them.
PROJECT: A crane for the truck | So a beam doesn't need five men any more.
REVIEW: 5 | They copied a railing from 1920, and nobody finds the new piece.
REVIEW: 5 | The inspector shook it with both hands and signed.
REVIEW: 4 | Solid like a ship. Came a week later because of the rain.
REVIEW: 5 | They came with the machine on a Sunday, and the gate closed again.
REVIEW: 2 | Good work, but black paint on my steps, and two calls until they came.
KNOW: How long does a railing take? | About two weeks after you signed the drawing. A curve takes one more week.
KNOW: How high does it have to be? | Most stairs need 36 inches. We go by what your town says.
KNOW: Do you weld at my place? | Yes, $280 for the first hour and a half, with the machine.
KNOW: Which colors do you have? | Black, white and bronze. Any other one is $180 more.
KNOW: When can you put it up? | When the concrete is a week old. Before that the posts don't hold.
GAP: Do you make swings and playground things?
GAP: Can you powder coat old chairs?
RULE: Look at every number | moves to We measured | Hi {first}, your drawing is coming. Please look at the height and the color, after that the steel gets cut.
RULE: Is it dry? | 2 days before Goes up | Hi {first}, in two days we come. Are the steps dry and a week old? If not, tell me now.
RULE: Hands off | moves to Up and paid | Hi {first}, the paint is hard tomorrow. If you see a scratch in the first year, we touch it up for $0.
TEAM: Office and drawings | in
TEAM: Welds in the shop | in
TEAM: Puts it up | out
STATUS: Sparks at 7 in the morning. Coffee is for people who don't weld.
STATUS: This gate was flat steel on Sunday. Today it opens with one finger.
STATUS: First ice of the year. Shake your railing once. Does it move? Call us.
FORM: What should we make? | Railing outside; Railing inside; A gate; Something to weld; Fire escape
SNIPPET: How to measure | Hi {first}, count the steps and measure the slope from the top edge to the bottom one. A picture from the side helps most.
SNIPPET: Copy that one | Yes, we can copy it. Send me a picture from the front and one up close with your hand next to it.
FIRM: Home builder | Railings for every new house
FIRM: Building owner | Fire escapes and window guards
NEWS: Before the ice | Hi {first}, go outside and shake your railing. If it moves, we set it straight for $280, before the first ice.
NEWS: Porches in spring | Hi {first}, everybody wants a railing in May. Who signs in March has it up before the first barbecue.
CAREFUL: Kleegr doesn't say if a railing holds or passes the inspection. It keeps the drawings, the measures and who signed what.
HEARS: ironwork, iron work, iron works, railings, iron railings, welder, welding, steel work, metal work, metalwork, fire escapes, wrought iron, steel fabrication, stair railings, make railings, install railings | iron, steel, gates
`;
