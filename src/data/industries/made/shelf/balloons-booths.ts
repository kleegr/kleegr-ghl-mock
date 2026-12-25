export default `
KIND: events
TRADE: Balloons and photo booths | Makes balloon arches and brings photo booths, for parties and for stores
NAME: Pop & Pose
WORK: Setup | Setups
STEP: Sent a picture; Colors chosen; Price is out; Day is held; It stands; Cleared and paid; Bought a pump
WAITS: Price is out | Day is held
PRICE: Balloon arch, ten feet | 380 | 120 | Two or three colors, hung up and taken down
PRICE: Photo booth, three hours | 650 | 180 | One of us runs it, your name on every strip
PRICE: Upsherin table with balloons | 290 | 60 | With a big number three
PRICE: Store opening | 780 | 150 | Arch over the door and four columns, up by 9
PRICE: Twelve balloons with helium | 68 | 15
EXTRA: The name in big letters | 120
EXTRA: One more hour of booth | 120
QUIET: a photo booth for a bar mitzvah | 650 | 12 | Hi {first}, one of us runs the booth the whole evening. Should I put you in? | I thought one of us has to stand there all night! Then yes, please! | They thought the family has to run it.
OWES: balloons for a store opening | 780 | 21 | Just paid. The last balloon came down today, and I remembered you.
CLAIM: an arch out in the sun | 380 | Half of it popped before the guests came. I'm not paying for that! | Outside, in sun or wind, balloons can pop, and the price stays. | Right. You told me to put it inside. Paying now.
CALL: My store opens on Sunday, and the front looks empty. Can you do something with balloons? | Balloons for an opening
LIST: Setups this week | Setup
COLUMN: Next trip | date
COLUMN: Colors | text
COLUMN: Where | text
COLUMN: Price | money
STANDS: Colors are open/Getting ready/On the van/It stands/Cleared away
ROW: Arch for a bas mitzvah | 1 | Rose gold and white | Hall, behind the cake | 420 | Colors are open
ROW: Booth with silver curtain | 0 | Name on the strip | Hall, second floor | 650 | On the van
ROW: Giant mazel tov letters | -1 | White, with lights | Backyard | 360 | It stands
ROW: Big three for an upsherin | 2 | Blue, gold and little trucks | Dining room | 290 | Getting ready
ROW: Arch for a school stage | 5 | Purple and silver | Gym | 540 | Colors are open
ROW: Booth for a company dinner | 4 | Logo on the strip | Hall, by the coats | 770 | Getting ready
ROW: Balloons on a front door | 0 | Pink and cream | First floor | 145 | On the van
ROW: Four columns at a store | 0 | Red and white | Outside, windy corner | 780 | It stands
ROW: Garland over a candy table | -5 | Mint and gold | Living room | 240 | Cleared away
ACT: Colors are open | New colors are in | Getting ready | Hi {first}, the new colors for your {what} are in. Nothing was blown up yet, so no problem. | You just stopped a fight in this house
ACT: Getting ready | It's on the van | On the van | Hi {first}, your {what}: on the van. We need a wall, a plug and ten quiet minutes. | Quiet? There are eleven kids here
ACT: On the van | It stands | It stands | Hi {first}, your {what}: all set up, and it looks great. Keep the forks away from it! | One popped already, and everybody screamed
ACT: It stands | All cleared away | Cleared away | Hi {first}, we took down your {what}, also the tape on the wall. Thank you! | My kids hid two balloons in the closet
MESS: The gown is champagne, not rose gold! Can you still change the balloons? | 1 | You have sixty balloons around you and no free hand.
PAPER: Setup agreement | Half of the price holds your day. Outside, in sun or wind, balloons can pop, and the price stays. Colors can change until the day before.
HELLO: What are you celebrating, and is it inside or outside?
ASKS: Hi, how much is an arch like in this picture? Only a little bigger
JOB: an arch from a picture | 460 | 1
JOB: a booth, bar mitzvah | 650 | 1
JOB: balloons on a front door | 145 | 1
JOB: a big three with trucks | 290 | 2
JOB: columns for a store | 780 | 2
JOB: a booth and an arch | 990 | 3
JOB: balloons for a school stage | 540 | 3
JOB: a garland over the cake | 240 | 4
JOB: giant letters with lights | 360 | 5
JOB: a booth, four hours | 770 | 6
JOB: 200 balloons for a hall | 640 | 7
VISIT: Hang up an arch
VISIT: Set up the photo booth
VISIT: Choose the colors
VISIT: Balloons over a store door
VISIT: Take down the letters
VISIT: Look at the wall
VISIT: Bring a big three
CALENDAR: Setups
CALENDAR: Colors
CALENDAR: Workroom
CHAT: whatsapp | Can you make it exactly like on this picture? | That one is 30 feet with real flowers. For your wall I'd do ten, $380 | Ten is good. The wall is small anyway
CHAT: sms | The hall doesn't allow helium. What now? | Ours is filled with air. Nothing flies up to the ceiling | Good, I'll tell the manager
CHAT: whatsapp | How many people fit into one picture? | Seven parents or fourteen cousins | We have more than fourteen cousins
CHAT: email | We open our second store in two weeks. Can you do the door and the inside? | Yes. Arch, four columns and 30 balloons on the ceiling, $940, up by 9 | Please put us in
CHAT: instagram | Do you have that green that isn't really green?
CHAT: whatsapp | It's supposed to be windy tomorrow. Will the arch hold?
CHAT: sms | Can the booth print the picture twice? Everybody wants one
TICKET: Wrong name on the strips | Our name has one letter wrong on every photo strip. Can you print them again?
TICKET: Paint came off the wall | When the arch came down, a piece of my wall came down with it.
TICKET: Where are the pictures? | You said all the pictures from the booth come the next day. I don't have them yet.
TASK: Order white balloons, one bag left
TASK: Look how full the helium is
TASK: Check the name on the strip
TASK: New paper for the booth printer
TASK: Pick up the giant letters
TASK: Buy tape that doesn't take paint
TASK: Send yesterday's booth pictures
PROJECT: A card with all colors | Forty real balloons on a board, because every phone shows another pink.
PROJECT: Second photo booth | Three parties on one Sunday, and one booth.
REVIEW: 5 | I sent a picture from the internet, and mine was nicer.
REVIEW: 5 | My grandfather went into the photo booth four times. With a different hat each time.
REVIEW: 4 | Beautiful arch. It came twenty minutes before the guests, and I was sweating.
REVIEW: 5 | People stopped their cars in front of our new store to look.
REVIEW: 2 | I said sage green and got mint. They're not the same, ask my daughter.
KNOW: How long do balloons last? | An arch with air, 5 days inside. Helium one day, so we bring it the same morning.
KNOW: How much space does the booth need? | 8 by 8 feet, one plug, and a roof over it.
KNOW: Do we get the pictures too? | Yes, all of them the next day. And two strips every time somebody presses.
KNOW: Can the arch stand outside? | Yes, in the shade. Sun and wind are at your risk, so we hang it 1 hour before.
KNOW: Until when can I change the colors? | Until the day before. After that they're blown up.
GAP: Can I pick up the balloons myself, already blown up?
GAP: Do you rent the booth without a person?
RULE: Last chance for colors | 1 day before Next trip | Hi {first}, today is the last day to change a color. Tomorrow we blow them up.
RULE: Day is held | moves to Day is held | Hi {first}, your day is held. Send me a picture of the wall, with something next to it for the size.
RULE: Pictures are coming | moves to Cleared and paid | Hi {first}, thank you! Was it a party? Send us a picture with your people in front of it.
TEAM: Office | in
TEAM: Sets up | out
TEAM: Blows up balloons | in
STATUS: 412 balloons before breakfast. Three popped. We don't talk about it.
STATUS: New in the booth: a box with 30 hats. The grandfathers take them first.
STATUS: Sage, mint, olive or eucalyptus? Send us a picture of the dress, we'll find it.
FORM: What do you need? | A balloon arch; A photo booth; Both; Something for an upsherin; A store opening
SNIPPET: Before I say a price | Hi {first}, send me the picture you like, and one of your wall. And tell me inside or outside.
SNIPPET: What the booth needs | One plug, 8 by 8 feet, and not next to the soup. We bring everything else.
FIRM: Store | Balloons for a big sale
FIRM: School | Balloons for the stage
NEWS: Graduations | Hi {first}, June is graduations. An arch in the school's colors for the stage, $540. Tell us the colors before somebody orders the wrong purple.
NEWS: New hats in the booth | Hi {first}, making a bar mitzvah this winter? Photo booth, three hours, one of us runs it, $650. New backgrounds are here.
CAREFUL: Kleegr doesn't blow up balloons and doesn't print from the booth. It keeps the colors, the day, the wall, and who changed their mind.
HEARS: photo booth, photo booths, photobooth, balloon arch, balloon arches, balloons, balloon decorations, balloon artist, balloon business, balloon columns | decorations for parties, decorate parties
`;
