export default `
KIND: out
TRADE: Carpet cleaning | Washes carpets, rugs and couches in homes, offices and halls
NAME: Socks Only Carpet Care
WORK: Visit | Visits
STEP: Asked; Sent a picture; Price is out; Has a time; Cleaned; Paid; Rented a machine
WAITS: Price is out | Has a time
PRICE: Three rooms, wall to wall | 195 | 90 | We move the couch, you move the toys
PRICE: Stairs, one floor | 75 | 30
PRICE: Couch, three seats | 140 | 60 | The pillows too, both sides
PRICE: Office or hall, in the evening | 650 | 240 | Dry before people come in
PRICE: Big rug, we take it along | 210 | 30 | Back in five days
EXTRA: Spray against the next spill, one room | 30
EXTRA: Pet corner, extra treatment | 45
QUIET: four bedrooms and the stairs | 335 | 18 | Hi {first}, should we come for the four bedrooms? It's one morning. | We wanted to wait until the baby stops spilling. Never mind. Yes, come! | They were waiting until the baby stops spilling.
OWES: the carpet in a wedding hall | 960 | 28 | Just paid it. Two hundred people danced on it that same night!
CLAIM: a living room with a juice spot | 195 | I still see the spot. Why should I pay for that? | Red juice, ink and old spots can stay. The price stays the same. | Ok, it says so. And the rest looks like new.
CALL: Somebody just spilled a whole bottle of grape juice on my white carpet. What do I do? | Grape juice, white carpet
LIST: Carpets this week | Carpet
COLUMN: Cleaning day | date
COLUMN: What's in it | text
COLUMN: Dry in | choice | 4 hours/8 hours/Overnight
COLUMN: Price | money
STANDS: Booked/Being cleaned/Drying/Second look/Done
ROW: Two bedrooms with a dog | 0 | The corner by the window | 8 hours | 175 | Being cleaned
ROW: White dining room rug | -2 | Red juice, came up again | Overnight | 210 | Second look
ROW: Office with the long hallway | 1 | Coffee, all the way to the printer | 4 hours | 480 | Booked
ROW: Living room and stairs | 0 | Chocolate, two years old | 4 hours | 240 | Drying
ROW: Shul, main room | 2 | Kiddush, every week | Overnight | 650 | Booked
ROW: Playroom | 3 | Slime. Green slime | 8 hours | 145 | Booked
ROW: Couch and two chairs | 4 | Crayon on the left arm | 8 hours | 260 | Booked
ROW: Hallway, eight apartments | -1 | Strollers and salt | Overnight | 390 | Drying
ROW: Nursery | -5 | Milk under the crib | 4 hours | 145 | Done
ACT: Booked | We're on the way | Being cleaned | Hi {first}, we're on the way for the {what}. Small things off the floor, please. | The toys are up. Most of them
ACT: Being cleaned | It's clean | Drying | Hi {first}, the {what} came out great, {price}. Now a window open, and nobody walks on it. | It's beige? I thought it's brown!
ACT: Drying | Socks yes, shoes no | Second look | Hi {first}, socks are fine from now. Shoes and the table legs, please only tomorrow. | They jumped down before I read it
ACT: Second look | Nothing came back | Done | Hi {first}, did a spot come up again? Within 14 days we come back free. | Nothing. I keep looking for it
MESS: Can we walk on it already? The kids are on the couch since two | 4 | You're on somebody's stairs with a hot hose in your hand.
PAPER: Cleaning slip | Three rooms are $195. Red juice, ink and old spots can stay, and the price stays the same. A spot that comes up again we do free for 14 days.
HELLO: Is it a carpet, a rug or a couch, and what got on it?
ASKS: Hi, how much for the stairs? I'm embarrassed to send the picture
JOB: three rooms and a hallway | 230 | 1
JOB: a couch with ink | 140 | 1
JOB: a rug from grandma | 210 | 1
JOB: grape juice, white carpet | 145 | 2
JOB: a playroom with slime | 145 | 2
JOB: an office, six rooms | 480 | 3
JOB: carpets in a school | 1450 | 3
JOB: stairs, two floors | 150 | 4
JOB: a dining room, twelve chairs | 300 | 5
JOB: two bedrooms and a closet | 175 | 6
JOB: one spot in the hallway | 145 | 7
VISIT: Stairs and a hallway
VISIT: Wash the white couch
VISIT: Rug goes back
VISIT: Hall, after the wedding
VISIT: Office, after six
VISIT: Second look at a spot
VISIT: Three rooms before guests
CALENDAR: Homes
CALENDAR: Evenings
CALENDAR: Rugs come back
CHAT: whatsapp | I put salt on it, then vinegar, then baking soda. Now it's blue | Please don't put anything more on it. I can come at 4, $145 | I'm sitting on my hands
CHAT: sms | Do I have to move the piano? | No, we go around it. Couches and tables we move | Good, because we can't
CHAT: whatsapp | Is $195 for three rooms or for each room? | For all three. The hallway comes free with it | Then come this week
CHAT: email | Our office carpet looks like a parking lot. Can you do it when nobody is here? | Sure, from 7 in the evening, $480, dry by the morning | The code for the door is in the attachment
CHAT: webchat | How long until it's dry? We're having thirty people tomorrow night
CHAT: instagram | Is that the same rug?? Before and after?
CHAT: sms | The spot is back. It was gone and now it's looking at me again
TICKET: The spot came up again | It was gone for two days, and this morning it's back in the same place.
TICKET: Still wet in the morning | It's the next morning and the corner by the window is still wet.
TICKET: Couch stands wrong | You put the couch back, but it's on the other wall. My mother can't move it.
TASK: Fill up the machine, hot water
TASK: Bring back the white rug
TASK: Foam feet for table legs, we're out
TASK: Door code for tonight's office
TASK: Second look, the red juice
TASK: Price for the school, all classrooms
TASK: Dry the pads in the van
PROJECT: A room for rugs | So eight can hang and dry at once, not three.
PROJECT: Halls, every month | Three wedding halls on one fixed night each.
REVIEW: 5 | I didn't know my carpet has a pattern. Eleven years.
REVIEW: 5 | They told me the ink won't come out all the way. Honest. And most of it did.
REVIEW: 4 | Beautiful. It took till the evening to dry, and we ate in the kitchen.
REVIEW: 5 | Grape juice at noon, guests at seven. Nobody saw a thing.
REVIEW: 2 | Clean, yes. But nobody told me we can't walk in there until night.
KNOW: How long does it take to dry? | Four to eight hours with a window open. In winter better overnight.
KNOW: How much is it for one room? | The smallest visit is $145. Three rooms are $195, so do three.
KNOW: Will the spot come out? | Most do. Red juice, ink and old pet spots can stay, and we tell you before.
KNOW: Do I have to move the furniture? | We move couches and tables. Small things and toys, please you.
KNOW: What if the spot comes back? | It happens in the first days. Within 14 days we come again free.
GAP: Do you also clean mattresses?
GAP: Can you take the smell of smoke out?
RULE: Toys off the floor | 1 day before Cleaning day | Hi {first}, we come tomorrow. Please take the toys and small things off the floor, the couch we move.
RULE: Did it come back? | 3 days after Cleaning day | Hi {first}, look at the place where the spot was. If it came up again, write us, that's free.
RULE: Socks only | moves to Cleaned | Hi {first}, it dries for about 6 hours. A window open, and socks only until tomorrow.
TEAM: Office | in
TEAM: Van one | out
TEAM: Evening van | out
STATUS: This is one rug. Left side washed, right side not. Yes, the same rug.
STATUS: Spilled something? Press with a white towel. Don't rub, don't try salt, don't try vinegar. Write us.
STATUS: Today: slime in a playroom. We won. It took an hour.
FORM: What should be cleaned? | Rooms, wall to wall; Stairs; A rug; A couch; An office or a hall
SNIPPET: Fresh spill | Hi {first}, press a dry white towel on it and don't rub. Nothing from the kitchen, please. We come today or tomorrow.
SNIPPET: How to dry it | One window open, heat on, socks only until tomorrow. The foam under the table legs stays for two days.
FIRM: Wedding hall | One night every month
FIRM: Office | Four times a year, after six
NEWS: Before the family comes | Hi {first}, before the house fills up: three rooms are $195, and by the evening it's dry. Which morning is good?
NEWS: After the winter | Hi {first}, salt and mud sit deep in the stairs now. One floor is $75, together with three rooms $60.
CAREFUL: Kleegr doesn't know if a spot will come out, and the AI never promises it. It keeps which carpet is when, what's in it, and who was told that it can stay.
HEARS: carpet cleaning, carpet cleaner, carpet cleaners, clean carpets, wash carpets, rug cleaning, clean rugs, steam cleaning, couch cleaning | carpets, rugs
`;
