/** What the AI can do with a dashboard besides making and changing it: it goes out by itself, or once now. */
import { str, yes } from '@/assistant/rows';
import { hourSaid } from '@/data/hourSaid';
import { worker } from '@/assistant/hands/office';
import { Problem, type Command } from '@/assistant/types';
import { keepPlan, planOf, planWords, saidNext, sendBoard, type BoardPlan } from '@/store/boards';
import { useStore } from '@/store/useStore';

export const commands: Command[] = [
  { name: 'dashboard.send', does: 'sends the numbers of a dashboard to him or his people, once now or by itself: "send me the dashboard every Monday at eight"', needs: { 'which?': 'its name, else the one that\'s open', 'to?': 'names with ; between, or everybody. None = him', 'how_often?': 'now, every day, every week, every month', 'day?': 'Monday, or the 1st', 'at?': 'the hour', 'stop?': 'yes' }, screen: '/', run(a, c) {
    const s = c.store(), w = str(a.which).toLowerCase(), d = (w && s.dashboards.find((x) => x.name.toLowerCase().includes(w))) || s.dashboards.find((x) => x.id === s.dashboardOn) || s.dashboards[0]; if (!d) throw new Problem('There\'s no dashboard.'); if (yes(a.stop)) { if (!planOf(s, d.id)?.on) throw new Problem(`"${d.name}" doesn't go out by itself.`); keepPlan(s, d.id); return { did: `"${d.name}" doesn't go out by itself any more` }; }
    const who = str(a.to), l = !who || /^(me|myself|him|to me)$/i.test(who) ? s.users.filter((u) => u.isCurrentUser) : /every|all|team/i.test(who) ? s.users : who.split(/;|,| and /).map((x) => x.trim()).filter(Boolean).map((x) => (/^(me|myself)$/i.test(x) ? s.users.find((u) => u.isCurrentUser)! : worker(c, x))), to = l.map((u) => u.id), day = str(a.day).toLowerCase(), often = `${str(a.how_often)} ${day}`.toLowerCase(), names = l.map((u) => (u.isCurrentUser ? 'you' : u.name)).join(' and ');
    if (!/every|daily|weekly|monthly|each|day\b|week|month/.test(often) || /\bnow|once\b/.test(often)) { const r = sendBoard(useStore.getState, d.id, to); if (!r) throw new Problem('To whom?'); return { did: `"${d.name}" went out to ${names}, it stands in the bell: ${r.line}` }; }
    const wd = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri'].findIndex((x) => often.includes(x)), n = Number(day.match(/\d+/)?.[0]), at = str(a.at) ? hourSaid(str(a.at)) : undefined, old = planOf(s, d.id), p: BoardPlan = { on: true, how: /month/.test(often) ? 'month' : wd >= 0 || /week/.test(often) ? 'week' : 'day', day: wd >= 0 ? wd : old?.day ?? 1, date: n >= 1 && n <= 31 ? n : old?.date ?? 1, at: at ?? old?.at ?? 480, to }; keepPlan(s, d.id, p); return { did: `"${d.name}" goes to ${names} ${planWords(p)}. The next one: ${saidNext(p)}` };
  } },
];
