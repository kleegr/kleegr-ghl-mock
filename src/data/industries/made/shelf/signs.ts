export default `
KIND: order
TRADE: Sign shop | Makes and puts up signs, for stores, offices, trucks and events
NAME: Read Me Signs
WORK: Sign | Signs
STEP: Asked; Sent the logo; Price is out; Being made; Going up; Up and paid; Kept the banner
WAITS: Price is out | Being made
PRICE: Storefront sign | 1650 | 180 | Flat, up to 12 feet, no lights
PRICE: Sign with lighted letters | 4800 | 360 | Every letter has its own light
PRICE: Truck lettering | 680 | 120 | Both sides and the back door
PRICE: Door signs for a building | 1900 | 240 | Thirty doors, exits and the bathrooms
PRICE: Banner, 3 by 8 feet | 120 | 20 | Ready tomorrow, with holes for the rope
EXTRA: Opening hours on the door | 65
EXTRA: Lawn sign with a stake | 28
QUIET: a lighted sign for a store | 4800 | 27 | Hi {first}, your drawing is still on my wall. Are we making the lighted sign? | It lay on the landlord's desk for three weeks! Just got the okay. Yes! | They were waiting for the landlord's okay.
OWES: lettering on two trucks | 1360 | 22 | Just paid it. Somebody called me off the truck today, so I remembered you!
CLAIM: the town permit | 275 | I ordered a sign. What's a permit, and why do I pay it? | The town permit isn't in the price of the sign. It's $275. | Right, here it is. Better I pay you than the inspector.
CALL: We open the store next week and over the door it's empty. How fast can you be? | A storefront sign
LIST: Signs in work | Sign
COLUMN: Goes up | date
COLUMN: Size and look | text
COLUMN: Permit | choice | Not needed/Waits/It's here
COLUMN: Price | money
STANDS: Waits for the okay/Being made/Ready to go up/On the truck/Up
ROW: Lighted storefront sign | 0 | 14 feet, white letters | It's here | 4800 | Ready to go up
ROW: Parking lot sign | -3 | 4 by 6 feet, on two posts | Not needed | 740 | Being made
ROW: Grand opening banner | 1 | 3 by 12 feet, red | Not needed | 165 | Being made
ROW: Lobby sign | 5 | Brushed metal, 4 feet | Not needed | 1280 | Waits for the okay
ROW: Yeshiva building sign | 4 | Raised letters, Hebrew and English | It's here | 3900 | Being made
ROW: Side street arrow | 2 | 2 feet, both sides | Waits | 560 | Ready to go up
ROW: Sidewalk sign that hangs | 9 | Round, wood look | Waits | 980 | Waits for the okay
ROW: Sign over the loading dock | 0 | 8 feet, black on yellow | Not needed | 620 | On the truck
ROW: Awning with a phone number | -4 | Navy, 10 feet | It's here | 2450 | Up
ACT: Waits for the okay | They said okay | Being made | Hi {first}, thank you! Your {what} gets made now, every letter like on the drawing. | Also the dot after the name? Good!
ACT: Being made | It's made | Ready to go up | Hi {first}, your {what} is made. It goes up on the first day without wind. | Now I look at trees all day
ACT: Ready to go up | The truck is out | On the truck | Hi {first}, your {what} is on the truck. Please, nobody parks in front of the door. | I'm standing in the spot myself!
ACT: On the truck | It's up | Up | Hi {first}, your {what} is up. Cross the street and look at it from there. | I can read it from the corner!
MESS: We open in an hour and the old name is still up there | 1 | You put down the letters and look for the tall ladder.
PAPER: Sign order | Half before we cut, half when it's up. The town permit isn't in the price, it's $275. After you okay the drawing, a new letter costs $60.
HELLO: Is it a new sign, or does an old one need something?
ASKS: Hi, how much is a sign? It should be big but not expensive
JOB: a sign for a new bakery | 1850 | 1
JOB: twenty lawn signs for a school | 460 | 1
JOB: one letter that doesn't light up | 240 | 1
JOB: lettering on a new van | 680 | 2
JOB: a sign with a clock | 5200 | 2
JOB: room numbers for an office | 940 | 3
JOB: a banner for a dinner | 120 | 3
JOB: a tall sign by the highway | 7400 | 4
JOB: a window full of letters | 390 | 5
JOB: a new face, old sign | 850 | 6
JOB: a neon look for a pizzeria | 1100 | 7
VISIT: Measure over the door
VISIT: Okay the drawing together
VISIT: Letter a white van
VISIT: Install, 14 feet
VISIT: Look at a dark letter
VISIT: Count doors in the building
VISIT: Pick the red
CALENDAR: Measuring
CALENDAR: Going up
CALENDAR: Trucks in the shop
CHAT: whatsapp | Can the phone number be bigger than the name? | It can. From a car people see three words, so which three? | Then the name, and what we sell
CHAT: sms | My truck is free only at night, can you letter it then? | Bring it at 6, it's yours again at 9 in the morning | Deal
CHAT: email | We need numbers and names for thirty doors. Do you also hang them? | Yes, $1,900 with hanging. Please send the list of names, spelled right | List comes today
CHAT: whatsapp | The town says my sign is too long | Send me the letter. We take off one foot and draw it again | You're saving me
CHAT: webchat | Do you rent a lift, or do you have your own?
CHAT: sms | The wind took one corner off my banner
CHAT: facebook | How much for a sign like the shoe store has?
TICKET: The R doesn't light up | At night my sign says something else now. Can you come before dark?
TICKET: Banner in the wrong red | On the screen it was our red, here it's more like orange.
TICKET: Wants one word changed | We don't sell phones any more. Can you take out only that word?
TASK: Ask the town about two permits
TASK: Order yellow vinyl, the roll is empty
TASK: Check the wind before the big sign
TASK: Send the lobby drawing again
TASK: Test every letter with lights on
TASK: Paint the two posts
TASK: Take down the old bakery sign
PROJECT: Drive by at night | Look at all our lighted signs once, and offer the dark ones new lights.
PROJECT: A wall of old letters | From every sign we take down, one letter stays with us.
REVIEW: 5 | People tell me "oh, you're new here". I'm here eleven years. It's the sign.
REVIEW: 5 | They told me five words are enough. They were right.
REVIEW: 4 | Looks great. The town took a month, that wasn't their fault.
REVIEW: 5 | Our truck is parked at a red light and the phone rings.
REVIEW: 2 | Nice sign, but it hung an hour later than my grand opening.
KNOW: How long does a sign take? | A banner one day, a flat sign ten days, lighted letters about five weeks.
KNOW: Do I need a permit? | For most signs outside, the town wants one. We send the papers in for $275.
KNOW: Can I send my own design? | Yes, for free if it's a real drawing. If we redraw it, $85.
KNOW: How long does lettering last on a truck? | About seven years. The sun side goes first.
KNOW: Can you use my old sign box? | Mostly yes. A new face is $850, and the box and the lights stay.
GAP: Can you put a sign on a boat?
GAP: Do you buy old neon signs?
RULE: Keep the front free | 1 day before Goes up | Hi {first}, your sign goes up tomorrow. Please keep the parking spot in front of the door free.
RULE: No more changes | moves to Being made | Hi {first}, we start cutting your letters today. The last chance to look at the spelling is now.
RULE: Send us a picture | moves to Up and paid | Hi {first}, can you send us a picture of your sign when it's dark? We hang it in the shop.
TEAM: Counter and drawings | in
TEAM: Cutting table | in
TEAM: Ladder and truck | out
STATUS: Going up today: fourteen feet of white letters. Don't look straight at it tonight.
STATUS: Drive past your own store tonight. Do all the letters light up?
STATUS: A banner says "coming soon". A sign says "we're here".
FORM: Where does it go? | Over the door; On a truck; In a window; Inside; On the lawn
SNIPPET: Send me this | Hi {first}, send me a picture of the front from across the street, and the width over the door.
SNIPPET: How many words | From a car you read three words. The name, what you sell, and that's it.
FIRM: Property manager | Door numbers, parking and exit signs
FIRM: Trucking company | The same letters on every truck
NEWS: Dark letters | Hi {first}, it gets dark early now. Send us a picture of your sign at night, and we tell you what's out.
NEWS: Spring openings | Hi {first}, a lighted sign takes five weeks with the town. Opening in spring? Start the drawing now.
CAREFUL: Kleegr doesn't know what a town will say about a permit. It keeps the drawing, the okay, the permit papers and the day it goes up.
HEARS: sign shop, sign company, sign maker, make signs, making signs, do signs, signage, storefront signs, truck lettering, vehicle lettering, vinyl lettering, channel letters, neon signs, awnings | signs, banners, lettering
`;
