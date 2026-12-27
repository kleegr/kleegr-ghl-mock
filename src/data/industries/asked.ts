/**
 * Lane DATA. One talk for every trade on the shelf, the kind a customer really writes, for the example of the day (example.ts): what they want, what's missing, the answer.
 * way: o = somebody goes out, i = they come in and get a time, c = it's work for somebody at a desk, s = an order with a bill. Behind it the thing on his price list it's about.
 */
export const ASKED: Record<string, string> = Object.fromEntries(`
ambulette | o There and back, in town | Hi, my father has to be at the doctor on Monday. He's in a wheelchair | Gladly. Are there steps at the door, and does somebody come along? | Three steps, and I'm coming with him
appliance-repair | o Washer or dryer | Hi, my dryer runs and nothing gets dry | Which make is it, and what's the address? | It's ten years old, a white one. 14 Maple Lane | We bring the part along. You get a text with the day and the hour.
architect | c Drawings for an addition | Hi, we want two more bedrooms on top of the garage | Lovely. What's the address, and do you have the old plans? | 22 Cedar Lane. Yes, on paper | Good. Send a picture of them, and you hear from us today.
art-classes | i One class, to try | Hi, my daughter draws all day long. Do you have a class for her? | We do. How old is she, and which days are good? | She's nine. Mondays or Tuesdays
bakery | s Two-layer cake, 20 people | Hi, I need a cake for Sunday, for twenty people | Gladly. Which flavor, and what should stand on it? | Chocolate, and "Welcome home"
balloons-booths | o Balloon arch, ten feet | Hi, we're opening our store on Sunday. Can you make us an arch? | Gladly. Which colors, and at what time do you open? | Blue and white, at 11
barber | i Boy's haircut | Hi, can I bring three boys this week? | Sure. Is afternoon good, and do they come together? | Yes, all three together | Good, I have one after the other for you.
bathrooms | o Tub out, shower in | Hi, our tub leaks into the kitchen. Can you make it a shower? | We can. Which floor is it on, and what's the address? | Second floor. 14 Maple Lane | We come and look. You get a text with the day and the hour.
home-builder | o Walk the lot | Hi, we bought a lot. What does a house with five bedrooms cost? | Let's walk it together. Where is it, and do you have a plan already? | On Cedar Lane, next to number 22. No plan yet
kitchens | o Come and measure | Hi, we want a new kitchen before Pesach. Is there time? | There is, if we measure this month. How long is the kitchen, and what's the address? | About fourteen feet. 22 Cedar Lane
knife-sharpening | o Butcher, a set of twelve, a week | Hi, my knives are always dull. Do you come to the store? | Every week. How many knives, and where are you? | Twelve. 14 Main Street, in the back
ladies-clothing | s Dress for a simcha | Hi, do you have the navy dress in a 14? | We do. Should I put it away, and when is the simcha? | Yes please, it's next week
mens-clothing | s Suit, two pants | Hi, do you have a black suit in a 40 long? | We do. When do you need it, and are the pants for you to shorten or for us? | Next week. You do it, please
shoe-store | s Everyday shoes | Hi, do you have black shoes in a 13 wide? | We do. Do you come to try them, or should I put them away? | Put them away, I come tomorrow
bikes | s Tune-up, everything tight | Hi, the brakes on my son's bike don't hold any more | We fix that. When can you bring it, and does it need anything else? | Today. The bell too, please | Good. It's ready tomorrow, and the bill comes to your phone.
blinds | o Measure at your house | Hi, we need shades for the whole new house | Gladly. How many windows, and what's the address? | Fourteen. 22 Cedar Lane | We come and measure. You get a text with the day and the hour.
bounce-houses | o Castle, all day | Hi, do you have a castle for Sunday? Twenty children | We do. How old are they, and is it grass or a driveway? | From 4 to 9, on grass
building-supplies | o Sheetrock, 50 boards, delivered | Hi, I need 50 boards on the job by Sunday | Gladly. Which thickness, and which floor? | Half inch, second floor | They'll be there. You get a text when the truck leaves.
business-loans | c Our fee on $40,000 | Hi, I need 40,000 for a second oven. Can you get that? | We can try. How long is the business open, and what comes in a month? | Six years, about 85,000 a month | Good. We need three bank statements, and you hear from us today.
cameras-alarms | o A set of four cameras | Hi, I want to see my store from home | Gladly. How many doors are there, and what's the address? | Two doors and a storage room. 14 Main Street
car-leasing | c Eight-seat minivan | Hi, our lease is over in February. We need eight seats | Gladly. How many miles a year, and is there a color you don't want? | About 12,000. Anything but white | Good. You have three offers today.
car-rental | s Minivan, one day | Hi, do you have a minivan for Sunday? | We do. From when to when, and do you need a child seat? | From 9 to 9, and two seats
car-service | o Ride to JFK | Hi, I need a car to JFK on Sunday morning | Gladly. When is the flight, and how many suitcases? | Before lunch, five suitcases
car-wash | s Full detail, minivan | Hi, can you make our minivan look new again? | We can. Today, or do you need it before a day? | Before Sunday | Good. Bring it today, and it's ready tonight. The bill comes to your phone.
card-processing | c Read your statement | Hi, I pay over $900 a month in card fees. Is that normal? | Let's see. Can you send the last statement, and how many machines do you have? | Here it is. Two machines | Thank you. We read it today and show you what you'd save.
catering | c Office lunch, 25 people | Hi, can you do lunch for our office on Tuesday? | Gladly. For how many, and at what time? | 25 people, at 12:30 | Good. You have the menu and the price today.
childrens-clothing | s Weekday outfit | Hi, do you have the blue sweater in size 6? | We do. Do you pick it up, or should we send it? | Send it, please. And one in size 8
chimney-vents | o Dryer vent | Hi, our dryer gets very hot. Is that the vent? | Most of the time it is. Which floor is it on, and what's the address? | In the basement. 14 Maple Lane
closets-cabinets | o Measure and draw | Hi, we need a closet for four girls | Gladly. How wide is the wall, and what's the address? | About nine feet. 22 Cedar Lane | We come and draw it. You get a text with the day and the hour.
countertops | o Template at your house | Hi, the kitchen cabinets are in. When can you come for the top? | Gladly. Is the sink there already, and what's the address? | Yes, it's in the garage. 22 Cedar Lane
courier | o Envelope, same day | Hi, I have papers that have to be in the city by 3 | We can do that. Where do we pick up, and who signs there? | 14 Main Street. The front desk signs | The driver is on the way. You get a text when they're there.
day-camp | i Come and see it | Hi, what does camp cost for three kids? | You have the prices in a minute. How old are they, and do they need the bus? | 5, 7 and 10. Yes, from Airmont | Good. Come and see it, I have a time for you.
day-care | i Come and see the rooms | Hi, do you have a place for a one year old? | We do. Which days do you need, and from when? | Sunday to Thursday, from February | Good. Come and see the rooms, I have a time for you.
nursery-school | i Come and see the rooms | Hi, do you have a place for a boy, three and a half? | We do, in the threes. From when, and mornings or until 3? | Mornings, from January | Good. Come and see the rooms, I have a time for you.
dog-grooming | o Small dog, wash and cut | Hi, can you wash and cut our dog this week? | Gladly. How big is he, and does he like water? | Small, and not at all
driving-school | o One lesson | Hi, I want to start driving lessons | Lovely. Do you have your permit, and where should we pick you up? | Yes, since last week. 14 Maple Lane
dry-cleaner | s Suit, two pieces | Hi, can I have a suit back by Sunday? | You can. Do you bring it, or should we pick it up? | Pick it up, please. 14 Maple Lane
drywall-insulation | o Ceiling after a leak | Hi, we had a leak and a piece of the ceiling is down | Is it dry now, and how big is the spot? | Dry. About four feet
embroidery | s 24 polo shirts with a logo | Hi, we need 24 shirts with our logo | Gladly. Which sizes, and can you send the logo? | Mostly large. Here it is | Good. You get a picture before we start, and the bill comes to your phone.
energy-broker | c Compare prices, electric or gas | Hi, I got a letter that our electric contract ends | Good that you write. Can you send the letter and the last bill? | Here they are | Thank you. We compare it today, and you hear from us.
engraving | s Silver cup with a name | Hi, can you put a name on a silver cup? | Gladly. Which name, and when do you need it? | "Shimon", by Sunday
event-planner | i First coffee | Hi, we have a hall and nothing else. Can you help? | Gladly. When is it, and for how many? | In March, about 300 | Good. Let's sit down, I have a time for you.
excavation | o Walk the lot | Hi, I need a foundation dug for a new house | Gladly. What's the address, and do you have the plans? | 22 Cedar Lane. The plans are ready | We come and walk the lot. You get a text with the day and the hour.
fences | o Measure and walk the line | Hi, how much is a white fence around the yard? | It goes by the foot. How long is it about, and do you need a gate? | About 100 feet, and one gate | We come and measure. You get a text with the day and the hour.
flooring | o Sanding, one room | Hi, there's wood under our carpet. Can you make it nice again? | Most of the time, yes. How many rooms, and what's the address? | One big room. 14 Maple Lane
flowers | s Vase for the table | Hi, can you bring flowers to my mother today? | Gladly. What's the address, and what should stand on the card? | 14 Maple Lane. "Thank you for everything"
food-distributor | s Eggs, case of 15 dozen | Hi, can I add three cases of eggs to tomorrow's order? | Sure. Is anything else short? | One pizza cheese too | It's on the truck. The bill comes to your phone.
framing | s Frame with glass | Hi, can you frame a picture of my grandparents? | Gladly. How big is it, and do you like wood or black? | Like a sheet of paper. Wood, please
furniture | s Bedroom set, two beds | Hi, is the bedroom set from your window still there? | It is. When do you need it, and should we take the old beds along? | Next week. Yes, please | Good. The bill comes to your phone, and the truck comes on your day.
garage-doors | o A broken spring | Hi, my garage door doesn't open, and the car is inside | We're on it. Did you hear a bang, and what's the address? | Yes, last night. 14 Maple Lane | That's the spring. You get a text with the hour.
glass-mirrors | o Come and measure | Hi, how much is a glass door for the shower? | It goes by the size. Is the tile up already, and what's the address? | Yes, since Monday. 22 Cedar Lane | We come and measure. You get a text with the day and the hour.
gown-rental | i Come and try | Hi, we need gowns for a mother and four sisters | Lovely. When is it, and do you want one color? | In February, all in blue | Good. Come and try, I have a time for all of you.
grant-writer | c List of grants that fit | Hi, is there a grant for a new playground? | There may be. Who is it for, and what does it cost? | A school with 200 children, about 60,000 | Good. You have a list of what fits today.
grocery | s Weekly order for a family | Hi, here's my list. Can you bring it today? | Gladly. What if something isn't there, should we take the closest thing? | Yes, but not the milk
handyman | o Put together a bed or closet | Hi, I bought a closet and it came in six boxes | We put it together. Which floor, and what's the address? | Second floor. 14 Maple Lane
hardware-store | s Special order, small part | Hi, do you have this part? I don't know what it's called | We know it. Do you need one, and when? | Two, by Sunday
home-care | c Four-hour visit | Hi, my father needs somebody in the morning | Gladly. Which days, and what should the aide help with? | Sunday to Thursday. Breakfast and a walk | Good. You hear today who can come.
interior-design | o First look | Hi, our living room still looks empty | We'd love to see it. How big is it, and what has to stay? | Fifteen by twenty. Only the bookcase stays
ironwork | o Measure and a sketch | Hi, I need a railing for the porch | Gladly. How many steps, and what's the address? | Five steps. 22 Cedar Lane | We come and measure. You get a text with the day and the hour.
it-support | o One hour, from here | Hi, nobody here can print since this morning | We're on it. How many computers is it, and did anything change? | All eleven. We got a new router | That's it. You get a text with the hour.
jewelry | s Ring sizing | Hi, can you make a ring smaller? | We can. Do you know the size, and when do you need it? | From 7 to 6, by Sunday
judaica-books | s Leather siddur with a name | Hi, I need a siddur with a name on it | Gladly. Which name, and which color? | "Rivka", in white | Good. It's ready tomorrow, and the bill comes to your phone.
junk-dumpsters | o 20 yards, one week | Hi, I need a dumpster for a bathroom and a basement | Take the 20 yards. Where should it stand, and from when? | In the driveway, from Monday
landscaping-snow | o Driveway, plowed | Hi, do you still take driveways for the winter? | We do. How many cars fit on it, and are there steps? | Four cars, and six steps
lighting | s Three pendants over an island | Hi, do you have those three lamps over the island from your window? | We do. Black or brass, and how high is the ceiling? | Brass, nine feet
locksmith | o Open a locked door | Hi, I locked myself out | We're coming. What's the address, and is it the front door? | 14 Maple Lane. Yes, the front | Somebody is on the way. You get a text with the name.
medical-billing | c Old unpaid claims, up to 200 | Hi, we have a drawer full of claims nobody paid | We'll take care of it. About how many, and how old are they? | Around 150, from this year | Good. You hear today how we start.
medical-supplies | o Hospital bed, a month | Hi, I need a bed for my mother, she comes home Sunday | Gladly. Which floor, and is somebody home in the morning? | First floor. I'm there from 9
moving | c Two-bedroom apartment | Hi, we're moving at the end of January | Good that you write early. From where to where, and which floors? | From Monsey to Airmont, second floor to first | Good. You have the price today.
music-lessons | i Trial lesson | Hi, my son wants to learn piano | Lovely. How old is he, and do you have one at home? | He's eight. Yes, an old one
music | c One-man band | Hi, are you free on the second Sunday in March? | We are. Which hall, and for how many hours? | The small one in Airmont, three hours | Good. You have the price today.
office-coffee | s Coffee beans, five pounds | Hi, we're out of coffee. Can you bring some today? | Gladly. The same beans, and how are you with cups? | The same. And cups, please | It's on the truck. The bill comes to your phone.
optical | i Glasses for a child | Hi, my son broke his glasses | Come right in. Do you want the same frame, and when can you come? | Something stronger. In the morning
painting | o One room, two coats | Hi, how much is it to paint one room? | It goes by the size. How big is it, and which color is on it now? | Twelve by fourteen, dark blue
paper-goods | s Plates, nine inch, a case | Hi, can I get twenty cases of plates for the store? | Sure. The nine inch, and when should they come? | Yes, by Tuesday | They're on the truck. The bill comes to your phone.
party-rental | o Fifty chairs, seven round tables | Hi, we need chairs and tables for fifty people on Sunday | Gladly. Inside or in the yard, and are there steps? | Inside, four steps
paving | o Come and measure | Hi, how much is a new driveway? | It goes by the size. For how many cars, and what's on it now? | Two cars, old asphalt | We come and measure. You get a text with the day and the hour.
payroll-company | c Weekly payroll, up to 10 people | Hi, I just hired my first two workers. What do I have to do now? | We do it for you. When do they start, and do they get paid by the hour? | Sunday, by the hour | Good. You get the list of what we need today.
permits | c Permit for a home | Hi, do I need a permit for a deck? | Most of the time, yes. Which town, and how big is it? | Airmont, twelve by twenty | Good. We check it with the town, and you hear from us today.
pharmacy | c Move everything over to us | Hi, can you move everything over from my old pharmacy? | Gladly. For how many people, and what's the best number for you? | For the six of us. This number | Good. We call them today, and you don't have to do anything.
phone-computer-repair | s New screen for a phone | Hi, my screen is broken. How long does it take? | About an hour. Which phone is it, and when can you come? | A black one, two years old. In half an hour
photographer | c Bar mitzvah, shul and hall | Hi, are you free the first Sunday in June? | I am. What is it, and from when to when? | A bar mitzvah, from 5 to 11 | Lovely. You have the price and pictures today.
piano-tuner | o Tuning | Hi, our piano sounds a little sad | We make it happy again. When was it tuned, and what's the address? | Four years ago. 14 Maple Lane
platters | s Fruit platter, big | Hi, can you send a platter to my sister today? | Gladly. For how many people, and what should stand on the card? | About fifteen. "Mazel tov!"
pools | o Weekly cleaning, a month | Hi, we bought a house with a pool. Can you take care of it? | Gladly. How big is it, and is it covered now? | Twenty by forty. Yes, covered
print-shop | s Box of 500 flyers | Hi, I need 500 flyers by Monday | Gladly. Do you have the file, and on one side or two? | Here it is. Two sides | Good. You get a picture first, and the bill comes to your phone.
public-adjuster | o Come and look | Hi, a pipe broke and the insurance offers us very little | Don't sign yet. When was it, and what got wet? | Last week. The kitchen and the basement | We come and look. You get a text with the day and the hour.
recruiting | c Front desk or assistant | Hi, we need somebody for the front desk | Gladly. Which hours, and what do you pay? | 9 to 5, about 22 an hour | Good. You have three names this week.
roofing | o Leak repair | Hi, it drips in the attic when it rains | We come and look. Where is the spot, and how old is the roof? | Next to the chimney. About twenty years
school-buses | o Bus for a trip, five hours | Hi, we need a bus for a class trip on Tuesday | Gladly. How many children, and from when to when? | 44, from 9 to 2
self-storage | s Ten by ten | Hi, do you have room for two couches and twenty boxes? | Take a ten by ten. From when, and do you need a lock? | From Sunday. Yes, please
sewing-machines | s Tune-up and cleaning | Hi, my machine skips every third stitch | We fix that. Which one is it, and can you bring it? | An old one, from my grandmother. Today
shipping-abroad | s Box by air, up to 50 pounds | Hi, how much are three boxes to London? | It goes by the weight. How heavy are they, and is there a hurry? | About forty pounds each. No hurry
shoe-repair | s Heel repair | Hi, can you fix a heel by Sunday? | We can. One or both, and which color? | Both, black
signs | c Storefront sign | Hi, how much is a sign for my store? | It goes by the size. How wide is the front, and do you have a logo? | Eighteen feet. Yes, here it is | Good. You have a drawing with the price today.
sofer | s Mezuzah, 12 centimeters | Hi, we moved into a new house. How much are mezuzos? | Mazel tov! How many doors, and do you need cases? | Fourteen. Yes, cases too
software-company | c Program for one office | Hi, we do everything in one sheet with 14,000 lines | We can turn that into a program. How many people work in it, and what goes wrong? | Six, and everybody overwrites everybody | Good. You hear from us today.
solar | o Look at the roof and the electric bill | Hi, is solar worth it for our house? | Let's see. What do you pay a month, and how old is the roof? | About 380. The roof is new | We come and look. You get a text with the day and the hour.
sprinklers | o Fix heads and leaks | Hi, one of our sprinklers waters the street | We fix that. Is it only one, and what's the address? | Two, I think. 14 Maple Lane
swim-lessons | i First look, which group | Hi, my daughter is seven and a little scared of water | We go slow. Was she ever in a pool, and which days are good? | Once. Mondays | Good. We look together which group fits, I have a time for you.
tailor | s Hem or sleeves | Hi, can you shorten three pairs of pants? | Sure. When do you need them, and can you come in once? | By Sunday. I can come today
title-company | c Title for a house | Hi, we're buying a house and need title | Mazel tov! What's the address, and when do you close? | 22 Cedar Lane, the end of January | Good. We order the search today, and you hear from us.
tool-rental | s Jackhammer, one day | Hi, I have to break up a concrete floor | Take the jackhammer. For which day, and should we bring it? | Sunday. Yes, please
towing | o Flatbed | Hi, my car died on Route 59 | We're coming. Which car is it, and are you off the road? | A gray minivan. Yes, at the gas station | The truck is on the way. You get a text with the driver's name.
toys | s Birthday present, wrapped | Hi, I need a present for a boy of 7 | Gladly. How much should it be, and does he like to build? | Around 35. Yes, all day
translator-notary | s One page, signed and stamped | Hi, I need a birth certificate in English | Gladly. Which language is it in, and when do you need it? | Hebrew, by Tuesday
trees | o Come and look up | Hi, a big branch hangs over our roof | We come and look. How high is it, and can a truck get into the yard? | Very high. Yes, from the side
trucking | o One pallet, local | Hi, I have two pallets that have to be in Brooklyn tomorrow | We can do that. How heavy are they, and is there a dock? | 900 pounds each. A dock here, none there
tutoring | i First talk, short test | Hi, my son needs help with math | Gladly. Which grade is he in, and which days are good? | Seventh. Mondays | Good. We start with a short test, I have a time for you.
upholstery | c Dining chair seat | Hi, can you redo eight dining chairs? | Gladly. Only the seats, and can you send a picture? | Only the seats. Here it is | Good. You have the price and three fabrics today.
used-cars | s Deposit to hold a car | Hi, is the black SUV still there? | It is. Do you want to drive it, and do you have a car to give us? | Yes, today. And yes, an old one
vacation-rentals | s House with a pool, a week | Hi, do you have a house for ten people, the last week of January? | We do. Do you need a crib, and is upstate good? | Two cribs. Yes
videographer | c Bar mitzvah film | Hi, are you free the first Sunday in June? | I am. What is it, and does family far away want to watch live? | A bar mitzvah. Yes, my mother in London | Lovely. You have the price today.
virtual-assistants | c One week, to try | Hi, I need somebody for my emails and the phone | Gladly. From when to when, and in which language? | 9 to 2, English | Good. You get to know somebody tomorrow.
water-damage | o Pump out and dry a basement | Hi, there's water in our basement | We're coming. How deep is it, and is the electric on down there? | Two inches. I turned it off | Good. Stay upstairs, you get a text when we're on the way.
web-design | c Website, five pages | Hi, I need a website for my store | Gladly. Do you have a logo and pictures, and what should people do there? | A logo, yes. Order and call | Good. You have two examples and the price today.
windows-doors | o Measure the whole house | Hi, it pulls through all our windows | We know that one. How many are there, and what's the address? | Fourteen. 22 Cedar Lane | We come and measure. You get a text with the day and the hour.
`.trim().split('\n').map((l) => { const i = l.indexOf(' | '); return [`own-${l.slice(0, i)}`, l.slice(i + 3)]; }));
const LAST: Record<string, string> = { o: 'Good. You get a text with the day and the hour.', i: 'Good, I have a time for you.', c: 'Good. You hear from us today.', s: 'Good. The bill comes to your phone.' };
/** The talk of this trade, `>` in front of what the customer writes, like message.talk wants it. */
export function askedOf(key: string): { way: 'o' | 'i' | 'c' | 's'; what: string; lines: string[] } | undefined {
  const [head, a, b, c, d] = ASKED[key]?.split(' | ') ?? []; return head && c ? { way: head[0] as 'o', what: head.slice(2), lines: [`> ${a}`, b, `> ${c}`, d ?? LAST[head[0]]] } : undefined;
}
