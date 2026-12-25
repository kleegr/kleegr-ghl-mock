export default `
KIND: out
TRADE: Closets and cabinets | Measures, builds and installs closets, pantries, mudrooms and seforim walls
NAME: Every Inch Closets
WORK: Closet | Closets
STEP: Asked; Measured; Drawing is out; In the shop; Going in; Done and paid; Bought wire shelves
WAITS: Drawing is out | In the shop
PRICE: Reach-in closet | 950 | 150 | Six feet, two rods, shelves on top
PRICE: Walk-in closet | 3800 | 360 | Drawers, shelves, both sides
PRICE: Pantry or mudroom | 1900 | 240 | Pull-outs, cubbies, hooks
PRICE: Whole apartment, for builders | 2600 | 480 | Four white closets, the same in every unit
PRICE: Measure and draw | 0 | 45 | Free, you see it before you pay
EXTRA: Drawer with a lock | 145
EXTRA: High shelf for hat boxes | 75
QUIET: a walk-in closet | 3800 | 17 | Hi {first}, is something missing on the drawing of the walk-in? | I didn't see where the long dresses hang. Make one side tall, and yes! | They saw no place for the long dresses.
OWES: a mudroom with six cubbies | 1150 | 21 | Just paid it. I was waiting for one hook, and it's up two weeks already!
CLAIM: taking out the old closet | 180 | A hundred eighty to throw out old shelves? I thought that's included. | Taking out the old closet is $180. Painting behind it is yours. | Right, now I see it. The wall is painted already. I'm paying.
CALL: We're moving in next month and there's not one closet in the house. Can somebody measure? | Closets for a house
LIST: Closets in work | Closet
COLUMN: Goes in | date
COLUMN: Missing | text
COLUMN: Color | text
COLUMN: Balance | money
STANDS: To cut/Waits for hardware/Packed/At the house/Done
ROW: Boys' room closet | -3 | Six black handles | White | 475 | Waits for hardware
ROW: Girls' room closet | 0 | Nothing, it's all wrapped | White | 525 | Packed
ROW: Master bedroom walk-in | 1 | The long mirror | Grey oak | 1900 | Packed
ROW: Dining room seforim wall | 6 | Where the outlet goes | Walnut | 2100 | To cut
ROW: Kitchen pantry | 4 | Slides for the pull-outs | White | 950 | Waits for hardware
ROW: Mudroom with five cubbies | 2 | Hooks, the strong ones | Light oak | 1150 | Waits for hardware
ROW: Basement Pesach cabinet | 9 | Size of the second fridge | White | 780 | To cut
ROW: Upstairs linen closet | 0 | One shelf | White | 340 | At the house
ROW: Laundry room cabinet | -5 | Nothing | White | 420 | Done
ACT: To cut | It's cut | Waits for hardware | Hi {first}, your {what} is cut. From now on nothing can change, only the handles are missing. | Ok, I'm not touching the drawing anymore!
ACT: Waits for hardware | Everything is here | Packed | Hi {first}, everything for your {what} is here. Please empty the old one the night before. | There goes my evening. Thank you!
ACT: Packed | We're on the way | At the house | Hi {first}, we're on the way with your {what}. Is the floor empty too? | In five minutes it is! Come, come
ACT: At the house | It's in | Done | Hi {first}, your {what} is in. If a door rubs, write us, and we come back. | The kids moved in before the clothes!
MESS: Are you coming today? All the clothes are on the beds, nobody can sleep | 2 | You come down the ladder and call the other truck.
PAPER: Closet agreement | Half with the yes, half the day it goes in. After we cut, a change costs from $60 a board. Taking out the old closet is $180.
HELLO: Is it one closet, or a whole house?
ASKS: Hi, how much is a closet? It's maybe 6 feet, I didn't measure exactly
JOB: a closet for three boys | 1250 | 1
JOB: a pantry behind the kitchen | 1900 | 1
JOB: twelve closets for a new building | 7800 | 1
JOB: a closet for coats and hats | 1025 | 2
JOB: a walk-in with an island | 5400 | 2
JOB: a mudroom for seven children | 2300 | 3
JOB: a wall of seforim shelves | 4200 | 3
JOB: a linen closet in the hall | 680 | 4
JOB: a sewing room with drawers | 3100 | 5
JOB: two reach-ins upstairs | 1900 | 6
JOB: a closet under the stairs | 890 | 7
VISIT: Measure three bedrooms
VISIT: Go over the drawing
VISIT: Install the pantry
VISIT: Color samples for the walk-in
VISIT: Measure an empty house
VISIT: Fix a door that rubs
VISIT: Walk-in, second day
CALENDAR: Measuring
CALENDAR: Installs
CALENDAR: Showroom
CHAT: whatsapp | Can it go up to the ceiling? Nobody reaches it anyway | Sure. Up there go the suitcases | Exactly what I need!
CHAT: sms | I measured it myself, it's 71 inches | Great! We still come with a laser, no wall is straight | Ok, after 2 I'm home
CHAT: email | We close on a house in March. Can you draw five closets from the floor plan? | Yes. A first drawing and a price from the plan, that's free | Attached. The big one is for shoes
CHAT: whatsapp | My son hangs on the rod. Does it hold? | It holds 80 pounds. How old is he? | Nine. So far so good
CHAT: webchat | Do you also do only shelves, for a garage?
CHAT: sms | They just left and one drawer doesn't close
CHAT: instagram | What color is that closet from last night?
TICKET: A drawer rolls out | The third drawer comes out by itself. Can somebody look at it?
TICKET: Dust on the coats | They cut one shelf in the hallway, and now there's dust on all the coats.
TICKET: Boots don't fit | Can you put the bottom shelf two holes higher? The boots don't fit.
TASK: Order six black handles, boys' room
TASK: Ask for the second fridge size
TASK: Cut the seforim wall
TASK: Load the truck for tomorrow
TASK: Get samples back from the decorator
TASK: Saw blade to the sharpener
TASK: Count the white boards
PROJECT: Showroom corner | One real walk-in, so people can open every drawer.
PROJECT: Light oak for the spring | Everybody asks for it, so it has to be in stock.
REVIEW: 5 | Seven kids, one mudroom, and I can see my floor again.
REVIEW: 5 | They told me my measurement was wrong before they cut. That saved me a closet.
REVIEW: 4 | Beautiful. One handle came later, but I knew it before they came.
REVIEW: 5 | Every pair of shoes has an address now.
REVIEW: 2 | Nice closet, but I sat home the whole morning and they came at one.
KNOW: How long does it take? | About three weeks after the yes. Putting it in takes one day.
KNOW: Is installing in the price? | Yes. Only taking out the old one is extra, $180.
KNOW: Can I still change something? | Until we cut, for free. After that every new board costs, from $60.
KNOW: Which colors do you have? | White is in stock. Eleven others, they take one week more.
KNOW: How much do I pay first? | Half with the yes, the other half the day it goes in.
GAP: Can you take my closet along to the new house?
GAP: Do you build beds too?
RULE: Empty it tonight | 1 day before Goes in | Hi {first}, your closet goes in tomorrow. Please empty the old one tonight, the floor too.
RULE: Off to the shop | moves to In the shop | Hi {first}, thank you! Your closet is in the shop now. In about three weeks we put it in.
RULE: Does everything close? | moves to Done and paid | Hi {first}, do all the doors and drawers close well? If one doesn't, write here.
TEAM: Office and drawings | in
TEAM: Shop | in
TEAM: Installs | out
STATUS: Same closet, same clothes. Before it was a mountain, now it's a wall.
STATUS: Going in today: nine cubbies. One of them is for the father.
STATUS: Moving soon? An empty house we measure in one hour.
FORM: What is it for? | Bedroom closet; Walk-in; Pantry; Mudroom; Whole house
SNIPPET: For a first price | Hi {first}, send me the width, the height and a picture with the doors open. That's enough to start.
SNIPPET: Why three weeks | The boards are cut only for you, that's one week. The handles and slides are the other two.
FIRM: Builder | White closets in every new apartment
FIRM: Decorator | Two or three walk-ins a month
NEWS: A place for Pesach | Hi {first}, a cabinet only for the Pesach dishes takes three weeks. Should we come and measure?
NEWS: New colors | Hi {first}, three new wood colors came in. Want to see them on your own drawing?
CAREFUL: Kleegr doesn't measure a room and doesn't draw a closet. It keeps the drawing, the price and the yes, and it tells people when their closet goes in.
HEARS: closets, closet, custom closets, closet company, walk in closets, mudrooms, cabinet maker, cabinet shop, custom cabinets, make cabinets, build cabinets, kitchen cabinets | cabinets, pantries, shelving, built ins
`;
