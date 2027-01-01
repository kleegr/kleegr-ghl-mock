const e=`
KIND: in
TRADE: Hair salon | Color, highlights, cuts and blow dries, on four chairs
NAME: Fernwick Hair
WORK: Client | Clients
STEP: Asked; Talked; Price is out; Has a time; Was here; Comes every six weeks; Went elsewhere
WAITS: Price is out | Has a time
PRICE: Color, roots | 95 | 90 | An hour and a half
PRICE: Color, whole head | 130 | 120 | Two hours
PRICE: Highlights | 210 | 150 | Two and a half hours
PRICE: Highlights, long hair | 260 | 180 | Three hours
PRICE: Toner | 45 | 15
PRICE: Cut | 60 | 45 | 45 minutes
PRICE: Cut and blow dry | 95 | 75 | An hour and a quarter
PRICE: Blow dry | 45 | 45 | 45 minutes
PRICE: Wedding, each person | 85 | 45 | Here or at the house
EXTRA: Mask to take home | 28
EXTRA: Gift card | 100
QUIET: highlights for long hair | 260 | 12 | Hi {first}, should we find a morning for the highlights? Three hours, and there's good coffee. | Yes! I only waited until the kids are back in school. | They waited until the kids are back in school.
OWES: half for not coming | 45 | 11 | Paid. I had it down for the wrong day, sorry!
CLAIM: a time nobody came to | 45 | $45 and my hair looks the same as before? | Not coming, and not telling us the day before, is half the price. | Fair. The chair was empty because of me.
CALL: Hi, do you have anything for a color this week? It's six weeks and everybody sees it | Color, roots, this week
LIST: Colors | Color
COLUMN: Due again | date
COLUMN: What went in | text
COLUMN: Chair | choice | Chair 1/Chair 2
COLUMN: Minutes | number
STANDS: Due/Was written to/Has a time/Done
ROW: Roots, 6N and 6G | 1 | Half and half, 20 vol | Chair 1 | 35 | Due
ROW: Whole head, 7A | -2 | A little 7N in it, the back takes longer | Chair 1 | 40 | Has a time
ROW: Roots, 5N | -6 | 10 vol | Chair 2 | 30 | Has a time
ROW: Roots, 5N and 5R | 3 | One to four | Chair 1 | 35 | Has a time
ROW: Roots, 4N | -3 | 10 vol | Chair 2 | 25 | Done
ROW: Roots, 6A and 7N | -1 | Half and half | Chair 1 | 35 | Done
ROW: Roots, 8N | -5 | 30 vol, only on the roots | Chair 1 | 40 | Has a time
ROW: Roots, 5A | -46 | 20 vol | Chair 2 | 35 | Was written to
ACT: Due | Write them | Was written to | Hi {first}, six weeks went by. Should we find you a time? | Six weeks already? Yes please
ACT: Was written to | Found a time | Has a time | Hi {first}, you're on the calendar. See you! | Thank you, I need it
ACT: Has a time | Was here | Done | Hi {first}, thank you for coming! See you in six weeks. | It came out beautiful
MESS: Can I come at 4 instead of 5? | 2 | You have color on both hands.
PAPER: Before a long time | For highlights we take $50 down, and it comes off the price. Not coming, and not telling us the day before, is half the price.
HELLO: Is it for color, highlights, a cut or a blow dry?
ASKS: Hi, what do highlights cost for long hair?
JOB: highlights for long hair | 260 | 1
JOB: color and a cut | 155 | 1
JOB: a wedding, six people | 510 | 2
JOB: whole head, a new color | 130 | 2
JOB: highlights, two steps | 420 | 3
JOB: a wedding, four people | 340 | 3
JOB: blow dry every Thursday | 180 | 4
JOB: color, first time here | 130 | 4
JOB: cut, a lot shorter | 60 | 5
JOB: color every six weeks | 95 | 6
JOB: highlights, went to a neighbor | 210 | 7
VISIT: Color, roots
VISIT: Cut
VISIT: Blow dry
VISIT: Highlights
VISIT: Cut and blow dry
VISIT: Color, whole head
VISIT: Toner
CALENDAR: Chair 1
CALENDAR: Chair 2
CALENDAR: Chair 3
CHAT: whatsapp | Do I have to come with dry hair? | Yes, dry, and not washed today. Then the color holds better | Good to know, I almost washed it
CHAT: sms | I'm five minutes late, no parking | No problem. Behind the house there are two more places | Found one!
CHAT: whatsapp | How long does it hold? | Six weeks, then the roots show. I write you when it's time | Please do, I forget
CHAT: email | We are six for a wedding. What does it cost and how early do we start? | $85 each, here or at the house. For six we start at 9 | 9 is good. I send you who wants what
CHAT: webchat | Do you have a gift card?
CHAT: instagram | Is this color your work? I want exactly this
CHAT: sms | Can I bring a picture?
TICKET: Color came out too cold | I asked for warm, and by the window it's gray. Can you look at it?
TICKET: Waited twenty minutes | My time was at 11 and I sat down at 11:20.
TICKET: Left an umbrella | A black one, next to chair 2.
TASK: Order 7G, only four are left
TASK: Wash the towels, chair 3 is out
TASK: The light over chair 3 blinks
TASK: Write the holiday hours on the door
TASK: Count the gift cards
TASK: New foils, two boxes
TASK: Call about the basin, it drips
PROJECT: Nobody waits any more | Everybody gets a text three hours before, and whoever is early can still have a coffee.
PROJECT: The weeks before the holidays | All four chairs from 8 in the morning. Who comes when.
REVIEW: 5 | I went in for five minutes to ask, and they told me honestly that it takes two times.
REVIEW: 5 | On a Thursday, before a wedding, and still nobody was in a hurry with me.
REVIEW: 4 | Very good cut. The music was a little loud.
REVIEW: 5 | They text me when it's six weeks. I would never remember it by myself.
REVIEW: 3 | I liked the color, but I sat down twenty minutes late.
KNOW: How much is a color? | Roots $95, the whole head $130.
KNOW: How long do highlights take? | Two and a half hours. With long hair three.
KNOW: Do I need a time? | For color and highlights yes. For a blow dry you can also try your luck.
KNOW: What if I can't come? | Write until the day before. After that half the price stays.
KNOW: Where do I park? | In the back, next to the door with the green sign.
GAP: Do you come to the house before a wedding?
GAP: Do you also do children's hair?
TEAM: Front desk | in
TEAM: Color and highlights | in
TEAM: Color and cuts | in
STATUS: Chair 2 has one place tomorrow at 12. Write "me" and it's yours.
STATUS: New colors came in this morning. The 7G is back.
STATUS: The Thursday before the holidays is full. Wednesday still has six places.
FORM: What is it for? | Color; Highlights; Cut; Blow dry; A wedding
SNIPPET: What to know before highlights | Highlights take two and a half hours, with long hair three. Please come with dry hair that wasn't washed today.
SNIPPET: Where we are | 14 Orchard Lane, parking in the back, the door with the green sign.
FIRM: Wedding hall | Sends people before a wedding
FIRM: Store for hair colors | Brings the colors
NEWS: Before the holidays | Hi {first}, the week before the holidays is always full by Tuesday. Write a day now, and it's yours.
NEWS: A quiet morning | Hi {first}, on Mondays until 12 it's quiet by us. A good time for highlights, with a long coffee.
CAREFUL: Kleegr doesn't say which color fits whom. It keeps what went in last time, who's due, and which chair is open.
`;export{e as default};
