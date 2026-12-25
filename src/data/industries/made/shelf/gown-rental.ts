export default `
KIND: rent
TRADE: Gown rental | Rents gowns to the kallah, the mothers and the sisters, and fits them
NAME: The Second Fitting
WORK: Gown | Gowns
STEP: Came to try; Found the one; Price is out; Gown is held; At the chasuna; Back and paid; Borrowed a cousin's
WAITS: Price is out | Gown is held
PRICE: Kallah gown | 1650 | 60 | Three fittings, hem and pressing
PRICE: Mother's gown | 425 | 45 | Hem in the price
PRICE: Sister's gown | 295 | 30 | From five sisters it's $265 each
PRICE: School play, twelve gowns | 900 | 120 | For two weeks
PRICE: Come and try | 0 | 60 | Bring the shoes you'll wear
EXTRA: New sleeves | 140
EXTRA: Gown for a little girl | 120
QUIET: an ivory gown for a chasuna | 1650 | 11 | Hi {first}, the ivory one is still here. Do you want to try it once more? | My mother has to see it, and she's only back tonight. Yes, tomorrow! | They wanted Mommy to see it first.
OWES: five gowns for one chasuna | 1325 | 18 | Just paid it. After a chasuna nobody knows what day it is.
CLAIM: a gown, two days late | 150 | It came back after the chasuna! So what if it's two days later? | The gown is back within 2 days. Every day after that is $75. | I didn't know another kallah was waiting for it. I'm paying.
CALL: My daughter just got engaged, and the chasuna is in seven weeks. Is that enough for a gown? | Gown for a kallah
LIST: Gowns on the rack | Gown
COLUMN: Ready or back by | date
COLUMN: For | choice | Kallah/Mother/Sister/Little girl/School
COLUMN: To do | text
COLUMN: Price | money
STANDS: Tried on/At the seamstress/Pressed/Out/Back and clean
ROW: Ivory gown with sleeves | 1 | Kallah | Hem, half an inch | 1650 | At the seamstress
ROW: Navy lace gown | -1 | Mother | Six beads are missing | 425 | At the seamstress
ROW: Four dusty rose gowns | 3 | Sister | One sleeve is longer | 1180 | Tried on
ROW: White gown with a bow | 0 | Little girl | Only steam | 120 | Pressed
ROW: Silver pleated gown | 0 | Mother | New zipper | 465 | Pressed
ROW: Satin gown with buttons | 9 | Kallah | 34 buttons, two are loose | 1850 | Tried on
ROW: Dark green velvet gown | 1 | Sister | Wear it, then bring it back | 295 | Out
ROW: Twelve school play gowns | 5 | School | Twelve hems | 900 | At the seamstress
ROW: Champagne gown with beads | -3 | Mother | Cleaned | 480 | Back and clean
ACT: Tried on | It's pinned | At the seamstress | Hi {first}, we pinned your {what}, and now it's the seamstress's turn. Next time bring the shoes, please. | We bought new shoes. Higher ones. Sorry!
ACT: At the seamstress | Hem is done | Pressed | Hi {first}, the hem on your {what} is done. Pressed and in the bag, send somebody today. | My sister is running down the stairs
ACT: Pressed | It went out | Out | Hi {first}, please hang your {what} up high, and nobody eats next to it! | It's hanging from the chandelier
ACT: Out | It's back | Back and clean | Hi {first}, your {what} came back, thank you! The deposit goes to you today. How was it? | Everybody asked me where it's from
MESS: Is the hem done? The chasuna is tomorrow! My sister can pick it up | 1 | You have six pins in your mouth and can't answer.
PAPER: Gown agreement | A third of the price holds the gown. It's back within 2 days, and every day after that is $75. Don't wash it and don't iron it, we do that.
HELLO: Is it for the kallah or for the family, and when is it?
ASKS: Hi, do you have gowns for a mother and five sisters, all one color?
JOB: a gown for a kallah | 1650 | 1
JOB: five sisters, one color | 1325 | 1
JOB: a gown with new sleeves | 435 | 1
JOB: a mother's gown in navy | 425 | 2
JOB: twelve gowns for a play | 900 | 2
JOB: a kallah and three sisters | 2535 | 3
JOB: two mothers, not one color | 850 | 3
JOB: a satin gown with buttons | 1850 | 4
JOB: a velvet gown | 295 | 5
JOB: a champagne gown | 480 | 6
JOB: a gown for an aunt | 395 | 7
VISIT: First time with the kallah
VISIT: Second fitting, bring shoes
VISIT: Five sisters, one color
VISIT: Pick up two gowns
VISIT: Try the new sleeves
VISIT: Mother's gown, hem
VISIT: Bring back a gown
CALENDAR: Fittings
CALENDAR: Out and back
CALENDAR: Seamstress
CHAT: whatsapp | I need five gowns in one color. Is that even possible? | Yes, dusty rose or navy. Come all together, then it's done in an hour | All together? You don't know my sisters
CHAT: sms | Can you still add sleeves? The chasuna is in three weeks | Yes, up to ten days before. $140, in the same lace | Please do it
CHAT: whatsapp | Somebody stepped on the hem in the second dance | Happens every week. Bring it the way it is, don't sew anything | Good, my aunt already had a needle in her hand
CHAT: email | Our school play has twelve girls in long gowns. Can we have them for two weeks? | Yes, $900 for all twelve with the hems. We need the sizes by Tuesday | You get the list tomorrow
CHAT: whatsapp | We all slept until noon. Can I bring them back tomorrow?
CHAT: sms | Is it the same ivory as my shoes? I'm sending you a picture
CHAT: instagram | Is the one with the buttons free in June?
TICKET: Zipper got stuck | The zipper got stuck an hour before the chuppah. We got it open, but please look at it.
TICKET: One gown is too short | Four gowns are perfect and one is two inches too short. Can you let it down?
TICKET: Deposit isn't back yet | I brought everything back a week ago, and the deposit didn't come yet.
TASK: Steam the two for today
TASK: Find six beads for the navy
TASK: Order ivory thread
TASK: Look at the velvet for spots
TASK: Write to who's late with a gown
TASK: Pin the four dusty rose ones
TASK: Six new long bags
PROJECT: A picture of every gown | With the color, the size and the Sundays it's out, so nobody digs in the back room.
PROJECT: A second big mirror | Two families at one time, and nobody waits in the hallway.
REVIEW: 5 | Five sisters, seven opinions, and we left in one hour with five gowns.
REVIEW: 5 | The hem was done a day before. My mother could sit down again.
REVIEW: 4 | Beautiful gowns. Come in the morning, later everybody wants the same mirror.
REVIEW: 5 | They told me the truth about the one with the feathers.
REVIEW: 2 | The gown was perfect, but I called three times to hear if it's ready.
KNOW: How early should I come? | The kallah 3 months before, mothers 2, sisters 6 weeks. We also did it in 9 days.
KNOW: What do I bring to the fitting? | The shoes you'll wear. An inch more heel is an inch less gown.
KNOW: Do I have to clean it? | No, please don't. Cleaning is in the price, we know what comes out of satin.
KNOW: When does it have to be back? | Within 2 days. After that it's $75 a day, because the next one is waiting.
KNOW: Can you add sleeves? | Yes, $140 a gown, up to 10 days before.
GAP: Can I buy the gown after the chasuna?
GAP: Do you rent veils too?
RULE: Tomorrow is the day | 1 day before Ready or back by | Hi {first}, about your gown: tomorrow is the day. If something isn't right, write us today.
RULE: Gown is held | moves to Gown is held | Hi {first}, mazel tov! The gown is yours for that week, nobody else tries it on.
RULE: Send us a picture | moves to Back and paid | Hi {first}, thank you! Send us a picture if you like, we love to see them dancing.
TEAM: Front | in
TEAM: Fittings | in
TEAM: Seamstress | in
STATUS: Eleven gowns went out today. One came back with a lollipop on it.
STATUS: New on the rack: navy with long sleeves, in nine sizes. Bring your sisters.
STATUS: June is filling up. If the ring is on, come and try.
FORM: Who needs a gown? | The kallah; A mother; Sisters; A little girl; All of us
SNIPPET: Before you come | Hi {first}, please bring the shoes, and at most two people who say what they think.
SNIPPET: When you bring it back | Just the way it is, in the long bag. Don't wash, don't iron, and tell us where the spot is.
FIRM: Girls' school | Gowns for the play
FIRM: Bridal photographer | Two gowns for a picture day
NEWS: After Pesach | Hi {first}, the chasunas after Pesach are choosing now. If a sister of yours still needs a gown, the good sizes are here till Purim.
NEWS: New colors | Hi {first}, the new gowns came in: olive, dusty blue, and a navy that's really navy. Come in the morning, it's quiet.
CAREFUL: Kleegr doesn't measure or sew. It keeps which gown is whose, what's still to do on it, and when it comes back for the next one.
HEARS: gown rental, gown rentals, gowns, rent gowns, rent out gowns, kallah gowns, bridal gowns, wedding gowns, evening gowns, gown gemach | gown, dresses for weddings
`;
