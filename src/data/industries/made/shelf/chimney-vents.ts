export default `
KIND: out
TRADE: Chimneys and dryer vents | Sweeps chimneys and cleans dryer vents, from the roof down to the cellar
NAME: Clean Flue Chimney & Vent
WORK: Cleaning | Cleanings
STEP: New call; Pictures came; Price is out; Has a day; Cleaned; Paid; Makes no more fires
WAITS: Price is out | Has a day
PRICE: Chimney sweep | 245 | 60 | With pictures from inside, before and after
PRICE: Dryer vent | 165 | 45 | When the towels need two rounds
PRICE: New liner in the chimney | 2850 | 360 | Steel, all the way down
PRICE: Dryer vents, whole building | 1100 | 240 | Ten apartments in one morning
PRICE: Cap on the chimney | 350 | 45 | Keeps out rain and birds
EXTRA: New hose behind the dryer | 38
EXTRA: Carbon monoxide alarm | 45
QUIET: a new liner for the chimney | 2850 | 21 | Hi {first}, here's the picture of the crack again. Should we put the liner in? | My father-in-law said it's nothing. Now he saw the picture. Yes, please! | Their father-in-law said nobody needs that.
OWES: twelve dryer vents in one building | 1320 | 33 | Just paid it. It got quiet here, nobody complains about wet towels!
CLAIM: a dryer vent with a nest | 85 | It's one pipe! Why is it $85 more? | If there's a nest or a toy in the pipe, it's $85 more. | I saw the picture. Ok, that bird built a whole house.
CALL: My dryer runs two hours and the towels are still wet. Is that the vent? | Towels stay wet
LIST: Chimneys and vents | Chimney
COLUMN: Day we come | date
COLUMN: What we know | text
COLUMN: How we get in | choice | Roof/Wall/Cellar
COLUMN: Price | money
STANDS: Booked/Waits for a dry day/Open right now/Pictures are out/Done
ROW: Tall boiler chimney | -3 | Rained out once already | Roof | 285 | Waits for a dry day
ROW: Dryer vent, third floor | 0 | Lint like a pillow | Wall | 165 | Open right now
ROW: Living room fireplace | 0 | Six years, never cleaned | Roof | 245 | Booked
ROW: Chimney without a cap | 2 | Water drips into the fireplace | Roof | 595 | Booked
ROW: Guest house fireplace | -1 | Ice on the roof | Roof | 245 | Waits for a dry day
ROW: Two dryers on one pipe | 0 | Every shirt needs two rounds | Wall | 250 | Pictures are out
ROW: Pizza oven chimney | 5 | Before they open in the morning | Roof | 380 | Booked
ROW: Bathroom fans to the roof | 3 | Paint comes off the ceiling | Roof | 190 | Booked
ROW: Air ducts after a renovation | -5 | Dust in every room | Cellar | 595 | Done
ACT: Booked | Too wet, we wait | Waits for a dry day | Hi {first}, not in this weather, the roof is too slippery. You're first when it's dry. | Ok. The sheets stay on the couch
ACT: Waits for a dry day | Roof is dry | Open right now | Hi {first}, the roof is dry! We come tomorrow morning for the {what}. Please, no fire tonight. | No fire, I'm telling the kids
ACT: Open right now | Send the pictures | Pictures are out | Hi {first}, we're done with the {what}. Look at the pictures, that all came out. | Is that a sock??
ACT: Pictures are out | See you next year | Done | Hi {first}, thank you! It's {price}. Before the first cold night next year, I write you. | Please do, I always forget
MESS: Are you coming in this rain? I covered all the furniture | 3 | You're on a ladder, and the phone rings in your pocket.
PAPER: Before we go up | A chimney is $245 with pictures. If there's a nest or a toy in the pipe, it's $85 more. In rain and ice we don't go on the roof, and a new day costs nothing.
HELLO: Is it the chimney or the dryer?
ASKS: Hi, black dust falls into the fireplace when it's windy. Do you do that?
JOB: an old fireplace | 245 | 1
JOB: towels that stay wet | 165 | 1
JOB: ten dryers in one building | 1100 | 1
JOB: smoke in the living room | 245 | 2
JOB: a cap that flew away | 350 | 2
JOB: a liner, three floors | 3400 | 3
JOB: air ducts, whole house | 595 | 3
JOB: a boiler chimney | 285 | 4
JOB: a nest in a vent | 250 | 5
JOB: a pizza oven chimney | 380 | 6
JOB: a fireplace in the porch | 245 | 7
VISIT: Fireplace, first time
VISIT: Two dryer vents
VISIT: Cap for the chimney
VISIT: Camera down the chimney
VISIT: Building, ten dryers
VISIT: Pizza oven, before they open
VISIT: Liner, whole day
CALENDAR: Roofs
CALENDAR: Dryer vents
CALENDAR: Camera and price
CHAT: whatsapp | Every load needs two rounds. Do I need a new dryer? | First the vent, $165. Nine out of ten times the dryer is fine | Good that I asked, we were standing in the store
CHAT: sms | My whole living room is white. How bad is it going to be? | Not one speck. We close the fireplace with a sheet before we touch anything | I'll be standing next to you
CHAT: whatsapp | There's straw coming out of the wall where the dryer goes | That's a nest. $165 for the cleaning and $85 for the nest | And I blamed the washing machine
CHAT: email | We have ten dryers on one roof. Can you do them all in one day? | Yes, in one morning, $1,100. All ten dryers have to stay off until noon | I'll hang a paper in the lobby
CHAT: webchat | Is it too late in the winter to clean a chimney?
CHAT: sms | We made a fire last night. Can you still come this morning?
CHAT: facebook | How do I know if my chimney has a liner? The house is from 1955
TICKET: Black spot on the carpet | Since you were here there's a black spot next to the fireplace. Can somebody look?
TICKET: Smoke comes in again | We made a fire yesterday, and the smoke came back into the room.
TICKET: Moved twice for rain | This is the second time you moved me for the weather. When is it really?
TASK: Look at the weather for four roofs
TASK: Charge the chimney camera
TASK: Order two caps, 13 by 13
TASK: Wash all the sheets from the van
TASK: Pictures to the guest house
TASK: Lobby paper for the ten dryers
TASK: New brushes, the round ones
PROJECT: Every building, once a year | A list of all the dryers, so nobody has to remember.
PROJECT: Our own long ladder | For three floors we rent one every time.
REVIEW: 5 | Two hours for towels, and now forty minutes. I almost bought a new dryer.
REVIEW: 5 | White carpet, black chimney, and not one spot. They showed me everything on the camera.
REVIEW: 4 | They moved it for the rain, but told me the evening before. Good work.
REVIEW: 5 | The last company wanted to sell me a liner. They showed me I don't need one.
REVIEW: 2 | Clean work. But I took the morning off, and then it rained and nobody wrote.
KNOW: How often does a chimney need it? | Once a year if you make fires, best before the winter. It's $245.
KNOW: How do I know it's the dryer vent? | If a load needs more than one round, it's nearly always the vent. $165.
KNOW: What do I have to do before you come? | No fire for 24 hours before, and one meter free around the fireplace.
KNOW: What if it rains? | Then we don't go up. You get the first dry day, and it costs nothing.
KNOW: Do you make a mess? | No. We close everything with sheets, and the vacuum runs the whole time.
GAP: Can you bring the wood for the fireplace too?
GAP: Do you fix the bricks on top?
RULE: No fire tonight | 1 day before Day we come | Hi {first}, we come tomorrow. Please no fire from now on, the chimney has to be cold.
RULE: The day is set | moves to Has a day | Hi {first}, you're on the list. If it rains or freezes, we move it, and you hear it the evening before.
RULE: Look at the lint | moves to Paid | Hi {first}, clean the lint screen after every load, and the vent stays good for a year.
TEAM: Office | in
TEAM: Roof | out
TEAM: Dryers and ducts | out
STATUS: Came out of a dryer vent today: a nest, two socks and a toy car.
STATUS: Sun, no wind, dry roof. We're going up. Two free spots this week.
STATUS: Towels need two rounds? Don't buy a dryer. Write us first.
FORM: What is it? | Fireplace; Boiler chimney; Dryer vent; Air ducts; It smells of smoke
SNIPPET: Before we come | Hi {first}, please no fire for 24 hours, and move the small things away from the fireplace. The sheets we bring.
SNIPPET: Rain | Hi {first}, on a wet roof we don't work. You're first on the next dry day, and the price stays.
FIRM: Apartment building | All dryer vents, once a year
FIRM: Pizza shop | The oven chimney, every three months
NEWS: Before the first fire | Hi {first}, before you light the first fire: when was the chimney cleaned? $245, with pictures from inside.
NEWS: Once a year, the dryer | Hi {first}, it's a year since we cleaned your dryer vent. If the towels take longer again, write "yes".
CAREFUL: Kleegr doesn't see into a chimney, and the AI never says that a fire is safe. It keeps the pictures, the day, and who's first when the roof is dry.
HEARS: chimney, chimneys, chimney cleaning, chimney sweep, chimney sweeping, dryer vent, dryer vents, air ducts, air duct, duct cleaning | vents, fireplaces, fireplace
`;
