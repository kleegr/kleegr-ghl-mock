export default `
KIND: out
TRADE: Handyman service | Does all the small things in the house that nobody else comes for
NAME: One List Handyman
WORK: Visit | Visits
STEP: Sent a list; Looked at it; Price is out; Has a morning; Checked off; Paid; It's still broken
WAITS: Price is out | Has a morning
PRICE: One hour, one or two things | 95 | 60 | The smallest visit
PRICE: Half a day, your whole list | 360 | 240 | Around ten small things
PRICE: Put together a bed or closet | 160 | 90 | Also when a screw is missing
PRICE: A day in a building | 680 | 480 | One fixed day every month
PRICE: Hang something heavy | 145 | 60 | A TV, a mirror, a cabinet
EXTRA: Trip to the hardware store | 35
EXTRA: Screws and anchors | 8
QUIET: a list of eleven small things | 480 | 15 | Hi {first}, should I come for the list? One morning, and you can throw it out. | It's fourteen things now. Yes, please, before it's twenty! | They kept finding more things for the list.
OWES: six doors in an apartment building | 540 | 24 | Just paid it. It was number nine on my own list!
CLAIM: a door that didn't close | 95 | You turned one screw! Five minutes! Why is that $95? | The smallest visit is one hour, $95, also for one screw. | That door bothered me for two years. Ok, it's worth it.
CALL: Do you do small things too? It's one shelf, and nobody wants to come for one shelf. | One shelf
LIST: Small jobs | Job
COLUMN: Visit day | date
COLUMN: What's missing | text
COLUMN: Things on the list | number
COLUMN: Price | money
STANDS: On the list/Part is missing/Has a time/Working on it/Checked off
ROW: Kitchen drawer that sticks | 0 | Nothing, it's all in the van | 2 | 95 | Working on it
ROW: Front step that moves | 3 | One bag of cement | 1 | 180 | On the list
ROW: Towel bar in the bathroom | -3 | The other half of the bracket | 2 | 120 | Part is missing
ROW: Bunk bed for twins | 2 | The bag with the screws | 1 | 190 | Part is missing
ROW: Big mirror over the couch | 0 | A second pair of hands | 1 | 145 | Has a time
ROW: Baby gate on the stairs | 0 | The wall is round | 1 | 95 | Has a time
ROW: Loose closet door | 1 | Longer screws | 3 | 145 | On the list
ROW: Six doors in an office | 5 | Six handles, all the same | 6 | 540 | Has a time
ROW: Shelf that was crooked | -4 | Nothing any more | 1 | 95 | Checked off
ACT: On the list | Give them a time | Has a time | Hi {first}, I come {day} between 8 and 10 for the {what}. Leave it like it is. | We're sleeping next to a door tonight
ACT: Part is missing | Found the part | Has a time | Hi {first}, I found the part for the {what}. The last one in the store. Tomorrow morning? | You found it? I looked for a year!
ACT: Has a time | I'm on the way | Working on it | Hi {first}, I'm on the way for the {what}. Anything else? Write it now, not when I'm leaving. | Four more things. Sorry!
ACT: Working on it | Check it off | Checked off | Hi {first}, the {what} is checked off, {price}. What's next on the list? | The fridge. It leans to the left
MESS: The closet door just fell on the bed. When do you come? | 7 | You're holding a shelf with your head, both hands are full.
PAPER: Visit slip | The smallest visit is one hour, $95, also for one screw. Every half hour more is $45. Parts cost what the store takes, and you see the receipt.
HELLO: Is it one thing, or is there a list?
ASKS: Hi, I bought a closet, and it came in six boxes. Can you come?
JOB: a shelf over the washer | 95 | 1
JOB: two beds in twelve boxes | 320 | 1
JOB: a door the dog opened | 145 | 1
JOB: curtain rods, five windows | 260 | 2
JOB: a list of nine things | 360 | 2
JOB: a TV on brick | 185 | 3
JOB: a day in a building | 680 | 3
JOB: a screen door | 170 | 4
JOB: a crib for next week | 160 | 5
JOB: four squeaking doors | 95 | 6
JOB: a wobbly banister | 180 | 7
VISIT: Fourteen small things
VISIT: Closet in six boxes
VISIT: Curtain rods, five windows
VISIT: Building day, top floor first
VISIT: Mirror, two people
VISIT: Crib and a dresser
VISIT: Doors that squeak
CALENDAR: Mornings
CALENDAR: Afternoons
CALENDAR: Building days
CHAT: whatsapp | It's a five-minute job, I promise | I believe you. Send me a picture, and I tell you how many hours | Ok. There's also a hole behind it
CHAT: sms | I built the crib by myself, and four screws are left over | Then please don't use it yet. I come tomorrow, $95 | I knew it
CHAT: whatsapp | Can you hang the TV so nobody sees the wires? | Yes, $145, if the wall isn't brick. Knock on it and tell me | It's brick. Of course it's brick
CHAT: email | We have forty apartments. Could you come on one fixed day every month? | Yes, $680 a day. Your tenants write, and I go down the list | Let's start with the lobby door
CHAT: sms | While you're here tomorrow, could you also look at the doorbell?
CHAT: webchat | Do you also fix a window that whistles at night?
CHAT: facebook | My father says he'll do it himself. Since Sukkos. When do you have time?
TICKET: The shelf came down | The shelf came down with everything on it. At eleven at night!
TICKET: Door sticks again | It was perfect for a week. Since the rain the door sticks again.
TICKET: Handle doesn't match | The new handle is silver, and all the others in the house are gold.
TASK: Hinges, three sizes
TASK: Find the bracket for the towel bar
TASK: Take back the silver handles
TASK: Sort the screws in the van. Really.
TASK: Second pair of hands for the mirror
TASK: Receipts to the bills
TASK: List from the forty apartments
PROJECT: One day a month, five buildings | One list for each building, and no calls in between.
PROJECT: A shelf of parts | The twenty things that are always missing, ready in the garage.
REVIEW: 5 | That drawer stuck for six years. It took eleven minutes.
REVIEW: 5 | I had fourteen things on my list. They did sixteen.
REVIEW: 4 | Everything works again. Only the drill didn't have to start at eight.
REVIEW: 5 | They said one thing on my list is for an electrician, and didn't touch it. Honest.
REVIEW: 2 | Good hands. But the bracket took three weeks, and I had to ask every time.
KNOW: Do you come for one small thing? | Yes. The smallest visit is one hour, $95. Look around, there's always a second thing.
KNOW: How much is a whole list? | Half a day is $360, that's around ten small things.
KNOW: Do you bring the parts? | Screws yes. For the rest I go to the store, $35, and you see the receipt.
KNOW: What don't you do? | Gas, pipes and the electric box. That's for somebody with a license.
KNOW: How soon can you come? | Mostly in three or four days. If something fell down, tomorrow morning.
GAP: Can you show my son how to use a drill?
GAP: Do you build treehouses?
RULE: Write it all down | moves to Has a morning | Hi {first}, until I come, write everything down, the small things too. One visit costs less than three.
RULE: What else squeaks? | 1 day before Visit day | Hi {first}, I come tomorrow. What else is loose, crooked or squeaking? Then I bring the right screws.
RULE: Does it hold? | 3 days after Visit day | Hi {first}, does everything hold? If something moves again, write me, that one is free.
TEAM: Phone and list | in
TEAM: First van | out
TEAM: Second van | out
STATUS: Tomorrow from 8 to 12 is free. Go look at the paper on your fridge.
STATUS: Four screws left over is not a good sign. Write me before somebody sits on it.
STATUS: Today: eleven things, four hours, one paper in the garbage.
FORM: What is it? | Something fell off; Hang something up; Put something together; A whole list; A building
SNIPPET: Send a picture | Hi {first}, one picture from close and one from the door. And what's the wall, brick or not? Then I know what to bring.
SNIPPET: Somebody with a license | Hi {first}, gas, pipes and the electric box I don't touch. I can give you two good people.
FIRM: Apartment building | One fixed day every month
FIRM: Office | Doors, desks and shelves
NEWS: The paper on the fridge | Hi {first}, send me a picture of the list on your fridge. Half a day, $360, and you can throw the paper out.
NEWS: Before the guests | Hi {first}, before the guests come: the door that sticks, the chair nobody may sit on, the third bed. One morning, $360.
CAREFUL: Kleegr doesn't know what's behind a wall, and gas, pipes and wires go to somebody with a license. It keeps every list, what was promised, and which part is still missing.
HEARS: handyman, handymen, handy man, small jobs, odd jobs, small repairs, little jobs, fix small things, home repairs | fix things, hang shelves, put together furniture
`;
