export default `
KIND: out
TRADE: Tree service | Takes down trees, cuts back branches and grinds stumps
NAME: Long Limb Tree Service
WORK: Tree | Trees
STEP: Called; Stood under it; Price is out; Said yes; Day is set; Down and paid; Still standing
WAITS: Price is out | Said yes
PRICE: Taking down a tree | 1650 | 300 | Up to 60 feet, the wood goes with us
PRICE: Cutting back branches | 650 | 150 | Away from the roof and the wires
PRICE: Grinding a stump | 275 | 60 | Eight inches under the grass
PRICE: Crew and truck, a whole day | 2800 | 480 | For camps and buildings with many trees
PRICE: Come and look up | 0 | 20
EXTRA: A load of wood chips | 60
EXTRA: Firewood, split and stacked | 180
QUIET: an oak leaning over the garage | 3200 | 20 | Hi {first}, is the oak still leaning, or did it make up its mind? | Still leaning! We waited for the birds to move out. They did. Yes! | They felt bad for the birds in it.
OWES: two maples and a stump | 3575 | 23 | Just paid it. There's so much sun in the kitchen now, I found your bill!
CLAIM: grinding the stump | 275 | The stump is extra? Who orders a tree and keeps the stump? | Down means cut at the ground. Grinding the stump is $275 more. | It's right there, over my name. Ok, take the stump too.
CALL: There's a tree leaning toward my house, and when it's windy I don't sleep. Can you look? | A tree that leans
LIST: Trees this week | Tree
COLUMN: Cutting day | date
COLUMN: What | text
COLUMN: What's under it | choice | House/Wires/Street/Only grass
COLUMN: Price | money
STANDS: To look at/Waits for the crane/On the list/Wood lies there/Raked and gone
ROW: The pine over the shed | 1 | Take down, climb it | Only grass | 1650 | On the list
ROW: The big maple by the driveway | 0 | Moves in the wind | House | 1950 | To look at
ROW: The split oak behind the shul | -2 | Take down, too heavy to climb | Wires | 3800 | Waits for the crane
ROW: The two ash trees in front | 3 | Dry, no leaves since last year | Street | 2900 | On the list
ROW: The branches over the roof | 0 | Cut back ten feet | House | 650 | On the list
ROW: The willow by the pipe | 6 | Roots are in the drain | Only grass | 2200 | To look at
ROW: The locust with the thorns | 2 | They keep the wood | Street | 1400 | Wood lies there
ROW: The stump by the front steps | 4 | Everybody trips on it | House | 275 | Wood lies there
ROW: The cherry by the deck | -4 | Thinner, for more sun | Only grass | 480 | Raked and gone
ACT: To look at | I'm coming to look | On the list | Hi {first}, a tree may move, the ground may not. Stay away from {what}, I'm there at 3. | The ground is quiet. I'm watching it
ACT: Waits for the crane | Crane is booked | On the list | Hi {first}, the crane comes tomorrow at 7 for {what}. No cars in the driveway, please. | The kids already put out chairs to watch
ACT: On the list | Down, nothing got hit | Wood lies there | Hi {first}, we're done cutting {what}. Nothing got hit. The wood goes tomorrow, please nobody climbs on it. | They're on it already. I'll get them down
ACT: Wood lies there | Raked and gone | Raked and gone | Hi {first}, {what}: gone, and the lawn is raked. Want a load of chips for the garden, $60? | Keep the chips. I'm enjoying the quiet
MESS: It's windy and the big tree is moving. Is it supposed to do that? | 2 | You're sixty feet up on a rope, with the chainsaw running.
PAPER: Tree work slip | Down means cut at the ground, and the wood goes with us. Grinding the stump is $275 more. If it's too windy to climb, we come the next day without wind.
HELLO: Is something lying on the house, or is it still standing?
ASKS: Hi, how much is it to take down a tree? It's big. Really big
JOB: a tree that's really, really big | 3200 | 1
JOB: acorns on the car all night | 650 | 1
JOB: a branch that scratches the window | 380 | 1
JOB: roots that lift the sidewalk | 1850 | 2
JOB: three pines too close together | 4200 | 2
JOB: a maple that blocks a store sign | 650 | 3
JOB: an oak over the trampoline | 2600 | 3
JOB: a dry ash by the street | 1700 | 4
JOB: branches over the sukkah spot | 320 | 5
JOB: camp trails after the storm | 2800 | 6
JOB: a tree that's really the neighbor's | 1650 | 7
VISIT: Look at a leaning oak
VISIT: Crane day, two trees
VISIT: Branches off the roof
VISIT: Grind three stumps
VISIT: Walk through the camp grounds
VISIT: Storm, first look
VISIT: Bring a load of chips
CALENDAR: Come and look
CALENDAR: Cutting days
CALENDAR: Stumps
CHAT: sms | Is my tree sick? It has no leaves | In the winter that's allowed. Send me a picture in May | Ok, now I feel silly
CHAT: whatsapp | The tree is on my side but leans over the neighbor. Who pays? | That's between you two. It's $1,650, and I can write two bills | Write two. We're still friends
CHAT: email | Our insurance wants three trees gone by the end of the month | I look tomorrow at 8 and write a paper for them. About $4,200 for all three | See you at 8
CHAT: whatsapp | Can we keep the wood? | Sure. We cut it into 16 inches, and stacking is $180 | The kids stack for free
CHAT: sms | There's a bees' nest in the tree you're cutting tomorrow
CHAT: facebook | Would you come for one small stump?
CHAT: webchat | Do you also plant new trees?
TICKET: Lines in the grass | There are two deep lines from the street to where the tree was.
TICKET: The wrong branch | I said the left one. When you stand in the house, it's the left one!
TICKET: Sawdust on everything | It's two days, and I still sweep the porch every hour.
TASK: Sharpen six chains
TASK: Crane for the split oak
TASK: Ask the utility to drop the wire
TASK: Look at the wind for tomorrow
TASK: Empty the chip truck before 4
TASK: Pictures for somebody's insurance
TASK: New rope, the blue one is worn
PROJECT: Firewood | Everything we cut in the summer, split and dry for the winter.
PROJECT: Camps in April, not in June | Walk through nine camps before everybody needs us on one day.
REVIEW: 5 | Eighty feet of oak between my house and the wires, and not one flower broke.
REVIEW: 5 | They said the tree is healthy, and left without a dollar.
REVIEW: 4 | Fast, careful and very loud. The grass needed a month.
REVIEW: 5 | The children sat at the window for four hours. Best day of the vacation.
REVIEW: 2 | The tree is gone. That the stump stays, I only saw when they left.
KNOW: What does it cost to take down a tree? | From $900 to $3,800. It's not only how big it is, but what stands under it.
KNOW: Does the stump go too? | That's $275 more. Afterwards you can put grass over it.
KNOW: Who goes first after a storm? | First trees on houses, then on cars, then on driveways, then on lawns.
KNOW: When is the best time? | In the winter. No leaves, less work, $150 cheaper.
KNOW: What about the wire that goes through it? | The utility takes it down for that day. They need about a week.
GAP: Can you save a tree and not cut it?
GAP: Can you move a small tree to the other side of the yard?
RULE: Everything out of the way | 1 day before Cutting day | Hi {first}, we cut tomorrow. Please move the cars, the trampoline and the laundry line.
RULE: You have a day | moves to Day is set | Hi {first}, you have a day. If it's too windy to climb, you hear it from me before 7.
RULE: Is there another one? | moves to Down and paid | Hi {first}, thank you! Is there another tree that you look at when it's windy? Send me a picture.
TEAM: Office | in
TEAM: Climbers | out
TEAM: Truck and chipper | out
STATUS: View from seventy feet. I can see your house, and you need new gutters.
STATUS: From outside it looked healthy. This is how it looked inside.
STATUS: Free wood chips, today only. Bring a truck or a strong nephew.
FORM: Where does the tree stand? | Over the house; By the wires; On the street; In the yard; It doesn't stand any more
SNIPPET: Send a picture | Hi {first}, please go far back, take the whole tree, and put a person next to it. Then I know how big it is.
SNIPPET: Whose tree is it? | Look where the trunk stands, not the branches. If it stands on the line, I need a yes from both of you.
FIRM: Property manager | Every tree near a building
FIRM: Day camp | Trails and trees before the season
NEWS: Winter is cheaper | Hi {first}, without leaves a tree goes faster, so until March it's $150 less. Which one do you want gone?
NEWS: Look up once | Hi {first}, now the branches are heavy with leaves. Go out and look up once. Is something lying on the roof? Send me a picture.
CAREFUL: Kleegr doesn't know if a tree will fall, or whose it is. Never say that it's safe. It keeps the pictures, the price and who waits for the crane.
HEARS: tree service, tree services, tree removal, tree company, tree cutting, tree trimming, tree care, tree work, tree guy, tree climber, cut trees, cut down trees, take down trees, trim trees, tree surgeon, arborist, stump grinding, stump removal, stumps | trees, tree
`;
