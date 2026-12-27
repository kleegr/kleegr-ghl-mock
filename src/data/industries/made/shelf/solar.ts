export default `
KIND: out
TRADE: Solar panels | Puts solar panels on houses and buildings, and does all the papers
NAME: South Side Solar
WORK: Install | Installs
STEP: Asked; Sent the bill; Price is out; Signed; Permit is in; Switched on, paid; Too much shade
WAITS: Price is out | Signed
PRICE: Solar for a house, 22 panels | 27500 | 480 | Panels, papers and the inspection
PRICE: A battery for dark nights | 14500 | 360 | Fridge, lights and internet stay on
PRICE: Cleaning, and a look at every panel | 290 | 90
PRICE: Big flat roof, yearly check | 1200 | 240 | For stores, schools and warehouses
PRICE: Look at the roof and the electric bill | 0 | 45 | Then you know if it pays
EXTRA: Net against birds | 650
EXTRA: Plug for an electric car | 850
QUIET: twenty-four panels for a ranch house | 30000 | 28 | Hi {first}, how was the new electric bill? Your panels are still only on paper. | It was $612! I was scared of holes in the roof. Do it, yes. | They were scared of holes in the roof.
OWES: the last part of a solar roof | 7500 | 19 | Just paid it. The sun pays the electric bill, so I can pay you!
CLAIM: a new electrical box | 2400 | $2,400 for a box in the basement? You sell panels! I never agreed. | If your electrical box is full, a new one is $2,400, before the panels. | Right, I remember. The dryer and the oven never ran together anyway.
CALL: My electric bill was six hundred dollars! Does it pay to put panels on my house? | Panels for a house
LIST: Homes in line | Home
COLUMN: Promised for | date
COLUMN: Panels | number
COLUMN: Who we wait for | choice | The town/The utility/Nobody
COLUMN: Price | money
STANDS: On paper/At the town/On the roof/Waits for the utility/Makes power
ROW: The red colonial | 2 | 24 | The town | 30000 | At the town
ROW: The ranch with the flat garage | 0 | 18 | Nobody | 22500 | On the roof
ROW: The long house on the hill | 0 | 22 | The utility | 27500 | Waits for the utility
ROW: The bakery roof | -2 | 48 | The town | 60000 | At the town
ROW: The shul roof, south side | 4 | 40 | Nobody | 50000 | On the roof
ROW: The two family house | 5 | 28 | Nobody | 35000 | On paper
ROW: The carport by the warehouse | 9 | 36 | Nobody | 45000 | On paper
ROW: The corner house, two chimneys | 1 | 16 | The utility | 20000 | Waits for the utility
ROW: The white Cape | -6 | 14 | Nobody | 17500 | Makes power
ACT: On paper | Send in the drawing | At the town | Hi {first}, the drawing for {what} is at the town now. Here that takes two to four weeks. | And the sun shines the whole time!
ACT: At the town | We have the permit | On the roof | Hi {first}, the town said yes to {what}! The crew comes this week. Two days of noise. | For that noise I make them lunch
ACT: On the roof | Panels are up | Waits for the utility | Hi {first}, the panels are up on {what}. Don't switch on yet, the utility has to say yes. | My hand is already on the switch
ACT: Waits for the utility | The utility said yes | Makes power | Hi {first}, the utility said yes to {what}! It's on. Go look, the meter runs backwards. | We're all in the basement, watching it!
MESS: The panels are up for six weeks, and I still pay for electric! | 3 | You're on hold with the utility. Forty minutes already, with music.
PAPER: Solar agreement | One price for panels, papers and inspection. If your electrical box is full, a new one is $2,400, before the panels. A third when you sign, a third when they're up, a third when it's on.
HELLO: About how much is your electric bill in the summer?
ASKS: Hi, my neighbor says the electric company pays them now. Is that true?
JOB: a $600 electric bill | 30000 | 1
JOB: a roof between two big oaks | 22500 | 1
JOB: the same as the neighbor | 27500 | 1
JOB: a house where the lights go out | 14500 | 2
JOB: panels together with a new roof | 43000 | 2
JOB: a house with electric heat | 36000 | 3
JOB: a flat roof over a store | 60000 | 3
JOB: a pool pump that eats power | 25000 | 4
JOB: a bungalow, eight panels | 10500 | 5
JOB: a roof with one chimney's shadow | 20000 | 6
JOB: a house under a forest | 24000 | 7
VISIT: Look at the roof
VISIT: Read the electric bill together
VISIT: Look at the electrical box
VISIT: Panels go up, day one
VISIT: The town inspector comes
VISIT: Switch it on together
VISIT: Wash the panels
CALENDAR: First look
CALENDAR: Crew days
CALENDAR: Inspections
CHAT: sms | Somebody at my door says solar is free. Is it? | Nothing is free. Ask who owns the panels in 25 years | I asked. They left
CHAT: whatsapp | Does it also work when it's cloudy? | Less, but yes. We count with our weather, not with Florida | Finally somebody honest
CHAT: email | Here are my last twelve bills. What would I save? | With 24 panels about $310 in a month like these. The drawing is attached | We'll look at it tonight, everybody together
CHAT: whatsapp | The number on the meter goes down. Did we break it? | No, that's you, selling to the street | I'm sending a picture to my whole family
CHAT: sms | There's snow on the panels. Should I go up with a broom?
CHAT: webchat | What happens when I need a new roof in ten years?
CHAT: facebook | Do birds really move in under these things?
TICKET: Still got a bill | It's switched on, and the utility still wants $24. Why?
TICKET: One panel is black | On my phone one square is dark since Sunday. All the others are green.
TICKET: Dust in the attic | After the cables went through nobody took a vacuum up there.
TASK: Stay on hold with the utility
TASK: The town wants page three again
TASK: Rails, nine are missing
TASK: Get twelve electric bills from the ranch
TASK: One inspector, two roofs, same morning
TASK: Price with and without the battery
TASK: Two boxes of clips for the bakery
PROJECT: The battery on our own office | Learn it here first, before we put one in a basement.
PROJECT: Stores with a big flat roof | Ten owners we know, all with a big bill. Talk to each one.
REVIEW: 5 | My June bill was $23. I put it in a frame.
REVIEW: 5 | They told me the back of my roof isn't worth it. They could have sold it to me.
REVIEW: 4 | Two days on the roof, two months of papers. But I got a message every week.
REVIEW: 5 | The street was dark for five hours. My freezer didn't notice.
REVIEW: 2 | It works, but after I signed I heard nothing for a month.
KNOW: How long does it take? | Two days on the roof. With the town and the utility, two to three months.
KNOW: Does it work when the power is out? | Only with a battery, $14,500. Without one it has to switch itself off.
KNOW: What does it cost? | About $1,250 a panel, everything included. Most houses here need 18 to 26.
KNOW: What do you need from me? | Your last twelve electric bills, and a picture of the box in the basement.
KNOW: Why do I still pay a little? | The line to the street is about $24 a month. Everybody pays that, also with panels.
GAP: Is there still money from the state for this?
GAP: Can you put them in the yard and not on the roof?
RULE: No news is also news | 3 days after Promised for | Hi {first}, your papers still lie there, and I still call them. You hear from me again this week.
RULE: Next is the roof | moves to Permit is in | Hi {first}, the permit is in! The crew comes for two days. Please tell whoever sleeps late.
RULE: The first small bill | moves to Switched on, paid | Hi {first}, please send me your first small electric bill. We hang them on the wall in the office.
TEAM: Office and permits | in
TEAM: Roof crew | out
TEAM: Electric | out
STATUS: Cloudy until 10, and the meter still ran backwards by noon.
STATUS: Send us your electric bill. We tell you if it pays, also when it doesn't.
STATUS: Two days on a roof in thirty seconds. Watch the dog.
FORM: How much is your electric bill? | Under $150; $150 to $300; $300 to $600; Don't ask
SNIPPET: Send me the bill | Hi {first}, please send me a picture of your electric bill, every page. By tomorrow I tell you if it pays.
SNIPPET: Holes in the roof | Every screw goes into a beam, with a metal plate and sealer. Ten years without a drop, in writing.
FIRM: Warehouse | Panels on a big flat roof
FIRM: School | Power for the air conditioning
NEWS: The August bill | Hi {first}, did you open the August bill yet? Send me a picture, and I tell you what the sun would have paid.
NEWS: On your street | Hi {first}, we put up panels on your street this week. Come look at a roof with them before you decide about yours.
CAREFUL: Kleegr doesn't read the meter, and doesn't know when the town or the utility answers. Never promise savings or tax money. It keeps whose papers lie where.
HEARS: solar, solar panels, solar company, solar power, solar energy, solar systems, solar installer, solar installation, solar installations, install solar, solar roofs | panels on roofs
`;
