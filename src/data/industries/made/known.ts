/**
 * Lane DATA. What people of a trade really sell, fix, make and do, for a business nobody prepared: a violin store has bows and strings, not "used violins, a small order" on every card.
 * One line for each: the words for it, and six things with their price, the everyday one first. The first three are his price list, all six come on the board. The AI writes better ones
 * while the talk goes on (made/pack.ts); these stand there in the first second, and all day when there's no AI. Whatever isn't here gets its words from `others`.
 */
import type { Said } from './thing';
import type { KindName } from './kinds';

export type Known = [string, number][];
type Line = [RegExp, string, KindName?];
const w = (s: string) => new RegExp(`\\b(?:${s})\\b`, 'i');

/** A business that's called after the place, and what one really gets there: nobody buys a gas station at the counter (Dec 27, real businesses). Asked before everything else, with how it works. */
const PLACES: Line[] = [
  [w('gas stations?|fuel stations?|truck stops?'), 'Fuel for six vans, a month 3400; Coffee and pastries for an office 45; Diesel for a school, six buses 2900; Inspection 37; Ice and drinks for a hall 120; Gas card for one driver, a month 280', 'shop'],
  [w('recycling(?: centers?| yards?| company)?|scrap(?: metal)?(?: yards?)?'), 'Container, brought and picked up 480; Cardboard every week, a month 190; Old metal, a truckload 620; Old fridges, six of them 140; Paper of ten years, shredded 340; Cables and copper, weighed 260', 'out'],
  [w('(?:boiler|heating|plumbing|furnace) parts'), 'Pump for a boiler 340; Thermostat 85; Ten radiators 1900; Valve, two inches 64; Order of a plumber, a month 780; Gaskets, a box 28', 'shop'],
  [w('(?:security )?guards?|security(?: company| service)?'), 'Guard, one evening 240; One guard, five days 1650; Building, day and night, a month 14800; Two guards for a wedding 520; Cameras watched from the office, a month 380; Guard for a Sunday 290', 'shifts'],
  [w('welding(?: shop)?|welders?'), 'Gate, fixed 180; Railing, ten feet 540; Stairs of steel, one floor 4200; Bed of a truck 780; We come to the site, half a day 480; Hitch for a trailer 240', 'order'],
  [w('credit(?: repair)?'), 'One report, read and explained 120; Three mistakes taken off 480; Half a year, start to end 1450; Letter to a bank 90; A couple, both reports 1900; Looked over again after a year 75', 'cases'],
  [w('tax relief|tax debts?'), 'Letter from the state, answered 380; Payment plan with the state 950; Five years that were never filed 3400; All the letters read 120; Small company, start to end 4800; Copies of old papers 45', 'cases'],
  [w('(?:debt )?collections?(?: agency)?'), 'One open bill, paid in the end 240; Letter that works 85; Twenty open bills of a store 1450; Every month, an office 640; A plan in six parts 160; Somebody who moved, found 120', 'cases'],
  [w('fire (?:extinguishers?|safety|protection)'), 'Eight of them, checked for the year 190; New one, on the wall 75; Whole school, 44 of them 980; Hood of a kitchen 380; Pipes of a building, tested 640; Paper for the town 45', 'out'],
  [w('sidewalks?|curbs?'), 'Sidewalk, one house 2400; Cracks, fixed 340; Whole corner, 90 feet 8900; Letter from the town, taken care of 1450; Curb, ten feet 680; Ramp at the corner 2200', 'out'],
  [w('(?:car |auto ?)parts|used parts|junk ?yards?'), 'Used door with the glass 180; Engine, 60,000 miles 1450; Four wheels 240; Mirror 45; Old car, picked up 350; Transmission 980', 'shop'],
  [w('(?:garbage|waste|trash)(?: company| pick ?up| removal| management)?'), 'Garbage of a building, a month 780; Container for a store, a month 240; School, five days a week 1650; One extra pickup 160; Cardboard apart, a month 120; New bins, ten 390', 'out'],
  [w('elevators?|escalators?'), 'Stuck between two floors, today 480; Looked after, a month 390; New motor 14500; Yearly test with the city 650; New doors, six floors 22800; New buttons and lights 3200', 'out'],
  [w('scaffold\\w*'), 'Scaffold, one side, a month 780; Lift, one day 290; Whole building, a month 2900; One more week 180; Put up by us 640; Net and lights around it 420', 'rent'],
  [w('asbestos(?: removal)?|lead (?:paint )?removal|abatement'), 'Basement pipes 3800; Floor tiles, one room 2400; Building, 12 apartments 46000; Test before the work 450; Air test after it 380; Boiler room 9200', 'out'],
  [w('(?:fuel|heating) oil|oil company|propane(?: tanks?)?'), 'Oil, 200 gallons 780; Every month, all winter 640; Tank of a building, 1,000 gallons 3700; Burner cleaned for the winter 190; Ran out at night 950; Propane for a hall, two tanks 240', 'out'],
  [w('stone ?yards?|stone supply|pavers?'), 'Slab for a kitchen 1450; Steps, five of them 1250; Pavers for a driveway, 12 pallets 5400; Cut to size, an hour 95; Wall stone, a pallet 480; Brought with a crane 380', 'shop'],
  [w('(?:physical |occupational |speech )?therapy(?: centers?| agency| office)?'), 'First visit, an hour 180; One visit 95; Ten visits 850; Visit at home 160; Every week, a month 380; Papers for a school 35', 'in'],
  [w('museums?|zoos?'), 'Family ticket 48; Class trip, 30 children 360; Group with a guide, 20 people 290; Birthday, two hours 380; Evening for an office 1450; Ticket for the year 120', 'in'],
  [w('indoor play\\w*|play (?:centers?|places?|spaces?)|playgrounds? indoors'), 'One child, two hours 18; Birthday, 20 children 480; Class trip, 30 children 290; Card for ten visits 140; Whole place for one evening 780; Pizza and drinks 95', 'in'],
  [w('senior centers?|adult day ?care'), 'A day with lunch 45; Every week, a month 160; Rides both ways, a week 60; Trip with the bus 35; Room for a birthday 180; Class on the computer 20', 'in'],
  [w('marinas?|boat docks?'), 'Place for a boat, the summer 3200; One day 60; Winter, out of the water 1450; Motor looked after 380; Washed and waxed 290; Fuel for a weekend 190', 'rent'],
  [w('vets?|veterinar\\w*|animal (?:hospital|clinic)'), 'Checkup, dog or cat 85; Shots for the year 140; Teeth cleaned 320; Today, without a time 160; Visit at a farm 240; Food, a big bag 58', 'in'],
  [w('(?:car |ev )?charging stations?|car chargers?'), 'Charger for a garage 1450; Looked after, a month 120; Six chargers for an office 14800; Card reader on it 480; New cable 290; Ground dug and closed 2600', 'out'],
  [w('atms?(?: machines?)?'), 'Machine, put in and filled 2400; Filled every week, a month 180; Two machines, one hall 4200; New screen 240; Moved to another store 320; Paper and service, a year 290', 'out'],
  [w('billboards?|outdoor ads?'), 'Board by the exit, two weeks 1100; Billboard, four weeks 1850; Two boards on one road 3400; Drawing for it 380; Whole year 19800; Lit at night, on top 240', 'cases'],
  [w('radio(?: stations?| shows?)?'), 'Thirty seconds, one week 480; Every morning, a month 1650; Talk of ten minutes 750; Recorded by us 180; Greeting before Yom Tov 220; Thanks at the end 290', 'cases'],
  [w('(?:blood |medical )?lab(?:s|orator(?:y|ies))?(?: tests?)?|blood tests?'), 'One person, this morning 45; We come to your home 95; Office of 20 people 900; Papers for a school 35; Every month, a residence 640; Copy for the doctor 10', 'in'],
  [w('cemeter(?:y|ies)'), 'Care for one place, a year 240; Stone cleaned and set straight 320; Care for a family, six places 980; Papers for a place 85; Flowers in spring 60; Road and gate, one section 4200', 'cases'],
  [w('dance studios?|dance'), 'First lesson, to try 25; Ten lessons 320; Group of twelve, a season 1450; Alone, one hour 60; Two sisters 95; Room for an afternoon 180', 'class'],
  [w('golf(?: courses?)?'), 'One morning 65; Ten mornings 540; Office day, 40 people 4200; Teacher, one hour 85; Cart 25; Whole season 1900', 'in'],
  [w('restaurant suppl(?:y|ies)|kitchen equipment|restaurant equipment'), 'Fridge with two doors 2850; Plates, 200 of them 780; Pots and pans, a new kitchen 1900; Trays and boxes, a month 420; Oven, six burners 3400; Steel table 340', 'shop'],
  [w('thrift(?: stores?)?|second ?hand'), 'Winter coats, three 60; Table and four chairs 140; Suits for a whole family 120; Dishes, a whole set 45; Stroller, like new 55; Books, a box 20', 'shop'],
  [w('winer(?:y|ies)|wines?'), 'Red, a case of twelve 264; Grape juice, a case 72; Order for a hall, 20 cases 4200; Gift box, two bottles 58; Four kinds, to try 35; Order for a store, a month 1900', 'shop'],
  [w('coffee roaster\\w*|coffee roasting|coffee beans'), 'Coffee, five pounds 78; An office, every month 140; Order for a store, 40 bags 520; Bags with your name 640; Grinder 290; Three kinds, to try 24', 'shop'],
  [w('optical|optician|eye ?(?:wear|glasses)|glasses'), 'Frame with lenses 285; Glasses for a child 145; Lenses for near and far 260; Sunglasses, made for your eyes 240; Contact lenses, three months 95; Two pairs, one family 390', 'shop'],
  [w('sporting goods|camping(?: gear)?|outdoor gear'), 'Bike for a boy 180; Tent for six 240; Shirts for a camp, 50 480; Scooter 78; Basketball stand 340; Sleeping bag 68', 'shop'],
  [w('housewares?|home goods|kitchenware'), 'Pots, a whole set 190; Towels, set of six 42; Everything for a new kitchen 640; Tablecloth, 12 feet 85; Gift for a couple, wrapped 95; Hot water urn 95', 'shop'],
  [w('hotels?|motels?|inns?|guest ?houses?'), 'Room, one night 145; Two rooms for a family 270; Twenty rooms for a wedding 2700; A week, with breakfast 920; Hall for one evening 1800; Crib and one more bed 25', 'rent'],
  [w('convenience|convenience stores?|mini ?markets?|corner stores?|bodegas?'), 'Coffee and pastries for an office 45; Drinks for a camp, 40 cases 460; Snacks for a school, a month 380; Ice, ten bags 35; Sandwiches for ten 95; Account of a building crew, a month 240', 'shop'],
  [w('garden centers?|plant nursery'), 'Evergreen, planted 135; Flowers, six trays 160; Topsoil, ten yards 580; Hedge, 40 feet 1450; Mower 420; Table with six chairs, outside 780', 'shop'],
  [w('farms?'), 'Vegetables for the week, a box 38; Eggs, 30 dozen 135; Order for a restaurant, a week 340; Class trip, 30 children 360; Pumpkins, a crate 90; Milk, ten gallons 65', 'shop'],
];
/** What the place is called, and nothing done with it: who repairs elevators or builds farms said something else. */
export const placeOf = (h: Said): Line | undefined => (/^(?:do|sell|buy|person)$/.test(h.verb) || (h.verb === 'fix' && /^credit$/i.test(h.thing)) || (h.verb === 'put in' && /^elevators?$/i.test(h.thing)) ? PLACES.find(([re]) => { const m = h.thing.match(re); return !!m && m[0].length > h.thing.length * 0.55; }) : undefined);

const SELL: Line[] = [
  [w('(?:kitchen )?cabinets?|vanit(?:y|ies)'), 'Kitchen, twelve cabinets 7800; Vanity for a bathroom 640; Closet, one wall 2900; 24 kitchens for a builder 142000; Doors and drawers only 2400; Sample door 45'],
  [w('windows?'), 'Window, made to size 390; Ten windows, one house 4100; Glass door to the yard 1850; Windows for 24 apartments 46000; New glass in the frame 160; Screens, six of them 210'],
  [w('electronics?|computers?|laptops?|cameras?(?= store)'), 'Camera with a lens 1250; Laptop 780; Speaker 180; Headphones 85; Printer 240; Five phones for an office 520'],
  [w('discount|variety|dollar'), 'Pan 16; Everything for a new kitchen 145; School things for one child 38; Prizes, 100 pieces 145; Folding chairs, ten 190; Towels, six 32'],
  [w('pets?|aquariums?'), 'Fish tank with a light 180; Dog food, a big bag 58; Bird with a cage 145; Filter 46; Bed for a dog 48; Food, brought every month 65'],
  [w('plastics?'), 'Bags, 10,000 1250; Boxes with lids, 500 780; Order for a brand, 20,000 pieces 5400; Samples 40; Rolls of wrap, a pallet 960; Mold for a new piece 3400'],
  [w('concrete|cement'), 'Concrete, one truck 1650; Sidewalk, half a truck 890; Foundation, eight trucks 12800; Blocks, a pallet 340; Pump for the day 980; Sunday morning, on top 250'],
  [w('asphalt|blacktop'), 'Asphalt, a truckload 1450; Cold mix, ten bags 160; Parking lot, 90 tons 8600; Brought by seven in the morning 240; School yard, 40 tons 3900; Stone under it, a load 620'],
  [w('(?:box |tow |semi |dump )?trucks'), 'Box truck, used 26500; Truck with a lift gate 38900; Three trucks, one company 92000; Looked over before you buy 180; Tow truck 64000; Old one, we buy it 8500'],
  [w('phone (?:numbers?|lines?|systems?)|voip(?: lines?)?'), 'New number, a month 15; Phones for an office, a month 190; Ten lines, a month 240; Old number moved over 25; Desk phone 95; Menu that answers the calls 60'],
  [w('hearing aids?'), 'Hearing aid, one side 1400; Hearing aids, both sides 2700; Small one that nobody sees 3400; Batteries for a year 60; New tube, cleaned 35; Telephone that rings loud 120'],
  [w('diamonds?|gemstones?|pearls?'), 'Diamond, half a carat 1400; Diamond, one carat 4800; Pair for earrings 2600; Papers with it 120; Ring, made around it 1900; Old one, we buy it 900'],
  [w('plastic bags?|bags'), 'Bags, 1,000 with a logo 180; Bags, 10,000 1250; Small ones for a bakery, a case 58; Paper bags with handles, 500 140; Samples, five sizes 20; New drawing for the print 95'],
  [w('pizzas?|burgers|falafel|bagels?'), 'Two pies and a salad 48; Party, ten pies 190; Pies for a school, 40 620; Fries and drinks 28; Office lunch, every week 240; Pie with everything 26'],
  [w('ice'), 'Ice, ten bags 35; Ice for a hall, one evening 140; Ice for a store, a month 380; Dry ice, a box 45; Block for a table 160; Freezer to borrow 60'],
  [w('gravel|topsoil|soil|sand|mulch|salt|concrete'), 'Topsoil, a yard 45; Gravel, a truckload 620; Mulch, ten yards, spread 780; Ten bags 55; Sand for under a patio 140; Salt for the winter, a pallet 340'],
  [w('pillows?'), 'Pillow with a name 65; Pillow and cover, velvet 140; Ten of them for a store 540; New cover 45; Gift box 25; Rush, by Sunday 30'],
  [w('violins?|violas?|cellos?'), 'Beginner violin 280; Full size violin, with a case 950; Old violin, from a collector 3400; New bow 120; Set of strings 45; Trade in for the next size 160'],
  [w('guitars?|ukuleles?|banjos?'), 'Beginner guitar 160; Acoustic guitar 480; Electric guitar with an amp 790; New strings, put on 35; Hard case 110; Guitar stand 25'],
  [w('organs?'), 'Small organ, used 3400; Organ for a big hall 18500; Keyboard that sounds like one 1900; Brought in and set up 480; Yearly tuning 290; New pedals 640'],
  [w('mushrooms?'), 'Mushrooms, five pounds 38; Weekly box for a restaurant 180; Order for a store, a month 520; Grow them at home, a kit 32; Dried, one jar 14; Three kinds, to try 24'],
  [w('pianos?'), 'Digital piano 780; Upright piano 2900; Baby grand piano 8500; Piano bench 140; First tuning at home 160; Piano, up the stairs 350'],
  [w('keyboards?|drums?|flutes?|clarinets?|trumpets?|musical instruments?|instruments|music store'), 'Keyboard with a stand 290; Flute for school 340; Drum set 620; Clarinet, for a month 28; Music stand 24; Microphone and cable 85'],
  [w('parrots?|parakeets?|canar(?:y|ies)|birds?|cockatiels?'), 'Parakeet with a cage 120; Cockatiel, hand fed 240; Young grey parrot 1900; Big cage 260; Seeds, a big bag 32; Toys and a swing 28'],
  [w('pupp(?:y|ies)|dogs?|kittens?|cats?'), 'Puppy, eight weeks old 1400; Puppy, already trained 2600; Grown dog 900; Crate and bed 130; Food, a big bag 58; Leash and collar 32'],
  [w('fish tanks?|aquariums?|tropical fish'), 'Fish tank, 20 gallons 140; Fish tank, 75 gallons, set up 890; Salt water tank 2400; New filter 65; Six fish 48; Stand for the tank 180'],
  [w('horses?|pon(?:y|ies)|goats?|sheep|cows?|cattle'), 'Young goat 220; Pony, used to children 2400; Horse, for riding 5200; Hay, twenty bales 180; Saddle 340; Fence for the yard 780'],
  [w('chickens?|hens|chicks|ducks|quails?'), 'Three laying hens 90; Coop for six hens 420; Chicks, one dozen 48; Feed, a big bag 26; Fertile eggs, a dozen 30; Fence around the coop 160'],
  [w('honey|bees?|beehives?'), 'Honey, one jar 14; Honey, three jars 36; Honey for a store, a case 132; Gift box with a dipper 28; Raw honey, five pounds 45; Beeswax candles 18'],
  [w('olive oils?|oils'), 'Olive oil, one bottle 22; Olive oil, a case of six 118; Olive oil for a restaurant 340; Gift box, two bottles 48; Olive oil with lemon 24; Five gallons 165'],
  [w('spices?|herbs|seasonings?'), 'Paprika, a big jar 9; Spice box, twelve jars 68; Spices for a restaurant, a month 240; Cinnamon sticks 7; Soup mix, five bags 25; Spice rack 45'],
  [w('teas?|tea leaves'), 'Tea, one tin 12; Tea box, eight kinds 38; Tea for an office, a month 95; Glass teapot 34; Mint leaves 9; Gift box with two cups 52'],
  [w('coffee beans?|coffee'), 'Coffee beans, a bag 17; Coffee beans, five pounds 68; Beans for an office, a month 180; Grinder 95; Cold brew, one gallon 24; Gift box, three roasts 46'],
  [w('chocolates?|cand(?:y|ies)|truffles|sweets'), 'Chocolate box, 12 pieces 24; Platter for a table 65; Party favors, 100 bags 340; Box with a name on it 38; Lollipops, two dozen 30; Platter for an office 120'],
  [w('nuts|dried fruits?|popcorn|snacks?'), 'Nuts, two pounds 26; Fruit and nut platter 58; Snacks for an office, a month 210; Popcorn, 50 bags 75; Gift tin 34; Dried mango, a box 40'],
  [w('cheeses?|butter|yogurts?'), 'Cheese, two pounds 24; Cheese platter 68; Cheese for a store, a week 420; Cream cheese, six cups 27; Gift basket 85; Farmer cheese, five pounds 38'],
  [w('pickles?|olives|herring|dips|salads?'), 'Pickles, one jar 8; Platter for twenty people 75; Pickles for a store, a week 260; Six kinds, to try 34; Barrel for an event 140; Olives, two pounds 18'],
  [w('candles?|diffusers?'), 'Candle in a glass 18; Set of three candles 45; Candles for an event, 100 320; Diffuser 28; Candle with a name on it 24; Gift box 52'],
  [w('soaps?|lotions?|cosmetics|perfumes?|makeup|skin ?care'), 'Soap set, four bars 22; Gift box for her 58; Perfume, small bottle 74; Hand cream, three tubes 27; Order for a store 380; Bath set 36'],
  [w('watch(?:es)?'), 'Steel watch 340; Old watch, still running 780; Gold watch 4200; New battery 20; Leather strap 45; Watch, looked over and cleaned 160'],
  [w('clocks?'), 'Wall clock 85; Grandfather clock 1900; Mantel clock 260; Clock, cleaned and set 140; Clock for an office 190; New movement 95'],
  [w('knife|knives|swords'), 'Chef\'s knife 95; Set of six knives 280; Knives for a restaurant 640; Knife block 60; Sharpening, five knives 40; Carving set 120'],
  [w('hats?|caps?|beavers?'), 'Felt hat 140; Hat, blocked and brushed 35; Two hats, father and son 260; Hat box 25; Summer hat 95; Rain cover 8'],
  [w('electronics?|gadgets?|computers?|laptops?|televisions?|tvs?'), 'Laptop 780; Television, 55 inch 480; Camera with a lens 640; Headphones 95; Charger and cable 28; Five laptops for an office 3600'],
  [w('house ?wares?|house ?goods|kitchen ?wares?|dishes|pots'), 'Set of pots 240; Dishes for twelve 380; Knives, set of six 85; Mixing bowls 38; Shelf for the bathroom 64; Everything for a first kitchen 890'],
  [w('shoes?|boots?|sneakers|slippers'), 'Shoes, everyday 89; Boots for the snow 120; Two pairs, brothers 165; Dress shoes 140; Slippers 32; Order for a school 780'],
  [w('handbags?|purses?|wallets?|belts?|leather goods|luggage|suitcases?|backpacks?'), 'Leather wallet 65; Handbag 180; Suitcase set, three pieces 260; Belt, cut to size 45; Backpack for school 58; Name pressed into it 20'],
  [w('ties|scarv?f?(?:es)?|shawls?|gloves|socks'), 'Silk tie 38; Wool scarf 45; Three ties, one box 95; Gloves, lined 42; Order for a wedding 320; Socks, a dozen 36'],
  [w('sunglasses'), 'Sunglasses 65; Sunglasses, the good ones 180; Two pairs 120; Hard case 15; For riding a bike 95; Order for a store 540'],
  [w('t-?shirts?|shirts|clothes|clothing|dresses|suits|coats|jackets|sweaters|robes?|pajamas|kids ?wear|uniforms?'), 'Shirts, three of them 96; Coat, wool 240; Suit with one fitting 380; Sweater 58; Order for a school, 40 pieces 1150; Dress for a wedding 290'],
  [w('rugs?|carpets?'), 'Rug, 5 by 7 280; Rug for a dining room 890; Handmade rug 3200; Runner for the hall 160; Pad under the rug 45; Rug, washed 140'],
  [w('lamps?|lighting|light fixtures?|chandeliers?|bulbs'), 'Table lamp 85; Chandelier for a dining room 740; Six kitchen lights 420; Floor lamp 140; Bulbs, a box 28; Sconces, a pair 180'],
  [w('curtains?|drapes|blinds|shades'), 'Shade, one window 95; Shades for a whole room 420; Curtains, made to measure 680; Shade with a motor 260; Curtain rod 55; Six windows, an office 890'],
  [w('blankets?|linens?|bedding|sheets|towels?|quilts?|table ?cloths?'), 'Sheets, one bed 68; Down blanket 180; Linens for a new home 640; Four pillows 95; Tablecloth, 12 feet 85; Towels with a name, set of six 78'],
  [w('wheelchairs?|walkers?|hospital beds?|medical supplies|mobility'), 'Folding chair on wheels 280; Bed with a motor, a month 160; Ramp for two steps 420; New battery 160; Shower seat 55; Delivery and set up 60'],
  [w('mattress(?:es)?|beds?'), 'Mattress, twin 290; Mattress, queen 780; Bed with drawers 640; Two beds for the boys 980; Mattress cover 38; Old one taken away 60'],
  [w('antiques?|collectibles?|vintage'), 'Old brass lamp 160; Wooden desk, around 1920 890; Silver tea set 1400; Mirror in a carved frame 320; Box of old postcards 45; We look at a whole house 150'],
  [w('art|paintings?|pictures|prints|sculptures?|statues'), 'Print in a frame 140; Painting, a landscape 680; Big one for a lobby 2400; Three small ones 390; New frame 95; Painting from your own photo 850'],
  [w('vases?|potter(?:y|ies)|ceramics?|dishes|china|silverware|glassware|crystal'), 'Vase 45; Dishes for twelve 340; Crystal bowl 180; Six mugs 72; Serving platter 58; Gift, wrapped 65'],
  [w('gift ?baskets?|gifts?'), 'Fruit basket 65; Basket for a new baby 90; Baskets for an office, ten 750; Small gift, wrapped 38; Basket for the teacher 45; Basket, sent across town 85'],
  [w('toys?|games?|puzzles?|dolls?|lego'), 'Board game 32; Wooden train set 85; Toys for a playgroup 420; Puzzle, 1000 pieces 24; Building blocks, a big box 60; Birthday gift, wrapped 40'],
  [w('scooters?|e-?bikes?|bikes?|bicycles?'), 'Bike for a child 160; Bike for a grown person 480; Electric bike 1450; Helmet and lock 65; Scooter 95; Tune up in spring 75'],
  [w('strollers?|cribs?|car seats?|baby'), 'Stroller 380; Crib with a mattress 460; Car seat, put in 240; High chair 130; Double stroller 690; Whole room for a baby 1650'],
  [w('phones?|tablets?|cell ?phones?'), 'Used phone 180; New phone 640; Five phones for an office 1450; Case and glass 35; Charger 22; Everything moved to the new one 40'],
  [w('computers?|laptops?|servers?|monitors?'), 'Used laptop 320; New laptop, set up 890; Six computers for an office 4200; Big monitor 240; Files moved over 95; Keyboard and mouse 55'],
  [w('printers?|copiers?|toners?|ink'), 'Office printer 380; Copier, used 1400; Copier, a month 95; Toner, four colors 210; Paper, ten boxes 390; Repair at the office 140'],
  [w('cameras?|drones?|lenses?'), 'Camera with a lens 780; Used camera 340; Drone 690; Tripod 85; Memory cards 40; Four cameras for a store 1150'],
  [w('safes?|vaults?'), 'Small safe 280; Safe for an office 1250; Safe, brought in and bolted down 1900; New lock 180; Key box 65; We open a stuck one 240'],
  [w('vending machines?|arcade games?|kiosks?'), 'Used vending machine 1900; New vending machine 4600; Two machines for an office 7800; Card reader 340; First filling 260; Delivery up a floor 180'],
  [w('coins?|stamps?|gold|silver|bullion'), 'Silver coin 48; Gold coin, one ounce 2900; Coin set in a box 160; We look at a collection 60; Album for coins 35; Old coins, a small lot 420'],
  [w('used books?|books?|comics|magazines?'), 'Three used books 24; Set of twelve 180; Books for a school library 640; Children\'s books, five 45; A book we look for 60; New binding 55'],
  [w('school supplies|office supplies|stationery|pens?|notebooks?'), 'Supplies for one class 240; Notebooks, a box 48; Office order, a month 180; Backpack, filled 62; Pens with a name on them, 200 140; Whiteboard 95'],
  [w('paper goods|disposables?|plastic(?:s|ware| bags?)?|cups|plates'), 'Paper goods for a party of 50 65; Cups, a case 38; Order for a hall, a month 480; Garbage bags, a case 42; Tablecloths on a roll 28; Fancy plates, 100 85'],
  [w('box(?:es)?|cartons?|packaging|pallets?|tape|bags?'), 'Moving boxes, 25 68; Boxes with a logo, 500 640; Pallets, 40 used ones 320; Tape, 36 rolls 72; Padded bags, 200 58; Shrink wrap, four rolls 85'],
  [w('labels?|stickers?|tags?|barcodes?'), 'Labels, 1,000 on a roll 75; Labels with a logo, 5,000 260; Barcode labels, a month 140; Stickers for jars, 500 58; Label printer 340; Rush, by tomorrow 95'],
  [w('flags?|banners?|troph(?:y|ies)|awards?|medals?|plaques?'), 'Trophy with a name 45; Plaque for a dinner 140; Medals for a school, 100 420; Banner, 8 feet 120; Crystal award 180; Name plate for a door 38'],
  [w('tools?|power tools|safety gear|work ?wear|gloves|hardware'), 'Cordless drill set 180; Work gloves, a dozen 48; Gear for a crew of six 640; Ladder, 24 feet 290; Table saw 520; Blades and bits 65'],
  [w('lumber|plywood|wood|timber|moldings?'), 'Plywood, ten sheets 480; Lumber for a deck 1650; Trim for three rooms 390; Cut to size 45; Delivery with a crane 180; Fence boards, 60 420'],
  [w('tiles?|marble|granite|stones?'), 'Tile for a bathroom 640; Tile for a kitchen wall 380; Marble, one slab 1900; Grout and glue 85; Samples to take home 20; Floor for a lobby 4200'],
  [w('doors?|windows?|garage doors?'), 'Inside door 240; Front door 1450; Garage door, put in 1900; Eight windows 4800; New lock and handle 160; Screen door 280'],
  [w('steel|metal|iron|aluminum|copper|scrap'), 'Steel beam, cut to size 780; Railing for a porch 1250; Angle iron, 20 pieces 340; Sheet metal, ten sheets 460; Truckload, delivered 5200; Cutting, an hour 95'],
  [w('grills?|smokers|hot tubs?|saunas?|patio|outdoor furniture'), 'Grill, put together 640; Patio table and six chairs 1150; Hot tub 6800; Cover for the winter 95; Two lounge chairs 290; Fire pit 380'],
  [w('sheds?|gazebos?|swing ?sets?|playsets?|playgrounds?|trampolines?'), 'Shed, 8 by 10 2900; Swing set 1450; Trampoline with a net 480; Put together at your house 260; Playground for a school 9800; New swings and chains 120'],
  [w('forklifts?|tractors?|excavators?|skid steers?|machinery|heavy equipment|cranes?'), 'Used forklift 11500; Forklift, like new 24000; Pallet jack 420; Forklift, a week 380; New forks 640; Yearly service 460', 'shop'],
  [w('golf carts?|trailers?|atvs?|motorcycles?|boats?|rvs?|campers?'), 'Used trailer 2800; Golf cart 6400; Boat with a motor 14500; New tires 380; Spring service 260; Cover, made to fit 340'],
  [w('trucks?|cars?|vans?|vehicles?|buses'), 'Minivan, used 13800; Box truck 26500; Car for a new driver 8900; Looked over before you buy 160; Two years of oil changes 280; Trade in 4200'],
  [w('tires?|rims|auto parts|car parts|parts'), 'Two tires, put on 240; Four tires, put on 460; Snow tires 580; Brake pads, a set 85; Battery, put in 190; Parts for a garage, a month 740'],
  [w('batter(?:y|ies)|generators?|inverters?|solar'), 'Car battery, put in 190; Generator for a house 4800; Small generator 890; Batteries, a case 65; Yearly service 220; Battery for a wheelchair 160'],
  [w('plants?|trees|seeds|bulbs|nurser(?:y|ies)|succulents?'), 'House plant in a pot 38; Six shrubs, planted 420; Plants for an office, a month 160; Young tree 180; Soil, ten bags 65; Herb garden 45'],
  [w('firewood|coal|pellets'), 'Firewood, half a cord 190; Firewood, a full cord 340; Pellets, a pallet 380; Stacked by the house 60; Kindling, five bundles 35; Rack for the wood 85'],
  [w('water filters?|water softeners?|filters?|purifiers?'), 'Filter under the sink 280; Filter for the whole house 1450; New cartridges, a year 120; Water test 65; Filter for an office cooler 340; Air filters, a case 74'],
  [w('furniture|chairs?|tables?|desks?|couch(?:es)?|sofas?|bookcases?|shelves|shelving'), 'Six dining chairs 780; Table that opens 1250; Couch 1600; Desk and a chair 540; Bookcase, floor to ceiling 1900; Delivery, put together 120'],
  [w('appliances?|refrigerators?|fridges?|freezers?|ovens?|washers?|dryers?|dishwashers?|air conditioners?'), 'Washer and dryer 1450; Refrigerator 1300; Freezer for the basement 620; Old one taken away 50; Oven, put in 1150; Second dishwasher 780'],
  [w('eggs?|milk|vegetables?|fruits?|produce'), 'Weekly box for a family 48; Eggs, five dozen 22; Order for a store, a week 480; Fruit platter 55; Potatoes, 50 pounds 28; Berries, a case 36'],
  [w('fish|meat|chicken|sushi|deli'), 'Order for the week 95; Platter for ten 120; Order for a restaurant 680; Ground, five pounds 45; Smoked, sliced thin 38; Freezer box 240'],
  [w('sewing machines?|fabrics?|yarn|wool'), 'Sewing machine for home 290; Industrial sewing machine 1250; Fabric, ten yards 140; Thread, a box of colors 32; Yarn for a blanket 58; First lesson 45'],
  [w('swimming pools?|pools?|pool supplies'), 'Pool, above the ground 3800; Pool chemicals, a season 340; New pool pump 620; Safety fence 1450; Winter cover 280; Opening in spring 260'],
];
const FIX: Line[] = [
  [w('hearing aids?'), 'Cleaned, new tube 35; New battery door 45; New part inside 180; Loaner, a week 25; New mold 90; Batteries, a box 24'],
  [w('sewing machines?'), 'Sewing machine, cleaned and set 95; Sewing machine, new motor 260; Factory machine, at the shop 380; Needle hits the plate 75; New belt and foot 60; Three machines for a school 270'],
  [w('espresso machines?|coffee (?:machines?|makers?)'), 'Machine cleaned inside 140; New pump 290; Yearly service for a coffee shop 680; New seals 95; Grinder, new blades 120; Loaner machine, a week 85'],
  [w('vacuums?|vacuum cleaners?'), 'New belt and brush 45; New motor 140; Service, five machines 220; Hose is stuck 35; New cord 40; Bags for a year 48'],
  [w('phones?|screens?|tablets?|ipads?'), 'New screen 140; New battery 75; Water got in 120; Charging hole, cleaned 30; Two tablets, new glass 220; Pictures saved from a dead phone 160'],
  [w('computers?|laptops?|servers?'), 'Laptop is slow, cleaned up 95; New screen 220; Office network, set right 480; New battery 110; Files brought back 280; Fan is loud 85'],
  [w('watch(?:es)?|clocks?'), 'New battery and seal 25; Watch, cleaned and oiled 180; Grandfather clock, at the house 340; New glass 65; Strap, two links out 15; Crown came off 80'],
  [w('leather jackets?|jackets?|coats?|clothes'), 'New zipper 45; Tear, closed so nobody sees it 80; New lining 160; Color, like new 120; Sleeves, shorter 55; Six coats, one family 390'],
  [w('shoes?|boots?|leather'), 'New heels 18; New soles 65; Boots, all new inside 110; Zipper in a boot 28; Stretched half a size 15; Bag, new handle 45'],
  [w('bikes?|bicycles?|scooters?|strollers?'), 'Flat tire 20; Tune up 85; New brakes and chain 140; Electric bike, new battery 420; Training wheels 25; Three bikes, one family 210'],
  [w('guitars?|violins?|instruments?|cellos?'), 'New strings, set up 45; Crack in the top, glued 280; Bow, new hair 75; Neck set straight 160; Bridge, cut and fitted 110; School violins, six 420'],
  [w('pianos?|organs?'), 'Tuning 160; Two keys stick 95; New hammers 1400; Piano in a school, twice a year 300; Pedal squeaks 80; After it moved 180'],
  [w('printers?|copiers?|typewriters?'), 'Paper jams, new rollers 120; Service for an office, a month 95; New drum 260; Lines on the page 85; Typewriter, cleaned 110; Loaner, a week 60'],
  [w('lawn ?mowers?|snow ?blowers?|chain ?saws?|small engines?|generators?|motors?'), 'Tune up before the season 95; New carburetor 160; Service for a landscaper, ten machines 780; Blade, sharpened 20; Won\'t start 85; Picked up and brought back 45'],
  [w('forklifts?|trucks?|trailers?|cranes?|heavy equipment|tractors?'), 'Yearly service 460; New brakes 780; Hydraulic hose, on the spot 320; New battery 1900; Leak under the engine 540; Three forklifts, one warehouse 1250'],
  [w('furniture|chairs?|tables?|couch(?:es)?|sofas?|cabinets?|antiques?'), 'Loose leg, glued 65; Table top, like new 480; Six chairs, new seats 540; Scratch in a desk 90; Drawer that sticks 45; Couch, new springs 380'],
  [w('silver|jewel(?:ry|er)|menorahs?|candlesticks?|brass'), 'Dent taken out 85; Silver, polished 45; Broken arm, soldered 160; New lining in a cup 120; Ring, one size up 60; Whole set, like new 540'],
  [w('lamps?|chandeliers?|lights'), 'Lamp, new wire 45; Chandelier, cleaned and wired 480; New socket and switch 38; Crystals, ten new ones 85; Shade, made new 95; Lantern outside 120'],
  [w('appliances?|washers?|dryers?|fridges?|refrigerators?|ovens?|freezers?'), 'Come and look 85; New pump in a washer 240; Fridge doesn\'t cool 290; Oven, new igniter 180; Dryer belt 140; Laundry room, six machines 680', 'out'],
  [w('glasses|eyeglasses'), 'New screw and pads 10; Frame, soldered 45; New lenses 160; Cleaned and checked 25; Lost arm, new one 40; Second pair 120'],
  [w('cars?|dents?|bumpers?|windshields?'), 'Oil and a look over 75; Brakes in front 280; Dent, no paint 180; New windshield 340; Check light is on 95; Fleet of six vans, a month 890'],
];
const MAKE: Line[] = [
  [w('eyeglass(?:es)?(?: frames?)?|glasses'), 'Frame, made by hand 240; Frame with lenses 390; Twenty frames for a store 2900; New arm 45; Second color 60; Frame from an old picture 340'],
  [w('shtreimels?|spodiks?'), 'New one, made to order 3800; Cleaned and shaped 90; Two of them, for a groom 5900; Bigger by half a size 160; Box for the road 120; New lining 75'],
  [w('(?:rubber )?stamps?'), 'Stamp with a name and address 28; Stamp with a logo 45; Six stamps for an office 190; Stamp with the date 38; New ink pad 12; Rush, today 15'],
  [w('menus?'), 'Menu, 50 copies 190; Board on the wall 480; Menus for three places 540; New prices on it 60; Small ones to take along, 1,000 160; Pictures of the food 280'],
  [w('magazines?|newspapers?|newsletters?'), 'Ad, half a page 340; Ad, a full page 620; Back cover 1250; Ad, drawn by us 90; Every week, a month 1100; Small line 45'],
  [w('dental|crowns?|dentures?'), 'One crown 160; Bridge, three teeth 480; Twelve cases, one dentist 1900; Night guard 90; Model, poured 35; Rush, in two days 60'],
  [w('kitchens?|counter ?tops?'), 'Kitchen, measured and drawn 380; New kitchen 14500; New doors on the old cabinets 3900; Counter, put in 2400; Island in the middle 3200; Six more shelves 280'],
  [w('closets?|cabinets?|shelves|shelving|built-?ins'), 'Closet for one room 1450; Walk-in closet 3800; Closets for a whole house 9600; Six more shelves 280; Drawers with soft close 420; Wall unit for books 2900'],
  [w('cakes?|cookies|cupcakes|pastr(?:y|ies)|donuts|breads?'), 'Birthday cake 85; Cookies with names, three dozen 95; Dessert table for 100 780; Cupcakes, two dozen 60; Small cake, today 45; Cookie box for an office 120'],
  [w('t-?shirts?|shirts?|embroider\\w*|uniforms?|sweatshirts?|jackets?'), 'Shirts with a logo, 24 320; Embroidered jackets, 12 540; Shirts for a camp, 200 1650; One shirt, a gift 28; Names on towels, six 72; New logo, set up 45'],
  [w('signs?|banners?|letters|decals?|wraps?'), 'Sign over a store 2400; Banner, 8 feet 140; Letters on a window 280; Van with a logo 890; Yard signs, 25 190; Light behind the sign 640'],
  [w('invitations?|business cards?|flyers?|brochures?|posters?|print(?:ing|s)?'), 'Business cards, 500 65; Flyers, 5,000 280; Invitations, 300 with envelopes 640; Poster, on a board 45; Booklet, 100 copies 390; Rush, ready today 95'],
  [w('dress(?:es)?|gowns?|clothes|suits?|costumes?|alterations?'), 'Hem 25; Gown, made to measure 1450; Dress for a sister 480; Taken in at the sides 45; Six dresses, one family 1900; New zipper 30'],
  [w('(?:plastic|paper|poly|garbage|shopping|carrier) bags?'), 'Bags, 1,000 with a logo 180; Bags, 10,000 1250; Small ones for a bakery, a case 58; Paper bags with handles, 500 140; Samples, five sizes 20; New drawing for the print 95'],
  [w('covers?|tablecloths?|bags?|pouches?|cushions?|slip ?covers?'), 'One cover with a name 65; Set of two, velvet 140; Twenty covers for a hall 780; Bag to match 48; New lining 35; Covers for six chairs 260'],
  [w('soaps?|candles?|lotions?'), 'Soap, a box of six 32; Candles with a label, 50 280; Gift set 48; Order for a store, a month 420; Scent made for you 95; Party favors, 100 340'],
  [w('sukkahs?|sheds?|decks?|pergolas?|gazebos?'), 'Panels, 10 by 12 1250; Deck, 16 by 20 7800; Roof mats 180; Put up and taken down 340; Bigger by four feet 420; Pergola 4600'],
  [w('furniture|tables?|chairs?|beds?|desks?|wood ?work\\w*|carpentry'), 'Table for a dining room 2400; Six chairs 1800; Bed with a headboard 1450; Desk with drawers 1200; Bookcase 1600; Bench by the door 420'],
  [w('leather|belts?|wallets?|saddles?'), 'Belt, cut to size 65; Wallet with a name 85; Bag, made by hand 340; Watch strap 45; Book cover 95; Folders for an office, 20 780'],
  [w('jewel\\w*|rings?|necklaces?|bracelets?|pearls?|beads'), 'Bracelet with a name 140; Pearls, new string 65; Ring, made to order 1900; Earrings 220; Ring, one size up 60; Set for a bride 2600'],
  [w('silver|engrav\\w*|plaques?|awards?|troph(?:y|ies)'), 'Name on a cup 25; Plaque for a dinner 160; Tray with a date on it 95; Twelve awards 540; Pen with a name 30; Door sign, brass 85'],
  [w('frames?|framing|mirrors?'), 'Picture in a frame 95; Three frames, one wall 260; Big mirror 420; New glass 45; Diploma 85; Frames for an office, 12 780'],
  [w('3-?d print\\w*|models?|prototypes?|molds?'), 'Small part, printed 45; Model of a house 480; Fifty pieces, one mold 640; Drawing on the computer 120; Missing knob, made new 25; Second try, changed 60'],
  [w('glass|mirrors|stained glass'), 'Table top, cut to size 180; Shower door 1250; Window, new pane 140; Mirror for a hall 380; Glass shelves, four 160; Store front 2900'],
  [w('book ?bind\\w*|books?|albums?|siddurim|seforim'), 'New spine 45; Old book, bound in leather 180; Photo album 260; Set of ten, one color 540; Names in gold 20; Loose pages, sewn 65'],
  [w('perfumes?|cosmetics|cream|skin ?care|vitamins?|supplements?'), 'Sample box 38; First order for a store 480; Label with your name, 500 pieces 1900; Hand cream, a dozen 96; New scent 240; Gift set 65'],
  [w('sushi|sandwich(?:es)?|salads?|platters?|soups?|pizza|food'), 'Platter for ten 95; Lunch for an office, 25 360; Party for 80 1450; Salads, four kinds 68; Fresh soup, a gallon 32; Every week, for a school 780'],
];
const DO: Line[] = [
  [w('(?:pack(?:ing)?|mov(?:e|es|ing|ers?))\\b.*|reloca\\w*'), 'Small office, one evening 1200; Office with 20 desks 3400; Packing only, one day 480; Computers, taken apart and set up 390; Three rooms to the next floor 650; Boxes brought before 85', 'out'],
  [w('vending(?: machines?)?'), 'Machine for an office 240; Filled every week, a month 180; Two machines, one building 460; Card reader 340; Drinks, a second machine 190; Machine for one evening 150', 'out'],
  [w('eye ?brows?|brows|lash(?:es)?|make-?up|waxing|henna'), 'Brows 25; Brows and lashes 95; Bride, on the day 280; Touch up after two weeks 45; Mother and two daughters 180; Gift card 60', 'in'],
  [w('hair|wigs?|braids?'), 'Wash and set 65; Bride, on the day 280; Four sisters, one evening 340; Color 120; Try it before the day 85; Gift card 60', 'in'],
  [w('\\w*\\s?organi[sz]\\w*'), 'One closet 180; Kitchen, everything in its place 420; Whole house, three days 1650; Boxes and labels 65; Basement 540; Before a move 380', 'out'],
  [w('tiles?|flooring|floors?'), 'Bathroom floor 780; Kitchen wall 640; Whole bathroom 3400; Cracked tile, changed 140; New grout 220; Lobby 5200', 'out'],
  [w('striping|parking lot striping|line painting'), 'Twenty spots, new lines 380; Whole lot, 80 spots 1250; Arrows and numbers 240; Old lines, taken off 190; Red line at the curb 120; Every spring, a school 640', 'out'],
  [w('car alarms?|remote starters?|dash ?cams?'), 'Remote starter 390; Alarm 340; Both, one day 640; Second key 85; Camera on the window 160; Six vans, one company 2900', 'out'],
  [w('cameras?|alarms?|intercoms?|access control|doorbells?'), 'Camera at the door 240; Four cameras for a store 1250; Alarm for a house 680; Phone shows the pictures 60; Door that opens with a card 890; New battery and a check 90', 'out'],
  [w('wells?|water pumps?'), 'New well, 200 feet 9800; New pump 2400; Tank in the basement 1250; Water, tested 140; No water, we come today 220; Yearly look 160', 'out'],
  [w('pool liners?|swimming pool liners?|pools?'), 'New liner 3900; Small tear, closed 240; Liner and new steps 5200; Old one, taken out 480; Water in again 160; Winter cover 280', 'out'],
  [w('proof ?read\\w*|copy ?edit\\w*|editors?'), 'Ten pages 60; Website, every word 240; Whole book 780; Rush, by tomorrow 90; Letter, made better 45; Every month, a magazine 540', 'cases'],
  [w('court report\\w*|transcri\\w*|stenograph\\w*'), 'Half a day in the room 380; Whole day 720; Pages, typed and signed 290; Copy of the pages 85; Two hours over the phone 180; Rush, in two days 240', 'cases'],
  [w('handwriting(?: \\w+)?'), 'One letter, looked at 95; Two signatures, are they the same 340; Report in writing 620; Second page 45; One hour, a talk 120; Ten forms, one office 540', 'cases'],
  [w('private investigat\\w*|investigat\\w*'), 'Look into a company 480; Old records, found 240; Week of work 2900; Report with pictures 320; One day outside 680; Second look 150', 'cases'],
  [w('background (?:checks?|screening)|screening'), 'One new worker, in two days 45; Ten workers, one company 380; Every month, an office 290; Driver, with his license 60; Old jobs, called 35; Rush, today 25', 'cases'],
  [w('seo|google ads?|ads|advertis\\w*|social media|marketing'), 'First month, everything set up 780; Every month 480; New words for ten pages 640; Place on the map, set right 240; Pictures, four a week 320; Six months together 2600', 'cases'],
  [w('mystery shop\\w*'), 'One store, one visit 85; Phone call to a store 35; Ten stores, a month 780; Report with pictures 60; Restaurant, an evening 140; Every month, a chain 1900', 'cases'],
  [w('interpret\\w*|translat\\w*|documents?|subtitles?'), 'Two pages 60; Half a day beside you 290; Booklet, 40 pages 780; One hour on the phone 75; Stamp on it 25; Rush, today 45', 'cases'],
  [w('mail ?rooms?|mail ?box(?:es)?'), 'Mailbox, a month 25; Big mailbox for a business, a month 45; Five boxes overseas 340; Shipping label 12; Copies, 100 pages 20; Box came in, we call you 5', 'in'],
  [w('newspapers?|flyers?|mail'), 'Every day, a month 38; Two papers, a month 60; Office, ten papers, a month 290; Only Sunday, a month 18; First week, to try 5; 1,000 flyers, door to door 180', 'out'],
  [w('escape rooms?'), 'Room for six people 180; Birthday, two rooms 390; Office team, 20 people 640; Room for two 70; Gift card 60; Private evening 850', 'in'],
  [w('bowling|arcade|mini ?golf|laser tag|paintball|go ?karts?|skating|trampoline park|axe throwing|rock climbing|archery'), 'Family, one hour 85; Birthday for 15 420; Whole place, an evening 1450; School trip, 40 children 560; Season card 190; Shoes and gloves 25', 'in'],
  [w('sound|speakers|microphones?|audio'), 'Sound for a small room 380; Sound for a hall 1250; Two microphones and a person 260; Speakers in a school, put in 3400; Recording of the speech 180; Stage with lights 1900', 'events'],
  [w('balloons?|photo ?booths?'), 'Balloon arch 290; Photo booth, three hours 540; Both, for a birthday 760; Forty balloons 95; Name in balloons 180; Backdrop with a picture 240', 'events'],
  [w('ice cream|cotton candy|popcorn machines?|slush|waffles?|food trucks?'), 'Truck for two hours 480; Popcorn stand for a party 220; School day, 200 children 890; Cones, 50 people 190; Second kind of topping 45; Every Sunday in summer 1400', 'events'],
  [w('magic(?:ian)?|clowns?|puppets?|puppet shows?|storytell\\w*|juggl\\w*'), 'Show, 45 minutes 340; Birthday with balloons 420; School, two shows 780; Table to table, at a dinner 480; Second show, same day 220; Workshop for children 260', 'events'],
  [w('voice ?overs?|recordings?'), 'Phone greeting 85; Half a minute for the radio 180; Whole book, read 1900; Ten lines for a school 95; Two voices 240; One line, changed after 35', 'cases'],
  [w('video|videos|films?|editing|animations?|podcasts?'), 'Short video for a store 680; Video of an evening 1450; Four short ones, a month 1200; Cutting, one hour 95; Words under the video 80; Old tapes, copied 45', 'cases'],
  [w('aerial|drones?'), 'Pictures of a house from above 240; Building site, once a month 380; Roof, looked over 290; Video of a street 460; Map of a lot 540; Ten more pictures 90', 'out'],
  [w('elevators?|escalators?'), 'Elevator, looked after, a month 380; Elevator stands still, we come today 450; Yearly test with the town 620; New motor 8400; New cabin inside 12500; Elevator for a new building 92000', 'out'],
  [w('scaffold\\w*|sidewalk sheds?'), 'Scaffold, one side, a month 780; Whole building, a month 2900; Shed over the sidewalk, a month 1650; Put up and taken down 2400; One more floor 640; Papers for the town 380', 'out'],
  [w('waste(?: removal)?|garbage(?: removal)?|trash|rubbish|recycling|dumpsters?'), 'Dumpster, 20 yards 480; Dumpster, changed 420; Store, picked up every day, a month 390; Building with 40 apartments, a month 1250; Cardboard, twice a week, a month 160; Big pieces, one time 240', 'out'],
  [w('(?:heating|fuel) oil|oil delivery|propane|diesel'), 'Oil, 200 gallons 780; Oil, 500 gallons 1850; Tank that never runs empty, a month 320; Boiler, looked over 160; No heat, we come tonight 220; New tank 2900', 'out'],
  [/^(?:\w+ )?(?:hotel|motel|inn|guest ?house)s?$/i, 'Room, one night 189; Suite, one night 320; Group, 30 rooms, one night 4800; Room, a week 1100; Hall for a small party 650; Breakfast for a group 540', 'rent'],
  [w('hotels?|vacations?|cruises?|flights?|tickets'), 'Two rooms, a long weekend 640; Group of 30, one hotel 5800; Flights for a family 2900; Change of date 75; House by the water, a week 2400; Shuttle from the airport 180', 'broker'],
  [w('matchmaker for used trucks|used trucks'), 'Box truck, we find one 650; Truck sold for you 1200; Papers, everything done 380; Looked over before you buy 180; Truck with a lift gate 850; Three vans for a store 1600', 'broker'],
  [w('estate sales?|auctions?|garage sales?'), 'Apartment, one day 780; House sale, two days 1450; Prices on everything 480; What\'s left, taken away 390; Pictures and a list 160; Signs on the street 45', 'out'],
  [w('evictions?'), 'Notice, written and brought 180; File, start to end 1450; Papers for the court 380; Second notice 95; Talk with the owner 120; Five units, one building 2900', 'cases'],
  [w('tax liens?|liens?'), 'List of what\'s for sale 180; One lien, everything done 650; Yearly plan 1900; Look into a house 240; Papers at the county 160; Six liens, one town 3200', 'cases'],
  [w('call center|answering service'), 'Calls answered, a month 480; Evenings only, a month 260; Calls out, 200 names 390; Every call written down 60; Three lines, one office 890; First week, to try 95', 'cases'],
  [w('insurance leads|leads?|cold call\\w*|telemarket\\w*'), 'Fifty names, one town 390; Two hundred names 1250; Every month, 100 names 720; Only one trade 540; List, checked again 180; One week, to try 240', 'cases'],
  [w('website|websites|web ?design|apps?'), 'Website, five pages 1900; Online store 4800; Looked after, a month 120; New pictures and words 380; Form that sends to your phone 160; Logo 450', 'cases'],
  [w('parcels?|packages?|shipping|couriers?|messengers?'), 'Small box, across the country 38; Suitcase overseas 140; Ten boxes for a store 290; Papers, today 45; Packed by us 25; Picked up at the house 20', 'out'],
  [w('water (?:softeners?|filters?|filtration|treatment)|softeners?|purifiers?'), 'Softener for a house 1650; Filter under the sink 320; Filter for the whole house 1450; New cartridges, a year 120; Water, tested 65; Salt, brought and filled 55', 'out'],
  [/^(?:\w+ )?(?:water|milk)s?$/i, 'Every week, a month 68; Office with twenty people, a month 190; First order, to try 24; Two more on Sunday 16; Cooler, a month 15; School, a month 640', 'out'],
  [w('beekeep\\w*|gardens?|greenhouses?'), 'Raised bed, planted 340; Greenhouse, 8 by 12 2800; Season of care 680; Visit, once 90; Seeds and soil 65; Class for beginners 45', 'out'],
  [w('dna|fingerprint\\w*|drug tests?'), 'One person, today 65; Ten people, one office 540; We come to you 180; Copy of the paper 15; Every month, a company 390; Rush, same day 95', 'in'],
];
const TEACH: Line[] = [
  [w('horseback|horse ?riding|riding|stables?'), 'One ride, an hour 65; Ten rides 540; Birthday with ponies 480; Stable for a horse, a month 620; Helmet and boots 85; Family, a Sunday 190', 'class'],
  [w('chess|languages?|yiddish|hebrew|spanish|english|math|reading|art|drawing|painting|pottery|sewing|cooking|baking|piano|guitar|violin|drums?|music'), 'First lesson, to try 25; Ten lessons 420; Group of six, a season 890; Alone, one hour 60; Two brothers 95; Books and what you need 45', 'class'],
];
const RENT: Line[] = [
  [w('uniforms?|linens?'), 'Uniforms for ten people, a week 95; Aprons and towels, a week 68; Kitchen of a hall, a month 480; Names on them 60; Rugs by the door, a month 75; New sizes 40'],
  [w('parking(?: lots?| garage| spots?)?'), 'Spot for a month 160; Night spot, a month 95; Bus for a week 280; Two spots, one family 290; Ten spots for an office 1450; One day 20'],
  [w('tents?|chairs?|tables?|party'), 'Fifty chairs and six tables 280; Tent, 20 by 40 890; Tent with a floor and heat 2400; Two hundred chairs 540; Tablecloths, 20 190; Put up and taken down 260'],
  [w('bounce ?houses?|inflatables?|slides?'), 'Bounce house, one day 240; Water slide 380; Two of them, a school 620; Generator with it 75; Man who watches 160; One more day 120'],
  [w('scaffold\\w*|ladders?|lifts?'), 'Scaffold, one side, a month 780; Whole building, a month 2900; Lift, one day 290; Ladder, 40 feet, a week 95; Put up by us 640; One more week 180'],
  [w('cars?|vans?|trucks?|trailers?'), 'Minivan, one day 95; Van, a week 540; Truck for a move 180; Car seat with it 15; Second driver 20; Brought to the airport 45'],
  [w('gowns?|dresses|suits?|tuxedos?|costumes?'), 'Gown for a wedding 480; Three gowns, sisters 890; Suit, one evening 120; Taken in to fit 45; Cleaned after 35; Gown for a girl 160'],
  [w('strollers?|cribs?|baby|high ?chairs?'), 'Crib, one week 45; Stroller, a week 60; Everything for a baby, two weeks 190; Car seat 35; Brought to the house 25; One more week 40'],
  [w('tools?|equipment|machines?|generators?|compressors?'), 'Generator, one day 85; Floor sander, a day 75; Jackhammer, a weekend 140; Digger, one day 390; Heaters, three for a week 210; Brought to the job 60'],
  [w('storage|units?|warehouse'), 'Small unit, a month 85; Room for a whole house, a month 260; Unit with heat, a month 190; Lock 18; Truck to move in 75; Pallets, ten, a month 220'],
  [w('villas?|bungalows?|houses?|cabins?|vacation'), 'House, one weekend 680; House, a week 1900; Whole summer 12500; Clean up at the end 160; Two more beds 75; Pool, heated 240'],
  [w('desks?|offices?|co-?working|meeting rooms?|studios?'), 'Desk, a month 240; Office with a door, a month 780; Meeting room, two hours 60; Mail address, a month 35; Day pass 25; Room for twelve, a day 290'],
  [w('sound|speakers|projectors?|lights'), 'Two speakers and a microphone 120; Projector and a screen 95; Set for a hall 540; Lights for a stage 380; Man who runs it 220; Second day 60'],
];

const read = (l: string): Known => l.split(';').map((x) => x.trim()).map((x) => { const m = x.match(/^(.+) ([\d.]+)$/)!; return [m[1], Number(m[2])]; });
/** The bare thing, without "used" or "kosher" in front. */
const find = (l: Line[], t: string) => l.find(([re]) => re.test(t));
/** What people of this trade would know. `kind`: only when his own words didn't say it ("violins"). */
export function knownOf(h: Said, kind?: KindName): { lines: Known; kind?: KindName } | undefined {
  const t = h.thing, on = (l: Line[], k: KindName) => { const x = find(l, t); return x && { lines: read(x[1]), kind: x[2] ?? k }; };
  const place = placeOf(h); if (place) return { lines: read(place[1]), kind: place[2] };
  if (h.verb === 'clean' || h.verb === 'test') return undefined;
  if (h.verb === 'fix') return on(FIX, 'order'); if (h.verb === 'rent' || kind === 'rent') return on(RENT, 'rent'); if (h.verb === 'teach') return on(TEACH, 'class');
  if (kind === 'order' && h.verb === 'sell') return on(MAKE, 'order') ?? on(SELL, 'order'); if (h.verb === 'person' || h.verb === 'put in' || h.verb === 'write') return on(DO, 'cases');
  if (h.verb === 'sell' || kind === 'shop' || kind === 'online') return on(SELL, 'shop') ?? on(DO, 'shop'); if (h.verb === 'make' || h.verb === 'wrap' || kind === 'order') return on(MAKE, 'order') ?? (h.verb === 'make' || h.verb === 'do' ? on(SELL, h.verb === 'do' ? 'shop' : 'order') : undefined);
  if (h.verb === 'bring' || h.verb === 'buy') return on(DO, 'out'); return on(DO, kind ?? 'in') ?? (kind === 'class' ? on(TEACH, 'class') : undefined);
}
/** "used violins", "vintage lamps": he sells them. */
export const USED = /^(?:used|second ?hand|pre-?owned|refurbished|vintage|antique|rare|discount|cheap|imported)\b/i;

const up = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** For a thing nobody here ever heard of: the same three prices, but people come with it for different reasons. By what he does with it; `a`, `b`, `c` are the three on his list. */
export function others(h: Said, kind: KindName, one: string, p: [number, number, number]): Known {
  const many = h.thing, some = many !== one && /s$/i.test(many), [a, b, c] = p, n = (f: number) => (f < 100 ? Math.round(f / 5) * 5 || 5 : Math.round(f / 10) * 10);
  if (h.verb === 'fix') return [[`${up(one)}, needs a part`, n(a * 1.4)], [some ? `Two ${many}` : `${up(one)}, two of them`, n(a * 1.8)], [`${up(one)}, by tomorrow`, n(b * 1.2)], [`Old ${one}`, n(b * 1.1)], [some ? `${up(many)} for a school` : `${up(one)}, for a school`, n(c * 1.1)]];
  if (kind === 'out' && h.verb === 'clean' && some) return [[`Two ${many}`, n(a * 1.8)], [`${up(one)}, very dirty`, n(a * 1.6)], ['For an office, a month', n(b * 1.7)], ['Come back in spring', a], ['By tomorrow', n(a * 1.3)]];
  if (h.verb === 'wrap') return [['Old one, taken off', n(a * 0.7)], ['Letters on the doors', n(a * 0.5)], ['Two of them, one company', n(b * 1.9)], ['New drawing', n(a * 0.3)], ['By Sunday', n(b * 1.2)]];
  const plain: Partial<Record<KindName, Known>> = { out: [['Second visit', n(a * 0.6)], ['By tomorrow', n(a * 1.3)], ['Two houses, one street', n(b * 1.8)], ['For an office', n(b * 1.4)], ['Small fix after', n(a * 0.5)]], in: [['Second visit', n(a * 0.9)], ['Two together', n(a * 1.8)], ['Gift card', 60], ['In the evening', n(b * 1.1)], ['Every week, a month', n(b * 2.6)]], cases: [['One question, answered', 75], ['Papers, looked over', 180], ['Second meeting', 120], ['Everything by Monday', 290], ['Every month, a small office', 390]],
    events: [['Birthday', n(a * 1.2)], ['Dinner for an office', n(b * 0.8)], ['One more hour', 120], ['School party', n(b * 0.9)], ['Two evenings', n(b * 1.8)]], class: [['Two brothers', n(b * 0.35)], ['Summer, four weeks', n(c * 0.6)], ['Books and what you need', 45], ['A lesson he missed', 25], ['Group of six', n(c * 1.2)]], rides: [['Wedding, there and back', 220], ['Two stops', 35], ['Late at night', 45], ['Six people and suitcases', 130], ['Every morning, a week', 160]],
    rent: [['One more day', n(a * 0.8)], ['Two of them, a weekend', n(a * 2.4)], ['For a month', n(b * 2.6)], ['Broken, a new one', n(a * 1.2)], ['Brought upstairs', 40]], broker: [['Papers only', n(a * 0.5)], ['Two at once', n(b * 1.7)], ['By next week', n(a * 1.3)], ['Look at one together', n(a * 0.3)], ['Every month, a company', n(c * 0.6)]], shifts: [['One evening', n(a * 0.6)], ['Two people, a week', n(b * 1.9)], ['Sunday only', n(a * 1.1)], ['Two weeks', n(b * 1.9)], ['By tomorrow', n(a * 1.3)]] };
  if (plain[kind]) return plain[kind]!; if (/\bsharpen/i.test(h.trade)) return [['While you wait', n(a * 1.3)], ['Old and rusty', n(a * 1.6)], ['Every month, a year', n(c * 1.5)], ['Picked up and brought back', 30], ['Three families together', n(b * 1.4)]]; if (/\band\b/.test(many) || h.verb === 'person') return []; if (/suppl(?:y|ies)$/i.test(many)) return [['Order for a month', n(b * 1.5)], ['Same as last time', a], ['Order for a school', n(c * 1.4)], ['By tomorrow', n(b * 1.2)], ['New customer, a first box', n(a * 0.8)]];
  if (h.verb === 'make' || kind === 'order') return some ? [[`One ${one}, to see it`, n(a * 0.6)], [`Two ${many}`, n(a * 1.9)], [`${up(one)}, by tomorrow`, n(b * 1.3)], [`${up(one)}, changed a little`, n(a * 0.5)], [`${up(one)}, same as last time`, a]] : [[`${up(many)}, a sample`, n(a * 0.6)], [`${up(many)}, same as last time`, a], [`${up(many)}, by tomorrow`, n(b * 1.3)], [`${up(many)}, two kinds`, n(a * 1.9)], [`${up(many)}, every month`, n(b * 2.4)]];
  if (kind === 'shop' || kind === 'online') return some
    ? [[`${up(one)}, brought to the house`, n(a * 1.3)], [`Two ${many}`, n(a * 1.9)], [`${up(one)}, special order`, n(b * 1.3)], [`${up(many)} for a store`, n(c * 1.4)], [`${up(one)}, like last time`, a]]
    : [[`${up(many)}, brought to the house`, n(a * 1.3)], [`${up(many)}, like last month`, a], [`${up(many)}, special order`, n(b * 1.3)], [`${up(many)} for a store`, n(c * 1.4)], [`${up(many)}, two kinds`, n(a * 1.9)]];
  return [];
}
