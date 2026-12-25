export default `
KIND: order
TRADE: Tailor and alterations | Hems, takes in, lets out and presses, for suits, gowns, coats and uniforms
NAME: Half an Inch
WORK: Alteration | Alterations
STEP: Hung up; Pinned; Price is out; Being sewn; Ready; Picked up; Wears it long
WAITS: Price is out | Being sewn
PRICE: Hem or sleeves | 28 | 15 | Pants, skirt, jacket sleeves
PRICE: Suit, sides and sleeves | 95 | 30 | Jacket and pants together
PRICE: Gown, hem and bustle | 260 | 60 | With two times trying on
PRICE: Uniforms, twenty pieces | 480 | 90 | Hems and name patches, for a business
PRICE: New zipper | 38 | 15 | Coat, skirt or gown
EXTRA: Ready the same day | 20
EXTRA: Lost button | 5
QUIET: five sister gowns for a wedding | 890 | 14 | Hi {first}, the pins are waiting for the five gowns. When do the girls come? | The shoes came only today, five pairs! Now you can pin, yes. | They were waiting for five pairs of shoes.
OWES: twenty waiter jackets | 480 | 25 | Just paid it. The bill was in one of the jackets, in the pocket you fixed!
CLAIM: letting the sleeves out again | 45 | Now it's too short! You measured, so you fix it for free. | We sew where the pins are. Another change after that is $45. | True, I looked in the mirror and said perfect. Ok, $45.
CALL: My son's suit was perfect on Sukkos and now the sleeves are short. Can you let them out? | Suit sleeves
LIST: Clothes on the rack | Piece
COLUMN: Promised for | date
COLUMN: What to do | text
COLUMN: Rack | choice | Front/Back/Long gowns
COLUMN: Price | money
STANDS: Waits for pins/At the machine/To press/Ready/Picked up
ROW: Navy suit jacket | 1 | Sides in, sleeves down | Front | 95 | At the machine
ROW: Long silver gown | 0 | Hem, and a hook in the back | Long gowns | 260 | To press
ROW: Black winter coat | -1 | New lining | Back | 140 | At the machine
ROW: Little blue gown | 2 | From the big sister to the small one | Long gowns | 85 | Waits for pins
ROW: Bar mitzvah suit | 3 | Room for next year | Front | 95 | Waits for pins
ROW: Grey wool skirt | 5 | New zipper | Back | 38 | At the machine
ROW: Pair of black pants | 0 | Two inches up | Front | 28 | Ready
ROW: School jumper | 4 | Hem down, second time | Back | 28 | Waits for pins
ROW: Long black frock | -3 | Buttons to the other side | Back | 65 | Picked up
ACT: Waits for pins | It's pinned | At the machine | Hi {first}, your {what} is pinned, {price}. Did we say one inch or two? | One! And leave the extra inside
ACT: At the machine | It's sewn | To press | Hi {first}, your {what} is sewn. Only the iron now. | Already? I still have the slip in my hand
ACT: To press | It's pressed | Ready | Hi {first}, your {what} is pressed and hangs in front, {price}. Please don't fold it in the car. | I'm coming with an empty back seat!
ACT: Ready | Picked up | Picked up | Hi {first}, wear it well! If your {what} pulls anywhere, come back this week, no charge. | It sits, don't touch it any more!
MESS: Is my gown ready? Hair is at two and pictures are at four! | 2 | You put down the iron and look through forty plastic bags.
PAPER: Alteration slip | We sew where the pins are. Another change after that is $45. What hangs here longer than 60 days, we give to somebody who needs it.
HELLO: Is it here already, or do you want to come and try it on?
ASKS: Hi, can a size 12 gown become an 8? The wedding is soon
JOB: a cousin's bar mitzvah suit | 95 | 1
JOB: three skirts, one inch longer | 84 | 1
JOB: aprons for a hotel kitchen | 360 | 1
JOB: a hem on heavy curtains | 120 | 2
JOB: a chasuna gown with a train | 260 | 2
JOB: a zipper in a snowsuit | 38 | 3
JOB: four boys, four suits | 380 | 3
JOB: a torn lining | 90 | 4
JOB: elbow patches on a favorite sweater | 32 | 5
JOB: a coat, two sizes down | 160 | 6
JOB: a skirt from a sale table | 45 | 7
VISIT: Pin five gowns
VISIT: Try on, second time
VISIT: Four boys, four suits
VISIT: Pin a long hem
VISIT: Look at a fur collar
VISIT: Count the uniforms
VISIT: Pick up the silver gown
CALENDAR: Pins
CALENDAR: Second try
CALENDAR: Pick up
CHAT: whatsapp | How do I know how long the pants should be? | Come with the shoes you wear them with. The rest I do | Ok, the black ones
CHAT: sms | I forgot, is it two inches or one? | The slip says one and a half | You're better than my memory
CHAT: email | We have twenty new waiters. Can you hem and put on name patches in a week? | Yes, $480 for all twenty. Send them in two groups to try on | First ten come tomorrow
CHAT: whatsapp | Can you make it longer? I bought it short on sale | Send me a picture of the inside of the hem. I see how much is left | Oh, there's three inches!
CHAT: webchat | Do you also sew something new, or only fix?
CHAT: sms | One button fell off on the way to the car
CHAT: facebook | Can you make a belt out of the same cloth?
TICKET: One leg is longer | I put on the pants at home and the left one touches the floor. Can I come today?
TICKET: Button in another color | Three buttons are black and yours is dark blue. In the sun you see it.
TICKET: Wants the cut piece | Can I have the piece you cut off the gown? I need it for a hair bow.
TASK: Black thread, the big spools
TASK: Finish the lining, it's late
TASK: Ask about the sister's shoes
TASK: Press the long gowns first
TASK: Steam iron drips again
TASK: Look for a matching blue button
TASK: Sixty days: empty the back rack
PROJECT: A second mirror | So two people can try on, and nobody waits in one shoe.
PROJECT: Suits before Pesach | Everybody comes the same week. Start pinning a month before.
REVIEW: 5 | My gown was from my cousin. Four people asked me where I bought it.
REVIEW: 5 | We danced until one in the morning and the hem didn't move.
REVIEW: 4 | Perfect sleeves. Bring your shoes, I had to come two times.
REVIEW: 5 | Four boys, four suits, one hour. I sat down for the first time that week.
REVIEW: 2 | It fits, but the slip was gone and they went through the whole rack.
KNOW: How long does a hem take? | Three days, or today for $20 more.
KNOW: What do I have to bring? | The shoes you'll wear with it. Without them we don't pin a hem.
KNOW: Can you make it bigger? | If there's cloth inside, mostly one inch on each side. We open it and look, for free.
KNOW: When should I come with a gown? | Four weeks before. We pin it twice, one time early and one time at the end.
KNOW: What's a suit for a boy? | $95, and we leave the extra inside, so next year it's $28.
GAP: Can you copy my favorite skirt?
GAP: Do you wash it too?
RULE: Bring the shoes | moves to Hung up | Hi {first}, when you come for the pins, bring the shoes you'll wear with it. Without them there's no hem.
RULE: It still hangs here | 7 days after Promised for | Hi {first}, your things are pressed and hang here a week already. When do you come?
RULE: It's being sewn | moves to Being sewn | Hi {first}, we're sewing it now. If something comes to your mind, write in the next hour.
TEAM: Counter and pins | in
TEAM: Machine | in
TEAM: Iron and buttons | in
STATUS: From the oldest to the youngest: this gown danced at five weddings.
STATUS: Sleeves an inch too long make a new suit look borrowed. $28.
STATUS: Coats before it snows. The zipper only breaks when it's ten degrees.
FORM: What should we do? | Shorter; Tighter; Bigger; New zipper; I don't know, look at it
SNIPPET: Before you come | Hi {first}, put on what you'll wear with it, the shoes too. Then the pins go in the right place.
SNIPPET: Can it be let out? | Turn it inside out and take a picture of the seam. Then I tell you how much is there.
FIRM: Hotel | Uniforms, twenty at a time
FIRM: Suit store | Hems for everything they sell
NEWS: Boys grow in winter | Hi {first}, do the sleeves still reach? Let the suits out now, before everybody comes at the same time.
NEWS: Wedding coming up? | Hi {first}, gowns need four weeks here, and please, buy the shoes first.
CAREFUL: Kleegr doesn't measure anybody. It keeps what was pinned, what it costs, on which rack it hangs and who heard that it's ready.
HEARS: tailor, tailors, tailoring, alterations, alteration, seamstress, dressmaker, hemming, hem pants, fix clothes, sew clothes, altering | hems, suits, sewing clothes
`;
