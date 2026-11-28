// AssignEveryDollar — seed data + localStorage persistence.
// Demo household: the Rivera family (Maya & Daniel, kids Sofia and Leo).
// Every figure on screen is computed from these rows by budget.js;
// nothing is hard-coded in the views.
const LS_KEY = "assign-every-dollar-v3";

const SEED = {
  household: "The Rivera household",
  members: "Maya & Daniel Rivera, Sofia (9) and Leo (6)",
  currency: "USD",
  // "Today" inside the demo month, so pace + forecast math has a real date.
  today: "2026-11-28",
  envelopes: [
    { name: "Groceries", planned: 820, color: "#2e7d5b" },
    { name: "Rent & Utilities", planned: 2030, color: "#0e4f4a" },
    { name: "Transport", planned: 460, color: "#3a6ea5" },
    { name: "Dining Out", planned: 300, color: "#c65d21" },
    { name: "Entertainment", planned: 210, color: "#7b5ea7" },
    { name: "Health", planned: 260, color: "#b23a48" },
    { name: "Education", planned: 340, color: "#4a7c59" },
    { name: "Savings", planned: 1200, color: "#0e4f4a" },
    { name: "Sinking Funds", planned: 820, color: "#8a6d3b" },
    { name: "Extra Debt Payment", planned: 350, color: "#9c3848" },
    { name: "Gifts & Giving", planned: 180, color: "#c98a2e" },
    { name: "Personal Care", planned: 160, color: "#5b7b8c" },
    { name: "Pets", planned: 110, color: "#6d8a4f" },
    { name: "Subscriptions", planned: 120, color: "#555f6e" },
  ],
  // [date, description, category, amount] — amount > 0. Income rows use "Income".
  transactions: [
    // ---- November 2026 (the main month) ----
    ["2026-11-01", "Maya salary — Northgate Clinic", "Income", 3950],
    ["2026-11-01", "Rent — Maple Court Apt 4B", "Rent & Utilities", 1650],
    ["2026-11-02", "Transfer to savings account", "Savings", 1200],
    ["2026-11-02", "Sinking funds set-aside", "Sinking Funds", 820],
    ["2026-11-03", "GreenMart weekly shop", "Groceries", 96],
    ["2026-11-04", "Piano lessons — Sofia", "Education", 120],
    ["2026-11-05", "Extra credit-card payment", "Extra Debt Payment", 350],
    ["2026-11-05", "Fuel — Shell Ridge Rd", "Transport", 52],
    ["2026-11-06", "Pizza night — Tony's", "Dining Out", 42],
    ["2026-11-07", "GreenMart weekly shop", "Groceries", 124],
    ["2026-11-07", "Cinema — family movie", "Entertainment", 36],
    ["2026-11-08", "Internet — FiberHome", "Rent & Utilities", 79],
    ["2026-11-08", "Streaming — StreamBox", "Subscriptions", 32],
    ["2026-11-09", "Pharmacy — cold medicine", "Health", 34],
    ["2026-11-10", "GreenMart weekly shop", "Groceries", 87],
    ["2026-11-10", "Bus pass — Daniel", "Transport", 60],
    ["2026-11-11", "Lunch out — Maya & team", "Dining Out", 38],
    ["2026-11-12", "Electricity — City Power", "Rent & Utilities", 132],
    ["2026-11-12", "Birthday gift — Grandma Rosa", "Gifts & Giving", 58],
    ["2026-11-13", "Fuel — Shell Ridge Rd", "Transport", 48],
    ["2026-11-14", "GreenMart weekly shop", "Groceries", 142],
    ["2026-11-14", "Board game — Leo's birthday pick", "Entertainment", 28],
    ["2026-11-15", "Daniel salary — Harbor Logistics", "Income", 3120],
    ["2026-11-15", "Water — City Water", "Rent & Utilities", 64],
    ["2026-11-15", "Music — TuneFlow", "Subscriptions", 15],
    ["2026-11-16", "Dentist copay — Sofia", "Health", 85],
    ["2026-11-17", "GreenMart weekly shop", "Groceries", 118],
    ["2026-11-17", "Rideshare — airport run", "Transport", 34],
    ["2026-11-18", "Phone — MobileOne (2 lines)", "Rent & Utilities", 96],
    ["2026-11-18", "Dinner — Saffron Kitchen", "Dining Out", 56],
    ["2026-11-19", "School supplies — Target", "Education", 68],
    ["2026-11-20", "Freelance illustration — Maya", "Income", 450],
    ["2026-11-20", "Haircuts — Maya & Leo", "Personal Care", 42],
    ["2026-11-21", "GreenMart weekly shop", "Groceries", 93],
    ["2026-11-21", "Kids movie + popcorn", "Entertainment", 41],
    ["2026-11-22", "Fuel — Shell Ridge Rd", "Transport", 45],
    ["2026-11-22", "Takeaway — Noodle House", "Dining Out", 47],
    ["2026-11-23", "Vitamins & first aid", "Health", 27],
    ["2026-11-23", "Cloud storage — DrivePlus", "Subscriptions", 11],
    ["2026-11-24", "GreenMart weekly shop", "Groceries", 76],
    ["2026-11-24", "Vet check — Milo the dog", "Pets", 52],
    ["2026-11-25", "Workbook set — Sofia", "Education", 45],
    ["2026-11-25", "Coffee & pastries — Corner Cafe", "Dining Out", 39],
    ["2026-11-26", "Parking — downtown", "Transport", 28],
    ["2026-11-26", "Flowers — Teacher Appreciation", "Gifts & Giving", 37],
    ["2026-11-27", "GreenMart weekly shop", "Groceries", 59],
    ["2026-11-27", "Concert tickets — school band", "Entertainment", 59],
    ["2026-11-27", "Fuel — Shell Ridge Rd", "Transport", 50],
    ["2026-11-28", "Dinner — Burger Barn", "Dining Out", 52],
    ["2026-11-28", "Clinic visit — Daniel", "Health", 52],
    ["2026-11-28", "Museum trip — kids", "Education", 52],
    ["2026-11-28", "Toiletries — drugstore", "Personal Care", 54],
    ["2026-11-28", "Pet food — Milo", "Pets", 36],
    ["2026-11-28", "News — Daily Ledger", "Subscriptions", 18],
    ["2026-11-28", "Kids learning app", "Subscriptions", 12],
    ["2026-11-28", "Fitness app — Maya", "Subscriptions", 30],
    ["2026-11-28", "Toll — bridge crossing", "Transport", 23],
    ["2026-11-28", "Rideshare — evening", "Transport", 29],
    ["2026-11-28", "Takeaway — Taco Truck", "Dining Out", 44],
    ["2026-11-28", "Haircut — Daniel", "Personal Care", 36],
    // ---- Earlier months (for the 6-month report) ----
    ["2026-06-01", "Maya salary", "Income", 3950],
    ["2026-06-15", "Daniel salary", "Income", 3120],
    ["2026-06-01", "Rent", "Rent & Utilities", 1650],
    ["2026-06-05", "Groceries (June)", "Groceries", 760],
    ["2026-06-09", "Fuel + bus", "Transport", 380],
    ["2026-06-14", "Dining out (June)", "Dining Out", 290],
    ["2026-06-20", "Savings transfer", "Savings", 1100],
    ["2026-06-24", "Utilities + phone", "Rent & Utilities", 310],
    ["2026-06-28", "Entertainment + health", "Entertainment", 320],
    ["2026-07-01", "Maya salary", "Income", 3950],
    ["2026-07-15", "Daniel salary", "Income", 3120],
    ["2026-07-01", "Rent", "Rent & Utilities", 1650],
    ["2026-07-06", "Groceries (July)", "Groceries", 740],
    ["2026-07-11", "Fuel + bus", "Transport", 350],
    ["2026-07-16", "Dining out (July)", "Dining Out", 260],
    ["2026-07-20", "Savings transfer", "Savings", 1100],
    ["2026-07-25", "Utilities + phone", "Rent & Utilities", 295],
    ["2026-07-29", "Health + education", "Health", 285],
    ["2026-08-01", "Maya salary", "Income", 3950],
    ["2026-08-15", "Daniel salary", "Income", 3120],
    ["2026-08-01", "Rent", "Rent & Utilities", 1650],
    ["2026-08-07", "Groceries (August)", "Groceries", 810],
    ["2026-08-12", "Fuel + bus", "Transport", 410],
    ["2026-08-17", "Dining out (August)", "Dining Out", 330],
    ["2026-08-21", "Savings transfer", "Savings", 1100],
    ["2026-08-26", "Utilities + phone", "Rent & Utilities", 330],
    ["2026-08-30", "Holiday spending", "Entertainment", 410],
    ["2026-09-01", "Maya salary", "Income", 3950],
    ["2026-09-15", "Daniel salary", "Income", 3120],
    ["2026-09-01", "Rent", "Rent & Utilities", 1650],
    ["2026-09-06", "Groceries (September)", "Groceries", 720],
    ["2026-09-11", "Fuel + bus", "Transport", 340],
    ["2026-09-16", "Dining out (September)", "Dining Out", 240],
    ["2026-09-20", "Savings transfer", "Savings", 1100],
    ["2026-09-25", "Utilities + phone", "Rent & Utilities", 290],
    ["2026-09-29", "School + health", "Education", 235],
    ["2026-10-01", "Maya salary", "Income", 3950],
    ["2026-10-15", "Daniel salary", "Income", 3120],
    ["2026-10-20", "Freelance illustration", "Income", 350],
    ["2026-10-01", "Rent", "Rent & Utilities", 1650],
    ["2026-10-07", "Groceries (October)", "Groceries", 780],
    ["2026-10-12", "Fuel + bus", "Transport", 395],
    ["2026-10-17", "Dining out (October)", "Dining Out", 275],
    ["2026-10-21", "Savings transfer", "Savings", 1100],
    ["2026-10-02", "Sinking funds set-aside", "Sinking Funds", 820],
    ["2026-10-05", "Extra credit-card payment", "Extra Debt Payment", 350],
    ["2026-10-26", "Utilities + phone", "Rent & Utilities", 305],
    ["2026-10-30", "Entertainment + gifts", "Gifts & Giving", 315],
  ],
  bills: [
    { name: "Rent — Maple Court", category: "Rent & Utilities", amount: 1650, day: 1, paid: true },
    { name: "Streaming — StreamBox", category: "Subscriptions", amount: 32, day: 5, paid: true },
    { name: "Internet — FiberHome", category: "Rent & Utilities", amount: 79, day: 8, paid: true },
    { name: "Gym — Riverside Fitness", category: "Health", amount: 54, day: 10, paid: true },
    { name: "Electricity — City Power", category: "Rent & Utilities", amount: 132, day: 12, paid: true },
    { name: "Water — City Water", category: "Rent & Utilities", amount: 64, day: 15, paid: true },
    { name: "Phone — MobileOne", category: "Rent & Utilities", amount: 96, day: 18, paid: true },
    { name: "Car insurance — SafeDrive", category: "Transport", amount: 148, day: 22, paid: false },
    { name: "Home insurance — HavenCover", category: "Rent & Utilities", amount: 87, day: 25, paid: false },
  ],
  goals: [
    { name: "Emergency fund", target: 10000, saved: 6400, monthly: 400, note: "6 months of essentials" },
    { name: "Family holiday — coast trip", target: 3600, saved: 1850, monthly: 250, note: "July 2027, flights + cabin" },
    { name: "New car down payment", target: 8000, saved: 2300, monthly: 300, note: "Replace the 2014 hatchback" },
  ],
  sinking: [
    { name: "Car insurance (annual)", monthly: 148, saved: 1184 },
    { name: "Christmas & birthdays", monthly: 150, saved: 900 },
    { name: "Home repairs", monthly: 200, saved: 1400 },
    { name: "Kids' summer camp", monthly: 120, saved: 480 },
  ],
};

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch (e) { /* corrupted storage: fall through to seed */ }
  return structuredClone(SEED);
}

function saveState(state) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
}

function resetState() {
  const fresh = structuredClone(SEED);
  saveState(fresh);
  return fresh;
}
