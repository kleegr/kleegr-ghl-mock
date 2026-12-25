export default `
KIND: order
TRADE: Translations and notary | Translates papers so that offices take them, and notarizes signatures
NAME: Signed & Said
WORK: Paper | Papers
STEP: Sent a picture; Counted the pages; Price is out; On the desk; Stamped; Picked up; Used the computer
WAITS: Price is out | On the desk
PRICE: One page, signed and stamped | 45 | 30 | For schools, passports and courts
PRICE: Birth certificate, both sides | 65 | 45
PRICE: Same day, on top | 60 | 0
PRICE: Contract, up to ten pages | 420 | 180 | For companies, both languages side by side
PRICE: Notary, one signature | 2 | 10 | Bring an ID that's still good
EXTRA: Notary comes to you | 75
EXTRA: One more original, stamped | 15
QUIET: school papers from Belgium, five pages | 225 | 13 | Hi {first}, for the school papers a good picture is enough. Should I start? | A picture is enough? We emptied three closets for the original! Yes, start! | They were looking all over the house for the original.
OWES: a lease in two languages | 420 | 18 | Just paid it. The bill was inside the lease, behind page nine!
CLAIM: one new page after the stamp | 25 | It's one letter in my name! That costs $25? | You check every name before the stamp. After it, a new page is $25. | Ok, I looked too fast. It's an i and not a y.
CALL: I have a Hebrew birth certificate, and the passport office wants English. How fast is that? | a Hebrew birth certificate
LIST: Papers in work | Paper
COLUMN: Promised for | date
COLUMN: From what to what | text
COLUMN: Pages | number
COLUMN: Price | money
STANDS: Can't read it/On the desk/Check the names/Ready/Picked up
ROW: The report card from Antwerp | -2 | French to English | 6 | 270 | On the desk
ROW: The birth certificate from Israel | 0 | Hebrew to English | 2 | 65 | Check the names
ROW: The lease for the store | 2 | English to Spanish | 9 | 420 | On the desk
ROW: The letter from a grandfather | 5 | Yiddish by hand | 3 | 135 | Can't read it
ROW: The diploma with the seal | 1 | Russian to English | 1 | 45 | Ready
ROW: The power of attorney | 1 | English to Hebrew | 4 | 180 | Check the names
ROW: The driver's license | 0 | Ukrainian to English | 1 | 45 | Can't read it
ROW: The contract for matzah boxes | 7 | English to Hebrew | 8 | 420 | On the desk
ROW: The camp form | -1 | Only a signature | 1 | 2 | Picked up
ACT: Can't read it | I can read it | On the desk | Hi {first}, now I can read {what}. It's {price}, and it's next in line. | The first picture was my son's thumb
ACT: On the desk | Send the names | Check the names | Hi {first}, {what} is translated. Please check every name, letter by letter, before I put the stamp on. | One letter is wrong. Good that you asked!
ACT: Check the names | It's stamped | Ready | Hi {first}, {what} is signed, stamped and ready. Take the original along too, they always ask. | You saved me. I'm there in ten minutes!
ACT: Ready | Picked up | Picked up | Hi {first}, I keep a copy of {what} for a year, in case somebody puts coffee on it. | That somebody is me. Thank you!
MESS: My passport appointment is tomorrow at nine. Is the paper stamped? | 2 | You're in the middle of a long sentence, and it's gone.
PAPER: Order slip | $45 a page, ready in two days. We translate what stands there, also when it's wrong. What nobody picks up, we keep for a year.
HELLO: Is it something to translate, or do you need a signature notarized?
ASKS: Hi, can you notarize this for my father? He's in Florida right now
JOB: a birth certificate, tomorrow | 125 | 1
JOB: three report cards | 270 | 1
JOB: a letter nobody can read | 135 | 1
JOB: a menu in Spanish | 180 | 2
JOB: papers for a new passport | 110 | 2
JOB: a manual, forty pages | 1600 | 3
JOB: a yeshiva letter in English | 90 | 3
JOB: a rental contract in Hebrew | 420 | 4
JOB: a diploma from Odessa | 45 | 5
JOB: a work letter, Spanish | 45 | 6
JOB: a page the computer did | 45 | 7
VISIT: Sign six pages, two people
VISIT: Pick up the diploma
VISIT: Come to the office, notary
VISIT: Bring in the old letters
VISIT: Check the names together
VISIT: House papers, notary at home
VISIT: Pick up, before the passport
CALENDAR: Notary
CALENDAR: Pick up
CALENDAR: House calls
CHAT: whatsapp | Here's the picture | I see half a page and a cup of tea. Once more, please, all four corners | Is this better?
CHAT: sms | Can I bring my mother's paper and sign for her? | No, for the notary she has to sit here herself, with an ID | Then we both come at 4
CHAT: email | We have a contract, 8 pages, English to Hebrew. What does it cost and how long? | $420, both languages side by side, in four days | Please start, it's attached
CHAT: whatsapp | How do you write my name? On every paper it's different | The way it is in your passport. Send me a picture of that page | Good that somebody finally asks
CHAT: sms | They sent me back, there's a stamp missing from the state. What's that?
CHAT: whatsapp | Do you also do Hungarian?
CHAT: webchat | Can we do the notary over video?
TICKET: Name isn't like the passport | In the passport it's with ch and on your paper it's with h. They won't take it.
TICKET: Page two is missing | There are three stamps, but I count only two pages. Where's the back side?
TICKET: The school wants it sealed | They want it in a closed envelope from you, and not from my hand.
TASK: Birth certificate first, passport tomorrow
TASK: Find somebody for Hungarian
TASK: New ink for the stamp
TASK: Read the lease again, page 6
TASK: Ask who the letter is from
TASK: Notary book, enter yesterday
TASK: Call who didn't pick up
PROJECT: Papers that always come back | Birth certificates, licenses and report cards, half written already.
PROJECT: Four more languages | People for Hungarian, Polish, Arabic and Portuguese, who answer the same day.
REVIEW: 5 | The passport office sent me back twice. With this paper they didn't even look up.
REVIEW: 5 | They read my grandfather's letters to me. My whole family sat there and listened.
REVIEW: 4 | Very exact. I had to come back with an ID that isn't from 2014.
REVIEW: 5 | They found that my birthday was wrong in the original. For thirty years!
REVIEW: 2 | Good translation, but I came to pick it up and it still needed the stamp.
KNOW: What does the notary cost? | $2 a signature, that's the state's price. If we come to you, $75 more.
KNOW: Do I have to come myself? | For the notary yes, with an ID from the last 10 years. For a translation, no.
KNOW: How long does it take? | One or two pages take two days. The same day costs $60 more.
KNOW: Which languages do you do? | Hebrew, Yiddish, Spanish, French and Russian for $45 a page. Others take about five days.
KNOW: Will the office take it? | Yes, that's what the signed page is for. If they don't, we fix it, no charge.
GAP: Can you come along to the appointment and translate?
GAP: Can you notarize something in another language?
RULE: Tomorrow it's ready | 1 day before Promised for | Hi {first}, tomorrow your paper is ready. Did you check the names? After the stamp I can't change a letter.
RULE: It's stamped | moves to Stamped | Hi {first}, your paper is stamped and lies in an envelope with your name. Please don't fold it.
RULE: How is it in the passport | moves to On the desk | Hi {first}, I'm starting. Please send me how the names are written in the passport, a picture is enough.
TEAM: Counter and notary | in
TEAM: Translator | in
TEAM: Second reader | in
STATUS: Before you laminate a birth certificate: don't. Nobody can put a stamp on it.
STATUS: Notary today until 6. Bring your ID, and please don't sign at home.
STATUS: Today I read a love letter from 1931. No, I don't say whose.
FORM: What do you have? | Birth certificate; School papers; A contract; Something to sign; Something nobody can read
SNIPPET: A good picture | Hi {first}, lay it on the table by the window, all four corners in the picture, and also the back.
SNIPPET: Don't sign yet | Please come with the paper not signed. The notary has to see you sign it, $2 a signature.
FIRM: Law Office | Contracts and letters, every week
FIRM: Importer | Labels and papers in two languages
NEWS: Passports before the summer | Hi {first}, are you flying in the summer? If a birth certificate has to be translated, send me the picture now and not in June.
NEWS: School papers | Hi {first}, new school, new country? Report cards from everywhere, $45 a page, ready in two days.
CAREFUL: Kleegr doesn't translate papers and doesn't notarize. Never say that an office will accept something, and give no advice about what a paper means.
HEARS: translator, translators, translation, translations, translate documents, translate papers, notary, notary public, notarize, notarizing, apostille | translate, translating, documents, languages
`;
