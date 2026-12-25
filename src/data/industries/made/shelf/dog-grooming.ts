export default `
KIND: out
TRADE: Dog grooming van | Washes and cuts dogs in a van, right in front of the house
NAME: Wag & Wash
WORK: Groom | Grooms
STEP: Wrote us; Sent a picture; Price is out; On the route; In the van; Fluffy and paid; Bit the groomer
WAITS: Price is out | On the route
PRICE: Small dog, wash and cut | 125 | 60 | Nails and ears included
PRICE: Medium dog, wash and cut | 160 | 75
PRICE: Doodle or poodle, big | 220 | 120 | If it was brushed at home. If not, longer
PRICE: Six dogs at a kennel | 660 | 360 | One morning, one parking spot
PRICE: Nails only | 40 | 15 | When the van is on your street anyway
EXTRA: Shampoo for itchy dogs | 15
EXTRA: Bow or bandana | 6
QUIET: a doodle, every six weeks | 220 | 21 | Hi {first}, your doodle must look like a sofa by now. Should we come by? | My husband wanted to do it himself. You should see the dog. Yes, come! | They tried it at home with the kitchen scissors.
OWES: wash and cut for three dogs | 410 | 13 | Just paid it. The dog really did eat the bill!
CLAIM: brushing out the knots | 60 | $60 for knots? There were no knots when you took the dog! | Knots that need more than ten minutes of brushing are $60. | Ok. Between us, nobody brushed since the summer.
CALL: Hi, my dog rolled in something, and nobody lets us in the house. Can you come? | A very dirty dog
LIST: Dogs this week | Dog
COLUMN: Day | date
COLUMN: Good to know | text
COLUMN: Parking | choice | Driveway/Street/Behind the house
COLUMN: Price | money
STANDS: Wants a day/On the route/Next stop/In the van/Home again
ROW: The curly white poodle | 0 | Knows what a towel means | Driveway | 160 | On the route
ROW: The old sheepdog | -3 | Stands only ten minutes, then a break | Street | 220 | Wants a day
ROW: The brown doodle | 0 | Knots behind the ears | Driveway | 280 | In the van
ROW: The two terriers | 1 | Never both at once | Street | 230 | On the route
ROW: The black lab | 0 | Loves water, soaks everybody | Behind the house | 145 | Next stop
ROW: The nervous beagle | 2 | Dryer only on low | Driveway | 125 | On the route
ROW: The very big husky | 5 | Bring all the towels | Street | 240 | Wants a day
ROW: The curly puppy | 4 | First time, only a bath and hello | Driveway | 75 | Wants a day
ROW: The fluffy little one | -1 | Bites at the nail clipper | Street | 125 | Home again
ACT: Wants a day | Give a day | On the route | Hi {first}, we're on your street this week and have an hour for {what}. Good? | Yes! The couch says thank you
ACT: On the route | You're next | Next stop | Hi {first}, you're next with {what}. Keep the driveway free, and don't say the word bath. | Too late. Under the bed already
ACT: Next stop | We're outside | In the van | Hi {first}, we're outside with warm water. A treat at the door helps, then {what} follows. | It took cheese, but we're coming out
ACT: In the van | Clean and dry | Home again | Hi {first}, {what} is done and smells better than all of us. Please open the door. | Is that the same dog?
MESS: How far are you? The dog saw the towels and knows everything | 1 | You're holding a wet doodle, and the wet doodle wants out.
PAPER: Grooming agreement | We need one parking spot and the dog at home. If nobody opens the door, the trip is $45.
HELLO: What kind of dog is it, and when was the last real bath?
ASKS: Hi, do you do big dogs? Ours is more of a pony
JOB: a doodle with knots | 280 | 1
JOB: a dog that hates water | 125 | 1
JOB: nails, only nails | 40 | 1
JOB: two old spaniels | 250 | 2
JOB: a husky losing its coat | 240 | 2
JOB: a kennel, six dogs | 660 | 3
JOB: a puppy's first bath | 75 | 3
JOB: a poodle, once a month | 160 | 4
JOB: a lab after the lake | 145 | 5
JOB: three small white ones | 340 | 6
JOB: a shepherd that said no | 180 | 7
VISIT: Doodle, wash and cut
VISIT: Two terriers, one by one
VISIT: Puppy, bath and hello
VISIT: Nails on the way
VISIT: Kennel, six dogs
VISIT: Big husky, all the towels
VISIT: Poodle, the monthly cut
CALENDAR: Dogs
CALENDAR: Nails only
CALENDAR: Van service
CHAT: whatsapp | Do I have to be home? | Only to hand over the dog and take the dog back | Good, I have a meeting on the phone
CHAT: sms | Do you need water or electricity from the house? | Nothing. The van has warm water and its own power | Even better than my bathroom
CHAT: whatsapp | Can you cut like in this picture? | With this coat yes, but not with the knots. A little shorter, ok? | Short is fine. Hair grows back
CHAT: email | Can you wash six dogs at our kennel before they go home? | Yes, $660, all in one morning. We need one parking spot | Send me two possible days, please
CHAT: webchat | Do you also do cats?
CHAT: instagram | Is that the same dog in both pictures?
CHAT: sms | There's a snowplow in front of the house. Can you still come?
TICKET: Cut too short | I said a trim, and now the dog looks like a goat. What happened?
TICKET: The other ear | One ear is short and one is long. My kids love it, I don't.
TICKET: Water on the driveway | After the van left there was ice on the driveway. Can you use the street next time?
TASK: Fill the water tank tonight
TASK: Sharpen three blades
TASK: Wash forty towels
TASK: Empty the hair out of the vacuum
TASK: Order shampoo for itchy dogs
TASK: Van inspection is due
TASK: Call who's over eight weeks
PROJECT: The second van | The first one is full for five weeks. Who drives it, and who holds the dogs?
PROJECT: One street, one day | All dogs of one neighborhood after another, less driving in between.
REVIEW: 5 | Our dog hates everybody. This van, for some reason, is loved.
REVIEW: 5 | No hair in my bathtub any more. I would pay double, please don't tell them.
REVIEW: 4 | Beautiful cut. The neighbors asked twice if we got a new dog.
REVIEW: 5 | The old one can't stand long, so they took breaks. That's how you treat a dog.
REVIEW: 2 | Nice work, but the van came an hour late and I only heard it from the barking.
KNOW: How much is it for my dog? | Small $125, medium $160, a big doodle $220. Send a picture and you get the exact price.
KNOW: How long does it take? | One to two hours, in front of your house. You can stay inside.
KNOW: How often do they need it? | Poodles and doodles every six weeks. Short hair every three months is enough.
KNOW: What if the coat has knots? | Ten minutes of brushing is included. More than that is $60.
KNOW: What do you need from me? | One parking spot and the dog. If nobody opens, the trip is $45.
GAP: Do you clean teeth too?
GAP: Can I ride along in the van?
RULE: Tomorrow comes the van | 1 day before Day | Hi {first}, tomorrow the van comes. Please keep a parking spot free, and brush a little tonight.
RULE: You're on the route | moves to On the route | Hi {first}, you're on the route! Is there anything your dog doesn't like? Tell us now, not later.
RULE: Six weeks again | 42 days after Day | Hi {first}, it's six weeks. Can you still see the eyes? We're on your street soon, should we stop?
TEAM: Office | in
TEAM: First van | out
TEAM: Big dog helper | out
STATUS: Before: a carpet. After: a dog. Same animal, two hours.
STATUS: The van is in Pomona this week. One hour is still free, write "woof".
STATUS: Brush at home, five minutes, twice a week. Your wallet will thank you.
FORM: What kind of dog is it? | Small; Medium; Big; Doodle or poodle; More than one
SNIPPET: Send a picture | Hi {first}, send a picture from the side and one from the back. Then I tell you the exact price.
SNIPPET: Before we come | Please walk the dog first, keep a parking spot free, and don't say the word bath.
FIRM: Kennel | Six dogs, once a month
FIRM: Pet store | Nails, every second week
NEWS: Mud season | Hi {first}, snow, salt and mud. We have a paw and belly wash for $55 when the van is on your street. Want one?
NEWS: Before the family comes | Hi {first}, the whole family comes and the dog smells like a dog? Two hours, in front of your house. Write now.
CAREFUL: Kleegr doesn't see where the van is. The groomer presses, and the next house gets a text. Never say what a dog's skin or ears have, that's for the vet.
HEARS: dog grooming, dog groomer, groom dogs, grooming van, mobile grooming, pet grooming, pet groomer, mobile groomer, wash dogs, dog wash | grooming, cut dogs, dogs
`;
