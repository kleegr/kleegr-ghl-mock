export default `
KIND: order
TRADE: Jewelry store | Sells, sizes and fixes rings, chains, bracelets, pearls and watches
NAME: Fourteen Karat
WORK: Order | Orders
STEP: Came in; Looking at stones; Price is out; At the bench; Ready; Picked up; Bought in the city
WAITS: Price is out | At the bench
PRICE: Ring sizing | 65 | 20 | Two sizes up or down
PRICE: Diamond ring, one carat | 5200 | 60 | The setting is made for the stone you pick
PRICE: Chain, 14 karat | 890 | 20 | Eighteen inches, not hollow
PRICE: Five gift watches | 1100 | 45 | For an office, a line engraved on the back
PRICE: Pearls on a new string | 75 | 45 | A knot between every two pearls
EXTRA: New watch battery | 15
EXTRA: Cleaning and shine | 25
QUIET: a diamond bracelet for a vort | 2350 | 11 | Hi {first}, the bracelet is still in my safe. Should I finish it for you? | I needed the kallah's size without asking her! Now I have it. Yes! | They needed the kallah's size, in secret.
OWES: an anniversary necklace | 1180 | 19 | Just paid it. It was a big success, so please don't say it wasn't paid!
CLAIM: a new stone in a ring | 140 | The stone fell out by itself! You put in a new one for free. | Lost stones aren't covered. Twice a year we check your ring for free. | I never came to let you check. Ok, put one in.
CALL: I got my mother's ring and it's two sizes too big. How long do you need for that? | Making a ring smaller
LIST: Envelopes in the safe | Envelope
COLUMN: Needed for | date
COLUMN: What to do | text
COLUMN: Metal | choice | White gold/Yellow gold/Silver/Steel
COLUMN: Price | money
STANDS: Waits for a stone/At the setter/Being polished/Ready/Picked up
ROW: Tennis bracelet | 0 | New clasp, two stones | White gold | 420 | Being polished
ROW: Grandmother's pin | -3 | The needle in the back | Yellow gold | 120 | At the setter
ROW: Ring with five stones | 2 | Number three is missing | White gold | 260 | Waits for a stone
ROW: Pearl necklace | 1 | New string and knots | Yellow gold | 75 | Being polished
ROW: Oval engagement ring | 6 | Six prongs, not four | White gold | 5200 | Waits for a stone
ROW: Watch with a cracked glass | 4 | New glass, battery | Steel | 95 | Being polished
ROW: Baby bracelet | 3 | Three letters on it | Yellow gold | 180 | At the setter
ROW: Wedding band | 0 | One size up | Yellow gold | 65 | Ready
ROW: Rope chain | -5 | Solder one link | Silver | 40 | Picked up
ACT: Waits for a stone | The stone is here | At the setter | Hi {first}, the stone for your {what} is here, and it matches. The setter has it now. | Can I see it before it goes in?
ACT: At the setter | It's back | Being polished | Hi {first}, your {what} is back from the setter. I counted every stone. Now it gets polished. | Count again, please!
ACT: Being polished | It's ready | Ready | Hi {first}, your {what} is ready, in a box with a ribbon, {price}. | Don't call the house, it's a surprise!
ACT: Ready | Picked up | Picked up | Hi {first}, wear it well! Bring your {what} in half a year, we check it for free. | It's not coming off any more
MESS: Is the bracelet ready? The vort is tonight and I have nothing to give | 1 | You take the glass off your eye and open the safe.
PAPER: Safe envelope | We write down every stone before you leave it here. Half now, half when you pick it up. A stone that gets lost later isn't covered.
HELLO: Is it something that's here in the safe, or are you looking for a present?
ASKS: Hi, my chain broke. I have both pieces. How much is it?
JOB: earrings for a sixteenth birthday | 340 | 1
JOB: a watch that stands still | 45 | 1
JOB: a ring from an old drawer | 65 | 1
JOB: old gold into something new | 1250 | 2
JOB: a pearl set for a kallah | 1650 | 2
JOB: a bracelet with six birthstones | 720 | 3
JOB: twelve gift watches | 2640 | 3
JOB: cuff links with letters | 280 | 4
JOB: a broken clasp | 55 | 5
JOB: a wide wedding band | 640 | 6
JOB: a two carat ring | 11800 | 7
VISIT: Look at three stones
VISIT: Measure a finger
VISIT: Drop off a pin
VISIT: Pick a gift watch
VISIT: Appraisal, whole box
VISIT: Pick up the present
VISIT: Old chains on the scale
CALENDAR: Rings and stones
CALENDAR: Repairs
CALENDAR: Pick up
CHAT: whatsapp | I need a present by tonight, about $300, and I have no idea | Three pictures are coming. All three fit in a small box | The middle one!
CHAT: sms | How do I find out the ring size in secret? | Bring one of the rings while nobody looks. Ten minutes, and it's back | Tomorrow at 10, during school
CHAT: email | We give watches to five workers after ten years. Can you put names on the back? | Yes, five for $1,100 with the names. It takes one week | Names are attached
CHAT: whatsapp | The city showed me the same one for less | Compare the papers of the stones, not the pictures. Bring theirs, I look for free | Fair, I'm coming in
CHAT: webchat | Do you buy old gold? How does it work?
CHAT: sms | The clasp opened again in the car
CHAT: instagram | Is that necklace long or short on a person?
TICKET: One earring is longer | I put them next to each other and the left one hangs lower. Am I seeing right?
TICKET: Watch is ten minutes slow | You changed the battery last week and it's still slow.
TICKET: Box without the ribbon | It was a present, and the box had no ribbon. Do you still have one?
TASK: Call the setter about the pin
TASK: Count the envelopes in the safe
TASK: Match a stone, three millimeters
TASK: Pearl string, the thin one
TASK: Send three pictures for tonight
TASK: Put out the vort tray
TASK: Weigh the old chains
PROJECT: Two ring checks a year | Everybody who bought a ring gets a text, comes in, and looks at the window.
PROJECT: Old gold day | People bring what's in the drawer, we weigh it in front of them.
REVIEW: 5 | They called me about a loose stone I didn't even see.
REVIEW: 5 | I came in with nothing in mind at four and had a present at ten after.
REVIEW: 4 | The pearls are beautiful again. It took two days longer than they said.
REVIEW: 5 | They sized three generations of rings for us in one week.
REVIEW: 2 | Nice store, but I asked for the price three times until I got it.
KNOW: How long does sizing take? | Two days, $65. If there are stones all around, a week.
KNOW: Can I bring it back? | A present, fourteen days, with the box. Not when it's engraved.
KNOW: Do you buy old gold? | Yes. We weigh it in front of you and pay the price of that day.
KNOW: Why did my ring turn yellow? | White gold needs a new coat every year or two. $60, ready tomorrow.
KNOW: Do you write an appraisal? | Yes, for the insurance, $95 for each piece. Three days.
GAP: Can you make one earring from a picture?
GAP: Do you rent out a set for a wedding?
RULE: Is there an occasion? | 2 days before Needed for | Hi {first}, your piece should be ready in two days. Is it a present? Then I wrap it.
RULE: At the bench | moves to At the bench | Hi {first}, thank you! Your order went to the bench today. You get a picture before it's polished.
RULE: Check the stones | moves to Picked up | Hi {first}, twice a year we check your stones for free. It takes two minutes. Just walk in.
TEAM: Counter | in
TEAM: Bench | in
TEAM: Watches and pearls | in
STATUS: Before and after: the same ring, forty years later. Only cleaned.
STATUS: Shake your ring next to your ear. If you hear something, come in.
STATUS: Vort tonight and nothing in the hand? We answer until six.
FORM: What are you looking for? | A present; Fix something; Ring size; An engagement; Sell old gold
SNIPPET: The ring size, in secret | Hi {first}, bring a ring that fits, or press it into a bar of soap. I measure the soap.
SNIPPET: Before you leave it here | We write every stone on the envelope, you get a picture of it, and it goes in the safe.
FIRM: Office | Watches after ten years of work
FIRM: School | A gift for a teacher
NEWS: Two minutes | Hi {first}, it's half a year since you got your ring. Come in, we check every stone for free.
NEWS: Mother's old ring | Hi {first}, bring your mother's old ring this week. Cleaned, polished and in a box, $25.
CAREFUL: Kleegr doesn't know what a stone is worth. It keeps what's in each envelope, what it costs and who it's for, and it knows when something is a surprise.
HEARS: jewelry, jewelry store, jeweler, jewelers, jewellery, diamonds, diamond rings, engagement rings, watch repair, sell gold, buy gold, wedding rings | rings, watches, gold, bracelets, necklaces
`;
