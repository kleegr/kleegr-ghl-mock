export default `
KIND: out
TRADE: House painting | Paints rooms, stairs, cabinets and stores, and leaves no drops
NAME: Two Coats Painting
WORK: Paint job | Paint jobs
STEP: Asked; Saw the walls; Price is out; Has a start day; Painted; Paid; Left it yellow
WAITS: Price is out | Has a start day
PRICE: One room, two coats | 480 | 480 | The walls. With ceiling and trim $650
PRICE: Apartment, five rooms | 3400 | 480 | About a week, bedrooms first
PRICE: Kitchen cabinets | 3200 | 480 | Sanded, primed, two coats, doors done by us
PRICE: Hallway in a building, each floor | 700 | 300 | At night too
PRICE: Front door | 280 | 120
EXTRA: Two squares on your wall, to try | 25
EXTRA: A small can for later | 24
QUIET: an apartment, five rooms | 3400 | 20 | Hi {first}, which white is it now? I can paint two squares on your wall. | We couldn't decide between two whites. Yes, paint both, and let's start! | They couldn't decide between two whites.
OWES: a hallway, three floors | 2100 | 27 | Just paid it. The bill was still lying under your plastic!
CLAIM: a new color after the start | 380 | I only made it a little lighter! That's $380? | Once the can is open, a new color is $190 a room. | Two rooms, right. And I'd do it again.
CALL: Do you still know my color from two years ago? The kids drew on the wall. | The old color
LIST: Rooms | Room
COLUMN: Done by | date
COLUMN: Color | text
COLUMN: Finish | choice | Flat/Eggshell/Satin/Semi-gloss
COLUMN: Price | money
STANDS: Waits for a color/Taped and covered/First coat/Second coat/Done
ROW: Nursery | 5 | One of two greens | Flat | 480 | Waits for a color
ROW: Kitchen with 22 cabinet doors | -2 | Dark blue, it shows every hair | Semi-gloss | 3200 | Second coat
ROW: Long staircase | 2 | Light grey, the crack is filled | Eggshell | 1350 | First coat
ROW: Dining room | 0 | Soft white, the warm one | Eggshell | 650 | First coat
ROW: Front door | 1 | Red, to see from the street | Satin | 280 | Taped and covered
ROW: Boys' room | 8 | Something you can wash | Satin | 520 | Waits for a color
ROW: Living room | 3 | The same as before, number is saved | Eggshell | 720 | Taped and covered
ROW: Bathroom ceiling | 0 | White, over a water stain | Flat | 260 | Second coat
ROW: Waiting room | -4 | Light grey, painted at night | Eggshell | 980 | Done
ACT: Waits for a color | Color is picked | Taped and covered | Hi {first}, so the color for your {what} is settled. Please take everything off the walls. | Settled. Unless I wake up tonight
ACT: Taped and covered | First coat is on | First coat | Hi {first}, your {what} has the first coat. Don't be scared, now it looks like clouds. | I was just going to write you!
ACT: First coat | It's only the first | Second coat | Hi {first}, wet paint always looks different. Look at your {what} tomorrow by daylight, after the second coat. | Ok. I'm closing the door until then
ACT: Second coat | It's dry | Done | Hi {first}, your {what} is done, {price}. Walk around with the blue tape and mark what you see. | Two spots. One is my own finger
MESS: The color looks different on the wall. Can you stop? | 4 | The third wall is wet, and your roller is full.
PAPER: Color paper | One room is $480, two coats. The color, its number and the finish stand here. Once the can is open, a new color is $190 a room.
HELLO: How many rooms is it, and do the ceilings need it too?
ASKS: Hi, how much is one room? It's dark blue and should be white
JOB: a dark blue room | 620 | 1
JOB: a ceiling with a stain | 260 | 1
JOB: a store, only at night | 2400 | 1
JOB: twenty-two cabinet doors | 3200 | 2
JOB: stairs, three floors | 1350 | 2
JOB: an empty house | 6800 | 3
JOB: a classroom, all four walls | 890 | 3
JOB: two bedrooms and a hall | 1280 | 4
JOB: a front door in red | 280 | 5
JOB: a dining room | 650 | 6
JOB: a yellow kitchen | 540 | 7
VISIT: Look at five rooms
VISIT: Two squares, two whites
VISIT: Second coat, dining room
VISIT: Pick up cabinet doors
VISIT: Blue tape walk
VISIT: Store, after they close
VISIT: Crayon on the wall
CALENDAR: See the walls
CALENDAR: Paint days
CALENDAR: Small spots
CHAT: whatsapp | Is this white or grey? My sister says it's purple | In your light it's grey. Look again tonight with the lamps on | At night it's purple. Next one, please
CHAT: sms | Do we have to sleep somewhere else? | No. Bedrooms go first, and by the evening the room is dry | Good, we're nine people
CHAT: whatsapp | Can I buy the paint myself? It's on sale | You can. The cheap one needs a third coat, and that's $160 a room | Ok, bring yours
CHAT: email | We need the hallway done, three floors, light grey. Can you work when people sleep? | Yes, $2,100, two nights a floor. We hang a paper on every door | Please start on the top floor
CHAT: sms | I touched it. I know you said not to touch it
CHAT: webchat | Are two coats always, or only for dark colors?
CHAT: instagram | What color is that?? Can you send me the number?
TICKET: Paint on the outlets | There's paint on four outlets and on one window. Can somebody come and clean it?
TICKET: Blue comes through | At night, with the lamp on, I still see the old blue under the white.
TICKET: Drops in the hallway | There are little white drops on the hallway floor. What do I take them off with?
TASK: Color number on every lid
TASK: Two green squares in the nursery
TASK: Sand the blue doors once more
TASK: Primer for the water stain
TASK: Blue tape, twelve rolls
TASK: Keys back, apartment on the top floor
TASK: Papers on the doors, hallway tonight
PROJECT: Every color we ever used | House by house and room by room, so nobody brings us a piece of the wall.
PROJECT: A spray room for doors | Cabinet doors dry there flat, and without dog hair.
REVIEW: 5 | I went around on my knees looking for one drop on the floor. I'm still looking.
REVIEW: 5 | Two years later they still knew the exact color, and which wall.
REVIEW: 4 | The lines are perfect. The plastic stayed two days longer than they said.
REVIEW: 5 | They painted two whites on the wall and made us wait a night. They were right.
REVIEW: 2 | Beautiful color. But the pictures were off the wall for two weeks before anybody came.
KNOW: How much is one room? | $480 for the walls, two coats. With the ceiling and the trim it's $650.
KNOW: How long does it take? | One room is two days, the first coat has to dry. Five rooms are a week.
KNOW: What if I don't like the color? | Before the can is open, no problem. After that it's $190 a room.
KNOW: What do I have to move? | Pictures and what can break. The big things we push to the middle and cover.
KNOW: When can the kids touch it? | It's dry after 4 hours. Washing off crayon only after two weeks.
GAP: Do you take down old wallpaper?
GAP: Can you paint a brick chimney?
RULE: Off the walls | moves to Has a start day | Hi {first}, before we come, please take down the pictures and empty the small shelves. The big things we move.
RULE: By daylight | 1 day after Done by | Hi {first}, look at it once more by daylight. What you mark with the blue tape, we fix this week.
RULE: Your number | moves to Paid | Hi {first}, your color, the number and the finish are saved with us. In two years you only write "the same".
TEAM: Office | in
TEAM: Rooms | out
TEAM: Doors and cabinets | out
STATUS: Eleven whites on one wall today. They took the first one. They always take the first one.
STATUS: Same wall, same paint. Left one coat, right two coats. Now you know why.
STATUS: A yellow crayon sun on a wall from last month. We said washable. It is.
FORM: What should be painted? | One room; A whole apartment; Cabinets or doors; Stairs or a hallway; A store
SNIPPET: Which white | Hi {first}, look at it at noon, and at night with the lamps on. If you like it both times, that's the one.
SNIPPET: Only the first coat | Hi {first}, the first coat always looks bad, also at my own house. Wait for the second one.
FIRM: Apartment building | Every empty apartment, all white
FIRM: Store | At night, open in the morning
NEWS: Before Pesach | Hi {first}, everybody wants fresh walls before Pesach, and the last three weeks fill up first. One room is $480. Which week is yours?
NEWS: One day of small spots | Hi {first}, one day for the small spots: door frames, the crayon wall, the stain on the ceiling. $390. We still have your color.
CAREFUL: Kleegr can't show how a color looks on a wall, and the AI never picks one. It keeps which color is in which room, and who said yes to it.
HEARS: painting company, painting business, painter, painters, painting contractor, house painting, house painter, house painters, paint houses, paint homes, paint apartments, paint rooms, i paint, we paint | painting, paint, wallpaper
`;
