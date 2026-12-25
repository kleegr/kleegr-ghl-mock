export default `
KIND: order
TRADE: Embroidery shop | Sews names and logos on shirts, hats, towels, jackets and tallis bags
NAME: Thread Count
WORK: Order | Orders
STEP: Asked; Logo came in; Price is out; Sample sewn; Folded and packed; Picked up; Went with print
WAITS: Price is out | Sample sewn
PRICE: Name on a towel or bag | 14 | 10 | One line, any color of thread
PRICE: 24 polo shirts with a logo | 624 | 60 | The shirts are in the price
PRICE: Linen set with letters | 135 | 45 | Six pieces for a kallah, two letters on each
PRICE: Twenty crew jackets | 1380 | 60 | Small in front, big on the back
PRICE: Set up a logo | 45 | 30 | Once, then it stays in the machine
EXTRA: Name on the sleeve | 8
EXTRA: One hat more | 19
QUIET: forty staff shirts with a logo | 960 | 15 | Hi {first}, your logo is on the machine already. Should I start with the forty shirts? | Nobody tells me their size! Now I have all forty. Yes, start. | They were still collecting everybody's sizes.
OWES: hats for a landscaping crew | 380 | 23 | Just paid it. Five guys lost theirs already, so make me five more!
CLAIM: setting up a logo | 45 | What did you set up? I sent you a picture of it! | Machines can't sew a picture. We redraw it once in stitches, $45. | Ah, once and never again. Ok, that's fair.
CALL: I need a name on a towel by tomorrow, it's a baby present. Is that possible? | A baby present
LIST: Orders by the machines | Order
COLUMN: Needed by | date
COLUMN: Thread | text
COLUMN: Pieces | number
COLUMN: Price | money
STANDS: Logo isn't ready/Sample is sewn/Under the needle/Packed/Picked up
ROW: Trip sweatshirts | 0 | White on navy, name on the sleeve | 90 | 2160 | Under the needle
ROW: Crew hats | -1 | Orange, thick letters | 36 | 684 | Under the needle
ROW: Staff polo shirts | 3 | Two blues, small logo | 40 | 960 | Logo isn't ready
ROW: Kallah towels | 2 | Cream on cream, two letters | 24 | 290 | Sample is sewn
ROW: Tallis bags | 5 | Silver thread, Hebrew name | 3 | 135 | Under the needle
ROW: Chef aprons | 4 | Red, only the word "Chef" | 12 | 228 | Sample is sewn
ROW: Baby blankets for twins | 0 | Two names, two colors | 2 | 56 | Packed
ROW: School backpacks | 8 | Yellow, first names | 65 | 910 | Logo isn't ready
ROW: Cloth napkins for a wedding | -4 | Dark green, one letter | 150 | 600 | Picked up
ACT: Logo isn't ready | The logo is set | Sample is sewn | Hi {first}, here's a picture of the sample for your {what}. Is the size of the letters good? | A little bigger. My mother has to read it
ACT: Sample is sewn | They like it | Under the needle | Hi {first}, thank you! Your {what} are going under the needle, all like the sample. | Check the spelling one more time!
ACT: Under the needle | They're packed | Packed | Hi {first}, your {what} are done and packed, {price}. Count them here with us, please. | The bus is making a stop by you!
ACT: Packed | Picked up | Picked up | Hi {first}, thank you! Wash your {what} inside out and not hot, then the thread stays shiny. | Now you tell me! Ok, not hot
MESS: Are the sweatshirts done? The bus leaves in an hour with ninety girls | 1 | You stop six needles and count sweatshirts out loud.
PAPER: Sample okay | We sew what you see on the sample, also the spelling. A machine can't sew a picture, so we redraw a logo once for $45.
HELLO: Do you bring the pieces, or do we order them for you?
ASKS: Hi, can you do just one hat, or is there a minimum?
JOB: a name on fifteen robes | 330 | 1
JOB: uniforms for a new daycare | 720 | 1
JOB: a patch over a hole | 18 | 1
JOB: caps for a fishing trip | 285 | 2
JOB: scrubs for a dentist's office | 410 | 2
JOB: a big letter on pillowcases | 95 | 3
JOB: vests for a volunteer group | 1650 | 3
JOB: a challah cover with a name | 48 | 4
JOB: one jacket that was missing | 69 | 5
JOB: two hundred tote bags | 1700 | 6
JOB: shirts for one single day | 240 | 7
VISIT: Pick thread colors
VISIT: Bring in fifty towels
VISIT: Look at the hat sample
VISIT: Try sizes, polo shirts
VISIT: Count and pick up
VISIT: Show a complicated logo
VISIT: Letters for the linen
CALENDAR: Samples
CALENDAR: Drop off
CALENDAR: Pick up
CHAT: whatsapp | The logo has eleven colors. Is that a problem? | Not for the machine, only for your price. Four look better on a hat | Four it is. The sun can go
CHAT: sms | Can you take out an old name and sew a new one? | We can take it out, but you see where it was. A patch looks better | Patch then
CHAT: email | We need 20 jackets for our crew before the cold gets worse. What's the price? | $1,380 with the jackets, logo in front and on the back | Sizes are attached, two are XXL
CHAT: whatsapp | How do you spell it on the bag, with one L or two? | You tell us! We sew what's on your paper | I'm asking the mother now
CHAT: webchat | Do you sew on leather too?
CHAT: sms | One shirt is still missing, the small one
CHAT: facebook | How much for 12 hats with a tractor on them?
TICKET: Wrong name on a towel | Eleven names are right and one kid got a new name. Can you make one more by tomorrow?
TICKET: Thread is pulling | On one hat there's a loose thread in the O. If I pull it, the whole O is gone.
TICKET: Shirts got small | We washed the shirts and now nobody fits in them. What did we do wrong?
TASK: White thread, the last cone is on
TASK: Oil all six heads
TASK: Redraw the logo with thin lines
TASK: Ask the school for the names list
TASK: Cut loose threads on the hats
TASK: Order two XXL jackets
TASK: New needles before the leather patches
PROJECT: A wall of logos | Every logo we ever set up, on one hat each.
PROJECT: Camp orders before Pesach | In June everybody wakes up at once. Whoever orders early gets the sizes.
REVIEW: 5 | They saw that "Restaurant" was spelled wrong in our own logo. Six years nobody did.
REVIEW: 5 | Ninety sweatshirts, packed by bunk. The counselors nearly cried.
REVIEW: 4 | Looks very rich. The gold thread is a little more yellow than on the picture.
REVIEW: 5 | One hat for my father, and they didn't laugh at me for ordering one.
REVIEW: 2 | Nice sewing, but I was the one who found out that three were missing.
KNOW: Is there a minimum? | No. One towel is $14. From 24 pieces every piece gets cheaper.
KNOW: How fast can you sew it? | One name two days. Shirts with a logo ten days, because the shirts come first.
KNOW: Can I bring my own shirts? | Yes, from $9 a piece. Bring one extra, for the sample.
KNOW: Which picture of my logo do you need? | The biggest one you have. We redraw it in stitches once, $45.
KNOW: Does it come off in the wash? | No. Wash it inside out and not hot, and it outlives the shirt.
GAP: Can you sew a child's drawing?
GAP: Do you also print on shirts?
RULE: All the sizes? | 7 days before Needed by | Hi {first}, your order is needed in a week. Is the list of names and sizes final?
RULE: Sample is coming | moves to Sample sewn | Hi {first}, thank you! We're sewing one piece as a sample now. You get a picture, and you say yes or no.
RULE: Somebody's missing one | moves to Picked up | Hi {first}, somebody always comes a week later without a shirt. Write here, your logo is in the machine.
TEAM: Counter and samples | in
TEAM: Machines | in
TEAM: Threads and packing | in
STATUS: Six needles, ninety sleeves, ninety names. Please, nobody talk to me until four.
STATUS: A towel is a towel. With a name on it nobody at the pool takes it. $14.
STATUS: Guess what this logo is. The picture they sent was as big as a stamp.
FORM: What should we sew on? | Shirts or jackets; Hats; Towels or linen; A bag; I only have an idea
SNIPPET: Send the logo | Hi {first}, send me the logo as big as you have it. Out of a business card photo it gets blurry.
SNIPPET: Sew or print | Up to four colors, sewing looks better and stays. A big photo on the back, that's printing.
FIRM: Contractor | Jackets and hats for the crew
FIRM: Summer camp | Shirts with every name on them
NEWS: One is missing | Hi {first}, new people on the team since the last order? Your logo is still in the machine, from one piece on.
NEWS: Camp comes fast | Hi {first}, camp shirts ordered now come in every size. In June only the small ones are left.
CAREFUL: Kleegr doesn't sew and doesn't check how a name is spelled. It keeps the list, the sample and who said yes to it, and tells people when it's packed.
HEARS: embroidery, embroider, embroidered, embroidering, monogram, monogramming, monograms, custom hats, custom shirts, logos on shirts, names on towels | uniforms, polo shirts, hats
`;
