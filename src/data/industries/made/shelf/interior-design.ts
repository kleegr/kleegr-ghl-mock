export default `
KIND: out
TRADE: Interior design | Plans rooms for homes and offices, orders everything and puts it in its place
NAME: Third Cushion Interiors
WORK: Room | Rooms
STEP: Called; Saw the home; Price is out; Drawing it; Furniture is ordered; Room is finished; Sister-in-law did it
WAITS: Price is out | Drawing it
PRICE: One room, start to end | 3800 | 90 | Plan, colors, ordering, and the day it comes in
PRICE: Plan and colors only | 1450 | 90 | You buy it yourself
PRICE: Two hours in your home | 350 | 120 | We move things, and you write it down
PRICE: An office, by the room | 2900 | 90 | For companies, from three rooms up
PRICE: First look | 0 | 45
EXTRA: Trip to the fabric store together | 175
EXTRA: Hanging pictures, one evening | 240
QUIET: a dining room, start to end | 3800 | 26 | Hi {first}, your dining room is still on my table. Which pieces have to stay? | My grandmother's breakfront. I was afraid you'd throw it out. Then yes! | They were afraid you'd throw out the breakfront.
OWES: a playroom, painted and furnished | 2650 | 23 | Just paid it. We waited to see if we get used to the rug. We did!
CLAIM: ordering the couch | 640 | The store's website says $640 less. What am I paying for? | On what we order we add $20 to every $100, for ordering, checking, returns. | Right. And you sent back the crooked one. I remember.
CALL: We moved in a year ago and the living room is still empty. Do you do one room? | an empty living room
LIST: Ordered pieces | Piece
COLUMN: Should come | date
COLUMN: Goes in the | text
COLUMN: Comes from | choice | A store/A workshop/Overseas
COLUMN: Price | money
STANDS: To order/Ordered/In the warehouse/Delivery is set/In its place
ROW: The ten-foot table | -3 | Dining room | A workshop | 4200 | Ordered
ROW: The gray couch | 1 | Living room | A store | 3200 | In the warehouse
ROW: The set of twelve chairs | 2 | Dining room | Overseas | 3480 | Delivery is set
ROW: The wallpaper with the birds | 6 | Hallway | Overseas | 760 | Ordered
ROW: The lamp over the table | 0 | Dining room | A store | 890 | Delivery is set
ROW: The rug for the study | 12 | Study | Overseas | 1450 | To order
ROW: The eleven-foot curtain | 9 | Living room | A workshop | 1150 | To order
ROW: The desk for two boys | 3 | Boys' room | A store | 980 | In the warehouse
ROW: The mirror by the door | -2 | Entrance | A store | 540 | In its place
ACT: To order | Order it | Ordered | Hi {first}, {what} is ordered, {price}. Now please don't look at any other one. | I promise. I'm not going into any store!
ACT: Ordered | It came in | In the warehouse | Hi {first}, {what} came in. We open the box and look for scratches before you see it. | That's why I have you
ACT: In the warehouse | Set the day | Delivery is set | Hi {first}, {what} is checked and comes {day}, between 10 and 1. Please make room by the door. | We're ready. The children are at my mother's!
ACT: Delivery is set | It's in | In its place | Hi {first}, {what} is where it belongs. Please live with it three days before you move it. | It's beautiful. I moved it already, a little
MESS: Where's my couch? We're making a sheva brochos, and people will sit on boxes | 2 | You're on a ladder, one hand on the curtain.
PAPER: Design agreement | One room is $3,800, half when we start. After you say yes to a fabric, it can't go back.
HELLO: Is it about a room we're doing already, or a new one?
ASKS: Hi, my big room still looks empty. What would you do with it?
JOB: a living room, still empty | 3800 | 1
JOB: a room for three girls | 2650 | 1
JOB: colors for a whole house | 1450 | 1
JOB: a dining room for thirty | 4600 | 2
JOB: a waiting room, six chairs | 2900 | 2
JOB: a study full of books | 3800 | 3
JOB: a basement guest room | 2200 | 3
JOB: a kitchen, colors and handles | 1450 | 4
JOB: two offices and a hallway | 8700 | 5
JOB: a nursery in yellow | 1900 | 6
JOB: just the paint colors | 350 | 7
VISIT: Look at the empty room
VISIT: Bring three fabrics
VISIT: Measure the dining room
VISIT: Couch comes, be there
VISIT: Hang the curtain
VISIT: Paint samples on the wall
VISIT: Walk through, last things
CALENDAR: In the home
CALENDAR: Deliveries
CALENDAR: Fabric store
CHAT: whatsapp | I found the same lamp for $90. Is it the same? | Send me the picture. Now look at the coffee cup next to it | Oh! It's for a dollhouse
CHAT: sms | My husband wants to know what a pillow costs | $68. The back pillow is included, the small ones he can skip | He says two, not five
CHAT: whatsapp | The gray came out blue on the wall | Look at it at 4 in the afternoon with the lamps on, then tell me again | You're right. It's gray again
CHAT: email | We'd like a price for a waiting room and two offices | $2,900 a room with everything in it. Can I see it before I say more? | Come any morning
CHAT: whatsapp | I sat on the chairs in the store. They're not comfortable!
CHAT: instagram | Where is that green couch from?
CHAT: sms | Can we still change the fabric? I had a night to think
TICKET: One chair wobbles | Eleven chairs are perfect and one dances. It's the one my father-in-law sits on.
TICKET: Curtain is too short | It ends two inches over the floor. Is it supposed to be like that?
TICKET: Two rugs on the bill | There are two rugs on my bill, and I have one. The other one we sent back.
TASK: Call the workshop about the table
TASK: Pick up the fabric samples
TASK: Send back the lamp with the scratch
TASK: Who's home for the couch?
TASK: Order the curtain before the price changes
TASK: Pictures of the finished playroom
TASK: Bill for the chairs, second half
PROJECT: A shelf of fabrics | Forty that are always in stock, so nobody waits twelve weeks.
PROJECT: Pictures of ten finished rooms | Taken in the morning, before anybody lives in them.
REVIEW: 5 | They moved four things in my living room, and I didn't need to buy a couch.
REVIEW: 5 | My husband didn't want a designer. Now he shows everybody the study.
REVIEW: 4 | Gorgeous. The table took five weeks longer than the chairs.
REVIEW: 5 | They kept my grandmother's breakfront and made the whole room around it.
REVIEW: 2 | Beautiful room, but I called three times to hear where my chairs are.
KNOW: What does one room cost? | $3,800 for the plan and all the running around. The furniture comes on top.
KNOW: How long does a room take? | About ten weeks. Six of them we wait for the couch.
KNOW: Can I buy things myself? | Yes, then you pay $1,450 for the plan, and you carry it up the stairs.
KNOW: Do I have to throw everything out? | No. Most rooms keep three or four pieces, you tell us which.
KNOW: Can something go back? | From a store within 14 days. What a workshop makes for you, never.
GAP: Do you also work with what I have, and buy nothing?
GAP: Can we pay for one room now and one after Pesach?
RULE: Make room for it | 1 day before Should come | Hi {first}, tomorrow something comes for your room. Please make space by the door, and somebody has to be home.
RULE: Now it's quiet | moves to Furniture is ordered | Hi {first}, everything is ordered. Now you don't hear much for six weeks, that's normal. I write when the first piece is here.
RULE: Three questions | moves to Drawing it | Hi {first}, before I draw: who sits where, what has to stay, and how many people come for Yom Tov?
TEAM: Office | in
TEAM: Designer | out
TEAM: Orders and tracks | in
STATUS: Before you buy a rug, lay newspaper on the floor in that size. Now look again.
STATUS: This room had one lamp yesterday. Now it has five, and nobody knows what changed.
STATUS: Three chairs left over from a dining room, never sat on. $180 each.
FORM: Which room is it? | Living room; Dining room; A children's room; The whole house; An office
SNIPPET: Send me the room | Hi {first}, please send four pictures, one from every corner, and don't clean up first.
SNIPPET: Why it takes long | A couch from a store takes a week. A couch in your fabric takes six to eight, somebody sews it.
FIRM: Medical Office | Waiting room and three small rooms
FIRM: Builder | The model home, all furnished
NEWS: Before Pesach | Hi {first}, a couch in your own fabric takes eight weeks. Whoever wants to sit on it for Pesach picks the fabric now.
NEWS: The room next door | Hi {first}, by now you've lived in your room for a while. Is the one next to it jealous? The first look is free.
CAREFUL: Kleegr doesn't draw rooms and doesn't track a truck. It keeps what's ordered, where it stands, and who was told. Never say what a style costs without seeing the room.
HEARS: interior design, interior designer, interior designs, interior decorator, interior decorating, interiors, home decorator, decorate homes, design rooms, design homes, furnish homes | decorating, decorator, home design
`;
