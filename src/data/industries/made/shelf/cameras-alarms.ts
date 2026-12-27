export default `
KIND: out
TRADE: Cameras and alarms | Puts in cameras, alarms and intercoms, and keeps them working
NAME: Corner Eye Security
WORK: System | Systems
STEP: Called; Walked through; Price is out; Signed; Cables are in; Running and paid; Bought a kit
WAITS: Price is out | Signed
PRICE: A set of four cameras | 1650 | 300 | Recorder, cables in the wall, on your phone
PRICE: House alarm | 980 | 240 | Doors, motion, one keypad
PRICE: Intercom with a picture | 740 | 120 | Open the door from upstairs
PRICE: Store or school, 16 cameras | 5900 | 480 | With a screen by the register
PRICE: Walk through with you | 0 | 45 | We look for the dark corners
EXTRA: Keypad battery | 25
EXTRA: One more camera | 285
QUIET: four cameras and an intercom | 2390 | 16 | Hi {first}, did another package walk away? Your four cameras are still on my list. | I bought one online. It films the tree. Please come, yes! | They bought one online, and it only filmed the tree.
OWES: an alarm for a toy store | 1180 | 22 | Just paid it. I really thought you'd send a siren. A text was enough!
CLAIM: hooking it up after new internet | 125 | $125 for ten minutes? I didn't touch a thing! And nobody told me. | New internet or a new password isn't our repair. Hooking up again is $125. | Ok, I'll pay. I changed the password because of the neighbor's kids.
CALL: Another package walked off our porch today. How fast can you put up cameras? | Cameras for the porch
LIST: Open systems | System
COLUMN: Promised for | date
COLUMN: What | text
COLUMN: Where | choice | House/Store/School
COLUMN: Price | money
STANDS: Can't wait/Waits for a part/On the calendar/Cables are in/Running
ROW: The alarm with the big siren | 0 | Code forgotten, whole street up | House | 95 | Can't wait
ROW: The four cameras by the pool | 0 | New internet, no picture | House | 125 | Can't wait
ROW: The intercom on the third floor | -1 | It rings, but nobody talks | House | 740 | Waits for a part
ROW: The sixteen in the supermarket | 2 | Cables after closing | Store | 5900 | On the calendar
ROW: The yeshiva's gate camera | 1 | New cable, the old one got cut | School | 460 | Cables are in
ROW: The driveway camera | 3 | Spider lives on it | House | 285 | Waits for a part
ROW: The recorder in the back office | 4 | Beeps, the disk is full | Store | 380 | Waits for a part
ROW: The eight in the new house | 6 | Before the walls are closed | House | 2900 | On the calendar
ROW: The keypad at the shoe store | -2 | New one, bigger numbers | Store | 240 | Running
ACT: Can't wait | Fixed it from here | Running | Hi {first}, I took care of {what} from here. Later we pick a code together that you remember. | Quiet! The whole block says thank you
ACT: Waits for a part | The part came | On the calendar | Hi {first}, the part for {what} is here. We come tomorrow at 11. Ten minutes and it's done. | Your last ten minutes were two coffees
ACT: On the calendar | Cables are in | Cables are in | Hi {first}, the cables for {what} are in. Tomorrow we aim. You stand where a thief would stand. | The kids fight over who's the thief
ACT: Cables are in | It's running | Running | Hi {first}, about {what}: look at your phone now. You should see me waving. | I see you! Who's holding the ladder?
MESS: The alarm is screaming, the neighbors are outside, and I forgot the code! | 1 | You're in a dark attic with a cable in your teeth.
PAPER: System agreement | The recorder keeps 14 days, then it writes over the oldest. New internet or a new password isn't our repair, hooking it up again is $125. Watching the alarm is $35 a month.
HELLO: Is something beeping right now, or do you want something new?
ASKS: Hi, I can see my store from home, but only the ceiling. Why?
JOB: packages that walk away | 1650 | 1
JOB: a child who opens the front door | 320 | 1
JOB: nine cameras, all black | 450 | 1
JOB: a school with four doors | 5900 | 2
JOB: an intercom for six apartments | 3800 | 2
JOB: a camera that can read plates | 690 | 3
JOB: a jewelry counter, cameras and alarm | 7400 | 3
JOB: a new house, before the sheetrock | 2900 | 4
JOB: a store with two back doors | 5900 | 5
JOB: a warehouse with one dark corner | 1240 | 6
JOB: a camera they got as a present | 150 | 7
VISIT: Walk through a store
VISIT: Cables before the sheetrock
VISIT: Aim the cameras together
VISIT: Find a video for somebody
VISIT: New keypad, new code
VISIT: Intercom, three floors
VISIT: Set up four phones
CALENDAR: Walk through
CALENDAR: Put in
CALENDAR: Service
CHAT: whatsapp | We changed the internet, and now I see nothing | That's why. I need fifteen minutes and the new password | It's on the refrigerator. Come
CHAT: sms | Somebody bumped my car in our lot. Can you find it? Around 4 | Found it, 4:12, a gray van. I'm sending you the video | You're better than a detective
CHAT: email | The insurance wants a paper that we have an alarm. Do you have that? | Attached, with the day it was put in | They took off a hundred dollars. Thank you
CHAT: whatsapp | It writes me at 3 in the morning, every night, that somebody's there! | I looked. It's a raccoon, always the same one | He can stay
CHAT: sms | How do I turn off the beep? It beeps every minute
CHAT: webchat | Can you read license plates at night?
CHAT: whatsapp | My daughter wants it on her phone too. How?
TICKET: Goes off in the wind | The back door moves a little, and the whole street is awake.
TICKET: The picture is upside down | Since the last visit everybody in my store walks on the ceiling.
TICKET: A message for every cat | My phone never stops. Can it only tell me about people?
TASK: Order outdoor cable, 300 feet
TASK: Save the video for the supermarket
TASK: New code for the shoe store
TASK: Who's offline since the storm?
TASK: Get the spider off camera three
TASK: Long drill bit, for brick
TASK: Write down where the cables run
PROJECT: One drawing for every house | Where every cable runs, so nobody opens a wall twice.
PROJECT: Everybody with an old recorder | Forty of them are older than seven years. Write them, one by one.
REVIEW: 5 | They told me I need four cameras, not nine. Who does that?
REVIEW: 5 | The alarm went off, and they wrote me before I found my glasses.
REVIEW: 4 | Very sharp picture, also at night. One hole in the wall I had to paint myself.
REVIEW: 5 | They ran the cables before the sheetrock. You don't see one wire in the house.
REVIEW: 2 | It works well, but for my son's phone I had to ask three times.
KNOW: How long does it keep the video? | 14 days, then it writes over the oldest. A bigger disk keeps 30, for $160.
KNOW: What if I change my internet? | Then the cameras are gone until we hook them up again, $125.
KNOW: Do I pay every month? | For cameras nothing. Watching the alarm is $35 a month, and you can stop any month.
KNOW: How long does it take to put in? | Four cameras take half a day. We close the holes, the paint is yours.
KNOW: How many cameras do I need? | Most houses four. We walk around with you once, $0, and look for the dark corners.
GAP: Can it tell me when the freezer gets warm?
GAP: Do you take over a system somebody else put in?
RULE: Have the password ready | 1 day before Promised for | Hi {first}, we come tomorrow. Please find the internet password tonight. It's mostly on the bottom of the box.
RULE: Think like a thief | moves to Signed | Hi {first}, walk around the house once tonight and look where it's dark. We follow you with the drill.
RULE: All the phones | moves to Running and paid | Hi {first}, who else in the house should see the cameras? Send me the names, I set them up together.
TEAM: Office | in
TEAM: Cables and cameras | out
TEAM: Service calls | out
STATUS: Camera 2, last night at 3:10. Not a thief. A raccoon with a bagel.
STATUS: The best place for a camera is not over the front door. Ask us why.
STATUS: Building a house? Call us before the sheetrock. After that it costs double.
FORM: What do you want to see? | Who's at the door; The driveway; My store; I need an alarm; Mine stopped working
SNIPPET: New internet box | Hi {first}, please don't pull out any cable. Just send me a picture of both boxes, then I know.
SNIPPET: It beeps every minute | Hi {first}, that's the battery in the keypad. $25, five minutes, and it's quiet again.
FIRM: Supermarket | Sixteen cameras and the back door
FIRM: School | Gate, doors and intercom
NEWS: Before you go away | Hi {first}, going away for the summer? We test your alarm before you leave. Ten minutes, $0. Write "test" and we pick a time.
NEWS: Old recorders | Hi {first}, a recorder from seven years ago shows a coat. A new one shows who's in it. $380, hooked up.
CAREFUL: Kleegr doesn't see the cameras, doesn't turn off an alarm and doesn't call the police. It keeps whose system is whose, what's broken and who was told.
HEARS: security cameras, camera systems, install cameras, camera installation, cameras and alarms, burglar alarm, fire alarms, alarm system, alarm systems, alarm company, security system, security systems, burglar alarms, surveillance, surveillance cameras, intercom, intercoms, access control, cctv | cameras, alarms, security company, low voltage
`;
