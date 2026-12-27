export default `
KIND: order
TRADE: Picture framing | Frames paintings, photos, kesubos, diplomas and mirrors, and hangs them too
NAME: Hang It Straight
WORK: Frame | Frames
STEP: Brought in; Picked the wood; Price is out; Being framed; Wrapped; On the wall; Stayed in the tube
WAITS: Price is out | Being framed
PRICE: Frame with glass | 145 | 30 | For a photo or a diploma
PRICE: Big painting on canvas | 440 | 45 | Wide frame, with a wire on the back
PRICE: Two mats and sun glass | 390 | 60 | For a kesubah or an old letter, so the ink stays
PRICE: Ten frames for an office | 1350 | 60 | All the same, hung in one line
PRICE: New glass, old frame | 65 | 15
EXTRA: Glass you don't see | 85
EXTRA: We hang it by you | 95
QUIET: a frame for a family picture | 460 | 24 | Hi {first}, your family picture is still in our drawer. Black frame or gold? | First we had to paint the wall! It's dry now. The gold one, yes. | They wanted to paint the wall first.
OWES: ten frames for an office | 1350 | 29 | Just paid it. I walk past those frames every day and still forgot!
CLAIM: another glass on a painting | 85 | I only see the lamp in it! You change the glass for free. | Regular glass shines in the light. Glass you don't see is $85 more. | Yes, I took the regular one. Ok, change it.
CALL: My picture fell down and the glass is all over the hallway. Can you save it? | A fallen frame
LIST: Frames in work | Frame
COLUMN: Promised for | date
COLUMN: Wood and mat | text
COLUMN: Size | text
COLUMN: Price | money
STANDS: Waits for the wood/Being cut/Glass goes in/Wrapped/On the wall
ROW: Big lake painting | 0 | Dark walnut, no mat | 40 by 60 | 520 | Glass goes in
ROW: Kesubah with flowers | 3 | Thin silver line, two mats | 20 by 26 | 390 | Being cut
ROW: Map of the old town | -2 | Black, cream mat | 24 by 36 | 310 | Waits for the wood
ROW: Law school diploma | 1 | Cherry, blue mat | 11 by 14 | 145 | Being cut
ROW: First drawing, signed in crayon | 4 | White, wide mat | 9 by 12 | 145 | Waits for the wood
ROW: Round hallway mirror | 6 | Brass look | 30 across | 280 | Waits for the wood
ROW: Finished puzzle | 2 | Thin black, no glass | 27 by 38 | 210 | Glass goes in
ROW: Wedding picture | 0 | White with a silver edge | 16 by 20 | 230 | Wrapped
ROW: Needlepoint from an aunt | -5 | Oak, stretched first | 14 by 14 | 195 | On the wall
ACT: Waits for the wood | The wood came | Being cut | Hi {first}, the wood for your {what} is here. We measure two times and cut one time. | Measure three times, please!
ACT: Being cut | The frame is closed | Glass goes in | Hi {first}, the frame for your {what} is together. Now it goes in, without one speck of dust. | How do you even do that?
ACT: Glass goes in | It's wrapped | Wrapped | Hi {first}, your {what} is ready and wrapped, {price}. Bring the car where it fits flat. | Wrapped too? You're saving my evening!
ACT: Wrapped | Picked up | On the wall | Hi {first}, hang your {what} at eye level, with two nails. With one it's crooked by tomorrow. | We have three holes already, none is right
MESS: Is the painting ready? It's the present, and we're leaving in ten minutes | 1 | You put the glass down very slowly and go look.
PAPER: Frame order | Half now, half when it's wrapped. The wood is cut only for your picture, so it can't go back. Glass you don't see is $85 more.
HELLO: Do you have the picture in your hand, and how big is it more or less?
ASKS: Hi, why does a frame cost more than the picture? I have a poster
JOB: a poster from a trip | 165 | 1
JOB: six pictures up the stairs | 870 | 1
JOB: diplomas for a dentist's hallway | 725 | 1
JOB: a shirt under glass | 340 | 2
JOB: a mirror over a fireplace | 480 | 2
JOB: a family tree, five feet wide | 610 | 3
JOB: twelve pictures for a waiting room | 1620 | 3
JOB: a letter in old handwriting | 210 | 4
JOB: glass for the zaide's picture | 65 | 5
JOB: a painting from a flea market | 440 | 6
JOB: a photo for a store frame | 145 | 7
VISIT: Pick wood and mat
VISIT: Lay out six pictures
VISIT: Hang ten frames, office
VISIT: Bring the diploma
VISIT: Compare three kinds of glass
VISIT: Measure over the couch
VISIT: Pick up the mirror
CALENDAR: Pick a frame
CALENDAR: Hanging
CALENDAR: Pick up
CHAT: whatsapp | Black or wood? I'm asking everybody and everybody says something else | Send me a picture of your couch. The frame goes with the room | Couch is grey, wood it is
CHAT: sms | It's still rolled up in a tube since the summer | Bring the tube. We lay it flat for two days first | That tube is embarrassed already
CHAT: email | We have ten certificates for the hallway. What does it cost with hanging? | $1,350, same frame, one line. Hanging is $95 | Please, before the inspector visits us
CHAT: whatsapp | Is the sun bad for a kesubah? | Yes, the ink gets pale. Take the glass against sun, it's in the price | Then that one
CHAT: webchat | Do you frame three-dimensional things, like a baby shoe?
CHAT: sms | I measured without the white edge, is that right?
CHAT: instagram | Is that frame gold or brass?
TICKET: A hair under the glass | There's a tiny hair under the glass, right on the face. Now I only see that.
TICKET: It hangs crooked | I straighten it every morning and at night it's crooked again.
TICKET: Corner came open | One corner has a gap since the heat is on. Can you close it?
TASK: Ask about the black wood again
TASK: Cut two mats for the kesubah
TASK: Glass, large sheets, order four
TASK: Flatten the poster under the books
TASK: Hooks and wire, new box
TASK: Clean the window samples
TASK: Look for the owner of the tube
PROJECT: A wall that shows glass | The same picture four times, each with another glass, next to a lamp.
PROJECT: The drawer | Nineteen pictures nobody decided on. One text to each of them.
REVIEW: 5 | A drawing from my five year old looks like it's worth a million.
REVIEW: 5 | They hung six pictures up the stairs. I tried that for three years.
REVIEW: 4 | Not cheap, but I stop in front of it every time.
REVIEW: 5 | The glass was in a hundred pieces and the picture has not one scratch.
REVIEW: 2 | Nice frame, but I picked black and got very dark brown.
KNOW: Why does it cost that much? | It's cut only for your picture, by hand. A photo starts at $145 with glass.
KNOW: When can I hang it? | About ten days. If the wood is here, three.
KNOW: Which glass do I need? | If there's a window or a lamp across from it, the one you don't see. $85 more.
KNOW: Do you hang it too? | Yes, $95 for up to five pictures, with the right hooks.
KNOW: Can you use my old frame? | If the corners are strong, yes. A new glass is $65, a new mat $40.
GAP: Do you clean old paintings?
GAP: Can you print the photo too, from my phone?
RULE: Find the spot | 1 day before Promised for | Hi {first}, your frame is ready soon. Hold a newspaper of that size on the wall, then you know.
RULE: Now it's being cut | moves to Being framed | Hi {first}, thank you! The wood gets cut to your size now. About ten days, and you hear from us.
RULE: How does it look? | moves to On the wall | Hi {first}, send us a picture of it on your wall? We like to see where they live.
TEAM: Counter and samples | in
TEAM: Saw and glass | in
TEAM: Hanging | out
STATUS: Same picture, another frame. It looks like you bought it in a gallery.
STATUS: What's behind your closet door, rolled up since 2019? Bring the tube.
STATUS: A whole staircase today. Eleven frames and one ladder.
FORM: What do you want to frame? | A photo; A painting; A kesubah or diploma; A mirror; Something strange
SNIPPET: How to measure | Hi {first}, measure only what you want to see, without the edge. The frame comes on top of that.
SNIPPET: Which glass | Across from a window take the glass you don't see. In a hallway the regular one is fine.
FIRM: Office | Certificates, all in one line
FIRM: Painter | Frames for every new canvas
NEWS: The tube | Hi {first}, whatever is still rolled up at home: bring it this month, we lay it flat for free.
NEWS: Wedding pictures | Hi {first}, are the wedding pictures still only on the phone? Pick one, we do the wall.
CAREFUL: Kleegr doesn't pick a frame and doesn't know if a picture is worth something. It keeps the wood, the glass, the size and the price that somebody said yes to.
HEARS: picture framing, picture frames, picture frame, framing shop, frame shop, frame store, frame pictures, custom frames, custom framing, framed pictures, frame maker | framing, frames, mirrors
`;
