export default `
KIND: out
TRADE: Water damage and mold | Pumps out basements, dries walls, and takes out mold
NAME: Dry Again Restoration
WORK: Job | Jobs
STEP: Called; We looked at it; Price is out; Said yes; Machines are running; Dry and paid; Did it with a fan
WAITS: Price is out | Said yes
PRICE: Pump out and dry a basement | 1850 | 240 | Three days with fans, day and night
PRICE: Come out at night | 250 | 60 | It comes off the job
PRICE: Take out mold, one room | 1400 | 360 | With a test after
PRICE: A building, all year | 3600 | 60 | We come first when a pipe goes
PRICE: Look and measure the walls | 0 | 45 | With a meter, and you see the number
EXTRA: One more fan, a day | 45
EXTRA: Bring the wet carpet out | 120
QUIET: a basement with a wet corner | 1400 | 16 | Hi {first}, how is the corner in your basement? Should we come before the next rain? | It rained last night. Now I know. Yes, please come! | They were waiting to see if it comes back.
OWES: three days of fans in a store | 2350 | 24 | Just paid it. The insurance took its time, not me!
CLAIM: fans that ran two more days | 360 | Three days, you said. Why do I pay for five? | The fans run until the wall is dry. Every day after three is $180. | True, and we switched them off at night. My mistake.
CALL: There's water in my basement, up to the first step! How fast can you be here? | Water in the basement
LIST: Houses that are drying | House
COLUMN: Next look | date
COLUMN: Wettest wall today | text
COLUMN: Fans running | number
COLUMN: Price | money
STANDS: Water is out/Fans are running/Almost dry/Test is out/Dry
ROW: The basement with the piano | 0 | Behind the piano | 6 | 2400 | Fans are running
ROW: The kitchen, second floor | 0 | Under the sink | 3 | 1650 | Fans are running
ROW: The store on the corner | 1 | The back wall | 9 | 3800 | Water is out
ROW: The yeshiva's lunch room | -1 | By the big pipe | 8 | 4200 | Almost dry
ROW: The playroom | 2 | The carpet edge | 4 | 1850 | Fans are running
ROW: The attic after the wind | 1 | The north side | 2 | 1100 | Almost dry
ROW: The bathroom with the spots | 3 | Behind the tub | 1 | 1400 | Test is out
ROW: The office with the ceiling | 0 | Two ceiling tiles | 3 | 980 | Water is out
ROW: The garage | -5 | None | 0 | 750 | Dry
ACT: Water is out | Fans are on | Fans are running | Hi {first}, the water is out of {what}, and the fans run. They're loud. Please don't switch them off. | We sleep upstairs tonight
ACT: Fans are running | Measured, almost there | Almost dry | Hi {first}, I measured {what}: almost dry. One more night with the fans, then we pick them up. | One more night we can do
ACT: Almost dry | Send in the test | Test is out | Hi {first}, the fans are out of {what}. The test is on its way, the answer comes in two days. | It's so quiet here suddenly!
ACT: Test is out | It's all dry | Dry | Hi {first}, good news: {what} is dry and clean, it stands on paper. You can put everything back. | The piano goes back first!
MESS: The fans went off by themselves and the kids are walking in water! | 1 | It's the breaker, and you're in the next town with a hose.
PAPER: Work order | The fans run until the walls are dry, about three days. Every day after that is $180. You can send our pictures and numbers to your insurance.
HELLO: Is there water right now, or did you find something old?
ASKS: Hi, it smells in our basement and I don't see anything. Do you check that?
JOB: a basement under water | 1850 | 1
JOB: a ceiling with a brown spot | 480 | 1
JOB: a smell nobody can find | 250 | 1
JOB: mold behind a dresser | 1400 | 2
JOB: a washing machine that ran over | 1200 | 2
JOB: a wet wall in a store | 2350 | 3
JOB: carpet in two rooms | 980 | 3
JOB: a building with old pipes | 3600 | 4
JOB: a kitchen under a bathroom | 1650 | 5
JOB: a lunch room after a flood | 4200 | 6
JOB: a small spot by a window | 350 | 7
VISIT: Look and measure
VISIT: Pump out, two men
VISIT: Second look, basement
VISIT: Pick up six fans
VISIT: Test after the mold
VISIT: Meet the insurance man
VISIT: Cut out the wet wall
CALENDAR: Right now
CALENDAR: Second look
CALENDAR: Measuring
CHAT: sms | Water! It comes out of the wall!! | Turn the big handle by the meter to the right. We're on the road, 35 minutes | It stopped. Please still come
CHAT: whatsapp | Can I put the carpet back tomorrow? | Not yet, the floor says 24 and it should say 14. One more day | You and your numbers. Ok
CHAT: email | Our insurance wants pictures and a list of the days | Attached: 31 pictures, and every day with its number | They never got it so clean, they said
CHAT: whatsapp | The fans are so loud, can I turn them off at night? | Then it takes twice as long. Close the door and put a towel under it | Towel works!
CHAT: sms | Is that black thing by the window mold?
CHAT: webchat | Do you also paint the wall after?
CHAT: facebook | Do you come to Monroe at night?
TICKET: The smell is back | It was gone for two weeks, and since the rain I smell it again.
TICKET: You left a fan here | There's still a blue fan behind our couch. The kids like it.
TICKET: Two holes in the wall | You cut the wall open to look. Who closes it now?
TASK: Look at the numbers, all houses
TASK: Two more fans to the store
TASK: Pictures to the insurance
TASK: Clean the big pump
TASK: Order bags and tape
TASK: Pick up fans, second floor
TASK: Ask for the test result
PROJECT: Our own drying truck | All the fans in one car, so nobody goes back to the shop at 2 in the morning.
PROJECT: Every building knows its handle | A picture of where the water turns off, for each one we look after.
REVIEW: 5 | 2 in the morning, water up to the step. At 3 it was going out through a hose.
REVIEW: 5 | They showed me the number on the wall every day until it was dry.
REVIEW: 4 | Four loud days, and then a basement like new.
REVIEW: 5 | They told me it's only an old window that leaks. No big job, no big bill.
REVIEW: 2 | They dried it well. The holes in the wall I had to close myself.
KNOW: How fast can you come? | Day or night, about 45 minutes. At night it's $250, and it comes off the job.
KNOW: How long do the fans run? | Most basements are dry in three days. We measure every day.
KNOW: Does the insurance pay? | That's for them to say. We give you pictures and a number for every day.
KNOW: What do I do until you come? | Turn off the water, stay away from plugs that are wet, and move the boxes up.
KNOW: How do I know the mold is gone? | We test after. It takes two days, and you get it on paper.
GAP: Can we stay in the house with the baby?
GAP: Do you clean couches that got wet?
RULE: Don't touch the fans | moves to Machines are running | Hi {first}, please leave the fans on, also at night. If one stops, write me right away.
RULE: We come to measure | 1 day before Next look | Hi {first}, tomorrow we come to measure again. It takes ten minutes. Is somebody home?
RULE: Six weeks later | moves to Dry and paid | Hi {first}, if you ever smell something, or see a new spot, send me a picture. Looking costs $0.
TEAM: Office, picks up at night | in
TEAM: Pumps and fans | out
TEAM: Mold and tests | out
STATUS: Three inches of rain tonight. Go down and look behind the boiler once.
STATUS: Do you know where your water turns off? Go look now, not at 2 in the morning.
STATUS: Day one: 38. Day three: 13. That's a dry wall.
FORM: What happened? | Water right now; A wet wall; A smell; Mold; I just want it checked
SNIPPET: The big handle | Hi {first}, go to the water meter. The handle next to it: turn it until it stops. Then call me.
SNIPPET: Three days | The fans run about three days and nights. We come every day and measure, and you see the number.
FIRM: Property manager | First call when a pipe goes
FIRM: Yeshiva | Kitchen, lunch room, basement
NEWS: Before the big rain | Hi {first}, they say two days of rain. Lift the boxes off the basement floor, and write me if you see one drop.
NEWS: Pipes freeze | Hi {first}, tonight it's 9 degrees. Let one faucet drip, the one by the outside wall. If something bursts, we pick up.
CAREFUL: Kleegr doesn't say if a house is safe or what an insurance pays. It keeps the pictures, the numbers of every day and who comes when. Nobody gives health advice here.
HEARS: water damage, mold, mold removal, mold remediation, flood cleanup, flooded basements, fire and water, restoration company, dry basements, water restoration, remediation | restoration, floods
`;
