export const AREAS = ["Career", "Wealth", "Health", "Love", "Mind", "Home", "Joy & travel"];
export const FEELS = ["radiant","free","calm","magnetic","abundant","proud","adored","grounded","bold","playful","rested","powerful","elegant","inspired","safe","expansive"];
export const MOODS = ["radiant","calm","tender","bold","dreamy","grounded","joyful","quiet"];
export const AFFIRMATIONS: Record<string,string> = {
  Career: "I am paid beautifully for work I love",
  Wealth: "Money flows to me and I let it grow",
  Health: "My body is strong, rested and cared for",
  Love: "I am adored, and I give love freely",
  Mind: "I trust myself completely",
  Home: "My home is calm, light and entirely mine",
  "Joy & travel": "I collect places, flavours and moments",
};
export const HABIT_LIBRARY = [
  ["Morning pages","Mind"],["Meditate ten minutes","Mind"],["Strength training","Health"],
  ["Evening walk","Health"],["Save before spending","Wealth"],["Inbox to zero","Career"],
  ["Cook something beautiful","Home"],["Stretch before bed","Health"],["Read before sleep","Mind"],
  ["Water the plants","Home"],["Plan tomorrow tonight","Career"],["Text a friend","Love"],
];
export const PROMPTS = [
  "What would the most rested version of you do today?",
  "Where in your life are you already living the dream?",
  "What are you ready to stop carrying?",
  "Describe a small luxury you can give yourself this week.",
  "What does your future self thank you for starting now?",
  "Which room of your life needs light let in?",
  "What would you do if you trusted yourself completely?",
  "Name three things your body did for you today.",
  "What does abundance look like on an ordinary Tuesday?",
  "Who makes you feel most like yourself, and why?",
  "What are you becoming, slowly and surely?",
  "Write a love letter to the woman you were last year.",
];
export const SECTIONS = ["Overview","Calendar","Vision","Goals","Habits","Week","Today","Wealth","Time","Library","Letter Jar","Journal"];

export function parseKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function toKey(dt: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
}
export function addDays(key: string, n: number) {
  const dt = parseKey(key); dt.setDate(dt.getDate() + n); return toKey(dt);
}
export function fmtDay(key: string) {
  return parseKey(key).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
export function fmtShort(key: string) {
  return parseKey(key).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
/* India time (Asia/Kolkata, IST) — the planner's only clock. */
export function indiaParts(now: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((x) => x.type === t)?.value || 0);
  const p2 = (n: number) => String(n).padStart(2, "0");
  return {
    key: `${get("year")}-${p2(get("month"))}-${p2(get("day"))}`,
    hour: get("hour") % 24, minute: get("minute"), second: get("second"),
  };
}
export const indiaTodayKey = () => indiaParts().key;
export function indiaTimeLabel(now: Date = new Date()) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", hour12: true,
  }).format(now).toUpperCase();
}
export const uid = () => Math.random().toString(36).slice(2, 9);
export const money = (n: number, cur = "€") =>
  cur + Math.round(n).toLocaleString("en-GB");

const TODAY = indiaTodayKey();

function habitHistory(seed: number, density: number) {
  const days: Record<string, boolean> = {};
  for (let off = 0; off < 210; off++) {
    const v = (off * 7 + seed * 13 + ((off * off) % 11)) % 10;
    if (v < density) days[addDays(TODAY, -off)] = true;
  }
  return days;
}
const habit = (name: string, area: string, seed: number, density: number) =>
  ({ id: uid(), name, area, days: habitHistory(seed, density) });

const goal = (area: string, title: string, why: string, current: number, target: number, unit: string, doneQ: number, ms: string[]) =>
  ({ id: uid(), area, title, why, current, target, unit,
     milestones: ms.map((label, i) => ({ label, done: i < doneQ })) });

const book = (title: string, author: string, pages: number, status: string, page = 0, rating = 0, finished = "") =>
  ({ id: uid(), title, author, pages, status, page, rating, finished });

/* Merge a saved planner over the defaults, one level deep for the
   nested settings objects, so older saves missing newer fields
   (a jar, a diary cover, a board's words) open instead of crashing.
   Collections and date-keyed records replace the defaults whole. */
export function normalizePlanner(raw: any): any {
  const base = defaultPlanner();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return base;
  const out: any = { ...base, ...raw };
  const mergeObj = (key: string) => {
    out[key] = raw[key] && typeof raw[key] === "object" && !Array.isArray(raw[key])
      ? { ...base[key], ...raw[key] } : base[key];
  };
  ["sealed", "review", "ratings", "connected", "journal"].forEach(mergeObj);
  out.vision = raw.vision && typeof raw.vision === "object" ? {
    ...base.vision, ...raw.vision,
    affirmations: { ...base.vision.affirmations, ...(raw.vision.affirmations || {}) },
    frames: { ...base.vision.frames, ...(raw.vision.frames || {}) },
  } : base.vision;
  AREAS.forEach((a) => { if (!Array.isArray(out.vision.frames[a])) out.vision.frames[a] = base.vision.frames[a]; });
  if (!AREAS.includes(out.vision.board)) out.vision.board = base.vision.board;
  out.wealth = raw.wealth && typeof raw.wealth === "object" ? {
    ...base.wealth, ...raw.wealth,
    targets: { ...base.wealth.targets, ...(raw.wealth.targets || {}) },
    jar: { ...base.wealth.jar, ...(raw.wealth.jar || {}) },
    months: Array.isArray(raw.wealth.months) ? raw.wealth.months : base.wealth.months,
    spending: Array.isArray(raw.wealth.spending) ? raw.wealth.spending : base.wealth.spending,
  } : base.wealth;
  if (!Array.isArray(out.journal.entries)) out.journal.entries = base.journal.entries;
  if (out.journal.pages !== undefined && !Array.isArray(out.journal.pages)) delete out.journal.pages;
  ["challenges", "groceries", "supplements", "people", "birthdays", "trips", "countdowns",
   "bigThree", "feels", "goals", "habits", "grateful", "morning", "evening",
   "timeItems", "books", "letters", "moodBoard", "sleepNights"].forEach((key) => {
    if (!Array.isArray(out[key])) out[key] = base[key];
  });
  if (!out.schedule || typeof out.schedule !== "object" || Array.isArray(out.schedule)) out.schedule = base.schedule;
  if (!out.checkins || typeof out.checkins !== "object" || Array.isArray(out.checkins)) out.checkins = {};
  return out;
}

/* A new India day starts fresh: water, steps, supplement and ritual
   ticks, challenge "done today" flags, gestures, the closed day and
   its win all reset, and last night joins the sleep week. Saves from
   before this existed keep today's values the first time they open. */
export function rollDaily(state: any, today: string): any {
  if (!state.dailyDate) { state.dailyDate = today; return state; }
  if (state.dailyDate === today) return state;
  state.dailyDate = today;
  state.water = 0;
  state.steps = 0;
  state.dayClosed = false;
  state.dayWin = "";
  state.oneThingDone = false;
  (state.supplements || []).forEach((x: any) => { x.done = false; });
  (state.challenges || []).forEach((x: any) => { x.doneToday = false; x.slipped = false; });
  (state.morning || []).forEach((x: any) => { x.done = false; });
  (state.evening || []).forEach((x: any) => { x.done = false; });
  (state.people || []).forEach((x: any) => { x.done = false; });
  const nights = Array.isArray(state.sleepNights) ? [...state.sleepNights] : [];
  nights.push(state.sleepHours ?? 7);
  state.sleepNights = nights.slice(-7);
  return state;
}

export function defaultPlanner(): any {
  return {
    preview: true,
    dailyDate: TODAY,
    name: "Sofia", word: "Expansion",
    intention: "I lead with calm, I build with intention, and I let myself enjoy it.",
    date: TODAY, mood: "radiant", energy: 7, water: 5, waterGoal: 8, steps: 6420, stepsGoal: 10000,
    sleepHours: 7.5, sleepNights: [6.5, 7, 8, 7.5, 6, 8.5, 7.5], bedTime: "23:00", wakeTime: "06:30",
    dayWin: "", checkins: {},
    workoutDoneDate: null,
    breatheMin: 5, breatheDone: 3, focusGarden: 14, dayClosed: false,
    challenges: [
      { id: uid(), name: "Morning pages", days: 21, doneToday: true },
      { id: uid(), name: "No phone first hour", days: 9, doneToday: false },
      { id: uid(), name: "Ten thousand steps", days: 34, doneToday: false },
      { id: uid(), name: "Lights out by 23:00", days: 5, doneToday: false },
    ],
    groceries: [
      { id: uid(), name: "Branzino fillets", done: false },
      { id: uid(), name: "Lemons & rocket", done: true },
      { id: uid(), name: "Baby potatoes", done: false },
      { id: uid(), name: "Jasmine rice", done: false },
      { id: uid(), name: "Fresh mint", done: true },
    ],
    meal: "Branzino, lemon potatoes and rocket",
    supplements: [
      { id: uid(), name: "Vitamin D3", time: "08:00", dose: "1 capsule", done: true, c1: "#E9C87E", c2: "#FFF3D6" },
      { id: uid(), name: "Omega-3", time: "08:00", dose: "1 softgel", done: true, c1: "#D7C19D", c2: "#F6EFDF" },
      { id: uid(), name: "Collagen", time: "08:30", dose: "1 scoop", done: false, c1: "#E8B4BC", c2: "#FFF6EC" },
      { id: uid(), name: "Magnesium", time: "22:00", dose: "1 tablet", done: true, c1: "#C9B8D9", c2: "#F3EDE3" },
    ],
    people: [
      { id: uid(), name: "Mum", gesture: "Call with the Lisbon photos", done: false },
      { id: uid(), name: "Giulia", gesture: "Send the book she mentioned", done: true },
      { id: uid(), name: "Marco", gesture: "Book the little trattoria", done: false },
      { id: uid(), name: "My sister", gesture: "Voice note, no reason", done: false },
    ],
    connected: { calendar: true, mail: false, body: true },
    ratings: { Career: 8, Wealth: 7, Health: 6, Love: 9, Mind: 7, Home: 6, "Joy & travel": 5 },
    fulfilled: 8,
    birthdays: [
      { id: uid(), name: "Giulia", date: addDays(TODAY, 7), gift: "Silk scarf", age: 32, lit: false },
      { id: uid(), name: "Mum", date: addDays(TODAY, 20), gift: "Garden roses", age: 63, lit: false },
      { id: uid(), name: "Marco", date: addDays(TODAY, 96), gift: "Vinyl he loves", age: 35, lit: false },
    ],
    trips: [
      { id: uid(), name: "Lisbon", date: addDays(TODAY, 11), packing: [
        { id: uid(), name: "Linen dresses", done: true },
        { id: uid(), name: "Gold jhumkas", done: true },
        { id: uid(), name: "Swimsuit", done: false },
        { id: uid(), name: "Book for the flight", done: false },
      ]},
      { id: uid(), name: "Amalfi with the girls", date: addDays(TODAY, 61), packing: [
        { id: uid(), name: "Sun hat", done: false },
        { id: uid(), name: "Evening sandals", done: false },
      ]},
    ],
    countdowns: [
      { id: uid(), name: "Lisbon trip", date: addDays(TODAY, 11) },
      { id: uid(), name: "Offer launch day", date: addDays(TODAY, 17) },
      { id: uid(), name: "Our anniversary", date: addDays(TODAY, 90) },
      { id: uid(), name: "Amalfi with the girls", date: addDays(TODAY, 61) },
      { id: uid(), name: "Half marathon Rome", date: addDays(TODAY, 125) },
    ],
    bigThree: [
      { title: "Finish the offer page", done: false },
      { title: "Book Lisbon flights", done: true },
      { title: "Three Reformer classes", done: false },
    ],
    feels: ["radiant","free","magnetic","abundant","grounded","elegant","powerful"],
    sealed: { opened: false, text: "Dear me, I hope you kept the mornings. I hope you still write before the world wakes, still wear the gold, still say yes to the trips and no to what shrinks you. Whatever this year became, I am proud of the woman who lived it. — Sofia, January" },
    vision: { board: "Career", affirmations: { ...AFFIRMATIONS }, frames: Object.fromEntries(AREAS.map(a => [a, [null,null,null,null,null,null]])) },
    sandukPhoto: null,
    moodBoard: [null, null, null, null, null, null, null],
    moodCaption: "my 2027 mood ♡",
    goals: [
      goal("Career","Launch my signature advisory offer","Work that pays beautifully and leaves my mornings mine.",5,12,"clients",2,["Shape the offer","First three clients","Waitlist opens","Twelve clients, calmly"]),
      goal("Wealth","Invest thirty thousand","Future me deserves options.",14500,30000,"€",2,["Automate monthly","First 10k in","Review & rebalance","30k invested"]),
      goal("Health","A strong, rested body","Energy is the real luxury.",74,150,"workouts",1,["Reformer habit","First pull-up","Half marathon","150 workouts"]),
      goal("Love","A real date night every week","Us, on purpose, every week.",22,50,"dates",2,["Standing Friday","Try 10 new places","Weekend away","50 dates"]),
      goal("Joy & travel","Four trips that feel like me","Collect places, flavours and moments.",2,4,"trips",2,["Lisbon booked","Amalfi booked","Autumn city break","Winter sun"]),
      goal("Mind","Read twenty-four books","A mind furnished like a palace library.",11,24,"books",2,["Six by spring","Twelve by summer","Eighteen by autumn","Twenty-four"]),
      goal("Home","A home that feels like a hotel","Calm, light and entirely mine.",40,100,"% there",1,["Bedroom sanctuary","Reading corner","Gallery wall","Guest-ready"]),
    ],
    habits: [
      habit("Reformer pilates","Health",1,5), habit("Read twenty pages","Mind",2,7),
      habit("No phone first hour","Mind",3,6), habit("Deep work block","Career",4,6),
      habit("Asleep by 23:00","Health",5,5), habit("Check my numbers","Wealth",6,4),
      habit("Ten thousand steps","Health",7,6), habit("Call someone I love","Love",8,4),
      habit("Skincare ritual","Health",9,8),
    ],
    schedule: {
      [TODAY]: [
        { id: uid(), time: "07:00", title: "Morning pages & jasmine tea", area: "Mind", done: true },
        { id: uid(), time: "08:30", title: "Reformer pilates", area: "Health", done: true },
        { id: uid(), time: "10:00", title: "Deep work — offer page", area: "Career", done: false },
        { id: uid(), time: "13:00", title: "Lunch with Giulia", area: "Love", done: false },
        { id: uid(), time: "16:00", title: "Check my numbers", area: "Wealth", done: false },
        { id: uid(), time: "19:30", title: "Cook branzino, call Mum", area: "Home", done: false },
      ],
      [addDays(TODAY, 1)]: [
        { id: uid(), time: "09:00", title: "Client call — advisory", area: "Career", done: false },
        { id: uid(), time: "17:30", title: "Evening walk, ten thousand steps", area: "Health", done: false },
      ],
      [addDays(TODAY, 2)]: [
        { id: uid(), time: "10:00", title: "Write the launch letter", area: "Career", done: false },
        { id: uid(), time: "20:00", title: "Date night", area: "Love", done: false },
      ],
      [addDays(TODAY, 3)]: [
        { id: uid(), time: "08:30", title: "Reformer pilates", area: "Health", done: false },
        { id: uid(), time: "15:00", title: "Book Lisbon flights", area: "Joy & travel", done: false },
      ],
      [addDays(TODAY, 4)]: [
        { id: uid(), time: "11:00", title: "Money hour — invest & review", area: "Wealth", done: false },
      ],
      [addDays(TODAY, 5)]: [
        { id: uid(), time: "10:00", title: "Market morning", area: "Home", done: false },
        { id: uid(), time: "18:00", title: "Dinner with the girls", area: "Love", done: false },
      ],
      [addDays(TODAY, 6)]: [
        { id: uid(), time: "09:00", title: "Slow Sunday, Sunday review", area: "Mind", done: false },
      ],
    },
    oneThing: "Send the offer page to three people I trust",
    grateful: ["Morning light through the shutters","Giulia's laugh at lunch","A body that carried me through pilates"],
    morning: [
      { id: uid(), label: "Make the bed like a hotel", done: true },
      { id: uid(), label: "Morning pages", done: true },
      { id: uid(), label: "No phone first hour", done: false },
      { id: uid(), label: "Jasmine tea in the good cup", done: true },
      { id: uid(), label: "Gold on, intention set", done: false },
    ],
    evening: [
      { id: uid(), label: "Kitchen closed, candles lit", done: false },
      { id: uid(), label: "Skincare ritual", done: false },
      { id: uid(), label: "Tomorrow's three, written", done: false },
      { id: uid(), label: "Read twenty pages", done: false },
      { id: uid(), label: "Asleep by 23:00", done: false },
    ],
    review: { wins: "Offer page drafted, two classes done, numbers checked.", lesson: "Rest is a strategy, not a reward.", hand: "The inbox — to AI, with templates.", score: 8 },
    wealth: {
      currency: "€",
      targets: { income: 180000, saving: 36000, investing: 30000, netWorth: 250000 },
      netWorthNow: 162000,
      months: [
        { month: "Jan", income: 12400, saved: 2800, invested: 2200 },
        { month: "Feb", income: 13100, saved: 3100, invested: 2400 },
        { month: "Mar", income: 15800, saved: 3600, invested: 2800 },
        { month: "Apr", income: 14200, saved: 3200, invested: 2500 },
        { month: "May", income: 16900, saved: 3900, invested: 3000 },
        { month: "Jun", income: 15400, saved: 3400, invested: 2600 },
      ],
      jar: { name: "Rainy-day fund", goal: 6000, amount: 5290 },
      spending: [
        { cat: "Home", amount: 640 }, { cat: "Food", amount: 425 },
        { cat: "Beauty", amount: 210 }, { cat: "Shopping", amount: 180 },
        { cat: "Travel", amount: 140 }, { cat: "Health", amount: 89 },
      ],
      statement: "Money comes to me easily and I make it work beautifully.",
    },
    timeItems: [
      { id: uid(), name: "Client emails and inbox", hours: 6, mode: "automate" },
      { id: uid(), name: "Posting on social media", hours: 4, mode: "delegate" },
      { id: uid(), name: "Invoices and bookkeeping", hours: 2, mode: "automate" },
      { id: uid(), name: "Meeting notes and follow-ups", hours: 3, mode: "automate" },
      { id: uid(), name: "Booking travel and dinners", hours: 2, mode: "delegate" },
      { id: uid(), name: "Client calls", hours: 8, mode: "keep" },
      { id: uid(), name: "Strategy and creative work", hours: 10, mode: "keep" },
      { id: uid(), name: "Groceries and errands", hours: 3, mode: "delegate" },
      { id: uid(), name: "Scrolling between tasks", hours: 5, mode: "drop" },
    ],
    hourlyRate: 180,
    books: [
      book("Four Thousand Weeks","Oliver Burkeman",304,"finished",304,5,"2027-02-11"),
      book("The Psychology of Money","Morgan Housel",256,"finished",256,5,"2027-01-20"),
      book("Tomorrow, and Tomorrow, and Tomorrow","Gabrielle Zevin",416,"reading",268),
      book("Atomic Habits","James Clear",320,"finished",320,4,"2027-03-02"),
      book("Big Magic","Elizabeth Gilbert",288,"finished",288,4,"2027-03-19"),
      book("The Creative Act","Rick Rubin",432,"reading",120),
      book("Essentialism","Greg McKeown",272,"finished",272,4,"2027-04-08"),
      book("The Seven Husbands of Evelyn Hugo","Taylor Jenkins Reid",400,"finished",400,5,"2027-04-27"),
      book("Untamed","Glennon Doyle",352,"finished",352,4,"2027-05-09"),
      book("Daring Greatly","Brené Brown",320,"finished",320,4,"2027-05-24"),
      book("A Room of One's Own","Virginia Woolf",112,"finished",112,5,"2027-06-01"),
      book("The Artist's Way","Julia Cameron",237,"finished",237,5,"2027-06-10"),
      book("Lessons in Chemistry","Bonnie Garmus",400,"want"),
      book("Sapiens","Yuval Noah Harari",464,"want"),
      book("The Almanack of Naval Ravikant","Eric Jorgenson",244,"want"),
    ],
    letters: [
      { id: uid(), to: "Sofia, at the end of 2027", from: "Sofia, in January", date: addDays(TODAY, -160), paper: "lace",
        stickers: ["lotus", "diya", "peacock"], photo: "art:palace", caption: "the year, before it began",
        body: "Dear me,\n\nIf you are reading this with the year behind you, I hope you kept the mornings. I hope you still write before the world wakes, still wear the gold on ordinary Tuesdays, and still say yes to the trips.\n\nWhatever this year became, you lived it on purpose. That was the whole wish.\n\nWith love, always" },
      { id: uid(), to: "My sister", from: "Sofia", date: addDays(TODAY, -4), paper: "burlap",
        stickers: ["marigold", "heart", "coffee"], photo: "art:jewellery", caption: "for your jewellery box",
        body: "Dearest,\n\nNo occasion, no reason — I just wanted you to have this in writing: thank you for holding on, and for making it this far. This year asked a lot of you, and you met it with so much grace.\n\nMay the rest of it bring you health, abundance, and people who love you loudly.\n\nSincerely, your sister" },
      { id: uid(), to: "Giulia", from: "Sofia", date: addDays(TODAY, -1), paper: "daak",
        stickers: ["stamp", "lotus", "star"], photo: null, caption: "",
        body: "Dear Giulia,\n\nPosting this the slow way, because some things deserve a stamp. Thank you for the stories, the laughter, and for sticking around through every chapter.\n\nHere is to more little moments that make us smile to ourselves — Lisbon first.\n\nWith love, Sofia" },
    ],
    journal: {
      cover: null,
      promptIdx: 0,
      entries: [
        { id: uid(), date: addDays(TODAY, -1), prompt: PROMPTS[10], text: "Becoming someone who finishes. The offer page exists now — imperfect, real, mine. A year ago I would have polished it for another month." },
        { id: uid(), date: addDays(TODAY, -3), prompt: PROMPTS[3], text: "Fresh flowers for no reason, and the good cup every morning. Small luxuries are not small." },
        { id: uid(), date: addDays(TODAY, -6), prompt: PROMPTS[0], text: "She would cancel one thing, walk to the market slowly, and let lunch take two hours. So I did." },
        { id: uid(), date: addDays(TODAY, -9), prompt: PROMPTS[7], text: "Carried me up the hill, danced in the kitchen, slept deeply. Thank you, body." },
        { id: uid(), date: addDays(TODAY, -12), prompt: PROMPTS[5], text: "The money room. Light in: numbers checked, jar nearly full, investing automated. It was never as dark as I feared." },
        { id: uid(), date: addDays(TODAY, -16), prompt: PROMPTS[1], text: "Coffee on the balcony, work I chose, gold on my wrists. This was the dream, quietly, all along." },
        { id: uid(), date: addDays(TODAY, -20), prompt: PROMPTS[2], text: "The old story that rest must be earned. Setting it down here." },
        { id: uid(), date: addDays(TODAY, -24), prompt: PROMPTS[8], text: "Abundance on a Tuesday: full fridge, full calendar of my choosing, money moving while I read." },
      ],
    },
  };
}

export function blankPlanner(): any {
  const p = defaultPlanner();
  p.preview = false; p.name = ""; p.word = ""; p.intention = "";
  p.water = 0; p.steps = 0; p.focusGarden = 0; p.breatheDone = 0; p.workoutDoneDate = null;
  p.challenges = []; p.groceries = []; p.meal = ""; p.supplements = []; p.people = [];
  p.birthdays = []; p.trips = []; p.countdowns = [];
  p.bigThree = [{title:"",done:false},{title:"",done:false},{title:"",done:false}];
  p.feels = []; p.goals = []; p.habits = []; p.schedule = {}; p.oneThing = "";
  p.grateful = ["","",""];
  p.morning.forEach((r: any) => r.done = false);
  p.evening.forEach((r: any) => r.done = false);
  p.review = { wins: "", lesson: "", hand: "", score: 5 };
  p.wealth.months = []; p.wealth.spending = []; p.wealth.netWorthNow = 0;
  p.wealth.jar = { name: "Rainy-day fund", goal: 6000, amount: 0 };
  p.wealth.statement = ""; p.timeItems = []; p.books = [];
  p.journal.entries = []; p.letters = []; p.sealed = { opened: true, text: "" };
  AREAS.forEach(a => p.ratings[a] = 5);
  return p;
}
