export default `
KIND: out
TRADE: Locksmith service | Opens locked doors, changes locks and makes keys, also at night
NAME: Spare Key Locksmith
WORK: Lock | Locks
STEP: Called; Which door; Price is out; Has a time; It's open; Paid; Found the key
WAITS: Price is out | Has a time
PRICE: Open a locked door | 125 | 30 | After 9 in the evening $185
PRICE: New key for old locks | 145 | 45 | Up to three locks, and the old key is out
PRICE: Lock with buttons | 295 | 60 | No key and no battery
PRICE: Master keys for a building | 950 | 240 | One opens everything, and a list who has what
PRICE: Car key with a chip | 220 | 60 | Made next to your car
EXTRA: Copy of a key | 4
EXTRA: Second car key, same visit | 95
QUIET: one new key for six locks | 245 | 16 | Hi {first}, should I make you one key for all six doors? It takes an hour. | I waited for the old tenant to bring back the key. Forget it. Yes! | They were waiting for the old tenant's key.
OWES: master keys for a school | 950 | 29 | Just paid it. Nobody could open the office, and your bill was inside!
CLAIM: a door opened at night | 185 | It took you two minutes! On the phone it was $125. | After 9 in the evening, opening a door is $185. | It was half past eleven, true. Thank you for coming out.
CALL: My two-year-old locked the bathroom from inside, and I'm outside. How fast can you come? | Bathroom locked from inside
LIST: Doors | Door
COLUMN: Promised for | date
COLUMN: What's wrong | text
COLUMN: The lock | choice | In the van/Has to come/No new one
COLUMN: Price | money
STANDS: Called in/On the way/Waits for a lock/Open/Done
ROW: Front door of a two-family | 0 | Key inside, soup on the stove | No new one | 125 | Called in
ROW: Office door upstairs | 0 | Half of the key is still in it | In the van | 145 | On the way
ROW: Side door of a school | -2 | Push bar is bent | Has to come | 480 | Waits for a lock
ROW: Car by the train | 0 | The only key is in the trunk | No new one | 145 | Called in
ROW: Basement apartment | 1 | New tenant, old key has to go | In the van | 145 | Called in
ROW: Gate of a store | 0 | Padlock was frozen | In the van | 125 | Open
ROW: Kitchen door with buttons | 3 | Nobody remembers the code | No new one | 95 | Called in
ROW: Mailbox wall in a lobby | 4 | Twelve boxes, one key for all | Has to come | 420 | Waits for a lock
ROW: Bathroom door | -1 | Little one inside, came out laughing | No new one | 125 | Done
ACT: Called in | Somebody's coming | On the way | Hi {first}, somebody is on the way to the {what}, 15 minutes. Please don't try the window. | I'm already halfway in the window
ACT: On the way | It's open | Open | Hi {first}, the {what} is open, and nothing broke. It's {price}. Second key for $4? | Make me three
ACT: Waits for a lock | The lock is here | On the way | Hi {first}, the new lock for the {what} came in. We put it in tomorrow morning. | Good, a chair is holding it now
ACT: Open | Keys are with them | Done | Hi {first}, the keys for the {what} are yours. Give one to a neighbor, not the doormat. | How did you know about the doormat?
MESS: How long? I'm locked out and the soup is on the stove | 1 | You're on your knees in front of somebody else's door.
PAPER: At the door | Opening a door is $125. After 9 in the evening, opening a door is $185. Before we open, we see something with your name and this address.
HELLO: Are you locked out right now, or is it about a new lock?
ASKS: Hi, can you make a car key if I lost the only one?
JOB: a door, key is inside | 125 | 1
JOB: a lost car key | 220 | 1
JOB: five locks after a renovation | 265 | 1
JOB: a lock with buttons | 295 | 2
JOB: a new tenant, new key | 145 | 2
JOB: master keys, twenty-two doors | 950 | 3
JOB: a push bar, side door | 480 | 3
JOB: twelve mailboxes | 420 | 4
JOB: a padlock without a key | 95 | 5
JOB: a key that broke off | 145 | 6
JOB: a locked-out neighbor | 125 | 7
VISIT: Change three locks
VISIT: Buttons on the side door
VISIT: School, count the doors
VISIT: Car key at the house
VISIT: New tenant, new key
VISIT: Push bar for the school
VISIT: Mailbox wall, twelve locks
CALENDAR: Locked out
CALENDAR: New locks
CALENDAR: Buildings
CHAT: whatsapp | I can see the key. It's right there, through the window | Leave the window, that's $400. The door is $125 | Ok, I put the stone down
CHAT: sms | Is there a lock without a key? With nine kids, somebody always loses it | Yes, one with buttons, no battery. $295 with everything | Do the side door too
CHAT: whatsapp | Do I have to prove that it's my house? | Always. Your license, or a letter with your name and the address | Good. I'd worry if you didn't ask
CHAT: email | We need a key for every teacher, and one that opens everything. It's twenty-two doors | Master keys, $950, with a list of who has which key | The list is what we really need
CHAT: webchat | The key turns, but the door doesn't open. Did I break it?
CHAT: sms | The new key works from outside, but not from inside
CHAT: facebook | Do you copy a key that says "do not copy" on it?
TICKET: Key gets stuck | You changed the lock on Sunday, and every second time the key gets stuck.
TICKET: Buttons froze | The buttons on the side door don't open since it got cold. We go around the house.
TICKET: One key is missing | You wrote five keys and I count four. Who has the other one?
TASK: Order blank keys, two kinds are out
TASK: Push bar, call the supplier again
TASK: Charge both drills
TASK: Key list for the school
TASK: Spray for frozen locks, six cans
TASK: Who's on tonight, after 9?
TASK: Tags on the new master keys
PROJECT: A key list for every building | Which number opens what, and who signed for it.
PROJECT: A board to try locks | Three kinds with buttons, so people press them before they buy.
REVIEW: 5 | Groceries, four kids, no key. Fourteen minutes, and the ice cream was still ice cream.
REVIEW: 5 | Asked for my license before touching the door. I liked that.
REVIEW: 4 | Came fast. It was the night price, but they said it on the phone.
REVIEW: 5 | One key for the house, the garage and the basement. My pocket is empty.
REVIEW: 2 | The door was open in two minutes. After an hour in the rain.
KNOW: How much is it to open a door? | $125, and after 9 in the evening $185. Two minutes or twenty, it's the same.
KNOW: How fast can you be here? | Whoever is locked out goes first, mostly in 20 to 40 minutes.
KNOW: Do you have to break the lock? | Nearly never. If we have to drill, a new lock is $85, and you hear it first.
KNOW: What do you need from me? | Something with your name and the address on it. No paper, no door.
KNOW: How do I make the old key stop working? | We change the inside, the lock stays. $145 for up to three.
GAP: Can you open an old safe? We don't have the number
GAP: Do you fix a door that slams?
RULE: Have a paper ready | moves to Has a time | Hi {first}, please have your license or a letter with the address ready. Without it we can't open.
RULE: Does it turn? | 3 days after Promised for | Hi {first}, does the key turn the way it should? If it sticks, write us, we fix that free.
RULE: One for the neighbor | moves to Paid | Hi {first}, today is a good day to give a neighbor one key. A copy is $4, and we bring it.
TEAM: Phone | in
TEAM: Day van | out
TEAM: Night van | out
STATUS: 11 degrees tonight. Put the key in your pocket before you take out the garbage.
STATUS: Under the mat, in the flowerpot, on top of the door. Everybody knows. Give it to a neighbor.
STATUS: Opened today: two front doors, one car, and a bathroom with a very happy two-year-old.
FORM: What do you need? | I'm locked out; New key for old locks; A lock with buttons; A car key; Keys for a building
SNIPPET: Locked out | Hi {first}, which town, which door, and is the stove on? Somebody is coming.
SNIPPET: New tenant | Hi {first}, the lock stays, only the key changes. $145 for up to three locks, half an hour, five keys.
FIRM: School | One master key, twenty doors
FIRM: Landlord | New key with every new tenant
NEWS: Who has your key? | Hi {first}, the old cleaner, the painter, the neighbor who moved. Who still has your key? New key for three locks, $145.
NEWS: Before you go away | Hi {first}, before you travel: a lock with buttons, and the neighbor doesn't need a key. $295, done in an hour.
CAREFUL: Kleegr can't open a door and doesn't know whose house it is, and the AI never tells how a lock is opened. It keeps who called, who's going, and who has which key.
HEARS: locksmith, locksmiths, lock smith, change locks, fix locks, open locks, locked out, lockout, lockouts, lock outs, make keys | locks, keys, car keys, safes
`;
