export default `
KIND: out
TRADE: Blinds and shades | Measures, orders and hangs shades, blinds and curtains
NAME: Soft Light Shades
WORK: Order | Orders
STEP: Asked; Measured; Price is out; Ordered; Shades came in; Hung and paid; Bought them online
WAITS: Price is out | Ordered
PRICE: Roller shade, one window | 185 | 30 | No cords, made to size
PRICE: Motor shade with a remote | 420 | 45 | Charge it once a year
PRICE: Wood blinds, one window | 240 | 30 | White or any wood color
PRICE: Office shades, ten windows | 2100 | 180 | The same shade at every desk
PRICE: Measure at your house | 0 | 45 | With all the sample books
EXTRA: Extra remote | 45
EXTRA: New battery, hung back up | 35
QUIET: shades for a whole new house | 4300 | 21 | Hi {first}, are there still bedsheets on your windows? Should I order the shades? | White or off white, I can't sleep from it! Off white. Order them, yes! | They couldn't choose between white and off white.
OWES: twelve shades for an office | 2520 | 18 | Just paid it. Your shades are so good, nobody saw the bill come in!
CLAIM: four shades, made to size | 740 | They're too dark. I'm sending them back. Nobody said I have to keep them! | Shades are cut to your window and can't go back once they're ordered. | I see it. I picked that color at night. That's on me.
CALL: We're moving in next week and there's nothing on the windows. Can somebody come measure? | Shades for a house
LIST: Shades on order | Order
COLUMN: Hanging day | date
COLUMN: Color | text
COLUMN: Where they sit | choice | Inside the frame/Outside/From the ceiling
COLUMN: Price | money
STANDS: To measure/At the factory/One came wrong/In the shop/Hung
ROW: Nine shades, living room | 2 | Linen white | Inside the frame | 1665 | At the factory
ROW: Six motor shades, big windows | -3 | Sand, two remotes | From the ceiling | 2520 | One came wrong
ROW: Four shades, dining room | 1 | Cream, lets light in | Inside the frame | 740 | At the factory
ROW: Two wood blinds, den | 2 | Walnut | Inside the frame | 480 | In the shop
ROW: Two dark shades, twins' room | 0 | Navy, not one ray | Outside | 370 | In the shop
ROW: Ten office shades, second floor | 6 | Gray | From the ceiling | 2100 | At the factory
ROW: Curtains for the front hall | 8 | Twelve feet high | From the ceiling | 1350 | To measure
ROW: Eleven shades, new house | 3 | Not picked yet | Inside the frame | 2035 | To measure
ROW: Two kitchen shades | -5 | White, wipes clean | Inside the frame | 370 | Hung
ACT: To measure | Measured, twice | At the factory | Hi {first}, {what}: measured twice and ordered. About three weeks. Now the size can't change any more. | Three weeks. Then we eat in the dark
ACT: At the factory | They came in | In the shop | Hi {first}, {what}: they came in! We hang them tomorrow at 10. Please clear the windowsills. | Good! Tonight we wave one last time
ACT: One came wrong | New one is ordered | At the factory | Hi {first}, {what}: one came an inch short. I ordered a new one, and I pay for it. | Thanks for seeing it before I did
ACT: In the shop | All hung | Hung | Hi {first}, {what}: all up and all straight. Go outside when it's dark and look at your windows. | The neighbor already asked who did it
MESS: The neighbors wave at us during supper! Where are our shades? | 3 | You're balancing a ten foot shade on top of a ladder.
PAPER: Order for shades | These sizes are cut for your windows and can't go back once they're ordered. The factory takes about three weeks. Half now, half when they hang.
HELLO: Do you need new ones, or is a shade stuck?
ASKS: Hi, how much are shades for 14 windows? I have the sizes, sort of
JOB: fourteen windows, sizes more or less | 2590 | 1
JOB: a nursery that gets really dark | 370 | 1
JOB: a window in the ceiling | 640 | 1
JOB: motors on the old shades | 1250 | 2
JOB: curtains two floors high | 2800 | 2
JOB: a whole house, white or ivory | 4300 | 3
JOB: shades for six classrooms | 3700 | 3
JOB: a sliding door to the deck | 690 | 4
JOB: wood blinds for a study | 960 | 5
JOB: a porch that's all glass | 1900 | 6
JOB: the same ones, half price online | 900 | 7
VISIT: Measure eleven windows
VISIT: Hang nine shades
VISIT: Bring the sample books
VISIT: Fix a stuck motor
VISIT: Measure an office floor
VISIT: Change three batteries
VISIT: Show how the remote works
CALENDAR: Measuring
CALENDAR: Hanging
CALENDAR: Repairs
CHAT: whatsapp | I measured it myself, 35 and a quarter. Can you just order? | I believe you, and I still measure. An eighth too wide and it sticks | Ok, come. Bring your own ruler
CHAT: sms | My remote opens the bedroom and the kitchen together | Hold the little button for five seconds, then press only the one you want | You saved our mornings
CHAT: email | We need the same shade in eleven offices. How long does it take? | Three weeks at the factory, one day to hang. $2,310 for all of them | Please send a sample first
CHAT: whatsapp | My cousin has white ones from you. Which white is that? | Number 3, the warm one. The same for you? | No! Any other white
CHAT: sms | One shade stands crooked, like it's smiling. Is that normal?
CHAT: webchat | Can they go down by themselves when it gets dark?
CHAT: instagram | Can people see in at night when the light is on?
TICKET: One hangs lower | The left one is a hair lower. Everybody says no, I say yes. Come look.
TICKET: Stopped halfway | It worked at breakfast, and at supper it stayed in the middle.
TICKET: Wand on the wrong side | My bed stands in front of it. Can the wand go to the left?
TASK: Count the boxes from the factory
TASK: Order the short one again, 34 wide
TASK: Who has the gray sample book?
TASK: Ask the factory about the gold ones
TASK: Brackets for concrete walls
TASK: Price for six classrooms
TASK: Charge the drills tonight
PROJECT: A window with motors in the showroom | People should press the remote themselves.
PROJECT: Every window we ever measured | Size, color and year. The second order takes a minute.
REVIEW: 5 | Fourteen windows, and not one crooked. My father came with his level to check.
REVIEW: 5 | One came too short. They told me before I saw it and paid for the new one.
REVIEW: 4 | I love the motors. So do the kids. Up, down, up, down, all day.
REVIEW: 5 | The baby slept until 8. That's all I have to say.
REVIEW: 2 | Nice shades, but three weeks were five, and we ate behind bedsheets.
KNOW: How long does it take? | Three weeks from the day you pick the color. Curtains about four.
KNOW: Can I measure myself? | You can, but then a wrong size is yours. When we measure, for $0, it's ours.
KNOW: How long does a battery last? | About a year. Plug it in overnight, or we change it for $35.
KNOW: Can I send them back? | No, they're cut for your window. If we made the mistake, the new one is $0.
KNOW: Do you have some without cords? | All of them. We don't hang one single cord where there are children.
GAP: Do you wash curtains too?
GAP: Can every child have a remote?
RULE: Clear the windowsills | 1 day before Hanging day | Hi {first}, we hang your shades tomorrow. Please clear the windowsills and move the crib away from the window.
RULE: Now they cut | moves to Ordered | Hi {first}, your shades are being cut to your size now. About three weeks. You hear from me when they land.
RULE: Two weeks later | 2 weeks after Hanging day | Hi {first}, two weeks with the new shades. Does every one go up and down the way it should?
TEAM: Showroom | in
TEAM: Measures | out
TEAM: Hangs them | out
STATUS: Same window, 2 in the afternoon. Left with a shade, right without. Look at the couch.
STATUS: White, ivory, cream, snow, eggshell. Yes, those are five colors.
STATUS: Two motor shades somebody measured alone. 34 inches wide, half price.
FORM: What do you need? | A whole house; One or two rooms; An office; Motors on old ones; One is stuck
SNIPPET: Inside or outside | Inside the frame looks cleaner, outside makes it darker. In a bedroom we mostly go outside.
SNIPPET: The remote does nothing | Hi {first}, first a new battery in the remote. Nine times out of ten that's it.
FIRM: Office building | The same shade on every floor
FIRM: Home builder | Shades before the family moves in
NEWS: The sun is back | Hi {first}, the sun is back on the south side. A sun shade is $185 a window, and the couch keeps its color. Should we measure?
NEWS: Three weeks before the holidays | Hi {first}, shades take three weeks. If they should hang before the holidays, this is the week to measure. We still have six spots.
CAREFUL: Kleegr doesn't measure a window and doesn't know what the factory is doing. It keeps every size, every color, and who was told what day.
HEARS: blinds, window blinds, shades, window shades, motorized shades, roller shades, window treatments, window coverings, curtains, drapes, drapery, shutters, hang blinds, hang shades, blinds and shades, blinds store | blind, shade, window guy
`;
