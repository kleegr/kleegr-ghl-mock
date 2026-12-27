export default `
KIND: out
TRADE: Windows and doors | Measures, orders and puts in windows and doors for houses and builders
NAME: Tight Seal Windows
WORK: House | Houses
STEP: Asked; Measured; Price is out; Ordered; They're in the shop; In and paid; Put plastic on it
WAITS: Price is out | Ordered
PRICE: Window, put in | 640 | 60 | Two panes of glass, any normal size
PRICE: Front door with a frame | 2400 | 240 | Steel or wood, with the lock
PRICE: Ten windows, a whole floor | 5900 | 480 | One day, two men
PRICE: Windows for a new house | 16500 | 960 | From the builder's plan
PRICE: Measure the whole house | 0 | 45
EXTRA: Screen for a window | 45
EXTRA: Grid between the panes | 38
QUIET: ten windows and a back door | 7300 | 23 | Hi {first}, is it cold by your windows yet? I still have your ten measured. | My mother slept over by the window. Order them. Yes, tomorrow! | They needed somebody to sleep by the window.
OWES: windows for two new houses | 33000 | 25 | Just paid it. I was looking for the bill, and it was behind your sticker!
CLAIM: a door made in the wrong color | 2400 | I wanted dark brown. This is black. I'm not paying for that. | The door is ordered in the color you sign for, and can't go back. | It says black. My wife picked, I signed. Leave it, it's nice.
CALL: It blows through our windows like outside. Can somebody come and measure this week? | Cold windows
LIST: Windows on order | Order
COLUMN: Goes in | date
COLUMN: How many | number
COLUMN: What's holding it | choice | Nothing/One piece is missing/Wrong size came/The builder
COLUMN: Price | money
STANDS: At the factory/Something's wrong/In the shop/On the truck/They're in
ROW: The brick house, first floor | 0 | 10 | Nothing | 5900 | On the truck
ROW: The new house, all of it | 6 | 27 | The builder | 16500 | At the factory
ROW: The one round window | -2 | 1 | Wrong size came | 1150 | Something's wrong
ROW: The blue front door | 1 | 1 | Nothing | 2650 | In the shop
ROW: The basement, four small ones | 2 | 4 | Nothing | 1480 | In the shop
ROW: The yeshiva's stairs | 3 | 8 | One piece is missing | 6200 | Something's wrong
ROW: The sliding door to the yard | 0 | 1 | Nothing | 3100 | In the shop
ROW: The bay window | 9 | 3 | Nothing | 4300 | At the factory
ROW: The attic | -5 | 2 | Nothing | 1280 | They're in
ACT: At the factory | They came in | In the shop | Hi {first}, {what}: they came in, and every size is right. When can two men come? | Before the next frost please!
ACT: Something's wrong | Right one is here | In the shop | Hi {first}, the piece for {what} is here now, and it's the right one. When can we come? | Third time's the charm
ACT: In the shop | Load them | On the truck | Hi {first}, {what} goes on the truck. Please move everything two feet away from the windows. | Even the piano?
ACT: On the truck | They're in | They're in | Hi {first}, {what}: all in, and tight. Hold a candle to it tonight, it won't move. | It's so quiet! We don't hear the bus
MESS: There's a hole in my wall and it starts to rain! | 1 | One window doesn't fit, and you're looking for the plastic.
PAPER: Window order | Windows and doors are made for you, so sizes and colors you signed can't be changed. Half when we order, half when they're in. About five weeks.
HELLO: Is it something new, or a window we put in already?
ASKS: Hi, do you change one window too, or only the whole house?
JOB: a kid's window that won't open | 640 | 1
JOB: a front door that sticks | 280 | 1
JOB: four basement windows | 1480 | 1
JOB: a whole floor, ten of them | 5900 | 2
JOB: a sliding door to the yard | 3100 | 2
JOB: windows for a builder's house | 16500 | 3
JOB: a door for a wheelchair | 2850 | 3
JOB: a bay window | 4300 | 4
JOB: a fire door for an office | 1900 | 5
JOB: twelve windows, old brick house | 7400 | 6
JOB: one window for a garage | 390 | 7
VISIT: Measure ten windows
VISIT: Put in a front door
VISIT: First floor, two men
VISIT: Look at a draft
VISIT: Measure from a plan
VISIT: Change a lock
VISIT: Second trip, one piece
CALENDAR: Measuring
CALENDAR: They go in
CALENDAR: Small fixes
CHAT: whatsapp | How do I know if I need new ones? | Hold a candle by the edge. If it dances, call me | It's having a wedding there
CHAT: sms | Do I have to be home the whole day? | In the morning yes, then somebody who can say yes to things | My mother in law. She only says no
CHAT: email | 27 windows from this plan, when do I have a price? | Tonight. $16,500 if the sizes on page 4 are right | They are now. Page 4 is new
CHAT: whatsapp | Can the door open the other way? | Before we order, yes. After that it's a new door | Then the other way please
CHAT: sms | One window fogs up inside the glass
CHAT: webchat | Do you take away the old windows?
CHAT: facebook | How much for a door like that in red?
TICKET: Doesn't lock | The one in the boys' room doesn't lock. They know it, and that's the problem.
TICKET: Fog between the glass | In the morning I can't see out, and I can't wipe it.
TICKET: Plaster fell off | Next to the new door a piece of the wall is gone.
TASK: Send back the round one
TASK: Call the factory, order 27
TASK: Foam and screws for the truck
TASK: Measure the brick house again
TASK: Screens for the second floor
TASK: Price for page 4
TASK: Bring the old door to the yard
PROJECT: A house to look at | One real wall in the shop, with six windows to open and close.
PROJECT: Winter list | Everybody who said "after the summer" gets one call.
REVIEW: 5 | Ten windows, one day, and they vacuumed behind the couch.
REVIEW: 5 | We don't hear the school bus any more. We were late twice.
REVIEW: 4 | Warm house, good men. The round one took three tries.
REVIEW: 5 | They told me six are fine and only four have to go.
REVIEW: 2 | Good windows, but I waited eight weeks and they said five.
KNOW: How long until they're in? | About five weeks from the factory, then one day for ten windows.
KNOW: What does one window cost? | From $640 put in. Bigger or odd shapes, we tell you after we measured.
KNOW: Do you do one window too? | Yes. From four on it's cheaper for each.
KNOW: What if it fogs up inside? | In the first ten years you get new glass for $0.
KNOW: Can you do it in the winter? | Yes. Each window is open for about 20 minutes, one room at a time.
GAP: Do you have windows that open by remote?
GAP: Can you match the old wood?
RULE: Look at every line | moves to Measured | Hi {first}, the price comes with a list. Look at every line: which way it opens, the color, the grid.
RULE: Two feet, please | 1 day before Goes in | Hi {first}, tomorrow we come. Please move everything two feet away from the windows, and take down the curtains.
RULE: The candle | moves to In and paid | Hi {first}, on the first cold night hold a candle by the edges. If it moves, write me, and we come for $0.
TEAM: Office and orders | in
TEAM: Measures | out
TEAM: Puts them in | out
STATUS: 9 degrees outside, and she's sitting by the window without a sweater.
STATUS: The candle test: left the old window, right the new one. Look at the flame.
STATUS: One man holds, one man mumbles. It's in.
FORM: What do you need? | A few windows; The whole house; A front door; Something doesn't close; I'm a builder
SNIPPET: Which way | Hi {first}, stand outside in front of it. Tell me on which side the handle should be, and if it opens in or out.
SNIPPET: Five weeks | They're made for your house, so it takes about five weeks. I write you the day they come in.
FIRM: Home builder | Windows for a house, from the plan
FIRM: Property manager | Broken ones, and a floor every year
NEWS: Before the cold | Hi {first}, it takes five weeks. Who orders now has them in before the real cold. Yours are still measured.
NEWS: Check them once | Hi {first}, open and close every window once today. If one sticks or doesn't lock, we fix it for $95.
CAREFUL: Kleegr can't measure and doesn't say what somebody saves on heating. It keeps the sizes, what was signed, and which piece is still missing.
HEARS: windows and doors, window company, replacement windows, install windows, window installation, install doors, doors and windows, door company, front doors, new windows | windows, doors
`;
