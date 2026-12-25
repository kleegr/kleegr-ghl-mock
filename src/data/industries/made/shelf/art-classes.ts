export default `
KIND: class
TRADE: Art classes | Teaches painting, drawing and clay to children and adults
NAME: The Messy Table
WORK: Seat | Seats
STEP: Asked; Tried a class; Price is out; Seat is saved; In the class; Paid and painting; Doesn't like paint
WAITS: Price is out | Seat is saved
PRICE: One class, to try | 35 | 75 | Apron from us
PRICE: Eight classes, painting | 260 | 75 | All colors included
PRICE: Eight classes on the wheel | 420 | 90 | Clay for eight pieces
PRICE: Paint evening for an office | 680 | 120 | Up to sixteen people, canvas for everybody
PRICE: Come and look | 0 | 15 | Not in your good clothes
EXTRA: Extra canvas | 14
EXTRA: Apron with a name on it | 22
QUIET: a paint party for twelve girls | 420 | 14 | Hi {first}, is the big table still for you? Which day should I write down? | We argued two weeks about canvas or clay! Clay won. Yes, book it. | They couldn't decide between canvas and clay.
OWES: a season of clay for two | 840 | 20 | Just paid it. The bill hung on the fridge, behind a painting!
CLAIM: clay and firing for a season | 45 | $45 for materials? Doesn't an art class come with the art? | Clay, glaze and firing are $45 a season, on top of the classes. | Ok, I see it. And we do have nine bowls now.
CALL: Hi, my daughter paints on the walls. I'd rather pay you. Is there a place? | A place in painting
LIST: Clay and canvas | Piece
COLUMN: Goes home | date
COLUMN: Good to know | text
COLUMN: Rack | choice | Top/Middle/Floor/Window
COLUMN: Firing | money
STANDS: Still wet/Waits for color/In the kiln/Ready/Went home
ROW: The blue bowl | 0 | Crooked rim, it's a present | Middle | 12 | In the kiln
ROW: The big vase | -3 | Very thick, dries slowly | Floor | 28 | Still wet
ROW: The green dinosaur | 1 | The tail was glued twice | Top | 12 | Waits for color
ROW: The sunset with boats | 2 | Oil, needs a week | Window | 0 | Still wet
ROW: The clay menorah | 4 | Too late for this Chanukah | Middle | 18 | Waits for color
ROW: The smiling mug | 1 | The handle is thin | Top | 12 | In the kiln
ROW: The cat portrait | 0 | No name on the back | Window | 0 | Ready
ROW: The set of plates | 6 | Six, all the same green | Middle | 36 | Waits for color
ROW: The snow tree | -5 | White on white, signed | Window | 0 | Went home
ACT: Still wet | It's dry now | Waits for color | Hi {first}, {what} is dry, and nothing cracked! Next class it gets the last colors. | We already know which color. All of them
ACT: Waits for color | Goes in the kiln | In the kiln | Hi {first}, {what} has its color and goes in the kiln tonight. Two days, no peeking. | That's a long time when you're seven
ACT: In the kiln | It came out | Ready | Hi {first}, {what} came out of the kiln in one piece! It's on the front table. | One piece! I'm leaving right now
ACT: Ready | Wrapped and gone | Went home | Hi {first}, {what} is on its way home. Please act surprised. | I'll practice my face in the car
MESS: Is the blue bowl out yet? The birthday is tonight | 1 | Your hands are full of clay, and ten kids want blue.
PAPER: Class agreement | A season is eight classes. What isn't picked up 30 days after the last class we give away.
HELLO: Is it for a child or for you, and is it paint or clay?
ASKS: Hi, do you have something for a boy who can't sit still?
JOB: painting, six years old | 260 | 1
JOB: clay, mother and daughter | 840 | 1
JOB: a paint evening for teachers | 680 | 1
JOB: drawing, a serious teenager | 320 | 2
JOB: the wheel, first try | 35 | 2
JOB: a mural with a class | 950 | 3
JOB: painting, three cousins | 780 | 3
JOB: the wheel, evening group | 420 | 4
JOB: watercolor for grandmothers | 260 | 5
JOB: clay, the whole winter | 840 | 6
JOB: one class, hated the smock | 35 | 7
VISIT: Try a class, clay
VISIT: Paint party, twelve girls
VISIT: Pick up two paintings
VISIT: First time on the wheel
VISIT: Plan the school mural
VISIT: Drawing, look at the folder
VISIT: Paint evening for an office
CALENDAR: Classes
CALENDAR: Parties
CALENDAR: Pick up
CHAT: whatsapp | Does the paint come out of a white shirt? | With cold water, today. Tomorrow it's part of the shirt | Running to the sink
CHAT: sms | How old do you have to be for the wheel? | Eight. Before that the clay wins | Good, we turn eight this week
CHAT: email | Can you do a paint evening for sixteen teachers, and what does it cost? | $680, with canvas, aprons and somebody who helps the shy ones | We're all shy ones. Please book it
CHAT: whatsapp | We can't come this week. Is there another day? | Yes, the later group has a chair free | We take the chair
CHAT: instagram | Is that whale for sale? I have the wall for it
CHAT: webchat | Do you also have something for adults who can't draw at all?
CHAT: sms | I think we took somebody else's elephant home
TICKET: The handle broke off | The mug came home in two pieces. Can you glue it, or does it go in the kiln again?
TICKET: Wrong painting went home | This is a beautiful horse, but we made a house. Who has our house?
TICKET: Paint on a winter coat | The coat hung on the hook, and now it has a yellow sleeve. What can we do?
TASK: Load the kiln before closing
TASK: Order white, we're always out of white
TASK: Names on the backs of nine paintings
TASK: Wash sixty brushes
TASK: Cut paper for the little ones
TASK: Call the school about the mural
TASK: Clear the floor rack
PROJECT: The hallway show | Every student hangs one piece, and the parents come with cake.
PROJECT: A second kiln | Then a bowl is home in three days and not in nine.
REVIEW: 5 | My son can't sit through supper. A lump of clay, and it was quiet for ninety minutes.
REVIEW: 5 | I came to bring my daughter and stayed for the evening group.
REVIEW: 4 | Wonderful place. We have no more room on the fridge.
REVIEW: 5 | They don't fix the kids' paintings. That tree is blue, and it stays blue.
REVIEW: 2 | The class was nice, but we came twice for the bowl and it was still in the kiln.
KNOW: What do we have to bring? | Nothing, only old clothes. Aprons, paint and clay are here.
KNOW: When is the clay ready to take home? | About nine days. It dries for a week, then the kiln needs two.
KNOW: How much is a birthday party? | $420 for up to twelve children. Everybody takes a piece home.
KNOW: From what age? | Painting from four, clay from five, the wheel from eight.
KNOW: What if we miss a class? | You can come with another group in the same season, one time for every class.
GAP: Can I come and only use the kiln?
GAP: Do you frame the paintings too?
RULE: Come and get it | 2 days after Goes home | Hi {first}, your piece is on the front table and looks for a home. When do you come?
RULE: What to wear | moves to Seat is saved | Hi {first}, the seat is yours! Send the oldest shirt you own. Really, the oldest.
RULE: One more season | moves to Paid and painting | Hi {first}, thank you! The same chair next season? It's yours until the last class.
TEAM: Front table | in
TEAM: Painting | in
TEAM: Clay and kiln | in
STATUS: The kiln is open! Fourteen bowls, one frog, and something nobody can explain.
STATUS: Two chairs free at the wheel, evening group. No talent needed, only an old shirt.
STATUS: Whose cat is this? No name on the back, and it's looking at us.
FORM: What would you like to do? | Paint; Clay; The wheel; Drawing; A party
SNIPPET: Which clothes | Hi {first}, old ones, please. The paint washes out, but not always and not on the first try.
SNIPPET: Clay takes time | Clay dries a week and is in the kiln two days. You get a text the minute it's out.
FIRM: Office | A paint evening, once a year
FIRM: School | A mural with the sixth grade
NEWS: The new season | Hi {first}, the new season is open. Your group and your chair stay yours until the end of the week.
NEWS: Empty the racks | Hi {first}, forty pieces wait on our racks. Is one yours? After 30 days we give them away.
CAREFUL: Kleegr doesn't see what's in the kiln. Somebody presses that it came out, and then everybody knows. Never say that a piece can't break.
HEARS: art classes, art class, art lessons, art studio, art teacher, painting classes, pottery classes, ceramics classes, clay classes, teach art, paint and sip, pottery studio | pottery, ceramics, drawing lessons, teach painting
`;
