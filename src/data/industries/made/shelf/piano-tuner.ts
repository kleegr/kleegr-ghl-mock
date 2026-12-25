export default `
KIND: out
TRADE: Piano tuning | Tunes and repairs pianos in homes, schools and halls
NAME: Eighty-Eight Keys
WORK: Tuning | Tunings
STEP: Asked; Knows the piano; Price is out; Day is set; Lid is open; Sounds right; Stays a shelf
WAITS: Price is out | Day is set
PRICE: Tuning | 185 | 90 | Every string, and small things on the way
PRICE: Tuning, long forgotten | 305 | 150 | More than five years: two rounds
PRICE: Keys that stick | 95 | 60 | Often it's a pencil
PRICE: A school, three pianos | 495 | 240 | All in one morning, before the bell
PRICE: Look at it before you buy | 120 | 45 | With an honest word
EXTRA: Humidity box, put in | 160
EXTRA: Felt for the bench legs | 15
QUIET: an upright, nine years without tuning | 305 | 26 | Hi {first}, your piano wasn't tuned in nine years. Should we make it ten? | No, no! I was ashamed, there are stickers on all the keys. Yes, come! | They were ashamed of the stickers on the keys.
OWES: three pianos at a school | 495 | 33 | Just paid it. The whole building heard you, and nobody told the office!
CLAIM: the second round of tuning | 120 | $120 for a second round? Just get it right the first time! | A piano not tuned in five years needs two rounds, the second is $120. | Eleven years, ok. I thought nobody would notice.
CALL: Hi, the movers just left, and now the piano sounds like a toy. Can you come? | A piano after moving
LIST: Pianos this month | Piano
COLUMN: Day | date
COLUMN: What it needs | text
COLUMN: Last tuned | text
COLUMN: Price | money
STANDS: Time again/Day is set/Waits for a part/On it now/In tune
ROW: The school's grand piano | 0 | Concert tonight, two high notes are off | In the spring | 185 | On it now
ROW: The brown upright | -6 | A new hammer, it's on the way | Four years ago | 240 | Waits for a part
ROW: The upstairs baby grand | 1 | Tuning, the pedal squeaks | A year ago | 185 | Day is set
ROW: Grandmother's piano | 3 | Two rounds, one key is silent | Nobody knows | 305 | Day is set
ROW: The white upright | 0 | Eleven stuck keys, juice | Two years ago | 280 | Day is set
ROW: The piano in the hall | 5 | Tuning before a wedding | Six months ago | 185 | Time again
ROW: The rehearsal piano | 8 | They play it nine hours a day | Three months ago | 165 | Time again
ROW: The old player piano | 12 | A string, hard to find | Before the war | 420 | Waits for a part
ROW: The little spinet | -2 | Tuning, felt under the legs | A year ago | 200 | In tune
ACT: Time again | Offer a morning | Day is set | Hi {first}, {what} is due for a tuning. This week a morning is free. Should I come? | Yes please, it started to sound like a cat
ACT: Day is set | I'm on my way | On it now | Hi {first}, I'm on my way to {what}. Please take the pictures off the top. | There are nineteen pictures. I need ten minutes
ACT: Waits for a part | The part came | Day is set | Hi {first}, the part for {what} is here. One hour, and it plays again. Is morning good? | Morning is good, the baby is up anyway
ACT: On it now | It's in tune | In tune | Hi {first}, {what} is in tune. Please, no flowers on top, and no heater next to it. | The flowers are already on it. Moving them!
MESS: Is the piano done? The parents come at 7, and the choir is here | 1 | Your ear is on one string, and the phone hums along.
PAPER: What we said | A tuning is $185. If it's dark and locked when I come, the trip is $60.
HELLO: Is it an upright or a grand, and when was it tuned the last time?
ASKS: Hi, somebody gives us a piano for free. Is there a catch?
JOB: a free piano, first look | 120 | 1
JOB: an upright after moving | 185 | 1
JOB: a key that clicks | 95 | 1
JOB: a grand, twice a year | 370 | 2
JOB: a pedal that squeaks | 95 | 2
JOB: a shul's upright | 305 | 3
JOB: seven practice rooms | 1090 | 3
JOB: a baby grand, tuning | 185 | 4
JOB: juice between the keys | 280 | 5
JOB: a piano before an exam | 185 | 6
JOB: a piano without strings | 120 | 7
VISIT: Tune the baby grand
VISIT: School, three pianos
VISIT: Second round, old upright
VISIT: Look before they buy
VISIT: Put in a new hammer
VISIT: Tuning before a concert
VISIT: Get a pencil out
CALENDAR: Tunings
CALENDAR: Repairs
CALENDAR: First look
CHAT: whatsapp | Does it have to be quiet while you tune? | Yes please. No vacuum, no dishwasher, and no cousin on the trumpet | I'll send everybody to the park
CHAT: sms | We moved it to the other wall. Do we have to tune again? | Wait two weeks until it gets used to the room, then I come | Didn't know a piano has feelings
CHAT: whatsapp | One key doesn't come up again. What do I do? | Don't pull it. Most times there's a pencil or a coin under it | It was a cookie
CHAT: email | Can you tune our three pianos before the school concert? | Yes, one morning, $495. I start at 7, before the children | Perfect. The janitor will open for you
CHAT: webchat | Do you buy old pianos? It's very heavy and very beautiful
CHAT: whatsapp | Listen to this. Is that normal, or did my son break it?
CHAT: sms | We have a new carpet under it. Does that change anything?
TICKET: The high notes again | It was perfect for a week. Now the high notes are off again. Can you listen?
TICKET: Came during nap time | I said after 2. You rang at 1, and the baby gave a concert too.
TICKET: Still a buzz | It buzzes on one note, only in the evening. I'm not making it up.
TASK: Order piano wire, two sizes
TASK: Hammer for the brown upright
TASK: Write everybody from last winter
TASK: Glue the ivory on grandmother's piano
TASK: Price for the seven practice rooms
TASK: Bring the kneeling pad this time
TASK: Ask three movers for new pianos
PROJECT: Every piano, twice a year | Everybody hears from us before it sounds bad, not after.
PROJECT: The old grand in the workshop | New strings and hammers, ready to sell in the spring.
REVIEW: 5 | I thought my daughter plays badly. It was the piano.
REVIEW: 5 | A pencil, two coins and my earring came out. And now it sounds like new.
REVIEW: 4 | Very exact. My dog left the house at the high notes.
REVIEW: 5 | I wanted to buy an old one. They told me no, and saved me a thousand dollars.
REVIEW: 2 | Sounds beautiful, but I took a morning off and nobody told me it's the afternoon.
KNOW: How often does it need a tuning? | Twice a year, once when the heat goes on and once when it goes off.
KNOW: What does it cost? | $185. If it wasn't tuned in five years, $305, because it needs two rounds.
KNOW: How long are you here? | About an hour and a half. It has to be quiet.
KNOW: Is a free piano a good idea? | Sometimes. For $120 I look at it first. Moving it costs more than that.
KNOW: We just moved. When do we tune? | Two weeks after the move. The piano has to get used to the room.
GAP: Do you move pianos too?
GAP: Can you tune a harpsichord?
RULE: Tomorrow I tune | 1 day before Day | Hi {first}, tomorrow I tune. Please take everything off the top, and plan a quiet hour.
RULE: Half a year later | 180 days after Day | Hi {first}, it's half a year, and the heat dried out the wood. Should I come and listen?
RULE: Day is set | moves to Day is set | Hi {first}, it's set. If a key sticks or something buzzes, write it down until I come.
TEAM: Office | in
TEAM: Tunes | out
TEAM: Repairs | out
STATUS: Out of one piano today: two pencils, a hearing aid battery and a love letter from 1962.
STATUS: The heat is on, the wood gets dry, and your piano goes flat. Two mornings are free.
STATUS: This is an A before. And this is an A after. Turn the sound on.
FORM: What's with the piano? | Needs a tuning; A key sticks; We just moved; Want to buy one; A school or hall
SNIPPET: Before I come | Hi {first}, please take the pictures off the top. And no vacuum for ninety minutes, I tune by ear.
SNIPPET: Where to put it | Not next to the heater, not in the sun, not at an outside wall. Then it stays in tune.
FIRM: School | Three pianos, twice a year
FIRM: Hall | The grand, before every concert
NEWS: The heat is on | Hi {first}, heating season dries out every piano. Two weeks from now is the right time to tune. Which morning is good?
NEWS: Before the recitals | Hi {first}, in the spring everybody has a recital and I have no mornings left. Should I write you down now?
CAREFUL: Kleegr doesn't hear if a piano is out of tune. It knows when it was tuned last, and writes before it sounds bad. Never say what an old piano is worth.
HEARS: piano tuner, piano tuning, tune pianos, piano technician, fix pianos, repair pianos, piano repair, restore pianos | pianos, piano
`;
