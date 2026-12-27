/**
 * What a customer of each trade really writes, and how it goes there. One line a trade: the way | which of his goods it is | what the customer writes | who does it (by the job) | what to call it, when his goods' name isn't enough.
 * The price is always the one in his own Kleegr, so the question and the bill fit. `{2}` is a working day from now. The ways: ways.ts. `node scripts/see-cases.mjs` reads them all.
 */
export type Way = 'visit' | 'day' | 'rent' | 'shop' | 'make' | 'ride' | 'offer';
export interface Ask { way: Way; goods?: RegExp; text: string; by?: RegExp; what?: string; when?: string }

const T = `
home-services: visit | no heat | We have no heat, it's 58 in here and the baby is up
electricians: visit | no power | Half the house is dark. Can somebody come today?
solo-contractor: visit | faucet | Hi, our kitchen faucet drips all night. Can you put in a new one?
bathrooms: visit | tub out | Hi, our tub leaks into the kitchen. Can you make it a shower?
kitchens: visit | come and measure | Hi, our kitchen is from the seventies. Can somebody come and measure?
home-builder: visit | walk the lot | Hi, we bought a lot on Cedar Lane. What does a house with five bedrooms cost?
knife-sharpening: visit | set of twelve | Hi, I have a butcher store and my knives are always dull. Do you come?
ladies-clothing: shop | simcha | Hi, do you have the navy dress in a 14? The simcha is {1} | seamstress | Navy dress, size 14
mens-clothing: shop | two pants | Hi, do you have a black suit in a 40 long? I need it {2} | tailor | Black suit, 40 long
shoe-store: shop | everyday shoes | Hi, do you have black shoes in a 13 wide? | stock | Black shoes, 13 wide
appliance-repair: visit | washer or dryer | Hi, our dryer runs and runs, and the towels stay wet. Can somebody come?
blinds: visit | roller shade | Hi, I need a shade for the kitchen window. Can you measure it and put it up?
cameras-alarms: visit | four cameras | Hi, I need four cameras in my store. Can you put them up this week? | . | Four cameras for a store
carpet-cleaning: visit | stairs | Hi, how much is it for the stairs? I'm embarrassed to send the picture | | Carpet on the stairs
chimney-vents: visit | ^dryer vent$ | Hi, our dryer takes three hours for one load. Can you clean the vent?
drywall-insulation: visit | ceiling after | Hi, we had a leak, and now there's a hole in the ceiling. Do you fix that?
garage-doors: visit | broken spring | Hi, our garage door doesn't open any more, and the car is inside | | New spring for the garage door
handyman: visit | put together | Hi, I bought a closet, and it came in six boxes. Can you come? | | Put a closet together
home-inspector: visit | one-family | Hi, we want to buy a house. Can you look at it this week? | | Look at a one-family house
house-cleaning: visit | deep cleaning | Hi, can somebody clean the whole house on {1}? | | Clean the whole house
junk-dumpsters: visit | 10 yards | Hi, can I have a small dumpster from {1}, for a week? | | Dumpster, 10 yards
landscaping-snow: visit | driveway, plowed | Hi, can you plow our driveway? I can't find my car | | Plow the driveway
locksmith: visit | open a locked | Hi, we're locked out, and the key is inside
pest-control: visit | mice | Hi, I think we have mice in the kitchen. Can somebody come? | | Mice in the kitchen
piano-tuner: visit | ^tuning$ | Hi, our piano sounds terrible. Can you come? | | Tune the piano
pools: visit | pool opening | Hi, can you open our pool for the summer? | | Open the pool
solar: visit | electric car | Hi, we bought an electric car. Can you put in the plug for it?
sprinklers: visit | fix heads | Hi, one sprinkler waters the street and not the lawn. Can you come? | | Fix the sprinklers
towing: visit | winch | Hi, my car slid off the driveway into the snow. Can you pull it out? | | Pull a car out of the snow
trees: visit | cutting back | Hi, a big branch hangs over our roof. Can you cut it back? | | Cut back the branches
water-damage: visit | pump out | Hi, there's water in our basement. Can somebody come right away? | | Pump out the basement
painting: visit | one room | Hi, we need one room painted before {4}. Can you do it?

catering: day | bar mitzvah | Hi, how much is a bar mitzvah for 120 people? It's on a Sunday evening | | Bar mitzvah, 120 people
event-venue: day | main hall | Hi, they got engaged tonight! Is the main hall free on a Sunday in the spring? | set-up | Main hall, one evening
restaurant: day | front room | Hi, do you have a room for 45 people on Sunday? My parents are 40 years married | floor|parties | Front room, one evening
event-planner: day | only the day | Hi, we have a hall and nothing else. Can you run the day for us? | runs the day | Run the whole day
balloons-booths: day | balloon arch | Hi, are you free on Sunday? We need a balloon arch at the door
music: day | one-man band | Hi, how much is a one-man band for three hours? It's a small hall, on a Sunday
photographer: day | bar mitzvah | Hi, are you free on a Sunday evening in June? It's a bar mitzvah | photographer | Pictures at a bar mitzvah
videographer: day | bar mitzvah | Hi, are you free on a Sunday evening in June? It's a bar mitzvah | camera | Film of a bar mitzvah
moving: day | two-bedroom | Hi, we're moving on Sunday. Two bedrooms. How much is it? | truck | Move a two-bedroom apartment
party-rental: rent | fifty chairs | Hi, do you have 50 chairs and round tables for Sunday? | | Fifty chairs and round tables
bounce-houses: rent | castle, all day | Hi, is the castle free on Sunday, all day? | | Castle, all day
gown-rental: rent | sister's gown | Hi, do you have a gown for a sister, for a Sunday in June? | seamstress|fitting
car-rental: rent | minivan, one day | Hi, do you have a minivan for Sunday, one day?
tool-rental: rent | floor sander | Hi, do you have a floor sander for Sunday, one day? | yard|truck
self-storage: rent | ten by ten | Hi, do you have a ten by ten from Sunday on? | yard | Ten by ten, a month
vacation-rentals: rent | house with a pool | Hi, is the house with the pool still free, the first week of July? | cleaning | House with a pool, one week | The first week of July

store: shop | item 1057 | Hi, do you still have the one from the picture? I can come {1} | back room | Item 1057
service-company: visit | regular job | Hi, somebody told me about you. Can you help us this week? | does the jobs | A regular job
retail: shop | pleated dress | Do you have the pleated dress in a 9? In navy, for Sunday | stock | Pleated dress, size 9
childrens-clothing: shop | dress for | Hi, do you have the navy dress in a size 7? | stock | Navy dress, size 7
bikes: shop | kids' bike | Hi, do you have a 20 inch bike for a boy of eight? | bike | Kids' bike, 20 inch
furniture: shop | dining table | Hi, do you have the dining table with ten chairs? How fast can we have it? | warehouse | Dining table, ten chairs
grocery: make | fruit platter | Hi, can I have a large fruit platter for {4}? | pick | Large fruit platter
hardware-store: shop | mixed paint | Hi, I need one more gallon of the gray that I had last time | paint | One gallon of paint
judaica-books: shop | siddurim for a class | Hi, do you have 25 of the same book for a class? | order | Books for a class
lighting: shop | three pendants | Hi, do you have three lights that hang over a kitchen island? | stock | Three lights for an island
pharmacy: shop | first aid | Hi, we're a school and need first aid boxes. Do you have them? | pack | First aid boxes for a school
sofer: shop | mezuzah, 12 | Hi, do you have a mezuzah, 12 centimeters? | . | Mezuzah, 12 centimeters
toys: shop | wooden kitchen | Hi, do you have the wooden kitchen with the pots? | wrap
used-cars: make | family minivan | Hi, I want to take the gray minivan. Can it be ready by {4}? | ready | Gray minivan, washed, with plates
online: shop | item 1057 | Hi, is the one from the picture still there? It has to be here by {4} | pack | Item 1057
e-commerce: shop | soap, three | Hi, do you have the three kinds of soap, wrapped as a present? | pack | Three kinds of soap

auto-repair: make | front brakes | I dropped my key in your box. It shakes when I brake | brake | Front brakes
bakery: make | two-layer | Hi, can you make a cake for 20 people for {4}, with a digger on it? | decorat | Two-layer cake with a digger
car-wash: make | full detail, minivan | Hi, how much is it to make a minivan with five kids look new again? | detail | Clean a minivan, inside and out
dry-cleaner: make | forty table | Hi, I have forty tablecloths from a hall. Can I have them back by {4}? | press | Forty tablecloths
embroidery: make | 24 polo | Hi, can you put our logo on 24 polo shirts? | machine | 24 polo shirts with a logo
engraving: make | silver cup | Hi, can you put a name on a silver cup by {4}? | machine | Silver cup with a name
flowers: make | vase | Hi, can I have a vase for the table, for {4}? Something white | flower | Flowers in a vase
framing: make | frame with glass | Hi, can you frame a picture for me by {4}? | saw | Frame with glass
jewelry: make | ring sizing | Hi, can you make a ring one size bigger by {4}? | bench | Make a ring bigger
optical: make | glasses for a child | Hi, do you have frames that a six year old can't break? | bench | Glasses for a child
phone-computer-repair: make | new screen for a phone | Hi, my phone fell down the stairs. Can you fix the screen? | phone | New screen for a phone
platters: make | fruit platter | Hi, can I have a big fruit platter for {4}? | fill | Big fruit platter
print-shop: make | 500 flyers | Hi, I need 500 flyers by {4}. Is that possible? | press | 500 flyers
sewing-machines: make | tune-up | Hi, my sewing machine makes a terrible noise. Can you look at it? | repair | Tune up a sewing machine
shoe-repair: make | new soles | Hi, can you put new soles and heels on my shoes by {4}? | bench | New soles and heels
signs: make | storefront | Hi, how much is a sign for a store? It should be big | cutting | Sign for a store
tailor: make | suit, sides | Hi, can you make a suit a little smaller by {4}? | machine | Make a suit smaller
translator-notary: make | birth certificate | Hi, can you translate a birth certificate by {4}? Both sides | translator | Translate a birth certificate
upholstery: make | armchair | Hi, can you make my old armchair new again? | workshop | New cover for an armchair

ambulette: ride | there and back, in town | Hi, can you pick my mother up on {1} at 10, and bring her home again? | van | There and back, in town
car-service: ride | jfk | Hi, can you take us to JFK on {1}? We're six, with a lot of bags | driver | Ride to JFK
courier: ride | box, same | Hi, can this box be in Brooklyn today? | driver | Box to Brooklyn
shipping-abroad: ride | box by air | Hi, how much is it to send a box by air? About 40 pounds | warehouse | Box by air
school-buses: ride | bus for a trip | Hi, do you have a bus for a trip on {2}? We're 45 children | driver | Bus for a trip
trucking: ride | six pallets | Hi, what does it cost, six pallets to Chicago? | driver | Six pallets to Chicago

architect: offer | addition | Hi, we want two more rooms on top of the house. Can you draw it? | measure | Drawings for two more rooms
car-leasing: offer | eight-seat | Hi, do you have an eight-seat minivan for less than 600 a month? | bank | Eight-seat minivan, a month
card-processing: offer | counter machine | Hi, I need a card machine for my store. How fast can I have it? | seller | Card machine for a store
coaching: offer | 12 sessions | Hi, I need help with my business. How does it start? | coach | 12 sessions
countertops: offer | quartz | Hi, how much is a white kitchen top? L shape, with a big sink | template | White kitchen top
energy-broker: offer | check a year | Hi, can you look at our electric bills? Something is wrong there | sees|seller | Check a year of electric bills
excavation: offer | trench | Hi, we need a trench for a water line, about 60 feet. Can you come and see? | machine | Trench for a water line
fences: offer | white vinyl | Hi, the dog is at the neighbor's again. How much is a white fence, 100 feet? | digs | White fence, 100 feet
fulfillment: offer | up to 1,000 | Hi, we have about 900 orders a month. Can you pack and ship them for us? | dock | Pack and ship 1,000 orders
glass-mirrors: offer | shower door | Hi, how much is a glass door for a shower, without all the metal? | measure | Glass door for a shower
ironwork: offer | porch | Hi, can you make us a railing for the porch? About ten feet | puts | Railing for the porch
it-support: offer | five computers | Hi, our computer person left. Can you take care of five computers? | offices | Five computers, a month
marketing-agency: offer | small month | Hi, we need somebody for our ads and posts. How does it work with you? | . | Six pieces a month
paving: offer | new driveway | Hi, how much is a new driveway for two cars? | digs | New driveway for two cars
real-estate: offer | no price | Hi, we want to sell our house. What do you do for it? | agent | Sell a house
recruiting: offer | front desk | Hi, we need somebody for the front desk. Can you find us someone? | compan | Find somebody for the front desk
software-company: offer | two programs | Hi, can you make our two programs talk to each other? | build | Connect two programs
travel-agency: offer | family week | Hi, we'd like to go away for a week in the winter, with the children. What do you have? | famil | Family week in the winter
virtual-assistants: offer | answers the phone | Hi, can they really answer the phone like somebody in my office? | hours | Somebody who answers the phone
medical-billing: offer | one doctor | Hi, our insurance payments come in late. Can you take over the billing? | claims | Billing for one doctor, a month
web-design: offer | website, five | Hi, how much is a website? Nothing fancy, just something nice | design | Website, five pages
windows-doors: offer | ten windows | Hi, how much are ten new windows, put in? | measure | Ten new windows
`;
export const ASKS: Record<string, Ask> = Object.fromEntries(T.split('\n').filter((l) => /^[\w-]+: /.test(l)).map((l) => {
  const [, key, rest] = l.match(/^([\w-]+): (.*)$/)!, [way, goods, text, by, what, when] = rest.split(/\s\|(?=\s)/).map((x) => x.trim());
  return [key, { way: way as Way, goods: goods ? new RegExp(goods, 'i') : undefined, text, by: by ? new RegExp(by, 'i') : undefined, what: what || undefined, when: when || undefined }];
}));
