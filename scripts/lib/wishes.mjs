/** Sixty wishes, said by owners nobody asked before: builders, big stores, wholesalers, offices. `said` = his words, `when` and `steps` = the way the AI writes them down, `then` = what he says afterwards. */
export const WISHES = [
  { trade: 'construction', said: 'What if I do not want to receive phone calls every Tuesday?', when: 'somebody calls us', steps: "if it's Tuesday [ voicemail: You've reached {business}. On Tuesdays we're out on the jobs. Leave a message, and you hear from us Wednesday morning. ; text: Hi {first}, this is {business}. We got your call. You hear from us Wednesday morning. If it can't wait, just write here. ; task Rivky: Call {first} back Wednesday morning ] else [ ring: the office ]",
    has: ['ivr', "It's Tuesday", 'Take a voicemail', 'Ring'], tried: /as if it were Tuesday.*leaves a message.*Wednesday/s, other: [{ day: 'Monday' }, /Monday.*Rings/s],
    then: [['No, only for new customers', /It's Tuesday and it's a new customer/i], ['change that to Wednesday', /It's Wednesday[\s\S]*Thursday morning/, [{}, /as if it were Wednesday/]], ['and on Thursday too', /Wednesday or Thursday/]] },
];
