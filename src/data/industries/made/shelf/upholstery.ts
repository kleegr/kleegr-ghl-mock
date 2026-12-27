export default `
KIND: order
TRADE: Upholstery | Puts new fabric and foam on sofas, dining chairs, headboards and restaurant booths
NAME: Good Bones
WORK: Piece | Pieces
STEP: Sent a picture; Picked a fabric; Price is out; Fabric ordered; Ready; Back home; Bought a new couch
WAITS: Price is out | Fabric ordered
PRICE: New foam for a seat | 95 | 30 | We cut it while you look at fabric
PRICE: Dining chair seat | 115 | 30 | New foam, simple fabric in the price
PRICE: Three-seat sofa | 2400 | 60 | Without the fabric, about 16 yards
PRICE: Restaurant booth | 640 | 120 | Vinyl that wipes off, two booths a night
PRICE: Armchair | 980 | 45 | Springs, foam and stitching
EXTRA: Matching pillow | 75
EXTRA: Pick up and bring back | 120
QUIET: twelve dining room chairs | 1380 | 20 | Hi {first}, the fabric for your twelve chairs is still here. Should I start? | And what do we sit on? Take six now and six later, then yes! | They had nothing to sit on meanwhile.
OWES: two booths for a diner | 1280 | 30 | Just paid it. Sorry, I was sitting on it the whole month!
CLAIM: two more yards of fabric | 130 | You told me sixteen yards! Why am I paying for eighteen? | Stripes have to meet at every seam. That can take two more yards. | I just checked, they do meet, everywhere. Ok, I'm paying.
CALL: The middle of our couch fell in and sheva brochos is by us. Can somebody look at it? | A sunken couch
LIST: Furniture in the shop | Piece
COLUMN: Goes home | date
COLUMN: Fabric | text
COLUMN: Yards | number
COLUMN: Price | money
STANDS: Waits for fabric/Stripped/Being sewn/Ready/Back home
ROW: Blue wing chair | -4 | Blue velvet, back in stock soon | 7 | 980 | Waits for fabric
ROW: Set of six dining chairs | 3 | Grey, wipes off | 5 | 690 | Stripped
ROW: Three-seat sofa | 0 | Beige, with stripes | 18 | 3450 | Being sewn
ROW: Piano bench | 1 | Black leather, a leftover | 1 | 140 | Being sewn
ROW: Kitchen corner bench | 5 | Red vinyl | 6 | 760 | Waits for fabric
ROW: Recliner from the den | 2 | Same color as before | 8 | 890 | Stripped
ROW: Tall headboard | 7 | Cream, with buttons | 4 | 540 | Waits for fabric
ROW: Bay window cushion | 0 | Cream with green leaves | 3 | 310 | Ready
ROW: Desk chair with wheels | -6 | Black mesh | 2 | 180 | Back home
ACT: Waits for fabric | The fabric came | Stripped | Hi {first}, the fabric for your {what} is here. Today we take off the old one. | If you find money in it, it's mine!
ACT: Stripped | New foam is in | Being sewn | Hi {first}, your {what} has new foam. The old one was as flat as a cracker. | I felt that every evening!
ACT: Being sewn | It's ready | Ready | Hi {first}, your {what} is ready, {price}. The truck can bring it today. Which door is wider? | The side door! Now the guests can come
ACT: Ready | It's delivered | Back home | Hi {first}, your {what} is home again. The corners get softer after a week of sitting. | Three kids are working on it already
MESS: Guests are coming tonight and we have a hole where the couch was | 3 | You take the staples out of your mouth and answer.
PAPER: Work order | A third to order the fabric, the rest when it's back home. Stripes and big flowers have to meet, that can take two more yards at $65.
HELLO: Which piece is it, and do you want the same look or something new?
ASKS: Hi, is it worth it to redo a couch, or buy new?
JOB: ten chairs before Pesach | 1150 | 1
JOB: a couch the dog slept on | 2400 | 1
JOB: waiting room chairs for an office | 1840 | 1
JOB: a leather seat with a rip | 260 | 2
JOB: benches for a yeshiva lobby | 3900 | 2
JOB: a sofa from the sixties | 2650 | 3
JOB: a rocking chair for a nursery | 420 | 3
JOB: new foam in six cushions | 570 | 4
JOB: a footstool | 160 | 5
JOB: eight booths for a pizza store | 5120 | 6
JOB: a couch out of a box | 1900 | 7
VISIT: Bring one chair to try
VISIT: Look through the fabric books
VISIT: Pick up six chairs
VISIT: Sit on three foams
VISIT: Look at eight booths
VISIT: Bring back the sofa
VISIT: Match the rug color
CALENDAR: Fabric and foam
CALENDAR: Pick up, bring back
CALENDAR: Restaurants
CHAT: whatsapp | It's my parents' couch, everybody says throw it out | Lift one corner. Is it heavy? Then it's good wood, keep it | I can't even lift it
CHAT: sms | Does the grey come off with a wet cloth? | Grape juice, chocolate, everything. We tried | You have children too, I see
CHAT: email | We have eleven booths and can't close for a day. How do you do that? | Two booths a night, back before breakfast. $640 each | Can you start next week?
CHAT: whatsapp | My cushion is flat. Do I need new fabric too? | Only new foam. $95, bring it in and sit on three kinds | Coming with the cushion
CHAT: webchat | Do you also do car seats?
CHAT: sms | The new seat is higher, my feet don't touch the floor
CHAT: instagram | Is that the same chair in both pictures?
TICKET: A button popped off | One button on the headboard is gone. It's somewhere under the bed.
TICKET: Seat is too hard | It feels like a bench in a train station. Does it get softer?
TICKET: One leg wobbles | It didn't wobble before it came to you. Can you come and look?
TASK: Call about the blue velvet
TASK: Staples, the long ones
TASK: Cut foam for six chairs
TASK: Match the stripes on the arms
TASK: Return the fabric books
TASK: Ask who's home for the sofa
TASK: Vacuum what fell out of the recliner
PROJECT: Chairs to borrow | Twelve plain chairs, so nobody eats standing while we work.
PROJECT: Restaurants at night | One more pair of hands, and it's three booths a night.
REVIEW: 5 | It was the ugliest chair in the house. Now we fight over who sits in it.
REVIEW: 5 | The stripes go from the back to the seat to the floor in one line.
REVIEW: 4 | Took a week more because of the fabric, but they told me the same day.
REVIEW: 5 | They found my earring in the couch. It was gone since the summer.
REVIEW: 2 | Nice work, but for three weeks we sat on folding chairs.
KNOW: How long do you have my couch? | About two weeks here. Before that the fabric takes a week, and the couch stays home.
KNOW: Is it cheaper than a new one? | Than a cheap one, no. Than a good one, about half.
KNOW: Can I bring my own fabric? | Yes. A sofa takes 16 yards, a dining chair less than one.
KNOW: What do I sit on meanwhile? | We take chairs six at a time, and the rest stay by you.
KNOW: Do you pick it up? | Yes, $120 both ways, up to two flights of stairs.
GAP: Can you make a plastic cover for it?
GAP: Do you fix the wood too, when it's scratched?
RULE: Make room | 1 day before Goes home | Hi {first}, your piece comes home tomorrow. Please clear the way from the door to its place.
RULE: Fabric is ordered | moves to Fabric ordered | Hi {first}, your fabric is ordered. Keep sitting on it, we only take it when the roll is here.
RULE: How does it sit? | moves to Back home | Hi {first}, how does it sit? If a seat is too soft or too hard, we change the foam once for free.
TEAM: Fabric and office | in
TEAM: Workshop | in
TEAM: Truck | out
STATUS: Same frame, new clothes. This chair is older than me.
STATUS: Came out of one recliner today: two forks, a sock and four dollars.
STATUS: Before you put it on the curb, lift it. Heavy is good.
FORM: What needs new life? | Sofa; Dining chairs; Armchair; Booths or benches; Only the foam
SNIPPET: Send three pictures | Hi {first}, send me the front, the back and the bottom. From the bottom I see what it's worth.
SNIPPET: Which fabric | With small children take one that wipes off. Velvet is for a room where nobody eats.
FIRM: Restaurant | Booths, done at night
FIRM: Waiting room | Chairs that everybody sits on
NEWS: Chairs before Pesach | Hi {first}, the whole family at one table and three chairs wobble? Six chairs take ten days here.
NEWS: Roll ends | Hi {first}, twenty ends of good fabric, enough for a bench or two chairs each. Half the price this week.
CAREFUL: Kleegr doesn't know what's under the old fabric. It keeps whose piece it is, which fabric is ordered, and who heard when it comes home.
HEARS: upholstery, upholsterer, reupholstery, reupholster, upholster, recover chairs, recover couches, couch repair, sofa repair, restaurant booths, fix couches, foam cushions | couches, sofas, dining chairs, cushions
`;
