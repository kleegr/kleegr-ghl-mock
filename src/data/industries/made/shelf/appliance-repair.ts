export default `
KIND: out
TRADE: Appliance repair | Fixes refrigerators, washers, dryers, ovens and dishwashers at home
NAME: Hot & Cold Appliance Repair
WORK: Repair | Repairs
STEP: Called; Looked inside; Price is out; Part is ordered; Second visit set; Fixed and paid; Bought new
WAITS: Price is out | Part is ordered
PRICE: A service call | 95 | 45 | Comes off the repair
PRICE: Washer or dryer | 285 | 75 | With the usual part
PRICE: Refrigerator | 365 | 90 | Fan, thermostat or door seal
PRICE: Laundry room, a visit | 420 | 120 | Up to five machines, for buildings
PRICE: Oven that doesn't heat | 240 | 60 | New igniter, tested with a thermometer
EXTRA: Water filter | 55
EXTRA: Metal dryer hose | 35
QUIET: a new board for the refrigerator | 465 | 13 | Hi {first}, your part is still not ordered. New board, or a new refrigerator? | We went to look. New ones are $3,000! Fix it, yes, please. | They went to look at new ones first.
OWES: three dryers in a laundry room | 640 | 31 | Just paid it. Sorry, the envelope went through the wash!
CLAIM: a visit without a repair | 95 | $95, and it's still broken? You only looked at it! I never agreed. | The visit is $95. If we fix it, that comes off the bill. | Ok, fair. You did save me from fixing a washer from 2009.
CALL: My washer is full of water with everything inside, and it beeps. Can somebody come? | A flooded washer
LIST: Machines to fix | Machine
COLUMN: Visit | date
COLUMN: What's wrong | text
COLUMN: The part | choice | In the truck/Ordered/Don't know yet
COLUMN: Price | money
STANDS: Can't wait/On today's route/Waits for a part/Part is here/Fixed
ROW: The dishwasher that leaks | 1 | Door seal | In the truck | 210 | Part is here
ROW: The refrigerator in the big kitchen | 0 | Warm since last night | Don't know yet | 365 | Can't wait
ROW: The washer that walks | -2 | Jumps when it spins | Ordered | 285 | Waits for a part
ROW: The oven with no heat | 0 | Igniter only glows | In the truck | 240 | On today's route
ROW: The dryer that squeaks | 2 | Belt and one roller | In the truck | 195 | Part is here
ROW: The freezer in the garage | 0 | A wall of ice in the back | Don't know yet | 320 | Can't wait
ROW: The second dishwasher | 3 | Water stays in it | Don't know yet | 185 | On today's route
ROW: The washer that eats quarters | 5 | Coin slide is stuck | Ordered | 420 | Waits for a part
ROW: The ice maker | -3 | Its little hose was frozen | In the truck | 165 | Fixed
ACT: Can't wait | You're first | On today's route | Hi {first}, about {what}: don't open it, closed it stays cold four hours. I'm there in two. | I taped it shut. Nobody gets a yogurt
ACT: On today's route | Ordered the part | Waits for a part | Hi {first}, I found it: {what} needs one part, {price} with everything. It's here in two days. Ok? | Two days we'll manage. Order it
ACT: Waits for a part | The part is here | Part is here | Hi {first}, the part for {what} is here. I come tomorrow between 10 and 12. Is somebody home? | My mother in law. She'll have advice
ACT: Part is here | It runs again | Fixed | Hi {first}, {what} is fixed. The old part is on the counter, so you see what it was. | That little thing? For that we ate out?
MESS: The refrigerator is warm, and there's food for forty people in it! | 2 | You're lying behind a dryer with a flashlight in your mouth.
PAPER: Service slip | A visit is $95, and if we fix it, that comes off the bill. The work has 90 days, a new part one year. A part that we ordered for you can't go back.
HELLO: Which machine is it, and what does it do that it shouldn't?
ASKS: Hi, the dryer runs and runs, and the towels stay wet. Worth fixing?
JOB: a dryer that needs three rounds | 195 | 1
JOB: a refrigerator that hums at night | 185 | 1
JOB: an oven before Pesach | 240 | 1
JOB: a dishwasher that says E24 | 210 | 2
JOB: a stove with three good burners | 160 | 2
JOB: a double oven, one side cold | 480 | 3
JOB: ten washers in two basements | 840 | 3
JOB: a freezer full of kugels | 320 | 4
JOB: an ice maker that gave up | 165 | 5
JOB: a washer with a sock in it | 145 | 6
JOB: a refrigerator from 2008 | 465 | 7
VISIT: Refrigerator, first look
VISIT: Put in the new pump
VISIT: Dryer, second visit
VISIT: Laundry room, five machines
VISIT: Oven before the holidays
VISIT: Get the sock out
VISIT: Look at both dishwashers
CALENDAR: First visit
CALENDAR: Second visit
CALENDAR: Laundry rooms
CHAT: whatsapp | It says E24 and beeps. What does it want from me? | The water can't get out. Look in the filter for a cherry pit | It was an olive!
CHAT: sms | Can you come today? The freezer is dripping on the floor | At 2. Give the ice cream to the neighbors | They're very happy with us
CHAT: email | Five washers in our building, two of them don't drain. What's a visit? | $420 for up to five machines. Parts are extra, and you hear the price first | Come any morning
CHAT: whatsapp | Fix it or buy new? It's eleven years old | If it costs less than half of a new one, fix it. This is $285 | Then fix it. I like that one
CHAT: sms | The dryer smells a little burned. Can I still use it tonight?
CHAT: webchat | Do you fix the fancy ones from Europe?
CHAT: sms | You were here at 10, and now it does it again
TICKET: It beeps again | One day it was quiet. Now it beeps, but only at night.
TICKET: A line on the floor | There's a line in the floor from pulling out the refrigerator.
TICKET: The wrong part came | The box is here, but it's for a gas dryer. Ours is electric.
TASK: Order two door seals
TASK: Igniters, one left in the truck
TASK: Get a picture of the model number
TASK: Send back the wrong pump
TASK: Vacuum the truck, lint everywhere
TASK: Write everybody who waits a week
TASK: Try the washer with a full load
PROJECT: Thirty parts in every truck | So most repairs need one visit and not two.
PROJECT: Old machines | Fix the good ones that people leave us, and sell them with 90 days.
REVIEW: 5 | There was a sock in the pump. They gave it back to me, washed.
REVIEW: 5 | They told me not to fix it and took only the visit. Now I trust them.
REVIEW: 4 | Two visits, not one. But the milk is cold, and they wrote me the hour.
REVIEW: 5 | The oven quit a day before forty guests. By noon the chicken was back in.
REVIEW: 2 | The repair is fine. The "between 10 and 2" was a quarter to five.
KNOW: How much is it to come? | $95. If we fix it, that comes off the bill.
KNOW: Is it worth fixing? | If it costs less than half of a new one, yes. We tell you before.
KNOW: How long does a part take? | Mostly two days. For machines from Europe one to two weeks.
KNOW: What do you need from me? | The model number, one picture. It's on a sticker on the inside of the door.
KNOW: My refrigerator is warm. What now? | Keep it closed, that holds four hours. Write us, refrigerators go first.
GAP: Do you take the old machine with you?
GAP: Do you hook up a new one that I bought somewhere?
RULE: Clear the way | 1 day before Visit | Hi {first}, we come tomorrow between 10 and 12. Please empty the machine, and move what stands in front of it.
RULE: No need to call | moves to Part is ordered | Hi {first}, your part is ordered. You don't have to call and ask, I write you the minute it's here.
RULE: Is it still quiet? | moves to Fixed and paid | Hi {first}, the work has 90 days and the part a year. If it makes one strange sound, write me here.
TEAM: Office and parts | in
TEAM: Refrigerators | out
TEAM: Washers and ovens | out
STATUS: Found in washers this week: two socks, one dreidel, a key. Whose key?
STATUS: Your dryer needs three rounds? Mostly it isn't the dryer. It's the hose behind it.
STATUS: Refrigerator warm? Don't open it to check. Write us, you go first.
FORM: Which one is it? | Refrigerator or freezer; Washer; Dryer; Oven or stove; Dishwasher
SNIPPET: The sticker | Hi {first}, open the door and look for a small sticker with numbers. Send me a picture, and I bring the right part.
SNIPPET: Fix it or a new one | Under ten years we mostly fix it. Over fifteen I tell you the truth, and it costs you only the visit.
FIRM: Apartment building | Washers and dryers in the basement
FIRM: Camp kitchen | Everything cold before the kids come
NEWS: Ovens before the holidays | Hi {first}, an oven never quits on a quiet day. We look at it before the holidays, $95. Two evenings are still open.
NEWS: Behind the dryer | Hi {first}, when did somebody last look behind your dryer? If you have to think, it's time. New metal hose, $35 and the visit.
CAREFUL: Kleegr doesn't know what's broken, and never says that a machine is safe to use. It keeps who waits for which part, and who has food in a warm refrigerator.
HEARS: appliance repair, appliance repairs, appliance service, appliance technician, appliance guy, fix appliances, repair appliances, refrigerator repair, fridge repair, washer repair, dryer repair, dishwasher repair, oven repair, washing machine repair, fix refrigerators, repair refrigerators, fix fridges, repair fridges, fix washing machines, fix washers, fix dryers, fix ovens | appliances, appliance, refrigerators, fridges, washing machines, dishwashers, washers and dryers
`;
