export default `
KIND: out
TRADE: Pest control | Gets rid of mice, ants, roaches and bed bugs, in homes and in stores
NAME: Quiet House Pest Control
WORK: Treatment | Treatments
STEP: Called; We looked; Price is out; On the calendar; Treated; Quiet and paid; Bought a trap
WAITS: Price is out | On the calendar
PRICE: Mice, two visits | 295 | 60 | We close the holes too
PRICE: Ants or roaches | 225 | 45 | Kitchen and bathrooms
PRICE: Bed bugs, one bedroom | 450 | 120 | You get a list, what has to be ready
PRICE: Stores and schools, every month | 95 | 30 | With the paper for the inspector
PRICE: Termite letter for a closing | 125 | 45
EXTRA: Six glue boards | 18
EXTRA: Rubber strip under the garage door | 65
QUIET: squirrels in the attic | 680 | 23 | Hi {first}, do you still hear the squirrels? We can close the hole this week. | We thought they moved out. Last night they danced. Yes, please come! | They thought the squirrels had moved out.
OWES: six visits at a bakery | 570 | 26 | Just paid it. And please, next time park around the corner!
CLAIM: a visit, kitchen not ready | 65 | You didn't even spray! What am I paying for? | If the cabinets aren't empty when we come, the trip costs $65. | True, everything was still inside. It's empty now, come again.
CALL: Something is running in my ceiling and nobody here slept. Can you come today? | Noise in the ceiling
LIST: Places in treatment | Place
COLUMN: Next visit | date
COLUMN: Where they come in | text
COLUMN: Cabinets | choice | Empty/Still full/No need
COLUMN: Price | money
STANDS: New call/Gets ready/Treated/Second visit/Quiet
ROW: Ants in the playroom | -2 | Under the porch door | No need | 225 | Second visit
ROW: Mice in the kitchen | 4 | Pipe behind the stove | Empty | 295 | Treated
ROW: Bed bugs in one bedroom | 1 | Came home in a suitcase | Still full | 450 | Gets ready
ROW: Roaches in a basement apartment | 0 | From the boiler room | Still full | 225 | Gets ready
ROW: Mice in a yeshiva pantry | 0 | Back door doesn't close | No need | 95 | Second visit
ROW: Noise in the attic | 2 | Corner of the roof, maybe | No need | 0 | New call
ROW: Moths in the coat closet | 5 | An old wool coat | Empty | 225 | Treated
ROW: Fruit flies in a store | 3 | The drain in the cellar | No need | 95 | New call
ROW: Mice in the garage | -6 | Gap under the door | No need | 295 | Quiet
ACT: New call | Send the list | Gets ready | Hi {first}, we come {day} about the {what}. Here's the list, what has to be empty before. | The whole list? Ok, we start tonight
ACT: Gets ready | We were there | Treated | Hi {first}, we took care of the {what}. For ten days you may see more, not less. | More?? Good that you told me
ACT: Treated | Tell them it's normal | Second visit | Hi {first}, the first ten days they still come out, that means it works. We check again {day}. | Ok. I'm coming down from the chair
ACT: Second visit | All quiet | Quiet | Hi {first}, we checked, and the {what} should be history. See one in 60 days? We come free. | Not one since Sunday. Thank you!
MESS: The mouse is back. It's looking at me right now | 2 | You're under somebody's sink with a flashlight in your mouth.
PAPER: Service paper | Mice are $295 with two visits, and for 60 days we come back free. If the cabinets aren't empty when we come, the trip costs $65.
HELLO: What did you see, and in which room?
ASKS: Hi, it's only one mouse. How much is it for one?
JOB: mice in a two-family | 420 | 1
JOB: ants on the counter | 225 | 1
JOB: a noise in the wall | 295 | 1
JOB: bed bugs, two bedrooms | 850 | 2
JOB: moths in a hat closet | 225 | 2
JOB: a school kitchen, every month | 95 | 3
JOB: a building, twelve kitchens | 1140 | 3
JOB: roaches behind the dishwasher | 225 | 4
JOB: carpenter ants in the porch | 325 | 5
JOB: mice under the deck | 295 | 6
JOB: one mouse in the pantry | 295 | 7
VISIT: Mice, second visit
VISIT: Bakery, every month
VISIT: Bed bugs, first treatment
VISIT: Look for the hole
VISIT: Termite letter for a closing
VISIT: School pantry, before breakfast
VISIT: Four kitchens, one building
CALENDAR: First look
CALENDAR: Treatments
CALENDAR: Stores and schools
CHAT: whatsapp | Is this a mouse or a rat? I'm not going any closer for the picture | A mouse. A rat is as long as your shoe. $295, two visits | Come today. Please.
CHAT: sms | Can you come without the sign on the van? The neighbors look out the window | Of course, we have a plain white one for that | You're the best
CHAT: whatsapp | Every closet has to be empty for the bed bugs? Every one? | Every one, and wash it hot. The whole list is five lines | Ok. Nobody told me that at the price
CHAT: email | The inspector comes next week. Do you have our papers from the last visits? | Attached, all twelve, with the day and the signature | That saves my week
CHAT: webchat | We emptied the kitchen and it's all on the dining room table. When do you come?
CHAT: sms | One of your sticky boards is on my sock. How do I get it off?
CHAT: instagram | Do you take away bees too? They live in our porch light
TICKET: Ants are back | You were here nine days ago and there's a line of ants on the counter again.
TICKET: Nobody came | I took the whole kitchen apart for this morning, and nobody came.
TICKET: Inspection folder is empty | The inspector stands here and the last visit isn't in the folder. Can you send it now?
TASK: Check the traps in the yeshiva pantry
TASK: Steel wool, four boxes
TASK: Write the termite letter, closing is soon
TASK: Who isn't ready for tomorrow? Text them
TASK: Fill up both vans
TASK: Papers into the bakery's folder
TASK: State license, send in the form
PROJECT: Van without a sign | A second plain one, half of the people ask for it.
PROJECT: Whole buildings at once | All kitchens on one day, otherwise they only move next door.
REVIEW: 5 | They said first I'll see more, then nothing. That's exactly how it was.
REVIEW: 5 | Came in a plain white van. My neighbors still don't know.
REVIEW: 4 | It worked. But emptying the kitchen took me longer than their whole visit.
REVIEW: 5 | The inspector asked for a year of papers. I had them on my phone.
REVIEW: 2 | The mice are gone. But I sat all morning in an empty kitchen and waited.
KNOW: Why do I see more of them now? | For about ten days they come out. After that it stops.
KNOW: How much is it for mice? | $295 with two visits, and we close the holes we find.
KNOW: What has to be ready? | The cabinets under the sink empty. For bed bugs there's a list with five lines.
KNOW: What if they come back? | For 60 days we come back free. Just write which room.
KNOW: Do you come to stores before they open? | Yes, from 5 in the morning. $95 a month, with the paper for the inspector.
GAP: Do you take away bees?
GAP: What do I do with the fish tank?
RULE: Empty the cabinets | 1 day before Next visit | Hi {first}, we come tomorrow. Please empty the cabinets under the sink, otherwise we can't treat.
RULE: First more, then less | moves to Treated | Hi {first}, for ten days you may see more of them. That's how it works. Please don't mop along the walls.
RULE: Still quiet? | moves to Quiet and paid | Hi {first}, is it still quiet? If you see even one in the next 60 days, write which room.
TEAM: Office | in
TEAM: Van one | out
TEAM: Plain van | out
STATUS: First cold night. Every mouse in town is looking for your basement door.
STATUS: Behind a dishwasher today: half a cookie, and a whole family that lived from it.
STATUS: One mouse? There's never one mouse. Look behind the stove tonight.
FORM: What did you see? | A mouse; Ants; Roaches; Something in the bed; I only hear it
SNIPPET: That's normal | Hi {first}, the first ten days they come out more. It means it works. Write me if it's still so after that.
SNIPPET: For the kitchen | Please empty the cabinets under the sink and wipe the counter. After we leave, don't mop along the walls for two weeks.
FIRM: Bakery | Every month, before they bake
FIRM: Apartment building | All kitchens, four times a year
NEWS: Before the cold | Hi {first}, when it gets cold they move in. We go around your house and close the holes before that, $185.
NEWS: Ants, first warm week | Hi {first}, the first warm week, and they're on the counter. Do you want us to treat outside before that? $160.
CAREFUL: Kleegr doesn't see what lives in the wall, and the AI never says what's safe for whom, that's for the exterminator. It keeps who is ready, who was treated and when the second visit is.
HEARS: pest control, exterminator, exterminators, exterminating, extermination, pests, bed bugs, termites, get rid of mice | mice, roaches, rodents, ants, bugs, wasps
`;
