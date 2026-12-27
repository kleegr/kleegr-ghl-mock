export default `
KIND: in
TRADE: Barber shop | Cuts hair and trims beards for men and boys
NAME: Third Chair Barbers
WORK: Haircut | Haircuts
STEP: Asked; Talked; Price is out; Booked; In the chair; Looks sharp; Went home shaggy
WAITS: Price is out | Booked
PRICE: Haircut | 40 | 30 | Clippers or scissors, neck cleaned up
PRICE: Haircut and beard | 58 | 45
PRICE: Boy's haircut | 28 | 20 | With a lollipop at the end
PRICE: Twenty boys, we come to you | 460 | 240 | Two barbers, we bring the cape and the broom
PRICE: Quick look, does it need a cut | 0 | 5
EXTRA: Jar of styling cream | 16
EXTRA: Hot towel | 8
QUIET: seven haircuts before a wedding | 245 | 12 | Hi {first}, should I keep two chairs free for you before the wedding? | I was still counting heads! It stays seven. Yes, please, both chairs. | They were still counting heads.
OWES: twenty haircuts in a dormitory | 460 | 17 | Just paid it. Twenty boys, and not one told me there's a bill!
CLAIM: a haircut nobody came to | 20 | $20 for a haircut I didn't get? I still have all the hair! | Not coming, and not telling us two hours before, costs $20. | Ok, fair. Can I come tomorrow? It's getting wild.
CALL: Hi, my son has an interview at 3 and looks like a broom. Is a chair free? | A haircut today
LIST: Haircuts today | Haircut
COLUMN: Comes | date
COLUMN: How they like it | text
COLUMN: Chair | choice | Window/Middle/Back
COLUMN: Price | money
STANDS: Asked for a time/Booked/Waits outside/In the chair/Done
ROW: Three boys' haircuts | 0 | Two all over, no crying | Middle | 84 | Waits outside
ROW: House call, two brothers | -2 | Four on top, scissors in front | Back | 120 | Asked for a time
ROW: Haircut and beard, 2:30 | 0 | Beard square, not round | Window | 58 | In the chair
ROW: Long hair, scissors only | 0 | One inch, and they mean one inch | Window | 45 | Booked
ROW: First haircut ever | 1 | Keep a curl for the mother | Middle | 28 | Booked
ROW: Haircut before an interview | 0 | Short, no part, shave the neck | Back | 40 | Booked
ROW: Father and son | 2 | Both the same, a one and a half | Middle | 68 | Asked for a time
ROW: Beard trim only | 3 | Only the edges, the length stays | Window | 24 | Booked
ROW: Zero on the sides | -1 | Like last time, only shorter | Back | 40 | Done
ACT: Asked for a time | Offer 5:15 | Booked | Hi {first}, {what}: 5:15 is free. Should I write it in? | 5:15 is good. Straight from work
ACT: Booked | We're running late | Waits outside | Hi {first}, {what}: we're twenty minutes behind. Have a coffee, I text you when it's time. | Thanks. Better a coffee than your bench
ACT: Waits outside | Your chair is free | In the chair | Hi {first}, five minutes and the chair is yours: {what}. Come on in. | Coming! One fell asleep, I'm carrying him in
ACT: In the chair | Brushed off, done | Done | Hi {first}, looks good! In four weeks it needs a trim. Same day, same chair? | Same chair, same everything
MESS: How long is the wait? I have three boys in the car | 1 | Clippers in one hand, a boy's head in the other.
PAPER: Booking a chair | A booked chair is held for ten minutes. For a group we take half the price before.
HELLO: Do you want a time today, or is it for another day?
ASKS: Can I walk in, or do I need a time? It's only a trim
JOB: haircut before a wedding | 40 | 1
JOB: four boys, one wild one | 112 | 1
JOB: a beard that got away | 58 | 1
JOB: grandfather, a house call | 75 | 2
JOB: father and two sons | 96 | 2
JOB: thirty boys before the holidays | 690 | 3
JOB: groom and four brothers | 260 | 3
JOB: haircut every third week | 40 | 4
JOB: scissors only, no machine | 45 | 5
JOB: haircut and beard, monthly | 58 | 6
JOB: a cut at midnight | 40 | 7
VISIT: Haircut
VISIT: Haircut and beard
VISIT: Two boys, one after another
VISIT: First haircut, camera ready
VISIT: Beard trim
VISIT: House call, a grandfather
VISIT: Groom, the day before
CALENDAR: Chairs
CALENDAR: Groups
CALENDAR: House calls
CHAT: whatsapp | Is it full now? | Two are waiting. In half an hour it's quiet | I'll come in half an hour then
CHAT: sms | What number did you use on the sides last time? | A two, and a four on top | Yes, that one. My wife liked it
CHAT: whatsapp | He cut his own hair. In the front. Can you save it? | Bring him in, we've seen worse. It gets short | Please don't laugh when he walks in
CHAT: email | Can you come to our school before the holidays? About thirty boys | Yes, two barbers, one morning, $690. We bring everything | Great, I'll make a list with the names
CHAT: webchat | Do you take walk-ins before the holidays?
CHAT: instagram | How much is a cut like in the last picture?
CHAT: sms | I left my hat on the hook. Black, size 7 and a quarter
TICKET: One side is longer | I saw it at home in the mirror. The left side is longer. Can I come back?
TICKET: Too short | I said a little off the top. My mother didn't recognize me.
TICKET: Waited forty minutes | I had a time at 4 and sat down at 4:40. Why do I book, then?
TASK: Oil the clippers, change two blades
TASK: Order capes and neck strips
TASK: Call the towel service
TASK: Fix the chair that goes down alone
TASK: Write up the barbers' hours
TASK: Two more lollipop boxes
TASK: Holiday hours on the door
PROJECT: A fourth chair | For the weeks before the holidays, when they stand out to the street.
PROJECT: Less standing around | Everybody waits at home or in the car and gets a text when it's time.
REVIEW: 5 | They wrote down how I like it. I sit down, say nothing, and it's right.
REVIEW: 5 | Three boys, one hour, zero tears. I want to live there.
REVIEW: 4 | Best fade around here. The coffee, not so much.
REVIEW: 5 | I waited in the car with the heat on until they texted. That's how it should be.
REVIEW: 2 | Good barber, but eight people ahead of me and nobody told me on the phone.
KNOW: Do I need an appointment? | No, but with a time you wait ten minutes and not fifty.
KNOW: How much is a haircut? | $40, boys $28. With a beard trim it's $58.
KNOW: What if I can't come? | Write us two hours before and it's fine. After that it costs $20.
KNOW: Do you come to the house? | Yes, for groups or for who can't get out. From $75.
KNOW: Do you do a first haircut? | Yes, $28. Bring the camera and something sweet.
GAP: Can I pick which barber I get?
GAP: Do you sell clippers for at home?
RULE: Tomorrow at the barber | 1 day before Comes | Hi {first}, your chair waits for you tomorrow. Can't make it? Write now, somebody else would love it.
RULE: The chair is yours | moves to Booked | Hi {first}, you're in! We hold the chair for ten minutes. Late? Just write.
RULE: Four weeks later | 28 days after Comes | Hi {first}, it's four weeks. Does the hat still fit? Write a day, and I save you the chair.
TEAM: Front | in
TEAM: First chair | in
TEAM: Second chair | in
STATUS: No wait right now. First three who write "me" sit down right away.
STATUS: The week before the holidays is half full. Don't write me the last day, I can't stretch it.
STATUS: Before and after. Same boy, I promise.
FORM: What do you need? | Haircut; Haircut and beard; Boys; A group; Somebody to come to us
SNIPPET: How long is the wait | Hi {first}, I put you on the list. Stay where it's warm, I text you when the chair is free.
SNIPPET: Before the holidays | The last three days it's only with a time. Tell me how many heads, and I find you one.
FIRM: School | Thirty boys, twice a year
FIRM: Senior home | Two mornings a month
NEWS: Before the holidays | Hi {first}, the last week is always crazy. Come this week, sit down right away, and you're done.
NEWS: A quiet hour | Hi {first}, Tuesdays until noon nobody waits. A haircut then is $34. Write "me" for a chair.
CAREFUL: Kleegr doesn't count who's sitting on the bench. The barber presses, and the next one gets a text. No talk about anybody's hair falling out.
HEARS: barber, barbershop, barber shop, haircuts for men, men's haircuts, cut hair for men, boys' haircuts, beard trim, beard trims | cut hair, haircuts, haircut
`;
