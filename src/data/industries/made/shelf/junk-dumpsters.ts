export default `
KIND: rent
TRADE: Dumpsters and junk | Rents out dumpsters by the week, and carries out what people don't need any more
NAME: Twenty Yard Dumpsters
WORK: Load | Loads
STEP: Asked; Which size; Price is out; It's coming; It's out there; Paid; Kept everything
WAITS: Price is out | It's coming
PRICE: 20 yards, one week | 595 | 20 | A kitchen or a whole basement, three tons
PRICE: 10 yards, one week | 445 | 20 | A bathroom or a garage
PRICE: We carry it out, one truck full | 650 | 120 | You only point
PRICE: 30 yards, for builders | 745 | 30 | Swapped the same day when it's full
PRICE: One couch, picked up | 120 | 20
EXTRA: One mattress | 35
EXTRA: One more day | 20
QUIET: a garage full to the ceiling | 650 | 19 | Hi {first}, is the garage still full? Our truck is near you this week. | My father wanted to look through it first. He kept one chair. Come! | Their father wanted to look through it first.
OWES: three dumpsters for a roofer | 1785 | 25 | Just paid it. I was hoping you'd throw out the bill too!
CLAIM: two extra tons | 240 | It's garbage! Since when does anybody weigh garbage? | Three tons are included. Every ton more is $120. | Right, the old concrete. That was heavy. Paying now.
CALL: There's a car parked in front of my dumpster, and your driver is honking. What do we do? | Car in the way
LIST: Dumpsters | Dumpster
COLUMN: Comes back | date
COLUMN: What to know | text
COLUMN: Size | choice | 10 yards/20 yards/30 yards
COLUMN: Price | money
STANDS: Reserved/In the driveway/Full/Swap today/Back
ROW: Kitchen renovation | -2 | Neighbors are asking when it goes | 20 yards | 595 | In the driveway
ROW: Roof with three layers | 0 | Shingles, watch the weight | 20 yards | 595 | Full
ROW: Basement after thirty years | 3 | Two mattresses in it | 20 yards | 665 | In the driveway
ROW: Concrete patio | 2 | Only half full, it's heavy | 10 yards | 520 | In the driveway
ROW: House before the closing | 1 | Has to be gone by noon | 30 yards | 745 | Full
ROW: Old deck | 6 | Nails, boards under the wheels | 10 yards | 445 | Reserved
ROW: Bathroom, iron tub | 0 | Stands on the lawn, on boards | 10 yards | 445 | Swap today
ROW: Store that's moving out | 9 | Street side, permit is on the window | 30 yards | 745 | Reserved
ROW: Garage and a shed | -5 | One ton, no paint found | 10 yards | 445 | Back
ACT: Reserved | It's on the way | In the driveway | Hi {first}, the dumpster for the {what} is on the way. Please no car where it should stand. | Moving my neighbor's car. Again
ACT: In the driveway | Is it full? | Full | Hi {first}, is the dumpster full? Nothing higher than the edge, please, or we can't drive with it. | Full. One couch in it isn't mine!
ACT: Full | Send an empty one | Swap today | Hi {first}, an empty one is on the way for the {what}. Keep the street side free, please. | The guys just stood up again
ACT: Swap today | Gone and weighed | Back | Hi {first}, the full one is gone and weighed. Here's the slip, and it's {price}. | That much? From one bathroom?
MESS: The dumpster is full. Can you swap it? Six guys are sitting here | 2 | You have one empty one, and it's an hour away.
PAPER: Dumpster paper | A 20-yard dumpster is $595 for a week. Three tons are included. Every ton more is $120. Nothing higher than the edge, and every day more is $20.
HELLO: What has to go, and do you fill it or do we?
ASKS: Hi, which size do I need for one bathroom and forty years of basement?
JOB: a kitchen, torn out | 595 | 1
JOB: an attic, low ceiling | 650 | 1
JOB: a treadmill, third floor | 180 | 1
JOB: a house after the tenants | 1240 | 2
JOB: old school desks, sixty | 650 | 2
JOB: ten dumpsters for a builder | 6950 | 3
JOB: a concrete patio | 520 | 3
JOB: a fence and a shed | 445 | 4
JOB: a store, all the shelves | 745 | 5
JOB: three couches | 300 | 6
JOB: grandma's basement | 650 | 7
VISIT: Drop off, 20 yards
VISIT: Swap at the roofers
VISIT: Carry out a basement
VISIT: Pick up before the closing
VISIT: Look at an attic
VISIT: Drop off on the street
VISIT: Couch and two mattresses
CALENDAR: Goes out
CALENDAR: Comes back
CALENDAR: Carry out
CHAT: whatsapp | Can I throw in paint? | No paint, no tires, no batteries, no fridge. Everything else is fine | And a piano?
CHAT: sms | Will it break my driveway? | We put boards under it, always. Just leave them where they are | Good, the driveway is two weeks old
CHAT: whatsapp | Somebody threw a couch into my dumpster last night | Happens on every block. Put a tarp over it in the evening | I know that couch. I know exactly whose it is
CHAT: email | We need one on every job, swapped the same day. What's the price for ten? | $695 each for 30 yards. Write before 10, and it's swapped by 2 | First one tomorrow, please
CHAT: sms | Can I keep it three more days? We found another closet
CHAT: webchat | Do I need a permit if it stands on the street?
CHAT: facebook | Do you take a treadmill from the third floor? It was used twice
TICKET: Crack in the driveway | There's a crack where the wheels stood. Can you come and look at it?
TICKET: Nobody took it | It should have been gone yesterday, and the whole block is writing me about it.
TICKET: Took the wrong pile | Your guys took the pile on the left too. That was the good wood!
TASK: Boards under the one on the lawn
TASK: Weight slips to the bills
TASK: Which ones are out over ten days?
TASK: Town permit for the street one
TASK: Weld the gate on number 14
TASK: Swap the roofers before noon
TASK: Dump is closed Monday, tell the drivers
PROJECT: Two more small ones | Everybody wants the 10-yard one, and we have six.
PROJECT: Big numbers on every one | On both sides, so nobody has to ask which one stands where.
REVIEW: 5 | Thirty years of basement, gone in two hours. I go down there only to look at the floor.
REVIEW: 5 | Boards under the wheels, and they swept the street after. My neighbor asked for the number.
REVIEW: 4 | Came at four and not at two. But that driver backs in like it's nothing.
REVIEW: 5 | For our roofs I write one word, "swap", and by noon there's an empty one.
REVIEW: 2 | Good price. Then came the bill for the weight. Tile is heavy, now I know.
KNOW: Which size do I need? | A bathroom is 10 yards, $445. A kitchen or a basement is 20 yards, $595.
KNOW: What can't go in? | Paint, tires, batteries and fridges. A mattress is $35 more.
KNOW: How long can I keep it? | One week. Every day more is $20, just write us.
KNOW: How high can I fill it? | Up to the edge. Higher, and the truck can't take it, that trip is $75.
KNOW: How much space does it need? | As much as two cars, one behind the other, and 60 feet straight in front.
GAP: Do you take an old car too?
GAP: Do the good things go to somebody who needs them?
RULE: Tomorrow it goes | 1 day before Comes back | Hi {first}, tomorrow we take the dumpster. Nothing higher than the edge, and no car in front, please.
RULE: The week is over | 1 day after Comes back | Hi {first}, the week is over. Should we take it, or do you keep it for $20 a day?
RULE: Put down an X | moves to It's coming | Hi {first}, put an X with tape where it should stand, and no car there from 7 in the morning.
TEAM: Office | in
TEAM: Dumpster truck | out
TEAM: Two strong men | out
STATUS: Found on top of a full dumpster this morning: a couch. It's always a couch.
STATUS: One 20-yard is free from tomorrow. First basement wins.
STATUS: Tile is heavy, dirt is heavier, wet carpet is the worst. Ask us before you fill it.
FORM: What has to go? | A renovation; A basement or garage; A roof; One big thing; Concrete or dirt
SNIPPET: Where it stands | Hi {first}, we need 60 feet straight in front and no wires above. Send me a picture of the driveway from the street.
SNIPPET: What stays out | Please no paint, tires, batteries or fridges. They send the whole truck back, and that's $150.
FIRM: Builder | One on every job
FIRM: Roofer | Swapped the same day
NEWS: One for two neighbors | Hi {first}, before Pesach the whole block cleans out. Take one dumpster together with a neighbor, 20 yards, $595 for a week.
NEWS: January is quiet | Hi {first}, January is quiet by us. We carry out one truck full for $550 and not $650. Is it the garage or the attic?
CAREFUL: Kleegr doesn't weigh anything and doesn't show where a truck drives. It keeps which dumpster stands where and since when, and what was signed about the weight.
HEARS: dumpster, dumpsters, roll off, roll offs, rolloff, rolloffs, junk removal, haul junk, junk hauling, take away junk, clean outs, cleanouts | junk, hauling, debris, garbage removal
`;
