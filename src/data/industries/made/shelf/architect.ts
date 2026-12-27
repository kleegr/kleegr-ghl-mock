export default `
KIND: cases
TRADE: Architect | Draws houses and additions, and gets them through the town
NAME: North Light Drawings
WORK: Project | Projects
STEP: Called; Saw the house; Price is out; Signed; Drawing; Town said yes, paid; Stays in the old house
WAITS: Price is out | Signed
PRICE: Drawings for an addition | 6800 | 90 | Everything the town and the builder need
PRICE: A new house | 18500 | 120 | From the first sketch to the permit
PRICE: Basement or porch | 2400 | 60 | One set, ready for the town
PRICE: Apartments, per building | 32000 | 120 | With the engineer
PRICE: First look at your house | 250 | 60 | It comes off the price
EXTRA: Pictures from inside, three rooms | 650
EXTRA: One more night at the town board | 450
QUIET: an addition with three bedrooms | 6800 | 22 | Hi {first}, I kept your sketch on my table. Do you still need the three bedrooms? | Four now. We have news! Yes, please go on. | They needed one bedroom more and were shy to say it.
OWES: drawings for a second floor | 7400 | 27 | Just paid it. The permit hangs in my window!
CLAIM: a kitchen that moved a third time | 900 | $900 because I moved a sink on paper? | Two rounds of changes are in the price. Every one after that is $900. | It was the third time. My wife says it was the fifth.
CALL: We need three more bedrooms and we don't know if up or back. Can you come and look? | Up or back
LIST: Drawings on the table | Drawing
COLUMN: Goes out | date
COLUMN: Who's waiting | choice | The town/The builder/The owner/The engineer
COLUMN: Which round | number
COLUMN: Price | money
STANDS: First sketch/Owner looks at it/At the engineer/At the town/Approved
ROW: The house with the turret | 0 | The owner | 3 | 18500 | Owner looks at it
ROW: The second floor on the corner | -2 | The town | 1 | 7400 | At the town
ROW: The basement with two exits | 1 | The builder | 1 | 2400 | At the engineer
ROW: The porch that wraps around | 2 | The owner | 2 | 2400 | Owner looks at it
ROW: The shul's new entrance | 5 | The engineer | 1 | 9200 | First sketch
ROW: The kitchen that moved again | 0 | The owner | 4 | 6800 | Owner looks at it
ROW: The four apartments | 9 | The town | 2 | 32000 | At the town
ROW: The house on a hill | 3 | The engineer | 1 | 21000 | First sketch
ROW: The garage with a room on top | -6 | The builder | 2 | 3900 | Approved
ACT: First sketch | Show it to them | Owner looks at it | Hi {first}, the first sketch of {what} is in your mail. Look at it at night, when it's quiet. | At night? You don't know our house!
ACT: Owner looks at it | They like it | At the engineer | Hi {first}, good, {what} goes to the engineer now. From here on every change costs time. | I'm hiding the pencil from my wife
ACT: At the engineer | Hand it in | At the town | Hi {first}, {what} is at the town since this morning. Their next meeting decides. | Now I'm nervous
ACT: At the town | They said yes | Approved | Hi {first}, the town said yes to {what}! Your builder can pick up the set today. | WE'RE BUILDING! Thank you!
MESS: My builder is standing here and asks where the window goes! | 3 | You're at the town, third in line, with your phone on silent.
PAPER: Agreement for drawings | Half when we start, half when it goes to the town. Two rounds of changes are in the price, every one after that is $900. What the town decides, we can't promise.
HELLO: Do you have a drawing with us, or is it something new?
ASKS: Hi, how much of our lot can we still build on?
JOB: three bedrooms, up or back | 6800 | 1
JOB: a porch with a roof | 2400 | 1
JOB: a basement apartment | 2900 | 1
JOB: a new house on an old lot | 18500 | 2
JOB: a kitchen that opens to the yard | 4200 | 2
JOB: a second floor for a young family | 7400 | 3
JOB: four apartments in a row | 32000 | 3
JOB: a shul's new entrance | 9200 | 4
JOB: a house on a steep hill | 21000 | 5
JOB: a room over a garage | 3900 | 6
JOB: an addition they put off | 6800 | 7
VISIT: First look, corner house
VISIT: Measure every room
VISIT: Go over the second round
VISIT: Town board, 7:30 in the evening
VISIT: Walk the lot with the builder
VISIT: Choose windows on paper
VISIT: Meet the engineer
CALENDAR: First look
CALENDAR: Go over drawings
CALENDAR: At the town
CHAT: whatsapp | Can the stairs be on the other side? | They can, but then the bathroom goes to the front | Leave the stairs!
CHAT: email | What does the town still want from us? | One page: how the rain runs off. It goes in tomorrow | So close!
CHAT: sms | How many feet do we have to stay from the neighbor? | On your street 15. You have 22, so seven to play with | Seven feet is a pantry!
CHAT: whatsapp | My wife moved the island again | On paper it costs nothing yet. Send me a picture | She drew it on a napkin
CHAT: sms | Is the closet deep enough for a crib?
CHAT: webchat | Do you also draw for stores?
CHAT: email | The builder says the beam is too low. Who's right?
TICKET: Wrong window on page 3 | On page 3 the window is over the stove. That can't be.
TICKET: No answer for a week | I sent my changes last Sunday. Did anybody see them?
TICKET: Builder has the old set | He's building from the drawing before the last one. Please send him the right one.
TASK: Page for the rain water
TASK: Call the town clerk
TASK: Print two sets, corner house
TASK: Send the builder the new page
TASK: Measure the attic again
TASK: Ask the engineer about the beam
TASK: Bring the old drawings back
PROJECT: Show it from inside | People don't read drawings. They want to stand in the kitchen.
PROJECT: Rules of every village | How high, how close and how much, on one page each.
REVIEW: 5 | We thought we needed a new house. They found four bedrooms in the old one.
REVIEW: 5 | They stood up at the town meeting and answered every question.
REVIEW: 4 | Beautiful plan. The town took its time, not them.
REVIEW: 5 | They asked where the strollers go. No one ever asked that.
REVIEW: 2 | I like the house, but I had to ask three times for the last page.
KNOW: How long until we can build? | Drawings take about four weeks, the town another six to ten.
KNOW: What does an addition cost to draw? | Around $6,800 with everything the town asks for. The first look is $250 and comes off.
KNOW: How often can we change it? | Two rounds are in the price. After that it's $900 a round.
KNOW: Do you know a builder? | Yes, a few who read drawings. You choose, we get nothing for it.
KNOW: How much can we still build? | Send us your survey. In two days you know how many feet are left.
GAP: Do you come by while they're building?
GAP: Can we use a plan we found online?
RULE: Bring the survey | moves to Saw the house | Hi {first}, please send me your survey, all four corners. Then I can tell you what fits.
RULE: Look at it slowly | 2 days before Goes out | Hi {first}, in two days it goes out. Look once more: doors, plugs, and where the strollers go.
RULE: Only this set | moves to Town said yes, paid | Hi {first}, give your builder only the set with the stamp. All the older ones go in the garbage, please.
TEAM: Office and phone | in
TEAM: Draws | in
TEAM: Measures, goes to the town | out
STATUS: Town board, 9:40 in the evening. They said yes. Good night.
STATUS: Napkin, kitchen table, 2019. The same kitchen, today.
STATUS: Before you buy a lot, ask how much of it you can build on.
FORM: What do you want to build? | An addition; A new house; A basement; A porch; I don't know yet
SNIPPET: The survey | Hi {first}, it's the drawing with the lines of your lot, from when you bought the house. A picture is enough.
SNIPPET: How it goes | First look, sketch, two rounds of changes, engineer, town. About three months until somebody digs.
FIRM: Home builder | Six houses, one plan, turned around
FIRM: Yeshiva | A new wing, floor by floor
NEWS: Build in the spring | Hi {first}, who wants to dig in April has to be at the town in January. Should we take a first look?
NEWS: New rules | Hi {first}, your village changed how close you may build. Some lots got bigger that way. Should I look at yours?
CAREFUL: Kleegr doesn't draw and never says what a town will allow. It keeps which drawing is the last one, who has it, and what was changed.
HEARS: architect, architects, architecture, architectural drawings, architect office, draw houses, house plans, draw plans, building plans | drawings, plans, blueprints
`;
