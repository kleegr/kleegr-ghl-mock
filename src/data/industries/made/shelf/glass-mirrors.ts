export default `
KIND: out
TRADE: Glass and mirrors | Puts in shower doors, mirrors and storefront glass, and comes when something broke
NAME: True Edge Glass
WORK: Job | Jobs
STEP: Asked; We measured; Price is out; Glass is ordered; Goes in; In and paid; Took plastic
WAITS: Price is out | Glass is ordered
PRICE: Shower door, no frame | 1650 | 240 | Thick glass, ordered to the eighth of an inch
PRICE: Mirror for a whole wall | 980 | 180 | One piece, if it fits up the stairs
PRICE: New pane in an old window | 240 | 60 | The frame stays
PRICE: Storefront glass | 2900 | 300 | We board it up the same day
PRICE: Come and measure | 0 | 30 | We measure top, middle and bottom
EXTRA: Coating, so water runs off | 120
EXTRA: Polished edge, by the piece | 45
QUIET: a shower door and a mirror | 2630 | 18 | Hi {first}, are the tiles in? Then I can measure your shower door. | The tile man only finished yesterday! Now you can come. Yes. | They were waiting for the tile man.
OWES: a storefront window, boarded and new | 2900 | 23 | Just paid it. The whole street is looking in again!
CLAIM: glass that had to be cut again | 640 | Why do I pay for the glass twice? You measured, not me. | If the wall is changed after we measured, new glass is on you. | We did move the wall. Ok. Send me the bill again.
CALL: Somebody threw a ball through our front window. Can you come and close it today? | A broken front window
LIST: Glass on order | Piece
COLUMN: Goes in | date
COLUMN: Size | text
COLUMN: How it comes | choice | Our truck/The factory brings it/Two trips
COLUMN: Price | money
STANDS: Measure again/Being cut/Lies in the rack/On the truck/It's in
ROW: The corner shower | 0 | 34 by 76, two pieces | Our truck | 1890 | Lies in the rack
ROW: The wall for the exercise room | 1 | 96 by 72 | Two trips | 1240 | Being cut
ROW: The bakery's front window | -1 | 110 by 84 | The factory brings it | 2900 | Being cut
ROW: The round one for a hallway | 3 | 36 across | Our truck | 320 | Lies in the rack
ROW: The glass for a stair | 5 | Six pieces | The factory brings it | 5400 | Measure again
ROW: The table top, half an inch | 0 | 42 by 84 | Our truck | 480 | On the truck
ROW: The shower with the slope | 6 | 58 by 76, cut at an angle | Our truck | 2150 | Measure again
ROW: The four panes for a shul | 2 | 18 by 40 each | Our truck | 760 | Lies in the rack
ROW: The closet doors, mirror | -4 | 30 by 80, three | Our truck | 890 | It's in
ACT: Measure again | Measured, order it | Being cut | Hi {first}, I measured {what} again, now it's right to the eighth. It's being cut, about eight days. | Better measured twice
ACT: Being cut | It's here | Lies in the rack | Hi {first}, {what} came in without a scratch. When can two men come? | Tomorrow morning, before the kids are home
ACT: Lies in the rack | Load it | On the truck | Hi {first}, {what} is on the truck. Please keep the stairs free, nobody should meet us there. | Stairs are free, cat is locked up
ACT: On the truck | It's in | It's in | Hi {first}, {what} is in. Don't use it for 24 hours, the seal has to dry. | It looks like nothing is there!
MESS: The plumber says he needs the shower tomorrow. Is the glass in? | 1 | You're on a ladder with 80 pounds of glass.
PAPER: Glass order | Glass is cut for you and can't go back. If a wall or a tile changes after we measured, the new piece is on you. Half now, half when it's in.
HELLO: Did something break, or is it something new?
ASKS: Hi, how much is a glass door for a shower, without all the metal?
JOB: a shower door without a frame | 1650 | 1
JOB: a window with a baseball in it | 240 | 1
JOB: a glass top for a dining table | 480 | 1
JOB: mirrors for a small gym | 2400 | 2
JOB: a shower under a slanted roof | 2150 | 2
JOB: glass for a railing | 5400 | 3
JOB: three mirror doors for a closet | 890 | 3
JOB: a front window for a store | 2900 | 4
JOB: glass walls for an office | 7600 | 5
JOB: twelve panes for an old porch | 1440 | 6
JOB: a sheet for the bath window | 310 | 7
VISIT: Measure a shower, tiles are in
VISIT: Hang the big mirror, two men
VISIT: Board up a store window
VISIT: Second look at a stair
VISIT: Put in four panes
VISIT: Fix a door that drips
VISIT: Bring a table top
CALENDAR: Measuring
CALENDAR: Goes in, two men
CALENDAR: Something broke
CHAT: whatsapp | Can you measure from a picture? | A price, yes. To cut it, we have to hold a tape on it | Ok, come. The tiles are dry
CHAT: sms | Glass all over the kitchen floor! | Keep the kids out, we're there in 40 minutes. We bring the vacuum too | You're an angel
CHAT: email | We need glass walls for three offices, before we move in | $7,600, about three weeks. When does the carpet go in? | After you, I hope
CHAT: whatsapp | Will the big mirror fit up our stairs? | Measure from the corner to the ceiling. We need 74 inches | 76. By two inches!
CHAT: sms | The door doesn't close all the way since it's cold
CHAT: webchat | Do you also take out the old mirror?
CHAT: instagram | How do you clean a shower like that?
TICKET: Water comes out below | When I shower there's a small lake in front of the door.
TICKET: Fingerprints inside | There's a hand on the inside of the double glass. It isn't mine.
TICKET: Handle is loose | The handle turns when I pull. Can somebody tighten it?
TASK: Call the factory about the bakery
TASK: Two sheets of plywood on the truck
TASK: Order suction cups, one lets go
TASK: Ask if the tiles are in
TASK: Wrap the mirror in blankets
TASK: Sweep the rack, glass everywhere
TASK: Send the price for the railing
PROJECT: A shower to look at | One real corner in the office, so people can open and close it.
PROJECT: Night calls for stores | A window breaks at 2 in the morning. Who drives?
REVIEW: 5 | Window broke at 9, boarded by 10, new glass in a week.
REVIEW: 5 | They measured three times. Now I know why. It closes like a bank.
REVIEW: 4 | Looks like nothing is there. My son proved it with his nose.
REVIEW: 5 | They carried a mirror as big as our car up two floors.
REVIEW: 2 | The door is beautiful. I waited three weeks and nobody said why.
KNOW: How long does a shower door take? | About ten days after we measured. We measure when the tiles are in.
KNOW: Can you come today? | If something broke, yes. We board it up for $180, and that comes off the glass.
KNOW: What if it chips when you put it in? | Then it's ours. We order a new one, $0 for you.
KNOW: How thick is the glass? | Shower doors three eighths of an inch. Table tops half an inch.
KNOW: When can we use the shower? | After 24 hours. The seal has to dry first.
GAP: Can you put a picture on the glass?
GAP: Do you fix car windows too?
RULE: Tiles first | moves to We measured | Hi {first}, we have your measures. Please don't change the wall or the tiles now, not even a little.
RULE: Two men are coming | 1 day before Goes in | Hi {first}, tomorrow two men come with your glass. Please keep the stairs and the hallway free.
RULE: Let it dry | moves to In and paid | Hi {first}, please leave it dry for 24 hours. After that a cloth and water are enough, no sharp cleaners.
TEAM: Office and orders | in
TEAM: Measures and hangs | out
TEAM: Second man, truck | out
STATUS: Eighty pounds, two men, no elevator. It's up.
STATUS: A clean window. That's the whole picture. Look again.
STATUS: Baseball season started. We know, because the phone rings.
FORM: What's it about? | Shower door; Mirror; Something broke; Store window; Table top
SNIPPET: Something broke | Hi {first}, please keep everybody away from it and send me a picture from far. We're coming to close it.
SNIPPET: Clean it right | Warm water and a soft cloth. No sharp powder, it leaves small lines you see in the sun.
FIRM: Home builder | Showers and mirrors for every new house
FIRM: Property manager | Broken windows, one bill a month
NEWS: Before the family comes | Hi {first}, a shower door takes about ten days. If it should be in before Yom Tov, we have to measure this week.
NEWS: Drafty windows | Hi {first}, feel the edge of your old windows with your hand. A new pane is $240, and the frame stays.
CAREFUL: Kleegr can't measure and doesn't say if a glass will hold. It keeps the sizes, the papers and who comes when. The cutting stays with the men who measured.
HEARS: glass and mirrors, glass and mirror, shower doors, shower door, glass company, glass business, glazier, mirrors, storefront glass, install glass, glass doors, window glass, glass man | glass
`;
