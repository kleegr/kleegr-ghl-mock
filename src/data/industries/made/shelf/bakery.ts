export default `
KIND: order
TRADE: Bakery, cakes to order | Bakes cakes to order, for birthdays, simchas and offices
NAME: Flour & Ribbon
WORK: Cake | Cakes
STEP: Asked; Picking a design; Got the price; In the book; Baking; Picked up; Supermarket cake
WAITS: Got the price | In the book
PRICE: Two-layer cake, 20 people | 110 | 60 | Buttercream, a few words on top
PRICE: Three-layer cake, 40 people | 185 | 90
PRICE: A dozen cupcakes | 42 | 30
PRICE: Sheet cake with a logo | 145 | 60 | For an office, feeds 50
PRICE: Cookie with a name on it | 5 | 15 | From 24 pieces
EXTRA: Picture printed in sugar | 25
EXTRA: Gold number candle | 4
QUIET: a cake with a unicorn | 185 | 15 | Hi {first}, the unicorn cake: should I write it in the book? | It was a dinosaur, then a train. Now it's a unicorn again. Yes! | They were waiting for a three-year-old to decide.
OWES: a cake for an office party | 145 | 21 | Just paid it. Everybody here thought somebody else did!
CLAIM: a two-layer cake in light blue | 110 | I asked for light blue. This is blue like a mailbox! | Colors get a little darker overnight. Blue and red the most. | Ok, I signed that. It was gone in five minutes anyway.
CALL: I need a cake for tomorrow, for about thirty people. Am I crazy? | A cake for tomorrow
LIST: Cakes this week | Cake
COLUMN: Pick up | date
COLUMN: Written on it | text
COLUMN: People | number
COLUMN: Price | money
STANDS: In the book/In the oven/Being decorated/In the fridge/Picked up
ROW: Two-layer cake, pink roses | 1 | Only a gold 3 | 20 | 110 | In the oven
ROW: Train cake with three wagons | 6 | Nothing, only the train | 25 | 185 | In the book
ROW: Three-layer cake, white pearls | 0 | A name with two T's | 40 | 185 | Being decorated
ROW: Logo cookies, 120 pieces | -1 | Logo came in blurry | 120 | 600 | In the oven
ROW: Upsherin cake, big scissors | 5 | Hebrew name, four letters | 60 | 210 | In the book
ROW: Rainbow cake, seven colors | 3 | You're five! | 15 | 125 | In the book
ROW: Kiddush cake, silver letters | 2 | Mazel tov | 80 | 260 | In the book
ROW: Cheesecake with berries | 0 | No writing | 12 | 68 | In the fridge
ROW: Sheet cake for an office | -2 | Thank you, team | 50 | 145 | Picked up
ACT: In the book | Into the oven | In the oven | Hi {first}, today we bake your {what}. Last chance: does everything stay the same? | Everything the same, yes!
ACT: In the oven | It's out, decorate | Being decorated | Hi {first}, your {what}: baked and cooling off. Now come the colors and the writing. | I can smell it from here!
ACT: Being decorated | The writing is on | In the fridge | Hi {first}, the writing is on your {what}, spelled like you wrote me. In the fridge, {price}. | With two T's! You saved me
ACT: In the fridge | Picked up | Picked up | Hi {first}, enjoy your {what}! In the car it goes on the floor, never on the seat. | It survived the speed bumps!
MESS: Did you write the name already? It's with two T's, not one! | 3 | You have frosting on both hands, and the slip is somewhere.
PAPER: Order slip | We start when half is paid. Colors get a little darker overnight. Cancelled less than two days before, the half stays with us.
HELLO: Is it about a cake you ordered, or a new one?
ASKS: Hi, how much is a cake for 30 people, with a digger on it?
JOB: a cake like in the picture | 185 | 1
JOB: cupcakes for a whole class | 84 | 1
JOB: a cake with a digger | 125 | 1
JOB: a cake for a 90th birthday | 165 | 2
JOB: miniatures for a vort | 340 | 2
JOB: a cake in four layers | 290 | 3
JOB: cookies with a logo | 600 | 3
JOB: a chocolate cake, no nuts | 110 | 4
JOB: a cake like an open book | 210 | 5
JOB: a cake for a siyum | 260 | 6
JOB: a cake for tonight | 110 | 7
VISIT: Taste and pick a flavor
VISIT: Pick up two cakes
VISIT: Look at pictures together
VISIT: Pick up, three layers
VISIT: Taste for a wedding
VISIT: Pick up 60 cupcakes
VISIT: Bring the logo and colors
CALENDAR: Pick up
CALENDAR: Come and taste
CALENDAR: Kitchen
CHAT: whatsapp | Can you make it look exactly like this? | Yes. With that many flowers it's $185. For which day? | Sunday, 12 o'clock
CHAT: sms | We're ten people more than I said | It isn't baked yet, so I add a layer. $40 more | Do it, thank you!
CHAT: whatsapp | Is the chocolate one very chocolate? | Three kinds of chocolate. Nobody ever finished a second piece | Then that one
CHAT: email | We need a cake with our logo for 50 people. What does it cost? | $145. Please send the logo as big as you have it | It's attached. Thank you
CHAT: webchat | Do you have anything for this afternoon? I'm not picky
CHAT: whatsapp | I had to brake and the top slid. Can you fix it?
CHAT: instagram | How many people does the heart one feed?
TICKET: The top slid off | It was perfect when I left. Then somebody stopped short in front of me.
TICKET: Candle wasn't in the box | I paid for a gold number and it isn't here. The party is at six.
TICKET: Bill on the company's name | Can you put the bill on my office? The boss pays for this one.
TASK: Order blue color and tall boxes
TASK: Ask for the logo, bigger
TASK: Call about the name, one T?
TASK: Count eggs and butter for Thursday
TASK: Boards for tall cakes, three left
TASK: Pictures of the last five cakes
TASK: Fix the wheel on the rack
PROJECT: Cake book with prices | Thirty cakes with a picture and a price, so nobody has to ask.
PROJECT: Second oven | So one big order doesn't stop all the small ones.
REVIEW: 5 | I sent a drawing from my son, and it came out as a cake.
REVIEW: 5 | Forty people were there, and three of them asked me for the number.
REVIEW: 4 | Beautiful and delicious. The box didn't go into my fridge.
REVIEW: 5 | They asked me twice how the name is spelled. Now I know why.
REVIEW: 2 | Good cake, but I waited twenty minutes because nobody found my slip.
KNOW: How many days before do I have to order? | Three days. For more than 50 people, a week.
KNOW: How much is a cake for 20 people? | Two layers, $110, with a few words on top.
KNOW: Is it parve? | All the cakes are. Only the cheesecakes are dairy.
KNOW: Can you print a picture on it? | Yes, $25. We need the picture two days before.
KNOW: Do you deliver? | In town, $20. Anything over three layers we bring ourselves.
GAP: Do you ship cookies to another state?
GAP: Can my daughter come and help decorate?
RULE: The floor, not the seat | 1 day before Pick up | Hi {first}, your cake is for tomorrow. Please keep the floor of the car free, not the seat.
RULE: You're in the book | moves to In the book | Hi {first}, your cake is in the book. You can change the writing until two days before.
RULE: Next birthday | moves to Picked up | Hi {first}, I hope there was a piece left for you! Should I write you before the next birthday?
TEAM: Counter | in
TEAM: Oven | in
TEAM: Decorating | in
STATUS: Today: a cake that looks like a washing machine. Yes, the door opens.
STATUS: 18 cupcakes left from a big order. $2 each, until they're gone.
STATUS: The book for Purim is open. Last year I had to say no to forty people.
FORM: What's the cake for? | A birthday; A simcha; An office; A whole class; Just because
SNIPPET: How many it feeds | Two layers feed 20, three layers 40. With a full table next to it, you need less.
SNIPPET: Send the picture | Hi {first}, please send the biggest picture you have. A small one prints blurry.
FIRM: Office | One cake for all birthdays, every month
FIRM: Hall | Cakes for their parties
NEWS: Purim orders | Hi {first}, the book for Purim is open. Write me how many and which colors, before it fills up like last year.
NEWS: A year already | Hi {first}, last year this week you had a cake from us. Is it that birthday again?
CAREFUL: Kleegr doesn't bake, and it never says if a cake is safe for an allergy, only the baker answers that. It keeps who ordered what, for when, and how it's spelled.
HEARS: bakery, cakes, bake cakes, custom cakes, birthday cakes, cupcakes, bake shop | cake, cookies, pastries, i bake
`;
