export default `
KIND: order
TRADE: Shoe repair | New soles, heels and zippers, stretching, dyeing and a shine, for shoes, boots and bags
NAME: Well Heeled
WORK: Pair | Pairs
STEP: Dropped off; Looked at; Price is out; Off with the soles; Ready; Picked up; Bought new ones
WAITS: Price is out | Off with the soles
PRICE: Heel repair | 28 | 15 | The pair, while you wait if it's quiet
PRICE: New soles and heels | 95 | 60 | Leather or rubber
PRICE: Stretching | 20 | 10 | Stays on the wooden foot one night
PRICE: Work boots for a crew | 540 | 240 | Six pairs, new soles that don't slip
PRICE: New zipper in a boot | 58 | 30
EXTRA: Shine | 12
EXTRA: Waxed laces | 6
QUIET: new soles on old walking shoes | 95 | 13 | Hi {first}, your walking shoes are still on my bench. New soles, yes or no? | I went to six stores and nothing fits like my old ones. Yes, please! | They went shopping for new ones and found nothing.
OWES: boots for a road crew | 540 | 34 | Just paid it. Nobody came in with wet socks, so I forgot about you!
CLAIM: dyeing a pair of satin shoes | 65 | That's not the color I brought you! I'm not paying for this. | Dye comes out close to your fabric, never exactly the same. $65. | Ok, close is close. Under a long gown nobody saw it anyway.
CALL: My heel broke off on the way to a wedding. How fast can you put it back? | A broken heel
LIST: Shoes behind the counter | Pair
COLUMN: Promised for | date
COLUMN: What to do | text
COLUMN: Ticket | number
COLUMN: Price | money
STANDS: Just came in/Waits for soles/On the bench/Ready/Picked up
ROW: Black lace shoes | 0 | New heels and a shine | 412 | 40 | On the bench
ROW: Tall riding boots | -2 | Zipper on the left one | 398 | 58 | On the bench
ROW: Steel-toe work boots | 3 | Soles are smooth like glass | 420 | 110 | Waits for soles
ROW: Navy pumps | 1 | The tips are down to the nail | 415 | 28 | On the bench
ROW: Boys' dress shoes | 2 | Toes are kicked open | 418 | 45 | Just came in
ROW: Old loafers from Italy | 6 | Everything new but the top | 421 | 135 | Waits for soles
ROW: White wedding shoes | 5 | Dye them dark green | 423 | 65 | Just came in
ROW: Winter boots with fur | 0 | Glue, they let in water | 409 | 35 | Ready
ROW: Leather house slippers | -4 | Stitch the side | 390 | 25 | Picked up
ACT: Just came in | I looked at them | Waits for soles | Hi {first}, I looked at your {what}. They're worth it, {price}. The soles come in two days. | If you say so, do it
ACT: Waits for soles | The soles came | On the bench | Hi {first}, the soles came. Your {what} are on the bench now. | My feet say thank you!
ACT: On the bench | They're done | Ready | Hi {first}, your {what} are done and shining, {price}. You don't need the ticket. | Good, I lost it on the first day!
ACT: Ready | Picked up | Picked up | Hi {first}, walk well! Don't wear your {what} two days in a row, leather has to rest. | Forty years, and nobody told me that
MESS: I'm standing outside in my slippers. Are my shoes done? | 1 | You turn off the wheel and read sixty little tickets.
PAPER: Repair ticket | We say the price before we start. Dye comes out close to your fabric, never exactly the same. After 60 days we sell what's still here.
HELLO: Are your shoes here already, or do you want to bring something in?
ASKS: Hi, my dog ate the back of one shoe. Can that be fixed?
JOB: boots that let in water | 35 | 1
JOB: a bag with a torn strap | 40 | 1
JOB: twelve pairs for a dance class | 336 | 1
JOB: shoes that squeak | 28 | 2
JOB: one shoe without a heel | 28 | 2
JOB: red soles like new | 75 | 3
JOB: eight pairs of kitchen clogs | 260 | 3
JOB: a belt, two holes more | 8 | 4
JOB: sandals from three summers ago | 45 | 5
JOB: a suitcase wheel | 38 | 6
JOB: sneakers with a hole | 50 | 7
VISIT: Drop off four pairs
VISIT: Try on, stretched twice
VISIT: Match dye to a gown
VISIT: Pick up the riding boots
VISIT: Bring in the crew's boots
VISIT: Wait for new heels
VISIT: Look at an old bag
CALENDAR: While you wait
CALENDAR: Drop off
CALENDAR: Pick up
CHAT: whatsapp | They cost me $300 and the sole is open. Is it worth it? | For $95 they walk another five years | Then don't let me buy new ones
CHAT: sms | I lost the ticket. Black shoes, men's | I have eleven of those. What size? | Ten and a half, and one lace is brown
CHAT: email | We have six men on the road. New soles for all of them, in a week? | Yes, $540 for the six. Bring three first, so nobody walks barefoot | Good thinking
CHAT: whatsapp | My son needs his shoes tomorrow for school, he has only one pair | Bring them now and let him wait here. Twenty minutes | He's coming in socks
CHAT: webchat | Do you also sharpen skates?
CHAT: sms | The left one still pinches a little
CHAT: facebook | Can you make a brown bag black?
TICKET: Only one is shining | One shoe looks new and the other one looks like before. Did somebody forget?
TICKET: Still too tight | I wore them for an hour and they hurt again. Can they stay a second night?
TICKET: Somebody else's boots | I got home with size eleven. I'm a nine. Where are mine?
TASK: Order rubber soles, size ten
TASK: Zipper for the riding boots
TASK: Mix the dark green
TASK: Call everybody over 30 days
TASK: New belt for the sanding wheel
TASK: Sweep before the leather sticks everywhere
TASK: Price for the clogs in writing
PROJECT: Shelf by number | So one look at the ticket is enough, and nobody opens bags.
PROJECT: Boots before the snow | Everybody remembers the hole when it's already wet outside.
REVIEW: 5 | My heel broke at five, and at six I danced on it.
REVIEW: 5 | They told me not to fix them. How many places do that?
REVIEW: 4 | Shoes like new. The place smells of glue, but that's how it has to be.
REVIEW: 5 | Third pair of soles on the same shoes. The top is from my own wedding.
REVIEW: 2 | Good heels, but they looked for my bag for fifteen minutes.
KNOW: When are they ready? | Heels while you wait or by tomorrow. Soles three days.
KNOW: Is it worth it to fix them? | If the leather on top is whole, yes. New soles are $95, new good shoes are $250.
KNOW: Can you make them bigger? | Half a size, not more. $20, and they stay here one night.
KNOW: I don't have the ticket any more | No problem, we find it by your name. Tell us the color and the size.
KNOW: How long do you keep my shoes? | 60 days. You get two texts from us before that.
GAP: Can you make one shoe higher than the other?
GAP: Do you buy old leather bags?
RULE: Three days already | 3 days after Promised for | Hi {first}, your shoes are ready and take up a good spot here. When do you come?
RULE: It started | moves to Off with the soles | Hi {first}, the old soles are off, so now there's no way back. You hear from us when they're done.
RULE: Before they're gone | moves to Picked up | Hi {first}, when you see the nail in the heel, come right away. Then it's $28 and not $95.
TEAM: Counter | in
TEAM: Bench | in
TEAM: Stitching and dye | in
STATUS: Left: how they came in. Right: the same shoe, two hours later.
STATUS: Eleven pairs of black men's shoes on the shelf. Whose are they? Write me.
STATUS: Snow is coming. Whoever has a hole in the boot still has two dry days.
FORM: What's wrong with them? | Heel; Sole; Too tight; Zipper; Another color
SNIPPET: Send me the bottom | Hi {first}, send me a picture of the bottom, not of the top. From there I see everything.
SNIPPET: Lost the ticket | No problem. Write me the color, the size and which day you were here.
FIRM: Road crew | Boots that don't slip
FIRM: Restaurant kitchen | Clogs for the cooks
NEWS: First snow | Hi {first}, look under your winter boots tonight. If you see a line, bring them before it snows.
NEWS: Everybody dances | Hi {first}, heels break in wedding season. New tips take fifteen minutes, $28 the pair.
CAREFUL: Kleegr doesn't see if a shoe is worth it. It keeps which pair is whose, what was said and what it costs, and tells people when it's done.
HEARS: shoe repair, shoe repairs, shoe fixing, fix shoes, repair shoes, cobbler, shoemaker, shoe maker, shoe shine, new soles, heels and soles, boot repair | soles, shoe
`;
